/**
 * Input hardening helpers shared by every API route.
 */

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively drops keys that could be interpreted as MongoDB operators (`$...`),
 * dotted paths (`a.b`), or prototype-pollution vectors.
 */
export function stripMongoOperators<T>(value: T, depth = 0): T {
  if (depth > 8) return undefined as T;
  if (Array.isArray(value)) {
    return value.map((item) => stripMongoOperators(item, depth + 1)) as T;
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.') || FORBIDDEN_KEYS.has(key)) continue;
      clean[key] = stripMongoOperators(val, depth + 1);
    }
    return clean as T;
  }
  return value;
}

export class PayloadTooLargeError extends Error {}

/**
 * Reads a JSON body with a hard size cap and operator stripping.
 * Returns null for empty, oversized-safe, or malformed bodies.
 */
export async function readJsonBody(
  request: Request,
  maxBytes = 32 * 1024,
): Promise<Record<string, unknown> | null> {
  const text = await request.text().catch(() => '');
  if (!text) return null;
  if (text.length > maxBytes) throw new PayloadTooLargeError('Request body is too large.');
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return stripMongoOperators(parsed as Record<string, unknown>);
  } catch {
    return null;
  }
}

export function asTrimmedString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.trim().slice(0, maxLength);
}

export function asStringArray(value: unknown, maxItems: number, maxLength: number): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

/**
 * Accepts only http(s) URLs, root-relative paths, or mailto links, so admin
 * content can never inject `javascript:` URLs into the public site.
 */
export function asSafeUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, 300);
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'mailto:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100) || `item-${Date.now()}`
  );
}
