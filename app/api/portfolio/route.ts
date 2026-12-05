import { NextResponse } from 'next/server';
import { getPublicPortfolioData } from '@/backend/lib/portfolio-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const payload = await getPublicPortfolioData();
  return NextResponse.json(payload);
}
