/**
 * Kashmir EcoWatch — Unified L1 (globalThis) + L2 (.cache/kew-telemetry) Persistent SWR & LKG Cache
 * -------------------------------------------------------------------------------------------------
 * Production resilience & quota-protection layer:
 *   1. Shares L1 memory cache, single-flight promises, and Open-Meteo host 429 circuit-breaker
 *      cooldowns across all Next.js App Router Server Components and API route handlers via `globalThis`.
 *   2. Reads/writes atomic JSON snapshots in `.cache/kew-telemetry/<key>.json` (1:1 compatible
 *      with `scripts/warm-kew-telemetry.mjs`).
 *   3. Three-tier cache lifecycle:
 *      - Fresh (`age <= freshTtlMs`): served immediately with zero upstream calls.
 *      - Stale-While-Revalidate (`freshTtlMs < age <= maxStaleWindowMs`): served immediately while
 *        triggering non-blocking single-flight background synchronization.
 *      - Last-Known-Good Failover (`maxStaleWindowMs < age <= lkgFallbackWindowMs`): attempts upstream
 *        refresh, but if upstream fails (HTTP 429, 5xx, timeout) — even across PM2 restarts where L1
 *        is cold — falls back to the validated L1/L2 snapshot explicitly flagged as `STALE_FALLBACK`
 *        with its authentic original timestamps preserved (zero synthetic data, zero timestamp spoofing).
 *   4. Host-level HTTP 429 circuit breaker persists `_open-meteo-cooldowns.json` so neither PM2 reloads
 *      nor 10-minute cron cycles hammer Open-Meteo's sliding 24-hour request counter during quota recovery.
 */

type FsPromisesLike = typeof import('node:fs/promises');
type PathLike = typeof import('node:path');

let _serverFs: FsPromisesLike | null | undefined;
let _serverPath: PathLike | null | undefined;

function getServerNodeIo(): { fs: FsPromisesLike; path: PathLike } | null {
  if (typeof window !== 'undefined') return null;
  if (_serverFs === undefined) {
    try {
      const getBuiltin = (process as any)?.getBuiltinModule as ((id: string) => any) | undefined;
      if (typeof getBuiltin === 'function') {
        _serverFs = getBuiltin('node:fs/promises') as FsPromisesLike;
        _serverPath = getBuiltin('node:path') as PathLike;
      } else {
        const req = eval('require') as NodeRequire;
        _serverFs = req('node:fs/promises') as FsPromisesLike;
        _serverPath = req('node:path') as PathLike;
      }
    } catch {
      _serverFs = null;
      _serverPath = null;
    }
  }
  return _serverFs && _serverPath ? { fs: _serverFs, path: _serverPath } : null;
}

export const DEFAULT_LKG_FALLBACK_WINDOW_MS = 72 * 60 * 60 * 1000; // 72h (within 168h NWP horizon)
const REVALIDATE_FAILURE_BACKOFF_MS = 5 * 60 * 1000; // 5m backoff between failed upstream probes
const COOLDOWN_FILENAME = '_open-meteo-cooldowns.json';

interface L1CacheEntry<T = unknown> {
  value: T;
  authenticTimestampMs: number;
  lastFailedRevalidateAtMs?: number;
}

interface AuxCacheEntry<T = unknown> {
  value: T;
  expiresAtMs: number;
}

export interface HostCooldownRecord {
  host: string;
  untilMs: number;
  recordedAtUtc: string;
  reason: string;
}

interface GlobalTelemetryStore {
  l1: Map<string, L1CacheEntry<any>>;
  inFlight: Map<string, Promise<any>>;
  auxCache: Map<string, AuxCacheEntry<any>>;
  auxInFlight: Map<string, Promise<any>>;
  hostCooldowns: Map<string, HostCooldownRecord>;
  cooldownsLoadedFromDisk?: boolean;
}

const globalRef = globalThis as unknown as {
  __kewPersistentTelemetryStore?: GlobalTelemetryStore;
};

