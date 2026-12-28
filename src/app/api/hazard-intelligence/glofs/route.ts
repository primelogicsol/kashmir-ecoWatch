import { NextResponse } from 'next/server';
import { allowForcedUpstreamRefresh } from '@/lib/seo/admin-session';
import { buildGlofIntelligencePayload } from '@/lib/engines/glof-intelligence-engine';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawForceRefresh = searchParams.get('refresh') === '1';
  const forceRefresh = rawForceRefresh && allowForcedUpstreamRefresh(request, 'glofs', 60_000);

  const payload = await buildGlofIntelligencePayload({ forceRefresh });
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
    },
  });
}
