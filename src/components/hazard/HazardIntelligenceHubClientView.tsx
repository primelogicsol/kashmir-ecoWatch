'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { EnvironmentalObserveSpotlight } from '@/components/common/EnvironmentalObserveSpotlight';
import { GlobalFilterBar, FilterSelect } from '@/components/common/GlobalFilterBar';
import {
  AlertTriangle, Waves, CloudRain, Mountain, Snowflake,
  Activity, Droplets, Flame, BarChart3, ChevronRight,
  Map, Eye, Shield, Wind
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import type { HazardHubSummaryPayload } from '@/lib/engines/hazard-hub-summary-engine';

export function HazardIntelligenceHubClientView({
  summary,
}: {
  summary: HazardHubSummaryPayload;
}) {
  const router = useRouter();
  const [hazardFilter, setHazardFilter] = useState('all');

  const { kpis, submoduleBadges, recentEvents, districtExposure, syncedShortUtc } = summary;

  const submodules = [
    {
      id: 'floods',
      name: 'Floods',
      href: '/hazard-intelligence/floods',
      icon: Waves,
      status: submoduleBadges.floods.status,
      statusColor: submoduleBadges.floods.statusColor,
      desc: `36 riverine, urban & floodplain zones — Copernicus GloFAS v4 + sub-basin rainfall + NDMA CAP`,
    },
    {
      id: 'flash-floods',
      name: 'Flash Floods',
      href: '/hazard-intelligence/flash-floods',
      icon: CloudRain,
      status: submoduleBadges.flashFloods.status,
      statusColor: submoduleBadges.flashFloods.statusColor,
      desc: `32 steep mountain catchments — rolling 6h/24h/72h storm runoff & peak hourly intensity`,
    },
    {
      id: 'landslides',
      name: 'Landslides',
      href: '/hazard-intelligence/landslides',
      icon: Mountain,
      status: submoduleBadges.landslides.status,
      statusColor: submoduleBadges.landslides.statusColor,
      desc: `70 monitored cut-slope zones & 6 strategic highway corridors (NH-44, NH-1, Mughal Rd, Sinthan)`,
    },
    {
      id: 'avalanches',
      name: 'Avalanches',
      href: '/hazard-intelligence/avalanches',
      icon: Snowflake,
      status: submoduleBadges.avalanches.status,
      statusColor: submoduleBadges.avalanches.statusColor,
      desc: `30 alpine passes & corridors — DRDO-DGRE / NDMA CAP warnings + elevation-downscaled snowpack NWP`,
    },
    {
      id: 'algal-blooms',
      name: 'Algal Bloom Intelligence',
      href: '/hazard-intelligence/algal-bloom-intelligence',
      icon: Droplets,
      status: 'Sentinel-2 MSI Synced',
      statusColor: 'info',
      desc: 'Multi-lake NDCI chlorophyll-a, optical water classification & eutrophication risk monitoring',
    },
    {
      id: 'earthquakes',
      name: 'Earthquakes',
      href: '/hazard-intelligence/earthquakes',
      icon: Activity,
      status: submoduleBadges.earthquakes.status,
      statusColor: submoduleBadges.earthquakes.statusColor,
      desc: 'Triple-agency seismic catalog (NCS India + EMSC + USGS) & 100 km district fault proximity',
    },
    {
      id: 'glofs',
      name: 'GLOFs',
      href: '/hazard-intelligence/glofs',
      icon: Droplets,
      status: submoduleBadges.glofs.status,
      statusColor: submoduleBadges.glofs.statusColor,
      desc: '27 high-altitude glacial moraine & ice-dam basins (3,200 m–5,100 m ASL) + NDMA CAP watch',
    },
    {
      id: 'forest-fires',
      name: 'Forest Fires',
      href: '/hazard-intelligence/forest-fires',
      icon: Flame,
      status: submoduleBadges.forestFires.status,
      statusColor: submoduleBadges.forestFires.statusColor,
      desc: '32 forest divisions — live FWI weather, winter snow-suppression guard & 2016–2025 burn archive',
    },
    {
      id: 'dashboards',
      name: 'Dashboards',
      href: '/hazard-intelligence/dashboards',
      icon: BarChart3,
      status: '10 Live Suites',
      statusColor: 'default',
      desc: 'Multi-hazard 8-tab synoptic, ensemble rainfall, seismic & district analytics suites',
    },
    {
      id: 'command-center',
      name: 'Multi-Hazard & Lifeline Command Center',
      href: '/hazard-intelligence/multi-hazard-resilience-command-center',
      icon: Shield,
      status: '20 Pillars · 80 Classes',
      statusColor: 'danger',
      desc: 'Tectonic strain, cryospheric cascades, 6 compound scenarios & 12 critical lifelines',
    },
  ];

  const visibleSubmodules =
    hazardFilter === 'all'
      ? submodules
      : submodules.filter((m) => m.id === hazardFilter || (hazardFilter === 'fires' && m.id === 'forest-fires'));

  return (
    <main className="min-h-screen bg-slate-950">
      <Heading
        label="Hazard Intelligence · Early Warning Network"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Hazard Intelligence' },
        ]}
        title={<>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-red-400 to-amber-300 bg-clip-text text-transparent">Hazard Intelligence</span>
          </>}
        subtitle="Unified multi-hazard surveillance coupling live NDMA SACHET CAP 1.2 warnings, DRDO-DGRE avalanche advisories, J&K Traffic Police highway circulars, NCS/EMSC/USGS seismicity, and elevation-adjusted NWP telemetry across the Western Himalayas."
        icon={<AlertTriangle className="w-6 h-6 text-red-400" />}
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <Button
              className="bg-gradient-to-r from-red-600 to-amber-600 font-bold text-white"
              icon={<Map className="w-5 h-5" />}
              onClick={() => router.push('/hazard-intelligence/dashboards')}
            >
              Explore Multi-Hazard Dashboards
            </Button>
            <Button
              variant="outline"
              className="border-white/20 text-white font-bold"
              icon={<AlertTriangle className="w-5 h-5" />}
              onClick={() => router.push('/hazard-intelligence/avalanches')}
            >
              Active CAP Alert Registry
            </Button>
          </div>
        }
        images={[
          '/images/hazard-intelligence/hazard-command-center.jpg',
          '/images/hazard-intelligence/hazard-floods-riverine.jpg',
          '/images/hazard-intelligence/hazard-landslides-monitoring.jpg',
          '/images/hazard-intelligence/hazard-avalanches-snow.jpg',
          '/images/hazard-intelligence/hazard-earthquakes-seismic.jpg',
          '/images/hazard-intelligence/hazard-glofs-glacial-lakes.jpg',
          '/images/hazard-intelligence/hazard-forest-fires-wildfire.jpg',
          '/images/hazard-intelligence/hazard-algal-bloom-lake.jpg',
        ]}
        overlayClassName="bg-gradient-to-b from-[#060E1A]/85 via-[#0a1628]/65 to-[#060E1A]/85"
      />

      <ModuleKpiStrip kpis={[
        { label: 'Official Alerts',     value: kpis.activeOfficialAlerts, icon: 'AlertTriangle', color: kpis.activeOfficialAlerts > 0 ? 'text-red-400' : 'text-emerald-400' },
        { label: 'Flood Zones',         value: kpis.floodZonesTotal,      icon: 'Waves',         color: 'text-blue-400'    },
        { label: 'Landslide Zones',     value: kpis.landslideSitesTotal,  icon: 'Mountain',      color: 'text-amber-400'   },
        { label: 'Avalanche Passes',    value: kpis.avalancheCorridorsTotal, icon: 'Snowflake',  color: 'text-sky-300'     },
        { label: 'Tremors (30d)',       value: kpis.seismicEvents30d,     icon: 'Activity',      color: 'text-orange-400'  },
        { label: 'GLOF Basins',         value: kpis.glofBasinsTotal,      icon: 'Droplets',      color: 'text-teal-400'    },
        { label: 'Active Fires',        value: kpis.activeFiresCount,     icon: 'Flame',         color: kpis.activeFiresCount > 0 ? 'text-red-400' : 'text-emerald-400' },
        { label: 'Synced (UTC)',        value: syncedShortUtc,            icon: 'Clock',         color: 'text-cyan-400'    },
      ]} />

      <div className="container mx-auto px-6 mt-4 relative z-40 overflow-visible">
        <GlobalFilterBar
          extraFilters={
            <FilterSelect
              value={hazardFilter}
              onChange={setHazardFilter}
              placeholder="All Hazard Types"
              options={[
                { value: 'floods',        label: 'Floods (36 Zones)'         },
                { value: 'flash-floods',  label: 'Flash Floods (32 Catchments)' },
                { value: 'landslides',    label: 'Landslides (70 Zones)'     },
                { value: 'avalanches',    label: 'Avalanches (30 Corridors)' },
                { value: 'earthquakes',   label: 'Earthquakes (30d Catalog)' },
                { value: 'glofs',         label: 'GLOFs (27 Glacial Basins)' },
                { value: 'forest-fires',  label: 'Forest Fires (32 Divisions)' },
              ]}
            />
          }
          extraActiveCount={hazardFilter !== 'all' ? 1 : 0}
          onExtraFiltersClear={() => setHazardFilter('all')}
        />
      </div>

      <div className="container mx-auto px-6 mt-6">
        <EnvironmentalObserveSpotlight
          typologyTitle="Western Himalayan Hazard Typologies & Crisis Regimes"
          typologySubtitle="Select a geological, meteorological, or cryospheric hazard category to inspect live sub-module telemetry across Kashmir and Ladakh."
          typologyIcon={AlertTriangle}
          typologies={[
            { id: 'all', label: 'All Hazard Domains', count: submodules.length, icon: AlertTriangle, color: 'rose' },
            { id: 'floods', label: 'Riverine & Flash Floods', count: kpis.floodZonesTotal + kpis.flashFloodCatchmentsTotal, icon: Waves, color: 'blue' },
            { id: 'landslides', label: 'Slope Instability & Corridors', count: kpis.landslideSitesTotal, icon: Mountain, color: 'amber' },
            { id: 'avalanches', label: 'Alpine Snowpack & Avalanches', count: kpis.avalancheCorridorsTotal, icon: Snowflake, color: 'sky' },
            { id: 'earthquakes', label: '30d Regional Tremors', count: kpis.seismicEvents30d, icon: Activity, color: 'rose' },
            { id: 'glofs', label: 'Glacial Outburst Basins', count: kpis.glofBasinsTotal, icon: Droplets, color: 'teal' },
            { id: 'fires', label: 'Active Forest Fires', count: kpis.activeFiresCount, icon: Flame, color: 'orange' },
          ]}
          activeTypology={hazardFilter}
          onSelectTypology={(id) => setHazardFilter(id)}
          showingCount={visibleSubmodules.length}
          totalCount={submodules.length}
          entityLabel="hazard submodules"
          spotlightTitle="Multi-Hazard Early Warning & Cryospheric Risk Synthesis"
          spotlightSubtitle="Integrating NDMA SACHET CAP 1.2 bulletins, NCS/EMSC/USGS seismic catalogs, Copernicus GloFAS flood routing, and Open-Meteo NWP across 44 Himalayan districts."
          tabs={[
            {
              id: 'landslide-corridors',
              label: 'NH-44 & Mountain Highway Slope Instability',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/20">
                    <span className="text-xs font-bold text-amber-400 block mb-1">Critical Highway Chokepoint</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Ramban-Banihal NH-44 Sector</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Sheared Murree formation siltstones and Panjal volcanics subjected to cut-slope saturation trigger recurring rockfalls and mudslides at Kishtwari Pather, Panthyal, and Mehar.
                    </p>
                    <div className="text-[11px] text-amber-300 font-mono">Hazard Index: High Runoff during rainfall &gt; 25 mm/24h</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20">
                    <span className="text-xs font-bold text-cyan-400 block mb-1">Trans-Himalayan Arterial</span>
                    <h5 className="text-sm font-semibold text-white mb-2">Zoji La (NH-1) Pass Axis</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Elevated at 3,528 m connecting Kashmir to Ladakh. Prone to heavy winter storm-slab avalanches across Sonamarg–Gumri–Minamarg and freeze-thaw rock detachment at Captain Morh.
                    </p>
                    <div className="text-[11px] text-cyan-300 font-mono">Mitigation: Sonamarg &amp; Zoji La all-weather tunnel works</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-teal-500/20">
                    <span className="text-xs font-bold text-teal-400 block mb-1">High-Altitude Cryosphere</span>
                    <h5 className="text-sm font-semibold text-white mb-2">27 Proglacial Moraine &amp; Ice Dams</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      27 proglacial lakes across Kashmir, Ladakh, and Karakoram monitored via elevation-adjusted NWP thermal regimes (sub-zero winter surface freeze vs. summer ablation) and NDMA CAP alerts.
                    </p>
                    <div className="text-[11px] text-teal-300 font-mono">Inventory: NRSC/CWC Glacial Lake Atlas + NWP</div>
                  </div>
                </div>
              ),
            },
            {
              id: 'seismic-faults',
              label: 'Seismic Hazards & Basin Flood Routing',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-rose-500/20">
                    <h5 className="text-sm font-semibold text-white mb-2">Main Boundary Thrust (MBT) &amp; Kashmir Seismic Gap</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Tectonic convergence between the Indian and Eurasian plates drives continuous strain accumulation across Zone V districts, tracked via triple-agency NCS India, EMSC, and USGS catalogs.
                    </p>
                    <div className="text-[11px] text-rose-300 font-mono">Seismic Zone: Zone V (Highest Seismic Vulnerability)</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-blue-500/20">
                    <h5 className="text-sm font-semibold text-white mb-2">Jhelum &amp; Tributary Hydrological Screening</h5>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Combines Copernicus GloFAS v4 (~5 km) main-stem discharge routing with hourly sub-basin storm rainfall triggers and official CWC / J&amp;K I&amp;FC / NDMA CAP flood breach advisories.
                    </p>
                    <div className="text-[11px] text-blue-300 font-mono">Statutory Benchmarks: Sangam 21 ft · Khudwani 7.75 m</div>
                  </div>
                </div>
              ),
            },
          ]}
          observeCategory="hazard"
          observeTitle="Citizen Disaster &amp; Hazard Early Warning Sentinel Network"
          observeSubtitle="Dispatch immediate crowd-sourced field alerts for flash floods, slope tension cracks, road blockages, or avalanche chutes."
          observeBadge="SDMA Disaster Protocol Active"
          protocols={[
            {
              number: '1',
              title: 'Slope Tension Crack & Subsidence Spotting',
              desc: 'Photograph newly emerging ground fractures or tilted utility poles on mountain slopes indicating imminent landsliding.',
              benchmark: 'Geological Survey of India Landslide Warning Protocol',
              icon: Mountain,
              color: 'amber',
            },
            {
              number: '2',
              title: 'Rapid River Gauge Water Level Spotting',
              desc: 'Log and photograph river level markings on bridges or gauge poles during intense rainfall and cloudburst events.',
              benchmark: 'Central Water Commission (CWC) Flood Alert Standard',
              icon: Waves,
              color: 'cyan',
            },
            {
              number: '3',
              title: 'Avalanche Crown Fracture Observation',
              desc: 'Document visible fracture lines, shooting cracks in snowpack, or recent avalanche debris across backcountry and pass routes.',
              benchmark: 'Defence Geoinformatics Research Establishment (DGRE)',
              icon: Snowflake,
              color: 'sky',
            },
            {
              number: '4',
              title: 'Forest Smoke Plume & Thermal Hotspot Dispatch',
              desc: 'Report smoke plumes in dry pine forest ridges with GPS coordinates to mobilize territorial forest fire crews.',
              benchmark: 'Forest Survey of India Fire Alert Protocol',
              icon: Flame,
              color: 'rose',
            },
          ]}
        />
      </div>

      <section className="pt-14 pb-4">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400 font-mono block mb-1">
                Hazard Intelligence · Atmospheric Systems
              </span>
              <h2 className="text-2xl font-bold text-white mb-1">Synoptic Atmospheric Drivers</h2>
              <p className="text-slate-400 text-sm">
                Server-cached upper-tropospheric, monsoonal, and jet-stream NWP diagnostics governing multi-hazard initiation across all 6 sub-regions
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="border-sky-500/30 text-sky-300 hover:text-white text-xs font-semibold self-start sm:self-end"
              onClick={() => router.push('/hazard-intelligence/atmospheric-systems')}
            >
              Atmospheric Systems Hub <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/hazard-intelligence/atmospheric-systems/western-disturbances')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push('/hazard-intelligence/atmospheric-systems/western-disturbances')}
              className="kew-card-shell kew-card-shell--interactive group h-full border-sky-500/25 hover:border-sky-400/50"
            >
              <div className="kew-card-top-row">
                <div className="kew-card-icon-box bg-sky-500/15 border-sky-500/30 text-sky-400">
                  <Wind className="w-5 h-5" />
                </div>
                <Badge variant="info" size="sm" className="text-[10px]">SSR + 8-Tab</Badge>
              </div>
              <h3 className="kew-card-title">Western Disturbances</h3>
              <p className="kew-card-desc">
                31 corridors + 30-node 300/500 hPa vorticity tracking, approaching troughs, snowfall/rainfall forecasts, and compound triggers.
              </p>
              <div className="kew-card-cta">
                <span>Open System</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/hazard-intelligence/atmospheric-systems/monsoon-dynamics')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push('/hazard-intelligence/atmospheric-systems/monsoon-dynamics')}
              className="kew-card-shell kew-card-shell--interactive group h-full border-teal-500/25 hover:border-teal-400/50"
            >
              <div className="kew-card-top-row">
                <div className="kew-card-icon-box bg-teal-500/15 border-teal-500/30 text-teal-400">
                  <CloudRain className="w-5 h-5" />
                </div>
                <Badge variant="success" size="sm" className="text-[10px]">Terrain-Masked RH</Badge>
              </div>
              <h3 className="kew-card-title">Monsoon Dynamics</h3>
              <p className="kew-card-desc">
                24 corridors — terrain-masked 850/700/500 hPa moisture transport, TCWV, ERA5 7-day anomalies, and 168h CAPE/rain forecasts.
              </p>
              <div className="kew-card-cta">
                <span>Open System</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/hazard-intelligence/atmospheric-systems/jet-stream-circulation')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push('/hazard-intelligence/atmospheric-systems/jet-stream-circulation')}
              className="kew-card-shell kew-card-shell--interactive group h-full border-indigo-500/25 hover:border-indigo-400/50"
            >
              <div className="kew-card-top-row">
                <div className="kew-card-icon-box bg-indigo-500/15 border-indigo-500/30 text-indigo-400">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <Badge variant="warning" size="sm" className="text-[10px]">250/500 hPa SWJ</Badge>
              </div>
              <h3 className="kew-card-title">Jet Stream &amp; Circulation</h3>
              <p className="kew-card-desc">
                45-node 2D Subtropical Westerly Jet axis detector, ERA5-calibrated Z500 cyclonic troughs, blocking ridges, and shear across 24 sectors.
              </p>
              <div className="kew-card-cta">
                <span>Open System</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-8 pb-4">
        <div className="container mx-auto px-6">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 font-mono block mb-1">
                Hazard Intelligence · Extreme Weather Systems (12-Module Suite)
              </span>
              <h2 className="text-2xl font-bold text-white mb-1">Extreme Weather Intelligence</h2>
              <p className="text-slate-400 text-sm">
                High-intensity precipitation, ensemble exceedance probabilities, and severe mountain weather monitoring
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="border-cyan-500/30 text-cyan-300 hover:text-white text-xs font-semibold self-start sm:self-end"
              onClick={() => router.push('/hazard-intelligence/extreme-weather')}
            >
              All 12 Extreme Weather Modules <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/hazard-intelligence/extreme-weather/extreme-rainfall-cloudbursts')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push('/hazard-intelligence/extreme-weather/extreme-rainfall-cloudbursts')}
              className="kew-card-shell kew-card-shell--interactive group h-full border-cyan-500/30 hover:border-cyan-400/60"
            >
              <div className="kew-card-top-row">
                <div className="kew-card-icon-box bg-cyan-500/15 border-cyan-500/30 text-cyan-400">
                  <CloudRain className="w-5 h-5" />
                </div>
                <Badge variant="success" size="sm" className="text-[10px]">Operational + 31-Ens</Badge>
              </div>
              <h3 className="kew-card-title">Extreme Rainfall &amp; Cloudbursts</h3>
              <p className="kew-card-desc">
                1h/3h/24h mountain rainfall intensity, 31-member GFS ensemble probabilities, ERA5 7d anomalies &amp; 8-tab dashboard.
              </p>
              <div className="kew-card-cta">
                <span>Open Module</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/hazard-intelligence/extreme-weather')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push('/hazard-intelligence/extreme-weather')}
              className="kew-card-shell kew-card-shell--interactive group h-full"
            >
              <div className="kew-card-top-row">
                <div className="kew-card-icon-box bg-slate-800 border-white/15 text-cyan-300">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <Badge variant="outline" size="sm" className="text-[10px]">Phased Rollout</Badge>
              </div>
              <h3 className="kew-card-title">Extreme Weather Hub (Modules 02–12)</h3>
              <p className="kew-card-desc">
                Blizzards, Thunderstorms, Heatwaves, Cold Waves, Hailstorms, Gales, Fog, Drought, Dust, Freezing Rain &amp; Rain-on-Snow.
              </p>
              <div className="kew-card-cta">
                <span>Explore Suite</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Hazard Domains</h2>
            <p className="text-slate-400">Synchronized live counts across all Western Himalayan hazard intelligence submodules</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {visibleSubmodules.map((mod, i) => (
              <motion.div key={mod.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.03 }} className="h-full min-w-0">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(mod.href)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && router.push(mod.href)}
                  className="kew-card-shell kew-card-shell--interactive group h-full"
                >
                  <div className="kew-card-top-row">
                    <div className="kew-card-icon-box bg-slate-800/90 border-white/15 text-amber-400">
                      <mod.icon className="w-5 h-5" />
                    </div>
                    <Badge variant={mod.statusColor as any} size="sm" className="text-xs">{mod.status}</Badge>
                  </div>
                  <h3 className="kew-card-title">{mod.name}</h3>
                  <p className="kew-card-desc">{mod.desc}</p>
                  <div className="kew-card-cta">
                    <span>Open Domain</span>
                    <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-400" />
                Live District Multi-Hazard Exposure
              </h2>
              <Card className="glass-intense border-white/10 p-5">
                <div className="space-y-3">
                  {districtExposure.map((d) => (
                    <div key={d.district} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 last:pb-0 gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            d.risk === 'Critical' ? 'bg-red-400' : d.risk === 'High' ? 'bg-orange-400' : d.risk === 'Moderate' ? 'bg-amber-400' : 'bg-emerald-400'
                          }`} />
                          <span className="text-sm text-white font-medium">{d.district}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate pl-4">{d.summary}</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-slate-400">{d.hazards} active signals</span>
                        <Badge variant={d.risk === 'Critical' ? 'critical' : d.risk === 'High' ? 'danger' : d.risk === 'Moderate' ? 'warning' : 'success'} size="sm">{d.risk}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-400" />
                Verified Active Bulletins &amp; Seismic Events
              </h2>
              <Card className="glass-intense border-white/10 p-5">
                <div className="space-y-3">
                  {recentEvents.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No active high-severity official bulletins at this hour.
                    </div>
                  ) : (
                    recentEvents.map((r) => (
                      <Link
                        key={r.id}
                        href={r.href}
                        className="block py-2 border-b border-white/5 last:border-0 last:pb-0 hover:bg-white/[0.03] rounded px-1.5 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1 gap-2">
                          <span className="text-sm text-white font-medium truncate">{r.type}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            {r.verified && <Badge variant="success" size="sm" className="text-[10px]">Verified</Badge>}
                            <Badge variant={r.severity === 'Critical' ? 'critical' : r.severity === 'High' ? 'danger' : 'warning'} size="sm" className="text-[10px]">{r.severity}</Badge>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <Map className="w-3 h-3 text-slate-500" />
                          <span>{r.location}</span>
                          <span className="text-slate-600">•</span>
                          <span className="text-cyan-300/90 font-mono text-[11px]">{r.authority}</span>
                          <span className="text-slate-600">•</span>
                          <span>{r.timeLabel}</span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-6">
          <Card className="glass-intense border-amber-500/20 p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-400 mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Escalation to Risk &amp; Monitoring</h3>
                <p className="text-sm text-slate-400">
                  When verified CAP alerts or official agency bulletins cross critical thresholds — river flood breaches, highway closures,
                  DGRE high-danger avalanche warnings, or M4.5+ regional earthquakes — they are automatically reflected across all coupled KEW modules.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}