function getGlobalStore(): GlobalTelemetryStore {
  if (!globalRef.__kewPersistentTelemetryStore) {
    globalRef.__kewPersistentTelemetryStore = {
      l1: new Map(),
      inFlight: new Map(),
      auxCache: new Map(),
      auxInFlight: new Map(),
      hostCooldowns: new Map(),
      cooldownsLoadedFromDisk: false,
    };
  }
  if (!globalRef.__kewPersistentTelemetryStore.hostCooldowns) {
    globalRef.__kewPersistentTelemetryStore.hostCooldowns = new Map();
  }
  return globalRef.__kewPersistentTelemetryStore;
}

/** Clears L1 memory & in-flight state (used in deterministic PM2-restart survival tests). */
export function clearPersistentTelemetryMemoryStore(opts?: { keepCooldowns?: boolean }): void {
  const store = getGlobalStore();
  store.l1.clear();
  store.inFlight.clear();
  store.auxCache.clear();
  store.auxInFlight.clear();
  if (!opts?.keepCooldowns) {
    store.hostCooldowns.clear();
    store.cooldownsLoadedFromDisk = false;
  }
}

function getCacheDir(): string | null {
  const io = getServerNodeIo();
  if (!io) return null;
  return process.env.KEW_CACHE_DIR || io.path.join(process.cwd(), '.cache', 'kew-telemetry');
}

function extractHostKey(endpointOrUrl: string): string {
  try {
    return new URL(endpointOrUrl).host.toLowerCase();
  } catch {
    return 'api.open-meteo.com';
  }
}

async function ensureCooldownsHydratedFromDisk(): Promise<void> {
  const store = getGlobalStore();
  if (store.cooldownsLoadedFromDisk) return;
  store.cooldownsLoadedFromDisk = true;

  const io = getServerNodeIo();
  const dir = getCacheDir();
  if (!io || !dir) return;

  try {
    const raw = await io.fs.readFile(io.path.join(dir, COOLDOWN_FILENAME), 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const nowMs = Date.now();
      for (const [host, rec] of Object.entries(parsed as Record<string, HostCooldownRecord>)) {
        if (rec && typeof rec.untilMs === 'number' && rec.untilMs > nowMs) {
          const existing = store.hostCooldowns.get(host);
          if (!existing || rec.untilMs > existing.untilMs) {
            store.hostCooldowns.set(host, rec);
          }
        }
      }
    }
  } catch {
    // No persisted cooldown file yet
  }
}

async function persistCooldownsToDisk(): Promise<void> {
  const io = getServerNodeIo();
  const dir = getCacheDir();
  if (!io || !dir) return;

  const store = getGlobalStore();
  const nowMs = Date.now();
  const active: Record<string, HostCooldownRecord> = {};
  for (const [host, rec] of store.hostCooldowns.entries()) {
    if (rec.untilMs > nowMs) {
      active[host] = rec;
    } else {
      store.hostCooldowns.delete(host);
    }
  }

  const target = io.path.join(dir, COOLDOWN_FILENAME);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  try {
    await io.fs.mkdir(dir, { recursive: true });
    await io.fs.writeFile(tmp, JSON.stringify(active, null, 2), 'utf8');
    await io.fs.rename(tmp, target);
  } catch {
    try {
      await io.fs.unlink(tmp);
    } catch {}
  }
}

export async function getOpenMeteoHostCooldownStatus(
  endpointOrUrl: string
): Promise<HostCooldownRecord | null> {
  await ensureCooldownsHydratedFromDisk();
  const host = extractHostKey(endpointOrUrl);
  const store = getGlobalStore();
  const rec = store.hostCooldowns.get(host);
  if (!rec) return null;
  if (rec.untilMs <= Date.now()) {
    store.hostCooldowns.delete(host);
    return null;
  }
  return rec;
}

export async function checkOpenMeteoHostCircuitBreaker(endpointOrUrl: string): Promise<void> {
  const rec = await getOpenMeteoHostCooldownStatus(endpointOrUrl);
  if (rec) {
    const remSec = Math.max(1, Math.ceil((rec.untilMs - Date.now()) / 1000));
    throw new Error(
      `Open-Meteo circuit breaker active for ${rec.host} (${remSec}s cooldown remaining — ${rec.reason})`
    );
  }
}

