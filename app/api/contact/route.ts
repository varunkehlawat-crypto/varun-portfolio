import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/server/lib/auth';
import { checkRateLimit, getClientIp } from '@/server/lib/rate-limit';
import { asTrimmedString, EMAIL_REGEX, PayloadTooLargeError, readJsonBody } from '@/server/lib/validation';
import {
  createContactMessage,
  deleteContactMessageById,
  listContactMessages,
  updateContactMessageStatus,
} from '@/server/services/portfolio';

const CONTACT_RATE_LIMIT_MAX = 5;
const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const messages = await listContactMessages();
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit(
      'contact',
      ip,
      CONTACT_RATE_LIMIT_MAX,
      CONTACT_RATE_LIMIT_WINDOW_MS,
    );

    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait a few minutes and try again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = await readJsonBody(request, 16 * 1024);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    // Silent honeypot success so bots do not retry.
    const website = asTrimmedString(body.website, 200);
    if (website) {
      return NextResponse.json({ success: true });
    }

    const name = asTrimmedString(body.name, 100) ?? '';
    const email = asTrimmedString(body.email, 160)?.toLowerCase() ?? '';
    const message = asTrimmedString(body.message, 2000) ?? '';

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Name must be between 2 and 100 characters.' },
        { status: 400 },
      );
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Message must be between 10 and 2000 characters.' },
        { status: 400 },
      );
    }

    const userAgent = request.headers.get('user-agent') ?? undefined;
    const { savedToDatabase } = await createContactMessage({ name, email, message, userAgent });
    return NextResponse.json({ success: true, savedToDatabase }, { status: 201 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
    }
    return NextResponse.json({ error: 'Failed to send message.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await readJsonBody(request, 4 * 1024);
    const id = asTrimmedString(body?.id, 120) ?? '';
    if (!id) return NextResponse.json({ error: 'Message ID required.' }, { status: 400 });
    await updateContactMessageStatus(id, body?.read ? 'read' : 'unread');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update message.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim() ?? '';
    if (!id) return NextResponse.json({ error: 'Message ID required.' }, { status: 400 });
    await deleteContactMessageById(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete message.' }, { status: 500 });
  }
}
