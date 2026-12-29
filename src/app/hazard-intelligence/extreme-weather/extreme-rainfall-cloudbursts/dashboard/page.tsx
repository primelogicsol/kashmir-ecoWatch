import React from 'react';
import { buildExtremeRainfallPayload } from '@/lib/engines/extreme-rainfall-engine';
import { ExtremeRainfallDashboardClientView } from '@/components/hazard/ExtremeRainfallDashboardClientView';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const res = await buildExtremeRainfallPayload();
  return <ExtremeRainfallDashboardClientView initialData={res.body} />;
}
