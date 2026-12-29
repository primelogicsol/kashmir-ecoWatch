'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Droplet, Waves, Wind, Mountain, Map, Thermometer, Fish,
  AlertTriangle, Hammer, ArrowRight, Search, TrendingUp,
  Database, Layers, Activity, Shield, Leaf, Eye, Book,
  Sparkles, Camera, CheckCircle2, ChevronRight, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Heading } from '@/components/common/Heading';
import { useRouter } from 'next/navigation';
import type { LakeHealthScorecard, SpringVulnerability, WetlandCondition, RiverCorridorStress } from '@/data/hydrological-intelligence';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { KASHMIR_VALLEY_TOTALS, NWIA_SOURCE_METADATA } from '@/data/nwia-references';


import LakeHealthScorecardComponent from '@/components/water/LakeHealthScorecard';
import DistrictWaterCard from '@/components/water/DistrictWaterCard';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';

export interface WaterSystemsOverviewProps {
  metrics: Record<string, any>;
  counts: {
    wetlands: number;
    rivers: number;
    springs: number;
    watersheds: number;
    glaciers: number;
    waterQuality: number;
    fisheries: number;
    floodRisk: number;
    restoration: number;
  };
  topLakeScorecards: LakeHealthScorecard[];
  districtIntelligences: Array<{ district: string; intelligence: any }>;
  topSpringVulnerabilities: SpringVulnerability[];
  topWetlandConditions: WetlandCondition[];
  topRiverStresses: RiverCorridorStress[];
}

