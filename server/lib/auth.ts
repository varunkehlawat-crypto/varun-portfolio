// Server-side admin JWT session helpers — never import into Client Components.
import { createHash, timingSafeEqual } from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { getAdminAuthConfig, getJwtSecret, isProduction } from '@/server/config/env';

export const ADMIN_COOKIE_NAME = 'admin_token';
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24;

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getJwtSecret();
  if (!secret) return false;
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    return (
      typeof decoded === 'object' && decoded !== null && (decoded as { role?: string }).role === 'admin'
    );
  } catch {
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminToken(token);
  } catch {
    return false;
  }
}

export function signAdminToken(): string {
  const secret = getJwtSecret();
  if (!secret) throw new Error('JWT_SECRET is not configured.');
  return jwt.sign({ role: 'admin' }, secret, { algorithm: 'HS256', expiresIn: ADMIN_SESSION_SECONDS });
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export type CredentialCheck = 'ok' | 'invalid' | 'not_configured';

/**
 * Timing-safe credential verification. The email is compared via fixed-length
 * SHA-256 digests; the password via bcrypt (which is constant-time itself).
 * bcrypt always runs, even for a wrong email, so response time leaks nothing.
 */
export async function verifyAdminCredentials(email: string, password: string): Promise<CredentialCheck> {
  const config = getAdminAuthConfig();
  if (!config) return 'not_configured';

  const emailMatches = timingSafeEqual(digest(email.trim().toLowerCase()), digest(config.email));
  let passwordMatches = false;
  try {
    passwordMatches = await bcrypt.compare(password, config.passwordHash);
  } catch {
    passwordMatches = false;
  }
  return emailMatches && passwordMatches ? 'ok' : 'invalid';
}

export function adminCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax' as const,
    maxAge,
    path: '/',
  };
}
