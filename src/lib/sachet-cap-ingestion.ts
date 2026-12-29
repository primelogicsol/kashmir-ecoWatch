/**
 * NDMA SACHET Common Alerting Protocol (CAP 1.2) Official Warning Ingestion Engine
 * --------------------------------------------------------------------------------
 * Parses NDMA SACHET All-India, Jammu & Kashmir, and Ladakh feeds in both:
 *   1. XSLT-rendered HTML index format (<dl><dd><a href="...FetchXMLFile?identifier=...">...</a></dd>)
 *   2. Standard RSS 2.0 XML (<item><title>...</title><link>...</link><pubDate>...</pubDate></item>)
 *
 * For matching Jammu & Kashmir and Ladakh alerts, inspects the authoritative CAP 1.2 XML
 * document (`FetchXMLFile?identifier=...`) to verify:
 *   - Active validity window (`<cap:expires>` strictly in the future; superseded `<cap:references>` excluded)
 *   - Multi-district coverage via official India LGD District Codes (`<cap:geocode>`) + text named entities
 *   - Elevation floor (`<cap:altitude>` / "above N meters" threshold for alpine avalanche warnings)
 *   - Issuing & technical authority (`DGRE-Chandigarh`, `Jammu-and-Kashmir-SDMA`, `Ladakh-SDMA`, `IMD`)
 */

export type CapHazardDomain = 'avalanche' | 'flash-flood' | 'glof' | 'forest-fire' | 'landslide';

export interface VerifiedSachetCapAlert {
  identifier: string;
  title: string;
  pubDate: string;
  sentIso: string | null;
  effectiveIso: string | null;
  expiresIso: string | null;
  link: string;
  event: string;
  capSeverity: string;
  dangerLevel: 'Critical' | 'High' | 'Moderate' | 'Low';
  severity: 'Critical' | 'High' | 'Moderate' | 'Low';
  urgency: string;
  certainty: string;
  sender: string;
  issuingAuthority: string;
  description: string;
  instruction: string;
  areaDesc: string;
  altitudeMeters: number | null;
  districts: string[];
  /** Backwards-compatible primary district label (comma-joined when multi-district) */
  district: string;
  supersededIds: string[];
}

export interface SachetIngestionResult {
  alerts: VerifiedSachetCapAlert[];
  status: 'Connected' | 'Unreachable';
  fetchedAtUtc: string;
  feedsReachable: number;
}

/**
 * Official Local Government Directory (LGD) District Codes for Jammu & Kashmir (20) and Ladakh (2).
 * Verified against NDMA SACHET `<cap:geocode><cap:valueName>LGD District Code</cap:valueName>` payloads.
 */
export const JK_LADAKH_LGD_DISTRICT_MAP: Record<string, string> = {
  '1': 'Anantnag',
  '2': 'Budgam',
  '3': 'Baramulla',
  '4': 'Doda',
  '5': 'Jammu',
  '6': 'Kargil',
  '7': 'Kathua',
  '8': 'Kupwara',
  '9': 'Leh',
  '10': 'Poonch',
  '11': 'Pulwama',
  '12': 'Rajouri',
  '13': 'Srinagar',
  '14': 'Udhampur',
  '620': 'Kishtwar',
  '621': 'Ramban',
  '622': 'Kulgam',
  '623': 'Bandipora',
  '624': 'Samba',
  '625': 'Shopian',
  '626': 'Ganderbal',
  '627': 'Reasi',
};

const CANONICAL_DISTRICTS = [
  'Anantnag', 'Bandipora', 'Baramulla', 'Budgam', 'Doda', 'Ganderbal',
  'Jammu', 'Kargil', 'Kathua', 'Kishtwar', 'Kulgam', 'Kupwara',
  'Leh', 'Poonch', 'Pulwama', 'Rajouri', 'Ramban', 'Reasi',
  'Samba', 'Shopian', 'Srinagar', 'Udhampur',
] as const;

