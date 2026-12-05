import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/server/lib/auth';
import {
  asSafeUrl,
  asTrimmedString,
  PayloadTooLargeError,
  readJsonBody,
} from '@/server/lib/validation';
import {
  getAdminPortfolioData,
  recordActivity,
  saveSiteSettings,
} from '@/server/services/portfolio';
import type { ParticleDensityPreset } from '@/server/types/portfolio';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({
    settings: data.settings,
    source: data.source,
  });
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await readJsonBody(request, 16 * 1024);
    if (!body) {
      return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
    }

    const density: ParticleDensityPreset | undefined =
      body.particleDensity === 'low' ||
      body.particleDensity === 'balanced' ||
      body.particleDensity === 'high'
        ? body.particleDensity
        : undefined;

    const updated = await saveSiteSettings({
      ...(asTrimmedString(body.eyebrow, 160) !== undefined && {
        eyebrow: asTrimmedString(body.eyebrow, 160),
      }),
      ...(asTrimmedString(body.headline, 200) !== undefined && {
        headline: asTrimmedString(body.headline, 200),
      }),
      ...(asTrimmedString(body.subheadline, 1200) !== undefined && {
        subheadline: asTrimmedString(body.subheadline, 1200),
      }),
      ...(typeof body.availabilityEnabled === 'boolean' && {
        availabilityEnabled: body.availabilityEnabled,
      }),
      ...(asTrimmedString(body.availabilityLabel, 160) !== undefined && {
        availabilityLabel: asTrimmedString(body.availabilityLabel, 160),
      }),
      ...(asTrimmedString(body.manifestoText, 2000) !== undefined && {
        manifestoText: asTrimmedString(body.manifestoText, 2000),
      }),
      ...(asTrimmedString(body.email, 160) !== undefined && {
        email: asTrimmedString(body.email, 160),
      }),
      ...(asSafeUrl(body.githubUrl) !== undefined && {
        githubUrl: asSafeUrl(body.githubUrl),
      }),
      ...(asSafeUrl(body.linkedinUrl) !== undefined && {
        linkedinUrl: asSafeUrl(body.linkedinUrl),
      }),
      ...(asSafeUrl(body.resumeUrl) !== undefined && {
        resumeUrl: asSafeUrl(body.resumeUrl),
      }),
      ...(typeof body.showResumeLink === 'boolean' && { showResumeLink: body.showResumeLink }),
      ...(typeof body.enablePreloader === 'boolean' && {
        enablePreloader: body.enablePreloader,
      }),
      ...(density && { particleDensity: density }),
    });

    await recordActivity({
      category: 'admin',
      eventType: 'settings_updated',
      path: '/admin/dashboard',
      detail: 'Updated site content & 3D settings',
    });

    revalidatePath('/');
    return NextResponse.json({ settings: updated });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Settings payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to save settings.' }, { status: 500 });
  }
}

export const PUT = PATCH;
