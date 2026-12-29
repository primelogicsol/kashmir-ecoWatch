export type EcologicalHealthGrade = 'Healthy' | 'Fair' | 'Stressed' | 'Degraded' | 'Critical';

export interface LiveEcologicalMeteoReading {
  temp: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  status: 'Synced' | 'Cached' | 'Seasonal Baseline';
}

export interface EcologicalHealthTelemetryPayload {
  isLiveSynced: boolean;
  syncedAtUtc: string | null;
  syncedUnitsCount: number;
  totalUnitsCount: number;
  telemetryById: Record<string, LiveEcologicalMeteoReading>;
}

/**
 * Canonical EHI threshold grading function matching the published methodology legend:
 * Healthy: >= 75 | Fair: 60–74 | Stressed: 45–59 | Degraded: 30–44 | Critical: < 30
 */
export function deriveEcologicalHealthGrade(ehi: number): EcologicalHealthGrade {
  if (ehi >= 75) return 'Healthy';
  if (ehi >= 60) return 'Fair';
  if (ehi >= 45) return 'Stressed';
  if (ehi >= 30) return 'Degraded';
  return 'Critical';
}

export const ECOLOGICAL_HEALTH_COORDS: Array<{ id: string; lat: number; lng: number; elevM: number }> = [
  { id: 'kew-eh-001', lat: 34.0837, lng: 74.7973, elevM: 1585 }, // Srinagar
  { id: 'kew-eh-002', lat: 33.7311, lng: 75.1487, elevM: 1600 }, // Anantnag
  { id: 'kew-eh-003', lat: 34.1990, lng: 74.3636, elevM: 1590 }, // Baramulla
  { id: 'kew-eh-004', lat: 34.5262, lng: 74.2546, elevM: 1620 }, // Kupwara
  { id: 'kew-eh-005', lat: 33.8716, lng: 74.8946, elevM: 1630 }, // Pulwama
  { id: 'kew-eh-006', lat: 33.9349, lng: 74.6400, elevM: 1610 }, // Budgam
  { id: 'kew-eh-007', lat: 34.2262, lng: 74.7748, elevM: 1620 }, // Ganderbal
  { id: 'kew-eh-008', lat: 33.7172, lng: 74.8343, elevM: 2057 }, // Shopian
  { id: 'kew-eh-009', lat: 33.6450, lng: 75.0197, elevM: 1739 }, // Kulgam
  { id: 'kew-eh-010', lat: 34.4167, lng: 74.6500, elevM: 1578 }, // Bandipora
  { id: 'kew-eh-011', lat: 34.1526, lng: 77.5771, elevM: 3500 }, // Leh
  { id: 'kew-eh-012', lat: 34.5539, lng: 76.1349, elevM: 2676 }, // Kargil
  { id: 'kew-eh-013', lat: 32.7266, lng: 74.8570, elevM: 327  }, // Jammu
  { id: 'kew-eh-014', lat: 32.9250, lng: 75.1417, elevM: 755  }, // Udhampur
  { id: 'kew-eh-015', lat: 32.3869, lng: 75.5186, elevM: 393  }, // Kathua
  { id: 'kew-eh-016', lat: 32.5562, lng: 75.1189, elevM: 384  }, // Samba
  { id: 'kew-eh-017', lat: 33.0827, lng: 74.8319, elevM: 466  }, // Reasi
  { id: 'kew-eh-018', lat: 33.1458, lng: 75.5458, elevM: 1107 }, // Doda
  { id: 'kew-eh-019', lat: 33.3125, lng: 75.7667, elevM: 1638 }, // Kishtwar
  { id: 'kew-eh-020', lat: 33.2431, lng: 75.2403, elevM: 1156 }, // Ramban
  { id: 'kew-eh-021', lat: 33.3813, lng: 74.3056, elevM: 915  }, // Rajouri
  { id: 'kew-eh-022', lat: 33.7667, lng: 74.0833, elevM: 1006 }, // Poonch
  { id: 'kew-eh-023', lat: 34.3700, lng: 73.4711, elevM: 737  }, // Muzaffarabad
  { id: 'kew-eh-024', lat: 33.8584, lng: 73.7610, elevM: 1638 }, // Rawalakot
  { id: 'kew-eh-025', lat: 35.9221, lng: 74.3087, elevM: 1500 }, // Gilgit
  { id: 'kew-eh-026', lat: 36.3167, lng: 74.6500, elevM: 2438 }, // Hunza
  { id: 'kew-eh-027', lat: 35.2971, lng: 75.6333, elevM: 2228 }, // Skardu
];

