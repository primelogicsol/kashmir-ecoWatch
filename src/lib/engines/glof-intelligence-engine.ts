import { glofRegistry, GLOFRecord } from '@/data/hazard-glofs';
import {
  fetchVerifiedJkLadakhSachetAlerts,
  findBestMatchingDistrictAlert,
  VerifiedSachetCapAlert,
} from '@/lib/sachet-cap-ingestion';
import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

export interface GlofEnrichedRecord extends GLOFRecord {
  live_temperature_current?: number | null;
  live_snow_depth_m?: number | null;
  live_snowfall_7d_cm?: number | null;
  cryosphere_phase?: 'Surface-Frozen (Winter Dormancy)' | 'Seasonal Freeze–Thaw' | 'Active Summer Ablation' | 'Telemetry Unavailable';
  telemetryStatus?: 'MODEL_SCREENING' | 'UNAVAILABLE';
  provenance?: {
    official_warning: {
      is_active: boolean;
      title?: string;
      pubDate?: string;
      link?: string;
      authority: string;
    };
    cryosphere_model: string;
    is_official_government_alert: boolean;
  };
}

export interface GlofIntelligencePayload {
  success: boolean;
  timestamp: string;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  isStaleCache?: boolean;
  vps_disk_usage_bytes: number;
  monitored_lakes: number;
  official_alerts_count: number;
  official_alerts: VerifiedSachetCapAlert[];
  sachet_feed_status: 'Connected' | 'Unreachable';
  summary: {
    totalLakes: number;
    baselineCriticalSusceptibility: number;
    baselineHighSusceptibility: number;
    liveThermalAlertsCount: number;
    surfaceFrozenCount: number;
    iceDamCount: number;
    activeMonitoringCount: number;
    districtsCount: number;
  };
  data: GlofEnrichedRecord[];
}

const CACHE_TTL_MS = 120 * 1000;
let cachedGlofPayload: GlofIntelligencePayload | null = null;
let cachedGlofAt = 0;
let inFlightGlofPromise: Promise<GlofIntelligencePayload> | null = null;

async function fetchOpenMeteoGlacialMelt(records: GLOFRecord[]) {
  try {
    const validRecords = records.filter((r) => r.latitude !== undefined && r.longitude !== undefined);
    const lats = validRecords.map((r) => r.latitude!.toFixed(4)).join(',');
    const lons = validRecords.map((r) => r.longitude!.toFixed(4)).join(',');
    const elevs = validRecords.map((r) => Math.round(r.elevation_m || 3800)).join(',');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    // Explicitly pass &elevation= so 3,200m–5,100m glacial moraine lakes receive elevation-adjusted NWP temperatures
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&elevation=${elevs}&current=temperature_2m,snow_depth&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=Asia%2FKolkata&past_days=6&forecast_days=1`;

    const res = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Open-Meteo returned ${res.status}`);
    }

    const json = await res.json();
    return Array.isArray(json) ? json : [json];
  } catch (err) {
    console.warn('[GLOF Engine] Open-Meteo high-altitude glacial fetch warning:', err);
    return null;
  }
}

export async function buildGlofIntelligencePayload(options?: {
  forceRefresh?: boolean;
}): Promise<GlofIntelligencePayload> {
  return resolveWithPersistentSwrCache<GlofIntelligencePayload>({
    key: 'glofs',
    freshTtlMs: CACHE_TTL_MS,
    maxStaleWindowMs: 20 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) => Boolean(p && p.success && p.telemetryStatus !== 'UNAVAILABLE'),
    compute: () => computeGlofIntelligenceUncached(options),
  });
}

