import {
  ORDERED_SUBREGIONS,
  safeFinite,
} from '@/lib/atmospheric-ingestion';
import {
  checkOpenMeteoHostCircuitBreaker,
  recordOpenMeteoHostRateLimit,
} from '@/lib/telemetry/persistent-telemetry-cache';
import {
  WD_CORRIDOR_STATIONS,
  WDArchivedModelKey,
  WDArchivedModelWindowMetrics,
  WDArchivedRunsPayload,
  WDCorridorArchivedRecord,
  WDModelErrorMetrics,
  WDRegionalArchivedSummary,
  WDThresholdAgreementOutcome,
  WDValleyTownElevationContrast,
} from '@/data/hazard-western-disturbances';

/**
 * KEW-WD-02 — Zero-Persistent-Storage Archived NWP Forecast & Retrospective Verification Engine
 * ---------------------------------------------------------------------------------------------
 * Strict invariants:
 *   1. ZERO disk writes, ZERO database writes, ZERO persistent caches, ZERO raw payload logging.
 *   2. Uses `cache: 'no-store'` on all external fetches so Next.js `.next/cache` never writes weather JSON to disk.
 *   3. Only deduplicates simultaneous in-flight promises in ephemeral RAM; entries are deleted in `.finally()`.
 *   4. Completely isolated from `western-disturbances-engine.ts` operational synoptic detection & 7d forecasts.
 */

const SINGLE_RUNS_ENDPOINT = 'https://single-runs-api.open-meteo.com/v1/forecast';
const HISTORICAL_FORECAST_ENDPOINT = 'https://historical-forecast-api.open-meteo.com/v1/forecast';
const NOMADS_PORTAL_URL = 'https://nomads.ncep.noaa.gov/';

// Sonamarg valley-floor town coordinates (~2,740 m town elevation; ~2,785 m NWP DEM)
// Appended as coordinate #32 to explicitly distinguish wd-kas-03 Zoji La Saddle (3,528 m / 3,515 m DEM)
// from Sonamarg valley-floor conditions without extra API round-trips.
const SONAMARG_TOWN_REFERENCE = {
  corridorId: 'wd-kas-03',
  name: 'Sonamarg Valley Town Floor Reference',
  latitude: 34.2990,
  longitude: 75.2930,
  townElevationM: 2740,
};

const ARCHIVED_MODELS: Array<{
  key: WDArchivedModelKey;
  label: 'ECMWF IFS' | 'NOAA GFS' | 'DWD ICON';
}> = [
  { key: 'ecmwf_ifs', label: 'ECMWF IFS' },
  { key: 'gfs_global', label: 'NOAA GFS' },
  { key: 'icon_global', label: 'DWD ICON' },
];

// Ephemeral in-flight deduplicator + bounded in-memory-only TTL cache (0 disk writes, max 4 windows)
const IN_FLIGHT_ARCHIVE_REQUESTS = new Map<string, Promise<WDArchivedRunsPayload>>();
const ARCHIVE_RAM_TTL_MS = 6 * 60 * 60 * 1000; // 6h in-memory memo for immutable historical windows
const globalArchiveRef = globalThis as unknown as {
  __kewWdArchivedRamMemo?: Map<string, { body: WDArchivedRunsPayload; expiresAtMs: number }>;
};
const ARCHIVE_RAM_MEMO =
  globalArchiveRef.__kewWdArchivedRamMemo ??
  (globalArchiveRef.__kewWdArchivedRamMemo = new Map());

