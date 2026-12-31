import crypto from "node:crypto";
import ApiError from "./ApiError.js";

const DEFAULT_ISSUER = "https://oauth.telegram.org";
const DEFAULT_DISCOVERY = {
  issuer: DEFAULT_ISSUER,
  authorization_endpoint: `${DEFAULT_ISSUER}/auth`,
  token_endpoint: `${DEFAULT_ISSUER}/token`,
  jwks_uri: `${DEFAULT_ISSUER}/.well-known/jwks.json`,
};

let discoveryCache = { data: null, expiresAt: 0 };
let jwksCache = { keys: [], expiresAt: 0 };

function base64UrlEncode(buf) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(str) {
  const padded = String(str || "")
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(String(str || "").length / 4) * 4, "=");
  return Buffer.from(padded, "base64");
}

export function generateOidcSecrets() {
  const state = base64UrlEncode(crypto.randomBytes(24));
  const nonce = base64UrlEncode(crypto.randomBytes(24));
  const codeVerifier = base64UrlEncode(crypto.randomBytes(48));
  const codeChallenge = base64UrlEncode(
    crypto.createHash("sha256").update(codeVerifier).digest()
  );
  return { state, nonce, codeVerifier, codeChallenge };
}

export function signCookiePayload(payload, secret) {
  const data = base64UrlEncode(JSON.stringify(payload));
  const sig = base64UrlEncode(
    crypto.createHmac("sha256", secret).update(data).digest()
  );
  return `${data}.${sig}`;
}

export function verifyCookiePayload(rawCookie, secret) {
  if (!rawCookie || typeof rawCookie !== "string") return null;
  const parts = rawCookie.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", secret).update(data).digest()
  );
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(data).toString("utf8"));
    if (parsed?.exp && Date.now() > Number(parsed.exp)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader, name) {
  if (!cookieHeader || !name) return "";
  const pairs = String(cookieHeader).split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return "";
}

export async function getTelegramDiscovery(issuer = DEFAULT_ISSUER) {
  const now = Date.now();
  if (discoveryCache.data && now < discoveryCache.expiresAt) {
    return discoveryCache.data;
  }
  try {
    const cleanIssuer = issuer.replace(/\/+$/, "");
    const res = await fetch(`${cleanIssuer}/.well-known/openid-configuration`, {
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.authorization_endpoint && json?.token_endpoint && json?.jwks_uri) {
        discoveryCache = { data: json, expiresAt: now + 60 * 60 * 1000 };
        return json;
      }
    }
  } catch {
    // Fall back to official documented defaults
  }
  discoveryCache = { data: DEFAULT_DISCOVERY, expiresAt: now + 10 * 60 * 1000 };
  return DEFAULT_DISCOVERY;
}

async function fetchJwks(jwksUri, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && jwksCache.keys.length > 0 && now < jwksCache.expiresAt) {
    return jwksCache.keys;
  }
  const res = await fetch(jwksUri, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    throw new ApiError(502, "Unable to fetch Telegram OIDC signing keys (JWKS).");
  }
  const json = await res.json();
  const keys = Array.isArray(json?.keys) ? json.keys : [];
  if (keys.length === 0) {
    throw new ApiError(502, "Telegram OIDC JWKS returned no signing keys.");
  }
  jwksCache = { keys, expiresAt: now + 60 * 60 * 1000 };
  return keys;
}

function jwkAlgorithmForVerify(alg) {
  if (alg === "RS256" || alg === "ES256" || alg === "PS256") return "sha256";
  if (alg === "RS384" || alg === "ES384" || alg === "PS384") return "sha384";
  if (alg === "RS512" || alg === "ES512" || alg === "PS512") return "sha512";
  throw new ApiError(401, `Unsupported Telegram ID token algorithm: ${alg}`);
}

export async function verifyTelegramIdToken(
  idToken,
  { expectedIssuer, expectedAudience, expectedNonce, jwksUri }
) {
  const segments = String(idToken || "").split(".");
  if (segments.length !== 3) {
    throw new ApiError(401, "Invalid Telegram ID token format.");
  }

  let header;
  let claims;
  try {
    header = JSON.parse(base64UrlDecode(segments[0]).toString("utf8"));
    claims = JSON.parse(base64UrlDecode(segments[1]).toString("utf8"));
  } catch {
    throw new ApiError(401, "Unable to decode Telegram ID token.");
  }

  const digestAlg = jwkAlgorithmForVerify(header?.alg);
  let keys = await fetchJwks(jwksUri, false);
  let jwk = keys.find((k) => k.kid && k.kid === header?.kid) || (!header?.kid ? keys[0] : null);

  if (!jwk) {
    keys = await fetchJwks(jwksUri, true);
    jwk = keys.find((k) => k.kid && k.kid === header?.kid);
  }
  if (!jwk) {
    throw new ApiError(401, "Matching Telegram signing key not found.");
  }

  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const signingInput = Buffer.from(`${segments[0]}.${segments[1]}`, "utf8");
  const signature = base64UrlDecode(segments[2]);

  const verifyOptions =
    header.alg.startsWith("ES")
      ? { key: publicKey, dsaEncoding: "ieee-p1363" }
      : header.alg.startsWith("PS")
        ? { key: publicKey, padding: crypto.constants.RSA_PKCS1_PSS_PADDING }
        : publicKey;

  const isValid = crypto.verify(digestAlg, signingInput, verifyOptions, signature);
  if (!isValid) {
    throw new ApiError(401, "Telegram ID token signature verification failed.");
  }

  const cleanIssuer = String(expectedIssuer || DEFAULT_ISSUER).replace(/\/+$/, "");
  const tokenIssuer = String(claims?.iss || "").replace(/\/+$/, "");
  if (tokenIssuer !== cleanIssuer) {
    throw new ApiError(401, "Invalid Telegram ID token issuer.");
  }

  const audiences = Array.isArray(claims?.aud) ? claims.aud.map(String) : [String(claims?.aud || "")];
  if (!expectedAudience || !audiences.includes(String(expectedAudience))) {
    throw new ApiError(401, "Invalid Telegram ID token audience.");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!claims?.exp || nowSeconds >= Number(claims.exp)) {
    throw new ApiError(401, "Telegram ID token has expired.");
  }
  if (claims?.iat && Number(claims.iat) > nowSeconds + 120) {
    throw new ApiError(401, "Telegram ID token issued-at time is invalid.");
  }

  if (expectedNonce) {
    const a = Buffer.from(String(claims?.nonce || ""));
    const b = Buffer.from(String(expectedNonce));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new ApiError(401, "Invalid Telegram authentication nonce.");
    }
  }

  return claims;
}

export async function exchangeTelegramCode({
  tokenEndpoint,
  clientId,
  clientSecret,
  code,
  redirectUri,
  codeVerifier,
}) {
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basicAuth}`,
    },
    body: body.toString(),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new ApiError(401, "Telegram authorization code exchange failed or expired.");
  }

  const json = await res.json();
  if (!json?.id_token) {
    throw new ApiError(401, "Telegram token response did not include an ID token.");
  }

  return json;
}

export function safeTimingEqual(a, b) {
  const bufA = Buffer.from(String(a || ""));
  const bufB = Buffer.from(String(b || ""));
  return bufA.length > 0 && bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}
