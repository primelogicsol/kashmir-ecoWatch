import zlib from 'zlib';
import {
  landslideData,
  roadCorridorsData,
  officialBulletinsData,
  VERIFIED_CORRIDOR_ADVISORY_LEDGER,
  getInitialLandslideSnapshot,
  LandslideRecord,
  RoadCorridor,
  OfficialBulletin,
  NowcastHazardLevel,
  CorridorOperationalStatus,
} from '@/data/hazard-landslides';
import {
  fetchVerifiedJkLadakhSachetAlerts,
  VerifiedSachetCapAlert,
} from '@/lib/sachet-cap-ingestion';
import { safeFinite, roundNullable, findHourlyValidIndex } from '@/lib/atmospheric-ingestion';

export interface LandslideSummaryPayload {
  totalMonitoredZones: number;
  activeCorridorsCount: number;
  closedCorridorsCount: number;
  unverifiedCorridorsCount: number;
  officialWarningsCount: number;
  highSusceptibilityCount: number;
  highNowcastCount: number;
  criticalCorridorAlerts: number;
  sachetFeedStatus: 'Connected' | 'Unreachable';
  trafficPolicePortalStatus: 'Live PDF Parsed' | 'Time-Valid Official Circular' | 'Geo-Fenced / Timeout';
  lastTelemetrySync: string;
}

export interface LandslideIntelligencePayload {
  success: boolean;
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE';
  records: LandslideRecord[];
  roadCorridors: RoadCorridor[];
  officialBulletins: OfficialBulletin[];
  summary: LandslideSummaryPayload;
  meta: {
    sources: string[];
    modelClassification: string;
    citation: string;
    isFallback?: boolean;
    timestamp: string;
  };
}

const CORRIDOR_DISTRICTS: Record<RoadCorridor['highwayCode'], string[]> = {
  'NH-44': ['Udhampur', 'Ramban', 'Anantnag', 'Kulgam'],
  'NH-1': ['Ganderbal', 'Kargil', 'Leh'],
  'Mughal Road': ['Shopian', 'Poonch', 'Rajouri'],
  'NH-244 (Sinthan)': ['Anantnag', 'Kishtwar'],
  'KKH (N-35)': ['Gilgit', 'Hunza', 'Diamer'],
  'Neelum Highway': ['Muzaffarabad', 'Neelum'],
};

interface ParsedTrafficPdfResult {
  reachable: boolean;
  advisoryDateStr: string | null;
  corridorStatuses: Partial<
    Record<
      RoadCorridor['highwayCode'],
      {
        status: CorridorOperationalStatus;
        excerpt: string;
      }
    >
  >;
}

let trafficPdfCache: { expiresAtMs: number; result: ParsedTrafficPdfResult } | null = null;
const TRAFFIC_PDF_CACHE_TTL_MS = 15 * 60 * 1000;

/**
 * Extracts readable ASCII text from uncompressed and FlateDecode-compressed PDF streams
 * in `https://trafficpolice.jk.gov.in/documents/Advisory/ADVISORY.pdf` when reachable.
 * Never flips a road to 'Officially Open' without an explicit date-valid clearance statement.
 */
function extractSelectableTextFromPdfBuffer(buf: Buffer): string {
  const chunks: string[] = [];
  const rawLatin1 = buf.toString('latin1');

  // Decompress FlateDecode streams if selectable text is stored inside compressed streams
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m: RegExpExecArray | null;
  while ((m = streamRe.exec(rawLatin1)) !== null) {
    try {
      const streamBuf = Buffer.from(m[1], 'latin1');
      const inflated = zlib.inflateSync(streamBuf).toString('latin1');
      const textTokens = inflated.match(/\(([^()\\]|\\.)+\)/g);
      if (textTokens) {
        chunks.push(
          textTokens
            .map((t) => t.slice(1, -1).replace(/\\([()\\])/g, '$1'))
            .join(' ')
        );
      }
    } catch {
      // Non-Flate stream (e.g., DCTDecode image); skip cleanly
    }
  }

  // Fallback raw literal strings
  const directTokens = rawLatin1.match(/\(([^()\\]{4,})\)/g);
  if (directTokens) {
    chunks.push(directTokens.map((t) => t.slice(1, -1)).join(' '));
  }

  return chunks.join(' ').replace(/\s+/g, ' ').trim();
}

