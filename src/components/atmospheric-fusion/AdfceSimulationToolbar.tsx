'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  ShieldAlert,
  Activity,
  Radio,
  AlertTriangle,
  RotateCcw,
  Zap,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

export type SimulationScenario =
  | 'none'
  | 'srinagar_outage'
  | 'sensor_outage'
  | 'model_disagree'
  | 'cams_outage'
  | 'total_failure';

interface AdfceSimulationToolbarProps {
  currentScenario: SimulationScenario;
  onSelectScenario: (scenario: SimulationScenario) => void;
  isLoading: boolean;
}

export function AdfceSimulationToolbar({
  currentScenario,
  onSelectScenario,
  isLoading,
}: AdfceSimulationToolbarProps) {
  return (
    <Card className="glass-intense border-emerald-500/30 p-4 bg-slate-900/90 shadow-xl rounded-2xl">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center flex-shrink-0 text-emerald-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                ADFCE Operational Failover Simulator
              </span>
              <Badge
                variant={currentScenario === 'none' ? 'success' : currentScenario === 'total_failure' ? 'critical' : 'warning'}
                size="sm"
                className="text-[9px]"
              >
                {currentScenario === 'none'
                  ? 'Live Telemetry'
                  : `Simulation: ${currentScenario.replace(/_/g, ' ').toUpperCase()}`}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Validate automatic failover states, confidence category transitions (Level A–U), and uncertainty interval widening.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs w-full lg:w-auto">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onSelectScenario('none')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              currentScenario === 'none'
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Normal Operation
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onSelectScenario('srinagar_outage')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              currentScenario === 'srinagar_outage'
                ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-amber-400" />
            Srinagar Sensor Outage
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onSelectScenario('sensor_outage')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              currentScenario === 'sensor_outage'
                ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            All Ground Sensors Outage
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onSelectScenario('model_disagree')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              currentScenario === 'model_disagree'
                ? 'bg-orange-500/25 text-orange-300 border border-orange-500/40 shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
            Models Disagree (&gt;40%)
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onSelectScenario('total_failure')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              currentScenario === 'total_failure'
                ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            Total Source Failure (Level U)
          </button>

          {currentScenario !== 'none' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSelectScenario('none')}
              className="text-xs border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 ml-auto"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Reset Live
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
