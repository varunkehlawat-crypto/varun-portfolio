import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/server/lib/auth';
import { clearOldActivityLogs, getActivityOverview } from '@/server/services/portfolio';
import type { ActivityCategory } from '@/server/types/portfolio';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const rawCategory = searchParams.get('category');
  const category: ActivityCategory | undefined =
    rawCategory === 'visitor' || rawCategory === 'message' || rawCategory === 'admin'
      ? rawCategory
      : undefined;

  const overview = await getActivityOverview(category);
  return NextResponse.json(overview);
}

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const daysParam = Number(searchParams.get('olderThanDays') ?? '30');
  const olderThanDays = Number.isFinite(daysParam) && daysParam >= 0 ? daysParam : 30;
  await clearOldActivityLogs(olderThanDays);
  return NextResponse.json({ success: true });
}