export function recordOpenMeteoHostRateLimit(
  endpointOrUrl: string,
  httpStatus: number,
  detailText = ''
): void {
  if (httpStatus !== 429) return;
  const host = extractHostKey(endpointOrUrl);
  const lower = detailText.toLowerCase();

  // Sliding quota windows on Open-Meteo:
  // - Daily limit: pause 60 min per probe so sliding 24h counter drains cleanly.
  // - Hourly limit: pause 20 min.
  // - Minutely burst limit: pause 3 min.
  let cooldownMs = 3 * 60 * 1000;
  if (lower.includes('daily')) {
    cooldownMs = 60 * 60 * 1000;
  } else if (lower.includes('hourly')) {
    cooldownMs = 20 * 60 * 1000;
  }

  const nowMs = Date.now();
  const rec: HostCooldownRecord = {
    host,
    untilMs: nowMs + cooldownMs,
    recordedAtUtc: new Date(nowMs).toISOString(),
    reason: detailText ? detailText.replace(/^:\s*/, '').slice(0, 180) : 'HTTP 429 rate limit',
  };

  const store = getGlobalStore();
  store.hostCooldowns.set(host, rec);
  void persistCooldownsToDisk();
}

function parseIsoMs(candidate: unknown): number | null {
  if (typeof candidate !== 'string' || candidate.length < 10) return null;
  const ms = Date.parse(candidate);
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}

/**
 * Extracts the authentic upstream fetch/sync timestamp embedded in a telemetry payload.
 * Falls back to `fallbackMs` only if the payload carries no ISO timestamp field.
 */
export function extractAuthenticTimestampMs(value: unknown, fallbackMs: number): number {
  if (!value || typeof value !== 'object') return fallbackMs;
  const obj = value as Record<string, any>;
  const body = obj.body && typeof obj.body === 'object' ? (obj.body as Record<string, any>) : obj;

  const candidates: unknown[] = [
    body.timestamp,
    body.fetchedAt,
    body.syncedAtUtc,
    body.lastSyncedIso,
    body.meta?.updatedAt,
    body.meta?.timestamp,
    obj.timestamp,
    obj.fetchedAt,
    obj.syncedAtUtc,
    obj.meta?.updatedAt,
  ];

  for (const c of candidates) {
    const parsed = parseIsoMs(c);
    if (parsed !== null) {
      return Math.min(parsed, fallbackMs);
    }
  }
  return fallbackMs;
}

function isPayloadAlreadyStaleFallback(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, any>;
  const body = obj.body && typeof obj.body === 'object' ? (obj.body as Record<string, any>) : obj;
  return (
    body.freshnessStatus === 'STALE_FALLBACK' ||
    body.meta?.freshnessStatus === 'STALE_FALLBACK' ||
    obj.freshnessStatus === 'STALE_FALLBACK' ||
    obj.meta?.freshnessStatus === 'STALE_FALLBACK'
  );
}

/**
 * Returns a shallow-cloned payload flagged as `STALE_FALLBACK` with accurate `freshnessMinutes`
 * while strictly preserving all original upstream timestamps (`updatedAt`, `validTimeUtc`, `timestamp`).
 */
function annotatePayloadAsStaleFallback<T>(value: T, authenticTimestampMs: number): T {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const freshnessMinutes = Math.max(1, Math.round((Date.now() - authenticTimestampMs) / 60000));
  const obj = value as unknown as Record<string, any>;

  // Atmospheric engine shape: { httpStatus: 200, body: { success: true, meta: { ... } } }
  if (typeof obj.httpStatus === 'number' && obj.body && typeof obj.body === 'object') {
    const body = obj.body as Record<string, any>;
    const nextMeta =
      body.meta && typeof body.meta === 'object'
        ? { ...body.meta, freshnessStatus: 'STALE_FALLBACK', freshnessMinutes }
        : { freshnessStatus: 'STALE_FALLBACK', freshnessMinutes };
    return {
      ...obj,
      body: {
        ...body,
        meta: nextMeta,
      },
    } as unknown as T;
  }

  // Standard telemetry payload shape: { success: true, meta?: { ... } }
  if (obj.meta && typeof obj.meta === 'object') {
    return {
      ...obj,
      freshnessStatus: 'STALE_FALLBACK',
      meta: {
        ...obj.meta,
        freshnessStatus: 'STALE_FALLBACK',
        freshnessMinutes,
      },
    } as unknown as T;
  }

  return {
    ...obj,
    freshnessStatus: 'STALE_FALLBACK',
    freshnessMinutes,
  } as unknown as T;
}

