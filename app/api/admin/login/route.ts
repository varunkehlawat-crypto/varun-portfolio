import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { ADMIN_COOKIE_NAME, signAdminToken } from '@/backend/lib/auth';
import { recordActivity } from '@/backend/lib/portfolio-store';
import { checkRateLimit, getClientIp, resetRateLimit } from '@/backend/lib/rate-limit';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const FAILURE_DELAY_MS = 600;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit('admin-login', ip, MAX_LOGIN_ATTEMPTS, LOCKOUT_WINDOW_MS);

    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many failed attempts. Please wait a few minutes and try again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = await request.json().catch(() => null);
    const password = typeof body?.password === 'string' ? body.password : '';

    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!hash || !process.env.JWT_SECRET) {
      return NextResponse.json({ error: 'Authentication is not configured.' }, { status: 500 });
    }

    if (!password || !(await bcrypt.compare(password, hash))) {
      await sleep(FAILURE_DELAY_MS);
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    resetRateLimit('admin-login', ip);

    const token = signAdminToken({ role: 'admin' });
    await recordActivity({
      category: 'admin',
      eventType: 'admin_login',
      path: '/admin',
      detail: 'Signed in to portfolio dashboard',
    });

    const response = NextResponse.json({ success: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 8,
      path: '/',
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
