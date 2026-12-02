import { NextResponse } from 'next/server';
import { allowForcedUpstreamRefresh } from '@/lib/seo/admin-session';
import { KEW_OWNED_PHYSICAL_SENSORS_COUNT } from '@/data/monitoring-infrastructure-registry';
import {
  airQualityRegistry,
  groundStationsRegistry,
  AirQualityLiveRecord,
  GroundStationLiveRecord,
  SensorNodeReading,
  ValidationDelta,
  calculateIndianNAQI,
  calculateUsAqi,
  calculateEpaNowcast,
  formatHeadlineAqi,
  getCpcbDistrictStatus,
  getAqiCategory,
  getAqiVariant,
  getInitialAirQualitySnapshot,
} from '@/data/air-quality-registry';
import { runAtmosphericFusionEngine, FusionRunOptions, ADFCEOverviewPayload } from '@/lib/atmospheric-fusion';

export const dynamic = 'force-dynamic';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5-minute server cache aligned with ground sensor sync & Open-Meteo rate limits
const RATE_LIMIT_COOLDOWN_MS = 5 * 60 * 1000; // 5-minute cooldown after HTTP 429

let cachedPayload: Record<string, unknown> | null = null;
let cachedAt = 0;
let rateLimitedUntil = 0;
let inFlightJob: Promise<Record<string, unknown>> | null = null;

export interface AirHazardAlert {
  id: string;
  stationName: string;
  district: string;
  scope: string;
  type: 'Community Optical Sensor + CAMS Gases' | 'Gridded Atmospheric Model (ECMWF CAMS 0.25° ~25 km)' | 'Ground Sensor / CAAQMS' | 'Regional Model Grid';
  naqi: number;
  naqiCategory: string;
  aqi_us: number;
  pm25: number;
  dominantPollutant: string;
  severity: 'moderate' | 'high' | 'critical';
  headline: string;
  recommendation: string;
}

// District -> BreatheOSS / AirGradient regional zone_id mapping
const DISTRICT_TO_BREATHE_ZONE: Record<string, string> = {
  Srinagar: 'srinagar',
  Jammu: 'jammu_city',
  Anantnag: 'anantnag_city',
  Bandipora: 'bandipora_town',
  Baramulla: 'baramulla_town',
  Doda: 'doda_town',
  Ganderbal: 'ganderbal_town',
  Kargil: 'kargil_town',
  Kathua: 'kathua_town',
  Kishtwar: 'kishtwar_town',
  Kulgam: 'kulgam_town',
  Kupwara: 'kupwara_town',
  Leh: 'leh',
  Poonch: 'poonch_town',
  Pulwama: 'pulwama_town',
  Rajouri: 'rajouri_town',
  Ramban: 'ramban_town',
  Reasi: 'reasi_town',
  Samba: 'samba_town',
  Shopian: 'shopian_town',
  Udhampur: 'udhampur_city',
};

interface BreatheNodeRaw {
  pm2_5?: number | null;
  pm10?: number | null;
  aqi?: number | null;
  us_aqi?: number | null;
  status?: string;
}

interface BreatheZoneRaw {
  zone_id: string;
  zone_name: string;
  source?: string;
  timestamp_unix?: number;
  aqi?: number | null;
  us_aqi?: number | null;
  main_pollutant?: string;
  concentrations_us_units?: {
    pm2_5?: number | null;
    pm10?: number | null;
    no2?: number | null;
    so2?: number | null;
    co?: number | null; // ppm in BreatheOSS
  };
  averages_24h?: {
    pm2_5?: number | null;
    pm10?: number | null;
    aqi?: number | null;
    us_aqi?: number | null;
    humidity?: number | null;
    temperature?: number | null;
  };
  history?: Array<{
    ts: number;
    aqi?: number;
    us_aqi?: number;
    pm2_5?: number;
    pm10?: number;
    humidity?: number;
  }>;
  nodes?: Record<string, BreatheNodeRaw>;
}

function formatRelativeAge(timestampMs: number, nowMs: number): { label: string; isStale: boolean } {
  const diffMs = Math.max(0, nowMs - timestampMs);
  const diffMins = Math.floor(diffMs / 60000);
  const isStale = diffMs > 2 * 60 * 60 * 1000;
  if (diffMins <= 1) return { label: 'Live (Just now)', isStale };
  if (diffMins < 60) return { label: `Live (${diffMins}m ago)`, isStale };
  return { label: `${Math.floor(diffMins / 60)}h ${diffMins % 60}m ago`, isStale };
}

function parseGmtHourString(timeStr: string): Date {
  // With timezone=GMT, Open-Meteo returns ISO strings without 'Z' (e.g. "2026-11-23T04:00")
  if (!timeStr) return new Date(0);
  return new Date(timeStr.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(timeStr) ? timeStr : `${timeStr}Z`);
}

function naqiCategoryAndVariant(naqi: number): {
  category: string;
  variant: 'success' | 'warning' | 'danger' | 'critical';
} {
  if (naqi <= 50) return { category: 'Good', variant: 'success' };
  if (naqi <= 100) return { category: 'Satisfactory', variant: 'success' };
  if (naqi <= 200) return { category: 'Moderate', variant: 'warning' };
  if (naqi <= 300) return { category: 'Poor', variant: 'danger' };
  if (naqi <= 400) return { category: 'Very Poor', variant: 'critical' };
  return { category: 'Severe', variant: 'critical' };
}

/**
 * Optional Live CPCB CAAQMS Adapter via Official India Open Government Data API (data.gov.in)
 * Resource ID: 3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69 (Real-time Air Quality Index from various locations)
 * Only active when DATA_GOV_IN_API_KEY is configured; otherwise returns an empty map (strictly null regulatoryAqi).
 */