async function readDiskSnapshot(key: string): Promise<{ payload: any; timestampMs: number } | null> {
  const io = getServerNodeIo();
  const dir = getCacheDir();
  if (!io || !dir) return null;
  const target = io.path.join(dir, `${key}.json`);
  try {
    const raw = await io.fs.readFile(target, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const payload = 'payload' in parsed ? parsed.payload : parsed;
    const warmedMs = parseIsoMs(parsed.warmedAtUtc) ?? Date.now();
    const authenticMs = extractAuthenticTimestampMs(payload, warmedMs);
    return { payload, timestampMs: authenticMs };
  } catch {
    return null;
  }
}

async function writeDiskSnapshotAtomic(key: string, diskPayload: unknown): Promise<void> {
  const io = getServerNodeIo();
  const dir = getCacheDir();
  if (!io || !dir) return;
  const target = io.path.join(dir, `${key}.json`);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  try {
    await io.fs.mkdir(dir, { recursive: true });
    await io.fs.writeFile(
      tmp,
      JSON.stringify(
        {
          warmedAtUtc: new Date().toISOString(),
          key,
          payload: diskPayload,
        },
        null,
        2
      ),
      'utf8'
    );
    await io.fs.rename(tmp, target);
  } catch {
    try {
      await io.fs.unlink(tmp);
    } catch {
      // ignore cleanup failure
    }
  }
}

export interface PersistentSwrOptions<T> {
  /** Cache key matching `.cache/kew-telemetry/<key>.json` */
  key: string;
  /** Duration (ms) during which cached telemetry is served directly without background revalidation */
  freshTtlMs: number;
  /** Duration (ms) during which cached telemetry is served immediately while revalidating in background */
  maxStaleWindowMs: number;
  /**
   * Maximum Last-Known-Good survival window (ms) when upstream fails (HTTP 429, 5xx, timeout),
   * including across PM2 restarts reading L2 `.cache/kew-telemetry/<key>.json`. Defaults to 72 hours.
   */
  lkgFallbackWindowMs?: number;
  /** Explicit admin/rate-limited forced upstream refresh */
  forceRefresh?: boolean;
  /** Bypass cache completely (e.g., deterministic unit test with custom clock or mock fetch) */
  bypassCache?: boolean;
  /** Validates that a payload contains verified live/model telemetry (never UNAVAILABLE or HTTP 503) */
  isValidForCache: (value: T) => boolean;
  /** Optional adapter converting `.cache/kew-telemetry/<key>.json` `payload` into `T` */
  unwrapFromDisk?: (diskPayload: any) => T | null;
  /** Optional adapter converting `T` into the JSON structure persisted in `.cache/kew-telemetry/<key>.json` */
  serializeForDisk?: (value: T) => unknown;
  /** Underlying scientific engine computation (unchanged) */
  compute: () => Promise<T>;
}

export async function resolveWithPersistentSwrCache<T>(
  opts: PersistentSwrOptions<T>
): Promise<T> {
  if (opts.bypassCache) {
    return opts.compute();
  }

  const store = getGlobalStore();
  const nowMs = Date.now();
  const forceRefresh = Boolean(opts.forceRefresh);
  const lkgWindowMs = Math.max(
    opts.maxStaleWindowMs,
    opts.lkgFallbackWindowMs ?? DEFAULT_LKG_FALLBACK_WINDOW_MS
  );

  const resolveValidatedLkgFallback = async (): Promise<T | null> => {
    const fallbackL1 = store.l1.get(opts.key) as L1CacheEntry<T> | undefined;
    if (fallbackL1 && Date.now() - fallbackL1.authenticTimestampMs <= lkgWindowMs) {
      fallbackL1.lastFailedRevalidateAtMs = Date.now();
      return annotatePayloadAsStaleFallback(fallbackL1.value, fallbackL1.authenticTimestampMs);
    }

    const disk = await readDiskSnapshot(opts.key);
    if (disk) {
      const unwrapped = opts.unwrapFromDisk ? opts.unwrapFromDisk(disk.payload) : (disk.payload as T);
      if (
        unwrapped !== null &&
        opts.isValidForCache(unwrapped) &&
        Date.now() - disk.timestampMs <= lkgWindowMs
      ) {
        store.l1.set(opts.key, {
          value: unwrapped,
          authenticTimestampMs: disk.timestampMs,
          lastFailedRevalidateAtMs: Date.now(),
        });
        return annotatePayloadAsStaleFallback(unwrapped, disk.timestampMs);
      }
    }
    return null;
  };

  const runAndPersist = (): Promise<T> => {
    const existingFlight = store.inFlight.get(opts.key);
    if (existingFlight && !forceRefresh) {
      return existingFlight as Promise<T>;
    }

    const job = (async (): Promise<T> => {
      try {
        const computed = await opts.compute();
        if (opts.isValidForCache(computed)) {
          const tsMs = extractAuthenticTimestampMs(computed, Date.now());
          const alreadyStaleFallback = isPayloadAlreadyStaleFallback(computed);

          if (!alreadyStaleFallback) {
            store.l1.set(opts.key, {
              value: computed,
              authenticTimestampMs: tsMs,
              lastFailedRevalidateAtMs: 0,
            });
            const diskPayload = opts.serializeForDisk ? opts.serializeForDisk(computed) : computed;
            void writeDiskSnapshotAtomic(opts.key, diskPayload);
            return computed;
          }

          // Underlying fetcher served an in-memory STALE_FALLBACK due to upstream error:
          // preserve L1 within LKG window without overwriting the clean L2 disk snapshot.
          if (Date.now() - tsMs <= lkgWindowMs) {
            store.l1.set(opts.key, {
              value: computed,
              authenticTimestampMs: tsMs,
              lastFailedRevalidateAtMs: Date.now(),
            });
            return annotatePayloadAsStaleFallback(computed, tsMs);
          }
        }

        // Computed result is degraded/unavailable (e.g. HTTP 503 due to Open-Meteo 429):
        // do NOT overwrite L1/L2; serve validated L1 or L2 LKG snapshot if within lkgWindowMs.
        const lkg = await resolveValidatedLkgFallback();
        if (lkg !== null) {
          return lkg;
        }
        return computed;
      } catch (err) {
        const lkg = await resolveValidatedLkgFallback();
        if (lkg !== null) {
          return lkg;
        }
        throw err;
      }
    })().finally(() => {
      if (store.inFlight.get(opts.key) === job) {
        store.inFlight.delete(opts.key);
      }
    });

    store.inFlight.set(opts.key, job);
    return job;
  };

  if (!forceRefresh) {
    // 1. Fast L1 Memory Lookup
    const mem = store.l1.get(opts.key) as L1CacheEntry<T> | undefined;
    if (mem) {
      const ageMs = Math.max(0, nowMs - mem.authenticTimestampMs);
      if (ageMs <= opts.freshTtlMs) {
        return mem.value;
      }
      if (ageMs <= opts.maxStaleWindowMs) {
        void runAndPersist().catch(() => {});
        return mem.value;
      }
      if (ageMs <= lkgWindowMs) {
        const sinceLastFail = nowMs - (mem.lastFailedRevalidateAtMs ?? 0);
        if (sinceLastFail >= REVALIDATE_FAILURE_BACKOFF_MS) {
          void runAndPersist().catch(() => {});
        }
        return annotatePayloadAsStaleFallback(mem.value, mem.authenticTimestampMs);
      }
    }

    // 2. L2 Disk Snapshot Lookup (populated by `warm-kew-telemetry.mjs` or prior PM2 process)
    const disk = await readDiskSnapshot(opts.key);
    if (disk) {
      const unwrapped = opts.unwrapFromDisk ? opts.unwrapFromDisk(disk.payload) : (disk.payload as T);
      if (unwrapped !== null && opts.isValidForCache(unwrapped)) {
        const ageMs = Math.max(0, nowMs - disk.timestampMs);
        if (ageMs <= opts.maxStaleWindowMs) {
          store.l1.set(opts.key, { value: unwrapped, authenticTimestampMs: disk.timestampMs });
          if (ageMs > opts.freshTtlMs) {
            void runAndPersist().catch(() => {});
          }
          return unwrapped;
        }
        if (ageMs <= lkgWindowMs) {
          // Cold start with an older L2 snapshot (> maxStaleWindowMs, <= lkgWindowMs):
          // If Open-Meteo is currently in a 429 circuit-breaker cooldown, serve L2 immediately
          // without blocking SSR; otherwise try runAndPersist() once (which falls back to L2 on failure).
          const cooldown = await getOpenMeteoHostCooldownStatus('https://api.open-meteo.com');
          if (cooldown) {
            store.l1.set(opts.key, {
              value: unwrapped,
              authenticTimestampMs: disk.timestampMs,
              lastFailedRevalidateAtMs: nowMs,
            });
            return annotatePayloadAsStaleFallback(unwrapped, disk.timestampMs);
          }
        }
      }
    }
  }

  // 3. Cold Miss / Expired Beyond maxStaleWindowMs / Explicit Force Refresh
  return runAndPersist();
}

/**
 * Shared Open-Meteo raw JSON batch helper for ground-hazard & ecological engines.
 * Enforces the 3-hour NWP batch TTL, 72-hour L2 LKG survival, and the host 429 circuit breaker
 * so rapid CAP/seismic refreshes never burn Open-Meteo daily forecast quota.
 */
export async function fetchCachedOpenMeteoBatchJson<T = any>(
  url: string,
  opts: {
    cacheKey: string;
    freshTtlMs?: number;
    maxStaleWindowMs?: number;
    lkgFallbackWindowMs?: number;
    timeoutMs?: number;
    forceRefresh?: boolean;
  }
): Promise<T | null> {
  interface RawBatchEnvelope {
    fetchedAt: string;
    items: T;
  }

  const res = await resolveWithPersistentSwrCache<RawBatchEnvelope | null>({
    key: `om-raw-${opts.cacheKey}`,
    freshTtlMs: opts.freshTtlMs ?? 3 * 60 * 60 * 1000, // 3h (2x per 6h NWP cycle)
    maxStaleWindowMs: opts.maxStaleWindowMs ?? 6 * 60 * 60 * 1000, // 6h
    lkgFallbackWindowMs: opts.lkgFallbackWindowMs ?? DEFAULT_LKG_FALLBACK_WINDOW_MS,
    forceRefresh: opts.forceRefresh,
    isValidForCache: (v): v is RawBatchEnvelope =>
      Boolean(v && v.items !== null && v.items !== undefined),
    compute: async (): Promise<RawBatchEnvelope | null> => {
      await checkOpenMeteoHostCircuitBreaker(url);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 9000);
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!response.ok) {
          let errTxt = '';
          try {
            errTxt = await response.text();
          } catch {}
          if (response.status === 429) {
            recordOpenMeteoHostRateLimit(url, response.status, errTxt);
          }
          throw new Error(`Open-Meteo HTTP ${response.status}${errTxt ? `: ${errTxt.slice(0, 160)}` : ''}`);
        }
        const json = await response.json();
        if (json && typeof json === 'object' && !Array.isArray(json) && (json as any).error) {
          throw new Error(String((json as any).reason || 'Open-Meteo error payload'));
        }
        return {
          fetchedAt: new Date().toISOString(),
          items: json as T,
        };
      } catch (err: any) {
        console.warn(`[Open-Meteo Managed Cache ${opts.cacheKey}]`, err?.message || err);
        return null;
      } finally {
        clearTimeout(timer);
      }
    },
  });

  return res ? res.items : null;
}

