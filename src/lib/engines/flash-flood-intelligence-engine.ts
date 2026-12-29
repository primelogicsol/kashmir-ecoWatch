import { flashFloodData, FlashFloodRecord } from '@/data/hazard-flash-floods';
import {
  fetchVerifiedJkLadakhSachetAlerts,
  findBestMatchingDistrictAlert,
} from '@/lib/sachet-cap-ingestion';
import { VERIFIED_FLOOD_BREACH_LEDGER } from '@/lib/engines/flood-intelligence-engine';
import { safeFinite, findHourlyValidIndex } from '@/lib/atmospheric-ingestion';

export interface FlashFloodAlertBannerItem {
  title: string;
  pubDate: string;
  link?: string;
  district?: string;
  districts?: string[];
  severity?: string;
  description?: string;
  instruction?: string;
  issuingAuthority: string;
}

export interface FlashFloodIntelligencePayload {
  success: boolean;
  timestamp: string;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  monitored_zones: number;
  official_alerts_count: number;
  official_alerts: FlashFloodAlertBannerItem[];
  sachet_feed_status: 'Connected' | 'Unreachable';
  forecast_source: string;
  data: FlashFloodRecord[];
}

const CATCHMENT_TO_LEDGER_MAP: Record<string, string> = {
  'ff-kc-012': 'FZ-KC-009', // Veshew (Vaishow) Nallah — Kulgam (7.94 m Khudwani breach)
  'ff-td-007': 'FZ-TD-008', // Reasi–Anji / Ans Tributary Dharmari CWC Severe Flood
};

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

function maxHourlySlice(values: unknown[] | undefined, startIdx: number, endExclusive: number): number | null {
  if (!Array.isArray(values) || values.length === 0) return null;
  const s = Math.max(0, startIdx);
  const e = Math.min(values.length, endExclusive);
  if (e <= s) return null;
  let best = -Infinity;
  let valid = 0;
  for (let i = s; i < e; i++) {
    const n = safeFinite(values[i]);
    if (n !== null) {
      if (n > best) best = n;
      valid++;
    }
  }
  return valid > 0 ? Math.round(best * 10) / 10 : null;
}

