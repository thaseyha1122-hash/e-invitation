  import crypto from "node:crypto";
import { z } from "zod";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import {
  checkBakongTransactionByMd5,
  generateKhqrPayload,
  getBakongConfigStatus,
  getKhqrMetaMap,
  getUsedTxHashesMap,
  saveKhqrMetaMap,
  saveUsedTxHashesMap,
  validateBakongTransactionData,
} from "../services/bakongKhqrService.js";
import { logActivity } from "../utils/activityLog.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  getAllProducts,
  getEntitlementsMap,
  saveEntitlementsMap,
} from "../utils/hybridPricing.js";
import { assertEventAccess } from "../utils/ownership.js";
import { getAllPricingPackages } from "../utils/pricingPackages.js";
import { canUserAccessTemplate, getCustomerAllowedTemplateSet } from "../utils/templateAccess.js";

const TEMPLATE_PURCHASES_KEY = "template_purchases";

async function getTemplatePurchases() {
  const row = await prisma.platformSetting.findUnique({ where: { key: TEMPLATE_PURCHASES_KEY } });
  return Array.isArray(row?.valueJson) ? row.valueJson : [];
}

async function saveTemplatePurchases(list) {
  await prisma.platformSetting.upsert({
    where: { key: TEMPLATE_PURCHASES_KEY },
    update: { valueJson: list },
    create: { key: TEMPLATE_PURCHASES_KEY, valueJson: list },
  });
  return list;
}

export const createKhqrPaymentSchema = z
  .object({
    packageSlug: z.string().trim().min(1).max(60).optional(),
    upgradeSlug: z.string().trim().min(1).max(80).optional(),
    templateId: z.string().uuid().optional(),
    eventId: z.string().uuid().optional().nullable(),
    currency: z.enum(["USD", "KHR"]).optional(),
  })
  .refine((data) => Boolean(data.packageSlug || data.upgradeSlug || data.templateId), {
    message: "Either packageSlug, upgradeSlug, or templateId is required",
  });

function buildPublicPaymentView(payment, meta) {
  const now = Date.now();
  const expiresAtMs = meta?.expiresAt ? new Date(meta.expiresAt).getTime() : null;
  const isExpired =
    payment.status === "PENDING" && expiresAtMs !== null && Number.isFinite(expiresAtMs) && now > expiresAtMs;

  let displayStatus = payment.status;
  if (isExpired) displayStatus = "EXPIRED";
  else if (meta?.khqrStatus === "CANCELLED" && payment.status === "FAILED") displayStatus = "CANCELLED";
  else if (meta?.khqrStatus === "EXPIRED" && payment.status === "FAILED") displayStatus = "EXPIRED";

  return {
    id: payment.id,
    userId: payment.userId,
    eventId: payment.eventId,
    eventTitle: payment.event?.title || null,
    subscriptionId: payment.subscriptionId,
    packageSlug: meta?.packageSlug || null,
    packageName: meta?.packageName || payment.subscription?.plan || null,
    amount: Number(payment.amount),
    currency: payment.currency,
    method: payment.method,
    referenceCode: payment.referenceCode,
    status: payment.status,
    displayStatus,
    qrString: meta?.qrString || null,
    qrMd5: meta?.qrMd5 || null,
    transactionHash: meta?.transactionHash || null,
    expiresAt: meta?.expiresAt || null,
    paidAt: payment.paidAt,
    notes: payment.notes,
    environment: meta?.environment || getBakongConfigStatus().environment,
    verificationLogsCount: Array.isArray(meta?.verificationLogs) ? meta.verificationLogs.length : 0,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,
  };
}

function appendVerificationLog(meta, entry) {
  const prev = Array.isArray(meta.verificationLogs) ? meta.verificationLogs : [];
  return [...prev.slice(-24), { at: new Date().toISOString(), ...entry }];
}

