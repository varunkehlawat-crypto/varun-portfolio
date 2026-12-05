/**
 * Server-only environment access. Nothing here throws at import time, so the
 * public site keeps rendering from static fallback data when keys are missing.
 */

export function getMongoUri(): string | null {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) return null;
  return uri;
}

export function isDatabaseConfigured(): boolean {
  return getMongoUri() !== null;
}

/**
 * Removes wrapping quotes and `\$` escapes that often sneak in when a bcrypt hash
 * is copied from a local `.env` file into the Vercel dashboard.
 */
function normalizeSecret(raw: string | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1).trim();
  }
  value = value.replace(/\\\$/g, '$');
  return value || null;
}

export interface AdminAuthConfig {
  email: string;
  passwordHash: string;
  jwtSecret: string;
}

/** Returns null (never throws) when admin auth is not fully configured. */
export function getAdminAuthConfig(): AdminAuthConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = normalizeSecret(process.env.ADMIN_PASSWORD_HASH);
  const jwtSecret = getJwtSecret();
  if (!email || !passwordHash || !jwtSecret) return null;
  return { email, passwordHash, jwtSecret };
}

export function getJwtSecret(): string | null {
  const secret = normalizeSecret(process.env.JWT_SECRET);
  if (!secret || secret.length < 32) return null;
  return secret;
}

/** Allowed browser origin for state-changing admin requests (optional). */
export function getFrontendOrigin(): string | null {
  const raw = process.env.FRONTEND_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export const isProduction = process.env.NODE_ENV === 'production';
