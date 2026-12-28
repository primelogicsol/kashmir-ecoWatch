import { NextResponse } from 'next/server';
import { allowForcedUpstreamRefresh } from '@/lib/seo/admin-session';
import { buildAirPollutionPayload } from '@/lib/engines/air-pollution-engine';

export const dynamic = 'force-dynamic';

export type { AirHazardAlert } from '@/lib/engines/air-pollution-engine';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawForceRefresh = searchParams.get('refresh') === '1';
  const forceRefresh =
    rawForceRefresh && allowForcedUpstreamRefresh(request, 'air-pollution', 60_000);
  const simulation = searchParams.get('simulation') || searchParams.get('scenario');

  const payload = await buildAirPollutionPayload({ forceRefresh, simulation });
  return NextResponse.json(payload);
}
