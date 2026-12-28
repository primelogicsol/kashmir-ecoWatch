import { NextResponse } from 'next/server';
import { buildFlashFloodIntelligencePayload } from '@/lib/engines/flash-flood-intelligence-engine';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === '1';
  const payload = await buildFlashFloodIntelligencePayload({ forceRefresh });

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
      Pragma: 'no-cache',
      Expires: '0',
    },
  });
}