function roundTo(val: number | null, decimals: number): number | null {
  if (val === null || !Number.isFinite(val)) return null;
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

function sumValid(values: Array<unknown>, decimals = 2): { sum: number | null; validCount: number } {
  let acc = 0;
  let validCount = 0;
  for (const raw of values) {
    const n = safeFinite(raw);
    if (n !== null) {
      acc += n;
      validCount += 1;
    }
  }
  if (validCount === 0) return { sum: null, validCount: 0 };
  return { sum: roundTo(acc, decimals), validCount };
}

function maxValid(values: Array<unknown>, decimals = 1): number | null {
  let best = -Infinity;
  let found = false;
  for (const raw of values) {
    const n = safeFinite(raw);
    if (n !== null) {
      if (n > best) best = n;
      found = true;
    }
  }
  return found ? roundTo(best, decimals) : null;
}

function minValid(values: Array<unknown>, decimals = 1): number | null {
  let best = Infinity;
  let found = false;
  for (const raw of values) {
    const n = safeFinite(raw);
    if (n !== null) {
      if (n < best) best = n;
      found = true;
    }
  }
  return found ? roundTo(best, decimals) : null;
}

function meanValid(values: Array<unknown>, decimals = 1): { mean: number | null; validCount: number } {
  let acc = 0;
  let validCount = 0;
  for (const raw of values) {
    const n = safeFinite(raw);
    if (n !== null) {
      acc += n;
      validCount += 1;
    }
  }
  if (validCount === 0) return { mean: null, validCount: 0 };
  return { mean: roundTo(acc / validCount, decimals), validCount };
}

function isIsoDateOnly(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

function isIsoRunParam(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s);
}

export interface ArchivedRunsQueryOptions {
  run?: string | null;       // e.g. '2026-12-23T00:00'
  startDate?: string | null; // e.g. '2026-12-25'
  endDate?: string | null;   // e.g. '2026-12-27'
  nowMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Resolves the archived NWP run initialization and verification window.
 * Defaults to the verified December 2026 Western Disturbance synoptic event
 * (Init: 2026-12-23T00:00 UTC -> Window: 2026-12-25..2026-12-27 UTC) during the active post-event
 * audit window, and rolls dynamically (-96h init -> trailing 72h window) in future months unless
 * explicit `run` / `startDate` / `endDate` parameters are supplied.
 */
export function resolveArchivedVerificationWindow(opts: ArchivedRunsQueryOptions = {}) {
  if (
    opts.run &&
    opts.startDate &&
    opts.endDate &&
    isIsoRunParam(opts.run) &&
    isIsoDateOnly(opts.startDate) &&
    isIsoDateOnly(opts.endDate)
  ) {
    const runInitUtc = `${opts.run}:00.000Z`;
    const startUtc = `${opts.startDate}T00:00:00.000Z`;
    const endUtc = `${opts.endDate}T23:59:59.000Z`;
    const leadHours = Math.max(
      0,
      Math.round((new Date(startUtc).getTime() - new Date(runInitUtc).getTime()) / 3_600_000)
    );
    return {
      runParam: opts.run,
      runInitUtc,
      startDate: opts.startDate,
      endDate: opts.endDate,
      startUtc,
      endUtc,
      leadHoursToWindowStart: leadHours,
      label: `Init ${opts.run.replace('T', ' ')} UTC → Verified ${opts.startDate} to ${opts.endDate} UTC (${leadHours}h Lead)`,
    };
  }

  const nowMs = opts.nowMs ?? Date.now();
  const benchmarkEndMs = Date.parse('2027-01-12T00:00:00.000Z');
  const benchmarkStartMs = Date.parse('2026-12-25T00:00:00.000Z');

  if (nowMs >= benchmarkStartMs && nowMs <= benchmarkEndMs) {
    return {
      runParam: '2026-12-23T00:00',
      runInitUtc: '2026-12-23T00:00:00.000Z',
      startDate: '2026-12-25',
      endDate: '2026-12-27',
      startUtc: '2026-12-25T00:00:00.000Z',
      endUtc: '2026-12-27T23:59:59.000Z',
      leadHoursToWindowStart: 48,
      label: 'Init 2026-12-23 00:00 UTC → Verified 2026-12-25 to 2026-12-27 UTC (48h Lead)',
    };
  }

  // Rolling 48h-lead retrospective verification window for future operational cycles
  const dayMs = 24 * 3_600_000;
  const endDay = new Date(nowMs - dayMs);
  endDay.setUTCHours(0, 0, 0, 0);
  const startDay = new Date(endDay.getTime() - 2 * dayMs);
  const runDay = new Date(startDay.getTime() - 2 * dayMs);

  const runDateStr = runDay.toISOString().slice(0, 10);
  const startDate = startDay.toISOString().slice(0, 10);
  const endDate = endDay.toISOString().slice(0, 10);
  const runParam = `${runDateStr}T00:00`;

  return {
    runParam,
    runInitUtc: `${runDateStr}T00:00:00.000Z`,
    startDate,
    endDate,
    startUtc: `${startDate}T00:00:00.000Z`,
    endUtc: `${endDate}T23:59:59.000Z`,
    leadHoursToWindowStart: 48,
    label: `Init ${runDateStr} 00:00 UTC → Verified ${startDate} to ${endDate} UTC (48h Lead)`,
  };
}

async function fetchJsonChunkedNoStore(
  baseUrl: string,
  lats: number[],
  lons: number[],
  params: Record<string, string>,
  fetchFn: typeof fetch,
  timeoutMs = 26_000
): Promise<{ ok: boolean; items: any[]; error: string | null }> {
  // Split 32 coordinates into 2 parallel 16-point batches to halve Open-Meteo archive latency
  const chunkSize = 16;
  const chunks: Array<{ latSlice: number[]; lonSlice: number[] }> = [];
  for (let i = 0; i < lats.length; i += chunkSize) {
    chunks.push({
      latSlice: lats.slice(i, i + chunkSize),
      lonSlice: lons.slice(i, i + chunkSize),
    });
  }

  try {
    if (fetchFn === fetch) {
      await checkOpenMeteoHostCircuitBreaker(baseUrl);
    }
    const chunkResponses = await Promise.all(
      chunks.map(async ({ latSlice, lonSlice }) => {
        const search = new URLSearchParams();
        search.set('latitude', latSlice.join(','));
        search.set('longitude', lonSlice.join(','));
        for (const [k, v] of Object.entries(params)) {
          search.set(k, v);
        }
        const url = `${baseUrl}?${search.toString()}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const res = await fetchFn(url, {
            cache: 'no-store',
            signal: controller.signal,
          });
          if (!res.ok) {
            let errBody = '';
            try {
              errBody = await res.text();
            } catch {}
            if (fetchFn === fetch && res.status === 429) {
              recordOpenMeteoHostRateLimit(baseUrl, res.status, errBody);
            }
            throw new Error(`HTTP ${res.status} from ${baseUrl}`);
          }
          const json = await res.json();
          if (json && typeof json === 'object' && !Array.isArray(json) && json.error) {
            throw new Error(String(json.reason || 'Upstream archive API returned error'));
          }
          return Array.isArray(json) ? json : [json];
        } finally {
          clearTimeout(timer);
        }
      })
    );

    return {
      ok: true,
      items: chunkResponses.flat(),
      error: null,
    };
  } catch (err: any) {
    return {
      ok: false,
      items: [],
      error: err?.message || `Unable to retrieve ${baseUrl}`,
    };
  }
}

async function probeNomadsStatus(fetchFn: typeof fetch, nowIso: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3200);
  try {
    const res = await fetchFn(NOMADS_PORTAL_URL, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    return {
      portalUrl: NOMADS_PORTAL_URL,
      reachable: res.status >= 200 && res.status < 400,
      httpStatus: res.status,
      checkedAtUtc: nowIso,
      role: 'NOAA NCEP GFS 0.25° operational source reference (archived GFS time series processed in-memory via Open-Meteo gfs_global; zero GRIB files written to disk)',
    };
  } catch {
    return {
      portalUrl: NOMADS_PORTAL_URL,
      reachable: false,
      httpStatus: null,
      checkedAtUtc: nowIso,
      role: 'NOAA NCEP GFS 0.25° operational source reference (archived GFS time series processed in-memory via Open-Meteo gfs_global; zero GRIB files written to disk)',
    };
  } finally {
    clearTimeout(timer);
  }
}

function extractModelWindowMetrics(
  rawNode: any,
  modelKey: WDArchivedModelKey,
  modelLabel: 'ECMWF IFS' | 'NOAA GFS' | 'DWD ICON',
  startDate: string,
  endDate: string
): WDArchivedModelWindowMetrics {
  const emptyMetrics = (): WDArchivedModelWindowMetrics => ({
    modelKey,
    modelLabel,
    available: false,
    totalPrecipMm: null,
    totalSnowCm: null,
    liquidRainMm: null,
    peakGustKmh: null,
    meanTempC: null,
    minTempC: null,
    maxTempC: null,
    minFreezingLevelM: null,
    meanFreezingLevelM: null,
    freezingLevelSupported: false,
    peakPrecipHourUtc: null,
    hourlyCompleteness: {
      validAccumSteps: 0,
      expectedAccumSteps: 72,
      validStateSteps: 0,
      expectedStateSteps: 72,
      completenessPct: 0,
      disclosure: 'Hourly Data Completeness (Not Prediction Accuracy)',
    },
    wdForcingTriggered: null,
    elevatedHazardTriggered: null,
  });

  if (!rawNode || typeof rawNode !== 'object') return emptyMetrics();

  const daily = rawNode.daily || {};
  const hourly = rawNode.hourly || {};
  const dTimes: string[] = Array.isArray(daily.time) ? daily.time : [];
  const hTimes: string[] = Array.isArray(hourly.time) ? hourly.time : [];

  const dIndices: number[] = [];
  for (let i = 0; i < dTimes.length; i++) {
    if (dTimes[i] >= startDate && dTimes[i] <= endDate) dIndices.push(i);
  }

  const hIndices: number[] = [];
  for (let i = 0; i < hTimes.length; i++) {
    const dayPart = typeof hTimes[i] === 'string' ? hTimes[i].slice(0, 10) : '';
    if (dayPart >= startDate && dayPart <= endDate) hIndices.push(i);
  }

  const expectedHours = hIndices.length > 0 ? hIndices.length : Math.max(24, dIndices.length * 24);

  const dPrecipArr = dIndices.map((i) => daily[`precipitation_sum_${modelKey}`]?.[i]);
  const dRainArr = dIndices.map((i) => daily[`rain_sum_${modelKey}`]?.[i]);
  const dSnowArr = dIndices.map((i) => daily[`snowfall_sum_${modelKey}`]?.[i]);
  const dGustArr = dIndices.map((i) => daily[`wind_gusts_10m_max_${modelKey}`]?.[i]);
  const dTmaxArr = dIndices.map((i) => daily[`temperature_2m_max_${modelKey}`]?.[i]);
  const dTminArr = dIndices.map((i) => daily[`temperature_2m_min_${modelKey}`]?.[i]);

  const hPrecipArr = hIndices.map((i) => hourly[`precipitation_${modelKey}`]?.[i]);
  const hRainArr = hIndices.map((i) => hourly[`rain_${modelKey}`]?.[i]);
  const hSnowArr = hIndices.map((i) => hourly[`snowfall_${modelKey}`]?.[i]);
  const hTempArr = hIndices.map((i) => hourly[`temperature_2m_${modelKey}`]?.[i]);
  const hGustArr = hIndices.map((i) => hourly[`wind_gusts_10m_${modelKey}`]?.[i]);
  const hFzlArr = hIndices.map((i) => hourly[`freezing_level_height_${modelKey}`]?.[i]);

  const dPrecip = sumValid(dPrecipArr, 2);
  const hPrecip = sumValid(hPrecipArr, 2);
  const dSnow = sumValid(dSnowArr, 2);
  const hSnow = sumValid(hSnowArr, 2);
  const dRain = sumValid(dRainArr, 2);
  const hRain = sumValid(hRainArr, 2);

  const totalPrecipMm =
    dPrecip.validCount === dIndices.length && dIndices.length > 0
      ? dPrecip.sum
      : hPrecip.validCount > 0
        ? hPrecip.sum
        : dPrecip.sum;

  const totalSnowCm =
    dSnow.validCount === dIndices.length && dIndices.length > 0
      ? dSnow.sum
      : hSnow.validCount > 0
        ? hSnow.sum
        : dSnow.sum;

  const liquidRainMm =
    dRain.validCount === dIndices.length && dIndices.length > 0
      ? dRain.sum
      : hRain.validCount > 0
        ? hRain.sum
        : dRain.sum;

  const peakGustKmh = maxValid(dGustArr, 1) ?? maxValid(hGustArr, 1);
  const maxDailyPrecipMm = maxValid(dPrecipArr, 2);

  const tempMean = meanValid(hTempArr, 1);
  const minTempC = minValid(dTminArr, 1) ?? minValid(hTempArr, 1);
  const maxTempC = maxValid(dTmaxArr, 1) ?? maxValid(hTempArr, 1);

  const fzlMean = meanValid(hFzlArr, 0);
  const fzlMin = minValid(hFzlArr, 0);
  const freezingLevelSupported = fzlMean.validCount > 0;

  // Identify peak hourly precipitation timestamp when meaningful precipitation (>= 0.3 mm/h) occurs
  let peakPrecipHourUtc: string | null = null;
  let maxHourPrecip = 0.3;
  for (const idx of hIndices) {
    const p = safeFinite(hourly[`precipitation_${modelKey}`]?.[idx]);
    if (p !== null && p >= maxHourPrecip) {
      maxHourPrecip = p;
      const rawT = hourly.time?.[idx];
      if (typeof rawT === 'string') {
        peakPrecipHourUtc = rawT.endsWith('Z') ? rawT : `${rawT}:00.000Z`;
      }
    }
  }

  const validAccumSteps = hPrecip.validCount;
  const validStateSteps = tempMean.validCount;
  const completenessPct =
    expectedHours > 0
      ? Math.min(100, Math.round((Math.max(validAccumSteps, validStateSteps) / expectedHours) * 100))
      : 0;

  const available = totalPrecipMm !== null || totalSnowCm !== null || peakGustKmh !== null;

  const wdForcingTriggered =
    totalPrecipMm !== null && totalSnowCm !== null
      ? totalPrecipMm >= 2.0 || totalSnowCm >= 1.0
      : null;

  const elevatedHazardTriggered =
    totalPrecipMm !== null && totalSnowCm !== null
      ? totalSnowCm >= 8.0 ||
        (liquidRainMm !== null && liquidRainMm >= 20.0) ||
        (maxDailyPrecipMm !== null && maxDailyPrecipMm >= 14.0)
      : null;

  return {
    modelKey,
    modelLabel,
    available,
    totalPrecipMm,
    totalSnowCm,
    liquidRainMm,
    peakGustKmh,
    meanTempC: tempMean.mean,
    minTempC,
    maxTempC,
    minFreezingLevelM: freezingLevelSupported ? fzlMin : null,
    meanFreezingLevelM: freezingLevelSupported ? fzlMean.mean : null,
    freezingLevelSupported,
    peakPrecipHourUtc,
    hourlyCompleteness: {
      validAccumSteps,
      expectedAccumSteps: expectedHours,
      validStateSteps,
      expectedStateSteps: expectedHours,
      completenessPct,
      disclosure: 'Hourly Data Completeness (Not Prediction Accuracy)',
    },
    wdForcingTriggered,
    elevatedHazardTriggered,
  };
}

function computeModelVs0hError(
  archived: WDArchivedModelWindowMetrics,
  hist0h: WDArchivedModelWindowMetrics
): WDModelErrorMetrics {
  const precipErrorMm =
    archived.totalPrecipMm !== null && hist0h.totalPrecipMm !== null
      ? roundTo(archived.totalPrecipMm - hist0h.totalPrecipMm, 2)
      : null;

  const snowErrorCm =
    archived.totalSnowCm !== null && hist0h.totalSnowCm !== null
      ? roundTo(archived.totalSnowCm - hist0h.totalSnowCm, 2)
      : null;

  const peakGustErrorKmh =
    archived.peakGustKmh !== null && hist0h.peakGustKmh !== null
      ? roundTo(archived.peakGustKmh - hist0h.peakGustKmh, 1)
      : null;

  let timingErrorHours: number | null = null;
  if (archived.peakPrecipHourUtc && hist0h.peakPrecipHourUtc) {
    const tArch = Date.parse(archived.peakPrecipHourUtc);
    const tHist = Date.parse(hist0h.peakPrecipHourUtc);
    if (!Number.isNaN(tArch) && !Number.isNaN(tHist)) {
      timingErrorHours = Math.round((tArch - tHist) / 3_600_000);
    }
  }

  let thresholdOutcome: WDThresholdAgreementOutcome = 'Not Assessed';
  if (archived.elevatedHazardTriggered !== null && hist0h.elevatedHazardTriggered !== null) {
    if (archived.elevatedHazardTriggered && hist0h.elevatedHazardTriggered) {
      thresholdOutcome = 'Hit';
    } else if (!archived.elevatedHazardTriggered && !hist0h.elevatedHazardTriggered) {
      thresholdOutcome = 'Correct Negative';
    } else if (archived.elevatedHazardTriggered && !hist0h.elevatedHazardTriggered) {
      thresholdOutcome = 'False Alarm';
    } else {
      thresholdOutcome = 'Miss';
    }
  }

  return {
    precipErrorMm,
    snowErrorCm,
    peakGustErrorKmh,
    timingErrorHours,
    thresholdOutcome,
  };
}

export async function buildWDArchivedRunsPayload(
  opts: ArchivedRunsQueryOptions = {}
): Promise<{ httpStatus: number; body: WDArchivedRunsPayload }> {
  const win = resolveArchivedVerificationWindow(opts);
  const inFlightKey = `${win.runParam}|${win.startDate}|${win.endDate}`;

  if (!opts.fetchImpl) {
    const memoHit = ARCHIVE_RAM_MEMO.get(inFlightKey);
    if (memoHit && memoHit.expiresAtMs > Date.now()) {
      return { httpStatus: 200, body: memoHit.body };
    }
  }

  const existing = IN_FLIGHT_ARCHIVE_REQUESTS.get(inFlightKey);
  if (existing && !opts.fetchImpl) {
    const body = await existing;
    return { httpStatus: body.success ? 200 : 503, body };
  }

  const task = (async (): Promise<WDArchivedRunsPayload> => {
    const fetchFn = opts.fetchImpl || fetch;
    const fetchedAtUtc = new Date(opts.nowMs ?? Date.now()).toISOString();

    // 31 configured corridors + point #32 (Sonamarg valley-floor town reference for wd-kas-03)
    const allLats = [
      ...WD_CORRIDOR_STATIONS.map((s) => s.latitude),
      SONAMARG_TOWN_REFERENCE.latitude,
    ];
    const allLons = [
      ...WD_CORRIDOR_STATIONS.map((s) => s.longitude),
      SONAMARG_TOWN_REFERENCE.longitude,
    ];

    const modelsCsv = ARCHIVED_MODELS.map((m) => m.key).join(',');

    const [singleRunsRes, hist0hRes, nomadsStatus] = await Promise.all([
      fetchJsonChunkedNoStore(
        SINGLE_RUNS_ENDPOINT,
        allLats,
        allLons,
        {
          run: win.runParam,
          models: modelsCsv,
          daily: 'precipitation_sum,rain_sum,snowfall_sum,wind_gusts_10m_max,temperature_2m_max,temperature_2m_min',
          hourly: 'precipitation,rain,snowfall,temperature_2m,wind_gusts_10m,freezing_level_height',
          timezone: 'GMT',
        },
        fetchFn
      ),
      fetchJsonChunkedNoStore(
        HISTORICAL_FORECAST_ENDPOINT,
        allLats,
        allLons,
        {
          start_date: win.startDate,
          end_date: win.endDate,
          models: modelsCsv,
          daily: 'precipitation_sum,rain_sum,snowfall_sum,wind_gusts_10m_max,temperature_2m_max,temperature_2m_min',
          hourly: 'precipitation,rain,snowfall,temperature_2m,wind_gusts_10m,freezing_level_height',
          timezone: 'GMT',
        },
        fetchFn
      ),
      probeNomadsStatus(fetchFn, fetchedAtUtc),
    ]);

    if (!singleRunsRes.ok || singleRunsRes.items.length < WD_CORRIDOR_STATIONS.length) {
      return {
        success: false,
        status: 'UNAVAILABLE',
        error: singleRunsRes.error || 'Archived Single Runs API unavailable',
        runInitUtc: win.runInitUtc,
        verificationWindow: {
          startDate: win.startDate,
          endDate: win.endDate,
          startUtc: win.startUtc,
          endUtc: win.endUtc,
          leadHoursToWindowStart: win.leadHoursToWindowStart,
          label: win.label,
        },
        storagePolicy: {
          persistentStorageUsed: false,
          diskBytesWritten: 0,
          databaseWrites: 0,
          browserStoragePersisted: false,
          cacheHeader: 'no-store, no-cache, must-revalidate',
          disclosure: 'Runtime external API retrieval and temporary in-memory processing only; zero meteorological files, DB rows, or persistent caches.',
        },
        nomadsStatus,
        pilotCorridor: null,
        regionalSummaries: [],
        corridors: [],
        fetchedAtUtc,
      };
    }

    // Extract point #32: Sonamarg valley-floor town reference for wd-kas-03 contrast
    const sonamargSingleNode = singleRunsRes.items[WD_CORRIDOR_STATIONS.length];
    const sonamargHistNode = hist0hRes.ok ? hist0hRes.items[WD_CORRIDOR_STATIONS.length] : null;

    const buildSonamargContrast = (passDemElevM: number | null): WDValleyTownElevationContrast | null => {
      if (!sonamargSingleNode) return null;
      const townDem = roundTo(safeFinite(sonamargSingleNode.elevation), 0);
      const dropM = passDemElevM !== null && townDem !== null ? passDemElevM - townDem : null;

      const archMap = {} as WDValleyTownElevationContrast['archivedRun'];
      const histMap = {} as WDValleyTownElevationContrast['historical0h'];

      for (const m of ARCHIVED_MODELS) {
        const am = extractModelWindowMetrics(sonamargSingleNode, m.key, m.label, win.startDate, win.endDate);
        const hm = extractModelWindowMetrics(sonamargHistNode, m.key, m.label, win.startDate, win.endDate);
        archMap[m.key] = {
          totalPrecipMm: am.totalPrecipMm,
          totalSnowCm: am.totalSnowCm,
          liquidRainMm: am.liquidRainMm,
          peakGustKmh: am.peakGustKmh,
        };
        histMap[m.key] = {
          totalPrecipMm: hm.totalPrecipMm,
          totalSnowCm: hm.totalSnowCm,
          peakGustKmh: hm.peakGustKmh,
        };
      }

      return {
        referenceName: SONAMARG_TOWN_REFERENCE.name,
        latitude: SONAMARG_TOWN_REFERENCE.latitude,
        longitude: SONAMARG_TOWN_REFERENCE.longitude,
        townElevationM: SONAMARG_TOWN_REFERENCE.townElevationM,
        modelGridElevationM: townDem,
        elevationDropFromPassDemM: dropM,
        archivedRun: archMap,
        historical0h: histMap,
        scientificDisclosure:
          `wd-kas-03 samples the high-altitude Zoji La Saddle model grid (${passDemElevM ?? 3515} m DEM), which sits ${dropM ?? 730} m above Sonamarg valley town (${townDem ?? 2785} m DEM). Lower valley-floor snowfall in Sonamarg town reflects warmer rain–snow phase partitioning rather than pass-level NWP over-forecasting.`,
      };
    };

    const corridors: WDCorridorArchivedRecord[] = WD_CORRIDOR_STATIONS.map((station, idx) => {
      const sNode = singleRunsRes.items[idx];
      const hNode = hist0hRes.ok ? hist0hRes.items[idx] : null;

      const gridLat = roundTo(safeFinite(sNode?.latitude), 4);
      const gridLon = roundTo(safeFinite(sNode?.longitude), 4);
      const gridElev = roundTo(safeFinite(sNode?.elevation), 0);
      const elevOffset = gridElev !== null ? gridElev - station.elevation_m : null;

      const archivedForecast = {} as Record<WDArchivedModelKey, WDArchivedModelWindowMetrics>;
      const historical0hEstimate = {} as Record<WDArchivedModelKey, WDArchivedModelWindowMetrics>;

      for (const m of ARCHIVED_MODELS) {
        archivedForecast[m.key] = extractModelWindowMetrics(sNode, m.key, m.label, win.startDate, win.endDate);
        historical0hEstimate[m.key] = extractModelWindowMetrics(hNode, m.key, m.label, win.startDate, win.endDate);
      }

      const ecmwfVs0h = computeModelVs0hError(archivedForecast.ecmwf_ifs, historical0hEstimate.ecmwf_ifs);
      const gfsVs0h = computeModelVs0hError(archivedForecast.gfs_global, historical0hEstimate.gfs_global);
      const iconVs0h = computeModelVs0hError(archivedForecast.icon_global, historical0hEstimate.icon_global);

      const availModels = ARCHIVED_MODELS.map((m) => archivedForecast[m.key]).filter((x) => x.available);
      const pVals = availModels.map((x) => x.totalPrecipMm).filter((v): v is number => v !== null);
      const sVals = availModels.map((x) => x.totalSnowCm).filter((v): v is number => v !== null);
      const gVals = availModels.map((x) => x.peakGustKmh).filter((v): v is number => v !== null);
      const trigVals = availModels
        .map((x) => x.elevatedHazardTriggered)
        .filter((v): v is boolean => v !== null);

      const precipSpreadMm = pVals.length >= 2 ? roundTo(Math.max(...pVals) - Math.min(...pVals), 2) : null;
      const snowSpreadCm = sVals.length >= 2 ? roundTo(Math.max(...sVals) - Math.min(...sVals), 2) : null;
      const gustSpreadKmh = gVals.length >= 2 ? roundTo(Math.max(...gVals) - Math.min(...gVals), 1) : null;

      let modelsAgreeingOnElevatedHazard: number | null = null;
      if (trigVals.length > 0) {
        const trues = trigVals.filter(Boolean).length;
        const falses = trigVals.length - trues;
        modelsAgreeingOnElevatedHazard = Math.max(trues, falses);
      }

      let agreementTier: 'High Agreement' | 'Moderate Spread' | 'High Orographic Spread' | 'Unavailable' = 'Unavailable';
      if (precipSpreadMm !== null && snowSpreadCm !== null) {
        if (
          modelsAgreeingOnElevatedHazard === trigVals.length &&
          precipSpreadMm < 25 &&
          snowSpreadCm < 15
        ) {
          agreementTier = 'High Agreement';
        } else if (precipSpreadMm < 60 && snowSpreadCm < 40) {
          agreementTier = 'Moderate Spread';
        } else {
          agreementTier = 'High Orographic Spread';
        }
      }

      return {
        corridorId: station.id,
        name: station.name,
        district: station.district,
        subRegion: station.subRegion,
        stationLatitude: station.latitude,
        stationLongitude: station.longitude,
        stationElevationM: station.elevation_m,
        modelGrid: {
          latitude: gridLat,
          longitude: gridLon,
          elevationM: gridElev,
          elevationOffsetM: elevOffset,
        },
        runInitUtc: win.runInitUtc,
        verificationWindowStartUtc: win.startUtc,
        verificationWindowEndUtc: win.endUtc,
        archivedForecast,
        historical0hEstimate,
        verification: {
          referenceBasis: '0h Historical Assimilated Model Estimate (No Public Physical Station Gauge API)',
          forecastLeadHours: win.leadHoursToWindowStart,
          ecmwfVs0h,
          gfsVs0h,
          iconVs0h,
          interModelAgreement: {
            precipSpreadMm,
            snowSpreadCm,
            gustSpreadKmh,
            modelsAgreeingOnElevatedHazard,
            modelsEvaluated: availModels.length,
            agreementTier,
          },
          operationalSeparationNote:
            `Retrospective NWP audit window (${win.startDate} to ${win.endDate} UTC, initialized ${win.runParam.replace('T', ' ')} UTC) — strictly separate from live 0h analysis and forward 168h operational forecast.`,
          historicalKewWarningClaimed: false,
        },
        valleyTownContrast: station.id === 'wd-kas-03' ? buildSonamargContrast(gridElev) : null,
      };
    });

    const regionalSummaries: WDRegionalArchivedSummary[] = ORDERED_SUBREGIONS.map((sr) => {
      const group = corridors.filter((c) => c.subRegion === sr);
      const verifiedCount = group.filter(
        (c) => c.archivedForecast.ecmwf_ifs.available || c.archivedForecast.gfs_global.available
      ).length;

      return {
        subRegion: sr,
        corridorCount: group.length,
        verifiedCorridorCount: verifiedCount,
        archivedEcmwfMaxPrecipMm: maxValid(group.map((c) => c.archivedForecast.ecmwf_ifs.totalPrecipMm), 2),
        archivedEcmwfMaxSnowCm: maxValid(group.map((c) => c.archivedForecast.ecmwf_ifs.totalSnowCm), 2),
        archivedGfsMaxPrecipMm: maxValid(group.map((c) => c.archivedForecast.gfs_global.totalPrecipMm), 2),
        archivedGfsMaxSnowCm: maxValid(group.map((c) => c.archivedForecast.gfs_global.totalSnowCm), 2),
        archivedIconMaxPrecipMm: maxValid(group.map((c) => c.archivedForecast.icon_global.totalPrecipMm), 2),
        archivedIconMaxSnowCm: maxValid(group.map((c) => c.archivedForecast.icon_global.totalSnowCm), 2),
        historical0hEcmwfMaxPrecipMm: maxValid(group.map((c) => c.historical0hEstimate.ecmwf_ifs.totalPrecipMm), 2),
        historical0hEcmwfMaxSnowCm: maxValid(group.map((c) => c.historical0hEstimate.ecmwf_ifs.totalSnowCm), 2),
        historical0hGfsMaxPrecipMm: maxValid(group.map((c) => c.historical0hEstimate.gfs_global.totalPrecipMm), 2),
        historical0hGfsMaxSnowCm: maxValid(group.map((c) => c.historical0hEstimate.gfs_global.totalSnowCm), 2),
        meanEcmwfSnowDriftCm: meanValid(group.map((c) => c.verification.ecmwfVs0h.snowErrorCm), 2).mean,
        meanGfsSnowDriftCm: meanValid(group.map((c) => c.verification.gfsVs0h.snowErrorCm), 2).mean,
      };
    });

    const pilotCorridor = corridors.find((c) => c.corridorId === 'wd-kas-03') || null;

    return {
      success: true,
      status: hist0hRes.ok ? 'OPERATIONAL' : 'PARTIAL',
      error: hist0hRes.ok ? null : hist0hRes.error,
      runInitUtc: win.runInitUtc,
      verificationWindow: {
        startDate: win.startDate,
        endDate: win.endDate,
        startUtc: win.startUtc,
        endUtc: win.endUtc,
        leadHoursToWindowStart: win.leadHoursToWindowStart,
        label: win.label,
      },
      storagePolicy: {
        persistentStorageUsed: false,
        diskBytesWritten: 0,
        databaseWrites: 0,
        browserStoragePersisted: false,
        cacheHeader: 'no-store, no-cache, must-revalidate',
        disclosure:
          'Runtime external API retrieval and temporary in-memory processing only; zero meteorological files, DB rows, log dumps, or persistent caches.',
      },
      nomadsStatus,
      pilotCorridor,
      regionalSummaries,
      corridors,
      fetchedAtUtc,
    };
  })();

  if (!opts.fetchImpl) {
    IN_FLIGHT_ARCHIVE_REQUESTS.set(inFlightKey, task);
  }

  try {
    const body = await task;
    if (!opts.fetchImpl && body.success) {
      if (ARCHIVE_RAM_MEMO.size >= 4) {
        const oldestKey = ARCHIVE_RAM_MEMO.keys().next().value;
        if (oldestKey) ARCHIVE_RAM_MEMO.delete(oldestKey);
      }
      ARCHIVE_RAM_MEMO.set(inFlightKey, {
        body,
        expiresAtMs: Date.now() + ARCHIVE_RAM_TTL_MS,
      });
    }
    return { httpStatus: body.success ? 200 : 503, body };
  } finally {
    if (!opts.fetchImpl) {
      IN_FLIGHT_ARCHIVE_REQUESTS.delete(inFlightKey);
    }
  }
}
