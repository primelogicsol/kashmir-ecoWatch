'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Snowflake, AlertTriangle, MapPin, Activity,
  CheckCircle, Mountain, Eye, Clock,
  Triangle, Droplets, Radio, RefreshCw, ExternalLink, WifiOff, Globe
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { GlobalFilterBar, FilterSelect } from '@/components/common/GlobalFilterBar';
import { ModuleScopeRow, DEFAULT_SCOPE_PILL_MAP } from '@/components/common/ModuleScopeRow';
import { useGlobalFilter } from '@/context/GlobalFilterContext';
import { AvalancheRecord } from '@/data/hazard-avalanches';
import { useAvalancheIntelligence } from '@/hooks/useAvalancheIntelligence';
import type { AvalancheIntelligencePayload } from '@/lib/engines/avalanche-intelligence-engine';
import { RelatedHazardIntelligence } from '@/components/hazard/RelatedHazardIntelligence';
import { ScientificMonitoringStatus } from '@/components/common/ScientificMonitoringStatus';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';

// ─── Status & Verification helpers ─────────────────────────────────────────────

function getRiskBadgeVariant(risk: string): 'success' | 'warning' | 'danger' | 'critical' | 'default' {
  if (risk === 'Low') return 'success';
  if (risk === 'Moderate') return 'warning';
  if (risk === 'High') return 'danger';
  if (risk === 'Critical') return 'critical';
  return 'default';
}

function getRiskColor(risk: string) {
  if (risk === 'Low') return 'text-emerald-400';
  if (risk === 'Moderate') return 'text-amber-400';
  if (risk === 'High') return 'text-orange-400';
  if (risk === 'Critical') return 'text-red-400';
  return 'text-slate-400';
}

function getStatusBadge(status: string) {
  if (status === 'Active Warning') {
    return {
      text: 'Official Warning Active',
      className: 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse font-bold',
      icon: AlertTriangle,
    };
  }
  if (status === 'Telemetry Offline') {
    return {
      text: 'Telemetry Offline',
      className: 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold',
      icon: WifiOff,
    };
  }
  if (status === 'Watch') {
    return {
      text: 'Elevated Snowpack Watch',
      className: 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-medium',
      icon: Eye,
    };
  }
  if (status === 'Seasonal') {
    return {
      text: 'Seasonal Vulnerability',
      className: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      icon: Clock,
    };
  }
  return {
    text: 'Monitored (Normal)',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: CheckCircle,
  };
}

function getVerificationBadge(vs: string, isOffline: boolean) {
  if (isOffline) {
    return {
      text: 'Telemetry Offline · Terrain Baseline',
      className: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    };
  }
  if (vs.includes('GAC') || vs.includes('Gulmarg')) {
    return {
      text: 'GAC Field + Elevation NWP',
      className: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    };
  }
  if (vs.includes('Elevation-Downscaled')) {
    return {
      text: 'Elevation-Adjusted NWP Grid',
      className: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    };
  }
  return {
    text: 'NWP Cryosphere Monitored',
    className: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  };
}

const TYPE_ICON_COLOR: Record<string, string> = {
  Slab: 'text-sky-400',
  Powder: 'text-cyan-300',
  Wet: 'text-blue-400',
  Cornice: 'text-indigo-300',
};

function formatSnowCm(val: number | null | undefined, isOffline: boolean): string {
  if (isOffline || val === null || val === undefined) return '— (Offline)';
  return `${val} cm`;
}

function formatSnowDepth(valM: number | null | undefined, isOffline: boolean): string {
  if (isOffline || valM === null || valM === undefined) return '— (Offline)';
  const feet = (valM * 3.28084).toFixed(1);
  return `${valM.toFixed(2)} m (~${feet} ft)`;
}

// ─── Avalanche Card ──────────────────────────────────────────────────────────

