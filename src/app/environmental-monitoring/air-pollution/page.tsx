import React from 'react';
import { buildAirPollutionPayload } from '@/lib/engines/air-pollution-engine';
import { AirPollutionClientView } from '@/components/environmental-monitoring/AirPollutionClientView';

export const dynamic = 'force-dynamic';

export default async function AirPollutionPage() {
  const initialPayload = await buildAirPollutionPayload();
  return <AirPollutionClientView initialPayload={initialPayload} />;
}