/**
 * Shared deduplicated & cached RainViewer composite radar metadata lookup (5-min TTL).
 */
export async function fetchCachedRainViewerRadarMeta(
  fetchImpl: typeof fetch = fetch
): Promise<{ available: boolean; latestTileTemplate: string | null; observedAtUtc: string | null }> {
  const isCustomFetch = fetchImpl !== fetch;
  const store = getGlobalStore();
  const cacheKey = 'aux:rainviewer-weather-maps';
  const nowMs = Date.now();

  if (!isCustomFetch) {
    const hit = store.auxCache.get(cacheKey);
    if (hit && hit.expiresAtMs > nowMs) return hit.value;
    const inflight = store.auxInFlight.get(cacheKey);
    if (inflight) return inflight;
  }

  const run = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3200);
    try {
      const res = await fetchImpl('https://api.rainviewer.com/public/weather-maps.json', {
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!res.ok) return { available: false, latestTileTemplate: null, observedAtUtc: null };
      const json = await res.json();
      const past = json?.radar?.past;
      const host = json?.host || 'https://tilecache.rainviewer.com';
      if (Array.isArray(past) && past.length > 0) {
        const latest = past[past.length - 1];
        const val = {
          available: true,
          latestTileTemplate: `${host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`,
          observedAtUtc: latest.time ? new Date(latest.time * 1000).toISOString() : null,
        };
        if (!isCustomFetch) {
          store.auxCache.set(cacheKey, { value: val, expiresAtMs: Date.now() + 5 * 60 * 1000 });
        }
        return val;
      }
      return { available: false, latestTileTemplate: null, observedAtUtc: null };
    } catch {
      return { available: false, latestTileTemplate: null, observedAtUtc: null };
    } finally {
      clearTimeout(timeout);
    }
  })();

  if (!isCustomFetch) {
    const tracked = run.finally(() => {
      if (store.auxInFlight.get(cacheKey) === tracked) store.auxInFlight.delete(cacheKey);
    });
    store.auxInFlight.set(cacheKey, tracked);
    return tracked;
  }
  return run;
}

