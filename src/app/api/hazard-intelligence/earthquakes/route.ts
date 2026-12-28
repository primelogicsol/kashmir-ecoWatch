import { NextResponse } from 'next/server';
import { allowForcedUpstreamRefresh } from '@/lib/seo/admin-session';
import { buildEarthquakeIntelligencePayload } from '@/lib/engines/earthquake-intelligence-engine';

export const dynamic = 'force-dynamic';

export type {
  SeismicAgencySource,
  UnifiedEarthquakeEvent,
  EarthquakeIntelligencePayload,
} from '@/lib/engines/earthquake-intelligence-engine';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawForceRefresh = searchParams.get('refresh') === '1';
  const forceRefresh =
    rawForceRefresh && allowForcedUpstreamRefresh(request, 'earthquakes', 60_000);

  const payload = await buildEarthquakeIntelligencePayload({ forceRefresh });
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
    },
  });
}