function AvalancheCard({
  record,
  index,
  sachetStatus,
}: {
  record: AvalancheRecord;
  index: number;
  sachetStatus: 'Connected' | 'Unreachable' | 'Synchronizing';
}) {
  const isOffline =
    record.telemetryStatus === 'UNAVAILABLE' ||
    record.telemetryStatus === 'SYNCHRONIZING' ||
    (record.live_snow_depth === null && record.live_temperature === null);
  const riskToUse = record.live_risk_level || record.risk_level;
  const isCritical = riskToUse === 'Critical';
  const isHigh = riskToUse === 'High';
  const statusInfo = getStatusBadge(isOffline && !record.provenance?.is_official_government_alert ? 'Telemetry Offline' : record.current_status);
  const verInfo = getVerificationBadge(record.verification_status, isOffline);
  const StatusIcon = statusInfo.icon;
  const hasOfficialAlert = Boolean(record.provenance?.is_official_government_alert);
  const isTransboundary = record.scope === 'Transboundary / Extended';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.5) }}
      className="h-full"
    >
      <Card
        className={`glass-intense border-white/10 p-5 h-full flex flex-col gap-3 transition-all relative overflow-hidden group ${
          hasOfficialAlert || isCritical
            ? 'border-red-500/30 hover:border-red-500/50'
            : isHigh
            ? 'hover:border-orange-500/30'
            : 'hover:border-white/20'
        }`}
      >
        <div
          className={`absolute top-0 left-0 right-0 h-24 bg-gradient-to-b opacity-10 pointer-events-none ${
            hasOfficialAlert || isCritical
              ? 'from-red-500 to-transparent'
              : isHigh
              ? 'from-orange-500 to-transparent'
              : 'from-cyan-500 to-transparent'
          }`}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-2 relative z-10">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
              {record.name}
            </h3>
            <p className="text-[10px] text-slate-400 truncate mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              {record.district} · {record.scope}
            </p>
          </div>
          <Badge
            variant={isOffline && !hasOfficialAlert ? 'warning' : getRiskBadgeVariant(riskToUse)}
            size="sm"
            className="flex-shrink-0 text-[10px] shadow-sm"
          >
            {isOffline && !hasOfficialAlert ? `Baseline: ${record.risk_level}` : `Hazard: ${riskToUse}`}
          </Badge>
        </div>

        {/* Status + Verification badges */}
        <div className="flex flex-wrap gap-1.5">
          <span
            className={`text-[10px] px-2 py-0.5 rounded-[4px] border flex items-center gap-1 ${statusInfo.className}`}
          >
            <StatusIcon className="w-3 h-3" />
            {statusInfo.text}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-[4px] border ${verInfo.className}`}>
            {verInfo.text}
          </span>
        </div>

        {/* Official Warning, Outside-Jurisdiction Notice, Offline Feed, or Verified Non-Alert State */}
        {hasOfficialAlert ? (
          <div className="bg-red-500/20 border border-red-500/40 p-2.5 rounded text-[11px] text-red-100 space-y-1">
            <div className="font-bold flex items-center justify-between gap-1 text-red-300">
              <span className="flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                OFFICIAL AVALANCHE / SNOW WARNING
              </span>
              {record.provenance?.official_warning?.altitudeMeters ? (
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-red-950/70 border border-red-400/30">
                  &gt;{record.provenance.official_warning.altitudeMeters}m
                </span>
              ) : null}
            </div>
            <p className="text-[10px] leading-snug text-red-100">
              {record.provenance?.official_warning?.title}
            </p>
            {record.provenance?.official_warning?.instruction && (
              <p className="text-[10px] text-amber-200/95 font-medium border-t border-red-500/20 pt-1">
                Directive: {record.provenance.official_warning.instruction}
              </p>
            )}
          </div>
        ) : isTransboundary ? (
          <div className="bg-slate-800/70 border border-slate-600/30 px-2.5 py-1.5 rounded text-[10px] text-slate-300 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-cyan-400 shrink-0" /> Outside Indian NDMA CAP Coverage
            </span>
            <span className="text-[9px] text-slate-400">NWP Screened</span>
          </div>
        ) : sachetStatus !== 'Connected' ? (
          <div className="bg-amber-500/15 border border-amber-500/30 px-2.5 py-1.5 rounded text-[10px] text-amber-200 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1">
              <WifiOff className="w-3 h-3 text-amber-400 shrink-0" /> Official CAP Feed {sachetStatus === 'Synchronizing' ? 'Syncing' : 'Unreachable'}
            </span>
            <span className="text-[9px] text-amber-300/80">Verify SDMA</span>
          </div>
        ) : (
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded text-[10px] text-emerald-300 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-400" /> No Active District CAP Bulletin
            </span>
            <span className="text-[9px] text-emerald-400/70">CAP Verified</span>
          </div>
        )}

        {/* Key Numerical Snowpack & Ridge Telemetry Metrics */}
        {isOffline ? (
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5 text-[11px] text-amber-200 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="font-bold text-amber-300">Live NWP Telemetry Offline</div>
              <div className="text-[10px] text-amber-200/80">
                Weather values withheld so stale defaults are never mistaken for safe conditions.
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 text-xs bg-white/[0.02] rounded-lg p-2.5 border border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[11px]">72h Storm Snow</span>
              <span className="font-bold text-cyan-300 text-[11px]">
                {formatSnowCm(record.live_snowfall_72h, isOffline)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[11px]">Past 24h / Next 24h Snow</span>
              <span className="font-semibold text-sky-300 text-[11px]">
                {formatSnowCm(record.live_snowfall_24h, isOffline)} / {formatSnowCm(record.live_forecast_snow_24h, isOffline)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[11px]">Modeled Snow Depth</span>
              <span className="font-bold text-blue-300 text-[11px]">
                {formatSnowDepth(record.live_snow_depth, isOffline)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[11px]">Ridge Wind / Temp</span>
              <span className="text-slate-200 font-medium text-[11px]">
                {record.live_wind_speed ?? '—'} km/h
                {record.live_wind_gust && record.live_wind_gust > (record.live_wind_speed ?? 0) + 10
                  ? ` (gust ${record.live_wind_gust})`
                  : ''}{' '}
                · {record.live_temperature !== null && record.live_temperature !== undefined ? `${record.live_temperature} °C` : '—'}
              </span>
            </div>
          </div>
        )}

        {/* Terrain Parameters Grid */}
        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
          <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
            <span className="text-slate-400">Elevation</span>
            <span className="text-cyan-400 font-medium">{record.elevation_m.toLocaleString()} m</span>
          </div>
          <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
            <span className="text-slate-400">Slope &amp; Aspect</span>
            <span className="text-white font-medium">
              {record.slope_angle_deg}° · {record.aspect}
            </span>
          </div>
          <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
            <span className="text-slate-400">Type</span>
            <span className={`font-medium ${TYPE_ICON_COLOR[record.avalanche_type] || 'text-slate-300'}`}>
              {record.avalanche_type}
            </span>
          </div>
          <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
            <span className="text-slate-400">Hist. Events</span>
            <span className="text-amber-400 font-medium">{record.historical_events_count}</span>
          </div>
        </div>

        {/* Affected Infrastructure */}
        <div className="mt-1 flex items-start gap-1.5 text-[10px] text-slate-400">
          <Triangle className="w-3 h-3 flex-shrink-0 mt-0.5 text-cyan-400" />
          <span className="line-clamp-2">
            <strong className="text-slate-300">Route:</strong> {record.road_or_pass}
          </span>
        </div>

        {/* Footer with Scientific Provenance */}
        <div className="mt-auto pt-3 border-t border-white/5 flex flex-col gap-1 text-[9px] text-slate-400">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 min-w-0">
              <Activity className={`w-3 h-3 shrink-0 ${getRiskColor(riskToUse)}`} />
              <strong className="shrink-0">Trigger:</strong>{' '}
              <span className="text-slate-300 truncate">{record.dominant_trigger || 'Terrain Baseline'}</span>
            </span>
            <span className="text-slate-400 shrink-0">
              {record.last_updated
                ? new Date(record.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Offline'}
            </span>
          </div>
          <div className="text-[9px] text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="truncate">
              {record.provenance?.nwp_model || 'Elevation-Downscaled Open-Meteo NWP'}
            </span>
            <span className="truncate">
              {record.latitude.toFixed(2)}°N, {record.longitude.toFixed(2)}°E
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// ─── Avalanche Row ───────────────────────────────────────────────────────────

function AvalancheRow({ record, index }: { record: AvalancheRecord; index: number }) {
  const isOffline =
    record.telemetryStatus === 'UNAVAILABLE' ||
    record.telemetryStatus === 'SYNCHRONIZING' ||
    (record.live_snow_depth === null && record.live_temperature === null);
  const riskToUse = record.live_risk_level || record.risk_level;
  const statusInfo = getStatusBadge(
    isOffline && !record.provenance?.is_official_government_alert ? 'Telemetry Offline' : record.current_status
  );
  const StatusIcon = statusInfo.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.4) }}
    >
      <Card className="glass-intense border-white/10 p-4 hover:border-white/20 transition-all">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[200px] flex-1">
            <span className="text-sm font-bold text-white">{record.name}</span>
            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {record.district} · {record.scope}
            </div>
          </div>

          <div className="w-24 hidden md:block">
            <div className="text-[10px] text-slate-500">Elevation</div>
            <div className="text-xs font-bold text-cyan-400">{record.elevation_m.toLocaleString()} m</div>
          </div>

          <div className="w-28 hidden xl:block">
            <div className="text-[10px] text-slate-500">72h Storm Snow</div>
            <div className="text-xs font-semibold text-cyan-300">
              {formatSnowCm(record.live_snowfall_72h, isOffline)}
            </div>
          </div>

          <div className="w-32 hidden xl:block">
            <div className="text-[10px] text-slate-500">Snow Depth</div>
            <div className="text-xs text-blue-300">
              {formatSnowDepth(record.live_snow_depth, isOffline)}
            </div>
          </div>

          <div className="w-28 hidden lg:block">
            <div className="text-[10px] text-slate-500">Slope / Aspect</div>
            <div className="text-xs text-slate-300">
              {record.slope_angle_deg}° · {record.aspect}
            </div>
          </div>

          <div className="w-24">
            <div className="text-[10px] text-slate-500 mb-1">Hazard Level</div>
            <Badge variant={getRiskBadgeVariant(riskToUse)} size="sm" className="text-[10px]">
              {riskToUse}
            </Badge>
          </div>

          <div className="w-40 flex-shrink-0">
            <span
              className={`text-[10px] px-2 py-0.5 rounded-[4px] border flex items-center gap-1 ${statusInfo.className}`}
            >
              <StatusIcon className="w-3 h-3" />
              {statusInfo.text}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// ─── Client View Component ───────────────────────────────────────────────────

export function AvalanchesClientView({
  initialPayload,
}: {
  initialPayload?: AvalancheIntelligencePayload | null;
}) {
  const router = useRouter();
  const { filter } = useGlobalFilter();

  const {
    data: liveData,
    telemetryStatus,
    officialAlertsCount,
    warnedCorridorsCount,
    officialAlerts,
    gulmargReport,
    sachetStatus,
    gulmargStatus,
    loading,
    isStale,
    refresh,
    lastUpdated,
  } = useAvalancheIntelligence(initialPayload);

  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [seasonFilter, setSeasonFilter] = useState('all');

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  const avalancheTypes = ['Slab', 'Powder', 'Wet', 'Cornice'];
  const riskLevels = ['Critical', 'High', 'Moderate', 'Low'];
  const statuses = ['Active Warning', 'Watch', 'Seasonal', 'Normal', 'Telemetry Offline'];
  const seasons = ['Nov-Mar', 'Dec-Feb', 'Year-round'];

  const filteredData = useMemo(() => {
    return liveData.filter((d) => {
      const matchSearch =
        filter.searchQuery === '' ||
        d.name.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
        d.district.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
        d.road_or_pass.toLowerCase().includes(filter.searchQuery.toLowerCase());

      const matchScope = filter.scope === 'All' || d.scope === filter.scope;
      const matchDistrict = filter.district === 'All' || d.district === filter.district;

      const matchType = typeFilter === 'all' || d.avalanche_type === typeFilter;
      const matchRisk = riskFilter === 'all' || (d.live_risk_level || d.risk_level) === riskFilter;
      const matchStatus = statusFilter === 'all' || d.current_status === statusFilter;
      const matchSeason = seasonFilter === 'all' || d.season === seasonFilter;

      return matchSearch && matchScope && matchDistrict && matchType && matchRisk && matchStatus && matchSeason;
    });
  }, [filter, liveData, typeFilter, riskFilter, statusFilter, seasonFilter]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const extraActiveCount = [typeFilter, riskFilter, statusFilter, seasonFilter].filter(
    (f) => f !== 'all'
  ).length;

  const scopeCount = useMemo(() => {
    if (filter.scope === 'All') return 0;
    return liveData.filter((d) => d.scope === filter.scope).length;
  }, [filter.scope, liveData]);

  // Aggregate KPIs with authentic counts
  const criticalZones = liveData.filter(
    (d) =>
      (d.live_risk_level || d.risk_level) === 'Critical' ||
      (d.live_risk_level || d.risk_level) === 'High'
  ).length;
  const maxSnowDepthM = useMemo(() => {
    const valid = liveData
      .map((d) => d.live_snow_depth)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    return valid.length > 0 ? Math.max(...valid) : null;
  }, [liveData]);
  const highAltitude = liveData.filter((d) => d.elevation_m >= 4000).length;
  const totalEvents = liveData.reduce((sum, d) => sum + d.historical_events_count, 0);

  const advisoriesKpiValue =
    officialAlertsCount > 0
      ? `${officialAlertsCount} Bulletins (${warnedCorridorsCount} Corridors)`
      : sachetStatus === 'Connected'
      ? '0 Active (CAP Verified)'
      : sachetStatus === 'Synchronizing'
      ? 'Syncing CAP...'
      : 'CAP Feed Offline';

  const gacKpiValue =
    gulmargStatus !== 'Connected'
      ? 'Feed Offline'
      : gulmargReport?.isRecent
      ? 'Active Bulletin'
      : 'Seasonal Archive';

  const metrics = [
    { label: 'Monitored Corridors', value: liveData.length, icon: 'MapPin' },
    {
      label: 'Active Snow Advisories',
      value: advisoriesKpiValue,
      icon: 'Shield',
      color:
        officialAlertsCount > 0
          ? 'text-red-400'
          : sachetStatus === 'Connected'
          ? 'text-emerald-400'
          : 'text-amber-400',
    },
    {
      label: 'Critical / High Risk Zones',
      value: criticalZones,
      icon: 'AlertTriangle',
      color: criticalZones > 0 ? 'text-red-400' : 'text-slate-400',
    },
    {
      label: 'Peak Corridor Snowpack',
      value:
        maxSnowDepthM !== null
          ? `${maxSnowDepthM.toFixed(2)} m (~${(maxSnowDepthM * 3.28084).toFixed(1)} ft)`
          : 'Telemetry Offline',
      icon: 'Snowflake',
      color: maxSnowDepthM !== null && maxSnowDepthM >= 1.0 ? 'text-cyan-300' : 'text-amber-400',
    },
    {
      label: 'Gulmarg AC Feed',
      value: gacKpiValue,
      icon: 'Radio',
      color:
        gulmargStatus === 'Connected' && gulmargReport?.isRecent
          ? 'text-cyan-400'
          : 'text-slate-300',
    },
    { label: 'High-Altitude (4000m+)', value: highAltitude, icon: 'Mountain' },
    { label: 'Historical Events', value: totalEvents.toLocaleString(), icon: 'Activity' },
    {
      label: 'NWP Telemetry Stream',
      value: telemetryStatus === 'MODEL_SCREENING' ? 'Online (Elevation DEM)' : 'Offline',
      icon: 'HardDrive',
      color: telemetryStatus === 'MODEL_SCREENING' ? 'text-emerald-400' : 'text-amber-400',
    },
  ];

  const monitoringState =
    officialAlertsCount > 0
      ? 'ACTIVE OFFICIAL ALERT'
      : sachetStatus === 'Connected'
      ? 'NO ACTIVE ALERTS DETECTED'
      : 'MONITORING DELAYED';

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col">
      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <Heading
        label="Hazard Intelligence · High-Altitude Cryosphere & Snow Dynamics"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Hazard Intelligence', href: '/hazard-intelligence' },
          { label: 'Avalanches' },
        ]}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-cyan-400 to-sky-300 bg-clip-text text-transparent">
              Avalanche Risk Intelligence
            </span>
          </>
        }
        subtitle="Forensically verified mountain pass & cryosphere monitoring across 30 Western Himalayan corridors, fusing official DRDO-DGRE / SDMA CAP avalanche bulletins with elevation-downscaled snowpack telemetry."
        icon={<Snowflake className="w-6 h-6 text-cyan-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-cyan-600 to-sky-600 font-bold text-white shadow-lg"
              icon={<Droplets className="w-5 h-5" />}
              onClick={() => router.push('/hazard-intelligence/glofs')}
            >
              Glacial Lake &amp; GLOF Sentinel
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white font-bold"
              icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              onClick={refresh}
            >
              Sync Live Telemetry
            </Button>
          </div>
        }
        images={[
          '/images/hazard-intelligence/hazard-avalanches-snow.jpg',
          '/images/hazard-intelligence/hazard-command-center.jpg',
          '/images/hazard-intelligence/hazard-landslides-monitoring.jpg',
          '/images/hazard-intelligence/hazard-floods-riverine.jpg',
        ]}
        overlayClassName="bg-gradient-to-b from-[#060E1A]/85 via-[#0a1628]/65 to-[#060E1A]/85"
      />

      {/* ── KPI STRIP ────────────────────────────────────────────────────── */}
      <ModuleKpiStrip kpis={metrics} iconColor="text-cyan-500" />

      {/* ── SCIENTIFIC MONITORING STATUS & GULMARG AC ADVISORY ─────────────── */}
      <div className="container mx-auto px-6 mt-6 space-y-4">
        <ScientificMonitoringStatus
          programName="KEW Avalanche Hazard Status"
          hazardType="Avalanche"
          statusState={monitoringState}
          summaryText={
            officialAlertsCount > 0
              ? `${officialAlertsCount} active official DRDO-DGRE / SDMA snow & avalanche CAP warnings verified across Jammu & Kashmir and Ladakh (${warnedCorridorsCount} monitored alpine corridors affected). Suspend movement in warned avalanche paths and follow SDMA evacuation directives.`
              : sachetStatus === 'Connected'
              ? 'No active DRDO-DGRE / SDMA CAP avalanche bulletins identified for Indian monitored districts at this hour. Transboundary corridors are screened via elevation-adjusted NWP models.'
              : 'NDMA SACHET CAP gateway is currently unreachable or synchronizing. Do not assume absence of official avalanche warnings—consult J&K / Ladakh SDMA directly.'
          }
          sourceRegistryId="avalanche-hazard-bulletin"
          monitoringConnection={
            sachetStatus === 'Connected'
              ? 'Connected'
              : sachetStatus === 'Synchronizing'
              ? 'Synchronizing'
              : 'Unreachable'
          }
          modelStatus={telemetryStatus === 'MODEL_SCREENING' ? 'Active' : 'Delayed'}
          officialAuthority="DRDO-DGRE Chandigarh / J&K & Ladakh SDMA (NDMA CAP)"
          activeAlerts={officialAlerts.map((a) => ({
            title: a.title,
            pubDate: a.pubDate,
            issuingAuthority: a.issuingAuthority || 'DRDO-DGRE / SDMA',
            link: a.link,
            description: [a.description, a.instruction ? `Directive: ${a.instruction}` : '']
              .filter(Boolean)
              .join(' — '),
          }))}
        />

        {/* Gulmarg Avalanche Center Field Advisory Feed */}
        <div className="bg-cyan-950/30 border border-cyan-500/20 rounded-[8px] p-4 text-white backdrop-blur-md flex items-start gap-3">
          <div className="p-2 rounded-[6px] bg-cyan-500/10 text-cyan-400 mt-0.5 shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-cyan-300 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono uppercase tracking-wider">
                Gulmarg Avalanche Center (GAC) · In-Situ Snowpack RSS Feed
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-[4px] border font-mono ${
                  gulmargReport?.isRecent
                    ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30'
                    : 'bg-slate-800/80 text-slate-300 border-slate-600/40'
                }`}
              >
                {gulmargReport?.isRecent
                  ? 'Recent Field Bulletin'
                  : gulmargReport
                  ? `Archived RSS Post (${gulmargReport.ageDays ?? '14+'}d old)`
                  : 'RSS Standby'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 line-clamp-2">
              {gulmargReport
                ? gulmargReport.title
                : 'Gulmarg Avalanche Center public RSS feed has no recent winter bulletin posted; Apharwat sector is actively screened via DRDO-DGRE / J&K SDMA CAP warnings and 4,200 m elevation NWP telemetry.'}
            </p>
            <div className="text-[10px] text-slate-400 mt-2 flex flex-wrap items-center justify-between gap-2 font-mono">
              <span>
                Latest RSS Entry:{' '}
                {gulmargReport?.pubDate
                  ? new Date(gulmargReport.pubDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Unavailable'}
              </span>
              {gulmargReport?.link && (
                <a
                  href={gulmargReport.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline flex items-center gap-1 font-medium"
                >
                  View GAC RSS Entry <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── FILTER BAR ───────────────────────────────────────────────────── */}
      <div className="container mx-auto px-6 mt-4 relative z-40 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <>
              <FilterSelect
                value={typeFilter}
                onChange={setTypeFilter}
                placeholder="Avalanche Type"
                options={avalancheTypes.map((t) => ({ value: t, label: t }))}
              />
              <FilterSelect
                value={riskFilter}
                onChange={setRiskFilter}
                placeholder="Hazard Risk Level"
                options={riskLevels.map((r) => ({ value: r, label: r }))}
              />
              <FilterSelect
                value={statusFilter}
                onChange={setStatusFilter}
                placeholder="Advisory Status"
                options={statuses.map((s) => ({ value: s, label: s }))}
              />
              <FilterSelect
                value={seasonFilter}
                onChange={setSeasonFilter}
                placeholder="Season"
                options={seasons.map((s) => ({ value: s, label: s }))}
              />
            </>
          }
          extraActiveCount={extraActiveCount}
          onExtraFiltersClear={() => {
            setTypeFilter('all');
            setRiskFilter('all');
            setStatusFilter('all');
            setSeasonFilter('all');
          }}
        />
      </div>

      {/* ── SCOPE TABS & CONTROLS ────────────────────────────────────────── */}
      <ModuleScopeRow
        filteredCount={filteredData.length}
        totalCount={liveData.length}
        entityLabel="avalanche corridors"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scopePillMap={DEFAULT_SCOPE_PILL_MAP('Avalanche Zones')}
        scopeCount={scopeCount}
        onScopeChange={() => setCurrentPage(1)}
      />

      {/* ── DATA GRID / LIST ─────────────────────────────────────────────── */}
      <section className="py-8 flex-1">
        <div className="container mx-auto px-6">
          {telemetryStatus === 'UNAVAILABLE' && (
            <div className="bg-amber-950/50 text-amber-200 p-3.5 text-sm rounded-lg border border-amber-500/40 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <WifiOff className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <span>
                  <strong>Telemetry Offline:</strong> Open-Meteo NWP feed could not be reached. Placeholder numbers are suppressed; follow official DRDO-DGRE / SDMA warnings above.
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                className="whitespace-nowrap bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20 text-amber-200"
              >
                Retry Live Sync
              </Button>
            </div>
          )}

          {isStale && (
            <div className="bg-amber-500/20 text-amber-300 p-3 text-sm rounded border border-amber-500/30 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>
                  <strong>Cached Telemetry Display:</strong> Showing verified snapshot from{' '}
                  {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'an earlier session'}.
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                className="whitespace-nowrap bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20 text-amber-300"
              >
                Sync Gateway
              </Button>
            </div>
          )}

          {!loading && filteredData.length === 0 ? (
            <div className="text-center py-20 bg-white/5 border border-white/10 rounded-xl">
              <Mountain className="w-8 h-8 text-slate-500 mx-auto mb-3" />
              <div className="text-white font-medium mb-1">No avalanche corridors found</div>
              <div className="text-sm text-slate-400">Try adjusting your filters</div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedData.map((record, idx) => (
                <AvalancheCard
                  key={record.id}
                  record={record}
                  index={idx}
                  sachetStatus={sachetStatus}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {paginatedData.map((record, idx) => (
                <AvalancheRow key={record.id} record={record} index={idx} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8 pt-6 border-t border-white/10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="text-sm text-slate-400">
                Page <span className="text-white font-medium">{currentPage}</span> of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}

          {/* ── RELATED HAZARD INTELLIGENCE (6 CONTEXTUAL MODULES) ─────────── */}
          <RelatedHazardIntelligence currentModule="avalanches" />
        </div>
      </section>
    </main>
  );
}