/**
 * Shared deduplicated & cached meteorological agency portal reachability probe (15-min TTL).
 */
export async function probeCachedAgencyPortalStatus(
  url: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ reachable: boolean; httpStatus: number | null }> {
  const isCustomFetch = fetchImpl !== fetch;
  const store = getGlobalStore();
  const cacheKey = `aux:agency-probe:${url}`;
  const nowMs = Date.now();

  if (!isCustomFetch) {
    const hit = store.auxCache.get(cacheKey);
    if (hit && hit.expiresAtMs > nowMs) return hit.value;
    const inflight = store.auxInFlight.get(cacheKey);
    if (inflight) return inflight;
  }

  const run = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), isCustomFetch ? 2800 : 1800);
    try {
      const res = await fetchImpl(url, {
        method: 'HEAD',
        signal: controller.signal,
        cache: 'no-store',
      });
      const val = { reachable: res.status >= 200 && res.status < 400, httpStatus: res.status };
      if (!isCustomFetch) {
        store.auxCache.set(cacheKey, { value: val, expiresAtMs: Date.now() + 15 * 60 * 1000 });
      }
      return val;
    } catch {
      const fail = { reachable: false, httpStatus: null };
      if (!isCustomFetch) {
        store.auxCache.set(cacheKey, { value: fail, expiresAtMs: Date.now() + 10 * 60 * 1000 });
      }
      return fail;
    } finally {
      clearTimeout(timeout);
    }
  })();

  if (!isCustomFetch) {
    const tracked = run.finally(() => {
      if (store.auxInFlight.get(cacheKey) === tracked) store.auxInFlight.delete(cacheKey);
    });
    store.auxInFlight.set(cacheKey, tracked);
    return tracked;
  }
  return run;
}
