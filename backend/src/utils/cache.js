const store = new Map();

/**
 * Lightweight in-memory TTL cache for read-heavy public endpoints.
 * Keeps zero external dependencies while cutting redundant PostgreSQL reads
 * inside warm Node/serverless instances.
 */
export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return entry.value;
}

export function setCached(key, value, ttlMs = 60_000) {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

export function invalidateCachePrefix(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function invalidateCacheKey(key) {
  store.delete(key);
}
