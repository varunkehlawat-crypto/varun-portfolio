import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated } from '@/backend/lib/auth';
import {
  deleteSkillById,
  getAdminPortfolioData,
  recordActivity,
  reorderSkillsList,
  upsertSkillItem,
} from '@/backend/lib/portfolio-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAdminPortfolioData();
  return NextResponse.json({ skills: data.skills, storageMode: data.storageMode });
}

export async function POST(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body.name !== 'string' || !body.name.trim()) {
      return NextResponse.json({ error: 'Skill name is required.' }, { status: 400 });
    }
    const skill = await upsertSkillItem(body);
    await recordActivity({
      category: 'admin',
      eventType: 'skill_saved',
      path: '/admin/dashboard',
      target: skill.name,
      detail: `Saved skill "${skill.name}"`,
    });
    revalidatePath('/');
    return NextResponse.json({ skill });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save skill.' },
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
      return NextResponse.json({ error: 'Invalid skill payload.' }, { status: 400 });
    }

    if (body.action === 'reorder' && Array.isArray(body.orderedIds)) {
      await reorderSkillsList(body.orderedIds.map(String));
      await recordActivity({
        category: 'admin',
        eventType: 'skills_reordered',
        path: '/admin/dashboard',
        detail: 'Reordered skills list',
      });
      revalidatePath('/');
      return NextResponse.json({ success: true });
    }

    if (typeof body.id !== 'string' || !body.id) {
      return NextResponse.json({ error: 'Skill ID is required.' }, { status: 400 });
    }

    const data = await getAdminPortfolioData();
    const existing = data.skills.find((s) => s.id === body.id);
    if (!existing) {
      return NextResponse.json({ error: 'Skill not found.' }, { status: 404 });
    }

    const updated = await upsertSkillItem({ ...existing, ...body });
    await recordActivity({
      category: 'admin',
      eventType: 'skill_updated',
      path: '/admin/dashboard',
      target: updated.name,
      detail: `Updated skill "${updated.name}"`,
    });
    revalidatePath('/');
    return NextResponse.json({ skill: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update skill.' },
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
      return NextResponse.json({ error: 'Skill ID is required.' }, { status: 400 });
    }
    await deleteSkillById(id);
    await recordActivity({
      category: 'admin',
      eventType: 'skill_deleted',
      path: '/admin/dashboard',
      target: id,
      detail: `Removed skill (${id})`,
    });
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete skill.' },
      { status: 500 },
    );
  }
}
