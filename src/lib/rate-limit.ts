/**
 * Simple in-memory rate limiter for API routes.
 * Tracks requests per IP with a sliding window.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key);
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export function rateLimit(
  ip: string,
  config: RateLimitConfig
): { success: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const key = ip;
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return { success: true, remaining: config.maxRequests - 1, resetIn: config.windowMs };
  }

  if (entry.count >= config.maxRequests) {
    return { success: false, remaining: 0, resetIn: entry.resetAt - now };
  }

  entry.count++;
  return { success: true, remaining: config.maxRequests - entry.count, resetIn: entry.resetAt - now };
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = request.headers.get("x-real-ip");
  if (real) return real;
  return "127.0.0.1";
}

// Preset configs
export const RATE_LIMITS = {
  ai: { maxRequests: 20, windowMs: 60 * 1000 },         // 20 req/min for AI
  aiChat: { maxRequests: 30, windowMs: 60 * 1000 },      // 30 req/min for chat
  search: { maxRequests: 60, windowMs: 60 * 1000 },      // 60 req/min for search
  general: { maxRequests: 100, windowMs: 60 * 1000 },    // 100 req/min general
  seed: { maxRequests: 2, windowMs: 60 * 60 * 1000 },    // 2 req/hour for seed
} as const;
