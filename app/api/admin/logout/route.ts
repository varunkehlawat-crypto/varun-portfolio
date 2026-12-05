import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, adminCookieOptions, isAdminAuthenticated } from '@/server/lib/auth';
import { recordActivity } from '@/server/services/portfolio';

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
  response.cookies.set(ADMIN_COOKIE_NAME, '', adminCookieOptions(0));
  return response;
}