function buildSubmodules(metrics: Record<string, any>, counts: WaterSystemsOverviewProps['counts']) {
  return [
  {
    id: 'lakes',
    title: 'All Lakes',
    description: 'Every major, minor, urban, rural, high-altitude, floodplain, and district-level lake mapped across Kashmir',
    icon: Droplet,
    color: 'from-blue-500 to-cyan-600',
    count: metrics.totalLakes,
    route: '/water-systems/lakes',
    features: ['Water Quality', 'Biodiversity', 'Hydrology', 'Threats Monitoring']
  },
  {
    id: 'wetlands',
    title: 'All Wetlands',
    description: 'Marshes, floodplain wetlands, shallow-water habitats, reedbeds, bird-use wetlands, and Ramsar-linked wetlands',
    icon: Waves,
    color: 'from-sky-500 to-blue-600',
    count: counts.wetlands,
    route: '/water-systems/wetlands',
    features: ['Ramsar Sites', 'Bird Habitats', 'Flood Buffering', 'Conservation']
  },
  {
    id: 'rivers',
    title: 'All Rivers and Streams',
    description: 'Major rivers, tributaries, district streams, cold-water streams, drainage-linked channels, and flow systems',
    icon: Wind,
    color: 'from-indigo-500 to-purple-600',
    count: counts.rivers,
    route: '/water-systems/rivers',
    features: ['Flow Monitoring', 'Fisheries', 'Flood Risk', 'Water Quality']
  },
  {
    id: 'springs',
    title: 'All Springs',
    description: 'Mapped springs, community springs, seasonal springs, perennial springs, springsheds, and recharge-linked systems',
    icon: Droplet,
    color: 'from-emerald-500 to-green-600',
    count: counts.springs,
    route: '/water-systems/springs',
    features: ['Source Protection', 'Recharge Areas', 'Water Quality', 'Community Use']
  },
  {
    id: 'watersheds',
    title: 'All Watersheds',
    description: 'Major and minor watersheds, sub-watersheds, spring catchments, lake catchments, river basins, and hydrological units',
    icon: Map,
    color: 'from-amber-500 to-orange-600',
    count: counts.watersheds,
    route: '/water-systems/watersheds',
    features: ['Catchment Analysis', 'Land Use', 'Erosion Control', 'Water Balance']
  },
  {
    id: 'glaciers',
    title: 'All Glaciers and Cryosphere',
    description: 'Glaciers, glacial lakes, snow-fed systems, seasonal snow cover, high-altitude cryosphere, and downstream dependence',
    icon: Mountain,
    color: 'from-slate-400 to-slate-600',
    count: counts.glaciers,
    route: '/water-systems/glaciers',
    features: ['Glacial Retreat', 'Mass Balance', 'Downstream Flow', 'Climate Impact']
  },
  {
    id: 'drinking-water',
    title: 'Drinking Water Sources',
    description: 'Springs, river intakes, groundwater schemes, piped supply networks, treatment plants, and water quality monitoring',
    icon: Droplet,
    color: 'from-blue-500 to-cyan-600',
    count: 12,
    route: '/water-systems/drinking-water-sources',
    features: ['Source Mapping', 'Quality Monitoring', 'Treatment Plants', 'Distribution Network', 'Rainwater Harvesting', 'Groundwater']
  },
  {
    id: 'water-quality',
    title: 'Water Quality',
    description: 'Lake, wetland, river, stream, and spring quality monitoring with catchment-linked water stress and trends',
    icon: Thermometer,
    color: 'from-teal-500 to-cyan-600',
    count: counts.waterQuality,
    route: '/water-systems/water-quality',
    features: ['10 Parameters', 'Quality Trends', 'Pollution Tracking', 'Health Assessment']
  },
  {
    id: 'fisheries',
    title: 'All Fisheries and Aquatic Life',
    description: 'Native fish systems, trout systems, snow trout, aquatic ecology, lake fisheries, stream fisheries, and biodiversity',
    icon: Fish,
    color: 'from-violet-500 to-purple-600',
    count: counts.fisheries,
    route: '/water-systems/fisheries',
    features: ['Species Database', 'Fishery Management', 'Conservation', 'Productivity']
  },
  {
    id: 'flood-risk',
    title: 'Flood and Hydrological Risk',
    description: 'Floodplains, flash-flood corridors, overflow zones, glacial-melt risk, wetland buffering, and hazard sensitivity',
    icon: AlertTriangle,
    color: 'from-red-500 to-rose-600',
    count: counts.floodRisk,
    route: '/water-systems/flood-risk',
    features: ['Risk Mapping', 'Early Warning', 'Vulnerability', 'Mitigation']
  },
  {
    id: 'restoration',
    title: 'All Restoration and Rejuvenation',
    description: 'Lake restoration, wetland restoration, spring rejuvenation, catchment treatment, and hydrological restoration planning',
    icon: Hammer,
    color: 'from-lime-500 to-green-600',
    count: counts.restoration,
    route: '/water-systems/restoration',
    features: ['Project Tracking', 'Outcomes', 'Community Involvement', 'Investment']
  },
];
}

