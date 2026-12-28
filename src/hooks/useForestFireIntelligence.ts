import { useState, useEffect, useCallback } from 'react';
import { ForestFireRecord } from '@/data/hazard-forest-fires';
import type {
  ForestFireIntelligencePayload,
  ForestFireEnrichedRecord,
} from '@/lib/engines/forest-fire-intelligence-engine';

export interface LiveFireData {
  live_temperature: number | null;
  live_humidity: number | null;
  live_wind_speed: number | null;
  live_soil_moisture: number | null;
  live_risk_level: string;
  dominant_trigger: string;
  last_updated: string | null;
}

export interface LiveFireDataMap {
  [id: string]: LiveFireData;
}

export interface OfficialAlert {
  title: string;
  pubDate: string;
  link: string;
  district?: string;
  severity?: string;
}

function toLiveMap(records: ForestFireEnrichedRecord[]): LiveFireDataMap {
  const map: LiveFireDataMap = {};
  for (const r of records) {
    map[r.id] = {
      live_temperature: r.live_temperature !== undefined ? r.live_temperature : null,
      live_humidity: r.live_humidity !== undefined ? r.live_humidity : null,
      live_wind_speed: r.live_wind_speed !== undefined ? r.live_wind_speed : null,
      live_soil_moisture: r.live_soil_moisture !== undefined ? r.live_soil_moisture : null,
      live_risk_level: r.live_risk_level ?? 'Low',
      dominant_trigger: r.dominant_trigger ?? 'Telemetry Offline',
      last_updated: r.last_updated ?? null,
    };
  }
  return map;
}

export function useForestFireIntelligence(
  registry: ForestFireRecord[],
  initialPayload?: ForestFireIntelligencePayload | null
) {
  const hasInitial = Boolean(initialPayload && Array.isArray(initialPayload.data));
  const [data, setData] = useState<ForestFireEnrichedRecord[]>(
    hasInitial ? initialPayload!.data : registry
  );
  const [liveData, setLiveData] = useState<LiveFireDataMap | null>(
    hasInitial ? toLiveMap(initialPayload!.data) : null
  );
  const [officialAlertsCount, setOfficialAlertsCount] = useState<number>(
    hasInitial ? initialPayload!.official_alerts_count : 0
  );
  const [officialAlerts, setOfficialAlerts] = useState<OfficialAlert[]>(
    hasInitial ? (initialPayload!.official_alerts as unknown as OfficialAlert[]) : []
  );
  const [sachetStatus, setSachetStatus] = useState<'Connected' | 'Unreachable'>(
    hasInitial ? initialPayload!.sachet_feed_status : 'Connected'
  );
  const [firmsStatus, setFirmsStatus] = useState<string>(
    initialPayload?.firms_feed_status || 'CAP + NWP Active'
  );
  const [loading, setLoading] = useState<boolean>(!hasInitial);
  const [error, setError] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(Boolean(initialPayload?.isStaleCache));

  const CACHE_KEY = 'kew_forest_fire_cache_v3';
  const CACHE_TIME = 3 * 60 * 1000;

  const fetchFireData = useCallback(async (force = false) => {
    try {
      setLoading(true);
      setError(false);
      setIsStale(false);

      if (!force && typeof window !== 'undefined') {
        const cachedStr = localStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          try {
            const cached = JSON.parse(cachedStr);
            if (Date.now() - cached.timestamp < CACHE_TIME && Array.isArray(cached.data)) {
              setData(cached.data);
              setLiveData(cached.liveData);
              setOfficialAlertsCount(cached.officialAlertsCount || 0);
              setOfficialAlerts(cached.officialAlerts || []);
              setSachetStatus(cached.sachetStatus || 'Connected');
              setFirmsStatus(cached.firmsStatus || 'CAP + NWP Active');
              setLoading(false);
              return;
            }
          } catch {}
        }
      }

      const res = await fetch(
        force
          ? '/api/hazard-intelligence/forest-fires?refresh=1'
          : '/api/hazard-intelligence/forest-fires',
        { cache: 'no-store' }
      );

      if (!res.ok) throw new Error('API failed');
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        const newMap = toLiveMap(json.data);
        setData(json.data);
        setLiveData(newMap);
        setOfficialAlertsCount(json.official_alerts_count || 0);
        setOfficialAlerts(json.official_alerts || []);
        setSachetStatus(json.sachet_feed_status || 'Connected');
        setFirmsStatus(json.firms_feed_status || 'CAP + NWP Active');
        setIsStale(Boolean(json.isStaleCache));

        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({
                timestamp: Date.now(),
                data: json.data,
                liveData: newMap,
                officialAlertsCount: json.official_alerts_count || 0,
                officialAlerts: json.official_alerts || [],
                sachetStatus: json.sachet_feed_status || 'Connected',
                firmsStatus: json.firms_feed_status || 'CAP + NWP Active',
              })
            );
          } catch {}
        }
      } else {
        throw new Error('Invalid JSON payload');
      }
    } catch (e) {
      console.warn('Forest fire hook refresh warning:', e);
      setIsStale(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasInitial) {
      fetchFireData(false);
    }
  }, [fetchFireData, hasInitial]);

  return {
    data,
    liveData,
    officialAlertsCount,
    officialAlerts,
    sachetStatus,
    firmsStatus,
    loading,
    error,
    isStale,
    refresh: () => fetchFireData(true),
  };
}
