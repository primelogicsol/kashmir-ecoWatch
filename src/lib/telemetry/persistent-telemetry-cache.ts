/**
 * Kashmir EcoWatch — Unified L1 (globalThis) + L2 (.cache/kew-telemetry) Persistent SWR Cache
 * -------------------------------------------------------------------------------------------
 * Performance-only synchronization layer (KEW-PERF-01):
 *   1. Shares L1 memory cache and single-flight in-flight promises across all Next.js App Router
 *      Server Components and API route handlers via `globalThis`.
 *   2. Reads/writes atomic JSON snapshots in `.cache/kew-telemetry/<key>.json` (1:1 compatible
 *      with `scripts/warm-kew-telemetry.mjs`).
 *   3. Serves validated telemetry immediately within its permitted freshness window while
 *      triggering non-blocking single-flight background synchronization when `age > freshTtlMs`.
 *   4. Strictly preserves original upstream timestamps and provenance; NEVER overwrites a
 *      validated snapshot with `UNAVAILABLE` / `HTTP 503` / fallback payloads, and NEVER serves
 *      snapshots older than `maxStaleWindowMs` as live telemetry.
 */

// Lazy server-only Node.js fs/path resolution so client-side bundler graphs that transitively
// import shared types/constants from an engine module never attempt to bundle `node:fs/promises`.
type FsPromisesLike = typeof import('node:fs/promises');
type PathLike = typeof import('node:path');

let _serverFs: FsPromisesLike | null | undefined;
let _serverPath: PathLike | null | undefined;

function getServerNodeIo(): { fs: FsPromisesLike; path: PathLike } | null {
  if (typeof window !== 'undefined') return null;
  if (_serverFs === undefined) {
    try {
      const req = eval('require') as NodeRequire;
      _serverFs = req('node:fs/promises') as FsPromisesLike;
      _serverPath = req('node:path') as PathLike;
    } catch {
      _serverFs = null;
      _serverPath = null;
    }
  }
  return _serverFs && _serverPath ? { fs: _serverFs, path: _serverPath } : null;
}

interface L1CacheEntry<T = unknown> {
  value: T;
  authenticTimestampMs: number;
}

interface AuxCacheEntry<T = unknown> {
  value: T;
  expiresAtMs: number;
}

interface GlobalTelemetryStore {
  l1: Map<string, L1CacheEntry<any>>;
  inFlight: Map<string, Promise<any>>;
  auxCache: Map<string, AuxCacheEntry<any>>;
  auxInFlight: Map<string, Promise<any>>;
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
    };
  }
  return globalRef.__kewPersistentTelemetryStore;
}

function getCacheDir(): string | null {
  const io = getServerNodeIo();
  if (!io) return null;
  return process.env.KEW_CACHE_DIR || io.path.join(process.cwd(), '.cache', 'kew-telemetry');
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
  /** Duration (ms) during which cached telemetry is considered fresh without background revalidation */
  freshTtlMs: number;
  /** Maximum permitted freshness window (ms) during which validated telemetry may be served while revalidating in background */
  maxStaleWindowMs: number;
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

  const runAndPersist = (): Promise<T> => {
    const existingFlight = store.inFlight.get(opts.key);
    if (existingFlight && !forceRefresh) {
      return existingFlight as Promise<T>;
    }

    const job = (async (): Promise<T> => {
      const computed = await opts.compute();
      if (opts.isValidForCache(computed)) {
        const tsMs = extractAuthenticTimestampMs(computed, Date.now());
        store.l1.set(opts.key, { value: computed, authenticTimestampMs: tsMs });
        const diskPayload = opts.serializeForDisk ? opts.serializeForDisk(computed) : computed;
        void writeDiskSnapshotAtomic(opts.key, diskPayload);
        return computed;
      }

      // Computed result is degraded/unavailable: do NOT overwrite L1/L2.
      // Only serve previously validated L1 snapshot if it is still within permitted freshness window.
      const fallbackL1 = store.l1.get(opts.key) as L1CacheEntry<T> | undefined;
      if (fallbackL1 && Date.now() - fallbackL1.authenticTimestampMs <= opts.maxStaleWindowMs) {
        return fallbackL1.value;
      }
      return computed;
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
        // Serve immediately and synchronize asynchronously in background
        void runAndPersist().catch(() => {});
        return mem.value;
      }
    }

    // 2. L2 Disk Snapshot Lookup (populated by `warm-kew-telemetry.mjs` or prior process)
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
      }
    }
  }

  // 3. Cold Miss / Expired Beyond Permitted Freshness Window / Explicit Force Refresh
  try {
    return await runAndPersist();
  } catch (err) {
    const fallbackL1 = store.l1.get(opts.key) as L1CacheEntry<T> | undefined;
    if (fallbackL1 && Date.now() - fallbackL1.authenticTimestampMs <= opts.maxStaleWindowMs) {
      return fallbackL1.value;
    }
    throw err;
  }
}

/**
 * Shared deduplicated & cached RainViewer composite radar metadata lookup (5-min TTL).
 * Eliminates redundant per-request external HTTP calls when custom `fetchImpl` is not injected.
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
 * Eliminates the 2,800 ms per-request HEAD timeout on geo-fenced agency portals during SSR/API reads.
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
