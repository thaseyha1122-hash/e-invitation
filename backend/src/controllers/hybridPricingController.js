import prisma from "../config/prisma.js";
import { logActivity } from "../utils/activityLog.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getCached, invalidateCachePrefix, setCached } from "../utils/cache.js";
import {
  getAllFeatures,
  getAllOrders,
  getAllProducts,
  getAllQuotations,
  getCustomPackageConfig,
  getEntitlementsMap,
  makeEntityId,
  saveAllFeatures,
  saveAllOrders,
  saveAllProducts,
  saveAllQuotations,
  saveCustomPackageConfig,
  saveEntitlementsMap,
} from "../utils/hybridPricing.js";
import { getAllPricingPackages, slugifyPackage } from "../utils/pricingPackages.js";

const VALID_PRODUCT_TYPES = ["TEMPLATE", "FEATURE", "ADDON", "CUSTOM_SERVICE"];

// ---------- PUBLIC ----------
export const listPublicIndividualProducts = asyncHandler(async (req, res) => {
  const cacheKey = "public_individual_products";
  const cached = getCached(cacheKey);
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  if (cached !== undefined) {
    return res.json({ success: true, data: cached });
  }

  const products = await getAllProducts();
  const available = products
    .filter((p) => p.isAvailable)
    .map((p) => ({
      id: p.id,
      name: p.name,
      nameKm: p.nameKm || "",
      slug: p.slug,
      type: p.type,
      price: Number(p.price || 0),
      discountedPrice:
        p.discountedPrice !== null && p.discountedPrice !== undefined && p.discountedPrice !== ""
          ? Number(p.discountedPrice)
          : null,
      currency: p.currency || "USD",
      description: p.description || "",
      descriptionKm: p.descriptionKm || "",
      imageUrl: p.imageUrl || "",
      isFeatured: Boolean(p.isFeatured),
      bonusType: p.bonusType || null,
      bonusValue: Number(p.bonusValue || 0),
    }));

  setCached(cacheKey, available, 60 * 1000);
  res.json({ success: true, data: available });
});

// ---------- CUSTOMER ORDERS ----------
export const listMyHybridOrders = asyncHandler(async (req, res) => {
  const [orders, entitlementsMap] = await Promise.all([getAllOrders(), getEntitlementsMap()]);
  const mine = orders.filter((o) => o.userId === req.user.id);
  res.json({
    success: true,
    data: {
      orders: mine,
      entitlements: entitlementsMap[req.user.id] || {
        packageSlugs: [],
        productIds: [],
        templateIds: [],
        extraGuests: 0,
        extraDays: 0,
        extraImages: 0,
      },
    },
  });
});

export const createCustomerHybridOrder = asyncHandler(async (req, res) => {
  const orderType = String(req.body.orderType || "").toUpperCase();
  if (!["PACKAGE", "INDIVIDUAL"].includes(orderType)) {
    throw new ApiError(400, "orderType must be PACKAGE or INDIVIDUAL");
  }

  const eventId = req.body.eventId ? String(req.body.eventId) : null;
  if (eventId) {
    const ev = await prisma.event.findFirst({ where: { id: eventId, userId: req.user.id } });
    if (!ev) throw new ApiError(404, "Event not found");
  }

  const [orders, entitlementsMap] = await Promise.all([getAllOrders(), getEntitlementsMap()]);
  const userEnt = entitlementsMap[req.user.id] || {
    packageSlugs: [],
    productIds: [],
    templateIds: [],
  };

  let items = [];
  let totalAmount = 0;

  if (orderType === "PACKAGE") {
    const packageSlug = String(req.body.packageSlug || "").trim();
    const packages = await getAllPricingPackages();
    const pkg = packages.find((p) => p.slug === packageSlug && p.status === "PUBLISHED");
    if (!pkg) throw new ApiError(404, "Selected package not found");
    if ((userEnt.packageSlugs || []).includes(pkg.slug)) {
      throw new ApiError(409, "You already own this package");
    }
    const unitPrice = Number(pkg.discountedPrice ?? pkg.price ?? 0);
    items = [
      {
        itemType: "PACKAGE",
        itemId: pkg.id,
        slug: pkg.slug,
        name: pkg.name,
        unitPrice,
        snapshot: {
          price: pkg.price,
          discountedPrice: pkg.discountedPrice ?? null,
          accessMode: pkg.accessMode,
          features: pkg.features || [],
        },
      },
    ];
    totalAmount = unitPrice;
  } else {
    const productIds = Array.isArray(req.body.productIds)
      ? Array.from(new Set(req.body.productIds.map(String).filter(Boolean)))
      : [];
    if (productIds.length === 0) {
      throw new ApiError(400, "Select at least one item to purchase");
    }
    const products = await getAllProducts();
    for (const pid of productIds) {
      const prod = products.find((p) => p.id === pid && p.isAvailable);
      if (!prod) throw new ApiError(404, `Product ${pid} is unavailable`);
      if (prod.type === "TEMPLATE" && (userEnt.productIds || []).includes(prod.id)) {
        throw new ApiError(409, `You already own "${prod.name}"`);
      }
      const unitPrice = Number(prod.discountedPrice ?? prod.price ?? 0);
      totalAmount += unitPrice;
      items.push({
        itemType: "PRODUCT",
        productType: prod.type,
        itemId: prod.id,
        name: prod.name,
        unitPrice,
        bonusType: prod.bonusType || null,
        bonusValue: Number(prod.bonusValue || 0),
        templateId: prod.templateId || null,
      });
    }
  }

  const order = {
    id: makeEntityId("ord"),
    userId: req.user.id,
    userName: req.user.fullName || req.user.email,
    userEmail: req.user.email,
    eventId,
    orderType,
    items,
    totalAmount: Number(totalAmount.toFixed(2)),
    currency: "USD",
    status: "PENDING",
    createdAt: new Date().toISOString(),
    verifiedAt: null,
  };

  await saveAllOrders([order, ...orders]);
  res.status(201).json({
    success: true,
    data: order,
    message: "Order created. Entitlements unlock after payment verification.",
  });
});

