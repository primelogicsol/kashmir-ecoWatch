import { NextResponse } from 'next/server';
import { buildEcologicalHealthTelemetryPayload } from '@/lib/engines/ecological-health-engine';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === '1';
  const payload = await buildEcologicalHealthTelemetryPayload({ forceRefresh });
  return NextResponse.json(payload);
}
