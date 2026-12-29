import { avalancheData, AvalancheRecord } from '@/data/hazard-avalanches';
import {
  fetchVerifiedJkLadakhSachetAlerts,
  findBestMatchingDistrictAlert,
  VerifiedSachetCapAlert,
} from '@/lib/sachet-cap-ingestion';
import { safeFinite, roundNullable, findHourlyValidIndex } from '@/lib/atmospheric-ingestion';

export interface GulmargReport {
  title: string;
  pubDate: string;
  link: string;
  isRecent: boolean;
  ageDays: number | null;
}

export interface AvalancheIntelligencePayload {
  success: boolean;
  timestamp: string;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  vps_disk_usage_bytes: number;
  monitored_corridors: number;
  official_alerts_count: number;
  avalanche_specific_alerts_count: number;
  warned_corridors_count: number;
  official_alerts: VerifiedSachetCapAlert[];
  gulmarg_ac_latest: GulmargReport | null;
  sachet_feed_status: 'Connected' | 'Unreachable';
  gulmarg_feed_status: 'Connected' | 'Unreachable';
  data: AvalancheRecord[];
}

const RISK_RANK: Record<'Critical' | 'High' | 'Moderate' | 'Low', number> = {
  Critical: 4,
  High: 3,
  Moderate: 2,
  Low: 1,
};

function maxRiskLevel(
  a: 'Critical' | 'High' | 'Moderate' | 'Low',
  b: 'Critical' | 'High' | 'Moderate' | 'Low'
): 'Critical' | 'High' | 'Moderate' | 'Low' {
  return RISK_RANK[a] >= RISK_RANK[b] ? a : b;
}

