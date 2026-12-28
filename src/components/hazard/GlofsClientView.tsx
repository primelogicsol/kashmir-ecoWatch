'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { GlobalFilterBar, FilterSelect } from '@/components/common/GlobalFilterBar';
import { ModuleScopeRow, DEFAULT_SCOPE_PILL_MAP } from '@/components/common/ModuleScopeRow';
import { useGlobalFilter } from '@/context/GlobalFilterContext';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { RelatedHazardIntelligence } from '@/components/hazard/RelatedHazardIntelligence';
import {
  Droplets, ChevronRight, AlertTriangle, Activity, MapPin,
  Shield, Zap, Eye, Mountain, Snowflake, BarChart3, RefreshCw
} from 'lucide-react';
import { glofRegistry } from '@/data/hazard-glofs';
import { useGlofIntelligence } from '@/hooks/useGlofIntelligence';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import type { GlofIntelligencePayload, GlofEnrichedRecord } from '@/lib/engines/glof-intelligence-engine';

const RISK_VARIANT: Record<string, 'danger' | 'warning' | 'info' | 'success'> = {
  Critical: 'danger',
  High: 'warning',
  Moderate: 'info',
  Low: 'success',
};

const STATUS_CHIP: Record<string, string> = {
  'Alert Active':   'text-red-400    bg-red-500/10    border-red-500/30',
  'Growing':        'text-orange-400 bg-orange-500/10 border-orange-500/30',
  'Draining':       'text-amber-400  bg-amber-500/10  border-amber-500/30',
  'Seasonal Risk':  'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  'Stable':         'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
};

const VERIFICATION_CHIP: Record<string, string> = {
  'Field Verified':     'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  'Satellite Verified': 'text-cyan-400    bg-cyan-500/10    border-cyan-500/30',
  'Modelled Estimate':  'text-amber-400   bg-amber-500/10   border-amber-500/30',
  'Unverified':         'text-slate-400   bg-slate-500/10   border-slate-500/30',
};