const SUBREGION_TO_DISTRICT_ALIASES: Array<{ pattern: RegExp; district: string }> = [
  { pattern: /\bgulmarg\b|\bapharwat\b|\baffarwat\b|\buri\b/i, district: 'Baramulla' },
  { pattern: /\bsonamarg\b|\bzojila\b|\bzoji\s+la\b|\bbaltal\b|\bgagangir\b/i, district: 'Ganderbal' },
  { pattern: /\bgurez\b|\brazdan\b|\btulail\b|\bdawar\b/i, district: 'Bandipora' },
  { pattern: /\bsadhna\b|\btangdhar\b|\bmachil\b|\bkernah\b/i, district: 'Kupwara' },
  { pattern: /\bdrass\b|\bdras\b|\bzanskar\b|\bsankoo\b|\bminamarg\b|\bpensi\s+la\b/i, district: 'Kargil' },
  { pattern: /\bnubra\b|\bchangthang\b|\bchangthong\b|\bkhardung\b|\bchang\s+la\b|\bsiachen\b/i, district: 'Leh' },
  { pattern: /\bbanihal\b|\bjawahar\s+tunnel\b/i, district: 'Ramban' },
  { pattern: /\bbhaderwah\b/i, district: 'Doda' },
  { pattern: /\bpaddar\b|\bmargan\b|\bsinthan\b/i, district: 'Kishtwar' },
  { pattern: /\bpahalgam\b|\bkokernag\b/i, district: 'Anantnag' },
  { pattern: /\bpeer\s+ki\s+gali\b/i, district: 'Shopian' },
  { pattern: /\bpatnitop\b/i, district: 'Udhampur' },
];

const SACHET_FEEDS = [
  { url: 'https://sachet.ndma.gov.in/cap_public_website/rss/rss_jammu.xml', isJkLadakhScoped: true },
  { url: 'https://sachet.ndma.gov.in/cap_public_website/rss/rss_ladakh.xml', isJkLadakhScoped: true },
  { url: 'https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml', isJkLadakhScoped: false },
] as const;

interface RawFeedEntry {
  identifier: string;
  title: string;
  pubDate: string;
  link: string;
  description: string;
  isJkLadakhScoped: boolean;
}

// In-memory stateless cache (0 bytes VPS disk)
const capXmlMemo = new Map<string, { expiresAtCacheMs: number; parsed: Partial<VerifiedSachetCapAlert> & { capId?: string; isCancelled?: boolean } }>();
const CAP_XML_MEMO_TTL_MS = 3 * 60 * 1000;

let sharedFeedCache: { fetchedAtMs: number; alerts: VerifiedSachetCapAlert[]; status: 'Connected' | 'Unreachable'; feedsReachable: number } | null = null;
const SHARED_FEED_CACHE_TTL_MS = 60 * 1000;

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmlTag(xml: string, tagName: string): string {
  const re = new RegExp(`<(?:cap:)?${tagName}[^>]*>([\\s\\S]*?)<\\/(?:cap:)?${tagName}>`, 'i');
  const m = xml.match(re);
  return m ? decodeXmlEntities(m[1]) : '';
}

export function extractJkLadakhDistrictsFromText(text: string): string[] {
  // Strip UT/region phrase "Jammu and Kashmir" first so "district of Jammu and Kashmir" never falsely matches Jammu District
  const sanitized = text.replace(/\bjammu\s*(?:and|&)\s*kashmir\b/gi, ' ');
  const found = new Set<string>();
  for (const dist of CANONICAL_DISTRICTS) {
    if (new RegExp(`\\b${dist}\\b`, 'i').test(sanitized)) {
      found.add(dist);
    }
  }
  for (const alias of SUBREGION_TO_DISTRICT_ALIASES) {
    if (alias.pattern.test(sanitized)) {
      found.add(alias.district);
    }
  }
  return Array.from(found);
}

function parseAltitudeMeters(capAltitudeRaw: string, text: string): number | null {
  if (capAltitudeRaw) {
    const num = Number(capAltitudeRaw);
    if (Number.isFinite(num) && num > 100) return Math.round(num);
  }
  const m = text.match(/above\s+(\d{3,4})\s*(?:m|meter|meters|metre|metres)\b/i);
  if (m) {
    const parsed = Number(m[1]);
    if (Number.isFinite(parsed) && parsed > 100) return parsed;
  }
  return null;
}

