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
  Factory, Map, BarChart3, Eye, Search, Database,
  Trash2, Droplets, Wind, AlertTriangle, Waves,
  Building2, Cloud, Shield, Activity, ShieldCheck, Globe, Volume2,
  Trees, Car
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';

export interface EnvHubAirSummary {
  avgNaqi: number | null;
  categoryLabel: string;
  unhealthyCount: number;
  totalUnits: number;
  updatedAtUtc: string | null;
}

const districtStress = [
  { district: 'Srinagar',  stress: 'High',     alerts: 12, trend: 'worsening' as const },
  { district: 'Anantnag',  stress: 'Moderate', alerts: 7,  trend: 'stable'    as const },
  { district: 'Pulwama',   stress: 'Moderate', alerts: 6,  trend: 'worsening' as const },
  { district: 'Baramulla', stress: 'Moderate', alerts: 5,  trend: 'improving' as const },
  { district: 'Budgam',    stress: 'Low',      alerts: 3,  trend: 'stable'    as const },
  { district: 'Ganderbal', stress: 'Low',      alerts: 2,  trend: 'stable'    as const },
];

const baselineFieldAudits = [
  { type: 'Peripheral Sewage Outfall Audit', location: 'Dal Lake periphery, Srinagar', severity: 'High',     auditDate: '2026-11-18 Baseline Audit', verified: true  },
  { type: 'Municipal Solid Waste Combustion', location: 'Nowhatta corridor, Srinagar', severity: 'Moderate', auditDate: '2026-11-14 Baseline Audit', verified: true  },
  { type: 'Rural Tap-Water Turbidity Review', location: 'Kulgam supply grid',          severity: 'High',     auditDate: '2026-11-09 Baseline Audit', verified: true  },
  { type: 'Wholesale Mandi Organic Backlog',  location: 'Fruit market belt, Anantnag', severity: 'Low',      auditDate: '2026-11-04 Baseline Audit', verified: true  },
  { type: 'Winter Inversion Particulate Peak',location: 'NH-1 corridor, Baramulla',    severity: 'Moderate', auditDate: '2026-10-29 Baseline Audit', verified: true  },
];

