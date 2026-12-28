import { useState, useEffect, useCallback } from 'react';
import { FlashFloodRecord, flashFloodData } from '@/data/hazard-flash-floods';
import type {
  FlashFloodAlertBannerItem,
  FlashFloodIntelligencePayload,
} from '@/lib/engines/flash-flood-intelligence-engine';

export type OfficialAlert = FlashFloodAlertBannerItem;

export interface FlashFloodIntelligenceResult {
  data: FlashFloodRecord[];
  telemetryStatus: 'MODEL_SCREENING' | 'UNAVAILABLE' | 'SYNCHRONIZING';
  officialAlertsCount: number;
  officialAlerts: OfficialAlert[];
  sachetStatus: 'Connected' | 'Unreachable' | 'Synchronizing';
  forecastSource: string;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  isStale: boolean;
  refresh: () => void;
}

const CACHE_KEY = 'kew_flash_flood_data_v4_swr_cap';
const CACHE_EXPIRY_MS = 2 * 60 * 1000;

interface CachedData {
  timestamp: number;
  payload: FlashFloodIntelligencePayload;
}

export function useFlashFloodIntelligence(
  initialPayload?: FlashFloodIntelligencePayload | null
): FlashFloodIntelligenceResult {
  const [data, setData] = useState<FlashFloodRecord[]>(
    initialPayload?.data ?? flashFloodData
  );
  const [telemetryStatus, setTelemetryStatus] = useState<
    'MODEL_SCREENING' | 'UNAVAILABLE' | 'SYNCHRONIZING'
  >(initialPayload?.telemetryStatus ?? 'SYNCHRONIZING');
  const [officialAlertsCount, setOfficialAlertsCount] = useState<number>(
    initialPayload?.official_alerts_count ?? 0
  );
  const [officialAlerts, setOfficialAlerts] = useState<OfficialAlert[]>(
    initialPayload?.official_alerts ?? []
  );
  const [sachetStatus, setSachetStatus] = useState<
    'Connected' | 'Unreachable' | 'Synchronizing'
  >(initialPayload?.sachet_feed_status ?? 'Synchronizing');
  const [forecastSource, setForecastSource] = useState<string>(
    initialPayload?.forecast_source ?? 'Open-Meteo Hourly Catchment Runoff Screening'
  );
  const [loading, setLoading] = useState<boolean>(!initialPayload);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    initialPayload?.timestamp ?? null
  );
  const [isStale, setIsStale] = useState<boolean>(false);

  const applyPayload = useCallback((json: FlashFloodIntelligencePayload) => {
    setData(json.data);
    setTelemetryStatus(json.telemetryStatus || 'UNAVAILABLE');
    setOfficialAlertsCount(json.official_alerts_count || 0);
    setOfficialAlerts(json.official_alerts || []);
    setSachetStatus(json.sachet_feed_status || 'Unreachable');
    setForecastSource(json.forecast_source || 'Open-Meteo Hourly NWP');
    setLastUpdated(json.timestamp || new Date().toISOString());
  }, []);

  const fetchRealTimeData = useCallback(
    async (force = false) => {
      try {
        setLoading(true);
        setError(null);
        setIsStale(false);

        if (typeof window !== 'undefined') {
          localStorage.removeItem('kew_flash_flood_data_v2');
          localStorage.removeItem('kew_flash_flood_data_v3_cap');
          if (!force) {
            const cachedStr = localStorage.getItem(CACHE_KEY);
            if (cachedStr) {
              try {
                const cached: CachedData = JSON.parse(cachedStr);
                if (
                  cached?.payload?.data &&
                  Date.now() - cached.timestamp < CACHE_EXPIRY_MS
                ) {
                  applyPayload(cached.payload);
                  setLoading(false);
                  return;
                }
              } catch {}
            }
          }
        }

        const endpoint = force
          ? '/api/hazard-intelligence/flash-floods?refresh=1'
          : '/api/hazard-intelligence/flash-floods';
        const res = await fetch(endpoint, {
          headers: { 'Cache-Control': 'no-cache' },
          cache: 'no-store',
        });

        if (!res.ok) {
          throw new Error(`Flash Flood API responded with HTTP ${res.status}`);
        }

        const json: FlashFloodIntelligencePayload = await res.json();
        if (json.success && Array.isArray(json.data)) {
          applyPayload(json);
          if (typeof window !== 'undefined') {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ timestamp: Date.now(), payload: json })
            );
          }
        } else {
          throw new Error('Malformed payload from Flash Floods endpoint');
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Live fetch failed';
        setError(msg);

        let restored = false;
        if (typeof window !== 'undefined') {
          const cachedStr = localStorage.getItem(CACHE_KEY);
          if (cachedStr) {
            try {
              const cached: CachedData = JSON.parse(cachedStr);
              if (cached?.payload?.data) {
                applyPayload(cached.payload);
                setIsStale(true);
                restored = true;
              }
            } catch {}
          }
        }

        if (!restored && !initialPayload) {
          setTelemetryStatus('UNAVAILABLE');
          setSachetStatus('Unreachable');
          setData(
            flashFloodData.map((r) => ({
              ...r,
              current_status: 'Telemetry Offline',
              telemetryStatus: 'UNAVAILABLE',
              past_rainfall_6h: null,
              past_rainfall_24h: null,
              past_rainfall_72h: null,
              forecast_rainfall_24h: null,
              peak_hourly_intensity: null,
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
        localStorage.removeItem('kew_flash_flood_data_v2');
        localStorage.removeItem('kew_flash_flood_data_v3_cap');
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ timestamp: Date.now(), payload: initialPayload })
        );
      }
      return;
    }
    fetchRealTimeData();
  }, [fetchRealTimeData, initialPayload]);

  return {
    data,
    telemetryStatus,
    officialAlertsCount,
    officialAlerts,
    sachetStatus,
    forecastSource,
    loading,
    error,
    lastUpdated,
    isStale,
    refresh: () => fetchRealTimeData(true),
  };
}