export const SEASONAL_WINTER_BASELINE: Record<string, LiveEcologicalMeteoReading> = {
  'kew-eh-001': { temp: 2.1,  humidity: 78, precipitation: 0.0, windSpeed: 6.5, status: 'Seasonal Baseline' },
  'kew-eh-002': { temp: 1.8,  humidity: 80, precipitation: 0.0, windSpeed: 6.2, status: 'Seasonal Baseline' },
  'kew-eh-003': { temp: 1.9,  humidity: 79, precipitation: 0.0, windSpeed: 7.1, status: 'Seasonal Baseline' },
  'kew-eh-004': { temp: 0.8,  humidity: 81, precipitation: 0.0, windSpeed: 6.0, status: 'Seasonal Baseline' },
  'kew-eh-005': { temp: 1.7,  humidity: 79, precipitation: 0.0, windSpeed: 6.4, status: 'Seasonal Baseline' },
  'kew-eh-006': { temp: 1.4,  humidity: 80, precipitation: 0.0, windSpeed: 6.8, status: 'Seasonal Baseline' },
  'kew-eh-007': { temp: 1.2,  humidity: 78, precipitation: 0.0, windSpeed: 7.4, status: 'Seasonal Baseline' },
  'kew-eh-008': { temp: -1.2, humidity: 82, precipitation: 0.0, windSpeed: 7.8, status: 'Seasonal Baseline' },
  'kew-eh-009': { temp: 0.6,  humidity: 80, precipitation: 0.0, windSpeed: 7.0, status: 'Seasonal Baseline' },
  'kew-eh-010': { temp: 1.5,  humidity: 81, precipitation: 0.0, windSpeed: 7.2, status: 'Seasonal Baseline' },
  'kew-eh-011': { temp: -9.8, humidity: 44, precipitation: 0.0, windSpeed: 11.2, status: 'Seasonal Baseline' },
  'kew-eh-012': { temp: -8.4, humidity: 52, precipitation: 0.0, windSpeed: 10.4, status: 'Seasonal Baseline' },
  'kew-eh-013': { temp: 12.6, humidity: 68, precipitation: 0.0, windSpeed: 6.2, status: 'Seasonal Baseline' },
  'kew-eh-014': { temp: 9.4,  humidity: 66, precipitation: 0.0, windSpeed: 7.0, status: 'Seasonal Baseline' },
  'kew-eh-015': { temp: 12.8, humidity: 70, precipitation: 0.0, windSpeed: 6.8, status: 'Seasonal Baseline' },
  'kew-eh-016': { temp: 12.4, humidity: 69, precipitation: 0.0, windSpeed: 6.5, status: 'Seasonal Baseline' },
  'kew-eh-017': { temp: 11.1, humidity: 66, precipitation: 0.0, windSpeed: 7.4, status: 'Seasonal Baseline' },
  'kew-eh-018': { temp: 5.4,  humidity: 68, precipitation: 0.0, windSpeed: 8.2, status: 'Seasonal Baseline' },
  'kew-eh-019': { temp: 2.8,  humidity: 67, precipitation: 0.0, windSpeed: 9.1, status: 'Seasonal Baseline' },
  'kew-eh-020': { temp: 6.2,  humidity: 70, precipitation: 0.0, windSpeed: 9.4, status: 'Seasonal Baseline' },
  'kew-eh-021': { temp: 8.6,  humidity: 66, precipitation: 0.0, windSpeed: 7.2, status: 'Seasonal Baseline' },
  'kew-eh-022': { temp: 7.8,  humidity: 68, precipitation: 0.0, windSpeed: 7.5, status: 'Seasonal Baseline' },
  'kew-eh-023': { temp: 9.5,  humidity: 69, precipitation: 0.0, windSpeed: 7.8, status: 'Seasonal Baseline' },
  'kew-eh-024': { temp: 4.2,  humidity: 67, precipitation: 0.0, windSpeed: 7.6, status: 'Seasonal Baseline' },
  'kew-eh-025': { temp: 2.4,  humidity: 48, precipitation: 0.0, windSpeed: 8.5, status: 'Seasonal Baseline' },
  'kew-eh-026': { temp: -3.6, humidity: 46, precipitation: 0.0, windSpeed: 9.8, status: 'Seasonal Baseline' },
  'kew-eh-027': { temp: -4.8, humidity: 50, precipitation: 0.0, windSpeed: 9.2, status: 'Seasonal Baseline' },
};

