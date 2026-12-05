import { NextResponse } from 'next/server';
import { getPublicPortfolioData } from '@/server/services/portfolio';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const payload = await getPublicPortfolioData();
  return NextResponse.json(payload);
}
