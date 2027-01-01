import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/route-metadata';
import { EditorialBreadcrumbs } from '@/components/himalayan-dispatch/EditorialBreadcrumbs';
import { GurezAvalancheAuditWorkbench } from '@/components/himalayan-dispatch/GurezAvalancheAuditWorkbench';
import { KewContentShare } from '@/components/common/KewContentShare';
import { HD_ROUTES, toKewPlatformUrl } from '@/lib/himalayan-dispatch-routes';
import {
  GG_SHEIKH_SETTLEMENT_PROFILE,
  GUREZ_AVALANCHE_FLAGSHIP_SPEC,
  GUREZ_DECADAL_CHRONOLOGY_ROWS,
  GUREZ_LANDMARK_ARTICLES_5,
  GUREZ_SNOW_EPISODE_RECONSTRUCTION_ROWS,
  GUREZ_THESIS_LULC_AUDIT,
  GUREZ_TULAIL_REGIONAL_AUDIT_PILLARS_8,
} from '@/data/himalayan-dispatch-gurez-avalanche-dossier';

export const metadata: Metadata = buildPageMetadata({
  title: `${GUREZ_AVALANCHE_FLAGSHIP_SPEC.title} — ${GUREZ_AVALANCHE_FLAGSHIP_SPEC.monographLabel} | Himalayan Dispatch`,
  description:
    'Independent Gurez–Tulail Environmental & Disaster-Governance Audit Dossier (Monograph 19): 16-chapter investigative baseline, ₹2.95 lakh GG Sheikh pit-plate procurement audit (2026_PWDJK_319294_8), −197.29 km² LULC dataset audit, 5-link DGRE warning chain, 17-agency matrix, and 12 prioritized RTI filings.',
  canonicalPath: `/himalayan-dispatch/issues/${GUREZ_AVALANCHE_FLAGSHIP_SPEC.monographSlug}`,
  publication: 'himalayan-dispatch',
  imagePath: '/images/hazard-intelligence/hazard-avalanches-snow.jpg',
});

