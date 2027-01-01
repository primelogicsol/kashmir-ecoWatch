'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Layers,
  Radio,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import {
  BANDIPORA_DDMP_7_QUESTIONS,
  GUREZ_AVALANCHE_FLAGSHIP_SPEC,
  GUREZ_CASUALTY_LEDGER_JAN_1_2027,
  GUREZ_CONTRIBUTING_SCENARIOS_17,
  GUREZ_EARLY_WARNING_CHAIN_5,
  GUREZ_INSTITUTIONS_MATRIX_17,
  GUREZ_MAJOR_ADMIN_DEVELOPMENTS_3,
  GUREZ_MEDIA_ARCHIVE_ROWS,
  GUREZ_PIT_PLATES_TENDER_RECORD,
  GUREZ_PRIORITY_RTI_REQUESTS_12,
  GUREZ_PROCUREMENT_TO_INQUIRY_STEPS_6,
  GUREZ_THESIS_LULC_AUDIT,
  GUREZ_TULAIL_REGIONAL_AUDIT_PILLARS_8,
} from '@/data/himalayan-dispatch-gurez-avalanche-dossier';
import { HD_ROUTES, toKewPlatformUrl } from '@/lib/himalayan-dispatch-routes';

type GurezWorkbenchTab =
  | 'chronology_tender'
  | 'lulc_scenarios'
  | 'warning_ddmp'
  | 'regional_audit';

