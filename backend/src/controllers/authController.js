import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";
import { sendVerificationOtpEmail } from "../utils/mailer.js";
import { getAllPricingPackages } from "../utils/pricingPackages.js";
import { getCustomerAllowedTemplateSet } from "../utils/templateAccess.js";
import {
  generateUniqueUsername,
  isValidUsername,
  normalizeUsername,
} from "../utils/username.js";
import {
  exchangeTelegramCode,
  generateOidcSecrets,
  getTelegramDiscovery,
  parseCookieHeader,
  safeTimingEqual,
  signCookiePayload,
  verifyCookiePayload,
  verifyTelegramIdToken,
} from "../utils/telegramOidc.js";

const OTP_TTL_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email || null,
    username: user.username || null,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    isEmailVerified: Boolean(user.isEmailVerified),
    telegramId: user.telegramId || null,
    telegramUsername: user.telegramUsername || null,
    avatarUrl: user.avatarUrl || null,
    createdAt: user.createdAt,
  };
}

function verifyTelegramAuthPayload(payload, botToken, maxAgeSeconds) {
  const { hash, ...fields } = payload;

  const dataCheckString = Object.keys(fields)
    .filter((key) => fields[key] !== undefined && fields[key] !== null && fields[key] !== "")
    .sort()
    .map((key) => `${key}=${fields[key]}`)
    .join("\n");

  const secretKey = crypto.createHash("sha256").update(botToken).digest();
  const computedHashHex = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const providedHash = Buffer.from(String(hash).toLowerCase(), "hex");
  const computedHash = Buffer.from(computedHashHex, "hex");

  if (
    providedHash.length !== computedHash.length ||
    !crypto.timingSafeEqual(providedHash, computedHash)
  ) {
    throw new ApiError(401, "Invalid Telegram authentication signature");
  }

  const authDate = Number(payload.auth_date);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate <= 0) {
    throw new ApiError(401, "Invalid Telegram authentication timestamp");
  }
  if (authDate > nowSeconds + 60) {
    throw new ApiError(401, "Telegram authentication timestamp is in the future");
  }
  if (nowSeconds - authDate > maxAgeSeconds) {
    throw new ApiError(401, "Telegram login session has expired. Please try again.");
  }
}

function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