export function WaterSystemsOverviewClient({
  metrics,
  counts,
  topLakeScorecards,
  districtIntelligences,
  topSpringVulnerabilities,
  topWetlandConditions,
  topRiverStresses,
}: WaterSystemsOverviewProps) {
  const router = useRouter();
  const submodules = useMemo(() => buildSubmodules(metrics, counts), [metrics, counts]);

  // Overview module filter
  const [moduleSearch, setModuleSearch] = useState('');
  const filteredSubmodules = useMemo(() =>
    submodules.filter(m =>
      m.title.toLowerCase().includes(moduleSearch.toLowerCase()) ||
      m.description.toLowerCase().includes(moduleSearch.toLowerCase()) ||
      m.features.some(f => f.toLowerCase().includes(moduleSearch.toLowerCase()))
    ),
    [moduleSearch, submodules]
  );

  return (
    <main className="min-h-screen bg-slate-950">
      <Heading
        icon={<Droplet className="w-6 h-6 text-emerald-400" />}
        title={<>
          <KewBrandIdentity />
          <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">Water Systems</span>
        </>}
        subtitle="Water Systems is a complete hydrological, ecological, aquatic, water-quality, watershed, cryosphere, flood-risk, and restoration intelligence system for all mapped water-related landscapes and processes across Kashmir."
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-emerald-600 to-emerald-500"
              icon={<Search className="w-5 h-5" />}
              onClick={() => router.push('/water-systems/lakes')}
            >
              Explore Water Bodies
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white"
              icon={<Database className="w-5 h-5" />}
              onClick={() => router.push('/water-systems/dashboards')}
            >
              View Dashboard
            </Button>
          </div>
        }
        images={[
          '/images/water-module/water1.png',
          '/images/water-module/rivers.png',
          '/images/water-module/Wetlands.png',
          '/images/water-module/watersheds.png',
          '/images/water-module/springs.jpg',
          '/images/water-module/water-lake.jpg',
          '/images/water-module/water-glacier.jpg',
          '/images/water-module/water-wetland.jpg',
          '/images/water-module/water-river.jpg',
        ]}
        overlayClassName="bg-gradient-to-b from-[#060E1A]/85 via-[#0a1628]/65 to-[#060E1A]/85"
      />

      <ModuleKpiStrip kpis={[
        { label: 'Lakes',         value: metrics.totalLakes,                              icon: 'Droplet'       },
        { label: 'Wetlands',      value: metrics.totalWetlands,                           icon: 'Waves'         },
        { label: 'Rivers',        value: metrics.totalRivers + metrics.totalStreams,       icon: 'Wind'          },
        { label: 'Springs',       value: metrics.totalSprings,                            icon: 'Mountain'      },
        { label: 'Watersheds',    value: metrics.totalWatersheds,                         icon: 'Map'           },
        { label: 'Glaciers',      value: metrics.totalGlaciers,                           icon: 'Layers'        },
        { label: 'Quality Sites', value: metrics.totalWaterQualitySites,                  icon: 'Thermometer'   },
        { label: 'Fisheries',     value: metrics.totalFisheries,                          icon: 'Fish'          },
      ]} />

      {/* ── Live Hydrological Telemetry & Basin Monitoring Banner ── */}
      <section className="container mx-auto px-6 mt-4">
        <Card className="glass-intense border-emerald-500/30 p-4 bg-slate-900">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                <Waves className="w-5 h-5 text-emerald-400 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Western Himalayan Hydrological &amp; Limnological Registry
                  </span>
                  <Badge variant="success" size="sm" className="text-[9px]">
                    Baseline Inventory Synchronized
                  </Badge>
                  <span className="text-[10px] text-emerald-400/90 font-mono">
                    NWIA (2010) · DEERS (2012) · CAG/UoK (2025)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Reconciles 521 deduplicated Kashmir Division lake identities (+32 Western Himalayan reference lakes) from the 1,230-record DEERS (2012) historical directory, 330 CAG (2025) comparison lakes, and 155 UoK (2025) glacial lake polygons.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs self-stretch md:self-auto justify-between md:justify-end">
              <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-[11px]">
                Monitored Catchments: <strong className="text-white font-mono">3 Major Basins</strong>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 flex items-center gap-1.5 text-[11px]">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Hydrological Screening: <strong>GloFAS v4 + NWP</strong></span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* ── Section 31: Authoritative Master Lake Registry Coverage (Kashmir Division 10 Districts) ── */}
      <section className="container mx-auto px-6 mt-6">
        <Card className="glass-intense border-cyan-500/25 p-5 bg-slate-900/90">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3 mb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                Authoritative Master Lake Registry · Kashmir Division (10 Districts, 1967–2026)
              </div>
              <h2 className="text-lg font-bold text-white mt-0.5">
                Deduplicated Lake Identities vs Historical Institutional Source Inventories
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" className="border-cyan-500/40 text-cyan-300 text-xs" onClick={() => router.push('/water-systems/lakes')}>
                Open Regional Trophic Atlas →
              </Button>
              <Button size="sm" variant="outline" className="border-emerald-500/40 text-emerald-300 text-xs" onClick={() => router.push('/sectoral-eia/reports/kew-sr-2026-101')}>
                Flagship Monograph KEW-SR-2026-101
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
            {[
              { label: 'Unique Kashmir Lakes', val: metrics.totalLakes, sub: '+32 Extended WH' },
              { label: 'Currently Observed', val: metrics.kashmirActiveObservedLakes, sub: 'Active / Seasonal' },
              { label: 'Disappeared / Conv.', val: metrics.kashmirHistoricallyDisappearedLakes, sub: 'CAG: 56 of 330' },
              { label: 'Named / Unnamed', val: `${metrics.kashmirNamedLakes} / ${metrics.kashmirUnnamedLakes}`, sub: 'Toponymy verified' },
              { label: 'Urban / Rural', val: `${metrics.kashmirUrbanLakes} / ${metrics.kashmirRuralLakes}`, sub: 'Valley & floodplain' },
              { label: 'Montane / Alpine', val: `${metrics.kashmirMontaneSubalpineLakes} / ${metrics.kashmirAlpineLakes}`, sub: `${metrics.kashmirGlacialLakes} glacial origin` },
              { label: 'Trophic Verified', val: metrics.kashmirTrophicVerifiedLakes, sub: `${metrics.kashmirRecentWqLakes} recent · ${metrics.kashmirHistoricalLimnologyLakes} hist.` },
              { label: 'Needs Assessment', val: metrics.kashmirInsufficientEvidenceLakes, sub: 'Insufficient Evidence' },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-white/10 bg-slate-950 p-3">
                <div className="text-[10px] font-mono uppercase text-slate-400">{item.label}</div>
                <div className="text-lg font-black text-white font-mono mt-0.5">{item.val}</div>
                <div className="text-[10px] text-cyan-300/85 mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Quality Overview */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs text-center mt-4">
            {[
              { label: 'Excellent', value: metrics.excellentQuality, color: 'from-emerald-500 to-green-600' },
              { label: 'Good', value: metrics.goodQuality, color: 'from-lime-500 to-green-600' },
              { label: 'Moderate', value: metrics.moderateQuality, color: 'from-amber-500 to-orange-600' },
              { label: 'Poor', value: metrics.poorQuality, color: 'from-orange-500 to-red-600' },
              { label: 'Critical', value: metrics.criticalQuality, color: 'from-red-500 to-rose-600' },
            ].map((item, idx) => (
              <Card key={idx} className={`bg-slate-900 ${item.color} border-0 p-6`}>
                <div className="text-center">
                  <Thermometer className="w-6 h-6 text-white/80 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white mb-1">{item.value}</div>
                  <div className="text-sm text-white/80 uppercase tracking-wider">{item.label} Quality</div>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Submodules Filter + Grid */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search water system modules..."
              value={moduleSearch}
              onChange={e => setModuleSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-900/60 border border-white/10 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/40 transition-all"
            />
          </div>
          {moduleSearch && (
            <p className="text-xs text-slate-500 mt-2">
              {filteredSubmodules.length} module{filteredSubmodules.length !== 1 ? 's' : ''} match &ldquo;{moduleSearch}&rdquo;
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {filteredSubmodules.map((module, idx) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + idx * 0.05 }}
              className="h-full min-w-0"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push(module.route)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push(module.route)}
                className="kew-card-shell kew-card-shell--interactive group h-full"
              >
                <div className="kew-card-top-row">
                  <div className="kew-card-icon-box bg-cyan-500/15 border-cyan-500/30 text-cyan-400">
                    <Droplet className="w-5 h-5" />
                  </div>
                  <Badge variant="info" size="sm" className="text-xs px-2 py-0.5 flex-shrink-0">
                    {module.count} entities
                  </Badge>
                </div>

                <h3 className="kew-card-title">{module.title}</h3>

                <p className="kew-card-desc">{module.description}</p>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  {module.features.map((feature, fIdx) => (
                    <Badge key={fIdx} variant="outline" size="sm" className="px-2 py-0.5 text-xs border-white/10 text-slate-300">
                      {feature}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full py-2 text-sm rounded-lg border-white/20 text-white group-hover:bg-white/10 transition-all"
                    icon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => router.push(module.route)}
                  >
                    Explore {module.title}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
          {filteredSubmodules.length === 0 && (
            <div className="col-span-3 text-center py-16">
              <Search className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-white font-semibold mb-1">No modules match &ldquo;{moduleSearch}&rdquo;</p>
              <button onClick={() => setModuleSearch('')} className="text-sm text-emerald-400 hover:text-emerald-300 underline">Clear search</button>
            </div>
          )}
        </div>
      </div>

            {/* ── Observe Here: Hydrological Intelligence & Field Observation ── */}
      <section className="container mx-auto px-6 py-6">
        <div className="rounded-2xl border border-emerald-500/20 bg-slate-900/60 backdrop-blur-md p-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6 border-b border-white/5 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest font-black text-emerald-400">Citizen Limnology &amp; Basin Telemetry</span>
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] text-emerald-400 uppercase font-semibold">Active Monitoring 2026</span>
              </div>
              <h3 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                Observe Here: Hydrological Field Telemetry &amp; Citizen Science
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Contribute water quality readings, log lake water clarity, verify river gauge levels, or report ecological hazards across Kashmir&apos;s 20 monitored basins.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={() => router.push('/submit-observation?category=water')}
                className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-950/50 text-xs py-2 px-3.5"
              >
                <Camera className="w-3.5 h-3.5 mr-1 text-slate-950" />
                Submit Water Observation
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/report-issue')}
                className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs py-2 px-3.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 mr-1 text-rose-400" />
                Report Threat / Hazard
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/trails-sightings/trail-field-records')}
                className="border-white/10 text-slate-300 hover:bg-white/5 text-xs py-2 px-3.5"
              >
                <FileText className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                Verified Field Records
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20 hover:border-cyan-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-cyan-400">
                <Droplet className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">1. Lakes &amp; Tarns Transparency</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Measure water column clarity with a standard 20cm Secchi disk. Pristine alpine tarns (Gangabal, Tarsar) exceed 5.0m; eutrophic urban basins drop below 1.2m.
              </p>
              <div className="text-[11px] text-cyan-300/80 font-mono">Standard: ISO 7027 Turbidity Assay</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-indigo-500/20 hover:border-indigo-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-indigo-400">
                <Wind className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">2. Stream Velocity &amp; Gauges</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Log staff gauge readings and float velocity along River Jhelum and mountain torrents. Directly grounds automated Doppler and radar river telemetry.
              </p>
              <div className="text-[11px] text-indigo-300/80 font-mono">Telemetry: Sangam, RMB &amp; Asham</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-emerald-400">
                <Mountain className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">3. Springshed Recharge Watch</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Track seasonal volumetric discharge rates and temperature stability at community drinking springs across Anantnag, Budgam, and Kupwara.
              </p>
              <div className="text-[11px] text-emerald-300/80 font-mono">Protocol: NITI Aayog Springshed Guide</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-sky-500/20 hover:border-sky-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-sky-400">
                <Waves className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">4. Ramsar Waterfowl Census</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Feed winter waterfowl counts across Hokersar, Shallabugh, and Wular into the Asian Waterbird Census (AWC) database for flyway monitoring.
              </p>
              <div className="text-[11px] text-sky-300/80 font-mono">Network: Wetlands International AWC</div>
            </div>
          </div>
        </div>
      </section>

{/* Key Features Section */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="glass-intense border-white/10 p-8">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">
              Comprehensive Water Intelligence Framework
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Database,
                  title: 'Complete Coverage',
                  description: 'All mapped water entities from major lakes to local springs, river corridors to cryosphere-linked systems',
                  color: 'text-blue-400'
                },
                {
                  icon: Activity,
                  title: 'Scientific Monitoring',
                  description: 'Water quality parameters, hydrological data, biodiversity tracking, and threat assessment',
                  color: 'text-emerald-400'
                },
                {
                  icon: Shield,
                  title: 'Risk Intelligence',
                  description: 'Flood mapping, hazard zones, early warning systems, and vulnerability assessment',
                  color: 'text-amber-400'
                },
                {
                  icon: Leaf,
                  title: 'Restoration Tracking',
                  description: 'Conservation projects, restoration outcomes, community involvement, and investment monitoring',
                  color: 'text-green-400'
                },
                {
                  icon: Map,
                  title: 'Spatial Analysis',
                  description: 'GIS integration, watershed boundaries, catchment analysis, and spatial relationships',
                  color: 'text-purple-400'
                },
                {
                  icon: TrendingUp,
                  title: 'Trend Analysis',
                  description: 'Long-term monitoring, quality trends, climate impact assessment, and predictive modeling',
                  color: 'text-cyan-400'
                },
                {
                  icon: Eye,
                  title: 'Public Access',
                  description: 'Transparent data access, community reporting, educational resources, and stakeholder engagement',
                  color: 'text-pink-400'
                },
                {
                  icon: Layers,
                  title: 'Scalable Architecture',
                  description: 'Designed for expansion, API-ready, data export capabilities, and integration support',
                  color: 'text-indigo-400'
                },
              ].map((feature, idx) => (
                <div key={idx} className="text-center p-4">
                  <feature.icon className={`w-10 h-10 ${feature.color} mx-auto mb-4`} />
                  <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* =========================================================
          HYDROLOGICAL INTELLIGENCE BANDS
          ========================================================= */}
      
      {/* Lake Health Scorecards */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Lake Health Scorecards</h2>
              <p className="text-slate-400">Composite health assessment integrating water quality, trophic state, biodiversity, and threats</p>
            </div>
            <Button
              variant="outline"
              className="border-white/20 text-white"
              onClick={() => router.push('/water-systems/lakes')}
            >
              View All Lakes
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {topLakeScorecards.map((scorecard) => (
            <LakeHealthScorecardComponent
              key={scorecard.lakeSlug}
              scorecard={scorecard}
              compact
            />
          ))}
        </div>
      </div>

      {/* District Water Intelligence */}
      <div className="container mx-auto px-6 py-12 bg-gradient-to-b from-slate-950 to-blue-950/20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">District Water Intelligence</h2>
              <p className="text-slate-400">Water body distribution, health scores, and restoration investments by district</p>
            </div>
            <Button
              variant="outline"
              className="border-white/20 text-white"
              onClick={() => router.push('/water-systems')}
            >
              View All Districts
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {districtIntelligences.map(({ district, intelligence }) => (
            <DistrictWaterCard
              key={district}
              intelligence={intelligence}
            />
          ))}
        </div>
      </div>

      {/* Spring Vulnerability & Wetland Condition Summary */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
              <Droplet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Spring & Wetland Assessment</h2>
              <p className="text-slate-400">Vulnerability and condition monitoring for critical water systems</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {/* Springs Summary */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Spring Vulnerability</h3>
            <div className="space-y-3">
              {topSpringVulnerabilities.map((vuln) => (
                <div
                  key={vuln.springSlug}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-white">{vuln.springName}</div>
                    <div className="text-xs text-slate-400">
                      Discharge: {vuln.dischargeTrend} • Climate: {vuln.climateSensitivity}
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-[4px] text-xs font-bold ${
                      vuln.classification === 'critical'
                        ? 'bg-red-500/20 text-red-400'
                        : vuln.classification === 'vulnerable'
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-green-500/20 text-green-400'
                    }`}
                  >
                    {vuln.classification.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Wetlands Summary */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Wetland Condition</h3>
            <div className="space-y-3">
              {topWetlandConditions.map((cond) => (
                <div
                  key={cond.wetlandSlug}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-white">{cond.wetlandName}</div>
                    <div className="text-xs text-slate-400">
                      Score: {cond.conditionScore} • Ramsar: {cond.ramsarCriteria ? 'Yes' : 'No'}
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-[4px] text-xs font-bold ${
                      cond.conditionClass === 'critical'
                        ? 'bg-red-500/20 text-red-400'
                        : cond.conditionClass === 'poor'
                        ? 'bg-orange-500/20 text-orange-400'
                        : cond.conditionClass === 'fair'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-green-500/20 text-green-400'
                    }`}
                  >
                    {cond.conditionClass.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* River Corridor Stress */}
      <div className="container mx-auto px-6 py-12 bg-gradient-to-b from-slate-950 to-purple-950/20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
              <Waves className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">River Corridor Stress</h2>
              <p className="text-slate-400">Riparian buffer, land use, flow regulation, and sediment load analysis</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topRiverStresses.map((stress) => (
            <div
              key={stress.riverSlug}
              className="bg-white/5 border border-white/10 rounded-xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-white">{stress.riverName}</h4>
                <span
                  className={`px-2 py-1 rounded text-xs font-bold ${
                    stress.classification === 'critical'
                      ? 'bg-red-500/20 text-red-400'
                      : stress.classification === 'high'
                      ? 'bg-orange-500/20 text-orange-400'
                      : 'bg-green-500/20 text-green-400'
                  }`}
                >
                  {stress.classification.toUpperCase()}
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Buffer Width:</span>
                  <span className="text-white">{stress.riparianBuffer.averageWidth}m</span>
                </div>
                <div className="flex justify-between">
                  <span>Urban Coverage:</span>
                  <span className="text-white">{stress.landUseStress.urbanCoverage}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Dams:</span>
                  <span className="text-white">{stress.flowRegulation.dams}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NWIA Classification Section */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
        >
          <Card className="glass-intense border-white/10 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Book className="w-6 h-6 text-blue-400" />
                  <h2 className="text-2xl font-bold text-white">NWIA Wetland Classification</h2>
                </div>
                <p className="text-slate-400">
                  National Wetland Inventory and Assessment - Jammu and Kashmir Atlas (2010)
                </p>
              </div>
              <Badge variant="info" size="lg">Kashmir Valley</Badge>
            </div>
            
            {/* NWIA Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-slate-900 border border-blue-500/30 text-center">
                <div className="text-3xl font-bold text-white">{KASHMIR_VALLEY_TOTALS.totalWetlandAreaHa.toLocaleString()}</div>
                <div className="text-xs text-slate-400 mt-1">Total Wetland (ha)</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-sky-500/30 text-center">
                <div className="text-3xl font-bold text-white">{KASHMIR_VALLEY_TOTALS.totalWetlandAreaKm2.toFixed(2)}</div>
                <div className="text-xs text-slate-400 mt-1">Total Wetland (km²)</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 text-center">
                <div className="text-3xl font-bold text-white">{(KASHMIR_VALLEY_TOTALS.lakesPondsAreaHa / 1000).toFixed(1)}k</div>
                <div className="text-xs text-slate-400 mt-1">Lakes/Ponds (ha)</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30 text-center">
                <div className="text-3xl font-bold text-white">{(KASHMIR_VALLEY_TOTALS.riverStreamAreaHa / 1000).toFixed(1)}k</div>
                <div className="text-xs text-slate-400 mt-1">Rivers/Streams (ha)</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-500/30 text-center">
                <div className="text-3xl font-bold text-white">{KASHMIR_VALLEY_TOTALS.totalHighAltitudeLakes.toLocaleString()}</div>
                <div className="text-xs text-slate-400 mt-1">High Altitude Lakes</div>
              </div>
            </div>

            <div className="text-center">
              <Button
                variant="outline"
                size="lg"
                className="border-white/20 text-white"
                icon={<ArrowRight className="w-5 h-5" />}
                onClick={() => router.push('/water-systems/nwia-classification')}
              >
                Explore Classification System
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Card className="bg-slate-900 border-0 p-8">
            <div className="flex items-center justify-between flex-wrap gap-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Access Detailed Water Intelligence
                </h3>
                <p className="text-white/80">
                  Explore comprehensive data, maps, and analysis for any water system across Kashmir
                </p>
              </div>
              <div className="flex gap-4">
                <Button
                  size="lg"
                  className="bg-white/20 text-white border-0"
                  icon={<Search className="w-5 h-5" />}
                  onClick={() => router.push('/water-systems/lakes')}
                >
                  Browse All Water Bodies
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white"
                  icon={<Map className="w-5 h-5" />}
                  onClick={() => router.push('/atlas')}
                >
                  View on Atlas
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      
    </main>
  );
}
