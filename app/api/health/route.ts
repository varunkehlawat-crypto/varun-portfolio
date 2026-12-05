import { NextResponse } from 'next/server';
import { connectToDatabase, getDatabaseState } from '@/server/config/db';
import { isDatabaseConfigured } from '@/server/config/env';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const configured = isDatabaseConfigured();
  if (configured) {
    try {
      await connectToDatabase();
    } catch {
      // Handled by getDatabaseState() below without exposing connection details.
    }
  }

  return NextResponse.json({
    status: 'ok',
    configured,
    database: getDatabaseState(),
    timestamp: new Date().toISOString(),
  });
}
