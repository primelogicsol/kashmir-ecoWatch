'use client';

import { useRouter } from 'next/navigation';
import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { GlobalFilterBar, FilterSelect } from '@/components/common/GlobalFilterBar';
import { ModuleScopeRow, DEFAULT_SCOPE_PILL_MAP } from '@/components/common/ModuleScopeRow';
import { useGlobalFilter } from '@/context/GlobalFilterContext';
import {
  Zap, Activity, MapPin, AlertTriangle, CheckCircle,
  Waves, RefreshCw, WifiOff, Globe
} from 'lucide-react';
import { motion } from 'framer-motion';

import { FlashFloodRecord } from '@/data/hazard-flash-floods';
import { useFlashFloodIntelligence } from '@/hooks/useFlashFloodIntelligence';
import type { FlashFloodIntelligencePayload } from '@/lib/engines/flash-flood-intelligence-engine';
import { RelatedHazardIntelligence } from '@/components/hazard/RelatedHazardIntelligence';
import { ScientificMonitoringStatus } from '@/components/common/ScientificMonitoringStatus';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';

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
  if (status === 'Active Alert') {
    return {
      text: 'Official Breach / Alert',
      className: 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse font-bold',
    };
  }
  if (status === 'Telemetry Offline') {
    return {
      text: 'Telemetry Offline',
      className: 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold',
    };
  }
  if (status === 'Watch') {
    return {
      text: 'Elevated Runoff Watch',
      className: 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-medium',
    };
  }
  if (status === 'Seasonal Risk') {
    return {
      text: 'Seasonal Vulnerability',
      className: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    };
  }
  return {
    text: 'Monitored (Normal)',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  };
}

function getVerificationBadge(vs: string, isOffline: boolean) {
  if (isOffline) {
    return {
      text: 'Telemetry Offline · Baseline',
      className: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    };
  }
  if (vs.includes('CWC') || vs.includes('I&FC') || vs.includes('Breach')) {
    return {
      text: 'Official CWC / I&FC Bulletin + NWP',
      className: 'bg-red-500/15 text-red-200 border-red-500/30',
    };
  }
  if (vs.includes('Basin Telemetry') || vs === 'Verified') {
    return {
      text: 'Basin Telemetry Corroborated',
      className: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    };
  }
  return {
    text: 'Hourly NWP Runoff Screened',
    className: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  };
}