async function fetchGulmargObservation(): Promise<{
  report: GulmargReport | null;
  status: 'Connected' | 'Unreachable';
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch('https://gulmargac.in/observations-rss.xml', {
      headers: {
        'User-Agent': 'KashmirEcoWatch-GulmargLink/2.1 (Stateless Ingestion)',
      },
      signal: controller.signal,
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return { report: null, status: 'Unreachable' };
    }

    const xml = await res.text();
    const itemMatch = xml.match(/<item>([\s\S]*?)<\/item>/);
    if (!itemMatch) {
      return { report: null, status: 'Connected' };
    }

    const title = ((itemMatch[1].match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
    const pubDate = ((itemMatch[1].match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '').trim();
    const link = ((itemMatch[1].match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '').trim();

    let ageDays: number | null = null;
    let isRecent = false;
    if (pubDate) {
      const parsedMs = Date.parse(pubDate);
      if (Number.isFinite(parsedMs)) {
        ageDays = Math.max(0, Math.round((Date.now() - parsedMs) / 86_400_000));
        isRecent = ageDays <= 14;
      }
    }

    return {
      report: {
        title,
        pubDate,
        link,
        isRecent,
        ageDays,
      },
      status: 'Connected',
    };
  } catch (err) {
    console.warn('Gulmarg AC RSS fetch error:', err);
    return { report: null, status: 'Unreachable' };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchElevationDownscaledOpenMeteo(records: AvalancheRecord[]) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    const lats = records.map((d) => d.latitude.toFixed(4)).join(',');
    const lngs = records.map((d) => d.longitude.toFixed(4)).join(',');
    const elevs = records.map((d) => Math.round(d.elevation_m)).join(',');

    // Pass explicit pass/ridge elevation_m for lapse-rate downscaling + 72h past + 48h forward window in UTC
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&elevation=${elevs}` +
      `&hourly=snowfall,snow_depth,wind_speed_10m,wind_gusts_10m,temperature_2m` +
      `&current=wind_speed_10m,wind_gusts_10m,temperature_2m,snow_depth,snowfall` +
      `&past_days=3&forecast_days=2&timezone=UTC`;

    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 120 },
    });

    if (!res.ok) {
      throw new Error(`Open-Meteo returned HTTP ${res.status}`);
    }

    const json = await res.json();
    return Array.isArray(json) ? json : [json];
  } catch (err) {
    console.error('Open-Meteo elevation-downscaled snowfall batch error:', err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function sumValidSlice(values: unknown[] | undefined, startIdx: number, endExclusive: number): number | null {
  if (!Array.isArray(values) || values.length === 0) return null;
  const s = Math.max(0, startIdx);
  const e = Math.min(values.length, endExclusive);
  if (e <= s) return null;
  let sum = 0;
  let validCount = 0;
  for (let i = s; i < e; i++) {
    const n = safeFinite(values[i]);
    if (n !== null) {
      sum += n;
      validCount++;
    }
  }
  return validCount > 0 ? Math.round(sum * 10) / 10 : null;
}

function maxValidSlice(values: unknown[] | undefined, startIdx: number, endExclusive: number): number | null {
  if (!Array.isArray(values) || values.length === 0) return null;
  const s = Math.max(0, startIdx);
  const e = Math.min(values.length, endExclusive);
  if (e <= s) return null;
  let best = -Infinity;
  let validCount = 0;
  for (let i = s; i < e; i++) {
    const n = safeFinite(values[i]);
    if (n !== null) {
      if (n > best) best = n;
      validCount++;
    }
  }
  return validCount > 0 ? best : null;
}

import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

let cachedAvalanchePayload: { expiresAtMs: number; payload: AvalancheIntelligencePayload } | null = null;
const PAYLOAD_CACHE_TTL_MS = 60 * 1000;

export async function buildAvalancheIntelligencePayload(options?: {
  forceRefresh?: boolean;
}): Promise<AvalancheIntelligencePayload> {
  return resolveWithPersistentSwrCache<AvalancheIntelligencePayload>({
    key: 'avalanches',
    freshTtlMs: PAYLOAD_CACHE_TTL_MS,
    maxStaleWindowMs: 20 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) => Boolean(p && p.success && p.telemetryStatus !== 'UNAVAILABLE'),
    compute: () => computeAvalancheIntelligenceUncached(options),
  });
}

async function computeAvalancheIntelligenceUncached(options?: {
  forceRefresh?: boolean;
}): Promise<AvalancheIntelligencePayload> {
  const nowMs = Date.now();
  if (!options?.forceRefresh && cachedAvalanchePayload && cachedAvalanchePayload.expiresAtMs > nowMs) {
    return cachedAvalanchePayload.payload;
  }

  const timestamp = new Date(nowMs).toISOString();

  const [sachetResult, gulmargResult, forecastResults] = await Promise.all([
    fetchVerifiedJkLadakhSachetAlerts({ domain: 'avalanche', forceRefresh: options?.forceRefresh }),
    fetchGulmargObservation(),
    fetchElevationDownscaledOpenMeteo(avalancheData),
  ]);

  const enrichedRecords: AvalancheRecord[] = avalancheData.map((record, index) => {
    const isTransboundary = record.scope === 'Transboundary / Extended';

    // Match verified CAP bulletin by district + altitude floor
    const matchingAlert = !isTransboundary
      ? findBestMatchingDistrictAlert(sachetResult.alerts, record.district, {
          elevationMeters: record.elevation_m,
          preferredEventRegex: /\bavalanche\b/i,
        })
      : undefined;

    const locData = forecastResults ? forecastResults[index] : null;
    const current = locData?.current;
    const hourly = locData?.hourly;

    const validNowIdx = hourly?.time ? findHourlyValidIndex(hourly.time, nowMs) : -1;

    const past24hSnowCm =
      validNowIdx >= 0 ? sumValidSlice(hourly?.snowfall, validNowIdx - 23, validNowIdx + 1) : null;
    const past72hSnowCm =
      validNowIdx >= 0 ? sumValidSlice(hourly?.snowfall, validNowIdx - 71, validNowIdx + 1) : null;
    const forecast24hSnowCm =
      validNowIdx >= 0 ? sumValidSlice(hourly?.snowfall, validNowIdx + 1, validNowIdx + 25) : null;

    const rawSnowDepth =
      safeFinite(current?.snow_depth) ??
      (validNowIdx >= 0 && Array.isArray(hourly?.snow_depth)
        ? safeFinite(hourly.snow_depth[validNowIdx])
        : null);
    const snowDepthM = roundNullable(rawSnowDepth, 2);

    const rawWind =
      safeFinite(current?.wind_speed_10m) ??
      (validNowIdx >= 0 && Array.isArray(hourly?.wind_speed_10m)
        ? safeFinite(hourly.wind_speed_10m[validNowIdx])
        : null);
    const windKmh = rawWind !== null ? Math.round(rawWind) : null;

    const currentGust = safeFinite(current?.wind_gusts_10m);
    const peak24hGust =
      validNowIdx >= 0 ? maxValidSlice(hourly?.wind_gusts_10m, validNowIdx - 12, validNowIdx + 13) : null;
    const rawGust =
      currentGust !== null && peak24hGust !== null
        ? Math.max(currentGust, peak24hGust)
        : currentGust ?? peak24hGust;
    const gustKmh = rawGust !== null ? Math.round(rawGust) : null;

    const tempC = roundNullable(
      safeFinite(current?.temperature_2m) ??
        (validNowIdx >= 0 && Array.isArray(hourly?.temperature_2m)
          ? safeFinite(hourly.temperature_2m[validNowIdx])
          : null),
      1
    );

    const hasTelemetry =
      snowDepthM !== null || past24hSnowCm !== null || past72hSnowCm !== null || tempC !== null;

    const sd = snowDepthM ?? 0;
    const s24 = past24hSnowCm ?? 0;
    const s72 = past72hSnowCm ?? 0;
    const f24 = forecast24hSnowCm ?? 0;
    const wSustained = windKmh ?? 0;
    const wGust = gustKmh ?? wSustained;
    const tRidge = tempC ?? -5;

    const hasActiveSnowpack = sd >= 0.15 || s72 >= 5 || f24 >= 5;

    let nwpRisk: 'Critical' | 'High' | 'Moderate' | 'Low' = 'Low';
    let trigger = 'Cold / Stable Snowpack Screening';

    if (!hasTelemetry) {
      nwpRisk = record.risk_level;
      trigger = 'Live NWP Telemetry Offline — Displaying Static Geomorphological Terrain Class';
    } else if (!hasActiveSnowpack) {
      nwpRisk = 'Low';
      trigger = 'Insufficient Snowpack (<15 cm snow depth & <5 cm storm snowfall)';
    } else if (s72 >= 60 || s24 >= 35 || f24 >= 35) {
      nwpRisk = 'Critical';
      trigger =
        s72 >= 60
          ? `Extreme 72h Storm Slab Loading (${s72} cm snow, ${sd.toFixed(2)} m pack)`
          : f24 >= 35
          ? `Heavy 24h Snowfall Incoming (${f24} cm forecast)`
          : `Heavy 24h Fresh Snow Loading (${s24} cm observed)`;
    } else if (sd >= 1.2 && wGust >= 55 && record.slope_angle_deg >= 34) {
      nwpRisk = 'Critical';
      trigger = `Severe Ridge Wind-Slab Loading (${wGust} km/h gusts on ${sd.toFixed(2)} m snowpack)`;
    } else if (sd >= 1.0 && tRidge >= 3.0 && record.slope_angle_deg >= 32) {
      nwpRisk = 'Critical';
      trigger = `Wet-Slab Thermal Destabilization (+${tRidge} °C on ${sd.toFixed(2)} m snowpack)`;
    } else if (s72 >= 30 || s24 >= 18 || f24 >= 18) {
      nwpRisk = 'High';
      trigger =
        s72 >= 30
          ? `Substantial 72h Storm Snow Accumulation (${s72} cm, ${sd.toFixed(2)} m pack)`
          : `Elevated 24h Snowfall Loading (${Math.max(s24, f24)} cm)`;
    } else if (sd >= 0.8 && (wGust >= 40 || wSustained >= 28) && record.slope_angle_deg >= 32) {
      nwpRisk = 'High';
      trigger = `Active Wind-Drift Slab Transport (${wGust} km/h gusts on ${record.slope_angle_deg}° slope)`;
    } else if (sd >= 1.4 && record.slope_angle_deg >= 35) {
      nwpRisk = 'High';
      trigger = `Deep Alpine Snowpack (${sd.toFixed(2)} m) on Steep ${record.slope_angle_deg}° Starting Zone`;
    } else if (s72 >= 12 || s24 >= 8 || f24 >= 8 || (sd >= 0.4 && (wGust >= 28 || record.slope_angle_deg >= 36))) {
      nwpRisk = 'Moderate';
      trigger =
        s72 >= 12 || f24 >= 8
          ? `Moderate Snowfall Loading (${s72} cm / 72h)`
          : `Consolidated Alpine Snowpack (${sd.toFixed(2)} m) on ${record.slope_angle_deg}° Terrain`;
    } else {
      nwpRisk = 'Low';
      trigger = `Consolidated Snowpack (${sd.toFixed(2)} m) — Low Fresh Loading`;
    }

    const isExplicitAvalancheBulletin =
      Boolean(matchingAlert) && /\bavalanche\b/i.test(`${matchingAlert?.event} ${matchingAlert?.title}`);

    const finalRisk =
      matchingAlert && isExplicitAvalancheBulletin
        ? maxRiskLevel(nwpRisk, matchingAlert.dangerLevel)
        : nwpRisk;

    if (matchingAlert && isExplicitAvalancheBulletin && RISK_RANK[matchingAlert.dangerLevel] > RISK_RANK[nwpRisk]) {
      trigger = `Portal ${matchingAlert.dangerLevel} Danger Warning (${matchingAlert.altitudeMeters ? `>${matchingAlert.altitudeMeters}m` : record.district})`;
    }

    let statusLabel: AvalancheRecord['current_status'] = 'Normal';
    if (matchingAlert) {
      statusLabel = 'Active Warning';
    } else if (!hasTelemetry) {
      statusLabel = 'Telemetry Offline';
    } else if (finalRisk === 'Critical' || finalRisk === 'High') {
      statusLabel = 'Watch';
    } else if (hasActiveSnowpack && (record.season === 'Nov-Mar' || record.season === 'Dec-Feb' || record.season === 'Year-round')) {
      statusLabel = 'Seasonal';
    }

    let verificationLabel = hasTelemetry
      ? 'Open-Meteo Elevation-Downscaled NWP'
      : 'Telemetry Offline — Static Baseline';
    const isGulmargSector =
      record.name.toLowerCase().includes('gulmarg') ||
      record.name.toLowerCase().includes('apharwat') ||
      record.name.toLowerCase().includes('affarwat');
    if (isGulmargSector && gulmargResult.report?.isRecent) {
      verificationLabel = 'Gulmarg Avalanche Center RSS + Elevation NWP';
    }

    return {
      ...record,
      live_snowfall_24h: hasTelemetry ? past24hSnowCm : null,
      live_snowfall_72h: hasTelemetry ? past72hSnowCm : null,
      live_forecast_snow_24h: hasTelemetry ? forecast24hSnowCm : null,
      live_snow_depth: hasTelemetry ? snowDepthM : null,
      live_wind_speed: hasTelemetry ? windKmh : null,
      live_wind_gust: hasTelemetry ? gustKmh : null,
      live_temperature: hasTelemetry ? tempC : null,
      live_risk_level: finalRisk,
      dominant_trigger: trigger,
      current_status: statusLabel,
      verification_status: verificationLabel,
      last_updated: hasTelemetry ? timestamp : null,
      telemetryStatus: hasTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
      provenance: {
        official_warning: matchingAlert
          ? {
              is_active: true,
              title: matchingAlert.title,
              pubDate: matchingAlert.pubDate,
              expiresIso: matchingAlert.expiresIso,
              link: matchingAlert.link,
              authority: matchingAlert.issuingAuthority,
              dangerLevel: matchingAlert.dangerLevel,
              instruction: matchingAlert.instruction,
              altitudeMeters: matchingAlert.altitudeMeters,
            }
          : {
              is_active: false,
              authority: isTransboundary
                ? 'Outside Indian NDMA SACHET CAP Jurisdiction (PMD / NDMA-PK External)'
                : sachetResult.status === 'Connected'
                ? 'NDMA SACHET CAP (No Active District Bulletin at This Hour)'
                : 'NDMA SACHET Feed Temporarily Unreachable',
            },
        gulmarg_center: isGulmargSector
          ? {
              is_monitored: Boolean(gulmargResult.report),
              is_recent: Boolean(gulmargResult.report?.isRecent),
              latest_field_report:
                gulmargResult.report?.title || 'No Live Gulmarg AC RSS Bulletin Retrieved',
              report_date: gulmargResult.report?.pubDate,
              report_link: gulmargResult.report?.link || 'https://gulmargac.in/observations',
            }
          : null,
        nwp_model: hasTelemetry
          ? `Open-Meteo Elevation-Downscaled NWP (${record.elevation_m}m DEM Target)`
          : 'Telemetry Offline',
        grid_elevation_m: safeFinite(locData?.elevation),
        is_official_government_alert: Boolean(matchingAlert),
      },
    };
  });

  const anyTelemetry = enrichedRecords.some((r) => r.telemetryStatus === 'MODEL_SCREENING');
  const avalancheSpecificAlertsCount = sachetResult.alerts.filter((a) =>
    /\bavalanche\b/i.test(`${a.event} ${a.title}`)
  ).length;
  const warnedCorridorsCount = enrichedRecords.filter(
    (r) => r.provenance?.is_official_government_alert
  ).length;

  const payload: AvalancheIntelligencePayload = {
    success: true,
    timestamp,
    telemetryStatus: anyTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
    vps_disk_usage_bytes: 0,
    monitored_corridors: enrichedRecords.length,
    official_alerts_count: sachetResult.alerts.length,
    avalanche_specific_alerts_count: avalancheSpecificAlertsCount,
    warned_corridors_count: warnedCorridorsCount,
    official_alerts: sachetResult.alerts,
    gulmarg_ac_latest: gulmargResult.report,
    sachet_feed_status: sachetResult.status,
    gulmarg_feed_status: gulmargResult.status,
    data: enrichedRecords,
  };

  if (anyTelemetry || sachetResult.status === 'Connected') {
    cachedAvalanchePayload = {
      expiresAtMs: nowMs + PAYLOAD_CACHE_TTL_MS,
      payload,
    };
  }

  return payload;
}
