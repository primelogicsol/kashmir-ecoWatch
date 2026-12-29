'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  BarChart3, Map, TrendingUp, Droplet, Waves, Thermometer,
  Activity, ArrowRight, Eye, Database, AlertTriangle, LineChart
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Heading } from '@/components/common/Heading';
import { ModuleKpiStrip } from '@/components/common/ModuleKpiStrip';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';


const dashboardModules = [
  {
    title: 'Water Quality Reference Atlas',
    description: 'Published CPCB/JKPCC & institutional water quality parameters across 65 lake, river, and spring benchmark sites',
    icon: Droplet,
    color: 'from-cyan-500 to-blue-600',
    metrics: ['pH Levels', 'Dissolved Oxygen', 'Turbidity', 'Nutrients & BOD'],
    status: 'Baseline Registry' as const,
    statusVariant: 'info' as const,
    route: '/water-systems/water-quality',
  },
  {
    title: 'Hydrological Synthesis Observatory',
    description: 'Basin-scale discharge routing, snowmelt regimes, and hydrological synthesis across major watersheds',
    icon: Waves,
    color: 'from-blue-500 to-indigo-600',
    metrics: ['GloFAS v4 Routing', 'Catchment Runoff', 'Seasonal Regimes', 'Basin Inventory'],
    status: 'Model + Inventory' as const,
    statusVariant: 'info' as const,
    route: '/water-systems/dashboards/water-intelligence',
  },
  {
    title: 'Lake Health Scorecard (521 Lakes)',
    description: 'Reconciled 521-lake Kashmir Division inventory (DEERS 2012, CAG 2025, UoK 2025) with 22 trophic-verified baselines',
    icon: Thermometer,
    color: 'from-emerald-500 to-teal-600',
    metrics: ['521 Master Lakes', 'Trophic Status', 'Morphometry', 'Anthropogenic Stress'],
    status: 'Verified Registry' as const,
    statusVariant: 'success' as const,
    route: '/water-systems/lakes',
  },
  {
    title: 'Algal Bloom Intelligence',
    description: 'Copernicus Sentinel-2 MSI (10–20m) NDCI optical chlorophyll-a screening across 48 candidate basins + STP benchmarks',
    icon: Activity,
    color: 'from-amber-500 to-orange-600',
    metrics: ['Sentinel-2 NDCI', 'Chlorophyll Proxy', '48 Candidate Basins', '12 STP Audits'],
    status: 'Archival Sentinel-2' as const,
    statusVariant: 'warning' as const,
    route: '/hazard-intelligence/algal-bloom-intelligence',
  },
  {
    title: 'Flood Risk & Sub-Basin Forecasting',
    description: 'Server-cached Copernicus GloFAS v4 discharge routing fused with hourly sub-basin storm rainfall & NDMA CAP warnings',
    icon: AlertTriangle,
    color: 'from-red-500 to-rose-600',
    metrics: ['36 Flood Zones', '6h/24h/72h NWP Rain', 'NDMA CAP Alerts', 'Statutory Stages'],
    status: 'SSR + SWR Synced' as const,
    statusVariant: 'success' as const,
    route: '/hazard-intelligence/floods',
  },
  {
    title: 'Watershed & Micro-Catchment Atlas',
    description: '28 profiled macro-basins nested within 375 GIS-delineated micro-watersheds across Jhelum, Chenab, and Indus systems',
    icon: Map,
    color: 'from-green-500 to-emerald-600',
    metrics: ['28 Macro-Basins', '375 Micro-Units', 'Sediment Yield', 'Cryosphere Share'],
    status: 'GIS Inventory' as const,
    statusVariant: 'info' as const,
    route: '/water-systems/watersheds',
  },
];

const districtWaterStress = [
  { district: 'Srinagar', stress: 78, status: 'High' as const, masterLakes: 55, primaryBasin: 'Dal–Anchar–Jhelum Urban', waterQuality: 'Poor' as const },
  { district: 'Anantnag', stress: 62, status: 'Moderate' as const, masterLakes: 104, primaryBasin: 'Lidder–Bringi–Verinag Karst', waterQuality: 'Moderate' as const },
  { district: 'Baramulla', stress: 48, status: 'Low' as const, masterLakes: 105, primaryBasin: 'Lower Jhelum–Pohru–Ferozepora', waterQuality: 'Good' as const },
  { district: 'Pulwama', stress: 71, status: 'High' as const, masterLakes: 26, primaryBasin: 'Romshi–Rambiara–Pampore', waterQuality: 'Poor' as const },
  { district: 'Budgam', stress: 52, status: 'Moderate' as const, masterLakes: 45, primaryBasin: 'Doodhganga–Sukhnag Karewa', waterQuality: 'Moderate' as const },
  { district: 'Ganderbal', stress: 45, status: 'Low' as const, masterLakes: 49, primaryBasin: 'Sindh–Harmukh–Manasbal', waterQuality: 'Good' as const },
  { district: 'Kupwara', stress: 38, status: 'Low' as const, masterLakes: 66, primaryBasin: 'Pohru–Kishanganga–Lolab', waterQuality: 'Good' as const },
  { district: 'Bandipora', stress: 58, status: 'Moderate' as const, masterLakes: 29, primaryBasin: 'Wular–Madhumati–Gurez', waterQuality: 'Moderate' as const },
  { district: 'Kulgam', stress: 46, status: 'Low' as const, masterLakes: 25, primaryBasin: 'Vaishow–Aharbal Pir Panjal', waterQuality: 'Good' as const },
  { district: 'Shopian', stress: 42, status: 'Low' as const, masterLakes: 17, primaryBasin: 'Rambiara–Hirpora Alpine', waterQuality: 'Good' as const },
];