export function EnvironmentalMonitoringHubClientView({
  airSummary,
}: {
  airSummary: EnvHubAirSummary;
}) {
  const router = useRouter();
  const [domainFilter, setDomainFilter] = useState('all');

  const aqiDisplay =
    airSummary.avgNaqi !== null
      ? `${airSummary.avgNaqi} (${airSummary.categoryLabel})`
      : 'Syncing';

  const aqiCardBadge =
    airSummary.avgNaqi !== null
      ? `NAQI ${airSummary.avgNaqi} · ${airSummary.categoryLabel}`
      : '44 Modeled Units';

  const aqiBadgeColor =
    airSummary.avgNaqi === null
      ? 'default'
      : airSummary.avgNaqi > 200
      ? 'danger'
      : airSummary.avgNaqi > 100
      ? 'warning'
      : 'success';

  const submodules = useMemo(
    () => [
      { id: 'solid-waste', group: 'waste', name: 'Solid Waste', href: '/environmental-monitoring/solid-waste', icon: Trash2, color: 'from-gray-500 to-slate-600', status: '332 wards · 1,739 TPD', statusColor: 'warning', desc: 'Dumping, landfill stress, ward planning baselines' },
      { id: 'plastic-pollution', group: 'waste', name: 'Plastic Pollution', href: '/environmental-monitoring/plastic-pollution', icon: Trash2, color: 'from-teal-500 to-emerald-600', status: '42 Districts', statusColor: 'warning', desc: 'Synthetic polymer flows, microplastics & leakage' },
      { id: 'bio-waste', group: 'waste', name: 'Bio-Waste', href: '/environmental-monitoring/bio-waste', icon: Cloud, color: 'from-emerald-500 to-green-600', status: '332 zones · 822 TPD', statusColor: 'info', desc: 'Organic mandi streams, biomethanation & composting' },
      { id: 'sewage-wastewater', group: 'sewage', name: 'Sewage & Wastewater', href: '/environmental-monitoring/sewage-wastewater', icon: Droplets, color: 'from-blue-500 to-cyan-600', status: '342 wards · 16 STPs', statusColor: 'danger', desc: 'Outfalls, STP interception capacity & untreated gaps' },
      { id: 'drinking-water', group: 'drinking', name: 'Drinking Water', href: '/environmental-monitoring/drinking-water', icon: Waves, color: 'from-cyan-500 to-teal-600', status: 'JJM / PCRWR Ledger', statusColor: 'warning', desc: 'Potable supply surveillance & contamination risks' },
      { id: 'critical-infrastructure', group: 'resilience', name: 'Critical Infrastructure', href: '/environmental-monitoring/critical-infrastructure', icon: Building2, color: 'from-indigo-500 to-blue-600', status: '122 assets', statusColor: 'info', desc: 'Reservoirs, utilities & environmental service assets' },
      { id: 'air-pollution', group: 'air', name: 'Air Pollution', href: '/environmental-monitoring/air-pollution', icon: Wind, color: 'from-slate-500 to-gray-600', status: aqiCardBadge, statusColor: aqiBadgeColor, desc: '44-unit CAMS + optical PM2.5 & NAQI surveillance' },
      { id: 'transportation-pollution', group: 'air', name: 'Transportation Pollution', href: '/environmental-monitoring/transportation-pollution', icon: Car, color: 'from-blue-500 to-indigo-600', status: 'Emissions & Traffic', statusColor: 'warning', desc: 'Corridor vehicle emissions, black carbon & traffic' },
      { id: 'noise-pollution', group: 'health', name: 'Noise Pollution', href: '/environmental-monitoring/noise-pollution', icon: Volume2, color: 'from-amber-500 to-orange-600', status: 'Acoustics & GIS', statusColor: 'warning', desc: 'Decibel zoning, hospital silence zones & exposure' },
      { id: 'environmental-health', group: 'health', name: 'Environmental Health Signals', href: '/environmental-monitoring/environmental-health', icon: Shield, color: 'from-amber-500 to-orange-600', status: '6 signals', statusColor: 'warning', desc: 'Waterborne disease vectors, odor & stagnant sullage' },
      { id: 'environmental-resilience', group: 'resilience', name: 'Environmental Resilience', href: '/environmental-monitoring/environmental-resilience', icon: ShieldCheck, color: 'from-teal-500 to-cyan-600', status: '30 systems', statusColor: 'info', desc: 'Ecological buffer capacity & stress recovery' },
      { id: 'chinar-monitoring', group: 'resilience', name: 'Chinar Monitoring', href: '/environmental-monitoring/chinar-monitoring', icon: Trees, color: 'from-emerald-600 to-green-700', status: 'Heritage Trees', statusColor: 'success', desc: 'Platanus orientalis heritage census & conservation' },
      { id: 'sdg-monitoring', group: 'resilience', name: 'SDG Monitoring', href: '/environmental-monitoring/sdg-monitoring', icon: Globe, color: 'from-green-500 to-emerald-700', status: '37 indicators', statusColor: 'info', desc: 'Environmental UN SDG baseline performance tracking' },
      { id: 'dashboards', group: 'resilience', name: 'Dashboards', href: '/environmental-monitoring/dashboards', icon: BarChart3, color: 'from-violet-500 to-purple-600', status: '6 Suites', statusColor: 'default', desc: 'District stress comparison & cross-domain synthesis' },
    ],
    [aqiCardBadge, aqiBadgeColor]
  );

  const filteredSubmodules = useMemo(() => {
    if (domainFilter === 'all') return submodules;
    if (['waste', 'sewage', 'drinking', 'air', 'health', 'resilience'].includes(domainFilter)) {
      return submodules.filter((m) => m.group === domainFilter);
    }
    return submodules.filter((m) => m.id === domainFilter);
  }, [submodules, domainFilter]);

  const totalDistrictStressSignals = useMemo(
    () => districtStress.reduce((sum, d) => sum + d.alerts, 0),
    []
  );

  return (
    <main className="min-h-screen bg-slate-950">
      <Heading
        label="Environmental Monitoring · Intelligence Command"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Environmental Monitoring' },
        ]}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
              Environmental Monitoring
            </span>
          </>
        }
        subtitle="Monitoring municipal waste baselines, sewage & STP capacity, potable water surveillance, 44-unit atmospheric air quality, and ecological resilience across the Western Himalayas."
        icon={<Factory className="w-6 h-6 text-emerald-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 font-bold"
              icon={<Search className="w-5 h-5" />}
              onClick={() => router.push('/environmental-monitoring/solid-waste')}
            >
              Explore Waste Systems
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white font-bold"
              icon={<Database className="w-5 h-5" />}
              onClick={() => router.push('/environmental-monitoring/dashboards')}
            >
              Analytics Dashboards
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
          { label: 'District Stress Signals', value: totalDistrictStressSignals, icon: 'AlertTriangle', color: 'text-red-400' },
          { label: 'Monitoring Submodules',   value: submodules.length,          icon: 'Globe',         color: 'text-emerald-400' },
          { label: 'Solid Waste Load',        value: '1,739 TPD',                icon: 'Trash2',        color: 'text-amber-400' },
          { label: 'Organic Bio-Waste',       value: '822 TPD',                  icon: 'Cloud',         color: 'text-emerald-300' },
          { label: 'Active STP Units',        value: 16,                         icon: 'Droplets',      color: 'text-blue-400' },
          { label: 'Critical Assets',         value: 122,                        icon: 'Building2',     color: 'text-indigo-400' },
          { label: 'Mean Regional NAQI',      value: aqiDisplay,                 icon: 'Wind',          color: 'text-cyan-300' },
          { label: 'KEW Physical Sensors',    value: 0,                          icon: 'ShieldCheck',   color: 'text-slate-300' },
        ]}
      />

      <div className="container mx-auto px-6 mt-4 relative z-40 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <FilterSelect
              value={domainFilter}
              onChange={setDomainFilter}
              placeholder="All Domains"
              options={submodules.map((m) => ({ value: m.id, label: m.name }))}
            />
          }
          extraActiveCount={domainFilter !== 'all' ? 1 : 0}
          onExtraFiltersClear={() => setDomainFilter('all')}
        />
      </div>

      {/* ── Cross-Domain Typologies & Citizen Surveillance Spotlight ──────── */}
      <div className="container mx-auto px-6 mt-6">
        <EnvironmentalObserveSpotlight
          typologyTitle="Environmental Monitoring Focus Typologies & Cross-Basin Domains"
          typologySubtitle="Select a monitoring domain group to filter the 14 specialized environmental intelligence submodules."
          typologyIcon={Factory}
          typologies={[
            { id: 'all',        label: 'All Submodules',        count: submodules.length,                                    icon: Globe,       color: 'emerald' },
            { id: 'waste',      label: 'Solid, Plastic & Bio',  count: submodules.filter((m) => m.group === 'waste').length, icon: Trash2,      color: 'amber'   },
            { id: 'sewage',     label: 'Sewage & STPs',         count: submodules.filter((m) => m.group === 'sewage').length,icon: Droplets,    color: 'cyan'    },
            { id: 'drinking',   label: 'Potable Water',         count: submodules.filter((m) => m.group === 'drinking').length, icon: Waves,    color: 'sky'     },
            { id: 'air',        label: 'Air & Transport',       count: submodules.filter((m) => m.group === 'air').length,   icon: Wind,        color: 'violet'  },
            { id: 'health',     label: 'Health & Acoustics',    count: submodules.filter((m) => m.group === 'health').length,icon: Shield,      color: 'rose'    },
            { id: 'resilience', label: 'Resilience & Assets',   count: submodules.filter((m) => m.group === 'resilience').length, icon: ShieldCheck, color: 'teal' },
          ]}
          activeTypology={domainFilter}
          onSelectTypology={(id) => setDomainFilter(id)}
          showingCount={filteredSubmodules.length}
          totalCount={submodules.length}
          entityLabel="intelligence submodules"
          spotlightTitle="Western Himalayan Environmental Command & Baseline Intelligence"
          spotlightSubtitle="Cross-domain monitoring synthesis linking ECMWF CAMS atmospheric models, non-regulatory optical sensors, municipal planning baselines, and citizen field audits."
          tabs={[
            {
              id: 'cross-basin',
              label: 'Cross-Basin Urban Stress Corridors',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/20">
                    <span className="text-xs font-bold text-emerald-400 block mb-1">Urban Core Fluvial Axis</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Jhelum River &amp; Dal Lake Catchment</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Srinagar metropolitan area generates ~550 TPD municipal waste and 140+ MLD domestic wastewater. Direct outfalls into Doodh Ganga, Dal Lake, and Jhelum riverine channels require continuous BOD and microbial monitoring.
                    </p>
                    <div className="text-[11px] text-slate-500">Key Nodes: <span className="text-slate-300">Dalgate, Achan, Brari Nambal, Hazratbal</span></div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20">
                    <span className="text-xs font-bold text-cyan-400 block mb-1">Downstream Wetland Sinks</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Hokersar &amp; Wular Ramsar Basins</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Agricultural nutrient runoff and untreated municipal sewage accumulate in major downstream wetlands, driving eutrophic Azolla mats and siltation that reduce vital flood absorption capacity.
                    </p>
                    <div className="text-[11px] text-slate-500">Key Nodes: <span className="text-slate-300">Wular Lake (#461), Hokersar (#1570), Mirgund</span></div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/20">
                    <span className="text-xs font-bold text-amber-400 block mb-1">High-Altitude Vulnerability</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Tourism &amp; Cryosphere Corridors</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Pahalgam, Gulmarg, and Sonamarg experience rapid seasonal solid waste surges during peak tourist and pilgrim months. Waste accumulation in alpine catchments threatens cold-water trout streams.
                    </p>
                    <div className="text-[11px] text-slate-500">Key Nodes: <span className="text-slate-300">Lidder Valley, Thajiwas Glacial Stream, Gulmarg Bowl</span></div>
                  </div>
                </div>
              ),
            },
            {
              id: 'seasonal-inversion',
              label: 'Winter Valley Thermal Inversion',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-violet-500/20">
                    <h5 className="text-sm font-semibold text-white mb-2">Valley Bowl Atmospheric Stagnation</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      During November to February, calm winds and steep mountain topography trap particulate emissions from biomass heating, vehicular exhaust, and brick kilns under shallow boundary layers.
                    </p>
                    <div className="text-[11px] text-violet-300 font-mono">Winter Inversion Watch: Synchronized with 44-Unit Air Pollution Engine</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-teal-500/20">
                    <h5 className="text-sm font-semibold text-white mb-2">Wetland Evaporative Mitigation</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Large open water bodies like Wular and Dal Lake create microclimatic moisture corridors that modulate winter ground freezing, while macrophyte belts trap suspended sediment across lacustrine margins.
                    </p>
                    <div className="text-[11px] text-teal-300 font-mono">Ecological Buffer: ~130 km² reconciled lacustrine surface</div>
                  </div>
                </div>
              ),
            },
          ]}
          observeCategory="environmental"
          observeTitle="Citizen Environmental Surveillance &amp; Ground-Truth Network"
          observeSubtitle="Submit verifiable environmental observations across Kashmir, report illegal effluent discharge, waste burning, or track local compliance."
          observeBadge="Pan-Kashmir Active Protocol"
          protocols={[
            {
              number: '1',
              title: 'Handheld Sensor & Visual Smoke Plume Telemetry',
              desc: 'Log ambient PM2.5/PM10 readings using portable laser photometers or document open biomass/leaf burning plumes with GPS timestamp.',
              benchmark: 'CPCB NAAQS 24h Standard: PM2.5 <= 60 ug/m3',
              icon: Wind,
              color: 'violet',
            },
            {
              number: '2',
              title: 'Untreated Effluent Outfall Spotting',
              desc: 'Photograph and report untreated raw sewage or commercial discharge pipes pouring into Dal Lake, Doodh Ganga, or Jhelum tributaries.',
              benchmark: 'Water Act 1974 Section 24 Zero-Discharge Standard',
              icon: Droplets,
              color: 'cyan',
            },
            {
              number: '3',
              title: 'Municipal Solid Waste Dumping Geo-Tagging',
              desc: 'Record unmanaged open dumpsites exceeding 2m³ within 100m of water bodies, agricultural fields, or protected forest peripheries.',
              benchmark: 'Solid Waste Management Rules 2016 Rule 15',
              icon: Trash2,
              color: 'amber',
            },
            {
              number: '4',
              title: 'Stagnant Sullage & Noxious Odor Rating',
              desc: 'Assess hydrogen sulfide (H2S) odor intensity on the 5-point VDI scale and log standing septic blackwater creating vector hazards.',
              benchmark: 'CPHEEO Vector & Public Health Hygiene Norm',
              icon: AlertTriangle,
              color: 'rose',
            },
          ]}
        />
      </div>

      {/* Submodules Grid */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Monitoring Domains ({filteredSubmodules.length} of {submodules.length})
            </h2>
            <p className="text-slate-400">Access all 14 specialized environmental intelligence submodules</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredSubmodules.map((mod, i) => (
              <motion.div key={mod.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.03 }} className="h-full min-w-0">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(mod.href)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push(mod.href)}
                  className="kew-card-shell kew-card-shell--interactive group h-full"
                >
                  <div className="kew-card-top-row">
                    <div className="kew-card-icon-box bg-slate-800/90 border-white/15 text-emerald-400">
                      <mod.icon className="w-5 h-5" />
                    </div>
                    <Badge variant={mod.statusColor as any} size="sm" className="text-xs">{mod.status}</Badge>
                  </div>
                  <h3 className="kew-card-title">{mod.name}</h3>
                  <p className="kew-card-desc">{mod.desc}</p>
                  <div className="kew-card-cta">
                    <span>Open Domain</span>
                    <BarChart3 className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* District Stress + Baseline Field Audit Ledger */}
      <section className="py-16 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* District Stress */}
            <div>
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-400" />
                District Stress Overview ({totalDistrictStressSignals} Tracked Signals)
              </h2>
              <Card className="glass-intense border-white/10 p-5">
                <div className="space-y-3">
                  {districtStress.map((d) => (
                    <div key={d.district} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${
                          d.stress === 'High' ? 'bg-red-400' : d.stress === 'Moderate' ? 'bg-amber-400' : 'bg-emerald-400'
                        }`} />
                        <span className="text-sm text-white font-medium">{d.district}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">{d.alerts} signals</span>
                        <Badge variant={d.stress === 'High' ? 'danger' : d.stress === 'Moderate' ? 'warning' : 'success'} size="sm">{d.stress}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Baseline Field Audit Ledger */}
            <div>
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-400" />
                Baseline Field Audit Ledger
              </h2>
              <Card className="glass-intense border-white/10 p-5">
                <div className="space-y-3">
                  {baselineFieldAudits.map((r, i) => (
                    <div key={i} className="py-2 border-b border-white/5 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-white font-medium">{r.type}</span>
                        <div className="flex items-center gap-2">
                          {r.verified && <Badge variant="success" size="sm" className="text-xs">Catalogued</Badge>}
                          <Badge variant={r.severity === 'High' ? 'danger' : r.severity === 'Moderate' ? 'warning' : 'info'} size="sm" className="text-xs">{r.severity}</Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Map className="w-3 h-3" />
                        <span>{r.location}</span>
                        <span className="text-slate-600">·</span>
                        <span className="font-mono text-[11px] text-slate-300">{r.auditDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Map Preview */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <Card className="glass-intense border-white/10 overflow-hidden">
            <div className="p-6 flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Map className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Environmental Assets &amp; Pressure Map</h3>
              </div>
              <Button size="sm" variant="outline" className="border-white/20 text-white" onClick={() => router.push('/environmental-monitoring/dashboards')}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Open Dashboard
              </Button>
            </div>
            <div className="h-72 bg-slate-900 flex items-center justify-center border-t border-white/5">
              <div className="text-center">
                <Map className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm mb-1">Interactive environmental asset map with waste, sewage, and air quality layers</p>
                <p className="text-slate-500 text-xs">Solid waste · Bio-waste · Sewage outfalls · Drinking water · 44 modeled air quality units</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Escalation Logic Note */}
      <section className="py-12">
        <div className="container mx-auto px-6">
          <Card className="glass-intense border-amber-500/20 p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-400 mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Escalation to Hazard Intelligence</h3>
                <p className="text-sm text-slate-400">
                  When environmental conditions cross acute hazard thresholds — landfill fires, severe AQI inversions,
                  major sewage trunk overflows, or potable water contamination — advisories are cross-linked with
                  the <span className="text-white font-medium">Hazard Intelligence</span> command hub.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}