async function fetchOfficialCpcbStations(): Promise<Map<string, { aqi: number; station: string; updatedAt: string }>> {
  const map = new Map<string, { aqi: number; station: string; updatedAt: string }>();
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey) return map;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const url = `https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69?api-key=${encodeURIComponent(apiKey)}&format=json&limit=100&filters%5Bstate%5D=Jammu_and_Kashmir`;
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return map;
    const json = await res.json();
    if (!Array.isArray(json?.records)) return map;

    const byDistrict = new Map<string, { subIndices: number[]; station: string; updatedAt: string }>();
    for (const rec of json.records) {
      const city = String(rec?.city || '').trim();
      const avgVal = Number(rec?.pollutant_avg);
      if (!city || isNaN(avgVal) || avgVal <= 0) continue;
      const dist = city.toLowerCase().includes('srinagar')
        ? 'Srinagar'
        : city.toLowerCase().includes('jammu')
        ? 'Jammu'
        : city;
      const cur = byDistrict.get(dist) || {
        subIndices: [],
        station: String(rec?.station || 'CPCB CAAQMS'),
        updatedAt: String(rec?.last_update || ''),
      };
      cur.subIndices.push(Math.min(500, Math.round(avgVal)));
      byDistrict.set(dist, cur);
    }

    for (const [dist, info] of byDistrict.entries()) {
      if (info.subIndices.length >= 1) {
        map.set(dist, {
          aqi: Math.min(500, Math.max(...info.subIndices)),
          station: info.station,
          updatedAt: info.updatedAt,
        });
      }
    }
  } catch {
    // Non-fatal: regulatoryAqi remains null when CPCB API is unreachable
  } finally {
    clearTimeout(timeout);
  }
  return map;
}

