import { NextResponse } from 'next/server';
import { recordActivity } from '@/backend/lib/portfolio-store';
import { checkRateLimit, getClientIp } from '@/backend/lib/rate-limit';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'project_live_click',
  'project_code_click',
  'resume_click',
]);

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit('track', ip, 60, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const eventType = typeof body?.eventType === 'string' ? body.eventType : '';
    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ error: 'Unsupported event type.' }, { status: 400 });
    }

    const path =
      typeof body?.path === 'string' ? body.path.slice(0, 120) : '/';
    const target =
      typeof body?.target === 'string' ? body.target.slice(0, 120) : undefined;
    const deviceType =
      body?.deviceType === 'mobile' || body?.deviceType === 'tablet'
        ? body.deviceType
        : 'desktop';

    const detailMap: Record<string, string> = {
      page_view: `Visited ${path} (${deviceType})`,
      project_live_click: `Opened live demo: ${target || 'Project'}`,
      project_code_click: `Opened repository: ${target || 'Project'}`,
      resume_click: 'Opened resume PDF',
    };

    await recordActivity({
      category: 'visitor',
      eventType,
      path,
      deviceType,
      target,
      detail: detailMap[eventType],
    });

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
