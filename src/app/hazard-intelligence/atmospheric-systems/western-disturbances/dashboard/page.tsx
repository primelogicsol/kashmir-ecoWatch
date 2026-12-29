import React from 'react';
import { buildWesternDisturbancesPayload } from '@/lib/engines/western-disturbances-engine';
import { WesternDisturbancesDashboardClientView } from '@/components/hazard/WesternDisturbancesDashboardClientView';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const res = await buildWesternDisturbancesPayload();
  return <WesternDisturbancesDashboardClientView initialBody={res.body} />;
}
