import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/backend/lib/auth';
import { checkRateLimit, getClientIp } from '@/backend/lib/rate-limit';

export interface ClientMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  created_at: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_RATE_LIMIT_MAX = 5;
const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// In-memory fallback when Supabase is not configured
let fallbackMessages: ClientMessage[] = [];

async function getDB() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || url.length < 5) return null;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key);
}

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const db = await getDB();
    if (db) {
      const { data, error } = await db
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return NextResponse.json({ messages: data });
    }
  } catch {
    // Fall through to in-memory fallback
  }
  const sorted = [...fallbackMessages].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  return NextResponse.json({ messages: sorted });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(
      'contact',
      ip,
      CONTACT_RATE_LIMIT_MAX,
      CONTACT_RATE_LIMIT_WINDOW_MS
    );

    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait a few minutes and try again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    // Honeypot check: bots often fill hidden fields like "website"
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ success: true });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: 'Name must be between 2 and 100 characters.' },
        { status: 400 }
      );
    }
    if (!EMAIL_REGEX.test(email) || email.length > 160) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }
    if (message.length < 10 || message.length > 2000) {
      return NextResponse.json(
        { error: 'Message must be between 10 and 2000 characters.' },
        { status: 400 }
      );
    }

    const msg: ClientMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      message,
      read: false,
      created_at: new Date().toISOString(),
    };

    let savedToSupabase = false;
    try {
      const db = await getDB();
      if (db) {
        const { error } = await db.from('messages').insert([msg]);
        if (!error) savedToSupabase = true;
      }
    } catch {
      // Fall back to in-memory store
    }

    fallbackMessages.unshift(msg);
    return NextResponse.json({ success: true, savedToSupabase }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to send message.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id, read } = await request.json();
    if (!id) return NextResponse.json({ error: 'Message ID required' }, { status: 400 });
    fallbackMessages = fallbackMessages.map((m) =>
      m.id === id ? { ...m, read: Boolean(read) } : m
    );
    try {
      const db = await getDB();
      if (db) await db.from('messages').update({ read: Boolean(read) }).eq('id', id);
    } catch {
      // Ignore fallback DB errors
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || (await request.json().catch(() => ({}))).id;
    if (!id) return NextResponse.json({ error: 'Message ID required' }, { status: 400 });
    fallbackMessages = fallbackMessages.filter((m) => m.id !== id);
    try {
      const db = await getDB();
      if (db) await db.from('messages').delete().eq('id', id);
    } catch {
      // Ignore fallback DB errors
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