function GLOFCard({ record, index }: { record: GlofEnrichedRecord; index: number }) {
  const statusChip = STATUS_CHIP[record.current_status] || STATUS_CHIP['Stable'];
  const verChip = VERIFICATION_CHIP[record.verification_status] || VERIFICATION_CHIP['Unverified'];
  const liveRisk = record.live_risk_level || 'Low';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
      className="flex flex-col h-full"
    >
      <Card className="glass-intense border-white/10 p-5 flex flex-col h-full hover:border-white/20 transition-all group">
        <div className="flex justify-between items-start mb-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors truncate">{record.name}</h3>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{record.district} · {record.elevation_m}m ASL</span>
            </div>
          </div>
          <Badge variant={RISK_VARIANT[liveRisk] || 'info'} className="flex-shrink-0 ml-2">
            {liveRisk} Melt Risk
          </Badge>
        </div>

        <div className="flex gap-2 mb-3 flex-wrap">
          <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] ${statusChip}`}>
            <Activity className="w-3 h-3 flex-shrink-0" />
            <span className="font-medium">{record.current_status}</span>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] ${verChip}`}>
            <Shield className="w-3 h-3 flex-shrink-0" />
            <span className="font-medium truncate">{record.verification_status}</span>
          </div>
          <span className="px-2 py-1 rounded-lg border border-white/10 bg-white/5 text-[10px] text-slate-300">
            Dam Susc: <strong>{record.risk_level}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-xs mb-3">
          <div className="bg-white/5 rounded p-2 border border-white/5">
            <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5">Peak Temp (°C)</div>
            <div className="font-bold text-slate-200 font-mono">
              {record.live_temperature_max !== undefined ? `${record.live_temperature_max.toFixed(1)}°C` : '—'}
            </div>
          </div>
          <div className="bg-white/5 rounded p-2 border border-white/5">
            <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5">7-Day Precip (mm)</div>
            <div className="font-bold text-slate-200 font-mono">
              {record.live_precipitation_7d !== undefined ? `${record.live_precipitation_7d.toFixed(1)} mm` : '—'}
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mb-3">
          <div className="text-[10px]">
            <span className="text-slate-500">Glacial Lake:</span>{' '}
            <span className="text-slate-300 font-medium">{record.glacial_lake_name} ({record.volume_estimate_mcm} MCM)</span>
          </div>
          <div className="text-[10px]">
            <span className="text-slate-500">Glacier Source:</span>{' '}
            <span className="text-slate-300 font-medium">{record.glacier_source}</span>
          </div>
          <div className="text-[10px]">
            <span className="text-slate-500">Cryosphere State:</span>{' '}
            <span className="text-cyan-300 font-medium">{record.dominant_trigger || 'Baseline Assessment'}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
            <Snowflake className="w-2.5 h-2.5 inline mr-1" />{record.dam_type} Dam
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
            <Eye className="w-2.5 h-2.5 inline mr-1" />{record.monitoring_status}
          </span>
        </div>

        <div className="mt-auto pt-3 border-t border-white/5 flex flex-col gap-1.5 text-[10px]">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Downstream Exposure</span>
          </div>
          <p className="text-slate-400 line-clamp-2 leading-relaxed">{record.downstream_exposure}</p>
          <div className="flex justify-between items-center mt-1">
            <span className="text-slate-500">Synced (UTC)</span>
            <span className="text-slate-400 font-mono">
              {record.last_updated ? `${record.last_updated.slice(11, 16)} UTC` : record.last_assessment}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function GLOFRow({ record, index }: { record: GlofEnrichedRecord; index: number }) {
  const statusChip = STATUS_CHIP[record.current_status] || STATUS_CHIP['Stable'];
  const verChip = VERIFICATION_CHIP[record.verification_status] || VERIFICATION_CHIP['Unverified'];
  const liveRisk = record.live_risk_level || 'Low';

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.4) }}
    >
      <Card className="glass-intense border-white/10 p-4 hover:border-white/20 transition-all group">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[180px] flex-1">
            <span className="text-sm font-bold text-white group-hover:text-teal-400 transition-colors">{record.name}</span>
            <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {record.district} · {record.elevation_m}m ASL
            </div>
          </div>

          <div className="w-24">
            <div className="text-[10px] text-slate-500 mb-1">Melt Risk</div>
            <Badge variant={RISK_VARIANT[liveRisk] || 'info'} size="sm">{liveRisk}</Badge>
          </div>

          <div className="w-44 hidden md:flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] text-slate-500 mb-0.5">Peak Temp</div>
              <div className="text-xs font-bold text-slate-300 font-mono">
                {record.live_temperature_max !== undefined ? `${record.live_temperature_max.toFixed(1)}°C` : '—'}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 mb-0.5">7d Precip</div>
              <div className="text-xs font-bold text-slate-300 font-mono">
                {record.live_precipitation_7d !== undefined ? `${record.live_precipitation_7d.toFixed(1)}mm` : '—'}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 mb-0.5">Dam Susc.</div>
              <div className="text-[10px] font-bold text-amber-300">
                {record.risk_level}
              </div>
            </div>
          </div>

          <div className="w-32 hidden lg:block">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] w-max ${statusChip}`}>
              <Activity className="w-3 h-3 flex-shrink-0" />
              <span className="font-medium">{record.current_status}</span>
            </div>
          </div>

          <div className="w-36 hidden xl:block">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] w-max ${verChip}`}>
              <Shield className="w-3 h-3 flex-shrink-0" />
              <span className="font-medium truncate">{record.verification_status}</span>
            </div>
          </div>

          <div className="w-20 hidden sm:block text-right">
            <div className="text-[10px] text-slate-500 mb-0.5">Dam Type</div>
            <div className="text-xs text-cyan-300 font-bold">{record.dam_type}</div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function GlofsClientView({
  initialPayload,
}: {
  initialPayload: GlofIntelligencePayload | null;
}) {
  const router = useRouter();
  const { filter } = useGlobalFilter();
  const [damTypeFilter, setDamTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  const {
    data: liveRecords,
    officialAlertsCount,
    loading,
    isStale,
    refresh,
  } = useGlofIntelligence(glofRegistry, initialPayload);

  const filteredData = useMemo(() => liveRecords.filter((d) => {
    const matchSearch =
      filter.searchQuery === '' ||
      d.name.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
      d.district.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
      d.glacial_lake_name.toLowerCase().includes(filter.searchQuery.toLowerCase()) ||
      d.glacier_source.toLowerCase().includes(filter.searchQuery.toLowerCase());

    const matchScope = filter.scope === 'All' || d.scope === filter.scope;
    const matchDistrict = filter.district === 'All' || d.district === filter.district;
    const matchDamType = damTypeFilter === 'all' || d.dam_type === damTypeFilter;
    const matchRisk = riskFilter === 'all' || d.risk_level === riskFilter || d.live_risk_level === riskFilter;

    return matchSearch && matchScope && matchDistrict && matchDamType && matchRisk;
  }), [liveRecords, filter, damTypeFilter, riskFilter]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  React.useEffect(() => { setCurrentPage(1); }, [damTypeFilter, riskFilter, filter]);

  const extraActiveCount = (damTypeFilter !== 'all' ? 1 : 0) + (riskFilter !== 'all' ? 1 : 0);

  const surfaceFrozenCount = liveRecords.filter(
    (r) => r.cryosphere_phase === 'Surface-Frozen (Winter Dormancy)' || (r.live_temperature_max !== undefined && r.live_temperature_max <= 0)
  ).length;

  const dynamicKpis = [
    { label: 'Total Lakes', value: liveRecords.length, icon: 'Droplets' },
    { label: 'Critical Dam Susc.', value: liveRecords.filter((g) => g.risk_level === 'Critical').length, icon: 'AlertTriangle', color: 'text-red-400' },
    { label: 'High Dam Susc.', value: liveRecords.filter((g) => g.risk_level === 'High').length, icon: 'Triangle', color: 'text-amber-400' },
    { label: 'Alerts Active (CAP)', value: officialAlertsCount, icon: 'Zap', color: officialAlertsCount > 0 ? 'text-red-400' : 'text-emerald-400' },
    { label: 'Surface-Frozen', value: surfaceFrozenCount, icon: 'Snowflake', color: 'text-cyan-300' },
    { label: 'Active Monitoring', value: liveRecords.filter((g) => g.monitoring_status === 'Active Monitoring').length, icon: 'Eye', color: 'text-emerald-400' },
    { label: 'Ice Dams', value: liveRecords.filter((g) => g.dam_type === 'Ice').length, icon: 'Snowflake', color: 'text-sky-400' },
    { label: 'Districts', value: new Set(liveRecords.map((g) => g.district)).size, icon: 'MapPin', color: 'text-blue-400' },
  ];

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col">
      <Heading
        label="Hazard Intelligence · Glacial Lake Outburst Flood Sentinel"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Hazard Intelligence', href: '/hazard-intelligence' },
          { label: 'GLOFs' },
        ]}
        title={<>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">GLOF Risk Intelligence</span>
          </>}
        subtitle="Glacial Lake Outburst Flood risk monitoring across 27 high-altitude glacial zones (3,200 m–5,100 m ASL) spanning Kashmir Core, Trans-Divisional, and Transboundary scopes — coupling elevation-adjusted NWP cryosphere temperatures with automated portal hazard warnings."
        icon={<Droplets className="w-6 h-6 text-teal-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-teal-600 to-emerald-600 font-bold text-white"
              icon={<Mountain className="w-5 h-5" />}
              onClick={() => router.push('/water-systems/glaciers')}
            >
              Cryosphere &amp; Glaciers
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
          '/images/hazard-intelligence/hazard-glofs-glacial-lakes.jpg',
          '/images/hazard-intelligence/hazard-avalanches-snow.jpg',
          '/images/hazard-intelligence/hazard-command-center.jpg',
          '/images/hazard-intelligence/hazard-floods-riverine.jpg',
        ]}
        overlayClassName="bg-gradient-to-b from-[#060E1A]/85 via-[#0a1628]/65 to-[#060E1A]/85"
      />

      <ModuleKpiStrip kpis={dynamicKpis} iconColor="text-teal-500" />

      <section className="container mx-auto px-6 mt-4">
        <Card className="glass-intense border-teal-500/20 p-4 bg-slate-900">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center flex-shrink-0">
                <Mountain className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">KEW High-Altitude Cryosphere Telemetry</span>
                  <Badge variant="success" size="sm" className="text-[9px]">Elevation-Adjusted NWP + Portal Warnings</Badge>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Elevation-downscaled cryosphere thermal &amp; snowfall screening across 27 proglacial moraine &amp; ice dams (3,200 m–5,100 m ASL). {surfaceFrozenCount > 0 ? `${surfaceFrozenCount}/27 basins currently in sub-zero winter surface freeze.` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                Active Portal GLOF Warnings: <strong className={officialAlertsCount > 0 ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>{officialAlertsCount} Active</strong>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={loading}
                className="border-white/15 text-xs text-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>
          </div>
        </Card>
      </section>

      <div className="container mx-auto px-6 mt-4 relative z-40 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <>
              <FilterSelect
                value={damTypeFilter}
                onChange={setDamTypeFilter}
                placeholder="All Dam Types"
                options={[
                  { value: 'Moraine',   label: 'Moraine Dam' },
                  { value: 'Ice',       label: 'Ice Dam' },
                  { value: 'Landslide', label: 'Landslide Dam' },
                ]}
              />
              <FilterSelect
                value={riskFilter}
                onChange={setRiskFilter}
                placeholder="All Susceptibility / Risk Levels"
                options={[
                  { value: 'Critical', label: 'Critical' },
                  { value: 'High',     label: 'High' },
                  { value: 'Moderate', label: 'Moderate' },
                  { value: 'Low',      label: 'Low' },
                ]}
              />
            </>
          }
          extraActiveCount={extraActiveCount}
          onExtraFiltersClear={() => { setDamTypeFilter('all'); setRiskFilter('all'); }}
        />
      </div>

      <ModuleScopeRow
        filteredCount={filteredData.length}
        totalCount={liveRecords.length}
        entityLabel="glacial lake risks"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scopePillMap={DEFAULT_SCOPE_PILL_MAP('Glacial Lake Risks')}
        scopeCount={filter.scope === 'All' ? 0 : liveRecords.filter((d) => d.scope === filter.scope).length}
        onScopeChange={() => setCurrentPage(1)}
      />

      <section className="py-8 flex-1">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Zap className="w-6 h-6 text-teal-400" />
              GLOF Risk Registry ({filteredData.length} Monitored Basins)
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              High-altitude proglacial lake inventory — dam geometry, volume estimates, live elevation-adjusted thermal regime &amp; downstream exposure
            </p>
          </motion.div>

          {isStale && (
            <div className="mb-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-amber-400">Using Last Cached Cryosphere Snapshot</h4>
                <p className="text-xs text-amber-200/70 mt-0.5">Upstream meteorological refresh delayed; displaying last verified server snapshot.</p>
              </div>
            </div>
          )}

          {filteredData.length === 0 ? (
            <div className="text-center py-20 bg-white/5 border border-white/10 rounded-xl">
              <Droplets className="w-8 h-8 text-slate-500 mx-auto mb-3" />
              <div className="text-white font-medium mb-1">No GLOF records found</div>
              <div className="text-sm text-slate-400">Try adjusting your filters</div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedData.map((d, i) => (
                <GLOFCard key={d.id} record={d} index={i} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {paginatedData.map((d, i) => (
                <GLOFRow key={d.id} record={d} index={i} />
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
          <RelatedHazardIntelligence currentModule="glofs" />
        </div>
      </section>
    </main>
  );
}
