import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/server/lib/rate-limit';
import { asTrimmedString, PayloadTooLargeError, readJsonBody } from '@/server/lib/validation';
import { recordActivity } from '@/server/services/portfolio';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'project_live_click',
  'project_code_click',
  'resume_click',
]);

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit('track', ip, 60, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await readJsonBody(request, 4 * 1024);
    const eventType = asTrimmedString(body?.eventType, 60) ?? '';
    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ error: 'Unsupported event type.' }, { status: 400 });
    }

    const path = asTrimmedString(body?.path, 120) || '/';
    const target = asTrimmedString(body?.target, 120);
    const deviceType =
      body?.deviceType === 'mobile' || body?.deviceType === 'tablet' ? body.deviceType : 'desktop';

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
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false }, { status: 413 });
    }
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
