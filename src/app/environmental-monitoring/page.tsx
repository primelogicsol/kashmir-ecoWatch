import React from 'react';
import { buildAirPollutionPayload } from '@/lib/engines/air-pollution-engine';
import { getAqiCategory } from '@/data/air-quality-registry';
import {
  EnvironmentalMonitoringHubClientView,
  EnvHubAirSummary,
} from '@/components/environmental-monitoring/EnvironmentalMonitoringHubClientView';

export const dynamic = 'force-dynamic';

export default async function EnvironmentalMonitoringOverviewPage() {
  const payload = await buildAirPollutionPayload();
  const meta = (payload.meta as Record<string, unknown>) || {};
  const avgNaqi = typeof meta.avgNaqi === 'number' ? meta.avgNaqi : null;

  const airSummary: EnvHubAirSummary = {
    avgNaqi,
    categoryLabel: avgNaqi !== null ? getAqiCategory(avgNaqi) : 'Model Screening',
    unhealthyCount: typeof meta.unhealthyCount === 'number' ? meta.unhealthyCount : 0,
    totalUnits: typeof meta.totalRegionalUnits === 'number' ? meta.totalRegionalUnits : 44,
    updatedAtUtc: typeof meta.updatedAt === 'string' ? meta.updatedAt : null,
  };

  return <EnvironmentalMonitoringHubClientView airSummary={airSummary} />;
}
