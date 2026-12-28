import { useState, useEffect, useCallback } from 'react';
import { AvalancheRecord, avalancheData } from '@/data/hazard-avalanches';
import type {
  AvalancheIntelligencePayload,
  GulmargReport,
} from '@/lib/engines/avalanche-intelligence-engine';
import type { VerifiedSachetCapAlert } from '@/lib/sachet-cap-ingestion';

export type OfficialAlert = VerifiedSachetCapAlert;
export type { GulmargReport };

export interface AvalancheIntelligenceResult {
  data: AvalancheRecord[];
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE' | 'SYNCHRONIZING';
  officialAlertsCount: number;
  avalancheSpecificAlertsCount: number;
  warnedCorridorsCount: number;
  officialAlerts: OfficialAlert[];
  gulmargReport: GulmargReport | null;
  sachetStatus: 'Connected' | 'Unreachable' | 'Synchronizing';
  gulmargStatus: 'Connected' | 'Unreachable';
  vpsDiskUsageBytes: number;
  loading: boolean;
  error: string | null;
  isStale: boolean;
  lastUpdated: string | null;
  refresh: () => void;
}

// Bumped cache key to invalidate legacy v3 mock/valley-coordinate cache
const CACHE_KEY = 'kew_avalanche_cache_v4_cap_elev';
const CACHE_DURATION_MS = 2 * 60 * 1000; // 2 minutes

interface CachedPayload {
  timestamp: number;
  payload: AvalancheIntelligencePayload;
}

export function useAvalancheIntelligence(
  initialPayload?: AvalancheIntelligencePayload | null
): AvalancheIntelligenceResult {
  const [data, setData] = useState<AvalancheRecord[]>(
    initialPayload?.data ?? avalancheData
  );
  const [telemetryStatus, setTelemetryStatus] = useState<
    'MODEL_SCREENING' | 'UNAVAILABLE' | 'SYNCHRONIZING'
  >(initialPayload?.telemetryStatus ?? 'SYNCHRONIZING');
  const [officialAlertsCount, setOfficialAlertsCount] = useState<number>(
    initialPayload?.official_alerts_count ?? 0
  );
  const [avalancheSpecificAlertsCount, setAvalancheSpecificAlertsCount] =
    useState<number>(initialPayload?.avalanche_specific_alerts_count ?? 0);
  const [warnedCorridorsCount, setWarnedCorridorsCount] = useState<number>(
    initialPayload?.warned_corridors_count ?? 0
  );
  const [officialAlerts, setOfficialAlerts] = useState<OfficialAlert[]>(
    initialPayload?.official_alerts ?? []
  );
  const [gulmargReport, setGulmargReport] = useState<GulmargReport | null>(
    initialPayload?.gulmarg_ac_latest ?? null
  );
  const [sachetStatus, setSachetStatus] = useState<
    'Connected' | 'Unreachable' | 'Synchronizing'
  >(initialPayload?.sachet_feed_status ?? 'Synchronizing');
  const [gulmargStatus, setGulmargStatus] = useState<'Connected' | 'Unreachable'>(
    initialPayload?.gulmarg_feed_status ?? 'Unreachable'
  );
  const [vpsDiskUsageBytes] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(!initialPayload);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    initialPayload?.timestamp ?? null
  );

  const applyPayload = useCallback((json: AvalancheIntelligencePayload) => {
    setData(json.data);
    setTelemetryStatus(json.telemetryStatus || 'UNAVAILABLE');
    setOfficialAlertsCount(json.official_alerts_count || 0);
    setAvalancheSpecificAlertsCount(json.avalanche_specific_alerts_count || 0);
    setWarnedCorridorsCount(json.warned_corridors_count || 0);
    setOfficialAlerts(json.official_alerts || []);
    setGulmargReport(json.gulmarg_ac_latest || null);
    setSachetStatus(json.sachet_feed_status || 'Unreachable');
    setGulmargStatus(json.gulmarg_feed_status || 'Unreachable');
    setLastUpdated(json.timestamp || new Date().toISOString());
  }, []);

  const fetchLiveData = useCallback(
    async (force = false) => {
      try {
        setLoading(true);
        setError(null);
        setIsStale(false);

        if (typeof window !== 'undefined') {
          // Purge legacy v3 cache if still present in user browser
          localStorage.removeItem('kew_avalanche_cache_v3');

          if (!force) {
            const cachedStr = localStorage.getItem(CACHE_KEY);
            if (cachedStr) {
              try {
                const cached: CachedPayload = JSON.parse(cachedStr);
                if (
                  cached?.payload?.data &&
                  Date.now() - cached.timestamp < CACHE_DURATION_MS
                ) {
                  applyPayload(cached.payload);
                  setLoading(false);
                  return;
                }
              } catch (e) {
                console.error('Error parsing client avalanche cache:', e);
              }
            }
          }
        }

        const endpoint = force
          ? '/api/hazard-intelligence/avalanches?refresh=1'
          : '/api/hazard-intelligence/avalanches';

        const response = await fetch(endpoint, {
          headers: { 'Cache-Control': 'no-cache' },
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error(
            `Avalanche Intelligence API responded with status ${response.status}`
          );
        }

        const json: AvalancheIntelligencePayload = await response.json();

        if (json.success && Array.isArray(json.data)) {
          applyPayload(json);

          if (typeof window !== 'undefined') {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({
                timestamp: Date.now(),
                payload: json,
              })
            );
          }
        } else {
          throw new Error('Malformed payload returned from avalanches route');
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Failed to fetch verified real-time avalanche hazard data';
        console.error('Avalanche API Ingestion Error:', err);
        setError(msg);

        let restoredFromCache = false;
        if (typeof window !== 'undefined') {
          const cachedStr = localStorage.getItem(CACHE_KEY);
          if (cachedStr) {
            try {
              const cached: CachedPayload = JSON.parse(cachedStr);
              if (cached?.payload?.data) {
                applyPayload(cached.payload);
                setIsStale(true);
                restoredFromCache = true;
              }
            } catch {}
          }
        }

        if (!restoredFromCache && !initialPayload) {
          setTelemetryStatus('UNAVAILABLE');
          setSachetStatus('Unreachable');
          setData(
            avalancheData.map((r) => ({
              ...r,
              current_status: 'Telemetry Offline',
              telemetryStatus: 'UNAVAILABLE',
              live_snowfall_24h: null,
              live_snowfall_72h: null,
              live_forecast_snow_24h: null,
              live_snow_depth: null,
              live_wind_speed: null,
              live_wind_gust: null,
              live_temperature: null,
              dominant_trigger: 'Telemetry Offline — Live NWP Fetch Failed',
              last_updated: null,
            }))
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [applyPayload, initialPayload]
  );

  useEffect(() => {
    if (initialPayload) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('kew_avalanche_cache_v3');
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            timestamp: Date.now(),
            payload: initialPayload,
          })
        );
      }
      return;
    }
    fetchLiveData();
  }, [fetchLiveData, initialPayload]);

  return {
    data,
    telemetryStatus,
    officialAlertsCount,
    avalancheSpecificAlertsCount,
    warnedCorridorsCount,
    officialAlerts,
    gulmargReport,
    sachetStatus,
    gulmargStatus,
    vpsDiskUsageBytes,
    loading,
    error,
    isStale,
    lastUpdated,
    refresh: () => fetchLiveData(true),
  };
}