// ---------- ADMIN: FEATURES ----------
export const listAdminFeatures = asyncHandler(async (req, res) => {
  const features = await getAllFeatures();
  res.json({ success: true, data: features });
});

export const createAdminFeature = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) throw new ApiError(400, "Feature name is required");
  const features = await getAllFeatures();
  const key = slugifyPackage(req.body.key || name).replace(/-/g, "_");
  if (features.some((f) => f.key === key)) {
    throw new ApiError(409, `Feature key "${key}" already exists`);
  }
  const item = {
    id: makeEntityId("feat"),
    key,
    name,
    nameKm: String(req.body.nameKm || "").trim(),
    category: String(req.body.category || "Core").trim(),
    description: String(req.body.description || "").trim(),
    enabled: req.body.enabled !== false,
  };
  await saveAllFeatures([...features, item]);
  res.status(201).json({ success: true, data: item });
});

export const updateAdminFeature = asyncHandler(async (req, res) => {
  const features = await getAllFeatures();
  const idx = features.findIndex((f) => f.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Feature not found");
  const next = {
    ...features[idx],
    ...(req.body.name !== undefined ? { name: String(req.body.name).trim() } : {}),
    ...(req.body.nameKm !== undefined ? { nameKm: String(req.body.nameKm).trim() } : {}),
    ...(req.body.category !== undefined ? { category: String(req.body.category).trim() } : {}),
    ...(req.body.description !== undefined ? { description: String(req.body.description).trim() } : {}),
    ...(req.body.enabled !== undefined ? { enabled: Boolean(req.body.enabled) } : {}),
  };
  const updated = [...features];
  updated[idx] = next;
  await saveAllFeatures(updated);
  res.json({ success: true, data: next });
});

export const deleteAdminFeature = asyncHandler(async (req, res) => {
  const features = await getAllFeatures();
  await saveAllFeatures(features.filter((f) => f.id !== req.params.id));
  res.json({ success: true, message: "Feature deleted" });
});

// ---------- ADMIN: INDIVIDUAL PRODUCTS ----------
export const listAdminProducts = asyncHandler(async (req, res) => {
  const products = await getAllProducts();
  res.json({ success: true, data: products });
});

export const createAdminProduct = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) throw new ApiError(400, "Product name is required");
  const price = Number(req.body.price);
  if (!Number.isFinite(price) || price < 0) {
    throw new ApiError(400, "Price must be a valid non-negative number");
  }
  const type = VALID_PRODUCT_TYPES.includes(req.body.type) ? req.body.type : "ADDON";
  const products = await getAllProducts();
  const slug = slugifyPackage(req.body.slug || name);
  const now = new Date().toISOString();
  const product = {
    id: makeEntityId("prod"),
    name,
    nameKm: String(req.body.nameKm || "").trim(),
    slug: slug || makeEntityId("p"),
    type,
    price: Number(price.toFixed(2)),
    discountedPrice:
      req.body.discountedPrice !== undefined && req.body.discountedPrice !== "" && req.body.discountedPrice !== null
        ? Number(Number(req.body.discountedPrice).toFixed(2))
        : null,
    currency: "USD",
    eventCategoryId: req.body.eventCategoryId || null,
    templateId: req.body.templateId || null,
    description: String(req.body.description || "").trim(),
    descriptionKm: String(req.body.descriptionKm || "").trim(),
    imageUrl: String(req.body.imageUrl || "").trim(),
    bonusType: req.body.bonusType || null,
    bonusValue: Number(req.body.bonusValue || 0),
    isAvailable: req.body.isAvailable !== false,
    isFeatured: Boolean(req.body.isFeatured),
    createdAt: now,
    updatedAt: now,
  };
  await saveAllProducts([product, ...products]);
  invalidateCachePrefix("public_individual_products");
  await logActivity({
    userId: req.user.id,
    action: "ADMIN_CREATE_PRODUCT",
    entityType: "IndividualProduct",
    entityId: product.id,
    metadata: { name: product.name, price: product.price, type: product.type },
    ipAddress: req.ip,
  });
  res.status(201).json({ success: true, data: product });
});

