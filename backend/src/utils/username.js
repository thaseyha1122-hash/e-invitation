export const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;

/**
 * Normalize a raw username string: lowercase, trim, remove spaces and unsupported characters.
 */
export function normalizeUsername(raw) {
  if (raw === null || raw === undefined) return "";
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 30);
}

/**
 * Check whether a normalized username satisfies allowed format rules.
 */
export function isValidUsername(username) {
  if (!username) return false;
  return USERNAME_REGEX.test(username);
}

/**
 * Build a clean base username from a customer's name (with fallback when name is non-Latin).
 */
export function buildUsernameBase(fullName, fallbackSeed = "user") {
  const fromName = normalizeUsername(fullName).replace(/^[._-]+|[._-]+$/g, "");
  if (fromName.length >= 3) {
    return fromName.slice(0, 24);
  }

  const fromFallback = normalizeUsername(fallbackSeed).replace(/^[._-]+|[._-]+$/g, "");
  if (fromFallback.length >= 3) {
    return fromFallback.slice(0, 24);
  }

  const combined = `${fromName}${fromFallback}` || "user";
  return combined.padEnd(3, "0").slice(0, 24);
}

/**
 * Generate a unique lowercase username in the database, appending a number on collision.
 */
export async function generateUniqueUsername(
  prisma,
  fullName,
  fallbackSeed = "user",
  excludeUserId = null
) {
  const base = buildUsernameBase(fullName, fallbackSeed);

  let candidate = base;
  let suffix = 1;

  // Try base, then base2, base3, ...
  while (suffix < 1000) {
    const existing = await prisma.user.findFirst({
      where: {
        username: { equals: candidate, mode: "insensitive" },
        ...(excludeUserId ? { NOT: { id: excludeUserId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
    suffix += 1;
    const suffixStr = String(suffix);
    candidate = `${base.slice(0, 30 - suffixStr.length)}${suffixStr}`;
  }

  // Extremely unlikely fallback using timestamp slice
  const stamp = String(Date.now()).slice(-6);
  return `${base.slice(0, 30 - stamp.length)}${stamp}`;
}
