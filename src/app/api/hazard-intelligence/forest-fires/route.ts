import { NextResponse } from 'next/server';
import { allowForcedUpstreamRefresh } from '@/lib/seo/admin-session';
import { buildForestFireIntelligencePayload } from '@/lib/engines/forest-fire-intelligence-engine';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawForceRefresh = searchParams.get('refresh') === '1';
  const forceRefresh =
    rawForceRefresh && allowForcedUpstreamRefresh(request, 'forest-fires', 60_000);

  const payload = await buildForestFireIntelligencePayload({ forceRefresh });
  const isHealthy = payload.telemetryStatus !== 'UNAVAILABLE';
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': isHealthy
        ? 'public, max-age=30, stale-while-revalidate=60'
        : 'no-store, no-cache, must-revalidate, max-age=0',
    },
  });
}
