import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/server/lib/auth';
import { asTrimmedString, PayloadTooLargeError, readJsonBody } from '@/server/lib/validation';
import {
  deleteContactMessageById,
  listContactMessages,
  recordActivity,
  updateContactMessageStatus,
} from '@/server/services/portfolio';
import type { MessageStatus } from '@/server/types/portfolio';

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
    const body = await readJsonBody(request, 4 * 1024);
    const id = asTrimmedString(body?.id, 120) ?? '';
    const status = typeof body?.status === 'string' ? (body.status as MessageStatus) : 'read';
    if (!id || !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: 'Valid message id and status are required.' },
        { status: 400 },
      );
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
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to update message status.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim() ?? '';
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
  } catch {
    return NextResponse.json({ error: 'Failed to delete message.' }, { status: 500 });
  }
}