import {
  resolveWithPersistentSwrCache,
  fetchCachedOpenMeteoBatchJson,
} from '@/lib/telemetry/persistent-telemetry-cache';

const CACHE_TTL_MS = 30 * 60 * 1000;
let cachedPayload: EcologicalHealthTelemetryPayload | null = null;
let cachedAtMs = 0;
let inFlightPromise: Promise<EcologicalHealthTelemetryPayload> | null = null;

export async function buildEcologicalHealthTelemetryPayload(options?: {
  forceRefresh?: boolean;
}): Promise<EcologicalHealthTelemetryPayload> {
  return resolveWithPersistentSwrCache<EcologicalHealthTelemetryPayload>({
    key: 'ecological-health',
    freshTtlMs: CACHE_TTL_MS,
    maxStaleWindowMs: 3 * 60 * 60 * 1000,
    lkgFallbackWindowMs: 72 * 60 * 60 * 1000,
    forceRefresh: options?.forceRefresh,
    isValidForCache: (p) => Boolean(p && p.isLiveSynced && p.syncedUnitsCount > 0),
    compute: () => computeEcologicalHealthUncached(options),
  });
}

async function computeEcologicalHealthUncached(options?: {
  forceRefresh?: boolean;
}): Promise<EcologicalHealthTelemetryPayload> {
  const forceRefresh = options?.forceRefresh === true;
  const now = Date.now();

  if (!forceRefresh && cachedPayload && now - cachedAtMs < CACHE_TTL_MS) {
    return cachedPayload;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const lats = ECOLOGICAL_HEALTH_COORDS.map((c) => c.lat).join(',');
      const lngs = ECOLOGICAL_HEALTH_COORDS.map((c) => c.lng).join(',');
      const elevs = ECOLOGICAL_HEALTH_COORDS.map((c) => c.elevM).join(',');

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&elevation=${elevs}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=Asia%2FKolkata`;
      const raw = await fetchCachedOpenMeteoBatchJson(url, {
        cacheKey: 'ecological-health-units',
        freshTtlMs: 3 * 60 * 60 * 1000,
        timeoutMs: 9000,
        forceRefresh,
      });
      if (!raw) {
        throw new Error('Open-Meteo ecological health batch unavailable');
      }
      const list = Array.isArray(raw) ? raw : [raw];
      const telemetryById: Record<string, LiveEcologicalMeteoReading> = {};
      let syncedUnitsCount = 0;

      ECOLOGICAL_HEALTH_COORDS.forEach((coord, idx) => {
        const cur = list[idx]?.current;
        const fallback = SEASONAL_WINTER_BASELINE[coord.id];
        if (cur && typeof cur.temperature_2m === 'number') {
          syncedUnitsCount++;
          telemetryById[coord.id] = {
            temp: Number(cur.temperature_2m.toFixed(1)),
            humidity: typeof cur.relative_humidity_2m === 'number' ? Math.round(cur.relative_humidity_2m) : fallback.humidity,
            precipitation: typeof cur.precipitation === 'number' ? Number(cur.precipitation.toFixed(1)) : 0,
            windSpeed: typeof cur.wind_speed_10m === 'number' ? Number(cur.wind_speed_10m.toFixed(1)) : fallback.windSpeed,
            status: 'Synced',
          };
        } else {
          telemetryById[coord.id] = fallback;
        }
      });

      const payload: EcologicalHealthTelemetryPayload = {
        isLiveSynced: syncedUnitsCount > 0,
        syncedAtUtc: new Date().toISOString(),
        syncedUnitsCount,
        totalUnitsCount: ECOLOGICAL_HEALTH_COORDS.length,
        telemetryById,
      };

      cachedPayload = payload;
      cachedAtMs = Date.now();
      return payload;
    } catch {
      if (cachedPayload) {
        const cachedCopy: Record<string, LiveEcologicalMeteoReading> = {};
        for (const [k, v] of Object.entries(cachedPayload.telemetryById)) {
          cachedCopy[k] = { ...v, status: 'Cached' };
        }
        return {
          ...cachedPayload,
          telemetryById: cachedCopy,
        };
      }
      return {
        isLiveSynced: false,
        syncedAtUtc: null,
        syncedUnitsCount: 0,
        totalUnitsCount: ECOLOGICAL_HEALTH_COORDS.length,
        telemetryById: SEASONAL_WINTER_BASELINE,
      };
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}
