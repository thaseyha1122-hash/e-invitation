import crypto from "node:crypto";
import env from "../config/env.js";
import prisma from "../config/prisma.js";

export const KHQR_META_KEY = "khqr_payment_meta";
export const KHQR_USED_HASHES_KEY = "khqr_used_transaction_hashes";

/**
 * Compute EMVCo / KHQR CRC-16/CCITT-FALSE checksum (4 uppercase hex chars).
 */
export function computeCrc16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function tlv(id, value) {
  const str = String(value ?? "");
  const len = String(str.length).padStart(2, "0");
  return `${id}${len}${str}`;
}

export function getBakongConfigStatus() {
  const hasToken = Boolean(env.bakong.apiToken);
  const hasAccountId = Boolean(env.bakong.accountId);
  const isLiveConfigured = hasToken && hasAccountId;
  return {
    configured: isLiveConfigured,
    hasToken,
    hasAccountId,
    environment: isLiveConfigured ? env.bakong.environment : "sandbox",
    baseUrl: env.bakong.baseUrl,
    currency: env.bakong.currency,
    merchantName: env.bakong.merchantName,
    merchantCity: env.bakong.merchantCity,
    qrTtlMinutes: env.bakong.qrTtlMinutes,
    missingFields: [
      ...(!hasToken ? ["BAKONG_API_TOKEN"] : []),
      ...(!hasAccountId ? ["BAKONG_ACCOUNT_ID"] : []),
    ],
  };
}

/**
 * Build a standard EMVCo / Bakong KHQR dynamic payload string and MD5 hash.
 * Works with official NBC Bakong account IDs (e.g. "merchant@abaa").
 */
export function generateKhqrPayload({
  amount,
  currency = "USD",
  billNumber,
  accountId,
  merchantName,
  merchantCity,
  expiresAt,
}) {
  const normCurrency = String(currency || "USD").toUpperCase() === "KHR" ? "KHR" : "USD";
  const currencyCode = normCurrency === "KHR" ? "116" : "840";
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Payment amount must be greater than zero");
  }

  const formattedAmount =
    normCurrency === "KHR" ? String(Math.round(numericAmount)) : numericAmount.toFixed(2);

  const safeAccountId = String(accountId || env.bakong.accountId || "pending_onboarding@abaa").slice(
    0,
    32
  );
  const safeMerchantName = String(merchantName || env.bakong.merchantName || "Likhit Digital")
    .trim()
    .slice(0, 25);
  const safeMerchantCity = String(merchantCity || env.bakong.merchantCity || "Phnom Penh")
    .trim()
    .slice(0, 15);
  const safeBillNumber = String(billNumber || `EVR-${Date.now()}`).slice(0, 25);

  // Tag 29: Merchant Account Information (Bakong individual/merchant account ID)
  const merchantAccountInfo = tlv("00", safeAccountId);

  // Tag 62: Additional Data Field Template (bill number reference)
  const additionalData = tlv("01", safeBillNumber);

  // Tag 99: Optional creation/expiration timestamp (ms)
  const createdMs = String(Date.now());
  const expiresMs = String(expiresAt instanceof Date ? expiresAt.getTime() : Date.now() + 15 * 60 * 1000);
  const timestampField = tlv("00", createdMs) + tlv("01", expiresMs);

  const payloadWithoutCrc =
    tlv("00", "01") + // Payload Format Indicator
    tlv("01", "12") + // Point of Initiation Method: 12 = Dynamic QR
    tlv("29", merchantAccountInfo) +
    tlv("52", "5999") + // Merchant Category Code
    tlv("53", currencyCode) +
    tlv("54", formattedAmount) +
    tlv("58", "KH") + // Country Code
    tlv("59", safeMerchantName) +
    tlv("60", safeMerchantCity) +
    tlv("62", additionalData) +
    tlv("99", timestampField) +
    "6304";

  const qrString = payloadWithoutCrc + computeCrc16(payloadWithoutCrc);
  const qrMd5 = crypto.createHash("md5").update(qrString).digest("hex");

  return {
    qrString,
    qrMd5,
    amount: Number(formattedAmount),
    currency: normCurrency,
    accountId: safeAccountId,
    merchantName: safeMerchantName,
    billNumber: safeBillNumber,
  };
}

