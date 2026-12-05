import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/backend/lib/auth';
import {
  deleteContactMessageById,
  listContactMessages,
  recordActivity,
  updateContactMessageStatus,
} from '@/backend/lib/portfolio-store';
import type { MessageStatus } from '@/backend/lib/portfolio-types';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = new Set<MessageStatus>(['unread', 'read', 'replied', 'archived']);

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const messages = await listContactMessages();
  return NextResponse.json({ messages });
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    const id = typeof body?.id === 'string' ? body.id : '';
    const status = typeof body?.status === 'string' ? (body.status as MessageStatus) : 'read';
    if (!id || !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Valid message id and status are required.' }, { status: 400 });
    }

    await updateContactMessageStatus(id, status);
    await recordActivity({
      category: 'admin',
      eventType: 'message_status_updated',
      path: '/admin/dashboard',
      target: id,
      detail: `Marked message as ${status}`,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update message status.' },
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
      return NextResponse.json({ error: 'Message ID is required.' }, { status: 400 });
    }

    await deleteContactMessageById(id);
    await recordActivity({
      category: 'admin',
      eventType: 'message_deleted',
      path: '/admin/dashboard',
      target: id,
      detail: 'Deleted contact inquiry',
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete message.' },
      { status: 500 },
    );
  }
}
