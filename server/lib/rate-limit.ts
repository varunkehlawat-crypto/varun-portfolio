import { createHash } from 'crypto';
import { connectToDatabase } from '@/server/config/db';
import { isDatabaseConfigured } from '@/server/config/env';
import { RateLimitModel } from '@/server/models/RateLimit';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/** Best-effort client IP from Vercel / proxy headers. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

function hashKey(namespace: string, identifier: string): string {
  return createHash('sha256').update(`${namespace}:${identifier}`).digest('hex');
}

// ---------------------------------------------------------------------------
// In-memory limiter: used when MongoDB is not configured (local dev) or as a
// safety net if the database is briefly unreachable.
// ---------------------------------------------------------------------------
const globalForLimiter = globalThis as unknown as {
  __rateLimitMemory?: Map<string, { count: number; resetAt: number }>;
};
const memory = globalForLimiter.__rateLimitMemory ?? (globalForLimiter.__rateLimitMemory = new Map());

function memoryLimit(key: string, max: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now >= entry.resetAt) {
    memory.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  entry.count += 1;
  const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  return { allowed: entry.count <= max, remaining: Math.max(0, max - entry.count), retryAfterSeconds };
}

/**
 * Fixed-window rate limiter that works across stateless Vercel instances by
 * storing counters in MongoDB. A single atomic update either increments the
 * current window or starts a new one when the previous window has expired.
 */
export async function checkRateLimit(
  namespace: string,
  identifier: string,
  max: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const key = hashKey(namespace, identifier);

  if (!isDatabaseConfigured()) return memoryLimit(key, max, windowMs);

  try {
    await connectToDatabase();
    const now = new Date();
    const resetAt = new Date(now.getTime() + windowMs);
    const windowActive = { $gt: ['$expiresAt', now] };

    const doc = await RateLimitModel.findOneAndUpdate(
      { key },
      [
        {
          $set: {
            count: { $cond: [windowActive, { $add: ['$count', 1] }, 1] },
            expiresAt: { $cond: [windowActive, '$expiresAt', resetAt] },
          },
        },
      ],
      { upsert: true, returnDocument: 'after', updatePipeline: true, lean: true },
    );

    const count = doc?.count ?? 1;
    const expiresAt = doc?.expiresAt ? new Date(doc.expiresAt).getTime() : resetAt.getTime();
    return {
      allowed: count <= max,
      remaining: Math.max(0, max - count),
      retryAfterSeconds: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
    };
  } catch (err) {
    console.error('[rate-limit] MongoDB limiter unavailable, using memory fallback:', err);
    return memoryLimit(key, max, windowMs);
  }
}

export async function resetRateLimit(namespace: string, identifier: string): Promise<void> {
  const key = hashKey(namespace, identifier);
  memory.delete(key);
  if (!isDatabaseConfigured()) return;
  try {
    await connectToDatabase();
    await RateLimitModel.deleteOne({ key });
  } catch (err) {
    console.error('[rate-limit] Failed to reset limiter:', err);
  }
}