/**
 * Pure validation helper for Bakong transaction verification responses.
 * Verifies exact amount, currency, receiving account, and non-empty hash.
 */
export function validateBakongTransactionData({
  txData,
  expectedAmount,
  expectedCurrency,
  expectedAccountId,
}) {
  if (!txData || typeof txData !== "object") {
    return { valid: false, reason: "Missing transaction payload" };
  }

  const txHash = String(txData.hash || txData.externalRef || "").trim();
  if (!txHash) {
    return { valid: false, reason: "Missing transaction hash" };
  }

  const txCurrency = String(txData.currency || "").toUpperCase();
  const expCurrency = String(expectedCurrency || "USD").toUpperCase();
  if (txCurrency !== expCurrency) {
    return {
      valid: false,
      reason: `Currency mismatch: expected ${expCurrency}, got ${txCurrency || "unknown"}`,
    };
  }

  const txAmount = Number(txData.amount);
  const expAmount = Number(expectedAmount);
  if (!Number.isFinite(txAmount) || Math.abs(txAmount - expAmount) > 0.005) {
    return {
      valid: false,
      reason: `Amount mismatch: expected ${expAmount.toFixed(2)}, got ${txAmount}`,
    };
  }

  const txToAccount = String(txData.toAccountId || "").trim().toLowerCase();
  const expAccount = String(expectedAccountId || "").trim().toLowerCase();
  if (expAccount && txToAccount && txToAccount !== expAccount) {
    return {
      valid: false,
      reason: `Receiving account mismatch: expected ${expAccount}, got ${txToAccount}`,
    };
  }

  return {
    valid: true,
    txHash,
    txAmount,
    txCurrency,
    fromAccountId: String(txData.fromAccountId || "").trim(),
    toAccountId: txToAccount,
    acknowledgedDateMs: txData.acknowledgedDateMs || null,
  };
}

/**
 * Calls the official National Bank of Cambodia Bakong Open API endpoint:
 * POST {BAKONG_API_BASE_URL}/v1/check_transaction_by_md5
 */
export async function checkBakongTransactionByMd5(md5) {
  const status = getBakongConfigStatus();
  if (!status.configured) {
    return {
      state: "NOT_CONFIGURED",
      message: `Bakong live verification requires ${status.missingFields.join(" and ")} in backend environment variables.`,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${env.bakong.baseUrl}/v1/check_transaction_by_md5`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.bakong.apiToken}`,
      },
      body: JSON.stringify({ md5 }),
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload) {
      return {
        state: "ERROR",
        message: `Bakong API returned HTTP ${response.status}`,
      };
    }

    // Official Bakong Open API: responseCode === 0 indicates transaction found/completed
    if (Number(payload.responseCode) === 0 && payload.data) {
      return {
        state: "FOUND",
        data: payload.data,
      };
    }

    return {
      state: "PENDING",
      message: payload.responseMessage || "Transaction not yet received",
    };
  } catch (err) {
    return {
      state: "ERROR",
      message: err?.name === "AbortError" ? "Bakong API request timed out" : "Unable to reach Bakong API",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function getKhqrMetaMap() {
  const row = await prisma.platformSetting.findUnique({ where: { key: KHQR_META_KEY } });
  const val = row?.valueJson;
  return val && typeof val === "object" && !Array.isArray(val) ? val : {};
}

export async function saveKhqrMetaMap(map) {
  await prisma.platformSetting.upsert({
    where: { key: KHQR_META_KEY },
    update: { valueJson: map },
    create: { key: KHQR_META_KEY, valueJson: map },
  });
  return map;
}

export async function getUsedTxHashesMap() {
  const row = await prisma.platformSetting.findUnique({ where: { key: KHQR_USED_HASHES_KEY } });
  const val = row?.valueJson;
  return val && typeof val === "object" && !Array.isArray(val) ? val : {};
}

export async function saveUsedTxHashesMap(map) {
  await prisma.platformSetting.upsert({
    where: { key: KHQR_USED_HASHES_KEY },
    update: { valueJson: map },
    create: { key: KHQR_USED_HASHES_KEY, valueJson: map },
  });
  return map;
}
