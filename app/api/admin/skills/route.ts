import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/server/lib/auth';
import {
  asStringArray,
  asTrimmedString,
  PayloadTooLargeError,
  readJsonBody,
} from '@/server/lib/validation';
import {
  deleteSkillById,
  getAdminPortfolioData,
  recordActivity,
  reorderSkillsList,
  upsertSkillItem,
} from '@/server/services/portfolio';
import type { CmsSkill } from '@/server/types/portfolio';

export const dynamic = 'force-dynamic';

function sanitizeSkillPatch(body: Record<string, unknown>): Partial<CmsSkill> {
  return {
    ...(asTrimmedString(body.id, 80) !== undefined && { id: asTrimmedString(body.id, 80) }),
    ...(asTrimmedString(body.name, 80) !== undefined && { name: asTrimmedString(body.name, 80) }),
    ...(asTrimmedString(body.iconKey, 60) !== undefined && {
      iconKey: asTrimmedString(body.iconKey, 60),
    }),
    ...(asTrimmedString(body.color, 32) !== undefined && { color: asTrimmedString(body.color, 32) }),
    ...(body.category !== undefined && {
      category: body.category === 'familiar' ? 'familiar' : 'primary',
    }),
    ...(body.evidence !== undefined && { evidence: asTrimmedString(body.evidence, 300) ?? '' }),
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
  return NextResponse.json({ skills: data.skills, source: data.source });
}

export async function POST(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await readJsonBody(request, 8 * 1024);
    const name = asTrimmedString(body?.name, 80) ?? '';
    if (!body || !name) {
      return NextResponse.json({ error: 'Skill name is required.' }, { status: 400 });
    }

    const skill = await upsertSkillItem({ ...sanitizeSkillPatch(body), name });
    await recordActivity({
      category: 'admin',
      eventType: 'skill_saved',
      path: '/admin/dashboard',
      target: skill.name,
      detail: `Saved skill "${skill.name}"`,
    });
    revalidatePath('/');
    return NextResponse.json({ skill }, { status: 201 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Skill payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to save skill.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await readJsonBody(request, 8 * 1024);
    if (!body) {
      return NextResponse.json({ error: 'Invalid skill payload.' }, { status: 400 });
    }

    if (body.action === 'reorder' && Array.isArray(body.orderedIds)) {
      await reorderSkillsList(asStringArray(body.orderedIds, 80, 80) ?? []);
      await recordActivity({
        category: 'admin',
        eventType: 'skills_reordered',
        path: '/admin/dashboard',
        detail: 'Reordered skills list',
      });
      revalidatePath('/');
      return NextResponse.json({ success: true });
    }

    const id = asTrimmedString(body.id, 80);
    if (!id) {
      return NextResponse.json({ error: 'Skill ID is required.' }, { status: 400 });
    }

    const data = await getAdminPortfolioData();
    const existing = data.skills.find((s) => s.id === id);
    if (!existing) {
      return NextResponse.json({ error: 'Skill not found.' }, { status: 404 });
    }

    const sanitized = sanitizeSkillPatch(body);
    const updated = await upsertSkillItem({
      ...existing,
      ...sanitized,
      id: existing.id,
      name: sanitized.name ?? existing.name,
    });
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
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Skill payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to update skill.' }, { status: 500 });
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
  } catch {
    return NextResponse.json({ error: 'Failed to delete skill.' }, { status: 500 });
  }
}