export const updateAdminProduct = asyncHandler(async (req, res) => {
  const products = await getAllProducts();
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Product not found");
  const prev = products[idx];
  const price = req.body.price !== undefined ? Number(req.body.price) : prev.price;
  if (!Number.isFinite(price) || price < 0) throw new ApiError(400, "Invalid price");
  const updated = {
    ...prev,
    ...(req.body.name !== undefined ? { name: String(req.body.name).trim() } : {}),
    ...(req.body.nameKm !== undefined ? { nameKm: String(req.body.nameKm).trim() } : {}),
    ...(req.body.type && VALID_PRODUCT_TYPES.includes(req.body.type) ? { type: req.body.type } : {}),
    price: Number(price.toFixed(2)),
    discountedPrice:
      req.body.discountedPrice !== undefined
        ? req.body.discountedPrice === "" || req.body.discountedPrice === null
          ? null
          : Number(Number(req.body.discountedPrice).toFixed(2))
        : prev.discountedPrice,
    ...(req.body.description !== undefined ? { description: String(req.body.description).trim() } : {}),
    ...(req.body.descriptionKm !== undefined ? { descriptionKm: String(req.body.descriptionKm).trim() } : {}),
    ...(req.body.imageUrl !== undefined ? { imageUrl: String(req.body.imageUrl).trim() } : {}),
    ...(req.body.bonusType !== undefined ? { bonusType: req.body.bonusType || null } : {}),
    ...(req.body.bonusValue !== undefined ? { bonusValue: Number(req.body.bonusValue || 0) } : {}),
    ...(req.body.isAvailable !== undefined ? { isAvailable: Boolean(req.body.isAvailable) } : {}),
    ...(req.body.isFeatured !== undefined ? { isFeatured: Boolean(req.body.isFeatured) } : {}),
    updatedAt: new Date().toISOString(),
  };
  const nextList = [...products];
  nextList[idx] = updated;
  await saveAllProducts(nextList);
  invalidateCachePrefix("public_individual_products");
  res.json({ success: true, data: updated });
});

export const deleteAdminProduct = asyncHandler(async (req, res) => {
  const products = await getAllProducts();
  await saveAllProducts(products.filter((p) => p.id !== req.params.id));
  invalidateCachePrefix("public_individual_products");
  res.json({ success: true, message: "Product deleted" });
});

// ---------- ADMIN: ORDERS & ENTITLEMENTS ----------
export const listAdminHybridOrders = asyncHandler(async (req, res) => {
  const orders = await getAllOrders();
  res.json({ success: true, data: orders });
});