async function activatePurchaseEntitlement(userId, meta, paymentId = null) {
  if (!userId || !meta) return;
  const entitlementsMap = await getEntitlementsMap();
  const current = entitlementsMap[userId] || {};

  if (meta.itemType === "TEMPLATE" && meta.templateId) {
    const existingTemplateIds = Array.isArray(current.templateIds)
      ? current.templateIds.map(String)
      : [];
    const nextTemplateIds = Array.from(new Set([...existingTemplateIds, String(meta.templateId)]));
    entitlementsMap[userId] = {
      ...current,
      templateIds: nextTemplateIds,
      updatedAt: new Date().toISOString(),
    };
    await saveEntitlementsMap(entitlementsMap);

    // Mark immutable purchase record as PAID
    if (paymentId) {
      const purchases = await getTemplatePurchases();
      const idx = purchases.findIndex((p) => p.paymentId === paymentId);
      if (idx !== -1) {
        purchases[idx] = {
          ...purchases[idx],
          status: "PAID",
          purchasedAt: new Date().toISOString(),
        };
        await saveTemplatePurchases(purchases);
      }
    }
    return;
  }

  if (meta.itemType === "UPGRADE") {
    const existingProducts = Array.isArray(current.productSlugs)
      ? current.productSlugs.map(String)
      : [];
    const nextProducts = meta.upgradeSlug
      ? Array.from(new Set([...existingProducts, meta.upgradeSlug]))
      : existingProducts;

    const existingTemplateIds = Array.isArray(current.templateIds)
      ? current.templateIds.map(String)
      : [];
    const nextTemplateIds = meta.templateId
      ? Array.from(new Set([...existingTemplateIds, String(meta.templateId)]))
      : existingTemplateIds;

    entitlementsMap[userId] = {
      ...current,
      productSlugs: nextProducts,
      templateIds: nextTemplateIds,
      updatedAt: new Date().toISOString(),
    };
    await saveEntitlementsMap(entitlementsMap);
    return;
  }

  if (meta.packageSlug) {
    const existingSlugs = Array.isArray(current.packageSlugs)
      ? current.packageSlugs.map(String)
      : [];
    const nextSlugs = Array.from(new Set([...existingSlugs, meta.packageSlug]));
    entitlementsMap[userId] = {
      ...current,
      packageSlugs: nextSlugs,
      updatedAt: new Date().toISOString(),
    };
    await saveEntitlementsMap(entitlementsMap);
  }
}

function assertPaymentOwnership(payment, user) {
  if (!payment) throw new ApiError(404, "Payment not found");
  if (user.role !== "ADMIN" && payment.userId !== user.id) {
    throw new ApiError(403, "You do not have permission to access this payment");
  }
}

export const getPaymentConfig = asyncHandler(async (req, res) => {
  const status = getBakongConfigStatus();
  res.json({
    success: true,
    data: {
      configured: status.configured,
      environment: status.environment,
      currency: status.currency,
      merchantName: status.merchantName,
      merchantCity: status.merchantCity,
      qrTtlMinutes: status.qrTtlMinutes,
    },
  });
});

export const listMyPayments = asyncHandler(async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { userId: req.user.id };

  const [payments, metaMap] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        event: { select: { id: true, title: true } },
        subscription: { select: { id: true, plan: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    getKhqrMetaMap(),
  ]);

  const enriched = payments.map((p) => buildPublicPaymentView(p, metaMap[p.id] || null));
  res.json({ success: true, data: enriched });
});

