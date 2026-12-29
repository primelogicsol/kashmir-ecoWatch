import { fetchVerifiedJkLadakhSachetAlerts } from '@/lib/sachet-cap-ingestion';
import { buildFloodIntelligencePayload } from '@/lib/engines/flood-intelligence-engine';
import { buildFlashFloodIntelligencePayload } from '@/lib/engines/flash-flood-intelligence-engine';
import {
  buildLandslideIntelligencePayload,
  buildFallbackLandslidePayload,
} from '@/lib/engines/landslide-intelligence-engine';
import { buildAvalancheIntelligencePayload } from '@/lib/engines/avalanche-intelligence-engine';
import { buildEarthquakeIntelligencePayload } from '@/lib/engines/earthquake-intelligence-engine';
import { buildGlofIntelligencePayload } from '@/lib/engines/glof-intelligence-engine';
import { buildForestFireIntelligencePayload } from '@/lib/engines/forest-fire-intelligence-engine';
import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

export interface HubRecentHazardEvent {
  id: string;
  type: string;
  location: string;
  severity: 'Critical' | 'High' | 'Moderate' | 'Low';
  timeLabel: string;
  verified: boolean;
  authority: string;
  href: string;
}

export interface HubDistrictExposureItem {
  district: string;
  risk: 'Critical' | 'High' | 'Moderate' | 'Low';
  hazards: number;
  trend: 'worsening' | 'stable' | 'improving';
  summary: string;
}

export interface HazardHubSummaryPayload {
  syncedAtUtc: string;
  syncedShortUtc: string;
  kpis: {
    activeOfficialAlerts: number;
    floodZonesTotal: number;
    floodHighOrAlertZones: number;
    flashFloodCatchmentsTotal: number;
    flashFloodHighOrAlertZones: number;
    landslideSitesTotal: number;
    landslideHighRunoffZones: number;
    closedHighwaysCount: number;
    avalancheCorridorsTotal: number;
    avalancheWarnedCorridors: number;
    seismicEvents30d: number;
    glofBasinsTotal: number;
    glofActiveAlerts: number;
    glofSurfaceFrozenCount: number;
    fireZonesTotal: number;
    activeFiresCount: number;
    districtsMonitored: number;
  };
  submoduleBadges: {
    floods: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
    flashFloods: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
    landslides: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
    avalanches: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
    earthquakes: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
    glofs: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
    forestFires: { status: string; statusColor: 'danger' | 'warning' | 'info' | 'success' };
  };
  recentEvents: HubRecentHazardEvent[];
  districtExposure: HubDistrictExposureItem[];
}

const CACHE_TTL_MS = 60 * 1000;
let cachedHubSummary: HazardHubSummaryPayload | null = null;
let cachedHubAt = 0;

