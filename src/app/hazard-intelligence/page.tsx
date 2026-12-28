import React from 'react';
import { buildHazardHubSummaryPayload } from '@/lib/engines/hazard-hub-summary-engine';
import { HazardIntelligenceHubClientView } from '@/components/hazard/HazardIntelligenceHubClientView';

export const dynamic = 'force-dynamic';

export default async function HazardIntelligenceOverviewPage() {
  const summary = await buildHazardHubSummaryPayload();
  return <HazardIntelligenceHubClientView summary={summary} />;
}