export const createPayment = asyncHandler(async (req, res) => {
  if (req.body.eventId) {
    await assertEventAccess(req.body.eventId, req.user);
  }

  const payment = await prisma.payment.create({
    data: {
      userId: req.user.id,
      eventId: req.body.eventId || null,
      subscriptionId: req.body.subscriptionId || null,
      amount: req.body.amount,
      currency: req.body.currency || "USD",
      method: req.body.method,
      referenceCode:
        req.body.referenceCode || `EVR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      status: "PENDING",
      notes: req.body.notes || null,
    },
  });

  res.status(201).json({ success: true, data: payment });
});

/**
 * POST /api/payments/khqr/create
 * Creates a server-priced PENDING payment and generates a dynamic EMVCo Bakong KHQR payload.
 */
export const createKhqrPayment = asyncHandler(async (req, res) => {
  const { packageSlug, upgradeSlug, templateId: requestedTemplateId, eventId } = req.body;
  const currency = "USD";

  // 1. Validate optional event ownership
  if (eventId) {
    await assertEventAccess(eventId, req.user);
  }

  // 2. Always fetch the REAL price from the server-side database (package, upgrade, OR individual template)
  let itemType = "PACKAGE";
  let itemSlug = "";
  let itemName = "";
  let templateId = null;
  let serverPriceUsd = 0;

  if (requestedTemplateId) {
    const tpl = await prisma.template.findUnique({
      where: { id: requestedTemplateId },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        isPremium: true,
        isPublished: true,
        isArchived: true,
        isActive: true,
      },
    });
    if (!tpl || !tpl.isPublished || tpl.isArchived || !tpl.isActive) {
      throw new ApiError(404, "Selected template is not available for purchase");
    }
    if (!tpl.isPremium || Number(tpl.price || 0) <= 0) {
      throw new ApiError(400, "This template is free and can be used immediately.");
    }

    // Prevent duplicate purchase if the customer already owns/has access to this template
    const { allowedSet } = await getCustomerAllowedTemplateSet(req.user.id);
    if (canUserAccessTemplate(req.user, tpl, allowedSet)) {
      throw new ApiError(409, "You already have access to this template.");
    }

    serverPriceUsd = Number(tpl.price || 0);
    itemType = "TEMPLATE";
    itemSlug = tpl.slug;
    itemName = tpl.name;
    templateId = tpl.id;
  } else if (upgradeSlug) {
    const allProducts = await getAllProducts();
    const product = allProducts.find(
      (p) => p.slug === String(upgradeSlug).toLowerCase() && p.isAvailable !== false
    );
    if (!product) {
      throw new ApiError(404, "Selected upgrade item was not found");
    }
    const rawPrice =
      product.discountedPrice !== null && product.discountedPrice !== undefined
        ? product.discountedPrice
        : product.price;
    serverPriceUsd = Number(rawPrice || 0);
    itemType = "UPGRADE";
    itemSlug = product.slug;
    itemName = product.name;
    templateId = product.templateId || null;
  } else {
    const allPackages = await getAllPricingPackages();
    const pkg = allPackages.find(
      (p) => p.slug === String(packageSlug).toLowerCase() && p.status === "PUBLISHED"
    );
    if (!pkg) {
      throw new ApiError(404, "Selected pricing package was not found");
    }
    serverPriceUsd = Number(pkg.price || 0);
    itemType = "PACKAGE";
    itemSlug = pkg.slug;
    itemName = pkg.name;
  }

  if (!Number.isFinite(serverPriceUsd) || serverPriceUsd <= 0) {
    throw new ApiError(400, "This item requires a custom quotation via Telegram.");
  }

  const amount = currency === "KHR" ? Math.round(serverPriceUsd * 4100) : Number(serverPriceUsd.toFixed(2));
  const referenceCode = `LKD-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const configStatus = getBakongConfigStatus();
  const expiresAt = new Date(Date.now() + configStatus.qrTtlMinutes * 60 * 1000);

  // 3. Generate dynamic EMVCo KHQR string + MD5 hash
  const khqr = generateKhqrPayload({
    amount,
    currency,
    billNumber: referenceCode,
    accountId: env.bakong.accountId || undefined,
    merchantName: env.bakong.merchantName,
    merchantCity: env.bakong.merchantCity,
    expiresAt,
  });

  // 4. Create PENDING Payment record in PostgreSQL
  const payment = await prisma.payment.create({
    data: {
      userId: req.user.id,
      eventId: eventId || null,
      amount,
      currency,
      method: "BAKONG_KHQR",
      referenceCode,
      status: "PENDING",
      notes: `${itemType === "UPGRADE" ? "Upgrade" : "Package"}: ${itemName} (${itemSlug})`,
    },
    include: {
      event: { select: { id: true, title: true } },
    },
  });

  // 5. Persist KHQR metadata separately (no schema migration required)
  const metaMap = await getKhqrMetaMap();
  const meta = {
    itemType,
    packageSlug: itemType === "PACKAGE" ? itemSlug : null,
    upgradeSlug: itemType === "UPGRADE" ? itemSlug : null,
    templateId,
    packageName: itemName,
    qrString: khqr.qrString,
    qrMd5: khqr.qrMd5,
    expectedAccountId: khqr.accountId,
    environment: configStatus.environment,
    configured: configStatus.configured,
    expiresAt: expiresAt.toISOString(),
    khqrStatus: "PENDING",
    transactionHash: null,
    verificationLogs: [
      {
        at: new Date().toISOString(),
        event: "CREATED",
        message: configStatus.configured
          ? "Dynamic KHQR generated"
          : "KHQR generated (sandbox / awaiting Bakong API token)",
      },
    ],
  };
  metaMap[payment.id] = meta;
  await saveKhqrMetaMap(metaMap);

  // Record immutable template purchase entry (actual purchase price locked at order time)
  if (itemType === "TEMPLATE" && templateId) {
    const purchases = await getTemplatePurchases();
    purchases.unshift({
      id: `tp-${crypto.randomUUID().slice(0, 8)}`,
      userId: req.user.id,
      templateId,
      templateName: itemName,
      templateSlug: itemSlug,
      purchasePrice: amount,
      currency,
      paymentId: payment.id,
      referenceCode,
      status: "PENDING",
      purchasedAt: null,
      createdAt: new Date().toISOString(),
    });
    await saveTemplatePurchases(purchases);
  }

  await logActivity({
    userId: req.user.id,
    action: "PAYMENT_KHQR_CREATED",
    entityType: "Payment",
    entityId: payment.id,
    metadataJson: { referenceCode, itemType, itemSlug, amount, currency },
    req,
  });

  res.status(201).json({
    success: true,
    data: buildPublicPaymentView(payment, meta),
  });
});

/**
 * GET /api/payments/:id/status
 */
export const getKhqrPaymentStatus = asyncHandler(async (req, res) => {
  const payment = await prisma.payment.findUnique({
    where: { id: req.params.id },
    include: {
      event: { select: { id: true, title: true } },
      subscription: { select: { id: true, plan: true, status: true } },
    },
  });
  assertPaymentOwnership(payment, req.user);

  const metaMap = await getKhqrMetaMap();
  const meta = metaMap[payment.id] || null;

  // Automatically mark expired pending payments as FAILED/EXPIRED
  if (
    payment.status === "PENDING" &&
    meta?.expiresAt &&
    Date.now() > new Date(meta.expiresAt).getTime()
  ) {
    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED" },
      include: { event: { select: { id: true, title: true } } },
    });
    meta.khqrStatus = "EXPIRED";
    meta.verificationLogs = appendVerificationLog(meta, {
      event: "EXPIRED",
      message: "QR expired before payment confirmation",
    });
    metaMap[payment.id] = meta;
    await saveKhqrMetaMap(metaMap);
    return res.json({ success: true, data: buildPublicPaymentView(updated, meta) });
  }

  res.json({ success: true, data: buildPublicPaymentView(payment, meta) });
});

/**
 * POST /api/payments/:id/verify
 * Verifies transaction via official Bakong Open API check_transaction_by_md5.
 * Never activates a package unless Bakong confirms exact amount, currency, account, and unique hash.
 */
export const verifyKhqrPayment = asyncHandler(async (req, res) => {
  const payment = await prisma.payment.findUnique({
    where: { id: req.params.id },
    include: { event: { select: { id: true, title: true } } },
  });
  assertPaymentOwnership(payment, req.user);

  const metaMap = await getKhqrMetaMap();
  const meta = metaMap[payment.id];
  if (!meta?.qrMd5) {
    throw new ApiError(400, "This payment does not have a KHQR code to verify");
  }

  // Idempotent return if already PAID
  if (payment.status === "PAID") {
    return res.json({
      success: true,
      data: buildPublicPaymentView(payment, meta),
      message: "Payment is already verified and active.",
    });
  }

  // Reject expired payment
  if (meta.expiresAt && Date.now() > new Date(meta.expiresAt).getTime()) {
    const expiredPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED" },
      include: { event: { select: { id: true, title: true } } },
    });
    meta.khqrStatus = "EXPIRED";
    meta.verificationLogs = appendVerificationLog(meta, {
      event: "EXPIRED",
      message: "Verification rejected: QR expired",
    });
    metaMap[payment.id] = meta;
    await saveKhqrMetaMap(metaMap);
    return res.json({
      success: true,
      data: buildPublicPaymentView(expiredPayment, meta),
      message: "This QR code has expired. Please generate a new payment.",
    });
  }

  // Call official Bakong Open API
  const check = await checkBakongTransactionByMd5(meta.qrMd5);

  if (check.state === "NOT_CONFIGURED") {
    meta.verificationLogs = appendVerificationLog(meta, {
      event: "NOT_CONFIGURED",
      message: check.message,
    });
    metaMap[payment.id] = meta;
    await saveKhqrMetaMap(metaMap);
    return res.json({
      success: true,
      data: buildPublicPaymentView(payment, meta),
      verificationState: "NOT_CONFIGURED",
      message: check.message,
    });
  }

  if (check.state === "PENDING") {
    return res.json({
      success: true,
      data: buildPublicPaymentView(payment, meta),
      verificationState: "PENDING",
      message: "Waiting for payment confirmation from Bakong.",
    });
  }

  if (check.state === "ERROR") {
    meta.verificationLogs = appendVerificationLog(meta, {
      event: "API_ERROR",
      message: check.message,
    });
    metaMap[payment.id] = meta;
    await saveKhqrMetaMap(metaMap);
    return res.status(502).json({
      success: false,
      message: check.message,
    });
  }

  // Validate exact amount, currency, receiving account, and transaction hash
  const validation = validateBakongTransactionData({
    txData: check.data,
    expectedAmount: Number(payment.amount),
    expectedCurrency: payment.currency,
    expectedAccountId: meta.expectedAccountId || env.bakong.accountId,
  });

  if (!validation.valid) {
    meta.verificationLogs = appendVerificationLog(meta, {
      event: "VALIDATION_FAILED",
      message: validation.reason,
    });
    metaMap[payment.id] = meta;
    await saveKhqrMetaMap(metaMap);
    throw new ApiError(400, `Payment verification failed: ${validation.reason}`);
  }

  // Enforce transaction hash uniqueness (prevent replay / double-crediting)
  const usedHashes = await getUsedTxHashesMap();
  if (usedHashes[validation.txHash] && usedHashes[validation.txHash] !== payment.id) {
    meta.verificationLogs = appendVerificationLog(meta, {
      event: "DUPLICATE_TX",
      message: `Transaction hash ${validation.txHash} was already used by another payment`,
    });
    metaMap[payment.id] = meta;
    await saveKhqrMetaMap(metaMap);
    throw new ApiError(409, "This transaction has already been applied to another payment.");
  }

  // Mark PAID in PostgreSQL inside a clean conditional update
  const updatedPayment = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: "PAID",
      paidAt: new Date(),
    },
    include: { event: { select: { id: true, title: true } } },
  });

  usedHashes[validation.txHash] = payment.id;
  await saveUsedTxHashesMap(usedHashes);

  meta.khqrStatus = "PAID";
  meta.transactionHash = validation.txHash;
  meta.verificationLogs = appendVerificationLog(meta, {
    event: "VERIFIED_PAID",
    txHash: validation.txHash,
    amount: validation.txAmount,
    currency: validation.txCurrency,
  });
  metaMap[payment.id] = meta;
  await saveKhqrMetaMap(metaMap);

  // Activate package, upgrade, or individual template entitlement immediately
  await activatePurchaseEntitlement(payment.userId, meta, payment.id);

  await logActivity({
    userId: payment.userId,
    action: "PAYMENT_KHQR_VERIFIED",
    entityType: "Payment",
    entityId: payment.id,
    metadataJson: {
      referenceCode: payment.referenceCode,
      packageSlug: meta.packageSlug,
      txHash: validation.txHash,
      amount: validation.txAmount,
      currency: validation.txCurrency,
    },
    req,
  });

  res.json({
    success: true,
    verificationState: "PAID",
    message: "Payment verified and package activated successfully!",
    data: buildPublicPaymentView(updatedPayment, meta),
  });
});

