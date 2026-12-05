import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated } from '@/backend/lib/auth';
import {
  deleteProjectById,
  getAdminPortfolioData,
  recordActivity,
  reorderProjectsList,
  upsertProject,
} from '@/backend/lib/portfolio-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({ projects: data.projects, storageMode: data.storageMode });
}

export async function POST(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body.title !== 'string' || typeof body.summary !== 'string') {
      return NextResponse.json({ error: 'Project title and summary are required.' }, { status: 400 });
    }

    const saved = await upsertProject(body);
    await recordActivity({
      category: 'admin',
      eventType: 'project_saved',
      path: '/admin/dashboard',
      target: saved.title,
      detail: `Saved project "${saved.title}"`,
    });

    revalidatePath('/');
    return NextResponse.json({ project: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save project.' },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid project payload.' }, { status: 400 });
    }

    if (body.action === 'reorder' && Array.isArray(body.orderedIds)) {
      const ids = body.orderedIds.map(String);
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

    if (typeof body.id !== 'string' || !body.id) {
      return NextResponse.json({ error: 'Project ID is required.' }, { status: 400 });
    }

    const data = await getAdminPortfolioData();
    const existing = data.projects.find((p) => p.id === body.id);
    if (!existing) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    const updated = await upsertProject({
      ...existing,
      ...body,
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
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update project.' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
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
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete project.' },
      { status: 500 },
    );
  }
}
