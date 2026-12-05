// Server-side admin JWT session helpers — never import into Client Components
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'admin_token';

function getJwtSecret(): string | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) return null;
  return secret;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getJwtSecret();
  if (!secret) return false;
  try {
    const decoded = jwt.verify(token, secret);
    return typeof decoded === 'object' && decoded !== null && (decoded as { role?: string }).role === 'admin';
  } catch {
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminToken(token);
  } catch {
    return false;
  }
}

export function signAdminToken(payload: { role: 'admin' }): string {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }
  return jwt.sign(payload, secret, { expiresIn: '8h' });
}
