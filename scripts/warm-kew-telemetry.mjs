#!/usr/bin/env node
/**
 * Kashmir EcoWatch — IONOS VPS Server-Side Telemetry Cache Warmer v3.0
 * --------------------------------------------------------------------
 * Keeps Next.js server-side SWR engines warm in PM2 memory and maintains
 * validated atomic JSON snapshots under `.cache/kew-telemetry/` every 10 minutes.
 *
 * Quota & Resilience Safeguards:
 *   1. Non-overlapping PID lockfile (`warmer.lock`) prevents concurrent cron pile-ups.
 *   2. Prioritizes the 4 Atmospheric & Extreme Weather engines FIRST before ground hazards.
 *   3. Paced serial/pair execution prevents Open-Meteo minutely quota (`HTTP 429`) bursts.
 *   4. Recognizes `STALE_FALLBACK` Last-Known-Good responses as operational (`ok: true`,
 *      `servingLkgSnapshot: true`) WITHOUT overwriting clean `.cache/kew-telemetry/<key>.json`
 *      snapshots on disk, preserving authentic upstream timestamps across upstream 429 windows.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = process.env.KEW_CACHE_DIR || path.join(ROOT_DIR, '.cache', 'kew-telemetry');
const LOCK_FILE = path.join(CACHE_DIR, 'warmer.lock');
const COOLDOWN_FILE = path.join(CACHE_DIR, '_open-meteo-cooldowns.json');
const BASE_URL = (process.env.KEW_INTERNAL_ORIGIN || 'http://127.0.0.1:3001').replace(/\/+$/, '');
const MAX_LOCK_AGE_MS = 8 * 60 * 1000;

// Atmospheric & Extreme Weather modules run FIRST so upper-air synoptic grids
// never sit behind 220+ ground-hazard forecast calls in the minutely quota window.
const ENDPOINTS = [
  { key: 'western-disturbances', route: '/api/hazard-intelligence/western-disturbances', timeoutMs: 35000 },
  { key: 'monsoon-dynamics', route: '/api/hazard-intelligence/monsoon-dynamics', timeoutMs: 35000 },
  { key: 'jet-stream-circulation', route: '/api/hazard-intelligence/jet-stream-circulation', timeoutMs: 35000 },
  {
    key: 'extreme-rainfall-cloudbursts',
    route: '/api/hazard-intelligence/extreme-weather/extreme-rainfall-cloudbursts',
    timeoutMs: 35000,
  },
  { key: 'alerts-live', route: '/api/alerts/live', timeoutMs: 20000 },
  { key: 'earthquakes', route: '/api/hazard-intelligence/earthquakes', timeoutMs: 20000 },
  { key: 'avalanches', route: '/api/hazard-intelligence/avalanches', timeoutMs: 25000 },
  { key: 'landslides', route: '/api/hazard-intelligence/landslides', timeoutMs: 25000 },
  { key: 'floods', route: '/api/hazard-intelligence/floods', timeoutMs: 25000 },
  { key: 'flash-floods', route: '/api/hazard-intelligence/flash-floods', timeoutMs: 25000 },
  { key: 'glofs', route: '/api/hazard-intelligence/glofs', timeoutMs: 25000 },
  { key: 'forest-fires', route: '/api/hazard-intelligence/forest-fires', timeoutMs: 25000 },
  { key: 'air-pollution', route: '/api/environmental-monitoring/air-pollution', timeoutMs: 30000 },
  { key: 'ecological-health', route: '/api/environmental-monitoring/ecological-health', timeoutMs: 25000 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isPayloadHealthy(key, json) {
  if (!json || typeof json !== 'object') return false;
  if (json.success === false) return false;
  if (json.telemetryStatus === 'UNAVAILABLE') return false;
  if (json.rateLimitedFallback === true) return false;
  if (json.meta?.isFallback === true) return false;
  if (key === 'ecological-health' && json.isLiveSynced === false) return false;
  if (key === 'earthquakes' && json.meta?.activeProviders === 'Telemetry Offline') return false;
  return true;
}

function isServingStaleLkgFallback(json) {
  if (!json || typeof json !== 'object') return false;
  return (
    json.freshnessStatus === 'STALE_FALLBACK' ||
    json.meta?.freshnessStatus === 'STALE_FALLBACK'
  );
}

async function readActiveCooldowns() {
  try {
    const raw = await fs.readFile(COOLDOWN_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const nowMs = Date.now();
    const active = {};
    for (const [host, rec] of Object.entries(parsed)) {
      if (rec && typeof rec.untilMs === 'number' && rec.untilMs > nowMs) {
        active[host] = rec;
      }
    }
    return active;
  } catch {
    return {};
  }
}

async function acquireLock() {
  try {
    const raw = await fs.readFile(LOCK_FILE, 'utf8');
    const lock = JSON.parse(raw);
    const ageMs = Date.now() - Date.parse(lock.startedAtUtc || '');
    if (Number.isFinite(ageMs) && ageMs >= 0 && ageMs < MAX_LOCK_AGE_MS && lock.pid) {
      try {
        process.kill(lock.pid, 0);
        return false;
      } catch {
        // Stale PID — safe to reclaim lock
      }
    }
  } catch {
    // No existing lock
  }
  await fs.writeFile(
    LOCK_FILE,
    JSON.stringify({ pid: process.pid, startedAtUtc: new Date().toISOString() }),
    'utf8'
  );
  return true;
}

async function releaseLock() {
  try {
    await fs.unlink(LOCK_FILE);
  } catch {
    // ignore
  }
}

async function writeAtomicJson(filename, payload) {
  const target = path.join(CACHE_DIR, filename);
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(payload, null, 2), 'utf8');
  try {
    await fs.rename(tmp, target);
  } catch (err) {
    if (err && (err.code === 'EPERM' || err.code === 'EACCES')) {
      await sleep(60);
      await fs.rename(tmp, target);
    } else {
      throw err;
    }
  }
}

async function warmEndpoint({ key, route, timeoutMs }) {
  const startedAt = Date.now();
  const url = `${BASE_URL}${route}`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'KEW-IONOS-Telemetry-Warmer/3.0',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const json = await res.json();
    const durationMs = Date.now() - startedAt;

    if (!isPayloadHealthy(key, json)) {
      return {
        key,
        route,
        ok: false,
        durationMs,
        error: `Skipped LKG disk overwrite: degraded payload (telemetryStatus=${json?.telemetryStatus ?? 'n/a'})`,
      };
    }

    // If the engine is serving a validated LKG STALE_FALLBACK snapshot while upstream
    // cools down, PM2 L1 memory is now warm — preserve the original L2 disk file untouched.
    if (isServingStaleLkgFallback(json)) {
      return {
        key,
        route,
        ok: true,
        servingLkgSnapshot: true,
        durationMs,
      };
    }

    await writeAtomicJson(`${key}.json`, {
      warmedAtUtc: new Date().toISOString(),
      durationMs,
      route,
      payload: json,
    });

    return { key, route, ok: true, servingLkgSnapshot: false, durationMs };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : String(err);
    return { key, route, ok: false, durationMs, error: message };
  }
}

async function main() {
  const cycleStartUtc = new Date().toISOString();
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const locked = await acquireLock();
  if (!locked) {
    console.log(`[${cycleStartUtc}] KEW Telemetry Cache Warmer skipped: previous cycle still running.`);
    return;
  }

  try {
    const activeCooldowns = await readActiveCooldowns();
    const results = [];

    // Warm in controlled pairs of 2 with 1,200ms inter-batch pacing
    for (let i = 0; i < ENDPOINTS.length; i += 2) {
      if (i > 0) await sleep(1200);
      const pair = ENDPOINTS.slice(i, i + 2);
      const pairResults = await Promise.all(pair.map((ep) => warmEndpoint(ep)));
      results.push(...pairResults);
    }

    // Warm SSR hubs & globalThis memoized indexes
    const ssrWarmTargets = [
      { key: 'hazard-hub-ssr', route: '/hazard-intelligence' },
      { key: 'hazard-dashboards-ssr', route: '/hazard-intelligence/dashboards' },
      { key: 'himalayan-dispatch-ssr', route: '/himalayan-dispatch' },
      { key: 'env-monitoring-ssr', route: '/environmental-monitoring' },
      { key: 'sitemap-index-memo', route: '/sitemap.xml' },
      { key: 'search-index-memo', route: '/api/search/suggest?q=kashmir&limit=2' },
    ];
    for (const target of ssrWarmTargets) {
      try {
        const t0 = Date.now();
        const r = await fetch(`${BASE_URL}${target.route}`, {
          headers: { 'User-Agent': 'KEW-IONOS-Telemetry-Warmer/3.0' },
          signal: AbortSignal.timeout(25000),
        });
        await r.arrayBuffer();
        results.push({
          key: target.key,
          route: target.route,
          ok: r.ok,
          durationMs: Date.now() - t0,
        });
      } catch (err) {
        results.push({
          key: target.key,
          route: target.route,
          ok: false,
          durationMs: 0,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    const succeeded = results.filter((r) => r.ok).length;
    const lkgCount = results.filter((r) => r.servingLkgSnapshot).length;
    const failed = results.length - succeeded;

    const summary = {
      cycleStartUtc,
      cycleCompletedUtc: new Date().toISOString(),
      baseUrl: BASE_URL,
      activeOpenMeteoCooldowns: activeCooldowns,
      totalEndpoints: results.length,
      succeeded,
      servingLkgSnapshots: lkgCount,
      failed,
      results,
    };

    await writeAtomicJson('warmer-status.json', summary);

    console.log(
      `[${summary.cycleCompletedUtc}] KEW Telemetry Cache Warmer: ${succeeded}/${results.length} operational (${lkgCount} LKG fallback, ${failed} failed).`
    );

    if (failed > 0) {
      for (const f of results.filter((r) => !r.ok)) {
        console.error(`  [WARN] ${f.key} (${f.route}) after ${f.durationMs}ms: ${f.error}`);
      }
    }
  } finally {
    await releaseLock();
  }
}

main().catch((err) => {
  console.error('[FATAL] KEW Telemetry Cache Warmer crashed:', err);
  process.exitCode = 1;
});
