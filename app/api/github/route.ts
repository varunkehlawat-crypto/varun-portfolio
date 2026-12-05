import { NextResponse } from 'next/server';
import { GITHUB_USERNAME } from '@/data/profile';

const UPSTREAM_TIMEOUT_MS = 7000;

export async function GET() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(GITHUB_USERNAME)}?y=last`,
      {
        signal: controller.signal,
        next: { revalidate: 3600 },
        headers: {
          Accept: 'application/json',
        },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: 'GitHub contributions service returned an error.' },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Timed out or failed to fetch GitHub contributions.' },
      { status: 504 }
    );
  } finally {
    clearTimeout(timer);
  }
}
