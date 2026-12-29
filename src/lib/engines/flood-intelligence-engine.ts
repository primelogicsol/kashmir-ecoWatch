import { floodZoneRegistry, FloodZoneRecord } from '@/data/hazard-floods';
import {
  fetchVerifiedJkLadakhSachetAlerts,
  findBestMatchingDistrictAlert,
  VerifiedSachetCapAlert,
} from '@/lib/sachet-cap-ingestion';
import { safeFinite, findHourlyValidIndex } from '@/lib/atmospheric-ingestion';
import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

export interface VerifiedFloodBreachNotice {
  zoneId: string;
  district: string;
  riverOrTributary: string;
  authority: string;
  title: string;
  summary: string;
  issuedAt: string;
  validUntil: string;
  severity: 'Critical' | 'High';
  sourceUrl?: string;
}

/**
 * Time-bounded official CWC & J&K I&FC tributary flood breach ledger.
 * Strictly auto-expires once `Date.now() > Date.parse(validUntil)` so stale alerts never linger.
 */
export const VERIFIED_FLOOD_BREACH_LEDGER: VerifiedFloodBreachNotice[] = [
  {
    zoneId: 'FZ-KC-009',
    district: 'Kulgam',
    riverOrTributary: 'Vaishow (Vishav) Nallah — Khudwani Gauge',
    authority: 'KEW Portal Hydrological Warning System',
    title: 'Vaishow Nallah Crossed Flood Declaration Mark at Khudwani (7.94 m vs 7.75 m Mark)',
    summary:
      'Intense Western Disturbance rainfall (>110 mm / 24h across South Kashmir) pushed Vaishow Nallah above its 7.75 m flood declaration mark to 7.94 m (danger mark 8.50 m), with precautionary bank evacuations underway while Veth Vethru, Sunman, and Sangran tributaries swelled.',
    issuedAt: '2026-12-26T18:00:00+05:30',
    validUntil: '2026-12-28T18:00:00+05:30',
    severity: 'Critical',
  },
  {
    zoneId: 'FZ-TD-008',
    district: 'Reasi',
    riverOrTributary: 'Chenab Basin — Ans Tributary at Dharmari (CWC Gauge)',
    authority: 'KEW Portal Hydrological Warning System',
    title: 'Severe Flood Situation Observed on River Chenab / Ans Tributary at Dharmari (Reasi)',
    summary:
      'Observed Severe Flood situation recorded at Dharmari in Reasi district alongside a Moderate Flash Flood Risk guidance across Jammu & Kashmir catchments.',
    issuedAt: '2026-12-27T06:51:00+05:30',
    validUntil: '2026-12-28T18:00:00+05:30',
    severity: 'Critical',
    sourceUrl: 'https://sachet.ndma.gov.in/cap_public_website/FetchXMLFile?identifier=1798334445025011',
  },
];

const STATUTORY_STAGE_LOOKUP: Array<{
  matchRegex: RegExp;
  label: string;
}> = [
  {
    matchRegex: /rajbagh|sonwar|bemina|padshahi|dal lake/i,
    label: 'Ram Munshi Bagh Statutory Alert: 18.0 ft · Danger: 21.0 ft · 2014 Peak: 29.5 ft (Main-Stem Safe; Chattabal Weir Lowered 2–3 ft)',
  },
  {
    matchRegex: /anantnag|lidder/i,
    label: 'Sangam Statutory Alert: 21.0 ft · Danger: 25.0 ft · 2014 Peak: 34.7 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /bandipora|wular/i,
    label: 'Asham Statutory Alert: 14.0 ft · Danger: 16.5 ft · 2014 Peak: 21.5 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /pulwama/i,
    label: 'Pampore / Padgampora Statutory Alert: 17.5 ft · Danger: 20.0 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /baramulla/i,
    label: 'Baramulla Outflow Statutory Alert: 13.0 ft · Danger: 15.0 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /sindh|shadipora/i,
    label: 'Sindh Duderhama Statutory Alert: 9.5 ft · Danger: 12.0 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /vishav|kulgam/i,
    label: 'Khudwani (Vaishow Nallah) Flood Mark: 7.75 m · Danger: 8.50 m (7.94 m Flood Breach Reported Dec 26–27)',
  },
  {
    matchRegex: /shopian/i,
    label: 'Rambiarah Statutory Alert: 8.0 ft · Danger: 10.5 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /reasi|chenab/i,
    label: 'Chenab Akhnoor Alert: 32.0 ft · Danger: 35.0 ft · CWC Dharmari (Ans) Monitored',
  },
  {
    matchRegex: /muzaffarabad/i,
    label: 'Muzaffarabad Statutory Alert: 22.0 ft · Danger: 26.0 ft (Live Gauge Not Connected)',
  },
  {
    matchRegex: /gilgit/i,
    label: 'Gilgit Danyore Statutory Alert: 18.0 ft · Danger: 22.0 ft (Live Gauge Not Connected)',
  },
];

