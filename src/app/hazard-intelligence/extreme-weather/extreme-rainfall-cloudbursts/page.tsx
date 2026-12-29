import React from 'react';
import { buildExtremeRainfallPayload } from '@/lib/engines/extreme-rainfall-engine';
import { ExtremeRainfallCloudburstsClientView } from '@/components/hazard/ExtremeRainfallCloudburstsClientView';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const res = await buildExtremeRainfallPayload();
  return <ExtremeRainfallCloudburstsClientView initialData={res.body} />;
}
