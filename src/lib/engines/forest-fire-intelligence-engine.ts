import { forestFireRegistry, ForestFireRecord } from '@/data/hazard-forest-fires';
import { haversineKm } from '@/data/hazard-earthquakes';
import {
  fetchVerifiedJkLadakhSachetAlerts,
  findBestMatchingDistrictAlert,
  VerifiedSachetCapAlert,
} from '@/lib/sachet-cap-ingestion';
import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

export interface NasaFirmsHotspot {
  lat: number;
  lon: number;
  brightness_k: number;
  frp_mw: number;
  confidence: string;
  acq_date: string;
  acq_time: string;
}

export interface ForestFireEnrichedRecord extends ForestFireRecord {
  live_precipitation_7d?: number;
  live_snow_depth_m?: number;
  live_snowfall_7d_cm?: number;
  firms_hotspots_24h?: number;
  telemetryStatus?: 'MODEL_SCREENING' | 'UNAVAILABLE';
  provenance?: {
    official_warning: {
      is_active: boolean;
      title?: string;
      pubDate?: string;
      link?: string;
      authority: string;
    };
    fire_weather_model: string;
    firms_status: string;
    is_official_government_alert: boolean;
  };
}

export interface ForestFireIntelligencePayload {
  success: boolean;
  timestamp: string;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  isStaleCache?: boolean;
  vps_disk_usage_bytes: number;
  monitored_zones: number;
  official_alerts_count: number;
  official_alerts: VerifiedSachetCapAlert[];
  firms_hotspots_count: number;
  firms_feed_status: 'Connected (VIIRS 375m)' | 'Not Configured (CAP + NWP Active)' | 'Unreachable';
  sachet_feed_status: 'Connected' | 'Unreachable';
  summary: {
    totalZones: number;
    activeFiresCount: number;
    liveHighOrCriticalWeatherCount: number;
    baselineCriticalFuelZones: number;
    snowOrMoistSuppressedZones: number;
    vulnerableHectaresK: string;
    districtsCount: number;
  };
  data: ForestFireEnrichedRecord[];
}

const CACHE_TTL_MS = 120 * 1000;
let cachedFirePayload: ForestFireIntelligencePayload | null = null;
let cachedFireAt = 0;
let inFlightFirePromise: Promise<ForestFireIntelligencePayload> | null = null;

async function fetchLiveNasaFirms(): Promise<{
  hotspots: NasaFirmsHotspot[];
  status: ForestFireIntelligencePayload['firms_feed_status'];
}> {
  const mapKey = process.env.NASA_FIRMS_MAP_KEY;
  if (!mapKey || mapKey.trim().length < 8) {
    return { hotspots: [], status: 'Not Configured (CAP + NWP Active)' };
  }

  const bbox = '72.5,32.2,79.5,37.2';
  const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${encodeURIComponent(mapKey.trim())}/VIIRS_SNPP_NRT/${bbox}/1`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return { hotspots: [], status: 'Unreachable' };
    const csv = (await res.text()).trim();
    if (!csv || csv.includes('Invalid MAP_KEY')) {
      return { hotspots: [], status: 'Unreachable' };
    }
    const lines = csv.split(/\r?\n/);
    if (lines.length <= 1) {
      return { hotspots: [], status: 'Connected (VIIRS 375m)' };
    }
    const headers = lines[0].split(',').map((h) => h.trim());
    const hotspots: NasaFirmsHotspot[] = [];
    for (const row of lines.slice(1)) {
      const vals = row.split(',');
      if (vals.length < headers.length) continue;
      const obj = Object.fromEntries(headers.map((h, i) => [h, vals[i]?.trim() || '']));
      const lat = Number(obj.latitude);
      const lon = Number(obj.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
      // Exclude low-confidence false thermal glints
      if (String(obj.confidence).toLowerCase() === 'l') continue;
      hotspots.push({
        lat,
        lon,
        brightness_k: Number(obj.bright_ti4 || 0),
        frp_mw: Number(obj.frp || 0),
        confidence: obj.confidence || 'n',
        acq_date: obj.acq_date || '',
        acq_time: obj.acq_time || '',
      });
    }
    return { hotspots, status: 'Connected (VIIRS 375m)' };
  } catch {
    return { hotspots: [], status: 'Unreachable' };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchOpenMeteoFireWeather(records: ForestFireRecord[]) {
  try {
    const lats = records.map((r) => r.latitude.toFixed(4)).join(',');
    const lons = records.map((r) => r.longitude.toFixed(4)).join(',');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,snow_depth,precipitation&daily=temperature_2m_max,relative_humidity_2m_min,wind_speed_10m_max,precipitation_sum,snowfall_sum&hourly=soil_moisture_0_to_7cm&past_days=6&forecast_days=1&timezone=Asia%2FKolkata`;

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
    console.warn('[Forest Fire Engine] Open-Meteo batch fire weather warning:', err);
    return null;
  }
}

