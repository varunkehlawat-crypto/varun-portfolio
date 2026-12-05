import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated } from '@/backend/lib/auth';
import {
  getAdminPortfolioData,
  recordActivity,
  saveSiteSettings,
} from '@/backend/lib/portfolio-store';
import type { ParticleDensityPreset } from '@/backend/lib/portfolio-types';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({
    settings: data.settings,
    storageMode: data.storageMode,
  });
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
    }

    const density: ParticleDensityPreset | undefined =
      body.particleDensity === 'low' ||
      body.particleDensity === 'balanced' ||
      body.particleDensity === 'high'
        ? body.particleDensity
        : undefined;

    const updated = await saveSiteSettings({
      ...(typeof body.eyebrow === 'string' && { eyebrow: body.eyebrow.trim() }),
      ...(typeof body.headline === 'string' && { headline: body.headline.trim() }),
      ...(typeof body.subheadline === 'string' && { subheadline: body.subheadline.trim() }),
      ...(typeof body.availabilityEnabled === 'boolean' && {
        availabilityEnabled: body.availabilityEnabled,
      }),
      ...(typeof body.availabilityLabel === 'string' && {
        availabilityLabel: body.availabilityLabel.trim(),
      }),
      ...(typeof body.manifestoText === 'string' && { manifestoText: body.manifestoText.trim() }),
      ...(typeof body.email === 'string' && { email: body.email.trim() }),
      ...(typeof body.githubUrl === 'string' && { githubUrl: body.githubUrl.trim() }),
      ...(typeof body.linkedinUrl === 'string' && { linkedinUrl: body.linkedinUrl.trim() }),
      ...(typeof body.resumeUrl === 'string' && { resumeUrl: body.resumeUrl.trim() }),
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
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save settings.' },
      { status: 500 },
    );
  }
}
