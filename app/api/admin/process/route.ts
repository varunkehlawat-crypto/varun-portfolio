import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/server/lib/auth';
import { asTrimmedString, PayloadTooLargeError, readJsonBody } from '@/server/lib/validation';
import {
  getAdminPortfolioData,
  recordActivity,
  saveProcessStepsList,
} from '@/server/services/portfolio';
import type { CmsProcessStep, ProcessIconName } from '@/server/types/portfolio';

export const dynamic = 'force-dynamic';

function parseProcessIcon(raw: unknown): ProcessIconName {
  return raw === 'compass' || raw === 'layout' || raw === 'sparkles' || raw === 'rocket'
    ? raw
    : 'compass';
}

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({ processSteps: data.processSteps, source: data.source });
}

export async function PUT(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await readJsonBody(request, 16 * 1024);
    if (!body || !Array.isArray(body.processSteps)) {
      return NextResponse.json({ error: 'processSteps array is required.' }, { status: 400 });
    }

    const sanitizedSteps: CmsProcessStep[] = body.processSteps
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .slice(0, 12)
      .map((item, idx) => ({
        id: asTrimmedString(item.id, 80) || `step-${idx + 1}`,
        code: asTrimmedString(item.code, 8) || String(idx + 1).padStart(2, '0'),
        title: asTrimmedString(item.title, 160) || `Step ${idx + 1}`,
        detail: asTrimmedString(item.detail, 1200) || '',
        deliverable: asTrimmedString(item.deliverable, 160) || '',
        iconName: parseProcessIcon(item.iconName),
        sortOrder: idx,
      }));

    const saved = await saveProcessStepsList(sanitizedSteps);
    await recordActivity({
      category: 'admin',
      eventType: 'process_updated',
      path: '/admin/dashboard',
      detail: 'Updated Process workflow steps',
    });
    revalidatePath('/');
    return NextResponse.json({ processSteps: saved });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Process payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to update process steps.' }, { status: 500 });
  }
}