export const verifyAdminHybridOrder = asyncHandler(async (req, res) => {
  const nextStatus = String(req.body.status || "PAID").toUpperCase();
  if (!["PAID", "FAILED", "CANCELLED"].includes(nextStatus)) {
    throw new ApiError(400, "Invalid order status");
  }

  const orders = await getAllOrders();
  const idx = orders.findIndex((o) => o.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Order not found");

  const order = {
    ...orders[idx],
    status: nextStatus,
    verifiedAt: nextStatus === "PAID" ? new Date().toISOString() : orders[idx].verifiedAt,
    verifiedBy: req.user.id,
  };
  const updatedOrders = [...orders];
  updatedOrders[idx] = order;
  await saveAllOrders(updatedOrders);

  // Unlock entitlements ONLY after verified payment
  if (nextStatus === "PAID" && order.userId) {
    const entMap = await getEntitlementsMap();
    const cur = entMap[order.userId] || {
      packageSlugs: [],
      productIds: [],
      templateIds: [],
      extraGuests: 0,
      extraDays: 0,
      extraImages: 0,
    };
    const packageSlugs = new Set(cur.packageSlugs || []);
    const productIds = new Set(cur.productIds || []);
    const templateIds = new Set(cur.templateIds || []);
    let extraGuests = Number(cur.extraGuests || 0);
    let extraDays = Number(cur.extraDays || 0);
    let extraImages = Number(cur.extraImages || 0);

    for (const item of order.items || []) {
      if (item.itemType === "PACKAGE" && item.slug) packageSlugs.add(item.slug);
      if (item.itemType === "PRODUCT") {
        productIds.add(item.itemId);
        if (item.templateId) templateIds.add(item.templateId);
        if (item.bonusType === "GUESTS") extraGuests += Number(item.bonusValue || 0);
        if (item.bonusType === "DAYS") extraDays += Number(item.bonusValue || 0);
        if (item.bonusType === "IMAGES") extraImages += Number(item.bonusValue || 0);
      }
    }

    entMap[order.userId] = {
      packageSlugs: Array.from(packageSlugs),
      productIds: Array.from(productIds),
      templateIds: Array.from(templateIds),
      extraGuests,
      extraDays,
      extraImages,
      updatedAt: new Date().toISOString(),
    };
    await saveEntitlementsMap(entMap);
  }

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_VERIFY_ORDER",
    entityType: "PricingOrder",
    entityId: order.id,
    metadata: { status: nextStatus, totalAmount: order.totalAmount, orderType: order.orderType },
    ipAddress: req.ip,
  });

  res.json({ success: true, data: order, message: `Order marked as ${nextStatus}` });
});

// ---------- ADMIN: INLINE TEMPLATE PRICING ----------
export const updateTemplateIndividualPricing = asyncHandler(async (req, res) => {
  const existing = await prisma.template.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Template not found");

  const isPremium = req.body.isPremium !== undefined ? Boolean(req.body.isPremium) : existing.isPremium;
  const price = req.body.price !== undefined ? Math.max(0, Number(req.body.price || 0)) : existing.price;

  const updated = await prisma.template.update({
    where: { id: existing.id },
    data: { isPremium, price: isPremium ? price : 0 },
    select: { id: true, name: true, slug: true, isPremium: true, price: true, isPublished: true },
  });

  invalidateCachePrefix("templates");
  res.json({ success: true, data: updated, message: "Template pricing updated" });
});

// ---------- CUSTOM / ENTERPRISE PACKAGE & QUOTATIONS ----------
const VALID_QUOTE_STATUSES = ["PENDING", "SENT", "ACCEPTED", "REJECTED", "EXPIRED"];

export const getPublicCustomPackage = asyncHandler(async (req, res) => {
  const cfg = await getCustomPackageConfig();
  res.json({ success: true, data: cfg });
});

export const updateAdminCustomPackage = asyncHandler(async (req, res) => {
  const prev = await getCustomPackageConfig();
  const next = {
    ...prev,
    ...(req.body.enabled !== undefined ? { enabled: Boolean(req.body.enabled) } : {}),
    ...(req.body.name !== undefined ? { name: String(req.body.name).trim() || prev.name } : {}),
    ...(req.body.nameKm !== undefined ? { nameKm: String(req.body.nameKm).trim() } : {}),
    ...(req.body.description !== undefined ? { description: String(req.body.description).trim() } : {}),
    ...(req.body.descriptionKm !== undefined ? { descriptionKm: String(req.body.descriptionKm).trim() } : {}),
    ...(req.body.telegramUrl !== undefined ? { telegramUrl: String(req.body.telegramUrl).trim() } : {}),
    ...(Array.isArray(req.body.features) ? { features: req.body.features } : {}),
  };
  await saveCustomPackageConfig(next);
  res.json({ success: true, data: next, message: "Custom / Enterprise package updated" });
});

