import React from 'react';
import { buildEarthquakeIntelligencePayload } from '@/lib/engines/earthquake-intelligence-engine';
import { EarthquakesClientView } from '@/components/hazard/EarthquakesClientView';

export const dynamic = 'force-dynamic';

export default async function EarthquakesPage() {
  const initialPayload = await buildEarthquakeIntelligencePayload();
  return <EarthquakesClientView initialPayload={initialPayload} />;
}