async function fetchOpenMeteoCatchmentRunoff(records: FlashFloodRecord[]) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    const lats = records.map((d) => d.latitude.toFixed(4)).join(',');
    const lons = records.map((d) => d.longitude.toFixed(4)).join(',');

    // Include past_days=3 + forecast_days=2 so active 6h / 24h / 72h storm runoff is captured alongside 24h forecast!
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}` +
      `&hourly=precipitation,rain,showers,snowfall,temperature_2m` +
      `&past_days=3&forecast_days=2&timezone=UTC`;

    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 120 },
    });

    if (!res.ok) {
      throw new Error(`Open-Meteo returned status ${res.status}`);
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [data];
  } catch (err) {
    console.error('Open-Meteo flash-flood catchment forecast error:', err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

let cachedFlashFloodPayload: { expiresAtMs: number; payload: FlashFloodIntelligencePayload } | null = null;
let lastKnownGoodFlashFloodPayload: FlashFloodIntelligencePayload | null = null;
const PAYLOAD_CACHE_TTL_MS = 60 * 1000;

export async function buildFlashFloodIntelligencePayload(options?: {
  forceRefresh?: boolean;
}): Promise<FlashFloodIntelligencePayload> {
  return resolveWithPersistentSwrCache<FlashFloodIntelligencePayload>({
    key: 'flash-floods',
    freshTtlMs: PAYLOAD_CACHE_TTL_MS,
    maxStaleWindowMs: 20 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) => Boolean(p && p.success && p.telemetryStatus !== 'UNAVAILABLE'),
    compute: () => computeFlashFloodIntelligenceUncached(options),
  });
}

async function computeFlashFloodIntelligenceUncached(options?: {
  forceRefresh?: boolean;
}): Promise<FlashFloodIntelligencePayload> {
  const nowMs = Date.now();
  if (!options?.forceRefresh && cachedFlashFloodPayload && cachedFlashFloodPayload.expiresAtMs > nowMs) {
    return cachedFlashFloodPayload.payload;
  }

  const timestamp = new Date(nowMs).toISOString();

  const [sachetResult, forecastData] = await Promise.all([
    fetchVerifiedJkLadakhSachetAlerts({ domain: 'flash-flood', forceRefresh: options?.forceRefresh }),
    fetchOpenMeteoCatchmentRunoff(flashFloodData),
  ]);

  if (!forecastData && lastKnownGoodFlashFloodPayload) {
    return lastKnownGoodFlashFloodPayload;
  }

  const activeLedgerNotices = VERIFIED_FLOOD_BREACH_LEDGER.filter((b) => {
    const exp = Date.parse(b.validUntil);
    return Number.isFinite(exp) && exp > nowMs;
  });

  const enrichedCatchments: FlashFloodRecord[] = flashFloodData.map((record, index) => {
    const isTransboundary = record.scope === 'Transboundary / Extended';
    const matchingAlert = !isTransboundary
      ? findBestMatchingDistrictAlert(sachetResult.alerts, record.district, {
          preferredEventRegex: /\b(?:flood|flash|cloudburst)\b/i,
        })
      : undefined;

    const mappedLedgerZoneId = CATCHMENT_TO_LEDGER_MAP[record.id];
    const ledgerBreach = mappedLedgerZoneId
      ? activeLedgerNotices.find((b) => b.zoneId === mappedLedgerZoneId)
      : undefined;

    const locData = forecastData ? forecastData[index] : null;
    const hourly = locData?.hourly;
    const validNowIdx = hourly?.time ? findHourlyValidIndex(hourly.time, nowMs) : -1;
    const hasTelemetry = validNowIdx >= 0;

    const susceptibility = String(
      (record as unknown as { susceptibility_class?: string }).susceptibility_class ||
        record.risk_level ||
        'Moderate'
    );
    const isHighSusceptibility =
      susceptibility === 'Very High' || susceptibility === 'Critical' || susceptibility === 'High';
    const isLowSusceptibility = susceptibility === 'Low';

    const past6hMm = hasTelemetry
      ? sumHourlySlice(hourly.precipitation, validNowIdx - 5, validNowIdx + 1)
      : null;
    const past24hMm = hasTelemetry
      ? sumHourlySlice(hourly.precipitation, validNowIdx - 23, validNowIdx + 1)
      : null;
    const past72hMm = hasTelemetry
      ? sumHourlySlice(hourly.precipitation, validNowIdx - 71, validNowIdx + 1)
      : null;
    const forecast24hMm = hasTelemetry
      ? sumHourlySlice(hourly.precipitation, validNowIdx + 1, validNowIdx + 25)
      : null;
    // Peak hourly rate across the active 24h past + 24h forward storm window so ongoing runoff is never masked as 0 mm/h
    const peakHourlyMm = hasTelemetry
      ? maxHourlySlice(hourly.precipitation, validNowIdx - 23, validNowIdx + 25)
      : null;
    const latestHourlyMm = hasTelemetry ? safeFinite(hourly.precipitation?.[validNowIdx]) : null;
    const currentTempC = hasTelemetry ? safeFinite(hourly.temperature_2m?.[validNowIdx]) : null;

    let calculatedRisk: 'Low' | 'Moderate' | 'High' | 'Critical' = 'Low';
    let trend: 'Rising' | 'Stable' | 'Falling' = 'Stable';
    let dominantFactor = 'Telemetry Offline — Static Catchment Baseline';

    if (hasTelemetry) {
      const p6 = past6hMm ?? 0;
      const p24 = past24hMm ?? 0;
      const p72 = past72hMm ?? 0;
      const f24 = forecast24hMm ?? 0;
      const peakHr = peakHourlyMm ?? 0;
      const active24hMax = Math.max(p24, f24);
      const isColdWinterRegime = currentTempC !== null && currentTempC <= 8;

      const crit24hThreshold = isHighSusceptibility ? 80 : isLowSusceptibility ? 110 : 90;
      const crit6hThreshold = isHighSusceptibility ? 50 : 60;
      const critHourlyThreshold = isHighSusceptibility ? 18 : isLowSusceptibility ? 28 : 22;

      const high24hThreshold = isHighSusceptibility ? 45 : isLowSusceptibility ? 65 : 55;
      const high6hThreshold = isHighSusceptibility ? 30 : 35;
      const highHourlyThreshold = isHighSusceptibility ? 8 : isLowSusceptibility ? 14 : 10;

      const mod24hThreshold = isHighSusceptibility ? 14 : isLowSusceptibility ? 24 : 18;

      if (
        active24hMax >= crit24hThreshold ||
        p6 >= crit6hThreshold ||
        peakHr >= critHourlyThreshold ||
        (isHighSusceptibility && p72 >= 155)
      ) {
        calculatedRisk = 'Critical';
        dominantFactor = isColdWinterRegime
          ? `Extreme WD Storm Runoff (${p24} mm/24h · ${p72} mm/72h)`
          : `Extreme Catchment Runoff (${active24hMax} mm/24h · ${peakHr} mm/h peak)`;
        trend = p6 >= 10 || f24 >= 15 ? 'Rising' : 'Stable';
      } else if (
        active24hMax >= high24hThreshold ||
        p6 >= high6hThreshold ||
        peakHr >= highHourlyThreshold ||
        p72 >= 95
      ) {
        calculatedRisk = 'High';
        dominantFactor = isColdWinterRegime
          ? `Heavy WD Precipitation Surge (${p24} mm/24h · ${p72} mm/72h)`
          : `Elevated 24h/72h Storm Runoff (${active24hMax} mm/24h)`;
        trend = p6 >= 5 || f24 >= 10 ? 'Rising' : 'Stable';
      } else if (active24hMax >= mod24hThreshold || peakHr >= 4 || p72 >= 35) {
        calculatedRisk = 'Moderate';
        dominantFactor = isColdWinterRegime
          ? `Moderate Winter Precipitation (${p72} mm/72h)`
          : 'Moderate Catchment Rainfall Runoff';
        trend = 'Stable';
      } else {
        calculatedRisk = 'Low';
        dominantFactor =
          currentTempC !== null && currentTempC <= 0
            ? `Sub-Freezing Catchment (${currentTempC.toFixed(1)} °C — Minimal Liquid Runoff)`
            : 'Low Convective / Synoptic Runoff';
        trend = (latestHourlyMm ?? 0) > 0 ? 'Rising' : 'Falling';
      }
    }

    const isExplicitFloodCap =
      Boolean(matchingAlert) &&
      /\b(?:flood|flash|cloudburst|inundation)\b/i.test(`${matchingAlert?.event} ${matchingAlert?.title}`);

    if (ledgerBreach) {
      calculatedRisk = ledgerBreach.severity;
      dominantFactor = `Portal Breach Warning: ${ledgerBreach.riverOrTributary}`;
      trend = 'Rising';
    } else if (matchingAlert && (isExplicitFloodCap || matchingAlert.dangerLevel === 'Critical' || matchingAlert.dangerLevel === 'High')) {
      if (calculatedRisk === 'Low' || calculatedRisk === 'Moderate') {
        calculatedRisk = matchingAlert.dangerLevel === 'Critical' ? 'Critical' : 'High';
      }
      dominantFactor = `Portal Hazard Warning (${matchingAlert.event})`;
    }

    const hasVerifiedOfficialWarning = Boolean(ledgerBreach || matchingAlert);

    let statusLabel: FlashFloodRecord['current_status'] = 'Normal';
    if (!hasTelemetry && !hasVerifiedOfficialWarning) {
      statusLabel = 'Telemetry Offline';
    } else if (ledgerBreach || isExplicitFloodCap) {
      statusLabel = 'Active Alert';
    } else if (calculatedRisk === 'Critical' || calculatedRisk === 'High' || matchingAlert) {
      statusLabel = 'Watch';
    } else if (record.current_status === 'Seasonal Risk') {
      statusLabel = 'Seasonal Risk';
    }

    const verificationLabel = ledgerBreach
      ? 'Portal Breach Warning + Hourly NWP'
      : hasTelemetry
      ? 'Open-Meteo Hourly NWP Runoff Screening'
      : 'Telemetry Offline — Static Baseline';

    return {
      ...record,
      past_rainfall_6h: past6hMm,
      past_rainfall_24h: past24hMm,
      past_rainfall_72h: past72hMm,
      forecast_rainfall_24h: forecast24hMm,
      peak_hourly_intensity: peakHourlyMm,
      latest_hourly_rainfall: latestHourlyMm,
      live_risk_level: calculatedRisk,
      live_trend: trend,
      dominant_trigger: dominantFactor,
      current_status: statusLabel,
      verification_status: verificationLabel,
      last_updated: hasTelemetry ? timestamp : null,
      telemetryStatus: hasTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
      provenance: {
        official_warning: ledgerBreach
          ? {
              is_active: true,
              title: ledgerBreach.title,
              pubDate: new Date(ledgerBreach.issuedAt).toUTCString(),
              link: ledgerBreach.sourceUrl,
              authority: ledgerBreach.authority,
              summary: ledgerBreach.summary,
            }
          : matchingAlert
          ? {
              is_active: true,
              title: matchingAlert.title,
              pubDate: matchingAlert.pubDate,
              link: matchingAlert.link,
              authority: matchingAlert.issuingAuthority,
              summary: matchingAlert.instruction || matchingAlert.description,
            }
          : {
              is_active: false,
              authority: isTransboundary
                ? 'Outside Indian NDMA SACHET CAP Jurisdiction'
                : sachetResult.status === 'Connected'
                ? 'NDMA SACHET CAP (No Active District Flood Bulletin at This Hour)'
                : 'NDMA SACHET Feed Unreachable',
            },
        forecast_source: 'Open-Meteo Hourly Catchment Runoff Screening (6h / 24h / 72h + 24h Forecast)',
        telemetry_classification: 'Gridded Atmospheric Precipitation Screening (~9–11 km) + Official CAP / CWC Advisories',
        is_official_government_alert: hasVerifiedOfficialWarning,
      },
    };
  });

  const combinedAlerts: FlashFloodAlertBannerItem[] = [
    ...activeLedgerNotices.map((b) => ({
      title: b.title,
      pubDate: new Date(b.issuedAt).toUTCString(),
      link: b.sourceUrl,
      district: b.district,
      districts: [b.district],
      severity: b.severity,
      description: b.summary,
      issuingAuthority: b.authority,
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
        link: a.link,
        district: a.district,
        districts: a.districts,
        severity: a.severity,
        description: [a.description, a.instruction ? `Directive: ${a.instruction}` : '']
          .filter(Boolean)
          .join(' — '),
        instruction: a.instruction,
        issuingAuthority: a.issuingAuthority,
      })),
  ];

  const anyTelemetry = enrichedCatchments.some((c) => c.telemetryStatus === 'MODEL_SCREENING');

  const payload: FlashFloodIntelligencePayload = {
    success: true,
    timestamp,
    telemetryStatus: anyTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
    monitored_zones: enrichedCatchments.length,
    official_alerts_count: combinedAlerts.length,
    official_alerts: combinedAlerts,
    sachet_feed_status: sachetResult.status,
    forecast_source: 'Open-Meteo Hourly Catchment Runoff Screening (6h / 24h / 72h + 24h Forecast)',
    data: enrichedCatchments,
  };

  if (anyTelemetry) {
    lastKnownGoodFlashFloodPayload = payload;
    cachedFlashFloodPayload = {
      expiresAtMs: nowMs + PAYLOAD_CACHE_TTL_MS,
      payload,
    };
  }

  return payload;
}