async function probeJkTrafficPoliceAdvisoryPdf(): Promise<ParsedTrafficPdfResult> {
  const nowMs = Date.now();
  if (trafficPdfCache && trafficPdfCache.expiresAtMs > nowMs) {
    return trafficPdfCache.result;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2400);
  try {
    const res = await fetch('https://trafficpolice.jk.gov.in/documents/Advisory/ADVISORY.pdf', {
      headers: {
        'User-Agent': 'KashmirEcoWatch-HighwaySafety/2.1 (+https://kashmir-ecowatch.com)',
      },
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      const fail: ParsedTrafficPdfResult = { reachable: false, advisoryDateStr: null, corridorStatuses: {} };
      trafficPdfCache = { expiresAtMs: nowMs + TRAFFIC_PDF_CACHE_TTL_MS, result: fail };
      return fail;
    }

    const arrayBuf = await res.arrayBuffer();
    const extracted = extractSelectableTextFromPdfBuffer(Buffer.from(arrayBuf));
    if (extracted.length < 80) {
      // Scanned image PDF without selectable text layer — preserve safety guardrail
      const empty: ParsedTrafficPdfResult = { reachable: true, advisoryDateStr: null, corridorStatuses: {} };
      trafficPdfCache = { expiresAtMs: nowMs + TRAFFIC_PDF_CACHE_TTL_MS, result: empty };
      return empty;
    }

    const dateMatch = extracted.match(/ADVISORY\s+FOR\s+(\d{2}[-./]\d{2}[-./]\d{4})/i);
    const advisoryDateStr = dateMatch ? dateMatch[1] : null;

    const corridorStatuses: ParsedTrafficPdfResult['corridorStatuses'] = {};
    const patterns: Array<{ code: RoadCorridor['highwayCode']; sectionRe: RegExp }> = [
      { code: 'NH-44', sectionRe: /(?:Jammu[-–\s]+Srinagar|NH-?44)([\s\S]{0,420})/i },
      { code: 'NH-1', sectionRe: /(?:SSG\s+Road|Srinagar[-–\s]+Sonamarg[-–\s]+Gumri)([\s\S]{0,360})/i },
      { code: 'Mughal Road', sectionRe: /(?:Mughal\s+Road)([\s\S]{0,320})/i },
      { code: 'NH-244 (Sinthan)', sectionRe: /(?:Kishtwar[-–\s]+Sinthan|Sinthan\s+Road)([\s\S]{0,320})/i },
    ];

    for (const p of patterns) {
      const sm = extracted.match(p.sectionRe);
      if (!sm) continue;
      const snippet = sm[0].trim();
      if (/\b(?:closed|suspended|blocked|no\s+vehicular\s+movement|halted)\b/i.test(snippet)) {
        corridorStatuses[p.code] = { status: 'Officially Closed', excerpt: snippet.slice(0, 260) };
      } else if (/\b(?:one[- ]way|restricted|lmvs?\s+only|subject\s+to\s+fair\s+weather)\b/i.test(snippet)) {
        corridorStatuses[p.code] = { status: 'Officially Restricted', excerpt: snippet.slice(0, 260) };
      }
    }

    const result: ParsedTrafficPdfResult = {
      reachable: true,
      advisoryDateStr,
      corridorStatuses,
    };
    trafficPdfCache = { expiresAtMs: nowMs + TRAFFIC_PDF_CACHE_TTL_MS, result };
    return result;
  } catch {
    const fail: ParsedTrafficPdfResult = { reachable: false, advisoryDateStr: null, corridorStatuses: {} };
    trafficPdfCache = { expiresAtMs: nowMs + TRAFFIC_PDF_CACHE_TTL_MS, result: fail };
    return fail;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchOpenMeteoHourlyBatch(batch: LandslideRecord[]) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const lats = batch.map((r) => r.latitude.toFixed(4)).join(',');
    const lons = batch.map((r) => r.longitude.toFixed(4)).join(',');
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}` +
      `&current=soil_moisture_0_to_7cm,precipitation` +
      `&hourly=precipitation,soil_moisture_0_to_7cm` +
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
  } finally {
    clearTimeout(timeout);
  }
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

import { resolveWithPersistentSwrCache } from '@/lib/telemetry/persistent-telemetry-cache';

let cachedLandslidePayload: { expiresAtMs: number; payload: LandslideIntelligencePayload } | null = null;
const PAYLOAD_CACHE_TTL_MS = 60 * 1000;

export async function buildLandslideIntelligencePayload(options?: {
  forceRefresh?: boolean;
}): Promise<LandslideIntelligencePayload> {
  return resolveWithPersistentSwrCache<LandslideIntelligencePayload>({
    key: 'landslides',
    freshTtlMs: PAYLOAD_CACHE_TTL_MS,
    maxStaleWindowMs: 20 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) =>
      Boolean(p && p.success && p.telemetryStatus !== 'UNAVAILABLE' && !p.meta?.isFallback),
    compute: () => computeLandslideIntelligenceUncached(options),
  });
}

async function computeLandslideIntelligenceUncached(options?: {
  forceRefresh?: boolean;
}): Promise<LandslideIntelligencePayload> {
  const now = new Date();
  const nowMs = now.getTime();
  if (!options?.forceRefresh && cachedLandslidePayload && cachedLandslidePayload.expiresAtMs > nowMs) {
    return cachedLandslidePayload.payload;
  }

  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const mid = Math.ceil(landslideData.length / 2);
  const batchA = landslideData.slice(0, mid);
  const batchB = landslideData.slice(mid);

  const [weatherResults, sachetResult, trafficPdfResult] = await Promise.all([
    Promise.all([fetchOpenMeteoHourlyBatch(batchA), fetchOpenMeteoHourlyBatch(batchB)])
      .then(([a, b]) => [...a, ...b])
      .catch((err) => {
        console.warn('[Landslides Engine] Open-Meteo batch unavailable:', err?.message);
        return null;
      }),
    fetchVerifiedJkLadakhSachetAlerts({ domain: 'landslide', forceRefresh: options?.forceRefresh }),
    probeJkTrafficPoliceAdvisoryPdf(),
  ]);

  const enhancedRecords: LandslideRecord[] = landslideData.map((record, index) => {
    const locData = weatherResults ? weatherResults[index] : null;
    const hourly = locData?.hourly;
    const current = locData?.current;

    const validNowIdx = hourly?.time ? findHourlyValidIndex(hourly.time, nowMs) : -1;

    const precip24h =
      validNowIdx >= 0 ? sumHourlySlice(hourly?.precipitation, validNowIdx - 23, validNowIdx + 1) : null;
    const precip72h =
      validNowIdx >= 0 ? sumHourlySlice(hourly?.precipitation, validNowIdx - 71, validNowIdx + 1) : null;
    const forecastPrecip24h =
      validNowIdx >= 0 ? sumHourlySlice(hourly?.precipitation, validNowIdx + 1, validNowIdx + 25) : null;

    const rawMoisture =
      safeFinite(current?.soil_moisture_0_to_7cm) ??
      (validNowIdx >= 0 && Array.isArray(hourly?.soil_moisture_0_to_7cm)
        ? safeFinite(hourly.soil_moisture_0_to_7cm[validNowIdx])
        : null);
    const soilMoisture = roundNullable(rawMoisture, 3);

    const hasTelemetry = precip24h !== null || precip72h !== null || soilMoisture !== null;
    if (!hasTelemetry) {
      return {
        ...record,
        live_soil_moisture: null,
        live_precipitation_24h: null,
        live_precipitation_72h: null,
        live_forecast_precip_24h: null,
        live_risk_level: 'Monitoring Unavailable',
        dominant_trigger: 'Telemetry Offline — Static Geological Susceptibility Only',
        last_updated: null,
        telemetryStatus: 'UNAVAILABLE',
      };
    }

    const p24 = precip24h ?? 0;
    const p72 = precip72h ?? 0;
    const f24 = forecastPrecip24h ?? 0;
    const sm = soilMoisture ?? 0.28;

    const susceptibility = String(record.susceptibility_class || record.risk_level || 'Moderate');
    const isHighSusceptibility =
      susceptibility === 'Very High' || susceptibility === 'Critical' || susceptibility === 'High';
    const isLowSusceptibility = susceptibility === 'Low';

    const highRainThreshold72h = isHighSusceptibility ? 28 : isLowSusceptibility ? 50 : 38;
    const highRainThreshold24h = isHighSusceptibility ? 18 : isLowSusceptibility ? 35 : 25;
    const modRainThreshold72h = isHighSusceptibility ? 12 : isLowSusceptibility ? 25 : 16;
    const modRainThreshold24h = isHighSusceptibility ? 8 : isLowSusceptibility ? 16 : 10;

    const isHighSaturation = sm >= (isHighSusceptibility ? 0.35 : 0.40);
    const isExtreme24hRule = p24 >= 50 || (isHighSusceptibility && (p24 >= 22 || p72 >= 35));
    const isExtremePrecip = p72 >= highRainThreshold72h || p24 >= highRainThreshold24h || f24 >= 25;
    const isModeratePrecip = p72 >= modRainThreshold72h || p24 >= modRainThreshold24h || f24 >= 12;

    let nowcastLevel: NowcastHazardLevel = 'Low';
    let triggerDesc = 'NWP Screening: Below Rainfall Trigger Threshold';

    if (isExtreme24hRule || (isHighSaturation && isExtremePrecip) || (isHighSusceptibility && p72 >= 42)) {
      nowcastLevel = 'High';
      triggerDesc =
        p24 >= 50
          ? `Extreme 24h Precipitation (${p24} mm) on ${susceptibility} Susceptibility Slope`
          : `Heavy 72h Precipitation (${p72} mm) + Saturated Root-Zone Soil (${sm.toFixed(2)} m³/m³)`;
    } else if (isModeratePrecip || (isHighSaturation && p72 >= 5 && !isLowSusceptibility)) {
      nowcastLevel = 'Moderate';
      triggerDesc = isModeratePrecip
        ? `Moderate 72h Precipitation (${p72} mm) on ${susceptibility} Susceptibility Terrain`
        : `Elevated Root-Zone Soil Moisture (${sm.toFixed(2)} m³/m³) + Antecedent Rain`;
    }

    return {
      ...record,
      live_soil_moisture: soilMoisture,
      live_precipitation_24h: precip24h,
      live_precipitation_72h: precip72h,
      live_forecast_precip_24h: forecastPrecip24h,
      live_risk_level: nowcastLevel,
      dominant_trigger: triggerDesc,
      last_updated: `Open-Meteo Hourly NWP (${timeStr})`,
      telemetryStatus: 'MODEL_SCREENING',
    };
  });

  // Reconcile all 6 Strategic Highway Corridors across:
  //   (A) Live J&K Traffic Police PDF parse (when reachable)
  //   (B) Time-valid Verified Official Corridor Advisory Ledger (auto-expires at validUntil)
  //   (C) Live NDMA SACHET CAP warnings & High-Nowcast watershed triggers
  let anyTimeValidOfficialLedger = false;

  const liveCorridors: RoadCorridor[] = roadCorridorsData.map((corridor) => {
    const ledgerEntry = VERIFIED_CORRIDOR_ADVISORY_LEDGER.find((e) => e.corridorId === corridor.id);
    const ledgerValid =
      ledgerEntry !== undefined &&
      Number.isFinite(Date.parse(ledgerEntry.validUntil)) &&
      Date.parse(ledgerEntry.validUntil) > nowMs;

    if (ledgerValid) anyTimeValidOfficialLedger = true;

    const livePdfHit = trafficPdfResult.corridorStatuses[corridor.highwayCode];
    const corridorDistricts = CORRIDOR_DISTRICTS[corridor.highwayCode] || [];
    const matchingCapAlerts: VerifiedSachetCapAlert[] =
      corridor.scope !== 'Transboundary / Extended'
        ? sachetResult.alerts.filter((a) =>
            a.districts.some((d) =>
              corridorDistricts.some((cd) => cd.toLowerCase() === d.toLowerCase())
            )
          )
        : [];

    const codePrefix = corridor.highwayCode.split(' ')[0];
    const corridorZones = enhancedRecords.filter(
      (r) =>
        r.road_affected.includes(codePrefix) ||
        r.highway_corridor.includes(codePrefix) ||
        (corridor.highwayCode === 'NH-244 (Sinthan)' && /sinthan|nh-?244/i.test(r.road_affected + ' ' + r.name))
    );
    const highRunoffZonesCount = corridorZones.filter((z) => z.live_risk_level === 'High').length;
    const peak72hMm = corridorZones.reduce(
      (mx, z) => Math.max(mx, z.live_precipitation_72h ?? 0),
      0
    );

    let updated: RoadCorridor = {
      ...corridor,
      lastUpdated: `Synchronized (${timeStr})`,
      environmentalSusceptibilityNotice:
        highRunoffZonesCount > 0
          ? `${highRunoffZonesCount} monitored cut-slope zone(s) along ${corridor.highwayCode} exceed High Runoff / Saturation thresholds (peak 72h precip: ${peak72hMm.toFixed(1)} mm). Confirm road status with TCU before transit.`
          : 'Modeled root-zone moisture within seasonal baseline; high-altitude freeze-thaw rockfall precautions apply.',
    };

    if (livePdfHit) {
      updated = {
        ...updated,
        operationalStatus: livePdfHit.status,
        verificationStatus: 'Authenticated Official Notice',
        officialNoticeReference: `TPHQ J&K Live PDF (${trafficPdfResult.advisoryDateStr || 'Current'})`,
        officialSourceUrl: 'https://trafficpolice.jk.gov.in/documents/Advisory/ADVISORY.pdf',
        lastOfficialConfirmation: `Auto-extracted from J&K Traffic Police ADVISORY.pdf (${timeStr})`,
        activeAdvisory: livePdfHit.excerpt,
      };
    } else if (ledgerValid && ledgerEntry) {
      updated = {
        ...updated,
        operationalStatus: ledgerEntry.operationalStatus,
        verificationStatus: ledgerEntry.verificationStatus,
        officialNoticeReference: ledgerEntry.officialNoticeReference,
        officialSourceUrl: ledgerEntry.officialSourceUrl,
        validUntil: ledgerEntry.validUntil,
        lastOfficialConfirmation: ledgerEntry.lastOfficialConfirmation,
        activeAdvisory: ledgerEntry.activeAdvisory,
        reportedIncidents: [...ledgerEntry.reportedIncidents],
      };
    } else if (ledgerEntry) {
      updated = {
        ...updated,
        operationalStatus: 'Official Advisory Expired',
        verificationStatus: 'Current Status Not Independently Verified',
        lastOfficialConfirmation: `Prior circular expired (${ledgerEntry.validUntil}); awaiting next TPHQ PDF`,
      };
    }

    // Inject active NDMA SACHET CAP movement-suspension / hazard warnings into Layer 2 incidents if not already covered
    if (matchingCapAlerts.length > 0) {
      const topCap = matchingCapAlerts[0];
      const hasRealIncidents = updated.reportedIncidents.some(
        (inc) => inc.verificationStatus === 'Confirmed by Authority'
      );
      const capIncident = {
        id: `cap-corr-${corridor.id}-${topCap.identifier}`,
        incidentType: /\bavalanche|snow\b/i.test(topCap.event + ' ' + topCap.title)
          ? ('Snow & Avalanche Blockage' as const)
          : ('Landslide Debris' as const),
        locationSector: `${topCap.district} Pass / Slope Belt`,
        chainage: topCap.altitudeMeters ? `Above ${topCap.altitudeMeters} m ASL` : 'District Corridor',
        reportedTime: `Active CAP Warning (Expires ${topCap.expiresIso ? new Date(topCap.expiresIso).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '24h'})`,
        verificationStatus: 'Confirmed by Authority' as const,
        description: `${topCap.title}${topCap.instruction ? ` — Directive: ${topCap.instruction}` : ''}`,
        source: topCap.issuingAuthority,
      };

      if (!hasRealIncidents) {
        updated = {
          ...updated,
          reportedIncidents: [capIncident],
        };
      }
    }

    return updated;
  });

  // Build Official Bulletins list: non-expired static Traffic Police bulletins + live NDMA SACHET CAP warnings
  const nonExpiredStaticBulletins = officialBulletinsData.filter((b) => {
    const exp = Date.parse(b.validUntil);
    return Number.isFinite(exp) && exp > nowMs;
  });

  const kashmirValleyDistricts = new Set([
    'Srinagar', 'Ganderbal', 'Budgam', 'Anantnag', 'Kulgam',
    'Pulwama', 'Shopian', 'Baramulla', 'Bandipora', 'Kupwara',
  ]);

  const liveCapBulletins: OfficialBulletin[] = sachetResult.alerts.map((a) => {
    const isKashmirCore =
      a.districts.length > 0 && a.districts.every((d) => kashmirValleyDistricts.has(d));
    return {
      id: `cap-${a.identifier}`,
      bulletinNumber: a.identifier,
      issuingAuthority: 'KEW Portal Warning System',
      region: a.areaDesc || a.district || 'Jammu & Kashmir / Ladakh',
      scope: isKashmirCore ? 'Kashmir Core' : 'Trans-Divisional',
      warningLevel:
        a.dangerLevel === 'Critical' || a.dangerLevel === 'High'
          ? 'Warning'
          : a.dangerLevel === 'Moderate'
          ? 'Watch'
          : 'Advisory',
      issuedAt: a.sentIso || a.pubDate,
      validUntil: a.expiresIso || new Date(nowMs + 12 * 3600 * 1000).toISOString(),
      affectedDistricts: a.districts,
      headline: a.title,
      actionGuidance:
        a.instruction ||
        a.description ||
        'Suspend non-essential mountain highway travel and verify road clearance with Traffic Control Units (TCU).',
      sourceUrl: a.link,
      verifiedOfficial: true,
    };
  });

  const combinedBulletins = [...nonExpiredStaticBulletins, ...liveCapBulletins];

  const anyAvailable = enhancedRecords.some((r) => r.telemetryStatus === 'MODEL_SCREENING');
  const highNowcastCount = enhancedRecords.filter((r) => r.live_risk_level === 'High').length;
  const highSusceptibilityCount = enhancedRecords.filter(
    (r) => r.risk_level === 'Very High' || r.risk_level === 'High'
  ).length;
  const closedCorridorsCount = liveCorridors.filter(
    (c) => c.operationalStatus === 'Officially Closed' || c.operationalStatus === 'Blocked - Debris Clearing'
  ).length;
  const unverifiedCorridorsCount = liveCorridors.filter(
    (c) =>
      c.operationalStatus === 'Status Unknown / Unverified' ||
      c.operationalStatus === 'Official Advisory Expired' ||
      c.verificationStatus === 'Current Status Not Independently Verified'
  ).length;
  const criticalCorridorAlerts = liveCorridors.filter(
    (c) => c.operationalStatus !== 'Officially Open' && c.operationalStatus !== 'Open - Normal Flow'
  ).length;
  const activeOfficialBulletins = combinedBulletins.filter(
    (b) => b.warningLevel === 'Warning' || b.warningLevel === 'Watch'
  ).length;

  const trafficPolicePortalStatus: LandslideSummaryPayload['trafficPolicePortalStatus'] =
    Object.keys(trafficPdfResult.corridorStatuses).length > 0
      ? 'Live PDF Parsed'
      : anyTimeValidOfficialLedger
      ? 'Time-Valid Official Circular'
      : 'Geo-Fenced / Timeout';

  const payload: LandslideIntelligencePayload = {
    success: true,
    telemetryStatus: anyAvailable ? 'MODEL_SCREENING' : 'UNAVAILABLE',
    records: enhancedRecords,
    roadCorridors: liveCorridors,
    officialBulletins: combinedBulletins,
    summary: {
      totalMonitoredZones: enhancedRecords.length,
      activeCorridorsCount: liveCorridors.length,
      closedCorridorsCount,
      unverifiedCorridorsCount,
      officialWarningsCount: activeOfficialBulletins,
      highSusceptibilityCount,
      highNowcastCount,
      criticalCorridorAlerts,
      sachetFeedStatus: sachetResult.status,
      trafficPolicePortalStatus,
      lastTelemetrySync: anyAvailable ? `Open-Meteo Hourly NWP (${timeStr})` : 'UNAVAILABLE',
    },
    meta: {
      sources: [
        'Traffic Police Headquarters J&K (Official Daily Traffic Plan & Advisory — ADVISORY.pdf)',
        'Automated Common Alerting Protocol (CAP 1.2) Regional Hazard Warning Stream',
        'Geological Survey of India (GSI Bhusanket Published Susceptibility Reference)',
        'Open-Meteo Hourly Precipitation & Root-Zone Soil Moisture (0–7 cm) NWP Screening (~9–11 km)',
      ],
      modelClassification:
        'Open-Meteo Hourly NWP Precipitation & Root-Zone Soil Moisture Screening Heuristic (Decoupled from Official Highway Closures)',
      citation: 'Kashmir EcoWatch Landslide Susceptibility, Highway Safety & CAP Synthesis',
      isFallback: !anyAvailable,
      timestamp: now.toISOString(),
    },
  };

  if (anyAvailable || sachetResult.status === 'Connected') {
    cachedLandslidePayload = {
      expiresAtMs: nowMs + PAYLOAD_CACHE_TTL_MS,
      payload,
    };
  }

  return payload;
}

export function buildFallbackLandslidePayload(): LandslideIntelligencePayload {
  const snapshot = getInitialLandslideSnapshot();
  const nowIso = new Date().toISOString();
  const sanitizedRecords: LandslideRecord[] = snapshot.records.map((r) => ({
    ...r,
    live_soil_moisture: null,
    live_precipitation_24h: null,
    live_precipitation_72h: null,
    live_forecast_precip_24h: null,
    live_risk_level: 'Monitoring Unavailable',
    last_updated: null,
    telemetryStatus: 'UNAVAILABLE',
  }));
  const closedCorridorsCount = snapshot.roadCorridors.filter(
    (c) => c.operationalStatus === 'Officially Closed'
  ).length;
  const unverifiedCorridorsCount = snapshot.roadCorridors.filter(
    (c) =>
      c.operationalStatus === 'Status Unknown / Unverified' ||
      c.operationalStatus === 'Official Advisory Expired'
  ).length;

  return {
    success: true,
    telemetryStatus: 'UNAVAILABLE',
    records: sanitizedRecords,
    roadCorridors: snapshot.roadCorridors,
    officialBulletins: snapshot.officialBulletins,
    summary: {
      ...snapshot.summary,
      closedCorridorsCount,
      unverifiedCorridorsCount,
      highNowcastCount: 0,
      sachetFeedStatus: 'Unreachable',
      trafficPolicePortalStatus: closedCorridorsCount > 0 ? 'Time-Valid Official Circular' : 'Geo-Fenced / Timeout',
      lastTelemetrySync: 'UNAVAILABLE',
    },
    meta: {
      sources: ['GSI Bhusanket Static Susceptibility Inventory', 'J&K Traffic Police Time-Valid Circular'],
      modelClassification: 'Telemetry Offline — Static Geological Susceptibility Baseline Only',
      citation: 'Kashmir EcoWatch Landslide Susceptibility Synthesis',
      isFallback: true,
      timestamp: nowIso,
    },
  };
}
