import { NextResponse } from 'next/server';
import { allowForcedUpstreamRefresh } from '@/lib/seo/admin-session';
import { buildForestFireIntelligencePayload } from '@/lib/engines/forest-fire-intelligence-engine';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawForceRefresh = searchParams.get('refresh') === '1';
  const forceRefresh =
    rawForceRefresh && allowForcedUpstreamRefresh(request, 'forest-fires', 60_000);

  const payload = await buildForestFireIntelligencePayload({ forceRefresh });
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
    },
  });
}
