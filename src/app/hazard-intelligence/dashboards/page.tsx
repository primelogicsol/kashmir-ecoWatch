import React from 'react';
import { buildHazardHubSummaryPayload } from '@/lib/engines/hazard-hub-summary-engine';
import { buildWesternDisturbancesPayload } from '@/lib/engines/western-disturbances-engine';
import { buildMonsoonDynamicsPayload } from '@/lib/engines/monsoon-dynamics-engine';
import { buildJetStreamPayload } from '@/lib/engines/jet-stream-engine';
import { buildExtremeRainfallPayload } from '@/lib/engines/extreme-rainfall-engine';
import { buildFloodIntelligencePayload } from '@/lib/engines/flood-intelligence-engine';
import {
  buildLandslideIntelligencePayload,
  buildFallbackLandslidePayload,
} from '@/lib/engines/landslide-intelligence-engine';
import { buildEarthquakeIntelligencePayload } from '@/lib/engines/earthquake-intelligence-engine';
import { buildGlofIntelligencePayload } from '@/lib/engines/glof-intelligence-engine';
import { buildForestFireIntelligencePayload } from '@/lib/engines/forest-fire-intelligence-engine';
import {
  HazardDashboardsClientView,
  DashboardModuleHealthMap,
  DashboardSyncState,
} from '@/components/hazard/HazardDashboardsClientView';

export const dynamic = 'force-dynamic';

function classifyAtmosphericHealth(params: {
  ok: boolean;
  reporting: number;
  configured: number;
  unitLabel: string;
  freshnessStatus?: string | null;
}): { state: DashboardSyncState; label: string } {
  if (!params.ok || params.reporting <= 0) {
    return {
      state: 'degraded',
      label: `0/${params.configured} ${params.unitLabel} (Telemetry Unavailable)`,
    };
  }
  if (params.freshnessStatus === 'STALE_FALLBACK') {
    return {
      state: 'lkg_cached',
      label: `${params.reporting}/${params.configured} ${params.unitLabel} (LKG Snapshot)`,
    };
  }
  return {
    state: 'synced',
    label: `${params.reporting}/${params.configured} ${params.unitLabel} Synced`,
  };
}

function classifyGroundEngineHealth(params: {
  telemetryStatus?: string;
  freshnessStatus?: string;
  syncedLabel: string;
  lkgLabel: string;
  degradedLabel: string;
}): { state: DashboardSyncState; label: string } {
  if (params.telemetryStatus === 'UNAVAILABLE') {
    return { state: 'degraded', label: params.degradedLabel };
  }
  if (params.freshnessStatus === 'STALE_FALLBACK') {
    return { state: 'lkg_cached', label: params.lkgLabel };
  }
  return { state: 'synced', label: params.syncedLabel };
}

