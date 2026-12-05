import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_SECONDS,
  adminCookieOptions,
  signAdminToken,
  verifyAdminCredentials,
} from '@/server/lib/auth';
import { checkRateLimit, getClientIp, resetRateLimit } from '@/server/lib/rate-limit';
import { asTrimmedString, PayloadTooLargeError, readJsonBody } from '@/server/lib/validation';
import { recordActivity } from '@/server/services/portfolio';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const FAILURE_DELAY_MS = 600;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit('admin-login', ip, MAX_LOGIN_ATTEMPTS, LOCKOUT_WINDOW_MS);

    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many failed attempts. Please wait a few minutes and try again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = await readJsonBody(request, 4 * 1024);
    const email = asTrimmedString(body?.email, 160) ?? '';
    const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : '';

    if (!email || !password) {
      await sleep(FAILURE_DELAY_MS);
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const status = await verifyAdminCredentials(email, password);
    if (status === 'not_configured') {
      return NextResponse.json({ error: 'Authentication is not configured.' }, { status: 500 });
    }
    if (status === 'invalid') {
      await sleep(FAILURE_DELAY_MS);
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await resetRateLimit('admin-login', ip);

    const token = signAdminToken();
    await recordActivity({
      category: 'admin',
      eventType: 'admin_login',
      path: '/admin',
      detail: 'Signed in to portfolio dashboard',
    });

    const response = NextResponse.json({ success: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, adminCookieOptions(ADMIN_SESSION_SECONDS));
    return response;
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
