'use client';

import React, { useEffect, useState } from 'react';

export const SONAMARG_CORRIDOR_ID = 'wd-kas-03';
export const SONAMARG_RECENT_MODEL_URL = 'https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=34.2787&longitude=75.4719&start_date=2026-12-25&end_date=2026-12-26&daily=precipitation_sum,snowfall_sum,wind_gusts_10m_max&timezone=Asia%2FKolkata&models=gfs_global';
export const SONAMARG_ADVANCE_RUN_URL = 'https://single-runs-api.open-meteo.com/v1/forecast?latitude=34.2787&longitude=75.4719&run=2026-12-23T00%3A00&models=ecmwf_ifs,gfs_global&daily=precipitation_sum,snowfall_sum,wind_gusts_10m_max&timezone=GMT';

type Totals = { precipMm: number; snowfallCm: number; peakGustKmh: number };
type Archive = {
  recent: Totals | null;
  ecmwf: Totals | null;
  gfs: Totals | null;
  loading: boolean;
};
type JsonObject = Record<string, unknown>;

function asObject(value: unknown): JsonObject | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as JsonObject : null;
}

function readTotals(payload: unknown, dates: readonly string[], suffix = ''): Totals | null {
  const root = asObject(payload);
  const daily = asObject(root?.daily);
  const units = asObject(root?.daily_units);
  if (!root || !daily || !units || !Array.isArray(daily.time)) return null;
  // Reject malformed, incomplete, or mismatched archive responses; never invent values.
  if (typeof root.latitude !== 'number' || typeof root.longitude !== 'number' ||
      !Number.isFinite(root.latitude) || !Number.isFinite(root.longitude) ||
      Math.abs(root.latitude - 34.2787) > 0.25 || Math.abs(root.longitude - 75.4719) > 0.25) return null;
  const keys = ['precipitation_sum', 'snowfall_sum', 'wind_gusts_10m_max'].map(key => key + suffix);
  if (units[keys[0]] !== 'mm' || units[keys[1]] !== 'cm' || units[keys[2]] !== 'km/h') return null;
  const times = daily.time as unknown[];
  const indices = dates.map(date => times.indexOf(date));
  if (indices.some(index => index < 0)) return null;
  const read = (key: string): number[] | null => {
    const series = daily[key];
    if (!Array.isArray(series)) return null;
    const values = indices.map(index => series[index]);
    return values.every(value => typeof value === 'number' && Number.isFinite(value) && value >= 0)
      ? values as number[]
      : null;
  };
  const precip = read(keys[0]);
  const snow = read(keys[1]);
  const gust = read(keys[2]);
  if (!precip || !snow || !gust) return null;
  return {
    precipMm: precip.reduce((sum, value) => sum + value, 0),
    snowfallCm: snow.reduce((sum, value) => sum + value, 0),
    peakGustKmh: Math.max(...gust),
  };
}

export function useSonamargArchive(): Archive {
  const [archive, setArchive] = useState<Archive>({ recent: null, ecmwf: null, gfs: null, loading: true });
  useEffect(() => {
    const controller = new AbortController();
    const load = async (url: string): Promise<unknown> => {
      const response = await fetch(url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal });
      if (!response.ok) throw new Error('Model archive unavailable');
      return response.json();
    };
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    let disposed = false;
    Promise.allSettled([load(SONAMARG_RECENT_MODEL_URL), load(SONAMARG_ADVANCE_RUN_URL)])
      .then(([recent, advance]) => {
        if (disposed) return;
        const priorDates = ['2026-12-25', '2026-12-26', '2026-12-27'];
        const recentPayload = recent.status === 'fulfilled' ? recent.value : null;
        const advancePayload = advance.status === 'fulfilled' ? advance.value : null;
        setArchive({
          recent: asObject(recentPayload)?.utc_offset_seconds === 19800
            ? readTotals(recentPayload, ['2026-12-25', '2026-12-26']) : null,
          ecmwf: asObject(advancePayload)?.utc_offset_seconds === 0
            ? readTotals(advancePayload, priorDates, '_ecmwf_ifs') : null,
          gfs: asObject(advancePayload)?.utc_offset_seconds === 0
            ? readTotals(advancePayload, priorDates, '_gfs_global') : null,
          loading: false,
        });
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  return archive;
}

function formatTotals(value: Totals | null): string {
  return value
    ? `${value.precipMm.toFixed(1)} mm / ${value.snowfallCm.toFixed(1)} cm / ${value.peakGustKmh.toFixed(1)} km/h`
    : 'Unavailable';
}

export function SonamargArchivedModelContext({
  corridorId, archive, detailed = false,
}: { corridorId: string; archive: Archive; detailed?: boolean }) {
  if (corridorId !== SONAMARG_CORRIDOR_ID || archive.loading) return null;
  return (
    <div className="mt-1 text-[10px] font-normal leading-relaxed text-slate-300">
      <div className="text-slate-400">Archive 23 Dec 2026 00Z · valid 25–27 Dec UTC</div>
      <div className="text-slate-400">Precip / snowfall / peak gust</div>
      <div className="font-mono">ECMWF: {formatTotals(archive.ecmwf)}</div>
      <div className="font-mono">NOAA/GFS: {formatTotals(archive.gfs)}</div>
      {detailed && (
        <>
          <div className="mt-1 text-slate-400">25–26 Dec 2026 IST · GFS model estimate</div>
          <div className="font-mono">{formatTotals(archive.recent)}</div>
          <div className="text-slate-400">Archived model output; not station measurements or previously issued KEW alerts.</div>
          <div className="flex flex-wrap gap-x-3">
            <a href={SONAMARG_ADVANCE_RUN_URL} target="_blank" rel="noopener noreferrer" className="text-sky-300 underline underline-offset-2" onClick={event => event.stopPropagation()}>23 Dec archived run</a>
            <a href={SONAMARG_RECENT_MODEL_URL} target="_blank" rel="noopener noreferrer" className="text-sky-300 underline underline-offset-2" onClick={event => event.stopPropagation()}>25–26 Dec model estimates</a>
          </div>
        </>
      )}
    </div>
  );
}