const subPageLinks = [
  { label: 'Lakes', href: '/water-systems/lakes', icon: Waves },
  { label: 'Rivers', href: '/water-systems/rivers', icon: Droplet },
  { label: 'Springs', href: '/water-systems/springs', icon: Thermometer },
  { label: 'Groundwater', href: '/water-systems/groundwater', icon: Map },
  { label: 'Water Quality', href: '/water-systems/water-quality', icon: Activity },
  { label: 'Flood Risk', href: '/water-systems/flood-risk', icon: AlertTriangle },
  { label: 'Wetlands', href: '/water-systems/wetlands', icon: Waves },
  { label: 'Restoration Sites', href: '/water-systems/restoration', icon: Database },
];

export function WaterSystemsDashboardsClient({ updatedWaterSystemsMetrics }: { updatedWaterSystemsMetrics: Record<string, any> }) {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950">
      <Heading
        label="Water Systems Analytics"
        title={<>
          <KewBrandIdentity />
          <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Water Dashboards</span>
        </>}
        subtitle="Real-time analytics, trends, and heatmaps for hydrological monitoring, water quality tracking, and aquatic ecosystem health across Kashmir."
        icon={<BarChart3 className="w-6 h-6 text-cyan-400" />}
        breadcrumbs={[{ label: 'Water Systems', href: '/water-systems' }, { label: 'Dashboards' }]}
        gridOverlay
        actions={
          <>
            <Button
              size="lg"
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 border-0 text-white"
              icon={<BarChart3 className="w-5 h-5" />}
              onClick={() => router.push('/dashboards/water-quality')}
            >
              Open Water Quality Dashboard
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 text-white"
              icon={<Database className="w-5 h-5" />}
              onClick={() => router.push('/water-systems/lakes')}
            >
              Lake Health Scorecard
            </Button>
          </>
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
        { label: 'Kashmir Master Lakes', value: updatedWaterSystemsMetrics.totalLakes, icon: 'Droplet', color: 'text-cyan-400' },
        { label: 'Mapped Wetlands',     value: updatedWaterSystemsMetrics.totalWetlands, icon: 'Waves', color: 'text-blue-400' },
        { label: 'Rivers & Streams',    value: updatedWaterSystemsMetrics.totalRivers + updatedWaterSystemsMetrics.totalStreams, icon: 'Activity', color: 'text-indigo-400' },
        { label: 'Mapped Springs',      value: updatedWaterSystemsMetrics.totalSprings, icon: 'Thermometer', color: 'text-emerald-400' },
        { label: 'Glaciers Mapped',     value: updatedWaterSystemsMetrics.totalGlaciers, icon: 'Database', color: 'text-sky-300' },
        { label: 'WQ Benchmark Sites',  value: updatedWaterSystemsMetrics.totalWaterQualitySites, icon: 'BarChart3', color: 'text-teal-400' },
        { label: 'Valley Districts',    value: 10, icon: 'MapPin', color: 'text-amber-400' },
        { label: 'KEW Physical Gauges', value: 0, icon: 'FileText', color: 'text-slate-300' },
      ]} />

      <div className="container mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Available Dashboards</h2>
              <p className="text-sm text-slate-400">Real-time analytics and monitoring dashboards for all water systems</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardModules.map((dash, idx) => (
              <motion.div
                key={dash.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <Card className="glass border-white/10 h-full hover:border-white/20 transition-all duration-300 group cursor-pointer"
                  onClick={() => dash.route && router.push(dash.route)}
                  padding="md"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-slate-900 ${dash.color}`}>
                      <dash.icon className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant={dash.statusVariant} size="sm">
                      {dash.status}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{dash.title}</h3>
                  <p className="text-sm text-slate-400 mb-4">{dash.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {dash.metrics.map((metric) => (
                      <span key={metric}
                        className="text-xs px-2 py-1 rounded-[4px] bg-white/5 text-slate-400 border border-white/10"
                      >
                        {metric}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center text-sm text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>View Dashboard</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="container mx-auto px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="glass border-white/10" padding="md">
            <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
                <Map className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">District Water Stress Index</h2>
                <p className="text-sm text-slate-400">Composite water stress scores across Kashmir districts</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 text-slate-400 font-medium">District</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Primary Drainage Basin</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Master Lakes</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Stress Index</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Status</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Water Quality</th>
                  </tr>
                </thead>
                <tbody>
                  {districtWaterStress.map((d) => (
                    <tr key={d.district} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 text-white font-medium">{d.district}</td>
                      <td className="py-3 text-slate-300 text-xs">{d.primaryBasin}</td>
                      <td className="py-3 text-right text-cyan-300 font-mono tabular-nums">{d.masterLakes}</td>
                      <td className="py-3 text-right tabular-nums">
                        <span className={`${d.stress > 60 ? 'text-red-400' : d.stress > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {d.stress}/100
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Badge variant={d.stress > 60 ? 'danger' : d.stress > 50 ? 'warning' : 'success'} size="sm">
                          {d.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Badge variant={d.waterQuality === 'Good' ? 'success' : d.waterQuality === 'Moderate' ? 'warning' : 'danger'} size="sm">
                          {d.waterQuality}
                        </Badge>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          </Card>
        </motion.div>
      </div>

      {/* ── Observe Here: Field Intelligence & Citizen Telemetry ── */}
      <section className="container mx-auto px-6 pb-12">
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-md p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 border-b border-white/5 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest font-black text-cyan-400">Citizen Intelligence Network</span>
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] text-emerald-400 uppercase font-semibold">Live 2026</span>
              </div>
              <h3 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
                <Eye className="w-5 h-5 text-cyan-400" />
                Observe Here: Hydrological Field Telemetry &amp; Citizen Science
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Contribute water quality readings, log lake water clarity, verify river gauge levels, or report ecological hazards across Kashmir&apos;s 20 monitored basins.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                onClick={() => router.push('/submit-observation?category=water')}
                className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-950/50 text-xs py-2 px-3.5"
              >
                <Eye className="w-3.5 h-3.5 mr-1 text-slate-950" />
                Submit Water Observation
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/report-issue')}
                className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs py-2 px-3.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 mr-1 text-rose-400" />
                Report Hazard
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/trails-sightings/trail-field-records')}
                className="border-white/10 text-slate-300 hover:bg-white/5 text-xs py-2 px-3.5"
              >
                <Database className="w-3.5 h-3.5 mr-1 text-cyan-400" />
                Field Records
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20 hover:border-cyan-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-cyan-400">
                <Droplet className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">Lake Secchi Transparency</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Measure water column clarity with a standard 20cm Secchi disk. Pristine alpine tarns (Gangabal, Tarsar) exceed 5.0m; eutrophic urban basins drop below 1.2m.
              </p>
              <div className="text-[11px] text-cyan-300/80 font-mono">Benchmark: ISO 7027 Turbidity Standard</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-blue-500/20 hover:border-blue-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-blue-400">
                <Waves className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">River Gauge Readings</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Photograph and log live staff gauge readings at Sangam, Ram Munshi Bagh, and Asham to ground-truth automated ultrasonic radar sensor telemetry.
              </p>
              <div className="text-[11px] text-blue-300/80 font-mono">Reference: I&amp;FC Jhelum Alert System</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-amber-400">
                <Activity className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">Algal Bloom Surveillance</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Flag blue-green cyanobacterial scum (*Microcystis*) on Dal and Wular lakes before blooms release microcystin toxins into potable treatment intakes.
              </p>
              <div className="text-[11px] text-amber-300/80 font-mono">Sentinel: Sentinel-2 NDCI Satellite Corroboration</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2 text-emerald-400">
                <Thermometer className="w-4 h-4" />
                <h4 className="font-semibold text-white text-sm">Spring Aquifer Sounding</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                Track seasonal volumetric discharge rates and temperature stability at community drinking springs across Anantnag, Budgam, and Kupwara.
              </p>
              <div className="text-[11px] text-emerald-300/80 font-mono">Method: NITI Aayog Springshed Protocol</div>
            </div>
          </div>
        </div>
      </section>

      {/* Export / Share */}
      <section className="container mx-auto px-6 pb-16">
        <Card className="glass-intense border-white/10 bg-slate-900" padding="lg">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Export & Share Analytics</h3>
              <p className="text-sm text-slate-400">Download water data reports and share insights</p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/5" onClick={() => alert('Export feature coming soon')}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Export PDF Report
              </Button>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/5" onClick={() => alert('Export feature coming soon')}>
                <TrendingUp className="w-4 h-4 mr-2" />
                Download CSV
              </Button>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/5" onClick={() => alert('Share feature coming soon')}>
                <ArrowRight className="w-4 h-4 mr-2" />
                Share Dashboard
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Sub-page links */}
      <section className="container mx-auto px-6 pb-16">
        <div className="flex flex-col md:flex-row items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
            <Database className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Explore Water Systems</h2>
            <p className="text-sm text-slate-400">Navigate to specialized water pages</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {subPageLinks.map((link, idx) => (
            <motion.button
              key={link.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => router.push(link.href)}
              className="bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 hover:border-cyan-500/30 transition-all text-left group"
            >
              <link.icon className="w-5 h-5 text-cyan-400 mb-3 group-hover:scale-110 transition-transform" />
              <div className="text-sm font-semibold text-white">{link.label}</div>
              <div className="flex items-center gap-1 mt-2 text-xs text-slate-500 group-hover:text-cyan-400 transition-colors">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

    </main>
  );
}