export const submitPublicQuoteRequest = asyncHandler(async (req, res) => {
  const customerName = String(req.body.customerName || "").trim();
  const contact = String(req.body.contact || "").trim();
  if (!customerName || !contact) {
    throw new ApiError(400, "Your name and contact (email or phone/Telegram) are required");
  }

  const quotes = await getAllQuotations();
  const quote = {
    id: makeEntityId("qt"),
    customerName: customerName.slice(0, 120),
    contact: contact.slice(0, 120),
    company: String(req.body.company || "").trim().slice(0, 120),
    eventType: String(req.body.eventType || "Corporate / Large Event").trim().slice(0, 100),
    expectedGuests: String(req.body.expectedGuests || "").trim().slice(0, 60),
    duration: String(req.body.duration || "").trim().slice(0, 60),
    requirements: String(req.body.requirements || "").trim().slice(0, 1500),
    quotedPrice: null,
    paymentTerms: "",
    adminNotes: "",
    status: "PENDING",
    convertedOrderId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await saveAllQuotations([quote, ...quotes]);
  res.status(201).json({
    success: true,
    data: { id: quote.id, status: quote.status },
    message: "Quotation request submitted. Our team will contact you shortly.",
  });
});

export const listAdminQuotations = asyncHandler(async (req, res) => {
  const [quotes, config] = await Promise.all([getAllQuotations(), getCustomPackageConfig()]);
  res.json({ success: true, data: { quotes, config } });
});

export const updateAdminQuotation = asyncHandler(async (req, res) => {
  const quotes = await getAllQuotations();
  const idx = quotes.findIndex((q) => q.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Quotation not found");

  const status =
    req.body.status && VALID_QUOTE_STATUSES.includes(String(req.body.status).toUpperCase())
      ? String(req.body.status).toUpperCase()
      : quotes[idx].status;

  const quotedPrice =
    req.body.quotedPrice !== undefined
      ? req.body.quotedPrice === "" || req.body.quotedPrice === null
        ? null
        : Math.max(0, Number(req.body.quotedPrice))
      : quotes[idx].quotedPrice;

  const updated = {
    ...quotes[idx],
    status,
    quotedPrice,
    paymentTerms:
      req.body.paymentTerms !== undefined
        ? String(req.body.paymentTerms).trim()
        : quotes[idx].paymentTerms,
    adminNotes:
      req.body.adminNotes !== undefined
        ? String(req.body.adminNotes).trim()
        : quotes[idx].adminNotes,
    updatedAt: new Date().toISOString(),
  };

  const next = [...quotes];
  next[idx] = updated;
  await saveAllQuotations(next);

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_UPDATE_QUOTATION",
    entityType: "Quotation",
    entityId: updated.id,
    metadata: { status: updated.status, quotedPrice: updated.quotedPrice },
    ipAddress: req.ip,
  });

  res.json({ success: true, data: updated, message: "Quotation updated" });
});

export const convertQuotationToOrder = asyncHandler(async (req, res) => {
  const quotes = await getAllQuotations();
  const idx = quotes.findIndex((q) => q.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Quotation not found");

  const quote = quotes[idx];
  if (quote.status !== "ACCEPTED") {
    throw new ApiError(400, "Only ACCEPTED quotations can be converted into an order");
  }
  if (quote.convertedOrderId) {
    throw new ApiError(409, "This quotation has already been converted to an order");
  }

  const totalAmount = Number(quote.quotedPrice || 0);
  const orders = await getAllOrders();
  const order = {
    id: makeEntityId("ord"),
    userId: null,
    userName: quote.customerName,
    userEmail: quote.contact,
    eventId: null,
    orderType: "CUSTOM",
    quotationId: quote.id,
    items: [
      {
        itemType: "CUSTOM_PACKAGE",
        name: `Custom / Enterprise — ${quote.eventType}`,
        unitPrice: totalAmount,
        snapshot: {
          expectedGuests: quote.expectedGuests,
          duration: quote.duration,
          paymentTerms: quote.paymentTerms,
          requirements: quote.requirements,
        },
      },
    ],
    totalAmount: Number(totalAmount.toFixed(2)),
    currency: "USD",
    status: "PENDING",
    createdAt: new Date().toISOString(),
    verifiedAt: null,
  };

  await saveAllOrders([order, ...orders]);

  const nextQuotes = [...quotes];
  nextQuotes[idx] = { ...quote, convertedOrderId: order.id, updatedAt: new Date().toISOString() };
  await saveAllQuotations(nextQuotes);

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_CONVERT_QUOTE_TO_ORDER",
    entityType: "PricingOrder",
    entityId: order.id,
    metadata: { quotationId: quote.id, totalAmount: order.totalAmount },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    data: { order, quotation: nextQuotes[idx] },
    message: "Accepted quotation converted to order",
  });
});