async function issueEmailOtp(user) {
  // Remove previous OTPs for this user/purpose
  await prisma.emailOtp.deleteMany({
    where: { userId: user.id, purpose: "VERIFY_EMAIL" },
  });

  const code = generateOtpCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.emailOtp.create({
    data: {
      userId: user.id,
      email: user.email,
      codeHash,
      purpose: "VERIFY_EMAIL",
      expiresAt,
    },
  });

  const delivery = await sendVerificationOtpEmail({
    to: user.email,
    fullName: user.fullName,
    code,
  });

  return {
    expiresAt,
    devOtp: env.nodeEnv !== "production" && delivery.devFallback ? code : undefined,
    emailSent: delivery.delivered,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { email, username, password, fullName, phone } = req.body;
  const rawUsername = username !== undefined && username !== null ? String(username).trim() : "";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.isEmailVerified) {
    throw new ApiError(409, "An account with this email already exists");
  }

  let normalizedUsername = null;
  if (rawUsername) {
    normalizedUsername = normalizeUsername(rawUsername);
    if (!isValidUsername(normalizedUsername)) {
      throw new ApiError(
        400,
        "Username must be 3–30 characters using lowercase letters, numbers, dots, underscores, or hyphens."
      );
    }
    const usernameOwner = await prisma.user.findFirst({
      where: {
        username: { equals: normalizedUsername, mode: "insensitive" },
        ...(existing ? { NOT: { id: existing.id } } : {}),
      },
    });
    if (usernameOwner) {
      throw new ApiError(409, "This username is already taken");
    }
  } else if (existing?.username) {
    normalizedUsername = existing.username;
  } else {
    normalizedUsername = await generateUniqueUsername(
      prisma,
      fullName,
      email.split("@")[0],
      existing?.id || null
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            fullName,
            phone: phone || null,
            username: normalizedUsername,
            passwordHash,
          },
        })
      : await prisma.user.create({
          data: {
            email,
            username: normalizedUsername,
            passwordHash,
            fullName,
            phone: phone || null,
            role: "CUSTOMER",
            isEmailVerified: false,
          },
        });
  } catch (err) {
    if (err?.code === "P2002" && err?.meta?.target?.includes?.("username")) {
      throw new ApiError(409, "This username is already taken");
    }
    throw err;
  }

  const otpInfo = await issueEmailOtp(user);

  await logActivity({
    userId: user.id,
    action: "USER_REGISTERED_PENDING_OTP",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: otpInfo.emailSent
      ? "Verification code sent to your email."
      : "Account created. Check the server console for your verification code (SMTP not configured yet).",
    data: {
      requiresVerification: true,
      email: user.email,
      expiresAt: otpInfo.expiresAt,
      ...(otpInfo.devOtp ? { devOtp: otpInfo.devOtp } : {}),
    },
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, code } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(404, "No account found with this email");
  }
  if (user.isEmailVerified) {
    const token = signToken(user);
    return res.json({
      success: true,
      data: { token, user: sanitizeUser(user) },
    });
  }

  const otpRecord = await prisma.emailOtp.findFirst({
    where: { userId: user.id, purpose: "VERIFY_EMAIL" },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord) {
    throw new ApiError(400, "Verification code not found. Please request a new code.");
  }

  if (otpRecord.expiresAt < new Date()) {
    await prisma.emailOtp.deleteMany({ where: { userId: user.id, purpose: "VERIFY_EMAIL" } });
    throw new ApiError(400, "Verification code has expired. Please request a new code.");
  }

  if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
    await prisma.emailOtp.deleteMany({ where: { userId: user.id, purpose: "VERIFY_EMAIL" } });
    throw new ApiError(429, "Too many invalid attempts. Please request a new code.");
  }

  const isValid = await bcrypt.compare(code, otpRecord.codeHash);
  if (!isValid) {
    await prisma.emailOtp.update({
      where: { id: otpRecord.id },
      data: { attempts: { increment: 1 } },
    });
    const remaining = Math.max(0, OTP_MAX_ATTEMPTS - (otpRecord.attempts + 1));
    throw new ApiError(
      400,
      `Invalid verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
    );
  }

  const verifiedUser = await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifiedAt: new Date() },
  });
  await prisma.emailOtp.deleteMany({ where: { userId: user.id, purpose: "VERIFY_EMAIL" } });

  await logActivity({
    userId: verifiedUser.id,
    action: "USER_EMAIL_VERIFIED",
    entityType: "User",
    entityId: verifiedUser.id,
    ipAddress: req.ip,
  });

  const token = signToken(verifiedUser);
  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(verifiedUser),
    },
  });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(404, "No account found with this email");
  }
  if (user.isEmailVerified) {
    throw new ApiError(400, "This email is already verified. Please sign in.");
  }

  const latest = await prisma.emailOtp.findFirst({
    where: { userId: user.id, purpose: "VERIFY_EMAIL" },
    orderBy: { createdAt: "desc" },
  });

  if (latest && Date.now() - latest.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    const waitSec = Math.ceil(
      (OTP_RESEND_COOLDOWN_MS - (Date.now() - latest.createdAt.getTime())) / 1000
    );
    throw new ApiError(429, `Please wait ${waitSec}s before requesting another code.`);
  }

  const otpInfo = await issueEmailOtp(user);
  res.json({
    success: true,
    message: otpInfo.emailSent
      ? "A new verification code has been sent."
      : "New code generated (SMTP not configured — check server console).",
    data: {
      expiresAt: otpInfo.expiresAt,
      ...(otpInfo.devOtp ? { devOtp: otpInfo.devOtp } : {}),
    },
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  if (!env.google.clientId) {
    throw new ApiError(
      503,
      "Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID in backend/.env."
    );
  }

  const { credential } = req.body;
  const googleClient = new OAuth2Client(env.google.clientId);

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.google.clientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, "Invalid or expired Google sign-in token");
  }

  if (!payload?.email || !payload.email_verified) {
    throw new ApiError(400, "Google account email is not verified");
  }

  const email = payload.email.toLowerCase().trim();
  const googleId = payload.sub;
  const fullName = payload.name || email.split("@")[0];
  const avatarUrl = payload.picture || null;

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ googleId }, { email }],
    },
  });

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, "This account has been deactivated");
    }
    const generatedUsername = !user.username
      ? await generateUniqueUsername(prisma, user.fullName || fullName, email.split("@")[0], user.id)
      : undefined;
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        googleId: user.googleId || googleId,
        ...(generatedUsername ? { username: generatedUsername } : {}),
        isEmailVerified: true,
        emailVerifiedAt: user.emailVerifiedAt || new Date(),
        avatarUrl: user.avatarUrl || avatarUrl,
      },
    });
  } else {
    const randomPassword = crypto.randomBytes(32).toString("hex");
    const passwordHash = await bcrypt.hash(randomPassword, 12);
    const username = await generateUniqueUsername(prisma, fullName, email.split("@")[0]);
    user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        fullName,
        googleId,
        avatarUrl,
        role: "CUSTOMER",
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });
  }

  await logActivity({
    userId: user.id,
    action: "USER_GOOGLE_LOGIN",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  const token = signToken(user);
  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const telegramAuth = asyncHandler(async (req, res) => {
  if (!env.telegram.botToken) {
    throw new ApiError(
      503,
      "Telegram login is not configured yet. Add TELEGRAM_BOT_TOKEN in backend/.env."
    );
  }

  verifyTelegramAuthPayload(
    req.body,
    env.telegram.botToken,
    env.telegram.authMaxAgeSeconds
  );

  const telegramId = String(req.body.id);
  const telegramUsername = req.body.username ? String(req.body.username).trim() : null;
  const fullName =
    [req.body.first_name, req.body.last_name].filter(Boolean).join(" ").trim() ||
    telegramUsername ||
    "Telegram User";
  const avatarUrl = req.body.photo_url ? String(req.body.photo_url).trim() : null;

  // Strictly match by unique telegramId — never merge by username or display name.
  let user = await prisma.user.findUnique({
    where: { telegramId },
  });

  let action = "USER_TELEGRAM_LOGIN";

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, "This account has been deactivated");
    }

    const generatedUsername = !user.username
      ? await generateUniqueUsername(
          prisma,
          telegramUsername || user.fullName || fullName,
          `tg${telegramId}`,
          user.id
        )
      : undefined;

    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        telegramUsername,
        ...(generatedUsername ? { username: generatedUsername } : {}),
        avatarUrl: user.avatarUrl || avatarUrl,
      },
    });
  } else {
    action = "USER_TELEGRAM_REGISTERED";
    const username = await generateUniqueUsername(
      prisma,
      telegramUsername || fullName,
      `tg${telegramId}`
    );
    user = await prisma.user.create({
      data: {
        telegramId,
        telegramUsername,
        username,
        fullName,
        avatarUrl,
        email: null,
        passwordHash: null,
        role: "CUSTOMER",
        isEmailVerified: false,
      },
    });
  }

  await logActivity({
    userId: user.id,
    action,
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  const token = signToken(user);
  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

const TG_OIDC_COOKIE = "evora_tg_oidc";
const TG_LOGIN_COOKIE = "evora_tg_login";

function getAllowedFrontendOrigins() {
  const configured = String(env.frontendUrl || "http://localhost:5173")
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return configured.length > 0 ? configured : ["http://localhost:5173"];
}

function getPrimaryFrontendUrl() {
  return getAllowedFrontendOrigins()[0];
}

function resolveSafeReturnOrigin(req) {
  const allowed = getAllowedFrontendOrigins();
  const candidates = [];

  if (req.query?.return_origin) {
    candidates.push(String(req.query.return_origin).trim());
  }
  if (req.headers?.origin) {
    candidates.push(String(req.headers.origin).trim());
  }
  if (req.headers?.referer) {
    try {
      candidates.push(new URL(String(req.headers.referer)).origin);
    } catch {
      // ignore invalid referer
    }
  }

  for (const raw of candidates) {
    try {
      const origin = new URL(raw).origin.replace(/\/+$/, "");
      if (allowed.includes(origin)) return origin;
      if (
        env.nodeEnv !== "production" &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
      ) {
        return origin;
      }
      if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
        return origin;
      }
    } catch {
      // ignore malformed URL
    }
  }

  return getPrimaryFrontendUrl();
}

function getCookieSecurityOptions(maxAgeMs) {
  const isProd = env.nodeEnv === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: maxAgeMs,
  };
}

export const telegramOidcConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      oidcConfigured: Boolean(
        env.telegram.clientId && env.telegram.clientSecret && env.telegram.redirectUri
      ),
      widgetConfigured: Boolean(env.telegram.botToken),
    },
  });
});

export const telegramOidcStart = asyncHandler(async (req, res) => {
  const returnOrigin = resolveSafeReturnOrigin(req);
  if (!env.telegram.clientId || !env.telegram.clientSecret || !env.telegram.redirectUri) {
    return res.redirect(
      `${returnOrigin}/login?telegram_error=${encodeURIComponent(
        "Telegram OIDC is not configured yet. Add TELEGRAM_CLIENT_ID, TELEGRAM_CLIENT_SECRET, and TELEGRAM_REDIRECT_URI in backend/.env."
      )}`
    );
  }

  const discovery = await getTelegramDiscovery(env.telegram.issuer);
  const { state, nonce, codeVerifier, codeChallenge } = generateOidcSecrets();

  const cookieValue = signCookiePayload(
    {
      state,
      nonce,
      codeVerifier,
      returnOrigin,
      exp: Date.now() + 10 * 60 * 1000,
    },
    env.jwtSecret
  );
  res.cookie(TG_OIDC_COOKIE, cookieValue, getCookieSecurityOptions(10 * 60 * 1000));

  const authUrl = new URL(discovery.authorization_endpoint);
  authUrl.searchParams.set("client_id", env.telegram.clientId);
  authUrl.searchParams.set("redirect_uri", env.telegram.redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("nonce", nonce);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  return res.redirect(authUrl.toString());
});

export const telegramOidcCallback = asyncHandler(async (req, res) => {
  const clearOpts = { ...getCookieSecurityOptions(0), maxAge: 0 };
  const rawOidcCookie = parseCookieHeader(req.headers.cookie, TG_OIDC_COOKIE);
  res.clearCookie(TG_OIDC_COOKIE, clearOpts);

  const oidcSession = verifyCookiePayload(rawOidcCookie, env.jwtSecret);
  const frontendUrl = oidcSession?.returnOrigin || getPrimaryFrontendUrl();

  if (req.query.error) {
    const desc =
      req.query.error === "access_denied"
        ? "Telegram login was cancelled."
        : "Telegram authentication could not be completed. Please try again.";
    return res.redirect(`${frontendUrl}/login?telegram_error=${encodeURIComponent(desc)}`);
  }

  const code = String(req.query.code || "").trim();
  const returnedState = String(req.query.state || "").trim();

  if (!code || !returnedState) {
    return res.redirect(
      `${frontendUrl}/login?telegram_error=${encodeURIComponent(
        "Missing authorization code or state from Telegram."
      )}`
    );
  }

  if (!oidcSession || !safeTimingEqual(oidcSession.state, returnedState)) {
    return res.redirect(
      `${frontendUrl}/login?telegram_error=${encodeURIComponent(
        "Invalid or expired Telegram login state. Please try again."
      )}`
    );
  }

  try {
    const discovery = await getTelegramDiscovery(env.telegram.issuer);
    const tokenResponse = await exchangeTelegramCode({
      tokenEndpoint: discovery.token_endpoint,
      clientId: env.telegram.clientId,
      clientSecret: env.telegram.clientSecret,
      code,
      redirectUri: env.telegram.redirectUri,
      codeVerifier: oidcSession.codeVerifier,
    });

    const claims = await verifyTelegramIdToken(tokenResponse.id_token, {
      expectedIssuer: discovery.issuer || env.telegram.issuer,
      expectedAudience: env.telegram.clientId,
      expectedNonce: oidcSession.nonce,
      jwksUri: discovery.jwks_uri,
    });

    const telegramId = String(claims.id || claims.sub || "").trim();
    if (!telegramId) {
      throw new ApiError(401, "Telegram ID token did not include a user identifier.");
    }

    const telegramUsername = claims.preferred_username
      ? String(claims.preferred_username).trim()
      : null;
    const fullName =
      [claims.given_name, claims.family_name].filter(Boolean).join(" ").trim() ||
      (claims.name ? String(claims.name).trim() : "") ||
      telegramUsername ||
      "Telegram User";
    const avatarUrl = claims.picture ? String(claims.picture).trim() : null;

    // Strictly match by unique telegramId — never merge by unverified email or username.
    let user = await prisma.user.findUnique({ where: { telegramId } });
    let action = "USER_TELEGRAM_OIDC_LOGIN";

    if (user) {
      if (!user.isActive) {
        return res.redirect(
          `${frontendUrl}/login?telegram_error=${encodeURIComponent(
            "This account has been deactivated."
          )}`
        );
      }

      const generatedUsername = !user.username
        ? await generateUniqueUsername(
            prisma,
            telegramUsername || user.fullName || fullName,
            `tg${telegramId}`,
            user.id
          )
        : undefined;

      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          telegramUsername,
          ...(generatedUsername ? { username: generatedUsername } : {}),
          avatarUrl: user.avatarUrl || avatarUrl,
        },
      });
    } else {
      action = "USER_TELEGRAM_OIDC_REGISTERED";
      const username = await generateUniqueUsername(
        prisma,
        telegramUsername || fullName,
        `tg${telegramId}`
      );
      user = await prisma.user.create({
        data: {
          telegramId,
          telegramUsername,
          username,
          fullName,
          avatarUrl,
          email: null,
          passwordHash: null,
          role: "CUSTOMER",
          isEmailVerified: false,
        },
      });
    }

    await logActivity({
      userId: user.id,
      action,
      entityType: "User",
      entityId: user.id,
      ipAddress: req.ip,
    });

    const loginCookieValue = signCookiePayload(
      { userId: user.id, exp: Date.now() + 2 * 60 * 1000 },
      env.jwtSecret
    );
    res.cookie(TG_LOGIN_COOKIE, loginCookieValue, getCookieSecurityOptions(2 * 60 * 1000));

    return res.redirect(`${frontendUrl}/login?telegram_success=1`);
  } catch (err) {
    const safeMsg =
      err instanceof ApiError
        ? err.message
        : "Telegram authentication failed. Please try again.";
    return res.redirect(`${frontendUrl}/login?telegram_error=${encodeURIComponent(safeMsg)}`);
  }
});

export const telegramOidcSession = asyncHandler(async (req, res) => {
  const clearOpts = { ...getCookieSecurityOptions(0), maxAge: 0 };
  const rawCookie = parseCookieHeader(req.headers.cookie, TG_LOGIN_COOKIE);
  res.clearCookie(TG_LOGIN_COOKIE, clearOpts);

  const payload = verifyCookiePayload(rawCookie, env.jwtSecret);
  if (!payload?.userId) {
    throw new ApiError(401, "Telegram login session expired or already used.");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.isActive) {
    throw new ApiError(401, "Account not found or deactivated.");
  }

  const token = signToken(user);
  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

const LOGIN_USER_SELECT = {
  id: true,
  email: true,
  username: true,
  passwordHash: true,
  fullName: true,
  phone: true,
  role: true,
  isActive: true,
  isEmailVerified: true,
  telegramId: true,
  telegramUsername: true,
  avatarUrl: true,
  createdAt: true,
};

export const login = asyncHandler(async (req, res) => {
  const rawIdentifier = (req.body.identifier || req.body.email || "").trim();
  const { password } = req.body;

  let candidates = [];
  if (rawIdentifier.includes("@")) {
    const normalizedEmail = rawIdentifier.toLowerCase();
    const directMatch = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: LOGIN_USER_SELECT,
    });
    if (directMatch) {
      candidates = [directMatch];
    } else {
      const fallbackMatch = await prisma.user.findFirst({
        where: { email: { equals: rawIdentifier, mode: "insensitive" } },
        select: LOGIN_USER_SELECT,
      });
      if (fallbackMatch) {
        candidates = [fallbackMatch];
      }
    }
  } else {
    candidates = await prisma.user.findMany({
      where: {
        OR: [
          { username: { equals: rawIdentifier, mode: "insensitive" } },
          { phone: rawIdentifier },
          { fullName: { equals: rawIdentifier, mode: "insensitive" } },
        ],
      },
      select: LOGIN_USER_SELECT,
      take: 5,
    });
  }

  let user = null;
  for (const candidate of candidates) {
    if (!candidate.isActive || !candidate.passwordHash) continue;
    const isMatch = await bcrypt.compare(password, candidate.passwordHash);
    if (isMatch) {
      user = candidate;
      break;
    }
  }

  if (!user) {
    throw new ApiError(401, "Invalid email, phone, username, or password");
  }

  const token = signToken(user);

  // Do not block the login response on audit log persistence.
  void logActivity({
    userId: user.id,
    action: "USER_LOGIN",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  let subscription = {
    planName: "Free Plan",
    planSlug: "free",
    isFree: true,
    packageSlugs: [],
    unlockedTemplateCount: 0,
  };

  if (req.user.role === "ADMIN") {
    subscription = {
      planName: "Admin",
      planSlug: "admin",
      isFree: false,
      packageSlugs: [],
      unlockedTemplateCount: null,
    };
  } else {
    try {
      const [{ packageSlugs, allowedSet }, allPackages] = await Promise.all([
        getCustomerAllowedTemplateSet(req.user.id),
        getAllPricingPackages(),
      ]);

      const matchedPackages = packageSlugs
        .map((slug) => allPackages.find((p) => p.slug === slug && p.status !== "ARCHIVED"))
        .filter(Boolean)
        .sort((a, b) => Number(b.price || 0) - Number(a.price || 0));

      if (matchedPackages.length > 0) {
        const best = matchedPackages[0];
        subscription = {
          planName: best.name,
          planSlug: best.slug,
          isFree: false,
          packageSlugs,
          unlockedTemplateCount: allowedSet.size,
        };
      } else if (allowedSet.size > 0) {
        subscription = {
          planName: "Custom Access",
          planSlug: "custom",
          isFree: false,
          packageSlugs: [],
          unlockedTemplateCount: allowedSet.size,
        };
      }
    } catch {
      // Keep default free subscription fallback if entitlement lookup fails
    }
  }

  res.json({
    success: true,
    data: { user: { ...req.user, subscription } },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user.passwordHash) {
    throw new ApiError(
      400,
      "This account uses social login and does not have a password set."
    );
  }
  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(400, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await logActivity({
    userId: user.id,
    action: "PASSWORD_CHANGED",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: "Password updated successfully",
  });
});
