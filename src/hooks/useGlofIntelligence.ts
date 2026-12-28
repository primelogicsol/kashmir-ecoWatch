import { useState, useEffect, useCallback } from 'react';
import { GLOFRecord } from '@/data/hazard-glofs';
import type { GlofIntelligencePayload, GlofEnrichedRecord } from '@/lib/engines/glof-intelligence-engine';

export interface OfficialAlert {
  title: string;
  pubDate: string;
  link: string;
  district?: string;
  severity?: string;
}

export interface GlofIntelligenceState {
  data: GlofEnrichedRecord[];
  officialAlertsCount: number;
  officialAlerts: OfficialAlert[];
  sachetStatus: 'Connected' | 'Unreachable';
  loading: boolean;
  isStale: boolean;
  refresh: () => void;
}

export function useGlofIntelligence(
  initialRecords: GLOFRecord[],
  initialPayload?: GlofIntelligencePayload | null
): GlofIntelligenceState {
  const hasInitial = Boolean(initialPayload && Array.isArray(initialPayload.data));
  const [data, setData] = useState<GlofEnrichedRecord[]>(
    hasInitial ? initialPayload!.data : initialRecords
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
  const [loading, setLoading] = useState<boolean>(!hasInitial);
  const [isStale, setIsStale] = useState<boolean>(Boolean(initialPayload?.isStaleCache));

  const CACHE_KEY = 'kew_glof_cache_v3';
  const CACHE_DURATION = 3 * 60 * 1000;

  const fetchGlofData = useCallback(async (force = false) => {
    try {
      setLoading(true);
      setIsStale(false);

      if (!force && typeof window !== 'undefined') {
        const cachedStr = localStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          try {
            const cached = JSON.parse(cachedStr);
            if (Date.now() - cached.timestamp < CACHE_DURATION && Array.isArray(cached.data)) {
              setData(cached.data);
              setOfficialAlertsCount(cached.officialAlertsCount || 0);
              setOfficialAlerts(cached.officialAlerts || []);
              setSachetStatus(cached.sachetStatus || 'Connected');
              setLoading(false);
              return;
            }
          } catch {}
        }
      }

      const res = await fetch(
        force ? '/api/hazard-intelligence/glofs?refresh=1' : '/api/hazard-intelligence/glofs',
        { cache: 'no-store' }
      );

      if (!res.ok) throw new Error('Failed to fetch from GLOF API');
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        setData(json.data);
        setOfficialAlertsCount(json.official_alerts_count || 0);
        setOfficialAlerts(json.official_alerts || []);
        setSachetStatus(json.sachet_feed_status || 'Connected');
        setIsStale(Boolean(json.isStaleCache));

        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({
                timestamp: Date.now(),
                data: json.data,
                officialAlertsCount: json.official_alerts_count || 0,
                officialAlerts: json.official_alerts || [],
                sachetStatus: json.sachet_feed_status || 'Connected',
              })
            );
          } catch {}
        }
      } else {
        throw new Error('Invalid GLOF API payload');
      }
    } catch (err) {
      console.warn('GLOF API refresh warning:', err);
      setIsStale(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasInitial) {
      fetchGlofData(false);
    }
  }, [fetchGlofData, hasInitial]);

  return {
    data,
    officialAlertsCount,
    officialAlerts,
    sachetStatus,
    loading,
    isStale,
    refresh: () => fetchGlofData(true),
  };
}
