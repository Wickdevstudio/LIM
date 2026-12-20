/**
 * Lightweight sliding-window rate limiter for Netlify serverless route handlers.
 * Protects sensitive endpoints (auth, verification lookup, application submit)
 * against burst abuse within each warm function instance.
 * Note: For multi-region distributed rate limiting at scale, pair with Netlify Edge
 * rate limiting or Upstash Redis.
 */
interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = store.get(key) ?? { timestamps: [] };
  const validTimestamps = existing.timestamps.filter((t) => t > windowStart);

  if (validTimestamps.length >= limit) {
    store.set(key, { timestamps: validTimestamps });
    return {
      allowed: false,
      remaining: 0,
      resetAt: validTimestamps[0] + windowMs,
    };
  }

  validTimestamps.push(now);
  store.set(key, { timestamps: validTimestamps });

  if (store.size > 5000) {
    // Periodic cleanup to keep memory bounded
    for (const [k, v] of store.entries()) {
      if (v.timestamps.every((t) => t <= windowStart)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - validTimestamps.length),
    resetAt: now + windowMs,
  };
}
