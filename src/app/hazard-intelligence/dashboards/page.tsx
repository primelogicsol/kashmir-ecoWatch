import React from 'react';
import { buildHazardHubSummaryPayload } from '@/lib/engines/hazard-hub-summary-engine';
import { HazardDashboardsClientView } from '@/components/hazard/HazardDashboardsClientView';

export const dynamic = 'force-dynamic';

export default async function HazardDashboardsPage() {
  const summary = await buildHazardHubSummaryPayload();
  const dt = new Date(summary.syncedAtUtc);
  const monthYear = dt.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return (
    <HazardDashboardsClientView
      cycleLabel={`${monthYear} Telemetry Cycle`}
      syncedShortUtc={summary.syncedShortUtc}
      activeOfficialAlerts={summary.kpis.activeOfficialAlerts}
      seismicEvents30d={summary.kpis.seismicEvents30d}
      closedHighwaysCount={summary.kpis.closedHighwaysCount}
    />
  );
}
