type CacheEntry<T = unknown> = {
  value: T;
  expiresAt: number;
};

const cache = new Map<string, CacheEntry>();

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key);

  if (!entry) {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry.value as T;
}

export function setCached<T>(
  key: string,
  value: T,
  ttlSeconds: number = 60
): void {
  const expiresAt = Date.now() + ttlSeconds * 1000;

  cache.set(key, {
    value,
    expiresAt,
  });
}

export function clearCache(): void {
  cache.clear();
}

export function deleteCached(key: string): boolean {
  return cache.delete(key);
}

export function hasCached(key: string): boolean {
  const entry = cache.get(key);

  if (!entry) {
    return false;
  }

  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return false;
  }

  return true;
}