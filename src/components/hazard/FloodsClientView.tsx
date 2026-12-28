'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { GlobalFilterBar, FilterSelect } from '@/components/common/GlobalFilterBar';
import { ModuleScopeRow, DEFAULT_SCOPE_PILL_MAP } from '@/components/common/ModuleScopeRow';
import { useGlobalFilter } from '@/context/GlobalFilterContext';
import {
  Waves, ChevronRight, AlertTriangle, MapPin, Shield,
  CloudRain, Zap, RefreshCw, BarChart3, WifiOff
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { RelatedHazardIntelligence } from '@/components/hazard/RelatedHazardIntelligence';
import { ScientificMonitoringStatus } from '@/components/common/ScientificMonitoringStatus';
import { floodZoneRegistry, getVerificationChip } from '@/data/hazard-floods';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import type {
  FloodIntelligencePayload,
  FloodZoneLiveRecord,
} from '@/lib/engines/flood-intelligence-engine';

const CACHE_KEY = 'flood_data_cache_v4_swr_cap';

function FloodZoneCard({
  record,
  index,
}: {
  record: FloodZoneLiveRecord;
  index: number;
}) {
  const isOffline = record.telemetryStatus === 'UNAVAILABLE';
  const riskStr = record.live_risk_level || record.risk_level;
  let riskVar: 'success' | 'warning' | 'danger' | 'critical' = 'success';
  if (riskStr === 'Critical') riskVar = 'critical';
  else if (riskStr === 'Very High' || riskStr === 'High') riskVar = 'danger';
  else if (riskStr === 'Moderate') riskVar = 'warning';

  const verChip = getVerificationChip(record.verification_status);
  const hasOfficialWarning = Boolean(record.official_warning?.is_active);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.5) }}
      className="h-full"
    >
      <Card
        className={`glass-intense p-5 h-full flex flex-col gap-3 transition-all relative overflow-hidden group ${
          hasOfficialWarning || riskStr === 'Critical'
            ? 'border-red-500/35 hover:border-red-500/55'
            : 'border-white/10 hover:border-white/20'
        }`}
      >
        <div
          className={`absolute top-0 left-0 right-0 h-24 bg-gradient-to-b opacity-10 pointer-events-none ${
            hasOfficialWarning || riskStr === 'Critical'
              ? 'from-red-500 to-transparent'
              : riskStr === 'High' || riskStr === 'Very High'
              ? 'from-orange-500 to-transparent'
              : 'from-blue-500 to-transparent'
          }`}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-2 relative z-10">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate group-hover:text-blue-300 transition-colors">
              {record.name}
            </h3>
            <p className="text-[10px] text-slate-400 truncate mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              {record.district} · {record.scope}
            </p>
          </div>
          <Badge variant={riskVar} size="sm" className="flex-shrink-0 text-[10px] shadow-sm">
            {riskStr} Risk
          </Badge>
        </div>

        {/* Verification Chip */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] w-full ${verChip}`}>
          <Shield className="w-3 h-3 flex-shrink-0" />
          <span className="font-medium">{record.verification_status}</span>
        </div>

        {/* Active Portal Breach / Flood Alert Banner */}
        {hasOfficialWarning && record.official_warning && (
          <div className="bg-red-500/20 border border-red-500/40 p-2.5 rounded-lg text-[11px] text-red-100 space-y-1">
            <div className="font-bold flex items-center gap-1 text-red-300">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              ACTIVE FLOOD WARNING / BREACH
            </div>
            <p className="text-[10px] font-semibold leading-snug">{record.official_warning.title}</p>
            {record.official_warning.summary && (
              <p className="text-[10px] text-red-100/85 line-clamp-3 leading-snug">
                {record.official_warning.summary}
              </p>
            )}
          </div>
        )}

        {/* Live Data Grid */}
        {isOffline ? (
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5 text-[11px] text-amber-200 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Live GloFAS &amp; precipitation telemetry offline — values withheld.</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-white/5 rounded p-2 border border-white/5">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                GloFAS v4 Modeled Q
              </div>
              <div className="font-bold text-slate-200">
                {record.latest_discharge !== null ? `${record.latest_discharge.toFixed(1)} m³/s` : '—'}
              </div>
              <div className="text-[9px] text-slate-400 mt-0.5">
                Baseline: {record.discharge_mean !== null ? record.discharge_mean.toFixed(1) : '—'} (~5 km)
              </div>
            </div>
            <div className="bg-white/5 rounded p-2 border border-white/5">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                14d Forecast Peak
              </div>
              <div className="font-bold text-slate-200">
                {record.forecast_peak !== null ? `${record.forecast_peak.toFixed(1)} m³/s` : '—'}
              </div>
              <div className="text-[9px] text-slate-400 mt-0.5">
                Trend:{' '}
                <span
                  className={
                    record.trend === 'Rising'
                      ? 'text-red-400 font-semibold'
                      : record.trend === 'Falling'
                      ? 'text-emerald-400'
                      : 'text-slate-300'
                  }
                >
                  {record.trend}
                </span>
              </div>
            </div>
            <div className="bg-white/5 rounded p-2 border border-white/5">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                Storm Rain (24h / 72h)
              </div>
              <div className="font-bold text-cyan-300">
                {record.past_rainfall_24h !== null ? record.past_rainfall_24h.toFixed(1) : '—'} /{' '}
                {record.past_rainfall_72h !== null ? record.past_rainfall_72h.toFixed(1) : '—'} mm
              </div>
              <div className="text-[9px] text-slate-400 mt-0.5">
                Next 24h: {record.forecast_rainfall_24h !== null ? `${record.forecast_rainfall_24h.toFixed(1)} mm` : '—'}
              </div>
            </div>
            <div className="bg-white/5 rounded p-2 border border-white/5">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">
                Dominant Trigger
              </div>
              <div className="font-bold text-slate-200 text-[11px] line-clamp-2 leading-tight">
                {record.dominant_trigger}
              </div>
            </div>
            {record.field_gauge && (
              <div className="bg-white/5 rounded p-2 border border-amber-500/30 col-span-2">
                <div className="text-[9px] text-amber-400 uppercase tracking-wider mb-0.5 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Statutory Stage Reference &amp; Agency Notes
                </div>
                <div className="font-medium text-slate-200 text-[10px] leading-snug">
                  {record.field_gauge}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto pt-3 border-t border-white/5 text-[10px]">
          <div className="text-slate-400 flex justify-between">
            <span>River System: {record.river_system}</span>
            <span>
              {record.last_updated
                ? new Date(record.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Offline'}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function FloodZoneRow({
  record,
  index,
}: {
  record: FloodZoneLiveRecord;
  index: number;
}) {
  const riskStr = record.live_risk_level || record.risk_level;
  let riskVar: 'success' | 'warning' | 'danger' | 'critical' = 'success';
  if (riskStr === 'Critical') riskVar = 'critical';
  else if (riskStr === 'Very High' || riskStr === 'High') riskVar = 'danger';
  else if (riskStr === 'Moderate') riskVar = 'warning';

  const verChip = getVerificationChip(record.verification_status);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.4) }}
    >
      <Card className="glass-intense border-white/10 p-4 hover:border-white/20 transition-all group">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[200px] flex-1">
            <span className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
              {record.name}
            </span>
            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {record.district} · {record.scope}
            </div>
          </div>

          <div className="w-24">
            <div className="text-[10px] text-slate-500 mb-1">Risk</div>
            <Badge variant={riskVar} size="sm" className="shadow-sm">
              <span className="text-xs font-bold">{riskStr}</span>
            </Badge>
          </div>

          <div className="w-28 hidden md:block">
            <div className="text-[10px] text-slate-500 mb-1">Modeled Q</div>
            <div className="text-xs font-bold text-slate-300">
              {record.latest_discharge !== null ? record.latest_discharge.toFixed(1) : '—'}{' '}
              <span className="text-[9px] text-slate-500 font-normal">m³/s</span>
            </div>
          </div>

          <div className="w-28 hidden lg:block">
            <div className="text-[10px] text-slate-500 mb-1">24h / 72h Rain</div>
            <div className="text-xs font-bold text-cyan-300">
              {record.past_rainfall_24h !== null ? record.past_rainfall_24h.toFixed(0) : '—'} /{' '}
              {record.past_rainfall_72h !== null ? record.past_rainfall_72h.toFixed(0) : '—'}{' '}
              <span className="text-[9px] text-slate-500 font-normal">mm</span>
            </div>
          </div>

          <div className="w-32 hidden xl:block">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] w-max ${verChip}`}>
              <Shield className="w-3 h-3 flex-shrink-0" />
              <span className="font-medium">{record.verification_status}</span>
            </div>
          </div>

          <div className="flex-shrink-0 ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="text-xs px-3 border-white/10"
              icon={<ChevronRight className="w-3 h-3" />}
            >
              Details
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function FloodsClientView({
  initialPayload,
}: {
  initialPayload: FloodIntelligencePayload;
}) {
  const router = useRouter();
  const { filter } = useGlobalFilter();

  const [payload, setPayload] = useState<FloodIntelligencePayload>(initialPayload);
  const [loading, setLoading] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(false);

  const [floodTypeFilter, setFloodTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  const syncLive = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/hazard-intelligence/floods?refresh=1', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: FloodIntelligencePayload = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setPayload(json);
        setIsStale(false);
        try {
          localStorage.removeItem('flood_data_cache_v3_glofas_screening');
          localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), payload: json }));
        } catch {}
      }
    } catch (e) {
      console.warn('Floods live refresh failed:', e);
      setIsStale(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.removeItem('flood_data_cache_v3_glofas_screening');
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), payload: initialPayload })
      );
    } catch {}
  }, [initialPayload]);

  const activeData = payload.data;
  const totalZones = activeData.length || floodZoneRegistry.length;
  const activeAlerts = Math.max(
    payload.official_alerts_count,
    activeData.filter((z) => z.current_status === 'Active Alert').length
  );
  const criticalZones = activeData.filter((z) => z.live_risk_level === 'Critical').length;
  const highRisk = activeData.filter(
    (z) => z.live_risk_level === 'High' || z.live_risk_level === 'Very High'
  ).length;
  const riverSystems = new Set(activeData.map((z) => z.river_system)).size;
  const totalPopulation = activeData.reduce((acc, z) => acc + z.exposure_population, 0);
  const verifiedZones = activeData.filter((z) => z.verification_status === 'Verified').length;

  const filteredData = useMemo(
    () =>
      activeData.filter((z) => {
        const matchSearch =
          filter.searchQuery === '' ||
          z.name.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
          z.district.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
          z.river_system.toLowerCase().includes(filter.searchQuery.toLowerCase());

        const matchScope = filter.scope === 'All' || z.scope === filter.scope;
        const matchDistrict = filter.district === 'All' || z.district === filter.district;
        const matchFloodType = floodTypeFilter === 'all' || z.flood_type === floodTypeFilter;

        const actualRisk = z.live_risk_level || z.risk_level;
        let matchRisk = riskFilter === 'all' || actualRisk === riskFilter;
        if (riskFilter === 'High' && actualRisk === 'Very High') matchRisk = true;

        return matchSearch && matchScope && matchDistrict && matchFloodType && matchRisk;
      }),
    [activeData, filter, floodTypeFilter, riskFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / ITEMS_PER_PAGE));
  const paginatedData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [floodTypeFilter, riskFilter, filter]);

  const extraActiveCount =
    (floodTypeFilter !== 'all' ? 1 : 0) + (riskFilter !== 'all' ? 1 : 0);

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col">
      <Heading
        label="Hazard Intelligence · Riverine, Tributary & Floodplain Monitoring"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Hazard Intelligence', href: '/hazard-intelligence' },
          { label: 'Floods' },
        ]}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] pb-2 overflow-visible bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Flood Intelligence
            </span>
          </>
        }
        subtitle="Server-cached Copernicus GloFAS v4 modeled river discharge (~5 km grid) fused with Open-Meteo hourly 6h/24h/72h sub-basin storm rainfall triggers and automated tributary flood hazard warnings."
        icon={<Waves className="w-6 h-6 text-blue-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-blue-600 to-cyan-600 font-bold text-white"
              icon={<CloudRain className="w-5 h-5" />}
              onClick={() => router.push('/hazard-intelligence/flash-floods')}
            >
              Flash Flood Early Warning
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white font-bold"
              icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              onClick={syncLive}
            >
              Sync Live Telemetry
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white font-bold"
              icon={<BarChart3 className="w-5 h-5" />}
              onClick={() => router.push('/hazard-intelligence/dashboards')}
            >
              Hazard Dashboards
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

      <ModuleKpiStrip
        kpis={[
          { label: 'Total Flood Zones', value: totalZones, icon: 'Waves', color: 'text-blue-400' },
          { label: 'Active Flood Alerts', value: activeAlerts, icon: 'AlertTriangle', color: activeAlerts > 0 ? 'text-red-400' : 'text-emerald-400' },
          { label: 'Critical Zones', value: criticalZones, icon: 'Zap', color: criticalZones > 0 ? 'text-red-400' : 'text-slate-300' },
          { label: 'High Risk', value: highRisk, icon: 'AlertTriangle', color: highRisk > 0 ? 'text-orange-400' : 'text-slate-300' },
          { label: 'River Systems', value: riverSystems, icon: 'Activity', color: 'text-cyan-400' },
          { label: 'Population Exposed', value: `${(totalPopulation / 1000).toFixed(0)}K`, icon: 'Users', color: 'text-amber-400' },
          { label: 'Verified Zones', value: verifiedZones, icon: 'CheckCircle', color: 'text-emerald-400' },
          {
            label: 'Telemetry Stream',
            value: payload.telemetryStatus === 'UNAVAILABLE' ? 'Offline' : isStale ? 'Cached SWR' : 'Live Server SWR',
            icon: loading ? 'RefreshCw' : 'Activity',
            color: payload.telemetryStatus === 'UNAVAILABLE' ? 'text-amber-400' : 'text-emerald-400',
          },
        ]}
        iconColor="text-blue-500"
      />

      {/* ── PORTAL FLOOD HAZARD MONITORING BANNER ─────────── */}
      <div className="container mx-auto px-6 mt-6">
        <ScientificMonitoringStatus
          programName="KEW Riverine & Tributary Flood Status"
          hazardType="Flood"
          statusState={
            payload.official_alerts.length > 0
              ? 'ACTIVE KEW RISK ASSESSMENT'
              : payload.sachet_feed_status === 'Connected'
              ? 'NO ACTIVE ALERTS DETECTED'
              : 'MONITORING DELAYED'
          }
          summaryText={
            payload.official_alerts.length > 0
              ? `${payload.official_alerts.length} active portal flood / extreme precipitation hazard warning(s) detected across Jammu & Kashmir catchments (including tributary breaches where ~5 km GloFAS v4 coarse grids are paired with hourly sub-basin rainfall synthesis).`
              : 'No active riverine flood breach warnings detected across monitored basins at this hour. Live physical staff-gauge heights are not directly streamed.'
          }
          sourceRegistryId="river-hydrometry"
          monitoringConnection={payload.sachet_feed_status}
          modelStatus={payload.telemetryStatus === 'MODEL_SCREENING' ? 'Active' : 'Delayed'}
          officialAuthority="KEW Portal Warning System"
          activeAlerts={payload.official_alerts.map((a) => ({
            title: a.title,
            pubDate: a.pubDate,
            issuingAuthority: 'KEW Portal Warning System',
            description: a.description,
          }))}
        />
      </div>

      <div className="container mx-auto px-6 mt-4 relative z-40 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <>
              <FilterSelect
                value={floodTypeFilter}
                onChange={setFloodTypeFilter}
                placeholder="All Flood Types"
                options={[
                  { value: 'Riverine', label: 'Riverine' },
                  { value: 'Urban', label: 'Urban' },
                  { value: 'Floodplain', label: 'Floodplain' },
                  { value: 'Flash', label: 'Flash' },
                ]}
              />
              <FilterSelect
                value={riskFilter}
                onChange={setRiskFilter}
                placeholder="All Risk Levels"
                options={[
                  { value: 'Critical', label: 'Critical' },
                  { value: 'High', label: 'High (includes Very High)' },
                  { value: 'Moderate', label: 'Moderate' },
                  { value: 'Low', label: 'Low' },
                ]}
              />
            </>
          }
          extraActiveCount={extraActiveCount}
          onExtraFiltersClear={() => {
            setFloodTypeFilter('all');
            setRiskFilter('all');
          }}
        />
      </div>

      <ModuleScopeRow
        filteredCount={filteredData.length}
        totalCount={totalZones}
        entityLabel="flood zones"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scopePillMap={DEFAULT_SCOPE_PILL_MAP('Flood Zones')}
        scopeCount={
          filter.scope === 'All'
            ? 0
            : activeData.filter((z) => z.scope === filter.scope).length
        }
        onScopeChange={() => setCurrentPage(1)}
      />

      <section className="py-8 flex-1">
        <div className="container mx-auto px-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Zap className="w-6 h-6 text-blue-400" />
              Flood Zone Screening Registry — GloFAS v4 + Hourly Sub-Basin Rainfall Synthesis
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              90-day GloFAS v4 (~5 km) discharge anomaly screening paired with 6h/24h/72h catchment storm precipitation thresholds and active portal flood warnings across {totalZones} zones.
            </p>
          </div>

          {filteredData.length === 0 ? (
            <div className="text-center py-20 bg-white/5 border border-white/10 rounded-xl">
              <Waves className="w-8 h-8 text-slate-500 mx-auto mb-3" />
              <div className="text-white font-medium mb-1">No flood zones found</div>
              <div className="text-sm text-slate-400">Try adjusting your filters</div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedData.map((z, i) => (
                <FloodZoneCard key={z.id} record={z} index={i} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {paginatedData.map((z, i) => (
                <FloodZoneRow key={z.id} record={z} index={i} />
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
        </div>
      </section>

      <section className="py-12 bg-slate-900 border-t border-white/5">
        <div className="container mx-auto px-6">
          <RelatedHazardIntelligence currentModule="floods" />
        </div>
      </section>
    </main>
  );
}
