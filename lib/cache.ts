/**
 * Simple in-memory cache with TTL support.
 * Suitable for serverless / single-instance Node.js environments.
 * For multi-instance, replace with Redis/Upstash.
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

// Periodic cleanup every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000;
let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function ensureCleanup() {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
      if (entry.expiresAt <= now) store.delete(key);
    }
  }, CLEANUP_INTERVAL);
  // Allow process to exit naturally
  if (typeof cleanupTimer === "object" && "unref" in cleanupTimer) {
    cleanupTimer.unref();
  }
}

/**
 * Get or set a cache value.
 * @param key   Cache key
 * @param ttlMs TTL in milliseconds
 * @param fn    Async function to compute value on cache miss
 */
export async function cached<T>(
  key: string,
  ttlMs: number,
  fn: () => Promise<T>
): Promise<T> {
  ensureCleanup();

  const existing = store.get(key) as CacheEntry<T> | undefined;
  if (existing && existing.expiresAt > Date.now()) {
    return existing.data;
  }

  const data = await fn();
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
  return data;
}

/** Cache TTL presets */
export const TTL = {
  /** 5 minutes — for rapidly changing data (currency rates) */
  SHORT: 5 * 60 * 1000,
  /** 1 hour — for moderately changing data (economic indicators) */
  MEDIUM: 60 * 60 * 1000,
  /** 24 hours — for rarely changing data (country info, holidays) */
  LONG: 24 * 60 * 60 * 1000,
} as const;
