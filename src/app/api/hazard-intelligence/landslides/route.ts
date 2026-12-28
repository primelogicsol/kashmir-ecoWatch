import { NextResponse } from 'next/server';
import {
  buildLandslideIntelligencePayload,
  buildFallbackLandslidePayload,
} from '@/lib/engines/landslide-intelligence-engine';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === '1';

  try {
    const payload = await buildLandslideIntelligencePayload({ forceRefresh });
    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
        Pragma: 'no-cache',
        Expires: '0',
      },
    });
  } catch (err: unknown) {
    console.warn('[Landslides API] Fallback triggered:', err);
    return NextResponse.json(buildFallbackLandslidePayload(), {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    });
  }
}