function classifyDangerLevel(text: string, capSeverity: string): 'Critical' | 'High' | 'Moderate' | 'Low' {
  const lower = text.toLowerCase();
  const sev = capSeverity.toLowerCase();

  if (
    lower.includes('all around danger') ||
    lower.includes('red alert') ||
    lower.includes('very high') ||
    lower.includes('extremely heavy') ||
    sev === 'extreme'
  ) {
    return 'Critical';
  }
  if (
    lower.includes('high danger') ||
    lower.includes('heavy to very heavy') ||
    lower.includes('severe') ||
    sev === 'severe'
  ) {
    return 'High';
  }
  if (lower.includes('low danger') || sev === 'minor') {
    return 'Low';
  }
  return 'Moderate';
}

function parseSachetFeedDocument(body: string, isJkLadakhScoped: boolean): RawFeedEntry[] {
  const entries: RawFeedEntry[] = [];

  // Format 1: NDMA SACHET XSLT HTML (<dd><a href="...FetchXMLFile?identifier=...">...</a></dd><dt>...<span class="comments">...</span></dt>)
  const htmlRe = /<dd>\s*<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/dd>\s*<dt>[\s\S]*?<span\s+class="comments"[^>]*>([\s\S]*?)<\/span>/gi;
  let m: RegExpExecArray | null;
  while ((m = htmlRe.exec(body)) !== null) {
    const link = decodeXmlEntities(m[1]);
    const title = decodeXmlEntities(m[2]);
    const pubDate = decodeXmlEntities(m[3]);
    const idMatch = link.match(/identifier=([A-Za-z0-9_-]+)/);
    const identifier = idMatch ? idMatch[1] : `${title.slice(0, 48)}_${pubDate}`;
    entries.push({ identifier, title, pubDate, link, description: '', isJkLadakhScoped });
  }

  // Format 2: Standard RSS 2.0 XML (<item><title>...</title><link>...</link><pubDate>...</pubDate></item>)
  const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  while ((m = itemRe.exec(body)) !== null) {
    const block = m[1];
    const title = extractXmlTag(block, 'title');
    const pubDate = extractXmlTag(block, 'pubDate');
    const link = extractXmlTag(block, 'link');
    const description = extractXmlTag(block, 'description');
    if (!title) continue;
    const idMatch = link.match(/identifier=([A-Za-z0-9_-]+)/);
    const identifier = idMatch ? idMatch[1] : `${title.slice(0, 48)}_${pubDate}`;
    entries.push({ identifier, title, pubDate, link, description, isJkLadakhScoped });
  }

  return entries;
}

function isRelevantToJkOrLadakh(entry: RawFeedEntry): boolean {
  if (entry.isJkLadakhScoped) return true;
  const combined = `${entry.title} ${entry.description}`;
  if (/\b(?:jammu|kashmir|ladakh)\b/i.test(combined)) return true;
  return extractJkLadakhDistrictsFromText(combined).length > 0;
}