export async function buildForestFireIntelligencePayload(options?: {
  forceRefresh?: boolean;
}): Promise<ForestFireIntelligencePayload> {
  return resolveWithPersistentSwrCache<ForestFireIntelligencePayload>({
    key: 'forest-fires',
    freshTtlMs: CACHE_TTL_MS,
    maxStaleWindowMs: 20 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) => Boolean(p && p.success && p.telemetryStatus !== 'UNAVAILABLE'),
    compute: () => computeForestFireIntelligenceUncached(options),
  });
}

async function computeForestFireIntelligenceUncached(options?: {
  forceRefresh?: boolean;
}): Promise<ForestFireIntelligencePayload> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const nowMs = Date.now();

  if (!forceRefresh && cachedFirePayload && nowMs - cachedFireAt < CACHE_TTL_MS) {
    return cachedFirePayload;
  }

  if (!forceRefresh && inFlightFirePromise) {
    return inFlightFirePromise;
  }

  const job = (async (): Promise<ForestFireIntelligencePayload> => {
    const timestamp = new Date().toISOString();

    const [sachetResult, weatherResults, firmsResult] = await Promise.all([
      fetchVerifiedJkLadakhSachetAlerts({ domain: 'forest-fire' }),
      fetchOpenMeteoFireWeather(forestFireRegistry),
      fetchLiveNasaFirms(),
    ]);

    if (!weatherResults && cachedFirePayload) {
      return {
        ...cachedFirePayload,
        official_alerts_count: sachetResult.alerts.length,
        official_alerts: sachetResult.alerts,
        sachet_feed_status: sachetResult.status,
        isStaleCache: true,
      };
    }

    const enrichedRecords: ForestFireEnrichedRecord[] = forestFireRegistry.map((record, index) => {
      const matchingAlert =
        record.scope !== 'Transboundary / Extended'
          ? findBestMatchingDistrictAlert(sachetResult.alerts, record.district)
          : undefined;

      const nearbyHotspots = firmsResult.hotspots.filter(
        (h) => haversineKm(record.latitude, record.longitude, h.lat, h.lon) <= 18
      );

      const locData = weatherResults ? weatherResults[index] : null;
      const daily = locData?.daily;
      const current = locData?.current;
      const hourly = locData?.hourly;
      const hasTelemetry = Boolean(
        (current && typeof current.temperature_2m === 'number') ||
          (daily && Array.isArray(daily.temperature_2m_max) && daily.temperature_2m_max.length > 0)
      );

      const lastIdx = daily?.temperature_2m_max?.length ? daily.temperature_2m_max.length - 1 : 0;
      const rawTempCurrent =
        typeof current?.temperature_2m === 'number'
          ? current.temperature_2m
          : hasTelemetry
            ? daily?.temperature_2m_max?.[lastIdx]
            : null;
      const tempDisplay =
        typeof rawTempCurrent === 'number' && !Number.isNaN(rawTempCurrent)
          ? Number(rawTempCurrent.toFixed(1))
          : undefined;

      const tempMax =
        hasTelemetry && typeof daily?.temperature_2m_max?.[lastIdx] === 'number'
          ? Number(daily.temperature_2m_max[lastIdx].toFixed(1))
          : tempDisplay;

      const rawHumidity =
        typeof current?.relative_humidity_2m === 'number'
          ? current.relative_humidity_2m
          : hasTelemetry
            ? daily?.relative_humidity_2m_min?.[lastIdx]
            : null;
      const humidityDisplay =
        typeof rawHumidity === 'number' && !Number.isNaN(rawHumidity)
          ? Math.round(rawHumidity)
          : undefined;

      const humidityMin =
        hasTelemetry && typeof daily?.relative_humidity_2m_min?.[lastIdx] === 'number'
          ? Math.round(daily.relative_humidity_2m_min[lastIdx])
          : humidityDisplay;

      const rawWind =
        typeof current?.wind_speed_10m === 'number'
          ? current.wind_speed_10m
          : hasTelemetry
            ? daily?.wind_speed_10m_max?.[lastIdx]
            : null;
      const windDisplay =
        typeof rawWind === 'number' && !Number.isNaN(rawWind) ? Number(rawWind.toFixed(1)) : undefined;

      const windMax =
        hasTelemetry && typeof daily?.wind_speed_10m_max?.[lastIdx] === 'number'
          ? Number(daily.wind_speed_10m_max[lastIdx].toFixed(1))
          : windDisplay;

      const snowDepthM =
        typeof current?.snow_depth === 'number' && !Number.isNaN(current.snow_depth)
          ? Number(current.snow_depth.toFixed(2))
          : 0;

      const precip7d =
        hasTelemetry && Array.isArray(daily?.precipitation_sum)
          ? Number(daily.precipitation_sum.slice(-7).reduce((a: number, b: number) => a + (b || 0), 0).toFixed(1))
          : undefined;

      const snowfall7dCm =
        hasTelemetry && Array.isArray(daily?.snowfall_sum)
          ? Number(daily.snowfall_sum.slice(-7).reduce((a: number, b: number) => a + (b || 0), 0).toFixed(1))
          : 0;

      const soilMoistureArr: (number | null)[] = hourly?.soil_moisture_0_to_7cm ?? [];
      let latestSoil: number | undefined;
      for (let i = soilMoistureArr.length - 1; i >= 0; i--) {
        const v = soilMoistureArr[i];
        if (typeof v === 'number' && !Number.isNaN(v)) {
          latestSoil = Number(v.toFixed(3));
          break;
        }
      }

      let calculatedRisk: 'Critical' | 'High' | 'Moderate' | 'Low' = 'Low';
      let trigger = 'Moist / Cold Fuelbed — Minimal Fire Weather Potential';

      const isWinterSnowOrWet =
        snowDepthM >= 0.02 ||
        snowfall7dCm >= 2 ||
        (precip7d !== undefined && precip7d >= 20) ||
        (tempMax !== undefined && tempMax < 12);

      if (!hasTelemetry || tempMax === undefined || humidityMin === undefined || windMax === undefined) {
        calculatedRisk = 'Low';
        trigger = 'Telemetry Unavailable — Historical Fuel Baseline Only';
      } else if (isWinterSnowOrWet) {
        calculatedRisk = 'Low';
        if (snowDepthM >= 0.02 || snowfall7dCm >= 2) {
          trigger = `Snow-Covered Fuelbed (${snowDepthM > 0 ? `${snowDepthM}m depth` : `${snowfall7dCm}cm 7d snow`} · ${tempDisplay}°C)`;
        } else if (precip7d !== undefined && precip7d >= 20) {
          trigger = `Rain-Saturated Fuelbed (${precip7d} mm 7d Precip · ${tempDisplay}°C)`;
        } else {
          trigger = `Cold Winter Regime (${tempDisplay}°C · RH ${humidityDisplay}%)`;
        }
      } else {
        const isHighHeat = tempMax >= 30;
        const isModerateHeat = tempMax >= 24;
        const isVeryDryAir = humidityMin <= 25;
        const isDryAir = humidityMin <= 38;
        const isHighWind = windMax >= 25;
        const isDrySoil = (latestSoil !== undefined && latestSoil <= 0.18) || (precip7d !== undefined && precip7d < 2);

        if (
          (isHighHeat && isVeryDryAir && isHighWind && (precip7d ?? 0) < 5) ||
          (isVeryDryAir && isDrySoil && isHighWind && tempMax >= 26)
        ) {
          calculatedRisk = 'Critical';
          trigger = 'Hot, Dry & Windy Surface FWI Screening with Low 7-Day Rain';
        } else if (
          (isModerateHeat && isDryAir && (precip7d ?? 0) < 10) ||
          (isDrySoil && isHighWind && tempMax >= 20)
        ) {
          calculatedRisk = 'High';
          trigger = 'Low Relative Humidity & Dry Antecedent Week';
        } else if ((isDryAir && tempMax >= 20) || isModerateHeat) {
          calculatedRisk = 'Moderate';
          trigger = 'Seasonal Surface Drying Conditions';
        } else {
          calculatedRisk = 'Low';
          trigger = 'Cool / Moist Surface Meteorology';
        }
      }

      // Suppress stale static 'Active Fire' and 'Fire Season Watch' badges during winter snow/wet regimes
      let statusLabel: ForestFireRecord['current_status'] = 'No Current Risk';
      if (matchingAlert || (nearbyHotspots.length > 0 && snowDepthM < 0.05)) {
        statusLabel = 'Active Fire';
        if (calculatedRisk === 'Low') calculatedRisk = 'High';
      } else if (calculatedRisk === 'Critical' || calculatedRisk === 'High') {
        statusLabel = 'Fire Season Watch';
      } else if (calculatedRisk === 'Moderate') {
        statusLabel = 'Fire Season Watch';
      } else {
        statusLabel = 'No Current Risk';
      }

      // Strip pre-baked spring/summer mock values from spread record before returning
      const {
        live_temperature: _oldT,
        live_humidity: _oldH,
        live_wind_speed: _oldW,
        live_soil_moisture: _oldS,
        ...cleanStaticRecord
      } = record;

      return {
        ...cleanStaticRecord,
        live_temperature: tempDisplay,
        live_humidity: humidityDisplay,
        live_wind_speed: windDisplay,
        live_precipitation_7d: precip7d,
        live_soil_moisture: latestSoil,
        live_snow_depth_m: snowDepthM,
        live_snowfall_7d_cm: snowfall7dCm,
        firms_hotspots_24h: nearbyHotspots.length,
        live_risk_level: calculatedRisk,
        dominant_trigger: matchingAlert
          ? `Official Alert: ${matchingAlert.event}`
          : nearbyHotspots.length > 0
            ? `VIIRS Thermal Detection (${nearbyHotspots.length} hotspot)`
            : trigger,
        current_status: statusLabel,
        last_updated: hasTelemetry ? timestamp : undefined,
        telemetryStatus: hasTelemetry ? 'MODEL_SCREENING' : 'UNAVAILABLE',
        provenance: {
          official_warning: matchingAlert
            ? {
                is_active: true,
                title: matchingAlert.title,
                pubDate: matchingAlert.pubDate,
                link: matchingAlert.link,
                authority: matchingAlert.issuingAuthority || 'NDMA / Forest Survey of India (FSI) CAP Bulletin',
              }
            : {
                is_active: false,
                authority:
                  record.scope === 'Transboundary / Extended'
                    ? 'Outside Indian NDMA CAP Coverage'
                    : 'NDMA SACHET (0 Active Forest Fire Alerts)',
              },
          fire_weather_model: 'Open-Meteo Current & 7d FWI Meteorology + Snow Suppression Guard',
          firms_status: firmsResult.status,
          is_official_government_alert: Boolean(matchingAlert),
        },
      };
    });

    const activeFiresCount = enrichedRecords.filter((r) => r.current_status === 'Active Fire').length;
    const liveHighOrCriticalWeatherCount = enrichedRecords.filter(
      (r) => r.live_risk_level === 'Critical' || r.live_risk_level === 'High'
    ).length;
    const snowOrMoistSuppressedZones = enrichedRecords.filter(
      (r) => r.current_status === 'No Current Risk' && r.telemetryStatus === 'MODEL_SCREENING'
    ).length;

    const payload: ForestFireIntelligencePayload = {
      success: true,
      timestamp,
      telemetryStatus: weatherResults ? 'MODEL_SCREENING' : 'UNAVAILABLE',
      vps_disk_usage_bytes: 0,
      monitored_zones: enrichedRecords.length,
      official_alerts_count: sachetResult.alerts.length,
      official_alerts: sachetResult.alerts,
      firms_hotspots_count: firmsResult.hotspots.length,
      firms_feed_status: firmsResult.status,
      sachet_feed_status: sachetResult.status,
      summary: {
        totalZones: enrichedRecords.length,
        activeFiresCount,
        liveHighOrCriticalWeatherCount,
        baselineCriticalFuelZones: enrichedRecords.filter((f) => f.risk_level === 'Critical').length,
        snowOrMoistSuppressedZones,
        vulnerableHectaresK: `${(
          enrichedRecords.reduce((a, f) => a + f.area_vulnerable_hectares, 0) / 1000
        ).toFixed(0)}K`,
        districtsCount: new Set(enrichedRecords.map((f) => f.district)).size,
      },
      data: enrichedRecords,
    };

    if (weatherResults) {
      cachedFirePayload = payload;
      cachedFireAt = Date.now();
    }

    return payload;
  })();

  inFlightFirePromise = job.finally(() => {
    if (inFlightFirePromise === job) {
      inFlightFirePromise = null;
    }
  });

  return inFlightFirePromise;
}
