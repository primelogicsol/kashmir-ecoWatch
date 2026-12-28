import React from 'react';
import { buildWesternDisturbancesPayload } from '@/lib/engines/western-disturbances-engine';
import { WesternDisturbancesClientView } from '@/components/hazard/WesternDisturbancesClientView';

export const dynamic = 'force-dynamic';

export default async function WesternDisturbancesPage() {
  const res = await buildWesternDisturbancesPayload();
  return <WesternDisturbancesClientView initialBody={res.body} />;
}