export default async function HazardDashboardsPage() {
  const [
    summary,
    wdRes,
    monsoonRes,
    jetRes,
    extremeRainRes,
    floodPayload,
    landslidePayload,
    earthquakePayload,
    glofPayload,
    firePayload,
  ] = await Promise.all([
    buildHazardHubSummaryPayload(),
    buildWesternDisturbancesPayload().catch(() => ({ httpStatus: 503, body: { success: false } as any })),
    buildMonsoonDynamicsPayload().catch(() => ({ httpStatus: 503, body: { success: false } as any })),
    buildJetStreamPayload().catch(() => ({ httpStatus: 503, body: { success: false } as any })),
    buildExtremeRainfallPayload().catch(() => ({ httpStatus: 503, body: { success: false } as any })),
    buildFloodIntelligencePayload().catch(() => null),
    buildLandslideIntelligencePayload().catch(() => buildFallbackLandslidePayload()),
    buildEarthquakeIntelligencePayload().catch(() => null),
    buildGlofIntelligencePayload().catch(() => null),
    buildForestFireIntelligencePayload().catch(() => null),
  ]);

  const wdBody: any = wdRes.body || {};
  const monBody: any = monsoonRes.body || {};
  const jetBody: any = jetRes.body || {};
  const ercBody: any = extremeRainRes.body || {};

  const moduleHealth: DashboardModuleHealthMap = {
    westernDisturbances: classifyAtmosphericHealth({
      ok: Boolean(wdBody.success),
      reporting: wdBody.synopticSummary?.reportingCorridors ?? 0,
      configured: wdBody.synopticSummary?.configuredCorridors ?? 31,
      unitLabel: 'Corridors',
      freshnessStatus: wdBody.meta?.freshnessStatus,
    }),
    monsoonDynamics: classifyAtmosphericHealth({
      ok: Boolean(monBody.success),
      reporting: monBody.seasonContext?.reportingCorridors ?? 0,
      configured: monBody.seasonContext?.configuredCorridors ?? 24,
      unitLabel: 'Corridors',
      freshnessStatus: monBody.meta?.freshnessStatus,
    }),
    jetStream: classifyAtmosphericHealth({
      ok: Boolean(jetBody.success),
      reporting: jetBody.circulationSummary?.reportingSectors ?? 0,
      configured: jetBody.circulationSummary?.configuredSectors ?? 24,
      unitLabel: 'Sectors',
      freshnessStatus: jetBody.meta?.freshnessStatus,
    }),
    extremeRainfall: classifyAtmosphericHealth({
      ok: Boolean(ercBody.success),
      reporting: ercBody.summary?.reportingWatersheds ?? (Array.isArray(ercBody.watersheds) ? ercBody.watersheds.filter((w: any) => w.isReporting).length : 0),
      configured: ercBody.summary?.configuredWatersheds ?? 24,
      unitLabel: 'Watersheds',
      freshnessStatus: ercBody.meta?.freshnessStatus,
    }),
    incidentMap: {
      state: 'synced',
      label: `${summary.kpis.activeOfficialAlerts} Active Warnings`,
    },
    floods: classifyGroundEngineHealth({
      telemetryStatus: floodPayload?.telemetryStatus ?? 'UNAVAILABLE',
      freshnessStatus: (floodPayload as any)?.freshnessStatus,
      syncedLabel: '36 Zones Synced',
      lkgLabel: '36 Zones (LKG Snapshot)',
      degradedLabel: 'Static Floodplain Baseline',
    }),
    earthquakes: {
      state:
        !earthquakePayload || earthquakePayload.meta?.activeProviders === 'Telemetry Offline'
          ? 'degraded'
          : (earthquakePayload as any)?.freshnessStatus === 'STALE_FALLBACK'
            ? 'lkg_cached'
            : 'synced',
      label:
        !earthquakePayload || earthquakePayload.meta?.activeProviders === 'Telemetry Offline'
          ? 'Seismic Feed Degraded'
          : `${summary.kpis.seismicEvents30d} Tremors (30d)`,
    },
    landslides: classifyGroundEngineHealth({
      telemetryStatus: landslidePayload?.telemetryStatus ?? 'UNAVAILABLE',
      freshnessStatus: (landslidePayload as any)?.freshnessStatus ?? (landslidePayload?.meta as any)?.freshnessStatus,
      syncedLabel:
        summary.kpis.closedHighwaysCount > 0
          ? `${summary.kpis.closedHighwaysCount} Corridors Closed`
          : '70 Zones Synced',
      lkgLabel:
        summary.kpis.closedHighwaysCount > 0
          ? `${summary.kpis.closedHighwaysCount} Closed (LKG NWP)`
          : '70 Zones (LKG Snapshot)',
      degradedLabel: 'Geological Baseline Only',
    }),
    glofs: classifyGroundEngineHealth({
      telemetryStatus: glofPayload?.telemetryStatus ?? 'UNAVAILABLE',
      freshnessStatus: (glofPayload as any)?.freshnessStatus,
      syncedLabel: '27 Lakes Synced',
      lkgLabel: '27 Lakes (LKG Snapshot)',
      degradedLabel: 'Cryosphere Feed Degraded',
    }),
    forestFires: classifyGroundEngineHealth({
      telemetryStatus: firePayload?.telemetryStatus ?? 'UNAVAILABLE',
      freshnessStatus: (firePayload as any)?.freshnessStatus,
      syncedLabel: '32 Divisions Synced',
      lkgLabel: '32 Divisions (LKG Snapshot)',
      degradedLabel: 'FWI Weather Degraded',
    }),
  };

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
      moduleHealth={moduleHealth}
    />
  );
}
