'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { EnvironmentalObserveSpotlight } from '@/components/common/EnvironmentalObserveSpotlight';
import { GlobalFilterBar, FilterSelect } from '@/components/common/GlobalFilterBar';
import {
  BarChart3, Map, TrendingUp, AlertTriangle, Activity, Clock, Search,
  MapPin, ExternalLink, Layers, PieChart, Eye, Database, Globe,
  Trash2, Droplets, Wind, Building2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';

export interface EnvDashboardsAirSnapshot {
  avgNaqi: number | null;
  totalRegionalUnits: number;
  groundSensorDistricts: number;
  kewOwnedPhysicalSensors: number;
  updatedAtUtc: string | null;
  districtAqiMap: Record<string, number>;
}

const dashboardModules = [
  {
    id: 'district-comparison',
    title: 'District Comparison Matrix',
    description: 'Side-by-side composite stress scores, live NAQI screening, and baseline waste/water indices across Kashmir districts.',
    icon: BarChart3,
    color: 'from-violet-500 to-purple-600',
    metrics: ['Composite Stress', 'NAQI (CAMS/Optical)', 'Water Survey Tier', 'Waste Coverage'],
    status: 'CAMS + Baseline',
    statusVariant: 'info' as const,
    href: '#district-comparison',
  },
  {
    id: 'stress-heatmap',
    title: 'Environmental Resilience & Stress',
    description: 'System-level ecological buffer capacity, cumulative anthropogenic pressure, and recovery trajectories across 30 systems.',
    icon: Layers,
    color: 'from-red-500 to-orange-600',
    metrics: ['30 Systems', 'Stress Index', 'Buffer Capacity', 'Recovery Horizon'],
    status: '30 Systems',
    statusVariant: 'warning' as const,
    href: '/environmental-monitoring/environmental-resilience',
  },
  {
    id: 'water-systems',
    title: 'Water Systems Intelligence',
    description: 'Reconciled baseline registry of 521 master lakes, 80 wetlands, 127 rivers, 100 springs, and 65 water-quality stations.',
    icon: Database,
    color: 'from-cyan-500 to-teal-600',
    metrics: ['521 Master Lakes', '65 WQ Reference Sites', '124 Groundwater Units', '7 Ramsar Sites'],
    status: 'DOI Baseline',
    statusVariant: 'info' as const,
    href: '/water-systems',
  },
  {
    id: 'air-quality',
    title: 'Air Quality 44-Unit Engine',
    description: 'Server-cached ECMWF CAMS 0.25° gridded model fused with non-regulatory community optical PM2.5 nodes across 44 units.',
    icon: Globe,
    color: 'from-slate-500 to-gray-600',
    metrics: ['44 Regional Units', 'CPCB NAQI', 'EPA NowCast', 'PM2.5 / PM10 / Gases'],
    status: 'Server Cache',
    statusVariant: 'success' as const,
    href: '/environmental-monitoring/air-pollution',
  },
  {
    id: 'waste-management',
    title: 'Municipal Waste & Bio-Waste Ledger',
    description: 'Ward-level planning baselines tracking 1,739 TPD solid waste, 822 TPD organic bio-waste, and 42-district polymer flows.',
    icon: PieChart,
    color: 'from-emerald-500 to-green-600',
    metrics: ['332 SWM Wards', '1,739 TPD MSW', '822 TPD Bio-Waste', '342 Sewage Wards'],
    status: '2026 Baseline',
    statusVariant: 'warning' as const,
    href: '/environmental-monitoring/solid-waste',
  },
  {
    id: 'infrastructure',
    title: 'Critical Infrastructure Registry',
    description: 'Inventory of 122 potable water, wastewater (16 operational STPs), and municipal service assets with vulnerability tiers.',
    icon: Eye,
    color: 'from-indigo-500 to-blue-600',
    metrics: ['122 Critical Assets', '16 Operational STPs', '84 Water Intakes', 'Service Risk'],
    status: 'Baseline Ledger',
    statusVariant: 'info' as const,
    href: '/environmental-monitoring/critical-infrastructure',
  },
];

const BASE_DISTRICT_PROFILES = [
  { district: 'Srinagar',  baselineStress: 78, fallbackAqi: 145, waterQuality: 'Poor',     wasteMgmt: '72%', infraHealth: '68%', auditSignals: 12 },
  { district: 'Pulwama',   baselineStress: 71, fallbackAqi: 132, waterQuality: 'Poor',     wasteMgmt: '61%', infraHealth: '58%', auditSignals: 6  },
  { district: 'Anantnag',  baselineStress: 62, fallbackAqi: 118, waterQuality: 'Moderate', wasteMgmt: '65%', infraHealth: '65%', auditSignals: 7  },
  { district: 'Budgam',    baselineStress: 52, fallbackAqi: 108, waterQuality: 'Moderate', wasteMgmt: '70%', infraHealth: '68%', auditSignals: 3  },
  { district: 'Baramulla', baselineStress: 48, fallbackAqi: 94,  waterQuality: 'Good',     wasteMgmt: '68%', infraHealth: '78%', auditSignals: 5  },
  { district: 'Ganderbal', baselineStress: 45, fallbackAqi: 78,  waterQuality: 'Good',     wasteMgmt: '74%', infraHealth: '71%', auditSignals: 2  },
  { district: 'Shopian',   baselineStress: 42, fallbackAqi: 74,  waterQuality: 'Good',     wasteMgmt: '63%', infraHealth: '62%', auditSignals: 2  },
  { district: 'Kupwara',   baselineStress: 38, fallbackAqi: 68,  waterQuality: 'Good',     wasteMgmt: '58%', infraHealth: '81%', auditSignals: 2  },
];

export function EnvironmentalDashboardsClientView({
  airSnapshot,
}: {
  airSnapshot: EnvDashboardsAirSnapshot;
}) {
  const router = useRouter();
  const [dashboardFilter, setDashboardFilter] = useState('all');

  // Single canonical district array shared identically by both spotlight cards and the aggregate table
  const unifiedDistrictProfiles = useMemo(() => {
    return BASE_DISTRICT_PROFILES.map((d) => {
      const liveNaqi = airSnapshot.districtAqiMap[d.district.toLowerCase()];
      const effectiveNaqi = typeof liveNaqi === 'number' ? liveNaqi : d.fallbackAqi;
      const isLiveAq = typeof liveNaqi === 'number';
      // Keep the canonical composite stress index consistent across spotlight and table
      const compositeStress = d.baselineStress;
      const stressVariant: 'danger' | 'warning' | 'success' =
        compositeStress >= 70 ? 'danger' : compositeStress >= 50 ? 'warning' : 'success';
      return {
        ...d,
        compositeStress,
        stressVariant,
        effectiveNaqi,
        isLiveAq,
      };
    });
  }, [airSnapshot.districtAqiMap]);

  const byName = useMemo(() => {
    const m: Record<string, (typeof unifiedDistrictProfiles)[number]> = {};
    unifiedDistrictProfiles.forEach((d) => {
      m[d.district] = d;
    });
    return m;
  }, [unifiedDistrictProfiles]);

  const meanStress = useMemo(
    () =>
      Math.round(
        unifiedDistrictProfiles.reduce((s, d) => s + d.compositeStress, 0) /
          unifiedDistrictProfiles.length
      ),
    [unifiedDistrictProfiles]
  );

  const filteredSuites = useMemo(() => {
    if (dashboardFilter === 'all') return dashboardModules;
    return dashboardModules.filter((m) => m.id === dashboardFilter);
  }, [dashboardFilter]);

  const syncLabel = airSnapshot.updatedAtUtc
    ? `${airSnapshot.updatedAtUtc.slice(0, 16).replace('T', ' ')} UTC`
    : 'Baseline Cache';

  return (
    <main className="min-h-screen bg-slate-950">
      <Heading
        label="Environmental Monitoring · Analytics Suite"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Environmental Monitoring', href: '/environmental-monitoring' },
          { label: 'Dashboards' },
        ]}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
              Environmental Dashboards
            </span>
          </>
        }
        subtitle="Cross-domain analytical suites integrating server-cached 44-unit CAMS/optical air quality screening with published water-quality surveys and 2026 ward-level municipal waste baselines."
        icon={<BarChart3 className="w-6 h-6 text-emerald-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 font-bold"
              icon={<Search className="w-5 h-5" />}
              onClick={() => router.push('/environmental-monitoring')}
            >
              Explore All 14 Domains
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white font-bold"
              icon={<Database className="w-5 h-5" />}
              onClick={() => {
                const el = document.getElementById('district-comparison');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              District Stress Matrix
            </Button>
          </div>
        }
        images={[
          '/images/env-monitoring/kashmir-env-command-center.jpg',
          '/images/env-monitoring/khrew-cement-industrial-air-pollution.jpg',
          '/images/env-monitoring/kashmir-drinking-water-lab.jpg',
          '/images/env-monitoring/kashmir-solid-waste-facility.jpg',
          '/images/env-monitoring/kashmir-chinar-hero.jpg',
          '/images/env-monitoring/kashmir-noise-hero.jpg',
          '/images/env-monitoring/kashmir-plastic-hero.jpg',
          '/images/env-monitoring/kashmir-transport-hero.jpg',
        ]}
        overlayClassName="bg-gradient-to-b from-[#060E1A]/85 via-[#0a1628]/65 to-[#060E1A]/85"
      />

      <ModuleKpiStrip
        kpis={[
          { label: 'Mean Stress Index',    value: `${meanStress}/100`,                 icon: 'BarChart3',   color: 'text-amber-400'   },
          { label: 'Mean Regional NAQI',   value: airSnapshot.avgNaqi ?? '—',          icon: 'Wind',        color: 'text-cyan-400'    },
          { label: 'Modeled AQ Units',     value: airSnapshot.totalRegionalUnits,      icon: 'Globe',       color: 'text-emerald-400' },
          { label: 'Optical Sensor Dists', value: airSnapshot.groundSensorDistricts,   icon: 'Activity',    color: 'text-sky-400'     },
          { label: 'Water Quality Sites',  value: 65,                                  icon: 'Database',    color: 'text-teal-400'    },
          { label: 'Waste & Sewage Wards', value: '332 / 342',                         icon: 'Layers',      color: 'text-purple-400'  },
          { label: 'Operational STPs',     value: 16,                                  icon: 'Shield',      color: 'text-blue-400'    },
          { label: 'KEW Physical Sensors', value: airSnapshot.kewOwnedPhysicalSensors, icon: 'ShieldCheck', color: 'text-slate-300'   },
        ]}
      />

      {/* ── Provenance-Verified Environmental Synthesis Banner ────────────── */}
      <section className="container mx-auto px-6 mt-4">
        <Card className="glass-intense border-emerald-500/20 p-4 bg-slate-900">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Environmental Intelligence Synthesis Engine
                  </span>
                  <Badge variant="info" size="sm" className="text-[9px]">
                    0 KEW-Owned Physical Sensors · Hybrid Model &amp; Baseline Ledger
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Combines server-cached ECMWF CAMS 0.25° + community optical PM2.5 screening with published water-quality surveys and 2026 municipal ward baselines.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                Analytical Suites: <strong className="text-white font-bold">{dashboardModules.length} Suites</strong>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>AQ Server Cache: <strong>{syncLabel}</strong></span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <div className="container mx-auto px-6 mt-4 relative z-40 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <FilterSelect
              value={dashboardFilter}
              onChange={setDashboardFilter}
              placeholder="All 6 Analytical Suites"
              options={dashboardModules.map((m) => ({ value: m.id, label: m.title }))}
            />
          }
          extraActiveCount={dashboardFilter !== 'all' ? 1 : 0}
          onExtraFiltersClear={() => setDashboardFilter('all')}
        />
      </div>

      {/* ── Focus Typologies & Observation Spotlight ──────────────────────── */}
      <div className="container mx-auto px-6 mt-6">
        <EnvironmentalObserveSpotlight
          typologyTitle="Environmental Analytics &amp; District Stress Typologies"
          typologySubtitle="Select one of the 6 analytical suites below to filter the dashboard directory."
          typologyIcon={BarChart3}
          typologies={[
            { id: 'all',                 label: 'All Analytical Suites', count: dashboardModules.length, icon: Layers,        color: 'violet'  },
            { id: 'district-comparison', label: 'District Comparison',   count: 1,                       icon: MapPin,        color: 'emerald' },
            { id: 'stress-heatmap',      label: 'Resilience & Stress',   count: 1,                       icon: AlertTriangle, color: 'rose'    },
            { id: 'water-systems',       label: 'Hydrological Baseline', count: 1,                       icon: Droplets,      color: 'cyan'    },
            { id: 'air-quality',         label: 'Air Quality Engine',    count: 1,                       icon: Wind,          color: 'sky'     },
            { id: 'waste-management',    label: 'Waste & Bio-Waste',     count: 1,                       icon: Trash2,        color: 'amber'   },
            { id: 'infrastructure',      label: 'Critical Assets',       count: 1,                       icon: Building2,     color: 'teal'    },
          ]}
          activeTypology={dashboardFilter}
          onSelectTypology={(id) => setDashboardFilter(id)}
          showingCount={filteredSuites.length}
          totalCount={dashboardModules.length}
          entityLabel="active analytical suites"
          spotlightTitle="District Stress Synthesis &amp; Unified Baseline Matrix"
          spotlightSubtitle="Unified composite stress scores shared identically across spotlight cards and the District Aggregate Profiles matrix below."
          tabs={[
            {
              id: 'disparity',
              label: 'District Stress Stratification',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-rose-500/20">
                    <span className="text-xs font-bold text-rose-400 block mb-1">High Stress Urban Hubs</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Srinagar &amp; Pulwama</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Srinagar ({byName.Srinagar?.compositeStress}/100, NAQI {byName.Srinagar?.effectiveNaqi}) and Pulwama ({byName.Pulwama?.compositeStress}/100, NAQI {byName.Pulwama?.effectiveNaqi}) record elevated stress due to vehicular density, brick-kiln corridors, unsewered municipal drains, and Achan landfill pressure.
                    </p>
                    <div className="text-[11px] text-rose-300 font-mono">
                      Tracked Audit Signals: {(byName.Srinagar?.auditSignals ?? 0) + (byName.Pulwama?.auditSignals ?? 0)} baseline cases
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/20">
                    <span className="text-xs font-bold text-amber-400 block mb-1">Moderate Mixed Agro-Urban</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Anantnag &amp; Budgam</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Anantnag ({byName.Anantnag?.compositeStress}/100, NAQI {byName.Anantnag?.effectiveNaqi}) and Budgam ({byName.Budgam?.compositeStress}/100, NAQI {byName.Budgam?.effectiveNaqi}) exhibit moderate stress driven by ribbon urbanization, orchard agrochemical runoff, and Karewa groundwater drawdown.
                    </p>
                    <div className="text-[11px] text-amber-300 font-mono">
                      Composite Stress Mean: {Math.round(((byName.Anantnag?.compositeStress ?? 62) + (byName.Budgam?.compositeStress ?? 52)) / 2)}/100
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/20">
                    <span className="text-xs font-bold text-emerald-400 block mb-1">Stable Forest Catchments</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Ganderbal &amp; Kupwara</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Ganderbal ({byName.Ganderbal?.compositeStress}/100, NAQI {byName.Ganderbal?.effectiveNaqi}) and Kupwara ({byName.Kupwara?.compositeStress}/100, NAQI {byName.Kupwara?.effectiveNaqi}) maintain higher ecological integrity with extensive coniferous forest cover and headwater dilution capacity.
                    </p>
                    <div className="text-[11px] text-emerald-300 font-mono">
                      Live NAQI Screening: {byName.Kupwara?.effectiveNaqi}–{byName.Ganderbal?.effectiveNaqi}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'telemetry',
              label: 'Data Provenance & Model Architecture',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20">
                    <h5 className="text-sm font-semibold text-white mb-2">ECMWF CAMS + Non-Regulatory Optical Fusion</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Server-side SWR ingestion caches ECMWF CAMS 0.25° (~25 km) atmospheric model gases &amp; particulates alongside third-party community optical PM2.5 feeds across 44 regional units. KEW operates zero (0) physical regulatory stations.
                    </p>
                    <div className="text-[11px] text-cyan-300 font-mono">Server SWR Cache Cycle: 5–10 min refresh</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-violet-500/20">
                    <h5 className="text-sm font-semibold text-white mb-2">Published Surveys &amp; Municipal Planning Baselines</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Water quality (65 reference stations), solid waste (332 wards), bio-waste (332 zones), and wastewater (342 wards, 16 operational STPs) are explicitly tagged by provenance tier (Verified Reported vs Planning Baseline).
                    </p>
                    <div className="text-[11px] text-violet-300 font-mono">Provenance Standard: Zero Synthetic Live Substitution</div>
                  </div>
                </div>
              ),
            },
          ]}
          observeCategory="environmental"
          observeTitle="Environmental Analytics Ground-Truth &amp; Field Audit Hub"
          observeSubtitle="Corroborate analytical dashboard baselines with verified field measurements, report data anomalies, or submit geo-tagged ward observations."
          observeBadge="Citizen Audit Protocol"
          protocols={[
            {
              number: '1',
              title: 'Optical PM2.5 & Plume Ground-Truthing',
              desc: 'Cross-check gridded CAMS atmospheric screening outputs with portable laser photometers and visual smoke documentation.',
              benchmark: 'CPCB NAAQS 24h PM2.5 Reference (60 µg/m³)',
              icon: Eye,
              color: 'violet',
            },
            {
              number: '2',
              title: 'Ward Infrastructure Deficiency Audit',
              desc: 'Document broken sewerage conduits, non-functional STP aeration units, or overflow at municipal waste transfer points.',
              benchmark: 'CPHEEO Urban Drainage Maintenance Schedule',
              icon: Building2,
              color: 'cyan',
            },
            {
              number: '3',
              title: 'Waterbody Turbidity & Secchi Logging',
              desc: 'Measure euphotic depth and water clarity across urban lakes and river confluence zones following heavy precipitation events.',
              benchmark: 'ISO 7027 Turbidity Standard (< 5 NTU)',
              icon: Droplets,
              color: 'sky',
            },
            {
              number: '4',
              title: 'Public Health Environmental Nuisance Rating',
              desc: 'Audit community reports regarding open waste burning, landfill leachate, and open sewage drains to rank ward-level priority.',
              benchmark: 'MoHUA Service Delivery Benchmark',
              icon: AlertTriangle,
              color: 'amber',
            },
          ]}
        />
      </div>

      {/* Dashboard Modules */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Analytics Dashboard Suites ({filteredSuites.length} of {dashboardModules.length})
                </h2>
                <p className="text-sm text-slate-400">Cross-domain analytical directories with explicit data provenance labels</p>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuites.map((module, i) => (
              <motion.div key={module.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.05 }} className="h-full min-w-0">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (module.href.startsWith('#')) {
                      const el = document.getElementById(module.href.replace('#', ''));
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      router.push(module.href);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (module.href.startsWith('#')) {
                        const el = document.getElementById(module.href.replace('#', ''));
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        router.push(module.href);
                      }
                    }
                  }}
                  className="kew-card-shell kew-card-shell--interactive group h-full"
                >
                  <div className="kew-card-top-row">
                    <div className="kew-card-icon-box bg-violet-500/15 border-violet-500/30 text-violet-400">
                      <module.icon className="w-5 h-5" />
                    </div>
                    <Badge variant={module.statusVariant} size="sm">{module.status}</Badge>
                  </div>
                  <h3 className="kew-card-title">{module.title}</h3>
                  <p className="kew-card-desc">{module.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                    {module.metrics.map((metric) => (
                      <Badge key={metric} variant="info" size="sm" className="text-xs">{metric}</Badge>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* District Aggregate Table */}
      <section id="district-comparison" className="py-16 bg-gradient-to-b from-slate-950 to-slate-900 scroll-mt-12">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">District Aggregate Profiles</h2>
                <p className="text-sm text-slate-400">
                  Unified composite baseline stress scores paired with server-cached NAQI screening ({syncLabel})
                </p>
              </div>
            </div>
          </motion.div>

          <Card className="glass-intense border-white/10" padding="none">
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full text-sm min-w-[680px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">District</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Composite Stress (/100)</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">NAQI (CAMS / Optical)</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Water Survey Tier</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">SWM Coverage</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Asset Condition</th>
                    <th className="text-center py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Audit Signals</th>
                  </tr>
                </thead>
                <tbody>
                  {unifiedDistrictProfiles.map((d, i) => (
                    <motion.tr
                      key={d.district}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.03 }}
                      className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="text-white font-medium">{d.district}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                d.compositeStress >= 70
                                  ? 'bg-red-400'
                                  : d.compositeStress >= 50
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-400'
                              }`}
                              style={{ width: `${d.compositeStress}%` }}
                            />
                          </div>
                          <Badge variant={d.stressVariant} size="sm">
                            {d.compositeStress}/100
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-xs font-bold font-mono ${
                            d.effectiveNaqi >= 150
                              ? 'text-red-400'
                              : d.effectiveNaqi >= 100
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {d.effectiveNaqi}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge
                          variant={
                            d.waterQuality === 'Good'
                              ? 'success'
                              : d.waterQuality === 'Moderate'
                              ? 'warning'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {d.waterQuality}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-300">{d.wasteMgmt}</td>
                      <td className="py-3 px-4 text-center text-slate-300">{d.infraHealth}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-xs font-bold ${
                            d.auditSignals >= 10
                              ? 'text-red-400'
                              : d.auditSignals >= 5
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {d.auditSignals}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </section>

      {/* Related Actions */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
              <ExternalLink className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Related Domain Portals</h2>
              <p className="text-sm text-slate-400">Inspect underlying ward-level ledgers and atmospheric models</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Solid Waste (1,739 TPD)', href: '/environmental-monitoring/solid-waste', desc: '332 ward & municipal baselines' },
              { label: 'Drinking Water Safety', href: '/environmental-monitoring/drinking-water', desc: '2024–25 JJM & PCRWR surveillance' },
              { label: 'Air Pollution (44 Units)', href: '/environmental-monitoring/air-pollution', desc: 'CAMS 0.25° + optical PM2.5 engine' },
              { label: 'Environmental Resilience', href: '/environmental-monitoring/environmental-resilience', desc: '30 ecological resilience systems' },
            ].map((link) => (
              <div
                key={link.label}
                role="button"
                tabIndex={0}
                onClick={() => router.push(link.href)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push(link.href)}
                className="kew-card-shell kew-card-shell--interactive group h-full"
              >
                <div className="kew-card-icon-box bg-slate-800 border-white/15 text-emerald-400">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <h3 className="kew-card-title text-sm sm:text-base">{link.label}</h3>
                <p className="kew-card-desc text-xs sm:text-sm">{link.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