async function fetchBreatheGroundZones(): Promise<Map<string, BreatheZoneRaw>> {
  const map = new Map<string, BreatheZoneRaw>();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch('https://api.breatheoss.app/aqi/zones', {
      signal: controller.signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return map;
    const json = await res.json();
    if (Array.isArray(json?.zones)) {
      for (const z of json.zones as BreatheZoneRaw[]) {
        if (z?.zone_id) {
          map.set(z.zone_id, z);
        }
      }
    }
  } catch {
    // Non-fatal: ground sensor layer degrades gracefully to Open-Meteo current feed
  } finally {
    clearTimeout(timeout);
  }
  return map;
}

async function fetchOpenMeteoGrid(): Promise<{ results: any[]; rateLimited: boolean }> {
  const lats = airQualityRegistry.map((s) => s.lat).join(',');
  const lngs = airQualityRegistry.map((s) => s.lng).join(',');

  // Use timezone=GMT + current=... so UTC server timestamps match 1:1 with zero IST/UTC offset skew
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lngs}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi&hourly=pm2_5,us_aqi&timezone=GMT&forecast_days=1&past_days=1`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (res.status === 429) {
      return { results: [], rateLimited: true };
    }
    if (!res.ok) {
      throw new Error(`Open-Meteo returned status ${res.status}`);
    }
    const raw = await res.json();
    return {
      results: Array.isArray(raw) ? raw : [raw],
      rateLimited: false,
    };
  } finally {
    clearTimeout(timeout);
  }
}

function extractActiveSensorNodes(zone?: BreatheZoneRaw): SensorNodeReading[] {
  if (!zone?.nodes) return [];
  const list: SensorNodeReading[] = [];
  for (const [name, node] of Object.entries(zone.nodes)) {
    if (node && node.status === 'active' && typeof node.pm2_5 === 'number' && !isNaN(node.pm2_5) && node.pm2_5 >= 0) {
      const pm25 = Number(node.pm2_5.toFixed(1));
      const rawPm10 = typeof node.pm10 === 'number' && !isNaN(node.pm10) && node.pm10 >= 0 ? Number(node.pm10.toFixed(1)) : null;
      const pm25GtPm10 = rawPm10 != null && rawPm10 < pm25;
      // Never invent synthetic PM10 (e.g. pm25 * 1.3) and invalidate unphysical PM10 < PM2.5
      const pm10: number | null = pm25GtPm10 ? null : rawPm10;
      const qcFlag: SensorNodeReading['qcFlag'] =
        pm25 > 500
          ? 'OPTICAL_SATURATION'
          : pm25GtPm10
          ? 'PM25_GT_PM10_INVALID'
          : 'OK';

      const usCalc = calculateUsAqi(pm25, pm10);
      const naqiCalc = calculateIndianNAQI({ pm25, pm10 });
      list.push({
        name,
        pm25,
        pm10,
        naqi: naqiCalc.aqi,
        aqi_us: usCalc.aqi,
        status: 'active',
        qcFlag,
        isNaqiCapped: naqiCalc.isCappedAt500,
        isUsExtrapolated: usCalc.isExtrapolated,
      });
    }
  }
  return list;
}

export async function GET(request: Request) {
  const now = new Date();
  const nowMs = now.getTime();
  const { searchParams } = new URL(request.url);
  const rawForceRefresh = searchParams.get('refresh') === '1';
  const forceRefresh = rawForceRefresh && allowForcedUpstreamRefresh(request, 'air-pollution', 60_000);

  // Check for test / outage simulation parameters
  const simulation = searchParams.get('simulation') || searchParams.get('scenario');
  if (simulation) {
    const simOptions: FusionRunOptions = {};
    if (simulation === 'sensor_outage') simOptions.forceSensorOutage = true;
    else if (simulation === 'srinagar_outage') simOptions.forceDistrictOutage = 'Srinagar';
    else if (simulation === 'cams_outage') simOptions.forceCamsOutage = true;
    else if (simulation === 'geos_outage') simOptions.forceGeosCfOutage = true;
    else if (simulation === 'model_disagree') simOptions.forceModelDisagreement = true;
    else if (simulation === 'total_failure') simOptions.forceTotalSourceFailure = true;

    const adfceSim = await runAtmosphericFusionEngine(simOptions);
    const isTotalFail = Boolean(simOptions.forceTotalSourceFailure);
    const simRegionalUnits: AirQualityLiveRecord[] = adfceSim.records.map((r) => {
      const isDeficient = r.failoverState === 'DATA_UNAVAILABLE' || isTotalFail || r.pollutants.pm25 == null;
      return {
        id: r.id,
        name: r.name,
        district: r.district,
        scope: r.scope,
        country_or_region: r.country_or_region,
        lat: r.lat,
        lng: r.lng,
        verification_status:
          r.failoverState === 'GROUND_OBSERVATION_ACTIVE'
            ? ('Community Optical Sensor (AirGradient) + CAMS Model Gases' as const)
            : isDeficient
            ? ('Data Deficient' as const)
            : ('Satellite-Modelled (CAMS)' as const),
        data_source: isDeficient ? 'Data Unavailable — Feeds Offline' : r.sources.activeSourcesList.join(' + '),
        model_resolution: '0.25° (~25 km)',
        pm25: isDeficient ? null : r.pollutants.pm25,
        pm10: isDeficient ? null : r.pollutants.pm10,
        no2: isDeficient ? null : r.pollutants.no2,
        so2: isDeficient ? null : r.pollutants.so2,
        co: isDeficient ? null : r.pollutants.co,
        o3: isDeficient ? null : r.pollutants.o3,
        naqi: isDeficient ? null : r.naqi,
        naqiCategory: isDeficient ? 'Data Deficient' : r.naqiCategory,
        naqiVariant: isDeficient ? ('secondary' as const) : r.naqiVariant,
        aqi_us: isDeficient ? null : r.aqi_us,
        aqi_usCategory: isDeficient ? 'Data Deficient' : r.aqi_usCategory,
        aqi_usVariant: isDeficient ? ('secondary' as const) : r.aqi_usVariant,
        displayAqi: isDeficient ? null : r.aqi_us,
        displayCategory: isDeficient ? 'Data Deficient' : r.aqi_usCategory,
        displayVariant: isDeficient ? ('secondary' as const) : r.aqi_usVariant,
        dominantPollutant: isDeficient ? null : r.dominantPollutant,
        trend: isDeficient ? null : ('Stable' as const),
        lastUpdated: isDeficient ? 'Data Unavailable — Feed Offline' : r.observationStatus === 'MEASURED' ? 'Live (Ground Sensor)' : `ADFCE ${r.confidenceLevel}`,
        apiTimestamp: r.apiRetrievalTimestamp,
        isStale: r.isStale || isDeficient,
        modelRunTime: isDeficient ? 'Data Unavailable' : `ADFCE Operational Hierarchy (${r.confidenceLevel})`,
        activeSensorCount: isDeficient ? 0 : r.sources.groundSensorCount,
        sensorNodes: [],
        groundParticulateAqi: isDeficient ? null : r.sources.groundSensorCount > 0 ? r.aqi_us : null,
        modelMultiPollutantAqi: isDeficient ? null : r.aqi_us,
        hybridScreeningAqi: isDeficient ? null : r.aqi_us,
        regulatoryAqi: null,
        nowcastPm25: null,
        humidity: null,
        humidityWarning: false,
        humidityAdvisory: null,
        methodologyLabel: isDeficient ? 'Data Deficient' : 'ADFCE Operational Simulation',
        isDataDeficient: isDeficient,
        isExtrapolated: false,
      };
    });

    const groundStations = groundStationsRegistry.map((g) => {
      // Isolating sensor outage: ONLY Srinagar is offline when forceSensorOutage or forceDistrictOutage='Srinagar'
      const isOffline = isTotalFail || (Boolean(simOptions.forceSensorOutage) && g.district === 'Srinagar') || (simOptions.forceDistrictOutage === 'Srinagar' && g.district === 'Srinagar');
      return {
        ...g,
        station_type: (isOffline ? 'Data Deficient' : 'Community Optical Sensor (AirGradient) + CAMS Model Gases') as any,
        is_ground_truth: false,
        pm25: isOffline ? null : 25,
        pm10: isOffline ? null : 40,
        no2: isOffline ? null : 15,
        so2: isOffline ? null : 5,
        co: isOffline ? null : 350,
        o3: isOffline ? null : 35,
        naqi: isOffline ? null : 75,
        naqiCategory: isOffline ? 'Data Deficient' : 'Satisfactory',
        naqiVariant: (isOffline ? 'secondary' : 'success') as any,
        aqi_us: isOffline ? null : 78,
        aqi_usCategory: isOffline ? 'Data Deficient' : 'Moderate',
        aqi_usVariant: (isOffline ? 'secondary' : 'warning') as any,
        displayAqi: isOffline ? null : 78,
        displayCategory: isOffline ? 'Data Deficient' : 'Moderate',
        displayVariant: (isOffline ? 'secondary' : 'warning') as any,
        dominantPollutant: isOffline ? null : 'PM2.5',
        trend: isOffline ? null : ('Stable' as const),
        observationTimestamp: new Date().toISOString(),
        lastUpdated: isOffline ? 'Data Unavailable — Station Telemetry Offline' : 'Simulation State',
        apiTimestamp: new Date().toISOString(),
        isStale: isOffline,
        status: (isOffline ? 'OFFLINE' : 'ONLINE') as 'OFFLINE' | 'ONLINE',
        activeSensorCount: isOffline ? 0 : 1,
        sensorNodes: [],
        groundParticulateAqi: isOffline ? null : 78,
        modelMultiPollutantAqi: isOffline ? null : 78,
        hybridScreeningAqi: isOffline ? null : 78,
        regulatoryAqi: null,
        nowcastPm25: null,
        humidity: null,
        humidityWarning: false,
        humidityAdvisory: null,
        methodologyLabel: isOffline ? 'Data Deficient' : 'ADFCE Simulation',
        isDataDeficient: isOffline,
        isExtrapolated: false,
      };
    });

    const validUnitsUs = simRegionalUnits.filter((u): u is typeof u & { aqi_us: number } => typeof u.aqi_us === 'number' && !isNaN(u.aqi_us));
    const avgSimUsAqi = validUnitsUs.length > 0
      ? Math.round(validUnitsUs.reduce((acc, curr) => acc + curr.aqi_us, 0) / validUnitsUs.length)
      : null;

    const validUnitsNaqi = simRegionalUnits.filter((u): u is typeof u & { naqi: number } => typeof u.naqi === 'number' && !isNaN(u.naqi));
    const avgSimNaqi = validUnitsNaqi.length > 0
      ? Math.round(validUnitsNaqi.reduce((acc, curr) => acc + curr.naqi, 0) / validUnitsNaqi.length)
      : null;

    const unhealthyCount = validUnitsUs.filter((u) => u.aqi_us > 100).length;

    return NextResponse.json({
      success: true,
      simulation: true,
      activeScenario: adfceSim.activeScenario,
      kewOwnedPhysicalSensors: KEW_OWNED_PHYSICAL_SENSORS_COUNT,
      directCpcbCaaqmsApisCount: 0,
      groundStations,
      regionalUnits: simRegionalUnits,
      validationDeltas: [],
      alerts: [],
      adfce: adfceSim,
      meta: {
        kewOwnedPhysicalSensors: KEW_OWNED_PHYSICAL_SENSORS_COUNT,
        directCpcbCaaqmsApisCount: 0,
        totalGroundStations: 5,
        groundSensorDistricts: isTotalFail ? 0 : groundStations.filter((g) => g.status === 'ONLINE').length,
        totalRegionalUnits: simRegionalUnits.length,
        avgNaqi: avgSimNaqi,
        avgUsAqi: avgSimUsAqi,
        unhealthyCount,
        provider: 'Community Optical Sensors (AirGradient / BreatheOSS, Non-Regulatory) + ECMWF CAMS 0.25° (~25 km) Gridded Model (via Open-Meteo)',
        modelResolution: '0.25° (~25 km) ECMWF CAMS Atmospheric Model + Street-Level Optical PM2.5',
        aqiMethodologyDisclosure: 'ADFCE Operational Hierarchy Validation Testbed',
        updatedAt: adfceSim.timestamp,
      },
    });
  }

  if (!forceRefresh && cachedPayload && nowMs - cachedAt < CACHE_TTL_MS) {
    return NextResponse.json(cachedPayload);
  }

  if (nowMs < rateLimitedUntil && !forceRefresh) {
    if (cachedPayload) {
      return NextResponse.json({ ...cachedPayload, rateLimitedCached: true });
    }
  }

  try {
    if (!inFlightJob) {
      inFlightJob = (async () => {
        const [openMeteoOutcome, breatheMap, cpcbMap] = await Promise.all([
          fetchOpenMeteoGrid().catch(() => ({ results: [] as any[], rateLimited: false })),
          fetchBreatheGroundZones(),
          fetchOfficialCpcbStations(),
        ]);

        if (openMeteoOutcome.rateLimited) {
          rateLimitedUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
          if (cachedPayload && breatheMap.size === 0) {
            return { ...cachedPayload, rateLimitedCached: true };
          }
        }

        const omResults = openMeteoOutcome.results;
        if (omResults.length === 0 && breatheMap.size === 0) {
          throw new Error('Both Open-Meteo and Ground Sensor feeds unavailable');
        }

        const currentNow = new Date();
        const currentNowMs = currentNow.getTime();

        // Keep pure CAMS/Open-Meteo model readings per district for empirical ground-vs-model validation
        const modelOnlyByDistrict = new Map<string, { pm25: number; pm10: number | null; naqi: number | null; aqi_us: number | null }>();

        // ── 1. Process 44 Regional Units (Physical Ground Sensors where active, Open-Meteo Current GMT elsewhere)
        const regionalUnits: AirQualityLiveRecord[] = airQualityRegistry.map((unit, i) => {
          const omData = omResults[i];
          const cur = omData?.current;
          const hourly = omData?.hourly;
          const times: string[] = hourly?.time || [];

          // Determine latest UTC index & previous UTC index in hourly series
          let latestIdx = -1;
          let prevIdx = -1;
          for (let j = times.length - 1; j >= 0; j--) {
            const t = parseGmtHourString(times[j]);
            if (t.getTime() <= currentNowMs && (hourly?.pm2_5?.[j] != null || hourly?.us_aqi?.[j] != null)) {
              if (latestIdx === -1) {
                latestIdx = j;
              } else if (prevIdx === -1) {
                prevIdx = j;
                break;
              }
            }
          }

          const rawOmPm25 = cur?.pm2_5 ?? (latestIdx !== -1 ? hourly?.pm2_5?.[latestIdx] : null);
          const omPm25: number | null = typeof rawOmPm25 === 'number' && !isNaN(rawOmPm25) ? Number(rawOmPm25.toFixed(1)) : null;
          const rawOmPm10 = cur?.pm10;
          const omPm10: number | null =
            typeof rawOmPm10 === 'number' && !isNaN(rawOmPm10) && (omPm25 == null || rawOmPm10 >= omPm25)
              ? Number(rawOmPm10.toFixed(1))
              : null;
          const omNo2: number | null = typeof cur?.nitrogen_dioxide === 'number' && !isNaN(cur.nitrogen_dioxide) ? Number(cur.nitrogen_dioxide.toFixed(1)) : null;
          const omSo2: number | null = typeof cur?.sulphur_dioxide === 'number' && !isNaN(cur.sulphur_dioxide) ? Number(cur.sulphur_dioxide.toFixed(1)) : null;
          const omCo: number | null = typeof cur?.carbon_monoxide === 'number' && !isNaN(cur.carbon_monoxide) ? Number(cur.carbon_monoxide.toFixed(0)) : null;
          const omO3: number | null = typeof cur?.ozone === 'number' && !isNaN(cur.ozone) ? Number(cur.ozone.toFixed(1)) : null;

          const omNaqiCalc = calculateIndianNAQI({
            pm25: omPm25,
            pm10: omPm10,
            no2: omNo2,
            so2: omSo2,
            co: omCo,
            o3: omO3,
          });
          const omUsCalc = calculateUsAqi(omPm25, omPm10);

          if (omPm25 != null) {
            modelOnlyByDistrict.set(unit.district, {
              pm25: omPm25,
              pm10: omPm10,
              naqi: omNaqiCalc.aqi,
              aqi_us: omUsCalc.aqi,
            });
          }

          const cpcbLive = cpcbMap.get(unit.district);
          const regulatoryAqi = cpcbLive ? cpcbLive.aqi : null;
          const cpcbStationStatus = cpcbLive
            ? `CPCB Live (${cpcbLive.station}): NAQI ${cpcbLive.aqi}`
            : getCpcbDistrictStatus(unit.district, unit.country_or_region);

          // Check if district has active physical ground sensors (AirGradient via BreatheOSS)
          const breatheZoneId = DISTRICT_TO_BREATHE_ZONE[unit.district];
          const breatheZone = breatheZoneId ? breatheMap.get(breatheZoneId) : undefined;
          const hasPhysicalSensor =
            Boolean(breatheZone?.source?.toLowerCase().includes('airgradient')) &&
            typeof breatheZone?.concentrations_us_units?.pm2_5 === 'number' &&
            !isNaN(breatheZone.concentrations_us_units.pm2_5);

          if (hasPhysicalSensor && breatheZone) {
            const sensorNodes = extractActiveSensorNodes(breatheZone);
            const pm25 = Number(breatheZone.concentrations_us_units!.pm2_5!.toFixed(1));
            const rawGroundPm10 = breatheZone.concentrations_us_units?.pm10;
            const hasGroundPm10 = typeof rawGroundPm10 === 'number' && !isNaN(rawGroundPm10) && rawGroundPm10 >= 0;
            const pm25GtPm10 = hasGroundPm10 && rawGroundPm10! < pm25;
            const isSaturated = pm25 > 500;

            // Physical QC: never display PM10 < PM2.5 and never fabricate synthetic PM10 multipliers
            const pm10: number | null = hasGroundPm10
              ? pm25GtPm10
                ? null
                : Number(rawGroundPm10!.toFixed(1))
              : omPm10 != null && omPm10 >= pm25
              ? omPm10
              : null;

            const sensorSaturationWarning = isSaturated || pm25GtPm10;
            const sensorQcAdvisory =
              isSaturated && pm25GtPm10
                ? `Optical sensor saturation (>500 µg/m³) & unphysical PM2.5 > PM10 (${pm25} > ${Number(rawGroundPm10!.toFixed(1))} µg/m³). Raw PM10 invalidated; unheated laser nephelometers over-read dense winter woodsmoke/mist relative to CPCB heated 24h BAM.`
                : isSaturated
                ? `Optical sensor above linear calibration limit (>500 µg/m³). Unheated laser nephelometers experience strong positive bias in dense winter biomass smoke.`
                : pm25GtPm10
                ? `Physical QC flag: raw optical PM2.5 (${pm25} µg/m³) exceeded PM10 (${Number(rawGroundPm10!.toFixed(1))} µg/m³); raw PM10 invalidated.`
                : null;

            const no2 = typeof breatheZone.concentrations_us_units?.no2 === 'number'
              ? Number(breatheZone.concentrations_us_units.no2.toFixed(1))
              : omNo2;
            const so2 = typeof breatheZone.concentrations_us_units?.so2 === 'number'
              ? Number(breatheZone.concentrations_us_units.so2.toFixed(1))
              : omSo2;
            // BreatheOSS CO is reported in ppm; convert to µg/m³ (1 ppm CO ≈ 1145 µg/m³ at STP) or fallback to Open-Meteo
            const coRaw = breatheZone.concentrations_us_units?.co;
            const co = typeof coRaw === 'number' && !isNaN(coRaw) ? Math.round(coRaw < 25 ? coRaw * 1145 : coRaw) : omCo;
            const o3 = omO3;

            // Extract hourly PM2.5 history for EPA NowCast calculation preserving hour lag positions
            const hist = breatheZone.history || [];
            const hourlyPm25Reverse: (number | null)[] = [];
            for (let lag = 0; lag < 12; lag++) {
              const itemIndex = hist.length - 1 - lag;
              if (itemIndex >= 0 && typeof hist[itemIndex]?.pm2_5 === 'number' && !isNaN(hist[itemIndex].pm2_5!)) {
                hourlyPm25Reverse.push(hist[itemIndex].pm2_5!);
              } else {
                hourlyPm25Reverse.push(null);
              }
            }
            const nowcastResult = calculateEpaNowcast(hourlyPm25Reverse);
            const effectivePm25 = nowcastResult.valid && nowcastResult.nowcastConc != null ? nowcastResult.nowcastConc : pm25;

            // Compute 24-Hour Rolling Average PM2.5 & 24-Hour Screening NAQI (apples-to-apples window with CPCB 24h NAAQS)
            const sensorTsSec = breatheZone.timestamp_unix ?? Math.floor(currentNowMs / 1000);
            let pm25_24h: number | null = null;
            if (typeof breatheZone.averages_24h?.pm2_5 === 'number' && !isNaN(breatheZone.averages_24h.pm2_5) && breatheZone.averages_24h.pm2_5 >= 0) {
              pm25_24h = Number(breatheZone.averages_24h.pm2_5.toFixed(1));
            } else if (hist.length >= 6) {
              const valid24h = hist.filter(
                (h) => typeof h?.pm2_5 === 'number' && !isNaN(h.pm2_5) && h.pm2_5 >= 0 && (!h.ts || h.ts >= sensorTsSec - 86400)
              );
              if (valid24h.length >= 6) {
                const mean24 = valid24h.reduce((s, h) => s + (h.pm2_5 as number), 0) / valid24h.length;
                pm25_24h = Number(mean24.toFixed(1));
              }
            }

            const rawPm10_24h = breatheZone.averages_24h?.pm10;
            const pm10_24h: number | null =
              typeof rawPm10_24h === 'number' && !isNaN(rawPm10_24h) && (pm25_24h == null || rawPm10_24h >= pm25_24h)
                ? Number(rawPm10_24h.toFixed(1))
                : null;

            const naqi24Calc = pm25_24h != null
              ? calculateIndianNAQI({ pm25: pm25_24h, pm10: pm10_24h, no2, so2, co, o3 })
              : null;
            const us24Calc = pm25_24h != null ? calculateUsAqi(pm25_24h, pm10_24h) : null;

            // Humidity check & hygroscopic particle growth advisory
            const humidityVal =
              typeof breatheZone.averages_24h?.humidity === 'number'
                ? Number(breatheZone.averages_24h.humidity.toFixed(1))
                : hist.length > 0 && typeof hist[hist.length - 1]?.humidity === 'number'
                ? Number(hist[hist.length - 1].humidity!.toFixed(1))
                : null;
            const humidityWarning = humidityVal != null && humidityVal >= 75;
            const humidityAdvisory = humidityWarning
              ? `Elevated ambient humidity (${humidityVal}%). Optical nephelometers may experience particulate mass amplification due to hygroscopic aerosol growth.`
              : null;

            // Compute unified multi-pollutant Indian NAQI combining ground PM and CAMS gases (strictly capped at 500 per CPCB)
            const calcNaqi = calculateIndianNAQI({ pm25: effectivePm25, pm10, no2, so2, co, o3 });
            const naqi = calcNaqi.aqi;
            const naqiMeta = naqi != null ? naqiCategoryAndVariant(naqi) : { category: 'Data Deficient', variant: 'secondary' as const };

            // Compute unified US AQI using revised EPA 2024 breakpoints
            const calcUs = calculateUsAqi(effectivePm25, pm10);
            const aqiUs = calcUs.aqi;

            // Separate Index Metrics per Remediation Directive
            const groundParticulateAqi = calcUs.aqi;
            const modelAqiUs = modelOnlyByDistrict.get(unit.district)?.aqi_us ?? omUsCalc.aqi;
            const hybridScreeningAqi = calcUs.aqi;

            // Compute trend from BreatheOSS sensor history
            let trend: 'Stable' | 'Rising' | 'Falling' = 'Stable';
            if (hist.length >= 2) {
              const latestH = hist[hist.length - 1];
              const prevH = hist[hist.length - 2];
              const diff = (latestH?.pm2_5 ?? pm25) - (prevH?.pm2_5 ?? pm25);
              if (diff > 3) trend = 'Rising';
              else if (diff < -3) trend = 'Falling';
            }

            const sensorTsMs = breatheZone.timestamp_unix ? breatheZone.timestamp_unix * 1000 : currentNowMs;
            const age = formatRelativeAge(sensorTsMs, currentNowMs);

            return {
              ...unit,
              verification_status: 'Community Optical Sensor (AirGradient) + CAMS Model Gases',
              data_source:
                sensorNodes.length > 0
                  ? `Community Optical Sensor (AirGradient: ${sensorNodes.length} Node${sensorNodes.length > 1 ? 's' : ''}) + CAMS Model Gases`
                  : 'Community Optical Sensor (AirGradient) + CAMS Model Gases',
              pm25,
              pm10,
              no2,
              so2,
              co,
              o3,
              naqi,
              naqiCategory: naqiMeta.category,
              naqiVariant: naqiMeta.variant,
              aqi_us: aqiUs,
              aqi_usCategory: getAqiCategory(aqiUs),
              aqi_usVariant: getAqiVariant(aqiUs),
              displayAqi: naqi ?? aqiUs,
              displayCategory: naqi != null ? naqiMeta.category : getAqiCategory(aqiUs),
              displayVariant: naqi != null ? naqiMeta.variant : getAqiVariant(aqiUs),
              dominantPollutant: calcNaqi.dominantPollutant,
              trend,
              lastUpdated: age.label,
              apiTimestamp: new Date(sensorTsMs).toISOString(),
              isStale: age.isStale,
              modelRunTime: 'Community Optical PM2.5 (Non-Regulatory) + 0.25° (~25 km) CAMS Gases',
              activeSensorCount: sensorNodes.length || 1,
              sensorNodes,
              // Scientific Safeguards & Separation of Index Outputs
              groundParticulateAqi,
              modelMultiPollutantAqi: modelAqiUs,
              hybridScreeningAqi,
              regulatoryAqi,
              nowcastPm25: nowcastResult.valid ? nowcastResult.nowcastConc : null,
              pm25_24h,
              naqi_24h: naqi24Calc?.aqi ?? null,
              aqi_us_24h: us24Calc?.aqi ?? null,
              humidity: humidityVal,
              humidityWarning,
              humidityAdvisory,
              sensorSaturationWarning,
              sensorQcAdvisory,
              cpcbStationStatus,
              methodologyLabel: nowcastResult.valid
                ? 'EPA NowCast + CPCB 0–500 Cap (Screening)'
                : 'Instantaneous Optical + CPCB 0–500 Cap (Screening)',
              isDataDeficient: false,
              isExtrapolated: calcUs.isExtrapolated,
              isNaqiCapped: calcNaqi.isCappedAt500,
            };
          }

          // If Open-Meteo is also unavailable for this grid cell, return strictly null Data Deficient record
          if (omPm25 == null && omUsCalc.aqi == null && omNaqiCalc.aqi == null) {
            return {
              ...unit,
              verification_status: 'Data Deficient',
              model_resolution: '0.25° (~25 km)',
              pm25: null,
              pm10: null,
              no2: null,
              so2: null,
              co: null,
              o3: null,
              naqi: null,
              naqiCategory: 'Data Deficient',
              naqiVariant: 'secondary',
              aqi_us: null,
              aqi_usCategory: 'Data Deficient',
              aqi_usVariant: 'secondary',
              displayAqi: null,
              displayCategory: 'Data Deficient',
              displayVariant: 'secondary',
              dominantPollutant: null,
              trend: null,
              lastUpdated: 'Data Unavailable — Feed Offline',
              apiTimestamp: currentNow.toISOString(),
              isStale: true,
              modelRunTime: 'Telemetry Feeds Offline',
              groundParticulateAqi: null,
              modelMultiPollutantAqi: null,
              hybridScreeningAqi: null,
              regulatoryAqi,
              nowcastPm25: null,
              pm25_24h: null,
              naqi_24h: null,
              aqi_us_24h: null,
              humidity: null,
              humidityWarning: false,
              humidityAdvisory: null,
              sensorSaturationWarning: false,
              sensorQcAdvisory: null,
              cpcbStationStatus,
              methodologyLabel: 'Data Deficient',
              isDataDeficient: true,
              isExtrapolated: false,
              isNaqiCapped: false,
            };
          }

          // Pure Open-Meteo / Copernicus CAMS current telemetry (UTC-accurate)
          let trend: 'Stable' | 'Rising' | 'Falling' = 'Stable';
          if (latestIdx !== -1 && prevIdx !== -1 && omPm25 != null) {
            const prevPm25 = hourly?.pm2_5?.[prevIdx] ?? omPm25;
            const diff = omPm25 - prevPm25;
            if (diff > 3) trend = 'Rising';
            else if (diff < -3) trend = 'Falling';
          }

          const omTimeDate = cur?.time
            ? parseGmtHourString(cur.time)
            : latestIdx !== -1
              ? parseGmtHourString(times[latestIdx])
              : currentNow;
          const age = formatRelativeAge(omTimeDate.getTime(), currentNowMs);

          return {
            ...unit,
            verification_status: 'Gridded Atmospheric Model (ECMWF CAMS 0.25° ~25 km)' as any,
            model_resolution: '0.25° (~25 km)',
            pm25: omPm25,
            pm10: omPm10,
            no2: omNo2,
            so2: omSo2,
            co: omCo,
            o3: omO3,
            naqi: omNaqiCalc.aqi,
            naqiCategory: omNaqiCalc.category,
            naqiVariant: omNaqiCalc.variant,
            aqi_us: omUsCalc.aqi,
            aqi_usCategory: omUsCalc.category,
            aqi_usVariant: omUsCalc.variant,
            displayAqi: omNaqiCalc.aqi ?? omUsCalc.aqi,
            displayCategory: omNaqiCalc.aqi != null ? omNaqiCalc.category : omUsCalc.category,
            displayVariant: omNaqiCalc.aqi != null ? omNaqiCalc.variant : omUsCalc.variant,
            dominantPollutant: omNaqiCalc.dominantPollutant,
            trend,
            lastUpdated: `Model Cycle (${age.label.replace(/^Live\s*\((.*)\)$/, '$1')})`,
            apiTimestamp: omTimeDate.toISOString(),
            isStale: age.isStale,
            modelRunTime: 'ECMWF CAMS 0.25° (~25 km) Gridded Model Cycle (No Local Ground Sensor)',
            // Scientific Safeguards & Separation of Index Outputs
            groundParticulateAqi: null, // Strictly null: no physical sensor exists in this grid
            modelMultiPollutantAqi: omUsCalc.aqi,
            hybridScreeningAqi: omUsCalc.aqi,
            regulatoryAqi,
            nowcastPm25: null,
            pm25_24h: null,
            naqi_24h: null,
            aqi_us_24h: null,
            humidity: null,
            humidityWarning: false,
            humidityAdvisory: null,
            sensorSaturationWarning: false,
            sensorQcAdvisory: null,
            cpcbStationStatus,
            methodologyLabel: 'ECMWF CAMS 0.25° (~25 km) Background Grid (Excludes Local Smoke)',
            isDataDeficient: false,
            isExtrapolated: omUsCalc.isExtrapolated,
            isNaqiCapped: omNaqiCalc.isCappedAt500,
          };
        });

        // ── 2. Process Reference Nodes: Distinguish Community Optical Nodes vs Pure 0.25° (~25 km) CAMS Model Cells (Muzaffarabad & Gilgit = Model Only)
        const groundStations: GroundStationLiveRecord[] = groundStationsRegistry.map((station) => {
          const matchingUnit = regionalUnits.find((u) => u.district === station.district) || regionalUnits[0];
          const hasCommunityOptical =
            matchingUnit.verification_status === 'Community Optical Sensor (AirGradient) + CAMS Model Gases' &&
            station.district !== 'Muzaffarabad' &&
            station.district !== 'Gilgit';

          return {
            ...station,
            station_type: hasCommunityOptical
              ? 'Community Optical Sensor (AirGradient) + CAMS Model Gases'
              : 'Gridded Atmospheric Model (ECMWF CAMS 0.25° ~25 km)',
            is_ground_truth: false,
            pm25: matchingUnit.pm25,
            pm10: matchingUnit.pm10,
            no2: matchingUnit.no2,
            so2: matchingUnit.so2,
            co: matchingUnit.co,
            o3: matchingUnit.o3,
            naqi: matchingUnit.naqi,
            naqiCategory: matchingUnit.naqiCategory,
            naqiVariant: matchingUnit.naqiVariant,
            aqi_us: matchingUnit.aqi_us,
            aqi_usCategory: matchingUnit.aqi_usCategory,
            aqi_usVariant: matchingUnit.aqi_usVariant,
            displayAqi: matchingUnit.naqi ?? matchingUnit.aqi_us,
            displayCategory: matchingUnit.naqi != null ? matchingUnit.naqiCategory : matchingUnit.aqi_usCategory,
            displayVariant: matchingUnit.naqi != null ? matchingUnit.naqiVariant : matchingUnit.aqi_usVariant,
            dominantPollutant: matchingUnit.dominantPollutant,
            trend: matchingUnit.trend,
            observationTimestamp: matchingUnit.apiTimestamp,
            lastUpdated: matchingUnit.lastUpdated,
            apiTimestamp: matchingUnit.apiTimestamp,
            isStale: matchingUnit.isStale,
            status: matchingUnit.isDataDeficient ? 'OFFLINE' : matchingUnit.isStale ? 'MAINTENANCE' : 'ONLINE',
            activeSensorCount: hasCommunityOptical ? matchingUnit.activeSensorCount : 0,
            sensorNodes: hasCommunityOptical ? matchingUnit.sensorNodes : [],
            groundParticulateAqi: matchingUnit.groundParticulateAqi,
            modelMultiPollutantAqi: matchingUnit.modelMultiPollutantAqi,
            hybridScreeningAqi: matchingUnit.hybridScreeningAqi,
            regulatoryAqi: matchingUnit.regulatoryAqi,
            nowcastPm25: matchingUnit.nowcastPm25,
            pm25_24h: matchingUnit.pm25_24h,
            naqi_24h: matchingUnit.naqi_24h,
            aqi_us_24h: matchingUnit.aqi_us_24h,
            humidity: matchingUnit.humidity,
            humidityWarning: matchingUnit.humidityWarning,
            humidityAdvisory: matchingUnit.humidityAdvisory,
            sensorSaturationWarning: matchingUnit.sensorSaturationWarning,
            sensorQcAdvisory: matchingUnit.sensorQcAdvisory,
            cpcbStationStatus: matchingUnit.cpcbStationStatus,
            methodologyLabel: matchingUnit.methodologyLabel,
            isDataDeficient: matchingUnit.isDataDeficient,
            isExtrapolated: matchingUnit.isExtrapolated,
            isNaqiCapped: matchingUnit.isNaqiCapped,
          };
        });

        // ── 3. Community Optical PM2.5 vs. 0.25° (~25 km) CAMS Model Deltas
        const validationDeltas: ValidationDelta[] = [];
        for (const districtName of ['Srinagar', 'Jammu', 'Leh'] as const) {
          const gnd = groundStations.find(
            (g) =>
              g.district === districtName &&
              g.station_type === 'Community Optical Sensor (AirGradient) + CAMS Model Gases' &&
              (g.activeSensorCount ?? 0) > 0
          );
          const mdl = modelOnlyByDistrict.get(districtName);
          if (gnd && mdl && gnd.pm25 != null && gnd.pm25 > 0 && gnd.aqi_us != null && mdl.aqi_us != null) {
            const delta = Number((gnd.pm25 - mdl.pm25).toFixed(1));
            const bias = Number((((mdl.pm25 - gnd.pm25) / gnd.pm25) * 100).toFixed(1));
            validationDeltas.push({
              stationId: gnd.id,
              stationName: gnd.name,
              district: gnd.district,
              groundPm25: gnd.pm25,
              modelPm25: mdl.pm25,
              deltaPm25: delta,
              biasPercent: bias,
              groundAqi: Math.min(500, gnd.aqi_us),
              modelAqi: Math.min(500, mdl.aqi_us),
              inversionFactor:
                delta > 35 ? 'Severe Trapping' : delta > 10 ? 'Moderate Stagnation' : 'Normal Dispersion',
              scientificNote:
                delta > 10
                  ? `ECMWF CAMS 0.25° (~25 km) grid (${mdl.pm25} µg/m³) underestimates street-level community optical PM2.5 (${gnd.pm25} µg/m³) by ${Math.abs(bias)}% during localized valley boundary-layer trapping${gnd.sensorSaturationWarning ? ' (note: unheated optical sensor also exhibits smoke saturation bias >500 µg/m³)' : ''}.`
                  : `ECMWF CAMS 0.25° (~25 km) grid (${mdl.pm25} µg/m³) aligns closely with community optical PM2.5 (${gnd.pm25} µg/m³) under mixed dispersion.`,
            });
          }
        }

        // ── 4. Detect Active Air Hazard Screening Advisories
        const alerts: AirHazardAlert[] = [];
        regionalUnits.forEach((r) => {
          if (r.aqi_us == null || r.pm25 == null) return;
          const isCommunitySensor =
            r.verification_status === 'Community Optical Sensor (AirGradient) + CAMS Model Gases';
          if (r.aqi_us > 150 || (r.naqi != null && r.naqi > 150) || r.pm25 > 60) {
            const severity: 'moderate' | 'high' | 'critical' =
              r.aqi_us > 200 || (r.naqi != null && r.naqi > 250) ? 'critical' : r.aqi_us > 150 || (r.naqi != null && r.naqi > 150) ? 'high' : 'moderate';
            const naqiLabel = formatHeadlineAqi(r.naqi, { isCapped: r.isNaqiCapped });
            const usLabel = formatHeadlineAqi(r.aqi_us);
            alerts.push({
              id: `alert-${isCommunitySensor ? 'community' : 'cams'}-${r.id}`,
              stationName: r.name,
              district: r.district,
              scope: r.scope,
              type: isCommunitySensor
                ? 'Community Optical Sensor + CAMS Gases'
                : 'Gridded Atmospheric Model (ECMWF CAMS 0.25° ~25 km)',
              naqi: r.naqi != null ? Math.min(500, r.naqi) : 0,
              naqiCategory: r.naqiCategory,
              aqi_us: Math.min(500, r.aqi_us),
              pm25: r.pm25,
              dominantPollutant: r.dominantPollutant ?? 'N/A',
              severity,
              headline: `${isCommunitySensor ? 'Community Optical Screening Advisory' : 'ECMWF CAMS 0.25° Model Advisory'}: India NAQI ${naqiLabel} (US AQI ${usLabel}) in ${r.district}`,
              recommendation:
                r.aqi_us > 200
                  ? 'Avoid prolonged outdoor exertion. Sensitive groups and children should wear N95 filtration masks.'
                  : 'Elevated particulate concentrations indicated by screening feed. Sensitive individuals should limit prolonged outdoor physical activity.',
            });
          }
        });

        alerts.sort((a, b) => (b.naqi ?? 0) - (a.naqi ?? 0));

        const unitsWithUs = regionalUnits.filter((u): u is typeof u & { aqi_us: number } => typeof u.aqi_us === 'number' && !isNaN(u.aqi_us));
        const avgUsAqi = unitsWithUs.length > 0
          ? Math.round(unitsWithUs.reduce((acc, curr) => acc + Math.min(500, curr.aqi_us), 0) / unitsWithUs.length)
          : null;

        const unitsWithNaqi = regionalUnits.filter((u): u is typeof u & { naqi: number } => typeof u.naqi === 'number' && !isNaN(u.naqi));
        const avgNaqi = unitsWithNaqi.length > 0
          ? Math.round(unitsWithNaqi.reduce((acc, curr) => acc + Math.min(500, curr.naqi), 0) / unitsWithNaqi.length)
          : null;

        const unhealthyCount = unitsWithNaqi.filter((d) => d.naqi > 100).length;
        const groundSensorDistricts = regionalUnits.filter(
          (d) => d.verification_status === 'Community Optical Sensor (AirGradient) + CAMS Model Gases'
        ).length;

        const adfce = await runAtmosphericFusionEngine().catch(() => null);

        const payload: Record<string, unknown> = {
          success: true,
          kewOwnedPhysicalSensors: KEW_OWNED_PHYSICAL_SENSORS_COUNT,
          directCpcbCaaqmsApisCount: cpcbMap.size,
          groundStations,
          regionalUnits,
          validationDeltas,
          alerts,
          adfce,
          meta: {
            kewOwnedPhysicalSensors: KEW_OWNED_PHYSICAL_SENSORS_COUNT,
            directCpcbCaaqmsApisCount: cpcbMap.size,
            totalGroundStations: groundStations.length,
            groundSensorDistricts,
            totalRegionalUnits: regionalUnits.length,
            avgNaqi,
            avgUsAqi,
            unhealthyCount,
            provider: 'Community Optical Sensors (AirGradient / BreatheOSS, Non-Regulatory) + ECMWF CAMS 0.25° (~25 km) Gridded Model (via Open-Meteo)',
            modelResolution: 'Non-regulatory community optical PM2.5 (13 districts) + 0.25° (~25 km) ECMWF CAMS atmospheric model (Muzaffarabad & Gilgit are 100% gridded model cells)',
            aqiMethodologyDisclosure: 'Default Indian NAQI strictly follows CPCB 0–500 statutory breakpoints (capped at 500+). Both EPA NowCast (1–3h) and 24-hour rolling screening averages are reported alongside physical PM2.5 <= PM10 quality control.',
            updatedAt: currentNow.toISOString(),
          },
        };

        cachedPayload = payload;
        cachedAt = Date.now();
        return payload;
      })().finally(() => {
        inFlightJob = null;
      });
    }

    const result = await inFlightJob;
    return NextResponse.json(result);
  } catch {
    if (cachedPayload) {
      return NextResponse.json({ ...cachedPayload, staleFallback: true });
    }
    const snapshot = getInitialAirQualitySnapshot();
    const adfceFallback = await runAtmosphericFusionEngine({ forceTotalSourceFailure: true }).catch(() => null);
    return NextResponse.json({
      success: true,
      isLiveTelemetry: false,
      rateLimitedFallback: true,
      kewOwnedPhysicalSensors: KEW_OWNED_PHYSICAL_SENSORS_COUNT,
      directCpcbCaaqmsApisCount: 0,
      groundStations: snapshot.groundStations,
      regionalUnits: snapshot.regionalUnits,
      validationDeltas: snapshot.validationDeltas,
      alerts: [],
      adfce: adfceFallback,
      meta: {
        kewOwnedPhysicalSensors: KEW_OWNED_PHYSICAL_SENSORS_COUNT,
        directCpcbCaaqmsApisCount: 0,
        totalGroundStations: snapshot.groundStations.length,
        totalRegionalUnits: snapshot.regionalUnits.length,
        avgNaqi: snapshot.avgNaqi,
        avgUsAqi: snapshot.avgUsAqi,
        unhealthyCount: snapshot.unhealthyCount,
        provider: 'External Feed Temporarily Unavailable — Telemetry Feeds Offline',
        modelResolution: '0.25° (~25 km) CAMS Model Offline',
        updatedAt: null,
      },
    });
  }
}
