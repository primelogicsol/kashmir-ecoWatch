import { NextResponse } from 'next/server';
import { buildWDArchivedRunsPayload } from '@/lib/engines/wd-archived-runs-engine';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const run = searchParams.get('run');
  const startDate = searchParams.get('start');
  const endDate = searchParams.get('end');

  const res = await buildWDArchivedRunsPayload({
    run,
    startDate,
    endDate,
  });

  return NextResponse.json(res.body, {
    status: res.httpStatus,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    },
  });
}