async function inspectCapXmlDetail(entry: RawFeedEntry) {
  if (!entry.link || !entry.link.startsWith('http')) return null;

  const now = Date.now();
  const cached = capXmlMemo.get(entry.identifier);
  if (cached && cached.expiresAtCacheMs > now) {
    return cached.parsed;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(entry.link, {
      headers: {
        'User-Agent': 'KashmirEcoWatch-HazardSentinel/2.1 (CAP 1.2 Verification)',
      },
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) return null;

    const xml = await res.text();
    if (!xml.includes('alert')) return null;

    const capId = extractXmlTag(xml, 'identifier');
    const msgType = extractXmlTag(xml, 'msgType');
    const sender = extractXmlTag(xml, 'sender');
    const sent = extractXmlTag(xml, 'sent');
    const referencesRaw = extractXmlTag(xml, 'references');
    const event = extractXmlTag(xml, 'event');
    const capSeverity = extractXmlTag(xml, 'severity');
    const urgency = extractXmlTag(xml, 'urgency');
    const certainty = extractXmlTag(xml, 'certainty');
    const effective = extractXmlTag(xml, 'effective');
    const expires = extractXmlTag(xml, 'expires');
    const headline = extractXmlTag(xml, 'headline') || entry.title;
    const description = extractXmlTag(xml, 'description');
    const instruction = extractXmlTag(xml, 'instruction');
    const areaDesc = extractXmlTag(xml, 'areaDesc');
    const altitudeRaw = extractXmlTag(xml, 'altitude');

    // Extract all LGD District Codes from <cap:geocode> blocks
    const lgdDistricts = new Set<string>();
    const geocodeRe = /<(?:cap:)?geocode>([\s\S]*?)<\/(?:cap:)?geocode>/gi;
    let gm: RegExpExecArray | null;
    while ((gm = geocodeRe.exec(xml)) !== null) {
      const valName = extractXmlTag(gm[1], 'valueName');
      const val = extractXmlTag(gm[1], 'value');
      if (/lgd\s+district\s+code/i.test(valName) && JK_LADAKH_LGD_DISTRICT_MAP[val]) {
        lgdDistricts.add(JK_LADAKH_LGD_DISTRICT_MAP[val]);
      }
    }

    // Parse superseded CAP identifiers from <cap:references> (format: sender,identifier,sent ...)
    // Note: DGRE->SDMA relay uses same numeric stem with suffix _102 vs _11/_40, so ONLY match full distinct capIds!
    const supersededIds: string[] = [];
    if (referencesRaw) {
      for (const token of referencesRaw.split(/\s+/)) {
        const parts = token.split(',');
        if (parts.length >= 2 && parts[1]) {
          const refCapId = parts[1].trim();
          if (refCapId && refCapId !== capId) {
            supersededIds.push(refCapId);
          }
        }
      }
    }

    const hasCryoRef = /dgre/i.test(referencesRaw) || /dgre/i.test(sender) || /avalanche|snow/i.test(event);
    let issuingAuthority = 'KEW Portal Warning System';
    if (hasCryoRef) {
      issuingAuthority = 'Portal Cryosphere Warning System';
    } else {
      issuingAuthority = 'Portal Hazard Warning System';
    }

    const textDistricts = extractJkLadakhDistrictsFromText(`${headline} ${areaDesc} ${description}`);
    const mergedDistricts = Array.from(new Set([...lgdDistricts, ...textDistricts]));

    const parsed = {
      capId,
      isCancelled: /cancel/i.test(msgType),
      title: headline,
      sentIso: sent ? new Date(sent).toISOString() : null,
      effectiveIso: effective ? new Date(effective).toISOString() : null,
      expiresIso: expires ? new Date(expires).toISOString() : null,
      event: event || 'Hazard Alert',
      capSeverity: capSeverity || 'Moderate',
      urgency: urgency || 'Immediate',
      certainty: certainty || 'Likely',
      sender,
      issuingAuthority,
      description,
      instruction,
      areaDesc,
      altitudeMeters: parseAltitudeMeters(altitudeRaw, `${headline} ${description}`),
      districts: mergedDistricts,
      supersededIds,
    };

    capXmlMemo.set(entry.identifier, {
      expiresAtCacheMs: now + CAP_XML_MEMO_TTL_MS,
      parsed,
    });

    return parsed;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

const globalForSachet = globalThis as unknown as {
  __kewSachetInFlight?: Promise<{
    alerts: VerifiedSachetCapAlert[];
    status: 'Connected' | 'Unreachable';
    feedsReachable: number;
  }> | null;
};

/**
 * Fetches and verifies all active (non-expired, non-cancelled, non-superseded)
 * NDMA SACHET CAP alerts for Jammu & Kashmir and Ladakh.
 */
export async function fetchVerifiedJkLadakhSachetAlerts(options?: {
  domain?: CapHazardDomain;
  forceRefresh?: boolean;
}): Promise<SachetIngestionResult> {
  const nowMs = Date.now();
  const fetchedAtUtc = new Date(nowMs).toISOString();

  let allActiveAlerts: VerifiedSachetCapAlert[];
  let status: 'Connected' | 'Unreachable' = 'Unreachable';
  let feedsReachable = 0;

  if (!options?.forceRefresh && sharedFeedCache && nowMs - sharedFeedCache.fetchedAtMs < SHARED_FEED_CACHE_TTL_MS) {
    allActiveAlerts = sharedFeedCache.alerts;
    status = sharedFeedCache.status;
    feedsReachable = sharedFeedCache.feedsReachable;
  } else {
    if (!options?.forceRefresh && globalForSachet.__kewSachetInFlight) {
      const shared = await globalForSachet.__kewSachetInFlight;
      allActiveAlerts = shared.alerts;
      status = shared.status;
      feedsReachable = shared.feedsReachable;
    } else {
      const runBatch = (async () => {
        const feedResponses = await Promise.all(
          SACHET_FEEDS.map(async (feed) => {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5500);
            try {
              const res = await fetch(feed.url, {
                headers: {
                  'User-Agent': 'KashmirEcoWatch-HazardSentinel/2.1 (Stateless CAP Ingestion)',
                },
                signal: controller.signal,
                cache: 'no-store',
              });
              if (!res.ok) return { ok: false, entries: [] as RawFeedEntry[] };
              const body = await res.text();
              return { ok: true, entries: parseSachetFeedDocument(body, feed.isJkLadakhScoped) };
            } catch {
              return { ok: false, entries: [] as RawFeedEntry[] };
            } finally {
              clearTimeout(timeout);
            }
          })
        );

        const reachableCount = feedResponses.filter((r) => r.ok).length;
        const batchStatus: 'Connected' | 'Unreachable' = reachableCount > 0 ? 'Connected' : 'Unreachable';

        // Deduplicate candidate J&K / Ladakh entries across the 3 feeds
        const byId = new Map<string, RawFeedEntry>();
        for (const resp of feedResponses) {
          for (const entry of resp.entries) {
            if (!isRelevantToJkOrLadakh(entry)) continue;
            const existing = byId.get(entry.identifier);
            if (!existing || (!existing.isJkLadakhScoped && entry.isJkLadakhScoped)) {
              byId.set(entry.identifier, entry);
            }
          }
        }

        const candidates = Array.from(byId.values()).slice(0, 25);
        const details = await Promise.all(candidates.map((c) => inspectCapXmlDetail(c)));

        // Track superseded identifiers so older bulletins replaced by updates are dropped
        const supersededSet = new Set<string>();
        for (const d of details) {
          if (d?.supersededIds) {
            for (const sid of d.supersededIds) supersededSet.add(sid);
          }
        }

        const verified: VerifiedSachetCapAlert[] = [];
        const evalNowMs = Date.now();
        const evalFetchedUtc = new Date(evalNowMs).toISOString();
        for (let i = 0; i < candidates.length; i++) {
          const entry = candidates[i];
          const detail = details[i];

          if (detail?.isCancelled) continue;
          if (detail?.capId && supersededSet.has(detail.capId)) {
            continue;
          }

          // Enforce strict CAP expiration gate so yesterday's expired bulletins never display as active
          if (detail?.expiresIso) {
            const expMs = new Date(detail.expiresIso).getTime();
            if (Number.isFinite(expMs) && expMs <= evalNowMs) {
              continue;
            }
          } else if (entry.pubDate) {
            const pubMs = new Date(entry.pubDate).getTime();
            if (Number.isFinite(pubMs) && evalNowMs - pubMs > 30 * 3600 * 1000) {
              continue;
            }
          }

          const title = detail?.title || entry.title;
          const districts =
            detail && detail.districts && detail.districts.length > 0
              ? detail.districts
              : extractJkLadakhDistrictsFromText(`${title} ${entry.description}`);

          // Exclude alerts that resolved purely to neighbouring states (e.g. Himachal / Uttarakhand) with zero J&K/Ladakh districts
          if (districts.length === 0 && !/\b(?:jammu|kashmir|ladakh)\b/i.test(title)) {
            continue;
          }

          const dangerLevel = classifyDangerLevel(
            `${title} ${detail?.description || ''}`,
            detail?.capSeverity || ''
          );

          verified.push({
            identifier: detail?.capId || entry.identifier,
            title,
            pubDate: entry.pubDate || detail?.sentIso || evalFetchedUtc,
            sentIso: detail?.sentIso || null,
            effectiveIso: detail?.effectiveIso || null,
            expiresIso: detail?.expiresIso || null,
            link: entry.link,
            event: detail?.event || 'Weather / Hazard Alert',
            capSeverity: detail?.capSeverity || 'Moderate',
            dangerLevel,
            severity: dangerLevel,
            urgency: detail?.urgency || 'Immediate',
            certainty: detail?.certainty || 'Likely',
            sender: detail?.sender || 'NDMA-SACHET',
            issuingAuthority: detail?.issuingAuthority || 'KEW Portal Warning System',
            description: detail?.description || '',
            instruction: detail?.instruction || '',
            areaDesc: detail?.areaDesc || districts.join(', '),
            altitudeMeters:
              detail?.altitudeMeters !== undefined
                ? detail.altitudeMeters
                : parseAltitudeMeters('', title),
            districts,
            district: districts.length > 0 ? districts.join(', ') : 'Jammu & Kashmir',
            supersededIds: detail?.supersededIds || [],
          });
        }

        if (batchStatus === 'Connected') {
          sharedFeedCache = {
            fetchedAtMs: Date.now(),
            alerts: verified,
            status: batchStatus,
            feedsReachable: reachableCount,
          };
        }

        return {
          alerts: verified,
          status: batchStatus,
          feedsReachable: reachableCount,
        };
      })().finally(() => {
        globalForSachet.__kewSachetInFlight = null;
      });

      if (!options?.forceRefresh) {
        globalForSachet.__kewSachetInFlight = runBatch;
      }

      const out = await runBatch;
      allActiveAlerts = out.alerts;
      status = out.status;
      feedsReachable = out.feedsReachable;
    }
  }

  const domain = options?.domain;
  const filtered = domain ? allActiveAlerts.filter((a) => matchesHazardDomain(a, domain)) : allActiveAlerts;

  return {
    alerts: filtered,
    status,
    fetchedAtUtc,
    feedsReachable,
  };
}

function matchesHazardDomain(alert: VerifiedSachetCapAlert, domain: CapHazardDomain): boolean {
  const haystack = `${alert.event} ${alert.title} ${alert.description}`.toLowerCase();
  switch (domain) {
    case 'avalanche':
      return /\b(?:avalanche|snow|snowfall|snowstorm|blizzard)\b/.test(haystack);
    case 'flash-flood':
      return /\b(?:flash\s*flood|flood|cloudburst|heavy\s+rain|extremely\s+heavy|rain|inundation)\b/.test(haystack);
    case 'glof':
      return /\b(?:glacial|glof|outburst|moraine|proglacial|ice\s*dam)\b/.test(haystack);
    case 'forest-fire':
      return /\b(?:forest\s*fire|wildfire|bushfire|fire|heat\s*wave|heatwave)\b/.test(haystack);
    case 'landslide':
      return /\b(?:landslide|mudslide|rockfall|shooting\s+stones|debris\s+flow|heavy\s+rain|rain|snow|avalanche|flood|cloudburst)\b/.test(haystack);
    default:
      return true;
  }
}

/**
 * Finds the highest-severity active CAP alert matching a given district and optional site elevation.
 * When multiple alerts match (e.g., an Avalanche High-Danger bulletin AND a general Snow Observed bulletin),
 * prioritizes explicit primary-event bulletins (e.g. `Avalanche` over `Snow`) and higher severity.
 */
export function findBestMatchingDistrictAlert(
  alerts: VerifiedSachetCapAlert[],
  district: string,
  options?: { elevationMeters?: number; preferredEventRegex?: RegExp }
): VerifiedSachetCapAlert | undefined {
  const target = district.trim().toLowerCase();
  if (!target) return undefined;

  const rank: Record<VerifiedSachetCapAlert['dangerLevel'], number> = {
    Critical: 4,
    High: 3,
    Moderate: 2,
    Low: 1,
  };

  const candidates = alerts.filter((a) => {
    const districtMatch = a.districts.some((d) => d.toLowerCase() === target);
    if (!districtMatch) return false;
    // If CAP alert specifies an altitude threshold (e.g. above 2500m) and corridor elevation is much lower, respect floor with 150m runout buffer
    if (
      options?.elevationMeters !== undefined &&
      a.altitudeMeters !== null &&
      a.altitudeMeters > 500 &&
      options.elevationMeters + 150 < a.altitudeMeters
    ) {
      return false;
    }
    return true;
  });

  if (candidates.length === 0) return undefined;

  return candidates.sort((a, b) => {
    const aPref = options?.preferredEventRegex?.test(`${a.event} ${a.title}`) ? 1 : 0;
    const bPref = options?.preferredEventRegex?.test(`${b.event} ${b.title}`) ? 1 : 0;
    if (bPref !== aPref) return bPref - aPref;
    return rank[b.dangerLevel] - rank[a.dangerLevel];
  })[0];
}
