import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, isAdminAuthenticated } from '@/backend/lib/auth';
import { recordActivity } from '@/backend/lib/portfolio-store';

export async function POST() {
  if (isAdminAuthenticated()) {
    await recordActivity({
      category: 'admin',
      eventType: 'admin_logout',
      path: '/admin/dashboard',
      detail: 'Signed out of portfolio dashboard',
    });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });
  return response;
}