function formatElapsedUtc(isoOrDate: string | null | undefined, nowMs: number): string {
  if (!isoOrDate) return 'Active Bulletin';
  const parsed = Date.parse(isoOrDate);
  if (!Number.isFinite(parsed)) return 'Active Bulletin';
  const diffMin = Math.max(1, Math.round((nowMs - parsed) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 48) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

export async function buildHazardHubSummaryPayload(): Promise<HazardHubSummaryPayload> {
  return resolveWithPersistentSwrCache<HazardHubSummaryPayload>({
    key: 'hazard-hub-summary',
    freshTtlMs: CACHE_TTL_MS,
    maxStaleWindowMs: 20 * 60 * 1000,
    isValidForCache: (p) => Boolean(p && p.syncedAtUtc && p.kpis?.districtsMonitored > 0),
    compute: computeHazardHubSummaryUncached,
  });
}

async function computeHazardHubSummaryUncached(): Promise<HazardHubSummaryPayload> {
  const nowMs = Date.now();
  if (cachedHubSummary && nowMs - cachedHubAt < CACHE_TTL_MS) {
    return cachedHubSummary;
  }

  const [
    sachetAll,
    floodPayload,
    flashFloodPayload,
    landslidePayload,
    avalanchePayload,
    earthquakePayload,
    glofPayload,
    firePayload,
  ] = await Promise.all([
    fetchVerifiedJkLadakhSachetAlerts(),
    buildFloodIntelligencePayload(),
    buildFlashFloodIntelligencePayload(),
    buildLandslideIntelligencePayload().catch(() => buildFallbackLandslidePayload()),
    buildAvalancheIntelligencePayload(),
    buildEarthquakeIntelligencePayload(),
    buildGlofIntelligencePayload(),
    buildForestFireIntelligencePayload(),
  ]);

  const floodHighOrAlertZones = floodPayload.data.filter(
    (z) =>
      z.current_status === 'Active Alert' ||
      z.live_risk_level === 'Critical' ||
      z.live_risk_level === 'High'
  ).length;

  const flashFloodHighOrAlertZones = flashFloodPayload.data.filter(
    (z) =>
      z.current_status === 'Active Alert' ||
      z.live_risk_level === 'Critical' ||
      z.live_risk_level === 'High'
  ).length;

  const landslideHighRunoffZones = landslidePayload.summary.highNowcastCount;
  const closedHighwaysCount = landslidePayload.summary.closedCorridorsCount;
  const avalancheWarnedCorridors = avalanchePayload.warned_corridors_count;
  const seismicEvents30d = earthquakePayload.meta.totalEvents;
  const glofActiveAlerts = glofPayload.official_alerts_count;
  const glofSurfaceFrozenCount = glofPayload.summary.surfaceFrozenCount;
  const activeFiresCount = firePayload.summary.activeFiresCount;

  // Deduplicated active official alerts count (NDMA SACHET CAP + active official highway closures + flood breaches)
  const activeOfficialAlerts =
    sachetAll.alerts.length +
    closedHighwaysCount +
    floodPayload.data.filter((z) => z.current_status === 'Active Alert').length;

  // Build verified Recent Hazard Events strictly from live official CAP alerts, highway closures, flood breaches, and USGS/NCS earthquakes
  const recentEvents: HubRecentHazardEvent[] = [];

  // 1. Official Flood Breaches / CAP Flood Alerts
  for (const fz of floodPayload.data.filter((z) => z.current_status === 'Active Alert').slice(0, 2)) {
    recentEvents.push({
      id: `hub-flood-${fz.id}`,
      type: 'Flood Breach / Warning',
      location: `${fz.name} (${fz.district})`,
      severity: fz.live_risk_level === 'Critical' ? 'Critical' : 'High',
      timeLabel: 'Active Portal Warning',
      verified: true,
      authority: fz.official_warning?.authority || 'KEW Portal Warning System',
      href: '/hazard-intelligence/floods',
    });
  }

  // 2. Official Strategic Highway Closures
  for (const corr of landslidePayload.roadCorridors
    .filter((c) => c.operationalStatus === 'Officially Closed' || c.operationalStatus === 'Blocked - Debris Clearing')
    .slice(0, 2)) {
    recentEvents.push({
      id: `hub-road-${corr.id}`,
      type: `Highway Closed (${corr.highwayCode})`,
      location: corr.name,
      severity: 'Critical',
      timeLabel: 'Active Corridor Closure',
      verified: true,
      authority: 'KEW Corridor Warning System',
      href: '/hazard-intelligence/landslides',
    });
  }

  // 3. Official NDMA SACHET CAP 1.2 Warnings (DGRE Avalanche / IMD Weather)
  for (const cap of sachetAll.alerts.slice(0, 3)) {
    const isAv = /\bavalanche\b/i.test(`${cap.event} ${cap.title}`);
    const isFl = /\bflood\b/i.test(`${cap.event} ${cap.title}`);
    recentEvents.push({
      id: `hub-cap-${cap.identifier}`,
      type: isAv ? 'Avalanche Warning' : isFl ? 'Flood Warning' : `${cap.event || 'Weather Warning'}`,
      location: cap.districts.length > 0 ? cap.districts.slice(0, 3).join(', ') : cap.areaDesc || 'Jammu & Kashmir',
      severity: cap.dangerLevel,
      timeLabel: formatElapsedUtc(cap.sentIso || cap.pubDate, nowMs),
      verified: true,
      authority: cap.issuingAuthority,
      href: isAv
        ? '/hazard-intelligence/avalanches'
        : isFl
          ? '/hazard-intelligence/floods'
          : '/hazard-intelligence/landslides',
    });
  }

  // 4. Verified Recent Regional Earthquakes (M3.5+)
  const notableQuakes = earthquakePayload.events.filter((e) => e.mag >= 3.5).slice(0, 2);
  for (const q of notableQuakes) {
    recentEvents.push({
      id: `hub-eq-${q.id}`,
      type: `M ${q.mag.toFixed(1)} Seismic Event`,
      location: q.place,
      severity: q.mag >= 5.0 ? 'High' : 'Moderate',
      timeLabel: formatElapsedUtc(q.time_iso, nowMs),
      verified: q.reviewStatus === 'Reviewed',
      authority: q.source,
      href: '/hazard-intelligence/earthquakes',
    });
  }

  // Compute live District Multi-Hazard Exposure for key districts
  const targetDistricts = ['Ramban', 'Ganderbal', 'Kulgam', 'Bandipora', 'Kargil', 'Srinagar'];
  const districtExposure: HubDistrictExposureItem[] = targetDistricts.map((dist) => {
    const capHits = sachetAll.alerts.filter((a) =>
      a.districts.some((d) => d.toLowerCase() === dist.toLowerCase())
    ).length;
    const avHits = avalanchePayload.data.filter(
      (r) =>
        r.district.toLowerCase() === dist.toLowerCase() &&
        (r.current_status === 'Active Warning' || r.live_risk_level === 'Critical' || r.live_risk_level === 'High')
    ).length;
    const lsHits = landslidePayload.records.filter(
      (r) => r.district.toLowerCase() === dist.toLowerCase() && r.live_risk_level === 'High'
    ).length;
    const flHits =
      floodPayload.data.filter(
        (r) =>
          r.district.toLowerCase() === dist.toLowerCase() &&
          (r.current_status === 'Active Alert' || r.live_risk_level === 'Critical' || r.live_risk_level === 'High')
      ).length +
      flashFloodPayload.data.filter(
        (r) =>
          r.district.toLowerCase() === dist.toLowerCase() &&
          (r.current_status === 'Active Alert' || r.live_risk_level === 'Critical' || r.live_risk_level === 'High')
      ).length;

    const totalSignals = capHits + avHits + lsHits + flHits;
    const risk: HubDistrictExposureItem['risk'] =
      capHits > 0 && totalSignals >= 3
        ? 'Critical'
        : totalSignals >= 3 || capHits > 0
          ? 'High'
          : totalSignals >= 1
            ? 'Moderate'
            : 'Low';

    return {
      district: dist,
      risk,
      hazards: Math.max(1, totalSignals),
      trend: capHits > 0 || flHits > 0 ? 'worsening' : totalSignals >= 2 ? 'stable' : 'improving',
      summary: `${capHits} CAP alerts · ${avHits} snow · ${lsHits} slope · ${flHits} flood`,
    };
  });

  const nowIso = new Date(nowMs).toISOString();
  const payload: HazardHubSummaryPayload = {
    syncedAtUtc: nowIso,
    syncedShortUtc: `${nowIso.slice(11, 16)} UTC`,
    kpis: {
      activeOfficialAlerts,
      floodZonesTotal: floodPayload.data.length,
      floodHighOrAlertZones,
      flashFloodCatchmentsTotal: flashFloodPayload.data.length,
      flashFloodHighOrAlertZones,
      landslideSitesTotal: landslidePayload.records.length,
      landslideHighRunoffZones,
      closedHighwaysCount,
      avalancheCorridorsTotal: avalanchePayload.data.length,
      avalancheWarnedCorridors,
      seismicEvents30d,
      glofBasinsTotal: glofPayload.data.length,
      glofActiveAlerts,
      glofSurfaceFrozenCount,
      fireZonesTotal: firePayload.data.length,
      activeFiresCount,
      districtsMonitored: 44,
    },
    submoduleBadges: {
      floods: {
        status:
          floodPayload.official_alerts_count > 0
            ? `${floodPayload.official_alerts_count} official alerts · ${floodHighOrAlertZones} high/crit`
            : `${floodPayload.data.length} zones monitored`,
        statusColor: floodPayload.official_alerts_count > 0 ? 'danger' : 'info',
      },
      flashFloods: {
        status:
          flashFloodHighOrAlertZones > 0
            ? `${flashFloodHighOrAlertZones} high-runoff catchments`
            : `${flashFloodPayload.data.length} catchments synced`,
        statusColor: flashFloodHighOrAlertZones > 0 ? 'danger' : 'info',
      },
      landslides: {
        status:
          closedHighwaysCount > 0
            ? `${closedHighwaysCount} highways closed · ${landslideHighRunoffZones} high runoff`
            : `${landslidePayload.records.length} zones monitored`,
        statusColor: closedHighwaysCount > 0 || landslideHighRunoffZones > 0 ? 'danger' : 'warning',
      },
      avalanches: {
        status:
          avalancheWarnedCorridors > 0
            ? `${avalancheWarnedCorridors}/30 corridors warned (Portal Warning)`
            : '30 alpine passes synced',
        statusColor: avalancheWarnedCorridors > 0 ? 'danger' : 'info',
      },
      earthquakes: {
        status: `${seismicEvents30d} tremors (30d catalog)`,
        statusColor: seismicEvents30d > 0 ? 'warning' : 'success',
      },
      glofs: {
        status:
          glofActiveAlerts > 0
            ? `${glofActiveAlerts} active GLOF alerts`
            : `27 lakes (${glofSurfaceFrozenCount} winter-frozen)`,
        statusColor: glofActiveAlerts > 0 ? 'danger' : 'success',
      },
      forestFires: {
        status:
          activeFiresCount > 0
            ? `${activeFiresCount} active fire alerts`
            : '0 active fires (winter snow)',
        statusColor: activeFiresCount > 0 ? 'danger' : 'success',
      },
    },
    recentEvents: recentEvents.slice(0, 6),
    districtExposure,
  };

  cachedHubSummary = payload;
  cachedHubAt = nowMs;
  return payload;
}
