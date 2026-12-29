#!/usr/bin/env node
/**
 * Kashmir EcoWatch — IONOS VPS Server-Side Telemetry Cache Warmer
 * ---------------------------------------------------------------
 * Keeps all Next.js server-side SWR engines warm in memory (PM2 / Node)
 * and persists validated atomic JSON snapshots under `.cache/kew-telemetry/`
 * every 10 minutes via Linux crontab.
 *
 * KEW-PERF-01 Safeguards:
 *   1. Non-overlapping PID lockfile (`warmer.lock`) prevents concurrent cron pile-ups.
 *   2. Covers all 14 operational telemetry APIs + Hazard Intelligence Hub SSR summary.
 *   3. Paced pair execution avoids Open-Meteo minutely quota (`HTTP 429`) bursts.
 *   4. Validates payload health before persisting — never overwrites a validated LKG
 *      snapshot with an `UNAVAILABLE`, `rateLimitedFallback`, or `isFallback` response.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = process.env.KEW_CACHE_DIR || path.join(ROOT_DIR, '.cache', 'kew-telemetry');
const LOCK_FILE = path.join(CACHE_DIR, 'warmer.lock');
const BASE_URL = (process.env.KEW_INTERNAL_ORIGIN || 'http://127.0.0.1:3001').replace(/\/+$/, '');
const MAX_LOCK_AGE_MS = 8 * 60 * 1000;

const ENDPOINTS = [
  { key: 'alerts-live', route: '/api/alerts/live', timeoutMs: 20000 },
  { key: 'avalanches', route: '/api/hazard-intelligence/avalanches', timeoutMs: 25000 },
  { key: 'landslides', route: '/api/hazard-intelligence/landslides', timeoutMs: 25000 },
  { key: 'floods', route: '/api/hazard-intelligence/floods', timeoutMs: 25000 },
  { key: 'flash-floods', route: '/api/hazard-intelligence/flash-floods', timeoutMs: 25000 },
  { key: 'earthquakes', route: '/api/hazard-intelligence/earthquakes', timeoutMs: 20000 },
  { key: 'glofs', route: '/api/hazard-intelligence/glofs', timeoutMs: 25000 },
  { key: 'forest-fires', route: '/api/hazard-intelligence/forest-fires', timeoutMs: 25000 },
  { key: 'western-disturbances', route: '/api/hazard-intelligence/western-disturbances', timeoutMs: 35000 },
  { key: 'monsoon-dynamics', route: '/api/hazard-intelligence/monsoon-dynamics', timeoutMs: 35000 },
  { key: 'jet-stream-circulation', route: '/api/hazard-intelligence/jet-stream-circulation', timeoutMs: 35000 },
  {
    key: 'extreme-rainfall-cloudbursts',
    route: '/api/hazard-intelligence/extreme-weather/extreme-rainfall-cloudbursts',
    timeoutMs: 35000,
  },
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

async function acquireLock() {
  try {
    const raw = await fs.readFile(LOCK_FILE, 'utf8');
    const lock = JSON.parse(raw);
    const ageMs = Date.now() - Date.parse(lock.startedAtUtc || '');
    if (Number.isFinite(ageMs) && ageMs >= 0 && ageMs < MAX_LOCK_AGE_MS && lock.pid) {
      try {
        process.kill(lock.pid, 0);
        return false; // Active warmer PID still running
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
        'User-Agent': 'KEW-IONOS-Telemetry-Warmer/2.0',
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

    await writeAtomicJson(`${key}.json`, {
      warmedAtUtc: new Date().toISOString(),
      durationMs,
      route,
      payload: json,
    });

    return { key, route, ok: true, durationMs };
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
    const results = [];
    // Warm in controlled pairs of 2 with 450ms inter-batch pacing to prevent Open-Meteo HTTP 429 bursts
    for (let i = 0; i < ENDPOINTS.length; i += 2) {
      if (i > 0) await sleep(450);
      const pair = ENDPOINTS.slice(i, i + 2);
      const pairResults = await Promise.all(pair.map((ep) => warmEndpoint(ep)));
      results.push(...pairResults);
    }

    // Also warm SSR hubs & globalThis memoized indexes (Hazard Hub, Himalayan Dispatch,
    // Environmental Monitoring, Sitemap Inventory, and Universal Search Index)
    const ssrWarmTargets = [
      { key: 'hazard-hub-ssr', route: '/hazard-intelligence' },
      { key: 'himalayan-dispatch-ssr', route: '/himalayan-dispatch' },
      { key: 'env-monitoring-ssr', route: '/environmental-monitoring' },
      { key: 'sitemap-index-memo', route: '/sitemap.xml' },
      { key: 'search-index-memo', route: '/api/search/suggest?q=kashmir&limit=2' },
    ];
    for (const target of ssrWarmTargets) {
      try {
        const t0 = Date.now();
        const r = await fetch(`${BASE_URL}${target.route}`, {
          headers: { 'User-Agent': 'KEW-IONOS-Telemetry-Warmer/2.1' },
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
    const failed = results.length - succeeded;

    const summary = {
      cycleStartUtc,
      cycleCompletedUtc: new Date().toISOString(),
      baseUrl: BASE_URL,
      totalEndpoints: results.length,
      succeeded,
      failed,
      results,
    };

    await writeAtomicJson('warmer-status.json', summary);

    console.log(
      `[${summary.cycleCompletedUtc}] KEW Telemetry Cache Warmer: ${succeeded}/${results.length} endpoints warmed (${failed} failed).`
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
