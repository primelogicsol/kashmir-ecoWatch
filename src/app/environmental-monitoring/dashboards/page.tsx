import React from 'react';
import { buildAirPollutionPayload } from '@/lib/engines/air-pollution-engine';
import {
  EnvironmentalDashboardsClientView,
  EnvDashboardsAirSnapshot,
} from '@/components/environmental-monitoring/EnvironmentalDashboardsClientView';

export const dynamic = 'force-dynamic';

export default async function EnvironmentalDashboardsPage() {
  const payload = await buildAirPollutionPayload();
  const meta = (payload.meta as Record<string, unknown>) || {};
  const regionalUnits = Array.isArray(payload.regionalUnits)
    ? (payload.regionalUnits as Array<Record<string, unknown>>)
    : [];

  const districtAqiMap: Record<string, number> = {};
  for (const unit of regionalUnits) {
    const dist = typeof unit.district === 'string' ? unit.district.toLowerCase() : '';
    const naqi = typeof unit.naqi === 'number' ? unit.naqi : typeof unit.aqi_us === 'number' ? unit.aqi_us : null;
    if (dist && naqi !== null && districtAqiMap[dist] === undefined) {
      districtAqiMap[dist] = Math.round(naqi);
    }
  }

  const airSnapshot: EnvDashboardsAirSnapshot = {
    avgNaqi: typeof meta.avgNaqi === 'number' ? meta.avgNaqi : null,
    totalRegionalUnits: typeof meta.totalRegionalUnits === 'number' ? meta.totalRegionalUnits : 44,
    groundSensorDistricts: typeof meta.groundSensorDistricts === 'number' ? meta.groundSensorDistricts : 9,
    kewOwnedPhysicalSensors: typeof meta.kewOwnedPhysicalSensors === 'number' ? meta.kewOwnedPhysicalSensors : 0,
    updatedAtUtc: typeof meta.updatedAt === 'string' ? meta.updatedAt : null,
    districtAqiMap,
  };

  return <EnvironmentalDashboardsClientView airSnapshot={airSnapshot} />;
}
