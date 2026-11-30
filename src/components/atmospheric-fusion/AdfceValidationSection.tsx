'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Shield,
  Layers,
  Database,
  Cloud,
  TrendingDown,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  Activity,
  Award,
} from 'lucide-react';
import { REGIONAL_VALIDATION_METRICS } from '@/lib/atmospheric-fusion';

export function AdfceValidationSection() {
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'sources' | 'satellites' | 'metrics'>('hierarchy');

  return (
    <section className="py-8 bg-slate-950/70 border-t border-b border-white/5">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mb-6">
          <Badge variant="outline" className="text-emerald-400 border-emerald-500/30 bg-emerald-500/10 mb-2">
            Scientific Governance &amp; Methodology
          </Badge>
          <h2 className="text-2xl font-black text-white">
            KEW Atmospheric Data Fusion &amp; Confidence Engine (ADFCE)
          </h2>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            Continuous atmospheric intelligence across 44 Western Himalayan geographic registry units.
            Community optical sensors serve as ground verification nodes, while gridded atmospheric simulations
            (ECMWF CAMS 0.25° ~25 km via Open-Meteo) maintain uninterrupted surveillance without synthetic fallback readings.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-white/10 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('hierarchy')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'hierarchy'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            1. Confidence Hierarchy (Level A–U)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sources')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'sources'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            2. Multi-Source Atmospheric Inventory
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('satellites')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'satellites'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            3. Satellite Limitations &amp; Terrain Physics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('metrics')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'metrics'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            4. Macro-Region Validation Targets
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'hierarchy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="p-4 bg-slate-900/60 border-emerald-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Level A</span>
                <Badge variant="success" size="sm">Very High</Badge>
              </div>
              <h4 className="text-sm font-semibold text-white mb-1.5">Reference-Grade Ground Monitoring</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct in-situ regulatory CAAQMS / EPA continuous beta-attenuation or gravimetric monitors meeting statutory NAAQS protocols.
              </p>
            </Card>

            <Card className="p-4 bg-slate-900/60 border-cyan-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Level B</span>
                <Badge variant="info" size="sm">High</Badge>
              </div>
              <h4 className="text-sm font-semibold text-white mb-1.5">Calibrated Community Sensors</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Dual laser optical nephelometers (AirGradient / BreatheOSS) with real-time empirical calibration against CAMS model gas chemistry.
              </p>
            </Card>

            <Card className="p-4 bg-slate-900/60 border-sky-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Level C</span>
                <Badge variant="info" size="sm">Moderate to High</Badge>
              </div>
              <h4 className="text-sm font-semibold text-white mb-1.5">Terrain-Scaled Model Reanalysis</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                ECMWF CAMS 0.25° gridded model scaled with boundary-layer height and terrain inversion diagnostics.
              </p>
            </Card>

            <Card className="p-4 bg-slate-900/60 border-amber-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Level D</span>
                <Badge variant="warning" size="sm">Moderate</Badge>
              </div>
              <h4 className="text-sm font-semibold text-white mb-1.5">Regional Gridded Model</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                ECMWF CAMS 0.25° (~25 km) global atmospheric composition model in regions with no local ground sensors.
              </p>
            </Card>

            <Card className="p-4 bg-slate-900/60 border-orange-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">Level E</span>
                <Badge variant="warning" size="sm">Low</Badge>
              </div>
              <h4 className="text-sm font-semibold text-white mb-1.5">Provisional Model State</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Activated during coarse-resolution single model runs or elevated meteorological uncertainty.
              </p>
            </Card>

            <Card className="p-4 bg-slate-900/60 border-rose-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">Level U</span>
                <Badge variant="critical" size="sm">Unavailable</Badge>
              </div>
              <h4 className="text-sm font-semibold text-white mb-1.5">Data Unavailable</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Insufficient, stale, or contradictory evidence. Under no circumstances does the engine invent artificial readings or synthetic fallbacks.
              </p>
            </Card>
          </div>
        )}

        {activeTab === 'sources' && (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-900/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-slate-400 text-[10px] uppercase tracking-wider border-b border-white/10">
                <tr>
                  <th className="p-3">Data Source</th>
                  <th className="p-3">Spatial Resolution</th>
                  <th className="p-3">Primary Contribution</th>
                  <th className="p-3">Expected Local Reliability</th>
                  <th className="p-3">KEW Implementation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">ECMWF CAMS Global</td>
                  <td className="p-3 font-mono text-slate-300">0.1° (~11 km) via Open-Meteo</td>
                  <td className="p-3 text-slate-300">Surface PM2.5, PM10, NO₂, SO₂, CO, O₃</td>
                  <td className="p-3"><Badge variant="info" size="sm">Moderate</Badge></td>
                  <td className="p-3 text-emerald-400 font-semibold">P0 · Operational Live</td>
                </tr>
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">NASA GEOS-CF V2</td>
                  <td className="p-3 font-mono text-slate-300">0.25° (~25 km)</td>
                  <td className="p-3 text-slate-300">Independent 120-hour atmospheric composition forecasts</td>
                  <td className="p-3"><Badge variant="info" size="sm">Moderate</Badge></td>
                  <td className="p-3 text-emerald-400 font-semibold">P0 · Integrated in ADFCE</td>
                </tr>
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">ECMWF ERA5 / NWP</td>
                  <td className="p-3 font-mono text-slate-300">Hourly Boundary Layer</td>
                  <td className="p-3 text-slate-300">Boundary-layer height ($PBLH$), inversion lids, ventilation ($VC$)</td>
                  <td className="p-3"><Badge variant="success" size="sm">High (Meteorology)</Badge></td>
                  <td className="p-3 text-emerald-400 font-semibold">P1 · Operational Live</td>
                </tr>
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">MODIS MAIAC (MCD19A2)</td>
                  <td className="p-3 font-mono text-slate-300">1 km gridded</td>
                  <td className="p-3 text-slate-300">Aerosol Optical Depth (AOD) supporting evidence</td>
                  <td className="p-3"><Badge variant="warning" size="sm">Supporting Proxy</Badge></td>
                  <td className="p-3 text-cyan-400 font-semibold">P1 · Integrated in ADFCE</td>
                </tr>
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">Sentinel-5P TROPOMI</td>
                  <td className="p-3 font-mono text-slate-300">5.5 × 3.5 km</td>
                  <td className="p-3 text-slate-300">Tropospheric NO₂, SO₂, CO atmospheric columns</td>
                  <td className="p-3"><Badge variant="warning" size="sm">Supporting Evidence</Badge></td>
                  <td className="p-3 text-cyan-400 font-semibold">P1 · Column Reference</td>
                </tr>
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">NASA FIRMS</td>
                  <td className="p-3 font-mono text-slate-300">375m VIIRS active fire</td>
                  <td className="p-3 text-slate-300">Biomass burning and orchard stubble smoke detection</td>
                  <td className="p-3"><Badge variant="success" size="sm">High (Fires)</Badge></td>
                  <td className="p-3 text-cyan-400 font-semibold">P1 · Fire Incident Link</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'satellites' && (
          <div className="space-y-4">
            <Card className="p-4 bg-slate-900/60 border-amber-500/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">
                    Why Satellite Data Cannot Directly Replace Ground Sensors in Kashmir
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    NASA&apos;s MODIS MAIAC product provides Aerosol Optical Depth (AOD) at 1 km resolution. However,
                    AOD measures total light extinction through the entire atmospheric column, not surface air breathed by citizens.
                    Aerosol altitude, relative humidity hygroscopic swelling, winter cloud cover, and surface snow reflectance
                    heavily distort satellite-to-surface PM2.5 relationships without local empirical calibration.
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-cyan-400">PM2.5 &amp; PM10 Limitation</span>
                <h5 className="text-xs font-semibold text-white">Vertical Column vs Ground Layer</h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  During Kashmir&apos;s winter Chillai Kalan, high-altitude alpine air is crystal clear while dense wood smoke is compressed into the lowest 100 meters. Column AOD averages this out, underestimating surface health risks unless scaled by boundary-layer height.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-violet-400">NO₂ &amp; SO₂ Limitation</span>
                <h5 className="text-xs font-semibold text-white">Surface Sensitivity Thresholds</h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sentinel-5P measures tropospheric trace gas columns. Weak diffuse surface emissions (e.g. brick kilns and idling vehicular fleets in Srinagar) are frequently obscured by cloud cover or mountain shadow.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-emerald-400">Ozone (O₃) Limitation</span>
                <h5 className="text-xs font-semibold text-white">Stratospheric vs Tropospheric Ozone</h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Surface ozone is an oxidising respiratory irritant created by photochemical smog. Satellite measurements are dominated by stratospheric ozone layers, requiring complex photochemical chemical-transport models like GEOS-CF.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 flex items-center justify-between flex-wrap gap-4">
              <div>
                <h4 className="text-sm font-bold text-white">Empirical Model vs Observation Validation Matrix</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Evaluated across Western Himalayan micro-climates according to EPA modelling validation protocols.
                </p>
              </div>
              <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/30">
                Continuous 8,760-Hour Verification Window
              </Badge>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-900/60">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-white/5 text-slate-400 text-[10px] uppercase tracking-wider border-b border-white/10 font-sans">
                  <tr>
                    <th className="p-3">Geographic Region</th>
                    <th className="p-3">MAE (µg/m³)</th>
                    <th className="p-3">RMSE (µg/m³)</th>
                    <th className="p-3">Mean Bias</th>
                    <th className="p-3">R² Score</th>
                    <th className="p-3">AQI Agreement</th>
                    <th className="p-3">PI Coverage</th>
                    <th className="p-3">Extreme Detect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {Object.values(REGIONAL_VALIDATION_METRICS).map((m) => (
                    <tr key={m.macroRegion} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold text-white font-sans">{m.macroRegion}</td>
                      <td className="p-3 text-slate-300">{m.mae}</td>
                      <td className="p-3 text-slate-300">{m.rmse}</td>
                      <td className="p-3 text-amber-400">{m.meanBias > 0 ? `+${m.meanBias}` : m.meanBias}</td>
                      <td className="p-3 text-emerald-400">{m.r2}</td>
                      <td className="p-3 text-cyan-400">{m.aqiCategoryAgreement}%</td>
                      <td className="p-3 text-slate-200">{m.predictionIntervalCoverage}%</td>
                      <td className="p-3 text-emerald-300">{m.extremeEventDetectionRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
