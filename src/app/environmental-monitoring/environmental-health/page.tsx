import React from 'react';
import { buildEcologicalHealthTelemetryPayload } from '@/lib/engines/ecological-health-engine';
import { EcologicalHealthClientView } from '@/components/environmental-monitoring/EcologicalHealthClientView';

export const dynamic = 'force-dynamic';

export default async function EcologicalHealthPage() {
  const initialPayload = await buildEcologicalHealthTelemetryPayload();
  return <EcologicalHealthClientView initialPayload={initialPayload} />;
}
