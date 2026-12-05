import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated } from '@/backend/lib/auth';
import {
  getAdminPortfolioData,
  recordActivity,
  saveProcessStepsList,
} from '@/backend/lib/portfolio-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({ processSteps: data.processSteps, storageMode: data.storageMode });
}

export async function PUT(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.processSteps)) {
      return NextResponse.json({ error: 'processSteps array is required.' }, { status: 400 });
    }
    const saved = await saveProcessStepsList(body.processSteps);
    await recordActivity({
      category: 'admin',
      eventType: 'process_updated',
      path: '/admin/dashboard',
      detail: 'Updated Process workflow steps',
    });
    revalidatePath('/');
    return NextResponse.json({ processSteps: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update process steps.' },
      { status: 500 },
    );
  }
}
