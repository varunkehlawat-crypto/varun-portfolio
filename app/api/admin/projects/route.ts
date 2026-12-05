import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import type { ProjectIconName } from '@/data/projects';
import { isAdminAuthenticated } from '@/server/lib/auth';
import {
  asSafeUrl,
  asStringArray,
  asTrimmedString,
  PayloadTooLargeError,
  readJsonBody,
} from '@/server/lib/validation';
import {
  deleteProjectById,
  getAdminPortfolioData,
  recordActivity,
  reorderProjectsList,
  upsertProject,
} from '@/server/services/portfolio';
import type { CmsProject } from '@/server/types/portfolio';

export const dynamic = 'force-dynamic';

function parseIconName(raw: unknown): ProjectIconName | undefined {
  return raw === 'globe' || raw === 'truck' || raw === 'heart-pulse' || raw === 'package'
    ? raw
    : undefined;
}

function sanitizeProjectPatch(body: Record<string, unknown>): Partial<CmsProject> {
  return {
    ...(asTrimmedString(body.id, 120) !== undefined && { id: asTrimmedString(body.id, 120) }),
    ...(asTrimmedString(body.slug, 120) !== undefined && { slug: asTrimmedString(body.slug, 120) }),
    ...(asTrimmedString(body.title, 160) !== undefined && { title: asTrimmedString(body.title, 160) }),
    ...(asTrimmedString(body.summary, 1200) !== undefined && {
      summary: asTrimmedString(body.summary, 1200),
    }),
    ...(asTrimmedString(body.problem, 2000) !== undefined && {
      problem: asTrimmedString(body.problem, 2000),
    }),
    ...(asTrimmedString(body.role, 600) !== undefined && { role: asTrimmedString(body.role, 600) }),
    ...(asStringArray(body.techStack, 20, 60) !== undefined && {
      techStack: asStringArray(body.techStack, 20, 60),
    }),
    ...(asStringArray(body.features, 20, 300) !== undefined && {
      features: asStringArray(body.features, 20, 300),
    }),
    ...(body.liveUrl !== undefined && { liveUrl: asSafeUrl(body.liveUrl) ?? '' }),
    ...(body.repoUrl !== undefined && { repoUrl: asSafeUrl(body.repoUrl) ?? '' }),
    ...(body.backendRepoUrl !== undefined && {
      backendRepoUrl: asSafeUrl(body.backendRepoUrl) ?? '',
    }),
    ...(body.screenshot !== undefined && { screenshot: asSafeUrl(body.screenshot) ?? '' }),
    ...(body.previewMode !== undefined && {
      previewMode: body.previewMode === 'screenshot' ? 'screenshot' : 'iframe',
    }),
    ...(asTrimmedString(body.color, 32) !== undefined && { color: asTrimmedString(body.color, 32) }),
    ...(parseIconName(body.iconName) !== undefined && { iconName: parseIconName(body.iconName) }),
    ...(typeof body.featured === 'boolean' && { featured: body.featured }),
    ...(typeof body.published === 'boolean' && { published: body.published }),
    ...(typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder) && {
      sortOrder: body.sortOrder,
    }),
  };
}

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({ projects: data.projects, source: data.source });
}

export async function POST(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await readJsonBody(request, 24 * 1024);
    const title = asTrimmedString(body?.title, 160) ?? '';
    const summary = asTrimmedString(body?.summary, 1200) ?? '';
    if (!body || !title || !summary) {
      return NextResponse.json({ error: 'Project title and summary are required.' }, { status: 400 });
    }

    const saved = await upsertProject({
      ...sanitizeProjectPatch(body),
      title,
      summary,
    });
    await recordActivity({
      category: 'admin',
      eventType: 'project_saved',
      path: '/admin/dashboard',
      target: saved.title,
      detail: `Saved project "${saved.title}"`,
    });

    revalidatePath('/');
    return NextResponse.json({ project: saved }, { status: 201 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Project payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to save project.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await readJsonBody(request, 24 * 1024);
    if (!body) {
      return NextResponse.json({ error: 'Invalid project payload.' }, { status: 400 });
    }

    if (body.action === 'reorder' && Array.isArray(body.orderedIds)) {
      const ids = asStringArray(body.orderedIds, 50, 120) ?? [];
      await reorderProjectsList(ids);
      await recordActivity({
        category: 'admin',
        eventType: 'projects_reordered',
        path: '/admin/dashboard',
        detail: 'Reordered projects showcase',
      });
      revalidatePath('/');
      return NextResponse.json({ success: true });
    }

    const id = asTrimmedString(body.id, 120);
    if (!id) {
      return NextResponse.json({ error: 'Project ID is required.' }, { status: 400 });
    }

    const data = await getAdminPortfolioData();
    const existing = data.projects.find((p) => p.id === id);
    if (!existing) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    const sanitized = sanitizeProjectPatch(body);
    const updated = await upsertProject({
      ...existing,
      ...sanitized,
      id: existing.id,
      title: sanitized.title ?? existing.title,
      summary: sanitized.summary ?? existing.summary,
    });

    await recordActivity({
      category: 'admin',
      eventType: 'project_updated',
      path: '/admin/dashboard',
      target: updated.title,
      detail: `Updated project "${updated.title}"`,
    });

    revalidatePath('/');
    return NextResponse.json({ project: updated });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Project payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to update project.' }, { status: 500 });
  }
}

export const PUT = PATCH;

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim() ?? '';
    if (!id) {
      return NextResponse.json({ error: 'Project ID is required.' }, { status: 400 });
    }

    await deleteProjectById(id);
    await recordActivity({
      category: 'admin',
      eventType: 'project_deleted',
      path: '/admin/dashboard',
      target: id,
      detail: `Deleted project (${id})`,
    });

    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete project.' }, { status: 500 });
  }
}