/**
 * POST /api/payments/:id/cancel
 */
export const cancelKhqrPayment = asyncHandler(async (req, res) => {
  const payment = await prisma.payment.findUnique({
    where: { id: req.params.id },
    include: { event: { select: { id: true, title: true } } },
  });
  assertPaymentOwnership(payment, req.user);

  if (payment.status === "PAID") {
    throw new ApiError(400, "Cannot cancel a payment that has already been paid");
  }

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "FAILED" },
    include: { event: { select: { id: true, title: true } } },
  });

  const metaMap = await getKhqrMetaMap();
  const meta = metaMap[payment.id] || {};
  meta.khqrStatus = "CANCELLED";
  meta.verificationLogs = appendVerificationLog(meta, {
    event: "CANCELLED",
    message: "Cancelled by user",
  });
  metaMap[payment.id] = meta;
  await saveKhqrMetaMap(metaMap);

  res.json({ success: true, data: buildPublicPaymentView(updated, meta) });
});

/**
 * POST /api/payments/webhooks/bakong
 * Authenticated idempotent webhook receiver (fails closed when secret is unset or invalid).
 */
export const handleBakongWebhook = asyncHandler(async (req, res) => {
  const configuredSecret = env.bakong.webhookSecret;
  if (!configuredSecret) {
    throw new ApiError(503, "Bakong webhook secret is not configured");
  }

  const provided = String(req.get("x-bakong-signature") || "").trim();
  const expectedBuf = Buffer.from(configuredSecret);
  const providedBuf = Buffer.from(provided);
  if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    throw new ApiError(401, "Invalid webhook signature");
  }

  const md5 = String(req.body?.md5 || "").trim();
  if (!md5) throw new ApiError(400, "Missing md5 field");

  const metaMap = await getKhqrMetaMap();
  const entry = Object.entries(metaMap).find(([, m]) => m?.qrMd5 === md5);
  if (!entry) {
    return res.json({ success: true, processed: false, message: "No matching payment found" });
  }

  const [paymentId, meta] = entry;
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status === "PAID") {
    return res.json({ success: true, processed: false, message: "Already processed" });
  }

  // Always re-verify directly against official Bakong Open API instead of trusting webhook body alone
  const check = await checkBakongTransactionByMd5(md5);
  if (check.state !== "FOUND") {
    return res.json({ success: true, processed: false, state: check.state });
  }

  const validation = validateBakongTransactionData({
    txData: check.data,
    expectedAmount: Number(payment.amount),
    expectedCurrency: payment.currency,
    expectedAccountId: meta.expectedAccountId || env.bakong.accountId,
  });

  if (!validation.valid) {
    return res.status(400).json({ success: false, message: validation.reason });
  }

  const usedHashes = await getUsedTxHashesMap();
  if (usedHashes[validation.txHash] && usedHashes[validation.txHash] !== payment.id) {
    return res.status(409).json({ success: false, message: "Duplicate transaction hash" });
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "PAID", paidAt: new Date() },
  });

  usedHashes[validation.txHash] = payment.id;
  await saveUsedTxHashesMap(usedHashes);

  meta.khqrStatus = "PAID";
  meta.transactionHash = validation.txHash;
  meta.verificationLogs = appendVerificationLog(meta, {
    event: "WEBHOOK_VERIFIED_PAID",
    txHash: validation.txHash,
  });
  metaMap[payment.id] = meta;
  await saveKhqrMetaMap(metaMap);

  await activatePurchaseEntitlement(payment.userId, meta, payment.id);

  res.json({ success: true, processed: true, paymentId: payment.id });
});

/**
 * GET /api/payments/my-templates
 * Returns immutable purchase history of individual templates for the current customer.
 */
export const listMyPurchasedTemplates = asyncHandler(async (req, res) => {
  const purchases = await getTemplatePurchases();
  const mine = purchases.filter(
    (p) => (req.user.role === "ADMIN" || p.userId === req.user.id) && p.status === "PAID"
  );
  res.json({ success: true, data: mine });
});