export function GurezAvalancheAuditWorkbench({
  showMonographLink = true,
}: {
  showMonographLink?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<GurezWorkbenchTab>('chronology_tender');
  const [scenarioDomain, setScenarioDomain] = useState<string>('ALL');
  const [agencyQuery, setAgencyQuery] = useState<string>('');

  const filteredScenarios = useMemo(() => {
    if (scenarioDomain === 'ALL') return GUREZ_CONTRIBUTING_SCENARIOS_17;
    return GUREZ_CONTRIBUTING_SCENARIOS_17.filter((s) => s.domain === scenarioDomain);
  }, [scenarioDomain]);

  const filteredAgencies = useMemo(() => {
    const q = agencyQuery.trim().toLowerCase();
    if (!q) return GUREZ_INSTITUTIONS_MATRIX_17;
    return GUREZ_INSTITUTIONS_MATRIX_17.filter(
      ([inst, rec]) =>
        inst.toLowerCase().includes(q) || rec.toLowerCase().includes(q)
    );
  }, [agencyQuery]);

  const tabs: Array<{
    id: GurezWorkbenchTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'chronology_tender',
      label: '01 · ₹2.95L Tender & 136-Day Chronology',
      icon: <FileSearch className="w-3.5 h-3.5" />,
    },
    {
      id: 'lulc_scenarios',
      label: '02 · LULC Dataset Audit & 17 Scenarios',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'warning_ddmp',
      label: '03 · 5-Link Warning Chain & DDMP',
      icon: <Radio className="w-3.5 h-3.5" />,
    },
    {
      id: 'regional_audit',
      label: '04 · Gurez–Tulail Regional Audit (8 Pillars)',
      icon: <Scale className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <section
      aria-label="Gurez Avalanche Investigative Dossier & Regional Audit Workbench"
      className="my-10 border p-6 sm:p-8 space-y-7"
      style={{
        borderColor: 'var(--hd-rule-strong)',
        backgroundColor: 'var(--hd-bg-elevated)',
        color: 'var(--hd-fg)',
      }}
    >
      {/* Header & Adopted Regional Audit Recommendation Banner */}
      <div
        className="pb-5 border-b space-y-3"
        style={{ borderColor: 'var(--hd-rule)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="hd-kicker">
            INTERACTIVE INVESTIGATIVE WORKBENCH · JAN 1, 2027 DOSSIER &amp; REGIONAL AUDIT
          </span>
          <span className="hd-folio-meta">
            GUND GUL SHEIKH (CODE 002721) · TULAIL · GUREZ · BANDIPORA
          </span>
        </div>

        <h3
          className="hd-font-display text-2xl sm:text-3xl font-semibold leading-tight"
          style={{ color: 'var(--hd-fg)' }}
        >
          Independent Gurez–Tulail Environmental &amp; Disaster-Governance Audit Explorer
        </h3>

        <p
          className="hd-font-body text-xs sm:text-sm leading-relaxed"
          style={{ color: 'var(--hd-fg-secondary)' }}
        >
          <strong>Editorial Mandate Adopted:</strong> Rather than ending with a single commentary on
          the destruction of Gund Gul Sheikh, Himalayan Dispatch establishes this interactive audit
          ledger to track procurement files (Tender{' '}
          <code>{GUREZ_PIT_PLATES_TENDER_RECORD.tenderId}</code>), matched-boundary 2016–2026
          satellite reprocessing, last-mile DGRE warning delivery, winter telecom redundancy, and
          12 priority RTI requests across all vulnerable Gurez and Tulail settlements.
        </p>

        {/* Top 4 Audit Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {GUREZ_AVALANCHE_FLAGSHIP_SPEC.heroStats.map((st) => (
            <div
              key={st.label}
              className="p-3.5 border space-y-1"
              style={{
                borderColor: 'var(--hd-rule)',
                backgroundColor: 'var(--hd-bg)',
              }}
            >
              <div
                className="hd-font-display text-2xl sm:text-3xl font-semibold tabular-nums"
                style={{ color: 'var(--hd-copper)' }}
              >
                {st.value}
              </div>
              <div className="hd-folio-meta">{st.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        className="flex flex-wrap gap-2 border-b pb-4"
        style={{ borderColor: 'var(--hd-rule)' }}
        role="tablist"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] hd-font-sans tracking-[0.14em] uppercase transition-colors"
              style={{
                borderColor: isActive ? 'var(--hd-copper)' : 'var(--hd-rule)',
                backgroundColor: isActive ? 'var(--hd-bg)' : 'transparent',
                color: isActive ? 'var(--hd-copper)' : 'var(--hd-fg-muted)',
                fontWeight: isActive ? 700 : 500,
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 01: PROCUREMENT & 136-DAY CHRONOLOGY */}
      {activeTab === 'chronology_tender' && (
        <div className="space-y-6">
          {/* 3 Major Administrative Developments */}
          <div className="space-y-3">
            <p className="hd-kicker">
              THREE BREAKTHROUGH DISCLOSURES (OCTOBER 2026 – JANUARY 1, 2027)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {GUREZ_MAJOR_ADMIN_DEVELOPMENTS_3.map((dev) => (
                <div
                  key={dev.date}
                  className="p-4 border flex flex-col justify-between space-y-3"
                  style={{
                    borderColor: 'var(--hd-rule)',
                    backgroundColor: 'var(--hd-bg)',
                  }}
                >
                  <div className="space-y-1.5">
                    <span className="hd-kicker">{dev.date}</span>
                    <h4
                      className="hd-font-display text-xl font-semibold leading-snug"
                      style={{ color: 'var(--hd-fg)' }}
                    >
                      {dev.title}
                    </h4>
                    <p
                      className="hd-font-body text-xs leading-relaxed"
                      style={{ color: 'var(--hd-fg-secondary)' }}
                    >
                      {dev.summary}
                    </p>
                  </div>
                  <div
                    className="pt-2.5 border-t space-y-1 text-[11px]"
                    style={{ borderColor: 'var(--hd-rule)' }}
                  >
                    <p className="hd-folio-meta">REPORTED: {dev.reportedBy}</p>
                    <p
                      className="hd-font-body italic"
                      style={{ color: 'var(--hd-fg-muted)' }}
                    >
                      Boundary: {dev.evidentiaryBoundary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tender Dossier + 6-Step Chronology */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div
              className="lg:col-span-5 p-5 border space-y-4"
              style={{
                borderColor: 'var(--hd-copper)',
                backgroundColor: 'var(--hd-bg)',
              }}
            >
              <div className="space-y-1">
                <span className="hd-kicker">ARCHIVED GOVERNMENT TENDER RECORD</span>
                <h4
                  className="hd-font-display text-2xl font-semibold leading-snug"
                  style={{ color: 'var(--hd-fg)' }}
                >
                  {GUREZ_PIT_PLATES_TENDER_RECORD.projectTitle}
                </h4>
                <div
                  className="hd-font-display text-3xl font-semibold pt-1"
                  style={{ color: 'var(--hd-copper)' }}
                >
                  {GUREZ_PIT_PLATES_TENDER_RECORD.estimatedValueInr}{' '}
                  <span className="text-sm font-normal" style={{ color: 'var(--hd-fg-muted)' }}>
                    (L1 Bid: {GUREZ_PIT_PLATES_TENDER_RECORD.lowestReportedBid})
                  </span>
                </div>
              </div>

              <dl className="divide-y text-xs" style={{ borderColor: 'var(--hd-rule)' }}>
                {GUREZ_PIT_PLATES_TENDER_RECORD.ledgerRows.slice(1, 9).map(([k, v]) => (
                  <div key={k} className="py-2 flex justify-between gap-3">
                    <dt className="font-semibold" style={{ color: 'var(--hd-fg)' }}>
                      {k}
                    </dt>
                    <dd
                      className="text-right hd-font-body"
                      style={{ color: 'var(--hd-fg-secondary)' }}
                    >
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>

              <p
                className="hd-font-body text-xs italic leading-relaxed"
                style={{ color: 'var(--hd-fg-muted)' }}
              >
                {GUREZ_PIT_PLATES_TENDER_RECORD.engineeringCaveat}
              </p>

              <a
                href={GUREZ_PIT_PLATES_TENDER_RECORD.archivedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hd-kicker inline-flex items-center gap-1.5 underline underline-offset-4"
              >
                <span>Inspect Archived Tender Listing</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <p className="hd-kicker">
                136-DAY PRE-WINTER WINDOW (AUG 3, 2026 – JAN 1, 2027)
              </p>
              <div className="space-y-2.5">
                {GUREZ_PROCUREMENT_TO_INQUIRY_STEPS_6.map((st) => (
                  <div
                    key={st.step}
                    className="p-3.5 border-l-2 border space-y-1"
                    style={{
                      borderColor: 'var(--hd-rule)',
                      borderLeftColor: 'var(--hd-copper)',
                      backgroundColor: 'var(--hd-bg)',
                    }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="hd-kicker">
                        STEP {st.step} · {st.date}
                      </span>
                      <span className="hd-folio-meta">{st.source}</span>
                    </div>
                    <h5
                      className="hd-font-display text-lg font-semibold"
                      style={{ color: 'var(--hd-fg)' }}
                    >
                      {st.event}
                    </h5>
                    <p
                      className="hd-font-body text-xs leading-relaxed"
                      style={{ color: 'var(--hd-fg-secondary)' }}
                    >
                      {st.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Updated Casualty Verification Box */}
          <div
            className="p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              borderColor: 'var(--hd-rule-strong)',
              backgroundColor: 'var(--hd-bg)',
            }}
          >
            <div className="space-y-1 max-w-xl">
              <span className="hd-kicker">
                OFFICIAL CASUALTY VERIFICATION · {GUREZ_CASUALTY_LEDGER_JAN_1_2027.asOfDate}
              </span>
              <p
                className="hd-font-body text-xs leading-relaxed"
                style={{ color: 'var(--hd-fg-secondary)' }}
              >
                {GUREZ_CASUALTY_LEDGER_JAN_1_2027.quarantineNote}
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              {GUREZ_CASUALTY_LEDGER_JAN_1_2027.rows.map(([scope, fig]) => (
                <div
                  key={scope}
                  className="p-3 border"
                  style={{ borderColor: 'var(--hd-rule)' }}
                >
                  <div className="hd-folio-meta">{scope}</div>
                  <div
                    className="hd-font-display text-xl font-semibold"
                    style={{ color: 'var(--hd-copper)' }}
                  >
                    {fig}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 02: LULC SCIENTIFIC DATASET AUDIT & 17 SCENARIOS */}
      {activeTab === 'lulc_scenarios' && (
        <div className="space-y-6">
          <div
            className="p-5 border-l-4 space-y-2"
            style={{
              borderColor: 'var(--hd-copper)',
              backgroundColor: 'var(--hd-bg)',
            }}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: 'var(--hd-copper)' }} />
              <span className="hd-kicker">
                SCIENTIFIC QUARANTINE NOTICE · −197.29 KM² (−21.1%) THESIS BOUNDARY DISCREPANCY
              </span>
            </div>
            <p
              className="hd-font-body text-xs sm:text-sm font-semibold"
              style={{ color: 'var(--hd-fg)' }}
            >
              {GUREZ_THESIS_LULC_AUDIT.quarantinedClaim}
            </p>
            <p
              className="hd-font-body text-xs leading-relaxed"
              style={{ color: 'var(--hd-fg-secondary)' }}
            >
              {GUREZ_THESIS_LULC_AUDIT.methodologicalFlawExplanation}
            </p>
          </div>

          {/* Mobile Stacked Cards (< 640px) — Zero Horizontal Scroll */}
          <div className="sm:hidden space-y-2.5">
            {GUREZ_THESIS_LULC_AUDIT.rows.map((r) => (
              <div
                key={r.category}
                className="p-3.5 border space-y-1.5 text-xs"
                style={{
                  borderColor: 'var(--hd-rule)',
                  backgroundColor: 'var(--hd-bg)',
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-sm">{r.category}</span>
                  <span className="font-semibold" style={{ color: 'var(--hd-copper)' }}>
                    {r.rawDeltaPct}
                  </span>
                </div>
                <div className="flex gap-4 hd-folio-meta">
                  <span>2014: {r.area2014Km2.toFixed(2)} km²</span>
                  <span>2024: {r.area2024Km2.toFixed(2)} km²</span>
                </div>
                <p className="hd-font-body leading-relaxed" style={{ color: 'var(--hd-fg-secondary)' }}>
                  {r.auditNote}
                </p>
              </div>
            ))}
            <div
              className="p-3.5 border-2 space-y-1 text-xs"
              style={{
                borderColor: 'var(--hd-copper)',
                backgroundColor: 'var(--hd-bg)',
              }}
            >
              <div className="font-bold">SUM OF 7 CLASSIFIED CATEGORIES</div>
              <div className="flex flex-wrap gap-3 font-semibold">
                <span>2014: 934.89 km²</span>
                <span>2024: 737.60 km²</span>
                <span style={{ color: 'var(--hd-copper)' }}>−197.29 km² (−21.1%)</span>
              </div>
              <p className="hd-font-body" style={{ color: 'var(--hd-fg-secondary)' }}>
                Unexplained shrinkage invalidates raw decadal class-percentage comparisons.
              </p>
            </div>
          </div>

          {/* Tablet & Desktop Table (>= 640px) */}
          <div className="hidden sm:block border" style={{ borderColor: 'var(--hd-rule)' }}>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    borderColor: 'var(--hd-rule-strong)',
                    backgroundColor: 'var(--hd-bg)',
                  }}
                >
                  <th className="py-2.5 px-4 hd-folio-meta">Land-Cover Category</th>
                  <th className="py-2.5 px-4 hd-folio-meta">2014 (km²)</th>
                  <th className="py-2.5 px-4 hd-folio-meta">2024 (km²)</th>
                  <th className="py-2.5 px-4 hd-folio-meta">Apparent Shift</th>
                  <th className="py-2.5 px-4 hd-folio-meta">KEW Remote-Sensing Audit Note</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--hd-rule)' }}>
                {GUREZ_THESIS_LULC_AUDIT.rows.map((r) => (
                  <tr key={r.category} style={{ backgroundColor: 'var(--hd-bg)' }}>
                    <td className="py-2.5 px-4 font-semibold">{r.category}</td>
                    <td className="py-2.5 px-4 tabular-nums">{r.area2014Km2.toFixed(2)}</td>
                    <td className="py-2.5 px-4 tabular-nums">{r.area2024Km2.toFixed(2)}</td>
                    <td
                      className="py-2.5 px-4 font-semibold"
                      style={{ color: 'var(--hd-copper)' }}
                    >
                      {r.rawDeltaPct}
                    </td>
                    <td
                      className="py-2.5 px-4 hd-font-body"
                      style={{ color: 'var(--hd-fg-secondary)' }}
                    >
                      {r.auditNote}
                    </td>
                  </tr>
                ))}
                <tr
                  className="font-bold border-t-2"
                  style={{
                    borderColor: 'var(--hd-copper)',
                    backgroundColor: 'var(--hd-bg-elevated)',
                  }}
                >
                  <td className="py-3 px-4">SUM OF 7 CLASSIFIED CATEGORIES</td>
                  <td className="py-3 px-4 tabular-nums">934.89 km²</td>
                  <td className="py-3 px-4 tabular-nums">737.60 km²</td>
                  <td className="py-3 px-4" style={{ color: 'var(--hd-copper)' }}>
                    −197.29 km² (−21.1%)
                  </td>
                  <td className="py-3 px-4 font-normal">
                    Unexplained shrinkage invalidates raw decadal class-percentage comparisons.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Filterable 17 Contributing Scenarios */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="hd-kicker">
                17 CONTRIBUTING SCENARIOS · FILTER BY SCIENTIFIC DOMAIN
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'ALL',
                  'Meteorological & Cryospheric',
                  'Ecological & Land-Use',
                  'Infrastructure & Governance',
                ].map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setScenarioDomain(dom)}
                    className="px-2.5 py-1 border text-[10px] hd-font-sans tracking-[0.12em] uppercase"
                    style={{
                      borderColor:
                        scenarioDomain === dom ? 'var(--hd-copper)' : 'var(--hd-rule)',
                      color:
                        scenarioDomain === dom ? 'var(--hd-copper)' : 'var(--hd-fg-muted)',
                      backgroundColor:
                        scenarioDomain === dom ? 'var(--hd-bg)' : 'transparent',
                    }}
                  >
                    {dom === 'ALL' ? 'All 17 Scenarios' : dom}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredScenarios.map((sc) => (
                <div
                  key={sc.id}
                  className="p-3.5 border space-y-1"
                  style={{
                    borderColor: 'var(--hd-rule)',
                    backgroundColor: 'var(--hd-bg)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="hd-kicker">
                      {sc.id} · {sc.domain}
                    </span>
                  </div>
                  <h5 className="hd-font-display text-lg font-semibold">
                    {sc.scenario}
                  </h5>
                  <p className="hd-font-body text-xs" style={{ color: 'var(--hd-copper)' }}>
                    <strong>Assessment:</strong> {sc.currentAssessment}
                  </p>
                  <p
                    className="hd-font-body text-xs"
                    style={{ color: 'var(--hd-fg-secondary)' }}
                  >
                    <strong>Verification protocol:</strong> {sc.requiredVerification}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 03: 5-LINK WARNING CHAIN & BANDIPORA DDMP */}
      {activeTab === 'warning_ddmp' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="hd-kicker">
              THE FIVE-LINK WARNING-TO-RELOCATION CHAIN · WHERE VILLAGE SAFETY BROKE DOWN
            </p>
            <div className="space-y-3">
              {GUREZ_EARLY_WARNING_CHAIN_5.map((lk) => {
                const isMissing =
                  lk.ggSheikhVerificationStatus.includes('CRITICAL') ||
                  lk.ggSheikhVerificationStatus.includes('UNVERIFIED');
                return (
                  <div
                    key={lk.stage}
                    className="p-4 border space-y-1.5"
                    style={{
                      borderColor: isMissing ? 'var(--hd-copper)' : 'var(--hd-rule)',
                      backgroundColor: 'var(--hd-bg)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="hd-kicker">
                        {lk.stage} — {lk.agency}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 text-[10px] hd-font-sans uppercase tracking-[0.14em]"
                        style={{
                          color: isMissing ? 'var(--hd-copper)' : 'var(--hd-fg-muted)',
                        }}
                      >
                        {isMissing ? (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>{lk.ggSheikhVerificationStatus}</span>
                      </span>
                    </div>
                    <p
                      className="hd-font-body text-xs leading-relaxed"
                      style={{ color: 'var(--hd-fg-secondary)' }}
                    >
                      {lk.documentedCapability}
                    </p>
                    <p
                      className="hd-font-body text-xs italic"
                      style={{ color: 'var(--hd-fg)' }}
                    >
                      <strong>Investigative test:</strong> {lk.missingEvidenceQuestion}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="p-5 border space-y-3"
            style={{
              borderColor: 'var(--hd-rule-strong)',
              backgroundColor: 'var(--hd-bg)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="hd-kicker">
                BANDIPORA DISTRICT DISASTER MANAGEMENT PLAN (2024–25) · 7 VERIFICATION TESTS
              </span>
              <a
                href="https://bandipore.nic.in/notice/disaster-management-plan-2024-25-of-district-bandipora/"
                target="_blank"
                rel="noopener noreferrer"
                className="hd-folio-meta inline-flex items-center gap-1 underline"
              >
                <span>Official Bandipora DDMP Notice</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <ul className="space-y-2 text-xs hd-font-body" style={{ color: 'var(--hd-fg-secondary)' }}>
              {BANDIPORA_DDMP_7_QUESTIONS.map((q) => (
                <li key={q} className="leading-relaxed">
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB 04: 8-PILLAR REGIONAL AUDIT, 17 AGENCIES & 12 PRIORITY RTIs */}
      {activeTab === 'regional_audit' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="hd-kicker">
              EIGHT-PILLAR GUREZ–TULAIL INDEPENDENT REGIONAL AUDIT ARCHITECTURE (2027–2030)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GUREZ_TULAIL_REGIONAL_AUDIT_PILLARS_8.map((pil) => (
                <div
                  key={pil.code}
                  className="p-4 border space-y-1.5"
                  style={{
                    borderColor: 'var(--hd-rule)',
                    backgroundColor: 'var(--hd-bg)',
                  }}
                >
                  <span className="hd-kicker">{pil.code}</span>
                  <h4 className="hd-font-display text-xl font-semibold">
                    {pil.title}
                  </h4>
                  <p className="hd-folio-meta">SCOPE: {pil.settlementsCovered}</p>
                  <p
                    className="hd-font-body text-xs leading-relaxed"
                    style={{ color: 'var(--hd-fg-secondary)' }}
                  >
                    {pil.methodology}
                  </p>
                  <p className="hd-font-body text-xs font-semibold" style={{ color: 'var(--hd-copper)' }}>
                    Deliverable: {pil.deliverable}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Searchable 17 Agencies + 12 RTIs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="hd-kicker">17-INSTITUTION ACCOUNTABILITY LEDGER</span>
                <input
                  type="search"
                  value={agencyQuery}
                  onChange={(e) => setAgencyQuery(e.target.value)}
                  placeholder="Filter agency or record…"
                  aria-label="Filter agencies"
                  className="px-2.5 py-1 border text-xs hd-font-body bg-transparent"
                  style={{ borderColor: 'var(--hd-rule)', color: 'var(--hd-fg)' }}
                />
              </div>
              <div
                className="max-h-[340px] overflow-y-auto divide-y border p-3 text-xs"
                style={{
                  borderColor: 'var(--hd-rule)',
                  backgroundColor: 'var(--hd-bg)',
                }}
              >
                {filteredAgencies.map(([inst, rec]) => (
                  <div key={inst} className="py-2 space-y-0.5">
                    <div className="font-semibold">{inst}</div>
                    <p style={{ color: 'var(--hd-fg-secondary)' }}>{rec}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <span className="hd-kicker">12 PRIORITIZED RTI &amp; SCIENTIFIC FILINGS</span>
              <div
                className="max-h-[340px] overflow-y-auto divide-y border p-3 text-xs"
                style={{
                  borderColor: 'var(--hd-rule)',
                  backgroundColor: 'var(--hd-bg)',
                }}
              >
                {GUREZ_PRIORITY_RTI_REQUESTS_12.map((rti) => (
                  <div
                    key={rti}
                    className="py-2 hd-font-body leading-relaxed"
                    style={{ color: 'var(--hd-fg-secondary)' }}
                  >
                    {rti}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 14-Publication Media Archive */}
          <div
            className="p-4 border space-y-2"
            style={{
              borderColor: 'var(--hd-rule)',
              backgroundColor: 'var(--hd-bg)',
            }}
          >
            <span className="hd-kicker">
              CORROBORATING MEDIA &amp; EDITORIAL ARCHIVE ({GUREZ_MEDIA_ARCHIVE_ROWS.length}{' '}
              PUBLICATIONS)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              {GUREZ_MEDIA_ARCHIVE_ROWS.map(([pub, rel]) => (
                <div key={pub} className="py-1">
                  <strong>{pub}:</strong>{' '}
                  <span style={{ color: 'var(--hd-fg-secondary)' }}>{rel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer Action Bar */}
      <div
        className="pt-4 border-t flex flex-wrap items-center justify-between gap-4"
        style={{ borderColor: 'var(--hd-rule)' }}
      >
        <p className="hd-folio-meta">
          STAGE 08 OPEN-SOURCE DOSSIER · FULL INSTITUTIONAL RIGHT OF REPLY GUARANTEED
        </p>

        <div className="flex flex-wrap items-center gap-4">
          {showMonographLink && (
            <Link
              href={HD_ROUTES.issue(GUREZ_AVALANCHE_FLAGSHIP_SPEC.monographSlug)}
              className="hd-kicker inline-flex items-center gap-1.5 hover:underline"
            >
              <span>Open Monograph 19 Regional Audit Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
          <a
            href={toKewPlatformUrl('/hazard-intelligence/avalanches')}
            className="hd-folio-meta inline-flex items-center gap-1 hover:underline"
          >
            <span>KEW Avalanche Observatory →</span>
          </a>
        </div>
      </div>
    </section>
  );
}