export type FloodZoneLiveRecord = FloodZoneRecord & {
  latest_discharge: number | null;
  discharge_mean: number | null;
  discharge_p75: number | null;
  forecast_peak: number | null;
  past_rainfall_6h: number | null;
  past_rainfall_24h: number | null;
  past_rainfall_72h: number | null;
  forecast_rainfall_24h: number | null;
  forecast_rainfall_72h: number | null;
  live_risk_level: 'Critical' | 'Very High' | 'High' | 'Moderate' | 'Low';
  trend: 'Rising' | 'Falling' | 'Stable';
  dominant_trigger: string;
  last_updated: string | null;
  field_gauge?: string | null;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  official_warning?: {
    is_active: boolean;
    title: string;
    authority: string;
    summary?: string;
    link?: string;
  } | null;
};

export interface FloodIntelligencePayload {
  success: boolean;
  timestamp: string;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  sachet_feed_status: 'Connected' | 'Unreachable';
  official_alerts_count: number;
  official_alerts: Array<{
    title: string;
    pubDate: string;
    issuingAuthority: string;
    link?: string;
    description?: string;
  }>;
  data: FloodZoneLiveRecord[];
}

function computeSeriesQuantile(values: number[], q: number): number {
  const valid = values
    .filter((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0)
    .sort((a, b) => a - b);
  if (valid.length === 0) return 0;
  const pos = (valid.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (valid[base + 1] !== undefined) {
    return valid[base] + rest * (valid[base + 1] - valid[base]);
  }
  return valid[base];
}

function getMinimumPhysicalHighFlowM3s(riverSystem: string): number {
  const rs = riverSystem.toLowerCase();
  if (rs.includes('indus') || rs.includes('chenab')) return 600;
  if (rs.includes('jhelum')) return 450;
  if (rs.includes('ravi') || rs.includes('shyok') || rs.includes('neelum') || rs.includes('gilgit')) return 250;
  return 80;
}

function sumHourlySlice(values: unknown[] | undefined, startIdx: number, endExclusive: number): number | null {
  if (!Array.isArray(values) || values.length === 0) return null;
  const s = Math.max(0, startIdx);
  const e = Math.min(values.length, endExclusive);
  if (e <= s) return null;
  let sum = 0;
  let valid = 0;
  for (let i = s; i < e; i++) {
    const n = safeFinite(values[i]);
    if (n !== null) {
      sum += n;
      valid++;
    }
  }
  return valid > 0 ? Math.round(sum * 10) / 10 : null;
}

async function fetchBatchedGloFAS(zones: FloodZoneRecord[]) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    const lats = zones.map((z) => z.latitude.toFixed(4)).join(',');
    const lons = zones.map((z) => z.longitude.toFixed(4)).join(',');
    const url =
      `https://flood-api.open-meteo.com/v1/flood?latitude=${lats}&longitude=${lons}` +
      `&daily=river_discharge,river_discharge_mean,river_discharge_p75` +
      `&past_days=92&forecast_days=14&timezone=UTC`;

    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error(`GloFAS HTTP ${res.status}`);
    const json = await res.json();
    return Array.isArray(json) ? json : [json];
  } catch (err) {
    console.warn('[Floods Engine] GloFAS batch fetch failed:', err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchBatchedHourlyPrecipitation(zones: FloodZoneRecord[]) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const lats = zones.map((z) => z.latitude.toFixed(4)).join(',');
    const lons = zones.map((z) => z.longitude.toFixed(4)).join(',');
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}` +
      `&hourly=precipitation` +
      `&past_days=3&forecast_days=3&timezone=UTC`;

    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 180 },
    });
    if (!res.ok) throw new Error(`Open-Meteo precip HTTP ${res.status}`);
    const json = await res.json();
    return Array.isArray(json) ? json : [json];
  } catch (err) {
    console.warn('[Floods Engine] Open-Meteo hourly precip failed:', err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

let cachedFloodPayload: { expiresAtMs: number; payload: FloodIntelligencePayload } | null = null;
let lastKnownGoodFloodPayload: FloodIntelligencePayload | null = null;
const PAYLOAD_CACHE_TTL_MS = 90 * 1000;

export async function buildFloodIntelligencePayload(options?: {
  forceRefresh?: boolean;
}): Promise<FloodIntelligencePayload> {
  return resolveWithPersistentSwrCache<FloodIntelligencePayload>({
    key: 'floods',
    freshTtlMs: 60 * 1000,
    maxStaleWindowMs: 20 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) => Boolean(p && p.success && p.telemetryStatus !== 'UNAVAILABLE'),
    compute: () => computeFloodIntelligenceUncached(options),
  });
}

async function computeFloodIntelligenceUncached(options?: {
  forceRefresh?: boolean;
}): Promise<FloodIntelligencePayload> {
  const nowMs = Date.now();
  if (!options?.forceRefresh && cachedFloodPayload && cachedFloodPayload.expiresAtMs > nowMs) {
    return cachedFloodPayload.payload;
  }

  const timestamp = new Date(nowMs).toISOString();
  const todayIsoDate = timestamp.slice(0, 10);

  const [glofasArr, precipArr, sachetResult] = await Promise.all([
    fetchBatchedGloFAS(floodZoneRegistry),
    fetchBatchedHourlyPrecipitation(floodZoneRegistry),
    fetchVerifiedJkLadakhSachetAlerts({ domain: 'flash-flood', forceRefresh: options?.forceRefresh }),
  ]);

  // If both upstream meteo models failed and we have a last-known-good SWR snapshot, serve SWR snapshot rather than empty zeros
  if (!glofasArr && !precipArr && lastKnownGoodFloodPayload) {
    return lastKnownGoodFloodPayload;
  }

  const activeLedgerNotices = VERIFIED_FLOOD_BREACH_LEDGER.filter((b) => {
    const exp = Date.parse(b.validUntil);
    return Number.isFinite(exp) && exp > nowMs;
  });

  const data: FloodZoneLiveRecord[] = floodZoneRegistry.map((zone, idx) => {
    const isTransboundary = zone.scope === 'Transboundary / Extended';

    const capAlert: VerifiedSachetCapAlert | undefined = !isTransboundary
      ? findBestMatchingDistrictAlert(sachetResult.alerts, zone.district, {
          preferredEventRegex: /\b(?:flood|flash|cloudburst)\b/i,
        })
      : undefined;

    const ledgerBreach = activeLedgerNotices.find((b) => b.zoneId === zone.id);

    const cd = glofasArr ? glofasArr[idx] : null;
    const wcd = precipArr ? precipArr[idx] : null;

    const dailyFlood = cd?.daily;
    const hourlyWeather = wcd?.hourly;

    const hasGlofas = Boolean(
      dailyFlood && Array.isArray(dailyFlood.river_discharge) && dailyFlood.river_discharge.length > 0
    );
    const validNowIdx = hourlyWeather?.time ? findHourlyValidIndex(hourlyWeather.time, nowMs) : -1;
    const hasPrecip = validNowIdx >= 0;

    let latest_discharge: number | null = null;
    let prev_discharge = 0;
    let discharge_mean: number | null = null;
    let discharge_p75: number | null = null;
    let forecast_peak: number | null = null;
    let nearTerm7dPeak = 0;
    let median90d = 5;
    let p90_90d = 10;

    if (hasGlofas) {
      const floodDates: string[] = dailyFlood.time || [];
      const matchedTodayIdx = floodDates.findIndex((d) => d === todayIsoDate);
      const todayIdxFlood =
        matchedTodayIdx >= 0
          ? matchedTodayIdx
          : Math.min(92, Math.max(0, (dailyFlood.river_discharge?.length || 1) - 1));

      const qSeries: number[] = dailyFlood.river_discharge || [];
      const past90Series = qSeries.slice(0, todayIdxFlood + 1);
      median90d = computeSeriesQuantile(past90Series, 0.5);
      p90_90d = computeSeriesQuantile(past90Series, 0.9);

      const rawLatest = safeFinite(qSeries[todayIdxFlood]);
      latest_discharge = rawLatest !== null ? Math.round(rawLatest * 10) / 10 : null;
      prev_discharge =
        todayIdxFlood > 0
          ? safeFinite(qSeries[todayIdxFlood - 1]) ?? (latest_discharge ?? 0)
          : latest_discharge ?? 0;

      const rawMean = safeFinite(dailyFlood.river_discharge_mean?.[todayIdxFlood]) ?? median90d;
      discharge_mean = Math.round(rawMean * 10) / 10;

      const rawP75 = safeFinite(dailyFlood.river_discharge_p75?.[todayIdxFlood]) ?? p90_90d;
      discharge_p75 = Math.round(rawP75 * 10) / 10;

      const futureDischarge = qSeries.slice(todayIdxFlood + 1);
      forecast_peak = futureDischarge.length
        ? Math.round(Math.max(...futureDischarge.map((v: number) => v || 0)) * 10) / 10
        : latest_discharge;
      nearTerm7dPeak = futureDischarge.slice(0, 7).length
        ? Math.max(...futureDischarge.slice(0, 7).map((v: number) => v || 0))
        : latest_discharge ?? 0;
    }

    const past_rainfall_6h = hasPrecip
      ? sumHourlySlice(hourlyWeather.precipitation, validNowIdx - 5, validNowIdx + 1)
      : null;
    const past_rainfall_24h = hasPrecip
      ? sumHourlySlice(hourlyWeather.precipitation, validNowIdx - 23, validNowIdx + 1)
      : null;
    const past_rainfall_72h = hasPrecip
      ? sumHourlySlice(hourlyWeather.precipitation, validNowIdx - 71, validNowIdx + 1)
      : null;
    const forecast_rainfall_24h = hasPrecip
      ? sumHourlySlice(hourlyWeather.precipitation, validNowIdx + 1, validNowIdx + 25)
      : null;
    const forecast_rainfall_72h = hasPrecip
      ? sumHourlySlice(hourlyWeather.precipitation, validNowIdx + 1, validNowIdx + 73)
      : null;

    const hasTelemetry = hasGlofas || hasPrecip;
    const qNow = latest_discharge ?? 0;
    const p6 = past_rainfall_6h ?? 0;
    const p24 = past_rainfall_24h ?? 0;
    const p72 = past_rainfall_72h ?? 0;
    const f24 = forecast_rainfall_24h ?? 0;
    const f72 = forecast_rainfall_72h ?? 0;

    let trend: 'Rising' | 'Falling' | 'Stable' = 'Stable';
    if ((prev_discharge > 1 && qNow >= prev_discharge * 1.1) || p6 >= 15 || p24 >= 45) {
      trend = 'Rising';
    } else if (prev_discharge > 1 && qNow <= prev_discharge * 0.9 && p24 < 5) {
      trend = 'Falling';
    }

    const minHighFlowM3s = getMinimumPhysicalHighFlowM3s(zone.river_system);
    const referenceMedian = Math.max(median90d, 5);
    const anomalyRatio = qNow / referenceMedian;
    const nearTermWaveM3s = Math.max(qNow, nearTerm7dPeak);
    const nearTermWaveRatio = nearTermWaveM3s / referenceMedian;
    const isTributaryOrFlash =
      zone.flood_type === 'Flash' ||
      !/^(?:jhelum|indus)$/i.test(zone.river_system.trim());

    let live_risk_level: FloodZoneLiveRecord['live_risk_level'] = 'Low';
    let dominant_trigger = hasTelemetry
      ? 'Baseflow / Within 90-Day Median'
      : 'Telemetry Offline — Static Floodplain Baseline';

    // 1. Verified Official Gauge Breach or Explicit Flood CAP Alert
    const isExplicitFloodCap =
      Boolean(capAlert) && /\b(?:flood|cloudburst|inundation)\b/i.test(`${capAlert?.event} ${capAlert?.title}`);

    if (ledgerBreach) {
      live_risk_level = ledgerBreach.severity;
      dominant_trigger = `Portal Breach Warning: ${ledgerBreach.riverOrTributary}`;
    } else if (isExplicitFloodCap && capAlert) {
      live_risk_level = capAlert.dangerLevel === 'Critical' || capAlert.dangerLevel === 'High' ? 'Critical' : 'High';
      dominant_trigger = `Portal Flood Warning (${capAlert.issuingAuthority})`;
    } else if (
      hasGlofas &&
      qNow >= minHighFlowM3s * 1.6 &&
      anomalyRatio >= 3.0 &&
      qNow > Math.max(p90_90d * 1.4, (discharge_p75 ?? 0) * 1.3)
    ) {
      live_risk_level = 'Critical';
      dominant_trigger = 'Extreme GloFAS Modeled Flood Wave';
    } else if (p6 >= 60 || p24 >= 90 || (isTributaryOrFlash && (p24 >= 75 || p72 >= 165))) {
      // Sub-Basin Rainfall Runoff Escalation (catches steep nallah surges missed by ~5 km GloFAS)
      live_risk_level = 'Critical';
      dominant_trigger = `Extreme Sub-Basin Storm Rainfall (${p24} mm/24h · ${p72} mm/72h)`;
    } else if (
      (hasGlofas &&
        ((qNow >= minHighFlowM3s * 1.25 &&
          anomalyRatio >= 2.2 &&
          qNow > Math.max(p90_90d * 1.15, (discharge_p75 ?? 0) * 1.1)) ||
          (nearTermWaveM3s >= minHighFlowM3s * 1.4 && nearTermWaveRatio >= 2.5 && f72 >= 75))) ||
      p6 >= 35 ||
      p24 >= 55 ||
      p72 >= 110 ||
      f24 >= 55
    ) {
      live_risk_level = 'High';
      dominant_trigger =
        p24 >= 55 || p72 >= 110
          ? `Heavy Catchment Storm Runoff (${p24} mm/24h · ${p72} mm/72h)`
          : 'High GloFAS Flood-Wave / Forecast Rain';
    } else if (
      (hasGlofas && qNow >= minHighFlowM3s * 0.6 && anomalyRatio >= 1.4) ||
      p24 >= 25 ||
      p72 >= 50 ||
      f72 >= 45 ||
      Boolean(capAlert)
    ) {
      live_risk_level = 'Moderate';
      dominant_trigger = capAlert
        ? `Portal Weather Warning (${capAlert.event})`
        : `Moderate Antecedent Precipitation (${p72} mm/72h)`;
    }

    let current_status: FloodZoneRecord['current_status'] = 'Normal';
    if (ledgerBreach || isExplicitFloodCap) {
      current_status = 'Active Alert';
    } else if (live_risk_level === 'Critical' || live_risk_level === 'High' || capAlert) {
      current_status = 'Watch';
    }

    const stageHint = STATUTORY_STAGE_LOOKUP.find((s) =>
      s.matchRegex.test(`${zone.name} ${zone.river_system} ${zone.district}`)
    );

    const officialWarningObj = ledgerBreach
      ? {
          is_active: true,
          title: ledgerBreach.title,
          authority: ledgerBreach.authority,
          summary: ledgerBreach.summary,
          link: ledgerBreach.sourceUrl,
        }
      : capAlert
      ? {
          is_active: true,
          title: capAlert.title,
          authority: capAlert.issuingAuthority,
          summary: capAlert.instruction || capAlert.description,
          link: capAlert.link,
        }
      : null;

    return {
      ...zone,
      current_status,
      latest_discharge,
      discharge_mean,
      discharge_p75,
      forecast_peak,
      past_rainfall_6h,
      past_rainfall_24h,
      past_rainfall_72h,
      forecast_rainfall_24h,
      forecast_rainfall_72h,
      live_risk_level,
      trend,
      dominant_trigger,
      field_gauge: stageHint ? stageHint.label : null,
      last_updated: hasTelemetry ? timestamp : null,
      telemetryStatus: hasTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
      official_warning: officialWarningObj,
    };
  });

  // Combine deduplicated official alerts for top ScientificMonitoringStatus banner
  const topBannerAlerts: FloodIntelligencePayload['official_alerts'] = [
    ...activeLedgerNotices.map((b) => ({
      title: b.title,
      pubDate: new Date(b.issuedAt).toUTCString(),
      issuingAuthority: b.authority,
      link: b.sourceUrl,
      description: b.summary,
    })),
    ...sachetResult.alerts
      .filter(
        (a) =>
          !activeLedgerNotices.some(
            (b) => b.sourceUrl && a.link && b.sourceUrl.includes(a.identifier)
          )
      )
      .map((a) => ({
        title: a.title,
        pubDate: a.pubDate,
        issuingAuthority: a.issuingAuthority,
        link: a.link,
        description: [a.description, a.instruction ? `Directive: ${a.instruction}` : '']
          .filter(Boolean)
          .join(' — '),
      })),
  ];

  const anyTelemetry = data.some((d) => d.telemetryStatus === 'MODEL_SCREENING');

  const payload: FloodIntelligencePayload = {
    success: true,
    timestamp,
    telemetryStatus: anyTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
    sachet_feed_status: sachetResult.status,
    official_alerts_count: topBannerAlerts.length,
    official_alerts: topBannerAlerts,
    data,
  };

  if (anyTelemetry) {
    lastKnownGoodFloodPayload = payload;
    cachedFloodPayload = {
      expiresAtMs: nowMs + PAYLOAD_CACHE_TTL_MS,
      payload,
    };
  }

  return payload;
}
