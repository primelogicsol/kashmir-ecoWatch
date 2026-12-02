'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Shield,
  Activity,
  Wind,
  Cloud,
  Thermometer,
  Compass,
  AlertTriangle,
  Info,
  Calendar,
  CheckCircle,
  Database,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ADFCERegionRecord, ConfidenceLevel } from '@/lib/atmospheric-fusion';

interface AdfceUnitDetailModalProps {
  record: ADFCERegionRecord | null;
  isOpen: boolean;
  onClose: () => void;
  aqiStandard: 'NAQI' | 'US_AQI';
}

const CONFIDENCE_BADGE_STYLE: Record<ConfidenceLevel, { text: string; bg: string; border: string }> = {
  'Level A': { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
  'Level B': { text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30' },
  'Level C': { text: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/30' },
  'Level D': { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  'Level E': { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  'Level U': { text: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' },
};

export function AdfceUnitDetailModal({
  record,
  isOpen,
  onClose,
  aqiStandard,
}: AdfceUnitDetailModalProps) {
  if (!isOpen || !record) return null;

  const confStyle = CONFIDENCE_BADGE_STYLE[record.confidenceLevel] || CONFIDENCE_BADGE_STYLE['Level D'];
  const displayedAqi = aqiStandard === 'NAQI' ? record.naqi : record.aqi_us;
  const displayedCategory = aqiStandard === 'NAQI' ? record.naqiCategory : record.aqi_usCategory;
  const displayedVariant = aqiStandard === 'NAQI' ? record.naqiVariant : record.aqi_usVariant;

  const statusLabel =
    record.failoverState === 'GROUND_OBSERVATION_ACTIVE'
      ? 'Ground Observation Active'
      : record.failoverState === 'LOCAL_CALIBRATED_ESTIMATION'
      ? 'Locally Calibrated Multi-Model Estimation'
      : record.failoverState === 'REGIONAL_MULTI_MODEL_ESTIMATION'
      ? 'Regional Multi-Model Atmospheric Estimation'
      : record.failoverState === 'SINGLE_MODEL_PROVISIONAL'
      ? 'Provisional Single Model Estimation'
      : record.failoverState === 'MODELS_DIVERGENT_HIGH_UNCERTAINTY'
      ? 'Atmospheric Models Divergent (>40% Spread)'
      : 'Data Unavailable (No Fallback)';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-4xl max-h-[92vh] flex flex-col glass-intense border border-white/15 rounded-2xl bg-slate-900 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10 bg-slate-950/60">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-2xl font-black text-white">{record.district}</h3>
                <span className="text-xs px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">
                  {record.name}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">
                  {record.scope} · Elev. {record.elevationM}m
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <span>KEW ADFCE Registry Unit: <strong className="text-slate-200">{record.id}</strong></span>
                <span>·</span>
                <span>Macro-Region: <strong className="text-emerald-400">{record.macroRegion}</strong></span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Top Primary Banner matching Illustrative Demonstration Mock-Up */}
            <div className="p-5 rounded-xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-md">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={`text-xs px-2.5 py-1 font-bold ${confStyle.text} ${confStyle.bg} ${confStyle.border}`}>
                    {record.confidenceLevel} — {record.confidenceLevel === 'Level A' ? 'Very High' : record.confidenceLevel === 'Level B' ? 'High' : record.confidenceLevel === 'Level C' ? 'Moderate to High' : record.confidenceLevel === 'Level D' ? 'Moderate' : record.confidenceLevel === 'Level E' ? 'Low' : 'Unavailable'}
                  </Badge>
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    {statusLabel}
                  </span>
                </div>

                <div className="text-xs text-slate-300 leading-relaxed">
                  {record.confidenceDescription}
                </div>

                <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap pt-1">
                  <span>Ground Sensors: <strong className={record.sources.groundSensorActive ? 'text-cyan-400' : 'text-amber-400'}>{record.sources.groundSensorActive ? `Online (${record.sources.groundSensorCount} active)` : 'Offline / Unavailable'}</strong></span>
                  <span>·</span>
                  <span>Model Layer: <strong className="text-slate-300">ECMWF CAMS 0.25° (~25 km)</strong></span>
                </div>
              </div>

              {/* Main AQI Callout */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/5 border border-white/10 min-w-[200px] text-center">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  {record.observationStatus === 'MEASURED' ? 'Observed' : 'Estimated'} {aqiStandard === 'NAQI' ? 'India NAQI' : 'US AQI'}
                </div>
                <div className="text-4xl font-black text-white mt-1 leading-none">
                  {record.confidenceLevel === 'Level U' || displayedAqi == null
                    ? 'N/A'
                    : displayedAqi > 500 || (aqiStandard === 'NAQI' && displayedAqi >= 500 && (record.pollutants.pm25 ?? 0) > 380)
                    ? '500+'
                    : displayedAqi}
                </div>
                <Badge variant={displayedVariant as any} size="sm" className="mt-2 text-[10px] font-bold">
                  {displayedCategory}
                </Badge>
                {aqiStandard === 'US_AQI' && displayedAqi != null && displayedAqi > 500 && (
                  <div className="text-[9px] text-amber-300 mt-1.5 font-mono">
                    Linear Extrapolated Research Index: {displayedAqi}
                  </div>
                )}
              </div>
            </div>

            {/* Pollutant Table with Multi-Source Breakdown */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Wind className="w-4 h-4 text-emerald-400" />
                Pollutant Observation &amp; Model Breakdown
              </h4>
              <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/40">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 text-slate-400 text-[10px] uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="p-3">Pollutant</th>
                      <th className="p-3">In-Situ Ground Optical</th>
                      <th className="p-3">ECMWF CAMS (0.25° ~25 km)</th>
                      <th className="p-3">Screening Value</th>
                      <th className="p-3">Confidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {record.pollutantBreakdown.map((p) => (
                      <tr key={p.pollutant} className="hover:bg-white/5 transition-colors">
                        <td className="p-3 font-bold text-white font-sans">{p.pollutant}</td>
                        <td className="p-3 text-cyan-300">{p.groundMeasured != null ? `${p.groundMeasured} µg/m³` : '—'}</td>
                        <td className="p-3 text-slate-300">{p.camsModel != null ? `${p.camsModel} µg/m³` : '—'}</td>
                        <td className="p-3 font-bold text-white">{p.fusedValue != null ? `${p.fusedValue} µg/m³` : 'N/A'}</td>
                        <td className="p-3"><span className="text-[10px] font-bold text-emerald-400">{p.confidence}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Atmospheric Boundary Layer & Terrain Inversion Physics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4 bg-slate-950/60 border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-violet-400" />
                    Boundary Layer &amp; Inversion Dynamics
                  </h4>
                  <Badge variant={record.meteorology.inversionTrappingStatus === 'Severe Trapping' ? 'critical' : record.meteorology.inversionTrappingStatus === 'Moderate Stagnation' ? 'warning' : 'success'} size="sm">
                    {record.meteorology.inversionTrappingStatus}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded bg-white/5 border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase">Boundary Layer Height</div>
                    <div className="text-base font-bold text-slate-200 font-mono mt-0.5">
                      {record.meteorology.boundaryLayerHeightM} <span className="text-[10px] font-normal text-slate-400">meters</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-white/5 border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase">Ventilation Coeff.</div>
                    <div className="text-base font-bold text-slate-200 font-mono mt-0.5">
                      {record.meteorology.ventilationCoefficientM2s} <span className="text-[10px] font-normal text-slate-400">m²/s</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-white/5 border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase">2m Surface Temp</div>
                    <div className="text-base font-bold text-slate-200 font-mono mt-0.5">
                      {record.meteorology.temperature2mC.toFixed(1)}°C
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-white/5 border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase">Thermal Inversion Lid</div>
                    <div className="text-base font-bold text-violet-400 font-mono mt-0.5">
                      +{record.meteorology.thermalInversionDeltaC.toFixed(1)}°C aloft
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {record.meteorology.boundaryLayerHeightM < 200
                    ? 'Compressed planetary boundary layer during winter Chillai Kalan creates an impermeable lid, trapping local biomass and vehicular particulates within the valley basin.'
                    : 'Adequate vertical ventilation permits vertical dispersion into middle tropospheric winds.'}
                </p>
              </Card>

              {/* Regional Statistical Validation Performance Metrics */}
              <Card className="p-4 bg-slate-950/60 border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    Macro-Region Statistical Calibration
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">
                    N={record.validation.sampleSizeGroundHours} hrs
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded bg-white/5 border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase">MAE</div>
                    <div className="text-sm font-bold text-slate-200 font-mono">{record.validation.mae} µg/m³</div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase">RMSE</div>
                    <div className="text-sm font-bold text-slate-200 font-mono">{record.validation.rmse} µg/m³</div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase">Mean Bias</div>
                    <div className="text-sm font-bold text-amber-400 font-mono">{record.validation.meanBias} µg/m³</div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase">R² Variance</div>
                    <div className="text-sm font-bold text-emerald-400 font-mono">{record.validation.r2}</div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase">AQI Agreement</div>
                    <div className="text-sm font-bold text-cyan-400 font-mono">{record.validation.aqiCategoryAgreement}%</div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase">PI Coverage</div>
                    <div className="text-sm font-bold text-slate-200 font-mono">{record.validation.predictionIntervalCoverage}%</div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Extreme-Event Detection Rate: <strong className="text-white">{record.validation.extremeEventDetectionRate}%</strong></span>
                  <span>False Alarm Rate: <strong className="text-emerald-400">{record.validation.falseAlarmRate}%</strong></span>
                </div>
              </Card>
            </div>

            {/* 120-Hour Forecast Trajectory */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                ECMWF CAMS 120-Hour Composition Forecast Horizon
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {record.forecast.map((fc) => (
                  <div key={fc.horizonHours} className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                      <span className="font-bold text-white">+{fc.horizonHours} Hours</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400">{fc.confidence}</span>
                    </div>
                    <div className="text-2xl font-black text-white leading-tight">
                      {fc.aqi_us} <span className="text-xs font-normal text-slate-400">US AQI</span>
                    </div>
                    <div className="text-[11px] text-amber-300 font-mono mt-1">
                      PM2.5: {fc.pm25} µg/m³
                    </div>
                    <div className="text-[10px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {fc.primaryDriver}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* EPA 2024 Revised Breakpoint Derivation & NowCast Reconciliation */}
            <Card className="p-4 bg-slate-950/70 border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  US EPA 2024 Revised PM2.5 Breakpoint &amp; NowCast Derivation
                </h4>
                <Badge variant="outline" className="text-[10px] text-cyan-400 border-cyan-500/30">
                  EPA-454/B-24-001 Standard
                </Badge>
              </div>

              <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
                <p>
                  Effective May 6, 2024, the US EPA finalized revised National Ambient Air Quality Standards (NAAQS) updating PM2.5 AQI breakpoints. For instantaneous particulate concentrations exceeding <strong className="text-amber-300">225.5 µg/m³</strong>, the Hazardous category spans <strong className="text-white">225.5 to 500.4 µg/m³ (AQI 301–500)</strong>:
                </p>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 font-mono text-[11px] text-emerald-400">
                  AQI = 301 + [ (500 - 301) / (500.4 - 225.5) ] × ( C - 225.5 )
                </div>
                <div className="text-[11px] text-slate-400 grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 rounded bg-white/5 border border-white/5">
                    <strong className="text-white block mb-0.5">Instantaneous Derivation (AQI 373)</strong>
                    For in-situ reading of <span className="text-cyan-300">324.5 µg/m³</span>:
                    <div className="font-mono text-[10px] text-slate-300 mt-1">
                      AQI = 301 + (199 / 274.9) × 99.0 = 301 + 71.66 = <strong className="text-emerald-400">373</strong>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-white/5 border border-white/5">
                    <strong className="text-white block mb-0.5">BreatheOSS / IQAir Display (AQI 498)</strong>
                    BreatheOSS applies a 12-hour NowCast rolling average:
                    <div className="font-mono text-[10px] text-slate-300 mt-1">
                      Rapid upward spikes weight the latest hour heavily (w^i decay), scaling near 500.
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Scientific Provenance and Source Connectivity Transparency */}
            <div className="p-4 rounded-xl bg-slate-950 border border-white/10 text-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-300 font-semibold">
                <Database className="w-4 h-4 text-emerald-400" />
                Scientific Provenance &amp; Integration Reality Disclosure
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {record.provenanceDisclosure}
              </p>

              {/* Explicit Integration Status Table */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[10px]">
                <div className="p-2 rounded bg-emerald-500/5 border border-emerald-500/20">
                  <div className="text-emerald-400 font-bold uppercase mb-0.5">Live &amp; Operational</div>
                  <div className="text-slate-300">ECMWF CAMS Global (0.4° via Open-Meteo)</div>
                  <div className="text-slate-300">AirGradient / BreatheOSS Community Nodes</div>
                  <div className="text-slate-300">Open-Meteo NWP Boundary Layer Telemetry</div>
                </div>
                <div className="p-2 rounded bg-cyan-500/5 border border-cyan-500/20">
                  <div className="text-cyan-400 font-bold uppercase mb-0.5">Atmospheric Dispersion &amp; Met</div>
                  <div className="text-slate-300">ERA5 Boundary Layer Meteorology</div>
                  <div className="text-slate-300">Thermal Inversion Lapse-Rate Diagnostics</div>
                  <div className="text-slate-300">Ventilation Coefficient Modeling</div>
                </div>
                <div className="p-2 rounded bg-slate-800/40 border border-slate-700/40">
                  <div className="text-slate-400 font-bold uppercase mb-0.5">Not Connected (Zero Hardware)</div>
                  <div className="text-slate-400">Direct NASA Earthdata OPeNDAP</div>
                  <div className="text-slate-400">Raw Satellite Granules (MAIAC HDF4)</div>
                  <div className="text-slate-400">Official CPCB CAAQMS BAM Monitors</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[10px] text-slate-500">
                <div>Model Resolution: <strong className="text-slate-300">{record.sources.nativeResolution}</strong></div>
                <div>Model Run Valid Time: <strong className="text-slate-300">{new Date(record.modelValidTime).toLocaleTimeString()} UTC</strong></div>
                <div>API Retrieval Time: <strong className="text-slate-300">{new Date(record.apiRetrievalTimestamp).toLocaleTimeString()}</strong></div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/10 bg-slate-950/60 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              KEW Atmospheric Data Fusion &amp; Confidence Engine · Dec 2026 Release
            </span>
            <Button variant="outline" size="sm" onClick={onClose} className="border-white/15 text-xs">
              Close Inspection
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