export default function Monograph19GurezRegionalAuditPage() {
  const canonicalPath = `/himalayan-dispatch/issues/${GUREZ_AVALANCHE_FLAGSHIP_SPEC.monographSlug}`;

  return (
    <div className="w-full px-4 sm:px-8 lg:px-14 py-10 sm:py-16">
      <div className="max-w-[1380px] mx-auto space-y-16">
        <EditorialBreadcrumbs
          items={[
            { label: 'Himalayan Dispatch', href: HD_ROUTES.root },
            { label: 'Edition Archive', href: HD_ROUTES.archive },
            {
              label:
                'Monograph 19 · Independent Gurez–Tulail Environmental & Disaster-Governance Audit',
            },
          ]}
        />

        {/* Monumental Monograph & Regional Audit Header */}
        <header
          className="border-b pb-12 space-y-6"
          style={{ borderColor: 'var(--hd-rule-strong)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="hd-kicker">
              {GUREZ_AVALANCHE_FLAGSHIP_SPEC.monographLabel} &nbsp;·&nbsp; RESEARCH UPDATE:{' '}
              {GUREZ_AVALANCHE_FLAGSHIP_SPEC.researchUpdateDate.toUpperCase()}
            </span>
            <span className="hd-folio-meta">
              8 AUDIT PILLARS · 17 INSTITUTIONS · 12 PRIORITY RTI FILINGS
            </span>
          </div>

          <h1
            className="hd-font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[0.98]"
            style={{ color: 'var(--hd-fg)' }}
          >
            {GUREZ_AVALANCHE_FLAGSHIP_SPEC.title}
          </h1>

          <p
            className="hd-font-display text-2xl sm:text-3xl italic max-w-5xl leading-snug"
            style={{ color: 'var(--hd-copper)' }}
          >
            {GUREZ_AVALANCHE_FLAGSHIP_SPEC.subtitle}
          </p>

          <p
            className="hd-font-body text-base sm:text-lg leading-relaxed max-w-4xl"
            style={{ color: 'var(--hd-fg-secondary)' }}
          >
            {GUREZ_AVALANCHE_FLAGSHIP_SPEC.standfirst}
          </p>

          {/* 4 Hero Audit Metrics */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y"
            style={{ borderColor: 'var(--hd-rule)' }}
          >
            {GUREZ_AVALANCHE_FLAGSHIP_SPEC.heroStats.map((st) => (
              <div key={st.label} className="space-y-1">
                <div
                  className="hd-font-display text-4xl sm:text-5xl font-semibold"
                  style={{ color: 'var(--hd-fg)' }}
                >
                  {st.value}
                </div>
                <div className="hd-folio-meta">{st.label}</div>
              </div>
            ))}
          </div>

          {/* Adopted Editorial Audit Recommendation & Evidentiary Boundaries */}
          <div
            className="p-5 border-l-2 space-y-2.5 text-xs sm:text-sm hd-font-body leading-relaxed"
            style={{
              borderColor: 'var(--hd-copper)',
              backgroundColor: 'var(--hd-bg-elevated)',
              color: 'var(--hd-fg-secondary)',
            }}
          >
            <p>{GUREZ_AVALANCHE_FLAGSHIP_SPEC.editorialAuditRecommendation}</p>
            <p>{GUREZ_AVALANCHE_FLAGSHIP_SPEC.evidentiaryDisciplineDisclosure}</p>
            <p>{GUREZ_AVALANCHE_FLAGSHIP_SPEC.researchLimitationsDisclosure}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="space-y-1">
              <p className="hd-folio-meta">
                BY {GUREZ_AVALANCHE_FLAGSHIP_SPEC.proposedByline}
              </p>
              <p className="hd-folio-meta">
                {GUREZ_AVALANCHE_FLAGSHIP_SPEC.extendedGeography}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={HD_ROUTES.issueArticle(
                  'volume-01-issue-01',
                  GUREZ_AVALANCHE_FLAGSHIP_SPEC.storySlug
                )}
                className="hd-font-sans inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-[#F2EFE7]"
                style={{ backgroundColor: '#8C3125' }}
              >
                <span>Read Complete 16-Chapter Longform Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <KewContentShare
                variant="editorial-button"
                label="Share This Monograph"
                title={`${GUREZ_AVALANCHE_FLAGSHIP_SPEC.title} — ${GUREZ_AVALANCHE_FLAGSHIP_SPEC.monographLabel} | Himalayan Dispatch`}
                description={GUREZ_AVALANCHE_FLAGSHIP_SPEC.subtitle}
                canonicalPath={canonicalPath}
                editionStatus="archived"
                isPublished
              />

              <a
                href={toKewPlatformUrl('/hazard-intelligence/avalanches')}
                className="hd-font-sans inline-flex items-center gap-2 px-5 py-3 border text-xs font-semibold tracking-[0.18em] uppercase"
                style={{
                  borderColor: 'var(--hd-copper)',
                  color: 'var(--hd-copper)',
                }}
              >
                <span>Open KEW Avalanche Observatory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </header>

        {/* Interactive 4-Tab Regional Audit Workbench */}
        <GurezAvalancheAuditWorkbench showMonographLink={false} />

        {/* Settlement Baseline + KEW Matched-Boundary Satellite Reprocessing Protocol */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div
            className="lg:col-span-6 p-6 border space-y-4"
            style={{
              borderColor: 'var(--hd-rule-strong)',
              backgroundColor: 'var(--hd-bg-elevated)',
            }}
          >
            <span className="hd-kicker">
              PRIMARY SETTLEMENT BASELINE · GUND GUL SHEIKH (GG SHEIKH)
            </span>
            <h2
              className="hd-font-display text-2xl sm:text-3xl font-semibold"
              style={{ color: 'var(--hd-fg)' }}
            >
              Census Code 002721 · Buglinder-A Panchayat · ~2,400 Metres
            </h2>
            <dl className="divide-y text-xs sm:text-sm" style={{ borderColor: 'var(--hd-rule)' }}>
              {GG_SHEIKH_SETTLEMENT_PROFILE.rows.map(([k, v]) => (
                <div key={k} className="py-2.5 flex justify-between gap-4">
                  <dt className="font-semibold">{k}</dt>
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
              className="text-xs italic hd-font-body pt-2"
              style={{ color: 'var(--hd-fg-muted)' }}
            >
              {GG_SHEIKH_SETTLEMENT_PROFILE.demographicCaveat}
            </p>
          </div>

          <div
            className="lg:col-span-6 p-6 border space-y-4"
            style={{
              borderColor: 'var(--hd-rule-strong)',
              backgroundColor: 'var(--hd-bg-elevated)',
            }}
          >
            <span className="hd-kicker">
              REMOTE-SENSING PROTOCOL · RESOLVING THE −197.29 KM² THESIS GAP
            </span>
            <h2
              className="hd-font-display text-2xl sm:text-3xl font-semibold"
              style={{ color: 'var(--hd-fg)' }}
            >
              2016–2026 Catchment Reprocessing Mandate
            </h2>
            <p
              className="hd-font-body text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--hd-fg-secondary)' }}
            >
              {GUREZ_THESIS_LULC_AUDIT.qualitativeValue}
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm hd-font-body">
              {GUREZ_THESIS_LULC_AUDIT.kewReprocessingProtocol.map((step) => (
                <li
                  key={step}
                  className="p-3 border leading-relaxed"
                  style={{
                    borderColor: 'var(--hd-rule)',
                    backgroundColor: 'var(--hd-bg)',
                    color: 'var(--hd-fg-secondary)',
                  }}
                >
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Decadal Historical Ledger (1977–2027) + December Snow Episode */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div
            className="lg:col-span-7 p-6 border space-y-4"
            style={{
              borderColor: 'var(--hd-rule-strong)',
              backgroundColor: 'var(--hd-bg-elevated)',
            }}
          >
            <span className="hd-kicker">
              HALF A CENTURY OF DOCUMENTED HAZARD HISTORY (1977–2027)
            </span>
            <div
              className="divide-y max-h-[460px] overflow-y-auto pr-2 text-xs sm:text-sm"
              style={{ borderColor: 'var(--hd-rule)' }}
            >
              {GUREZ_DECADAL_CHRONOLOGY_ROWS.map(([yr, desc]) => (
                <div key={yr} className="py-2.5 space-y-1">
                  <div
                    className="hd-font-display text-lg font-semibold"
                    style={{ color: 'var(--hd-copper)' }}
                  >
                    {yr}
                  </div>
                  <p
                    className="hd-font-body leading-relaxed"
                    style={{ color: 'var(--hd-fg-secondary)' }}
                  >
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="lg:col-span-5 p-6 border space-y-4"
            style={{
              borderColor: 'var(--hd-rule-strong)',
              backgroundColor: 'var(--hd-bg-elevated)',
            }}
          >
            <span className="hd-kicker">
              SNOW ACCUMULATION &amp; DISCOVERY WINDOW (DEC 24 – JAN 1)
            </span>
            <div className="divide-y text-xs" style={{ borderColor: 'var(--hd-rule)' }}>
              {GUREZ_SNOW_EPISODE_RECONSTRUCTION_ROWS.map(([dt, ev]) => (
                <div key={dt} className="py-2.5 space-y-0.5">
                  <div className="font-semibold" style={{ color: 'var(--hd-fg)' }}>
                    {dt}
                  </div>
                  <p
                    className="hd-font-body leading-relaxed"
                    style={{ color: 'var(--hd-fg-secondary)' }}
                  >
                    {ev}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="pt-3 border-t space-y-2"
              style={{ borderColor: 'var(--hd-rule)' }}
            >
              <span className="hd-kicker">FIVE LANDMARK ARCHIVED REPORTS</span>
              <ul
                className="space-y-1.5 text-xs hd-font-body"
                style={{ color: 'var(--hd-fg-secondary)' }}
              >
                {GUREZ_LANDMARK_ARTICLES_5.map((art) => (
                  <li key={art}>• {art}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Closing Regional Audit Commitment */}
        <section
          className="p-6 sm:p-10 border space-y-4"
          style={{
            borderColor: 'var(--hd-copper)',
            backgroundColor: 'var(--hd-bg-elevated)',
          }}
        >
          <span className="hd-kicker">
            PERMANENT REGIONAL AUDIT CHARTER · {GUREZ_TULAIL_REGIONAL_AUDIT_PILLARS_8.length}{' '}
            INTERDISCIPLINARY PILLARS
          </span>
          <blockquote
            className="hd-font-display text-2xl sm:text-4xl italic leading-snug"
            style={{ color: 'var(--hd-fg)' }}
          >
            “{GUREZ_AVALANCHE_FLAGSHIP_SPEC.closingQuestion}”
          </blockquote>
          <div className="pt-2">
            <Link
              href={HD_ROUTES.issueArticle(
                'volume-01-issue-01',
                GUREZ_AVALANCHE_FLAGSHIP_SPEC.storySlug
              )}
              className="hd-kicker inline-flex items-center gap-2 underline underline-offset-4"
            >
              <span>
                Return to the Complete 16-Chapter Longform Investigation (Chapters I–XVI)
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