function FlashFloodCard({
  record,
  index,
  sachetStatus,
}: {
  record: FlashFloodRecord;
  index: number;
  sachetStatus: 'Connected' | 'Unreachable' | 'Synchronizing';
}) {
  const isOffline =
    record.telemetryStatus === 'UNAVAILABLE' ||
    record.telemetryStatus === 'SYNCHRONIZING' ||
    (record.past_rainfall_24h === null && record.forecast_rainfall_24h === null);
  const riskToUse = record.live_risk_level || record.risk_level;
  const isCritical = riskToUse === 'Critical';
  const isHigh = riskToUse === 'High';
  const hasOfficialAlert = Boolean(record.provenance?.is_official_government_alert);
  const isTransboundary = record.scope === 'Transboundary / Extended';
  const statusInfo = getStatusBadge(
    isOffline && !hasOfficialAlert ? 'Telemetry Offline' : record.current_status
  );
  const verInfo = getVerificationBadge(record.verification_status, isOffline);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.5) }}
      className="h-full"
    >
      <Card
        className={`glass-intense p-5 h-full flex flex-col gap-3 transition-all relative overflow-hidden group ${
          hasOfficialAlert || isCritical
            ? 'border-red-500/35 hover:border-red-500/55'
            : 'border-white/10 hover:border-white/20'
        }`}
      >
        <div
          className={`absolute top-0 left-0 right-0 h-24 bg-gradient-to-b opacity-10 pointer-events-none ${
            hasOfficialAlert || isCritical
              ? 'from-red-500 to-transparent'
              : isHigh
              ? 'from-amber-500 to-transparent'
              : 'from-indigo-500 to-transparent'
          }`}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-2 relative z-10">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate group-hover:text-blue-300 transition-colors">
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
            {isOffline && !hasOfficialAlert
              ? `Baseline: ${record.risk_level}`
              : `Runoff: ${riskToUse} ${record.live_trend === 'Rising' ? '↑' : record.live_trend === 'Falling' ? '↓' : ''}`}
          </Badge>
        </div>

        {/* Status + Verification badges */}
        <div className="flex flex-wrap gap-1.5">
          <span className={`text-[10px] px-2 py-0.5 rounded-[4px] border ${statusInfo.className}`}>
            {statusInfo.text}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-[4px] border ${verInfo.className}`}>
            {verInfo.text}
          </span>
        </div>

        {/* Official Warning / Outside-Jurisdiction / Verified Non-Alert State */}
        {hasOfficialAlert ? (
          <div className="bg-red-500/20 border border-red-500/40 p-2.5 rounded text-[11px] text-red-100 space-y-1">
            <div className="font-bold flex items-center gap-1 text-red-300">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              OFFICIAL FLOOD / WEATHER WARNING
            </div>
            <p className="text-[10px] font-semibold leading-snug">
              {record.provenance?.official_warning?.title}
            </p>
            {record.provenance?.official_warning?.summary && (
              <p className="text-[10px] text-red-100/85 line-clamp-2 leading-snug">
                {record.provenance.official_warning.summary}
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
              <WifiOff className="w-3 h-3 text-amber-400 shrink-0" /> Official CAP Feed Unreachable
            </span>
            <span className="text-[9px] text-amber-300/80">Verify CWC/SDMA</span>
          </div>
        ) : (
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded text-[10px] text-emerald-300 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-400" /> No Active District Flood CAP
            </span>
            <span className="text-[9px] text-emerald-400/70">CAP Verified</span>
          </div>
        )}

        {/* Key metrics */}
        <div className="flex flex-col gap-1.5 text-xs bg-white/[0.02] rounded-lg p-2 border border-white/5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 text-[11px] shrink-0">Active Trigger</span>
            <span className="text-blue-300 font-medium text-[11px] truncate text-right">
              {record.dominant_trigger || 'Terrain Susceptibility'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[11px]">Nallah / Stream</span>
            <span className="text-slate-200 font-medium truncate ml-2 text-right text-[11px]">
              {record.nallah_stream}
            </span>
          </div>
        </div>

        {isOffline ? (
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5 text-[11px] text-amber-200 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Hourly precipitation telemetry offline — fake zero values withheld.</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
              <span className="text-slate-400">Storm Precip (24h / 72h)</span>
              <span className="text-cyan-300 font-bold">
                {record.past_rainfall_24h ?? '—'} / {record.past_rainfall_72h ?? '—'} mm
              </span>
            </div>
            <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
              <span className="text-slate-400">Peak Rate / Next 24h</span>
              <span className="text-white font-semibold">
                {record.peak_hourly_intensity ?? '—'} mm/h · {record.forecast_rainfall_24h ?? '—'} mm
              </span>
            </div>
            <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
              <span className="text-slate-400">Catchment Area</span>
              <span className="text-white font-medium">{record.catchment_area_sqkm.toLocaleString()} km²</span>
            </div>
            <div className="flex flex-col bg-white/5 rounded px-2 py-1.5 border border-white/5">
              <span className="text-slate-400">Response Window</span>
              <span className="text-white font-medium">
                {record.response_time_hrs < 1 ? '< 1 hr' : `${record.response_time_hrs} hrs`}
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto pt-3 border-t border-white/5 flex flex-col gap-1 text-[9px] text-slate-400">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Activity className={`w-3 h-3 ${getRiskColor(riskToUse)}`} />
              <strong>Runoff Index:</strong> <span className={getRiskColor(riskToUse)}>{riskToUse}</span>
            </span>
            <span className="text-slate-400 truncate max-w-[140px]">
              {record.last_updated
                ? new Date(record.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Offline'}
            </span>
          </div>
          <div className="text-[9px] text-slate-500 truncate">
            Open-Meteo Hourly Catchment Runoff (~9 km) + CAP / CWC
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function FlashFloodRow({ record, index }: { record: FlashFloodRecord; index: number }) {
  const isOffline =
    record.telemetryStatus === 'UNAVAILABLE' ||
    record.telemetryStatus === 'SYNCHRONIZING';
  const riskToUse = record.live_risk_level || record.risk_level;
  const statusInfo = getStatusBadge(
    isOffline && !record.provenance?.is_official_government_alert ? 'Telemetry Offline' : record.current_status
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.4) }}
    >
      <Card className="glass-intense border-white/10 p-4 hover:border-white/20 transition-all">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[180px] flex-1">
            <span className="text-sm font-bold text-white">{record.name}</span>
            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {record.district} · {record.scope}
            </div>
          </div>

          <div className="w-28 hidden md:block">
            <div className="text-[10px] text-slate-500">Nallah / Stream</div>
            <div className="text-xs font-bold text-blue-400 truncate">{record.nallah_stream}</div>
          </div>

          <div className="w-32 hidden lg:block">
            <div className="text-[10px] text-slate-500">24h / 72h Storm</div>
            <div className="text-xs font-semibold text-cyan-300">
              {isOffline ? '—' : `${record.past_rainfall_24h ?? '—'} / ${record.past_rainfall_72h ?? '—'} mm`}
            </div>
          </div>

          <div className="w-24 hidden lg:block">
            <div className="text-[10px] text-slate-500">Peak Rate</div>
            <div className="text-xs text-slate-300">
              {isOffline ? '—' : `${record.peak_hourly_intensity ?? '—'} mm/h`}
            </div>
          </div>

          <div className="w-24">
            <div className="text-[10px] text-slate-500 mb-1">Runoff Risk</div>
            <Badge variant={getRiskBadgeVariant(riskToUse)} size="sm" className="text-[10px]">
              {riskToUse} {record.live_trend === 'Rising' ? '↑' : record.live_trend === 'Falling' ? '↓' : ''}
            </Badge>
          </div>

          <div className="w-32 flex-shrink-0">
            <span className={`text-[10px] px-2 py-0.5 rounded-[4px] border ${statusInfo.className}`}>
              {statusInfo.text}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function FlashFloodsClientView({
  initialPayload,
}: {
  initialPayload?: FlashFloodIntelligencePayload | null;
}) {
  const router = useRouter();
  const { filter } = useGlobalFilter();

  const [triggerFilter, setTriggerFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  const {
    data: realTimeData,
    telemetryStatus,
    officialAlertsCount,
    officialAlerts,
    sachetStatus,
    loading,
    isStale,
    lastUpdated,
    refresh,
  } = useFlashFloodIntelligence(initialPayload);

  const triggerOptions = useMemo(
    () =>
      Array.from(new Set(realTimeData.map((d) => d.trigger_type)))
        .sort()
        .map((t) => ({ value: t, label: t })),
    [realTimeData]
  );
  const riskOptions = ['Critical', 'High', 'Moderate', 'Low'].map((r) => ({
    value: r,
    label: r,
  }));

  const filteredData = useMemo(() => {
    return realTimeData.filter((d) => {
      const matchSearch =
        filter.searchQuery === '' ||
        d.name.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
        d.district.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
        d.nallah_stream.toLowerCase().includes(filter.searchQuery.toLowerCase());
      const matchScope = filter.scope === 'All' || d.scope === filter.scope;
      const matchDistrict = filter.district === 'All' || d.district === filter.district;
      const matchTrigger = triggerFilter === 'all' || d.trigger_type === triggerFilter;
      const matchRisk = riskFilter === 'all' || (d.live_risk_level || d.risk_level) === riskFilter;
      return matchSearch && matchScope && matchDistrict && matchTrigger && matchRisk;
    });
  }, [realTimeData, filter, triggerFilter, riskFilter]);

  const totalCount = realTimeData.length;
  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const extraActiveCount = [triggerFilter, riskFilter].filter((f) => f !== 'all').length;

  const scopeCount = useMemo(() => {
    if (filter.scope === 'All') return 0;
    return realTimeData.filter((d) => d.scope === filter.scope).length;
  }, [realTimeData, filter.scope]);

  const criticalCount = realTimeData.filter(
    (d) => (d.live_risk_level || d.risk_level) === 'Critical'
  ).length;
  const highRiskCount = realTimeData.filter(
    (d) => (d.live_risk_level || d.risk_level) === 'High'
  ).length;
  const activeBreachOrWatchCount = realTimeData.filter(
    (d) => d.current_status === 'Active Alert' || d.current_status === 'Watch'
  ).length;
  const totalCasualties = realTimeData.reduce((sum, d) => sum + d.casualties_historical, 0);
  const avgResponseTime = (
    realTimeData.reduce((sum, d) => sum + d.response_time_hrs, 0) / realTimeData.length
  ).toFixed(1);

  const peak24hRain = useMemo(() => {
    const valid = realTimeData
      .map((d) => d.past_rainfall_24h)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    return valid.length > 0 ? Math.max(...valid) : null;
  }, [realTimeData]);

  const metrics = [
    { label: 'Monitored Catchments', value: realTimeData.length, icon: 'MapPin' },
    {
      label: 'Active Official Bulletins',
      value:
        officialAlertsCount > 0
          ? `${officialAlertsCount} Active`
          : sachetStatus === 'Connected'
          ? '0 Active (CAP Verified)'
          : 'CAP Offline',
      icon: 'Shield',
      color:
        officialAlertsCount > 0
          ? 'text-red-400'
          : sachetStatus === 'Connected'
          ? 'text-emerald-400'
          : 'text-amber-400',
    },
    {
      label: 'Critical / High Runoff',
      value: criticalCount + highRiskCount,
      icon: 'AlertTriangle',
      color: criticalCount + highRiskCount > 0 ? 'text-red-400' : 'text-slate-400',
    },
    {
      label: 'Active Alerts & Watches',
      value: activeBreachOrWatchCount,
      icon: 'Eye',
      color: activeBreachOrWatchCount > 0 ? 'text-amber-400' : 'text-slate-400',
    },
    {
      label: 'Peak 24h Storm Precip',
      value: peak24hRain !== null ? `${peak24hRain.toFixed(1)} mm` : 'Offline',
      icon: 'CloudRain',
      color: peak24hRain !== null && peak24hRain >= 50 ? 'text-cyan-300' : 'text-slate-300',
    },
    {
      label: 'NWP & CAP Telemetry',
      value:
        telemetryStatus === 'MODEL_SCREENING' && sachetStatus === 'Connected'
          ? 'Online (Hourly)'
          : 'Degraded',
      icon: 'Radio',
      color: telemetryStatus === 'MODEL_SCREENING' ? 'text-emerald-400' : 'text-amber-400',
    },
    { label: 'Historic Casualties', value: totalCasualties, icon: 'Activity', color: 'text-red-400' },
    { label: 'Avg Response Window', value: `${avgResponseTime} hrs`, icon: 'Clock' },
  ];

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col">
      <Heading
        label="Hazard Intelligence · Cloudburst & Rapid Runoff Early Warning"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Hazard Intelligence', href: '/hazard-intelligence' },
          { label: 'Flash Floods' },
        ]}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-indigo-400 to-blue-300 bg-clip-text text-transparent">
              Flash Flood Intelligence
            </span>
          </>
        }
        subtitle="Forensically verified steep-nallah runoff monitoring across 32 Western Himalayan mountain valleys, fusing live NDMA SACHET CAP & CWC/I&FC tributary breach alerts with rolling 6h/24h/72h hourly storm precipitation."
        icon={<Zap className="w-6 h-6 text-indigo-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-indigo-600 to-blue-600 font-bold text-white shadow-lg"
              icon={<Waves className="w-5 h-5" />}
              onClick={() => router.push('/hazard-intelligence/floods')}
            >
              Riverine Flood Basins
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
          '/images/hazard-intelligence/hazard-floods-riverine.jpg',
          '/images/hazard-intelligence/hazard-command-center.jpg',
          '/images/hazard-intelligence/hazard-landslides-monitoring.jpg',
          '/images/hazard-intelligence/hazard-avalanches-snow.jpg',
        ]}
        overlayClassName="bg-gradient-to-b from-[#060E1A]/85 via-[#0a1628]/65 to-[#060E1A]/85"
      />

      <ModuleKpiStrip kpis={metrics} iconColor="text-indigo-500" />

      <div className="container mx-auto px-6 mt-6">
        <ScientificMonitoringStatus
          programName="KEW Flash Flood & Tributary Breach Status"
          hazardType="Flash Flood"
          statusState={
            officialAlertsCount > 0
              ? 'ACTIVE OFFICIAL ALERT'
              : sachetStatus === 'Connected'
              ? 'NO ACTIVE ALERTS DETECTED'
              : 'MONITORING DELAYED'
          }
          summaryText={
            officialAlertsCount > 0
              ? `${officialAlertsCount} active official flood / tributary breach emergency bulletin(s) verified across Jammu & Kashmir catchments. Keep clear of steep nallah banks and follow SDRF / CWC / SDMA directives.`
              : sachetStatus === 'Connected'
              ? 'No active flash flood CAP bulletins identified in Indian monitored districts at this hour. Catchments remain actively screened via hourly 6h/24h/72h NWP precipitation.'
              : 'NDMA SACHET CAP gateway is unreachable; verify directly with IMD, CWC, and district control rooms.'
          }
          sourceRegistryId="flash-flood-alerts"
          monitoringConnection={
            sachetStatus === 'Connected'
              ? 'Connected'
              : sachetStatus === 'Synchronizing'
              ? 'Synchronizing'
              : 'Unreachable'
          }
          modelStatus={telemetryStatus === 'MODEL_SCREENING' ? 'Active' : 'Delayed'}
          officialAuthority="NDMA SACHET CAP / CWC / J&K I&FC"
          activeAlerts={officialAlerts.map((a) => ({
            title: a.title,
            pubDate: a.pubDate,
            issuingAuthority: a.issuingAuthority || 'NDMA / CWC / SDMA',
            link: a.link,
            description: a.description,
          }))}
        />
      </div>

      <div className="container mx-auto px-6 mt-4 relative z-30 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <>
              <FilterSelect
                value={triggerFilter}
                onChange={(v) => {
                  setTriggerFilter(v);
                  setCurrentPage(1);
                }}
                placeholder="Catchment Mechanism"
                options={triggerOptions}
              />
              <FilterSelect
                value={riskFilter}
                onChange={(v) => {
                  setRiskFilter(v);
                  setCurrentPage(1);
                }}
                placeholder="Runoff Risk Level"
                options={riskOptions}
              />
            </>
          }
          extraActiveCount={extraActiveCount}
          onExtraFiltersClear={() => {
            setTriggerFilter('all');
            setRiskFilter('all');
          }}
        />
      </div>

      <ModuleScopeRow
        filteredCount={filteredData.length}
        totalCount={totalCount}
        entityLabel="flash flood zones"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scopePillMap={DEFAULT_SCOPE_PILL_MAP('Flash Flood Zones')}
        scopeCount={scopeCount}
        onScopeChange={() => setCurrentPage(1)}
      />

      <section className="py-8 flex-1">
        <div className="container mx-auto px-6">
          {isStale && (
            <div className="bg-amber-500/20 text-amber-300 p-3 text-sm rounded border border-amber-500/30 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>
                  <strong>Cached Data Display:</strong> Showing verified snapshot from{' '}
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
              <Waves className="w-8 h-8 text-slate-500 mx-auto mb-3" />
              <div className="text-white font-medium mb-1">No flash flood catchments found</div>
              <div className="text-sm text-slate-400">Try adjusting your filters</div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedData.map((record, idx) => (
                <FlashFloodCard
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
                <FlashFloodRow key={record.id} record={record} index={idx} />
              ))}
            </div>
          )}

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

          <RelatedHazardIntelligence currentModule="flash-floods" />
        </div>
      </section>
    </main>
  );
}
