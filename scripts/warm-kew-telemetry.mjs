#!/usr/bin/env node
/**
 * Kashmir EcoWatch — IONOS VPS Server-Side Telemetry Cache Warmer
 * ---------------------------------------------------------------
 * Keeps all Next.js server-side SWR engines warm in memory (PM2 / Node)
 * and persists atomic JSON health/backup snapshots under `.cache/kew-telemetry/`
 * every 10 minutes via Linux crontab.
 *
 * Zero external npm dependencies (uses Node 18+ built-in fetch & fs/promises).
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = process.env.KEW_CACHE_DIR || path.join(ROOT_DIR, '.cache', 'kew-telemetry');
const BASE_URL = (process.env.KEW_INTERNAL_ORIGIN || 'http://127.0.0.1:3000').replace(/\/+$/, '');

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
  { key: 'air-pollution', route: '/api/environmental-monitoring/air-pollution', timeoutMs: 30000 },
  { key: 'ecological-health', route: '/api/environmental-monitoring/ecological-health', timeoutMs: 25000 },
];

async function writeAtomicJson(filename, payload) {
  const target = path.join(CACHE_DIR, filename);
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(payload, null, 2), 'utf8');
  await fs.rename(tmp, target);
}

async function warmEndpoint({ key, route, timeoutMs }) {
  const startedAt = Date.now();
  const url = `${BASE_URL}${route}`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'KEW-IONOS-Telemetry-Warmer/1.0',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const json = await res.json();
    const durationMs = Date.now() - startedAt;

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

  const results = [];
  // Warm in controlled pairs of 2 to prevent Open-Meteo upstream burst rate-limiting
  for (let i = 0; i < ENDPOINTS.length; i += 2) {
    const pair = ENDPOINTS.slice(i, i + 2);
    const pairResults = await Promise.all(pair.map((ep) => warmEndpoint(ep)));
    results.push(...pairResults);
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
      console.error(`  [WARN] ${f.key} (${f.route}) failed after ${f.durationMs}ms: ${f.error}`);
    }
  }
}

main().catch((err) => {
  console.error('[FATAL] KEW Telemetry Cache Warmer crashed:', err);
  process.exitCode = 1;
});
