'use client';

import React from 'react';
import { EditorialDataVisualizationSpec } from '@/types/himalayan-dispatch';

function formatUnitSuffix(unit: string): string {
  const clean = (unit || '').trim();
  if (!clean) return '';
  if (clean.toLowerCase() === 'm a.s.l.') return ' m';
  return ` ${clean}`;
}

function formatNumericValue(val: number): string {
  if (Number.isInteger(val)) return val.toLocaleString('en-US');
  if (Math.abs(val) < 1) return val.toFixed(2);
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function computeNiceReferenceTicks(rawMin: number, rawMax: number): number[] {
  const span = rawMax - rawMin;
  if (span <= 0) return [rawMin];
  const rawStep = span / 3;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1.5 ? 1 : norm <= 3 ? 2 : norm <= 7 ? 5 : 10;
  const step = niceNorm * mag;
  const first = Math.ceil(rawMin / step) * step;
  const ticks: number[] = [];
  for (let v = first; v <= rawMax + step * 0.05 && ticks.length < 4; v += step) {
    ticks.push(Number(v.toFixed(4)));
  }
  return ticks.length > 0 ? ticks : [Number(((rawMin + rawMax) / 2).toFixed(2))];
}

export function EditorialDataGraphic({
  spec,
  compact = false,
}: {
  spec: EditorialDataVisualizationSpec;
  compact?: boolean;
}) {
  const pts = spec.points || [];
  if (pts.length === 0) return null;

  const unitSuffix = formatUnitSuffix(spec.unit);

  // Detect true chronological time-series vs. categorical / paired-comparison ledgers:
  // Time-series points begin with 4-digit years (e.g. "1988–92", "2023–26") and have short axis labels.
  const isChronologicalSeries = pts.every(
    (p) => /^\d{4}/.test(p.yearOrLabel.trim()) && p.yearOrLabel.trim().length <= 12
  );

  const findingSubLabel =
    spec.keyFindingLabel ||
    (spec.id === 'viz-snowline-1988-2026'
      ? '1988–2026 SHIFT'
      : `KEY METRIC (${spec.unit.toUpperCase()})`);

  // Determine whether secondaryValue represents a comparable second data series (vs. ±1σ error bar)
  const hasPairedComparisonSeries =
    !isChronologicalSeries &&
    pts.some((p) => typeof p.secondaryValue === 'number') &&
    (Boolean(spec.secondarySeriesLabel) ||
      pts.every(
        (p) =>
          typeof p.secondaryValue !== 'number' ||
          p.secondaryValue >= p.primaryValue * 0.25
      ));

  // Time-series SVG geometry (dynamic scale, never hardcoded ±35 or 4200–4400m)
  const rawMin = Math.min(...pts.map((p) => p.primaryValue));
  const rawMax = Math.max(...pts.map((p) => p.primaryValue));
  const span = rawMax - rawMin || Math.abs(rawMax) * 0.2 || 1;
  const minVal = rawMin - span * 0.18;
  const maxVal = rawMax + span * 0.24;
  const refTicks = computeNiceReferenceTicks(rawMin, rawMax);

  const width = 680;
  const height = compact ? 230 : 290;
  const padLeft = 64;
  const padRight = 28;
  const padTop = 28;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx: number) =>
    padLeft + (pts.length > 1 ? (idx / (pts.length - 1)) * plotW : plotW / 2);
  const getY = (val: number) =>
    padTop + plotH - ((val - minVal) / (maxVal - minVal || 1)) * plotH;

  const linePath = pts
    .map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.primaryValue).toFixed(1)}`
    )
    .join(' ');

  const areaPath = `${linePath} L ${getX(pts.length - 1).toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const baselineY = getY(pts[0].primaryValue);

  // Max value for categorical horizontal bar ledger
  const barScaleMax = Math.max(
    ...pts.map((p) =>
      Math.max(
        p.primaryValue,
        hasPairedComparisonSeries && typeof p.secondaryValue === 'number'
          ? p.secondaryValue
          : 0
      )
    ),
    0.0001
  );

  return (
    <figure
      className="border-t border-b py-6 sm:py-8 w-full max-w-full overflow-hidden"
      style={{ borderColor: 'var(--hd-rule-strong)' }}
    >
      {/* Responsive Header: Full-width stack on mobile/tablet; balanced 8 : 4 grid on large screens */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start lg:items-end mb-6">
        <div className="lg:col-span-8 min-w-0 space-y-1.5">
          <p className="hd-kicker break-words">{spec.kicker}</p>
          <h4
            className="hd-font-display text-2xl sm:text-3xl font-semibold leading-tight break-words"
            style={{ color: 'var(--hd-fg)' }}
          >
            {spec.title}
          </h4>
          {!compact && (
            <p
              className="hd-font-body text-sm sm:text-[15px] leading-relaxed break-words"
              style={{ color: 'var(--hd-fg-muted)' }}
            >
              {spec.subtitle}
            </p>
          )}
        </div>

        <div
          className="lg:col-span-4 min-w-0 border-l-2 pl-4 py-0.5"
          style={{ borderColor: 'var(--hd-copper)' }}
        >
          <div
            className="hd-font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-semibold leading-tight break-words"
            style={{ color: 'var(--hd-copper)' }}
          >
            {spec.keyFindingStat}
          </div>
          <div className="hd-folio-meta mt-1 break-words">{findingSubLabel}</div>
        </div>
      </div>

      {/* MODE A: Chronological Time-Series SVG Horizon Chart */}
      {isChronologicalSeries ? (
        <div className="w-full">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block"
            role="img"
            aria-label={`${spec.title}: ${spec.keyFindingNarrative}`}
          >
            <defs>
              <linearGradient id={`hdCopperWash-${spec.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8C3125" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#8C3125" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Dynamic reference gridlines in Muted Stone */}
            {refTicks.map((tv) => {
              const y = getY(tv);
              return (
                <g key={tv}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#A39B8B"
                    strokeOpacity="0.35"
                    strokeDasharray="2 4"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#A39B8B"
                    fontSize="10"
                    fontFamily="Inter, sans-serif"
                  >
                    {formatNumericValue(tv)}
                    {unitSuffix}
                  </text>
                </g>
              );
            })}

            {/* Initial Baseline Reference Line */}
            <line
              x1={padLeft}
              y1={baselineY}
              x2={width - padRight}
              y2={baselineY}
              stroke="#A39B8B"
              strokeWidth="1"
              strokeOpacity="0.65"
            />

            {/* Shaded Horizon Wash */}
            <path d={areaPath} fill={`url(#hdCopperWash-${spec.id})`} />

            {/* Burnt Copper Primary Trajectory */}
            <path
              d={linePath}
              fill="none"
              stroke="#8C3125"
              strokeWidth="2.4"
              strokeLinecap="square"
            />

            {/* Data Nodes & Year Ticks */}
            {pts.map((pt, idx) => {
              const cx = getX(idx);
              const cy = getY(pt.primaryValue);
              const isEndpoint = idx === 0 || idx === pts.length - 1;
              return (
                <g key={pt.yearOrLabel}>
                  <line
                    x1={cx}
                    y1={padTop + plotH}
                    x2={cx}
                    y2={padTop + plotH + 5}
                    stroke="#A39B8B"
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={height - 12}
                    textAnchor="middle"
                    fill="#A39B8B"
                    fontSize="10.5"
                    letterSpacing="0.06em"
                    fontFamily="Inter, sans-serif"
                  >
                    {pt.yearOrLabel}
                  </text>

                  <circle
                    cx={cx}
                    cy={cy}
                    r={isEndpoint ? 4.5 : 3}
                    fill={isEndpoint ? '#8C3125' : '#F2EFE7'}
                    stroke="#8C3125"
                    strokeWidth="2"
                  />

                  {isEndpoint && (
                    <text
                      x={idx === 0 ? cx + 6 : cx - 6}
                      y={cy - 10}
                      textAnchor={idx === 0 ? 'start' : 'end'}
                      fill="#8C3125"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="Georgia, serif"
                    >
                      {formatNumericValue(pt.primaryValue)}
                      {unitSuffix}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        /* MODE B: Print-Caliber Responsive Horizontal Bar & Paired-Epoch Ledger (Zero Mobile Clipping) */
        <div
          className="p-4 sm:p-6 border space-y-4"
          style={{
            borderColor: 'var(--hd-rule)',
            backgroundColor: 'var(--hd-bg-elevated)',
          }}
          role="img"
          aria-label={`${spec.title}: ${spec.keyFindingNarrative}`}
        >
          {hasPairedComparisonSeries && (
            <div
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-3 border-b text-xs"
              style={{ borderColor: 'var(--hd-rule)' }}
            >
              <span className="inline-flex items-center gap-2 hd-folio-meta">
                <span
                  className="inline-block w-3 h-2.5"
                  style={{ backgroundColor: 'var(--hd-stone)' }}
                />
                <span>{spec.primarySeriesLabel || `Baseline (${spec.unit})`}</span>
              </span>
              <span className="inline-flex items-center gap-2 hd-folio-meta">
                <span
                  className="inline-block w-3 h-2.5"
                  style={{ backgroundColor: 'var(--hd-copper)' }}
                />
                <span>{spec.secondarySeriesLabel || `Comparison (${spec.unit})`}</span>
              </span>
            </div>
          )}

          <div className="space-y-4">
            {pts.map((pt) => {
              const pPct = Math.max(2, Math.min(100, (pt.primaryValue / barScaleMax) * 100));
              const sVal =
                hasPairedComparisonSeries && typeof pt.secondaryValue === 'number'
                  ? pt.secondaryValue
                  : null;
              const sPct =
                sVal !== null
                  ? Math.max(2, Math.min(100, (sVal / barScaleMax) * 100))
                  : null;

              return (
                <div key={pt.yearOrLabel} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span
                      className="hd-font-body text-sm font-semibold break-words"
                      style={{ color: 'var(--hd-fg)' }}
                    >
                      {pt.yearOrLabel}
                    </span>
                    <span
                      className="hd-font-sans text-xs font-semibold tabular-nums"
                      style={{ color: 'var(--hd-copper)' }}
                    >
                      {sVal !== null
                        ? `${formatNumericValue(pt.primaryValue)} → ${formatNumericValue(
                            sVal
                          )}${unitSuffix}`
                        : `${formatNumericValue(pt.primaryValue)}${unitSuffix}`}
                    </span>
                  </div>

                  {/* Primary Bar */}
                  <div
                    className="w-full h-2.5 overflow-hidden"
                    style={{ backgroundColor: 'var(--hd-rule)' }}
                  >
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${pPct.toFixed(1)}%`,
                        backgroundColor:
                          sPct !== null ? 'var(--hd-stone)' : 'var(--hd-copper-solid)',
                      }}
                    />
                  </div>

                  {/* Paired Comparison Bar (when present, e.g., 2014 vs. 2024 LULC or Extraction vs. Discharge) */}
                  {sPct !== null && (
                    <div
                      className="w-full h-2.5 overflow-hidden"
                      style={{ backgroundColor: 'var(--hd-rule)' }}
                    >
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${sPct.toFixed(1)}%`,
                          backgroundColor: 'var(--hd-copper-solid)',
                        }}
                      />
                    </div>
                  )}

                  {!compact && pt.annotation && (
                    <p
                      className="hd-font-body text-xs leading-snug break-words"
                      style={{ color: 'var(--hd-fg-muted)' }}
                    >
                      {pt.annotation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <figcaption
        className="mt-4 pt-3 border-t space-y-2"
        style={{ borderColor: 'var(--hd-rule)' }}
      >
        <p
          className="hd-font-body text-xs sm:text-sm italic leading-relaxed break-words"
          style={{ color: 'var(--hd-fg-secondary)' }}
        >
          {spec.keyFindingNarrative}
        </p>
        <p className="hd-folio-meta break-words">
          SOURCE: {spec.sourceCitation || 'KASHMIR ECOWATCH SCIENTIFIC ARCHIVE'}
        </p>
      </figcaption>
    </figure>
  );
}
