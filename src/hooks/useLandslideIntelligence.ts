import { useState, useEffect, useCallback } from 'react';
import {
  LandslideRecord,
  RoadCorridor,
  OfficialBulletin,
  LandslideScope,
  SlideType,
  SusceptibilityRating,
  NowcastHazardLevel,
  LandslideTrigger,
  LandslideVerification,
  OfficialWarningStatus,
  GeologicalVerificationStatus,
  getInitialLandslideSnapshot,
} from '@/data/hazard-landslides';
import type {
  LandslideIntelligencePayload,
  LandslideSummaryPayload,
} from '@/lib/engines/landslide-intelligence-engine';

export type {
  LandslideRecord,
  RoadCorridor,
  OfficialBulletin,
  LandslideScope,
  SlideType,
  SusceptibilityRating,
  NowcastHazardLevel,
  LandslideTrigger,
  LandslideVerification,
  OfficialWarningStatus,
  GeologicalVerificationStatus,
};

export type EnhancedLandslideRecord = LandslideRecord;

// Bumped cache key to purge legacy v4 static-Nov-2026 / 0-nowcast cache
const CACHE_KEY = 'landslide_intelligence_v5_cap_nwp';

export type LandslideSummaryState = Partial<LandslideSummaryPayload> & {
  totalMonitoredZones: number;
  activeCorridorsCount: number;
  officialWarningsCount: number;
  highSusceptibilityCount: number;
  highNowcastCount: number;
  criticalCorridorAlerts: number;
  lastTelemetrySync: string;
};

export function useLandslideIntelligence(
  initialPayload?: LandslideIntelligencePayload | null
) {
  const fallback = getInitialLandslideSnapshot();

  const [records, setRecords] = useState<LandslideRecord[]>(
    initialPayload?.records ?? fallback.records
  );
  const [roadCorridors, setRoadCorridors] = useState<RoadCorridor[]>(
    initialPayload?.roadCorridors ?? fallback.roadCorridors
  );
  const [officialBulletins, setOfficialBulletins] = useState<OfficialBulletin[]>(
    initialPayload?.officialBulletins ?? fallback.officialBulletins
  );
  const [telemetryStatus, setTelemetryStatus] = useState<
    'MODEL_SCREENING' | 'UNAVAILABLE' | 'SYNCHRONIZING'
  >(initialPayload?.telemetryStatus ?? 'SYNCHRONIZING');
  const [summary, setSummary] = useState<LandslideSummaryState>(
    initialPayload?.summary ?? {
      ...fallback.summary,
      highNowcastCount: 0,
    }
  );
  const [loading, setLoading] = useState<boolean>(!initialPayload);
  const [error, setError] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(false);

  const applyPayload = useCallback((json: LandslideIntelligencePayload) => {
    setRecords(json.records);
    setTelemetryStatus(json.telemetryStatus || 'UNAVAILABLE');
    if (json.roadCorridors) setRoadCorridors(json.roadCorridors);
    if (json.officialBulletins) setOfficialBulletins(json.officialBulletins);
    if (json.summary) {
      setSummary((prev) => ({
        ...prev,
        ...json.summary,
      }));
    }
  }, []);

  const fetchIntelligence = useCallback(
    async (force = false) => {
      try {
        setLoading(true);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('landslide_intelligence_v4');
        }

        const endpoint = force
          ? '/api/hazard-intelligence/landslides?refresh=1'
          : '/api/hazard-intelligence/landslides';
        const res = await fetch(endpoint, {
          cache: 'no-store',
        });

        if (!res.ok) {
          throw new Error(`Landslides API returned HTTP ${res.status}`);
        }

        const json: LandslideIntelligencePayload = await res.json();
        if (json.success && json.records) {
          applyPayload(json);
          setIsStale(false);
          setError(false);

          try {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({
                timestamp: Date.now(),
                payload: json,
              })
            );
          } catch {
            // Ignore localStorage quota errors
          }
          return;
        }
        throw new Error('Invalid JSON payload');
      } catch (err) {
        console.warn('[Landslides Hook] Live sync failed, checking cache or fallback:', err);
        try {
          const cached = localStorage.getItem(CACHE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (
              Date.now() - parsed.timestamp < 30 * 60 * 1000 &&
              parsed.payload?.records?.length
            ) {
              applyPayload(parsed.payload);
              setIsStale(true);
              return;
            }
          }
        } catch {
          // Fall through
        }
        if (!initialPayload) {
          setTelemetryStatus('UNAVAILABLE');
        }
        setIsStale(true);
        setError(true);
      } finally {
        setLoading(false);
      }
    },
    [applyPayload, initialPayload]
  );

  useEffect(() => {
    if (initialPayload) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('landslide_intelligence_v4');
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
              timestamp: Date.now(),
              payload: initialPayload,
            })
          );
        } catch {}
      }
      return;
    }
    fetchIntelligence();
  }, [fetchIntelligence, initialPayload]);

  return {
    data: records,
    records,
    roadCorridors,
    officialBulletins,
    telemetryStatus,
    summary,
    loading,
    error,
    isStale,
    refresh: () => fetchIntelligence(true),
  };
}