async function computeGlofIntelligenceUncached(options?: {
  forceRefresh?: boolean;
}): Promise<GlofIntelligencePayload> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const nowMs = Date.now();

  if (!forceRefresh && cachedGlofPayload && nowMs - cachedGlofAt < CACHE_TTL_MS) {
    return cachedGlofPayload;
  }

  if (!forceRefresh && inFlightGlofPromise) {
    return inFlightGlofPromise;
  }

  const job = (async (): Promise<GlofIntelligencePayload> => {
    const timestamp = new Date().toISOString();

    const [sachetResult, weatherResults] = await Promise.all([
      fetchVerifiedJkLadakhSachetAlerts({ domain: 'glof' }),
      fetchOpenMeteoGlacialMelt(glofRegistry),
    ]);

    if (!weatherResults && cachedGlofPayload) {
      return {
        ...cachedGlofPayload,
        official_alerts_count: sachetResult.alerts.length,
        official_alerts: sachetResult.alerts,
        sachet_feed_status: sachetResult.status,
        isStaleCache: true,
      };
    }

    const validRecords = glofRegistry.filter((r) => r.latitude !== undefined && r.longitude !== undefined);

    const enrichedRecords: GlofEnrichedRecord[] = glofRegistry.map((record) => {
      const matchingAlert =
        record.scope !== 'Transboundary / Extended'
          ? findBestMatchingDistrictAlert(sachetResult.alerts, record.district)
          : undefined;

      const validIndex = validRecords.findIndex((r) => r.id === record.id);
      const locData = validIndex !== -1 && weatherResults ? weatherResults[validIndex] : null;
      const daily = locData?.daily;
      const current = locData?.current;
      const hasTelemetry = Boolean(
        daily && Array.isArray(daily.temperature_2m_max) && daily.temperature_2m_max.length > 0
      );

      const rawTempMax = hasTelemetry ? daily.temperature_2m_max[daily.temperature_2m_max.length - 1] : null;
      const tempMax: number | null = typeof rawTempMax === 'number' && !Number.isNaN(rawTempMax) ? Number(rawTempMax.toFixed(1)) : null;

      const rawTempCurr = typeof current?.temperature_2m === 'number' ? current.temperature_2m : tempMax;
      const tempCurrent: number | null = typeof rawTempCurr === 'number' && !Number.isNaN(rawTempCurr) ? Number(rawTempCurr.toFixed(1)) : null;

      const rawSnowDepth = typeof current?.snow_depth === 'number' ? current.snow_depth : null;
      const snowDepthM: number | null = typeof rawSnowDepth === 'number' && !Number.isNaN(rawSnowDepth) ? Number(rawSnowDepth.toFixed(2)) : null;

      const precip7d: number | null = hasTelemetry && Array.isArray(daily.precipitation_sum)
        ? Number(daily.precipitation_sum.slice(-7).reduce((a: number, b: number) => a + (b || 0), 0).toFixed(1))
        : null;

      const snowfall7dCm: number | null = hasTelemetry && Array.isArray(daily.snowfall_sum)
        ? Number(daily.snowfall_sum.slice(-7).reduce((a: number, b: number) => a + (b || 0), 0).toFixed(1))
        : null;

      let calculatedRisk: 'Critical' | 'High' | 'Moderate' | 'Low' = 'Low';
      let trigger = 'Cryospheric Baseline (Sub-Freezing / Winter Dormancy)';
      let cryospherePhase: GlofEnrichedRecord['cryosphere_phase'] = 'Telemetry Unavailable';

      const susceptibility = String(
        (record as unknown as { susceptibility_class?: string }).susceptibility_class || record.risk_level || 'Moderate'
      );
      const isHighSusceptibilityDam =
        record.dam_type === 'Ice' ||
        record.dam_type === 'Moraine' ||
        susceptibility === 'Very High' ||
        susceptibility === 'Critical' ||
        susceptibility === 'High';

      if (tempMax === null || precip7d === null) {
        calculatedRisk = 'Low';
        trigger = 'Telemetry Unavailable — Structural Dam Susceptibility Baseline Only';
        cryospherePhase = 'Telemetry Unavailable';
      } else if (tempMax <= 0) {
        calculatedRisk = record.dam_type === 'Ice' ? 'Moderate' : 'Low';
        cryospherePhase = 'Surface-Frozen (Winter Dormancy)';
        trigger =
          record.dam_type === 'Ice'
            ? `Sub-Zero Winter Ice-Dam Regime (Tmax ${tempMax}°C${snowfall7dCm && snowfall7dCm > 5 ? ` · 7d Snow ${snowfall7dCm} cm` : ''})`
            : `Sub-Zero Surface Freeze (Tmax ${tempMax}°C${snowfall7dCm && snowfall7dCm > 5 ? ` · 7d Snow ${snowfall7dCm} cm` : ''})`;
      } else {
        const isRapidMelt = tempMax > 15;
        const isModerateMelt = tempMax > 9;
        const isLiquidRainWindow = tempMax > 4;
        const isHeavyRainOnIce = isLiquidRainWindow && precip7d > 40;
        const isModerateRainOnIce = isLiquidRainWindow && precip7d > 20;

        cryospherePhase = tempMax > 6 ? 'Active Summer Ablation' : 'Seasonal Freeze–Thaw';

        if (isRapidMelt && isHeavyRainOnIce && isHighSusceptibilityDam) {
          calculatedRisk = 'Critical';
          trigger = 'High Thermal Ablation + Heavy Liquid Rain on Moraine/Ice Dam';
        } else if ((isRapidMelt && isModerateRainOnIce) || (isModerateMelt && isHeavyRainOnIce && isHighSusceptibilityDam)) {
          calculatedRisk = 'High';
          trigger = 'Elevated Ablation Warmth & 7-Day Catchment Rain';
        } else if (isModerateMelt || isModerateRainOnIce) {
          calculatedRisk = 'Moderate';
          trigger = 'Positive Freeze–Thaw Window / Moderate Precipitation';
        } else {
          calculatedRisk = 'Low';
          trigger = `Near-Freezing Cryospheric Regime (Tmax ${tempMax}°C)`;
        }
      }

      let statusLabel: GLOFRecord['current_status'] = 'Stable';
      if (matchingAlert) {
        statusLabel = 'Alert Active';
      } else if (calculatedRisk === 'Critical' || calculatedRisk === 'High') {
        statusLabel = 'Growing';
      } else if (tempMax !== null && tempMax > 4 && record.current_status === 'Seasonal Risk') {
        statusLabel = 'Seasonal Risk';
      } else {
        statusLabel = 'Stable';
      }

      return {
        ...record,
        live_temperature_max: tempMax ?? undefined,
        live_temperature_current: tempCurrent,
        live_precipitation_7d: precip7d ?? undefined,
        live_snow_depth_m: snowDepthM,
        live_snowfall_7d_cm: snowfall7dCm,
        cryosphere_phase: cryospherePhase,
        live_risk_level: matchingAlert ? 'Critical' : calculatedRisk,
        dominant_trigger: matchingAlert ? `Official Alert: ${matchingAlert.event}` : trigger,
        current_status: statusLabel,
        last_updated: tempMax !== null ? timestamp : undefined,
        telemetryStatus: tempMax !== null ? 'MODEL_SCREENING' : 'UNAVAILABLE',
        provenance: {
          official_warning: matchingAlert
            ? {
                is_active: true,
                title: matchingAlert.title,
                pubDate: matchingAlert.pubDate,
                link: matchingAlert.link,
                authority: matchingAlert.issuingAuthority || 'NDMA SACHET (CAP Outburst Flood Bulletin)',
              }
            : {
                is_active: false,
                authority:
                  record.scope === 'Transboundary / Extended'
                    ? 'Outside Indian NDMA CAP Coverage (Consult PMD / GBDMA)'
                    : 'NDMA SACHET (0 Active Glacial Outburst Alerts)',
              },
          cryosphere_model: `Open-Meteo Elevation-Adjusted NWP (${record.elevation_m}m ASL)`,
          is_official_government_alert: Boolean(matchingAlert),
        },
      };
    });

    const liveThermalAlertsCount = enrichedRecords.filter((r) => r.current_status === 'Alert Active').length;
    const surfaceFrozenCount = enrichedRecords.filter(
      (r) => r.cryosphere_phase === 'Surface-Frozen (Winter Dormancy)'
    ).length;

    const payload: GlofIntelligencePayload = {
      success: true,
      timestamp,
      telemetryStatus: weatherResults ? 'MODEL_SCREENING' : 'UNAVAILABLE',
      vps_disk_usage_bytes: 0,
      monitored_lakes: enrichedRecords.length,
      official_alerts_count: sachetResult.alerts.length,
      official_alerts: sachetResult.alerts,
      sachet_feed_status: sachetResult.status,
      summary: {
        totalLakes: enrichedRecords.length,
        baselineCriticalSusceptibility: enrichedRecords.filter((g) => g.risk_level === 'Critical').length,
        baselineHighSusceptibility: enrichedRecords.filter((g) => g.risk_level === 'High').length,
        liveThermalAlertsCount,
        surfaceFrozenCount,
        iceDamCount: enrichedRecords.filter((g) => g.dam_type === 'Ice').length,
        activeMonitoringCount: enrichedRecords.filter((g) => g.monitoring_status === 'Active Monitoring').length,
        districtsCount: new Set(enrichedRecords.map((g) => g.district)).size,
      },
      data: enrichedRecords,
    };

    if (weatherResults) {
      cachedGlofPayload = payload;
      cachedGlofAt = Date.now();
    }

    return payload;
  })();

  inFlightGlofPromise = job.finally(() => {
    if (inFlightGlofPromise === job) {
      inFlightGlofPromise = null;
    }
  });

  return inFlightGlofPromise;
}
