import { NextResponse } from 'next/server';
import { getVerifiedParticipationMetrics } from '@/lib/research-opportunities-store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * GET /api/research-opportunities/metrics
 * Returns verified PostgreSQL-backed participation, submission, and research
 * application counts (explicitly distinguishing actual 0 verified DB records
 * from database unavailability).
 */
export async function GET() {
  try {
    const metrics = await getVerifiedParticipationMetrics();
    return NextResponse.json({
      success: true,
      data: metrics,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        databaseConnected: false,
        error: `Verified metrics unavailable: ${err?.message || 'PostgreSQL connection error'}`,
      },
      { status: 503 }
    );
  }
}
