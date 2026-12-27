import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FileText,
  ShieldCheck,
  Database,
  Globe,
  Mail,
  ExternalLink,
  BookOpen,
  Scale,
  Radio,
  MapPin,
} from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { CANONICAL_SITE_URL, KEW_IDENTITY } from '@/lib/seo/entity-identity';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { buildBreadcrumbJsonLd } from '@/lib/seo/structured-data';
import { PLATFORM_METRICS } from '@/data/platform-metrics';
import {
  CANONICAL_DISTRICTS,
  CANONICAL_SUBREGIONS,
  VERIFIED_WESTERN_HIMALAYAN_RAMSAR_SITES,
} from '@/data/geographic-registry';
import { waterQualitySites } from '@/data/water-systems';
import { ENVIRONMENTAL_CASES_DATA } from '@/data/environmental-pil';
import { DATASET_LICENSE_POLICIES } from '@/data/dataset-licensing-registry';
import { AUTHORITATIVE_SOURCE_CONNECTORS } from '@/data/authoritative-source-connectors';
import { PressCopySnippetButton } from './PressCopySnippetButton';

export const metadata: Metadata = getStaticRouteMetadata('/press');

export default function PressAndMediaKitPage() {
  const tier1PilRecords = ENVIRONMENTAL_CASES_DATA.filter(
    (c) => c.verificationTier === 'TIER_1_AUTHENTICATED'
  );
  const ccByNc = DATASET_LICENSE_POLICIES['CC-BY-NC-4.0'];
  const liveConnectors = AUTHORITATIVE_SOURCE_CONNECTORS.filter(
    (c) => c.operationalStatus === 'operational_live'
  );

  const headlineStats = [
    {
      label: PLATFORM_METRICS.subregionsCount.displayLabel,
      value: PLATFORM_METRICS.subregionsCount.formattedValue,
      note: PLATFORM_METRICS.subregionsCount.geographicScope,
    },
    {
      label: PLATFORM_METRICS.operationalDistrictsCount.displayLabel,
      value: PLATFORM_METRICS.operationalDistrictsCount.formattedValue,
      note: '10 Kashmir Valley · 10 Jammu · 2 Ladakh · 10 AJ&K · 14 Gilgit-Baltistan (tehsils such as Pampore nested under parent Pulwama District)',
    },
    {
      label: PLATFORM_METRICS.mappedWaterbodiesCount.displayLabel,
      value: PLATFORM_METRICS.mappedWaterbodiesCount.formattedValue,
      note: `Plus ${PLATFORM_METRICS.nwiaTotalWetlandAreaHa.formattedValue} ISRO SAC NWIA (2011) J&K + Ladakh baseline wetland area`,
    },
    {
      label: PLATFORM_METRICS.ramsarWetlandsCount.displayLabel,
      value: PLATFORM_METRICS.ramsarWetlandsCount.formattedValue,
      note: 'RSIS Verified: Wular #461, Tsomoriri #1213, Hokera #1570, Surinsar-Mansar #1573, Tso Kar #2443, Shallbugh #2488, Hygam #2496',
    },
    {
      label: 'Archival Water Quality Station Baselines',
      value: String(waterQualitySites.length),
      note: 'Published APHA physicochemical station profiles (pH, DO, BOD, conductivity, turbidity); distinct from physical live hardware sensors',
    },
    {
      label: PLATFORM_METRICS.verifiedSpeciesProfilesCount.displayLabel,
      value: PLATFORM_METRICS.verifiedSpeciesProfilesCount.formattedValue,
      note: '111 Mammals · 46 Avifauna · 54 Freshwater Fish · 28 Reference Flora (sensitive CR/EN coordinates masked >=10 km)',
    },
    {
      label: PLATFORM_METRICS.protectedAreasVerifiedCount.displayLabel,
      value: PLATFORM_METRICS.protectedAreasVerifiedCount.formattedValue,
      note: 'National Parks, Wildlife Sanctuaries & Conservation/Wetland Reserves across the 5 Western Himalayan subregions',
    },
    {
      label: PLATFORM_METRICS.canonicalInvestigationsCount.displayLabel,
      value: PLATFORM_METRICS.canonicalInvestigationsCount.formattedValue,
      note: '2 published Desk-Verified Canonical Records (KEW-INV-0001, KEW-INV-0002), 3 Active, 22 Scoping, 26 Proposed Charters',
    },
    {
      label: PLATFORM_METRICS.sectoralDossiersCount.displayLabel,
      value: PLATFORM_METRICS.sectoralDossiersCount.formattedValue,
      note: 'Desk-synthesized environmental assessments across 23 sectors',
    },
    {
      label: 'Tier-1 Authenticated Environmental PIL Orders',
      value: String(tier1PilRecords.length),
      note: 'Verified court orders (TIER_1_AUTHENTICATED); pending corroboration dockets remain strictly separated',
    },
    {
      label: PLATFORM_METRICS.verifiedRiverBasinsCount.displayLabel,
      value: PLATFORM_METRICS.verifiedRiverBasinsCount.formattedValue,
      note: PLATFORM_METRICS.verifiedRiverBasinsCount.geographicScope,
    },
    {
      label: PLATFORM_METRICS.kewOwnedPhysicalSensorsCount.displayLabel,
      value: PLATFORM_METRICS.kewOwnedPhysicalSensorsCount.formattedValue,
      note: 'Zero KEW-owned physical field sensors; live feeds aggregate public scientific APIs (Open-Meteo, Copernicus, USGS, AirGradient, NDMA SACHET)',
    },
  ];

  const regionalStoryAngles = [
    {
      region: 'Kashmir Valley (10 Operational Districts)',
      title: 'Dal Lake Mechanical Dredging, CAG Audits & Limnological Baselines (KEW-INV-0001)',
      summary:
        'Desk-verified synthesis examining mechanical dredging interventions, macrophyte ecology, nutrient loading, and statutory audit records across Dal Lake.',
      href: '/environmental-investigations/reports/dal-lake-mechanical-dredging-ecological-defences',
      urlDisplay: `${CANONICAL_SITE_URL}/environmental-investigations/reports/dal-lake-mechanical-dredging-ecological-defences`,
    },
    {
      region: 'Kashmir Valley — Pulwama & Budgam Districts',
      title: 'Pleistocene Karewa Excavation Across Pulwama District (including Pampore Karewas) & Budgam District',
      summary:
        'Multi-decadal land-use and earth-observation tracking of Karewa plateau clay extraction, saffron agro-ecology vulnerability, and floodplain hydrology.',
      href: '/earth-human-impact',
      urlDisplay: `${CANONICAL_SITE_URL}/earth-human-impact`,
    },
    {
      region: 'All 6 Synoptic Sectors (31 Monitoring Corridors)',
      title: 'Multi-Model Western Disturbances Telemetry & Zoji La Cryosphere Hindcast',
      summary:
        '30°E–75°E 300 hPa vorticity tracking, 168-hour ECMWF IFS / NOAA GFS / DWD ICON ensemble forecasts, and archived NWP run verification separating Zoji La Saddle (3,515 m DEM) from Sonamarg valley floor (2,785 m DEM).',
      href: '/hazard-intelligence/atmospheric-systems/western-disturbances',
      urlDisplay: `${CANONICAL_SITE_URL}/hazard-intelligence/atmospheric-systems/western-disturbances`,
    },
    {
      region: 'Ladakh, Kashmir & Karakoram Cryosphere',
      title: 'GLOF Susceptibility, Kolahoi Glacier Recession & High-Altitude Ramsar Wetlands (Tsomoriri #1213 & Tso Kar #2443)',
      summary:
        'Moraine-dammed glacial lake hazard screening, freeze-thaw thermal diagnostics, and RSIS-verified high-altitude wetland baselines across Leh and Kargil.',
      href: '/hazard-intelligence/glofs',
      urlDisplay: `${CANONICAL_SITE_URL}/hazard-intelligence/glofs`,
    },
    {
      region: 'Jammu Region, AJ&K & Transboundary Basins',
      title: 'Tawi, Chenab & Jhelum Sub-Basin Multi-Hazard Screening & District Ecological Profiles',
      summary:
        'District-level air quality (modeled CAMS & community optical PM2.5), GloFAS v4 river discharge trends, riverbed extraction stressors, and slope-stability screening.',
      href: '/districts',
      urlDisplay: `${CANONICAL_SITE_URL}/districts`,
    },
    {
      region: 'Academic Symposia & Environmental Law Clinics',
      title: 'Scientific Webinars, Conferences & Tier-1 Authenticated Environmental PIL Orders',
      summary:
        'Open scientific symposia (/webinars & /webinars/conferences) and court-verified environmental PIL orders across Western Himalayan jurisdictions.',
      href: '/webinars',
      urlDisplay: `${CANONICAL_SITE_URL}/webinars · ${CANONICAL_SITE_URL}/resources/environmental-pil`,
    },
  ];

  const standardPressAttribution = `Source: Kashmir EcoWatch Western Himalayan (${CANONICAL_SITE_URL}; DOI: 10.5281/zenodo.25684817; Wikidata: Q143154527), licensed under CC BY-NC 4.0 (Non-Commercial).`;
  const apaCitation = `Kashmir EcoWatch. (2026). Kashmir EcoWatch (KEW): Integrated Environmental Intelligence, Satellite Change-Detection, and Ecological Synthesis Architecture for the Western Himalayas (KEW-WP-2026-001). Zenodo. https://doi.org/10.5281/zenodo.25684817`;
  const bibtexCitation = `@techreport{kashmir_ecowatch_2026,
  author       = {{Kashmir EcoWatch}},
  title        = {Kashmir EcoWatch (KEW): Integrated Environmental Intelligence, Satellite Change-Detection, and Ecological Synthesis Architecture for the Western Himalayas (KEW-WP-2026-001)},
  institution  = {Kashmir EcoWatch Western Himalayan},
  publisher    = {Zenodo},
  year         = {2026},
  doi          = {10.5281/zenodo.25684817},
  url          = {https://doi.org/10.5281/zenodo.25684817},
  note         = {Portal: ${CANONICAL_SITE_URL}/ · Historical origins in Environment Service Research Organization (ESRO, 1999-2001); revived 2026. Licensed under CC BY-NC 4.0.}
}`;

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${CANONICAL_SITE_URL}/press#webpage`,
        url: `${CANONICAL_SITE_URL}/press`,
        name: 'Press & Media Kit — Kashmir EcoWatch Western Himalayan',
        description:
          'Official press fact sheet, provenance register, verified regional baselines, and academic/media citation guide for Kashmir EcoWatch Western Himalayan.',
        isPartOf: { '@id': KEW_IDENTITY.websiteId },
        about: { '@id': KEW_IDENTITY.entityId },
        publisher: { '@id': KEW_IDENTITY.entityId },
      },
      buildBreadcrumbJsonLd(
        [
          { label: 'Home', href: '/' },
          { label: 'Press & Media Kit' },
        ],
        '/press'
      ),
    ],
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <JsonLd id="kew-press-kit-jsonld" data={pageJsonLd} />

      {/* Header Banner */}
      <section className="border-b border-white/10 bg-gradient-to-b from-emerald-950/35 via-slate-950 to-slate-950 pt-12 pb-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300">
            <FileText className="w-3.5 h-3.5" />
            <span>Official Institutional Fact Sheet &amp; Citation Reference</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Press, Media &amp; Academic Citation Kit
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-4xl leading-relaxed">
            Verified regional baseline metrics, canonical research URLs, upstream data provenance disclosures, and{' '}
            <strong className="text-white">CC BY-NC 4.0</strong> attribution templates for journalists, university faculty, students, and policy researchers covering{' '}
            <strong className="text-emerald-300">{KEW_IDENTITY.extendedName}</strong> (tracing its historical origins to the{' '}
            <Link
              href="/about/our-origins"
              className="text-emerald-300 hover:text-emerald-200 underline decoration-emerald-400/50 underline-offset-4 font-medium transition-colors"
            >
              {KEW_IDENTITY.historicalPredecessor}
            </Link>
            , {KEW_IDENTITY.historicalOriginsPeriod}, revived {KEW_IDENTITY.institutionalRevivalYear}).
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              <a href={`mailto:${KEW_IDENTITY.contactEmail}`} className="text-emerald-300 hover:underline">
                {KEW_IDENTITY.contactEmail}
              </a>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>
                {KEW_IDENTITY.headquartersLocality}, {KEW_IDENTITY.headquartersRegion}, {KEW_IDENTITY.headquartersCountry}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-teal-400" />
              <span>Canonical Domain: {CANONICAL_SITE_URL}</span>
            </span>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl space-y-12 mt-10">
        {/* 1. Verified Headline Counters (Resolved Dynamically from PLATFORM_METRICS) */}
        <section aria-labelledby="verified-metrics-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Single-Source Provenance Registry
              </span>
              <h2 id="verified-metrics-heading" className="text-xl sm:text-2xl font-bold text-white mt-1">
                Verified Platform Scope &amp; Regional Baselines
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Resolved dynamically from src/data/platform-metrics.ts
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {headlineStats.map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono">
                    {stat.value}
                  </div>
                  <div className="text-sm font-bold text-white mt-1">{stat.label}</div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Copy-Ready Attribution & Academic Citations */}
        <section aria-labelledby="citation-templates-heading" className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Journalism &amp; Academic Attribution
            </span>
            <h2 id="citation-templates-heading" className="text-xl sm:text-2xl font-bold text-white mt-1">
              One-Click Media &amp; Scholarly Citation Formats
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase text-emerald-400">Newspaper / Digital Media Line</div>
                <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono bg-slate-950 p-3 rounded-xl border border-white/5">
                  {standardPressAttribution}
                </pre>
              </div>
              <div>
                <PressCopySnippetButton text={standardPressAttribution} label="Copy Press Credit" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase text-sky-400">APA 7th Edition Citation</div>
                <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono bg-slate-950 p-3 rounded-xl border border-white/5">
                  {apaCitation}
                </pre>
              </div>
              <div>
                <PressCopySnippetButton text={apaCitation} label="Copy APA Citation" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase text-purple-400">BibTeX Entry (LaTeX / Zotero)</div>
                <pre className="text-[11px] text-slate-200 whitespace-pre-wrap font-mono bg-slate-950 p-3 rounded-xl border border-white/5 overflow-x-auto">
                  {bibtexCitation}
                </pre>
              </div>
              <div>
                <PressCopySnippetButton text={bibtexCitation} label="Copy BibTeX" />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Canonical Regional Story & Academic Resource Directory */}
        <section aria-labelledby="story-links-heading" className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
              Verified Canonical Links
            </span>
            <h2 id="story-links-heading" className="text-xl sm:text-2xl font-bold text-white mt-1">
              Flagship Regional Briefing &amp; Syllabus Links
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {regionalStoryAngles.map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono text-emerald-400">{item.region}</span>
                  <h3 className="text-base font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                </div>
                <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-sky-200"
                  >
                    <span>Open Verified Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <PressCopySnippetButton text={`${CANONICAL_SITE_URL}${item.href}`} label="Copy URL" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Official 7 Ramsar Sites & 5 Subregion District Matrix */}
        <section aria-labelledby="geography-table-heading" className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Statutory Geographic &amp; Ramsar Reference
            </span>
            <h2 id="geography-table-heading" className="text-xl sm:text-2xl font-bold text-white mt-1">
              Official 7 Ramsar Wetlands &amp; 46 Operational Districts
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase text-slate-400">
                  <th className="py-2 pr-3">RSIS #</th>
                  <th className="py-2 px-2">Official Ramsar Name</th>
                  <th className="py-2 px-2">Subregion &amp; District(s)</th>
                  <th className="py-2 px-2">Designated Area</th>
                  <th className="py-2 pl-2">Elevation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {VERIFIED_WESTERN_HIMALAYAN_RAMSAR_SITES.map((site) => (
                  <tr key={site.ramsarSiteNumber}>
                    <td className="py-2 pr-3 font-mono font-bold text-emerald-300">#{site.ramsarSiteNumber}</td>
                    <td className="py-2 px-2 font-semibold text-white">{site.officialRsisName}</td>
                    <td className="py-2 px-2 text-slate-300">
                      {site.subregion} ({site.districts.join(', ')})
                    </td>
                    <td className="py-2 px-2 font-mono text-slate-200">{site.designatedAreaHa.toLocaleString()} ha</td>
                    <td className="py-2 pl-2 font-mono text-slate-300">{site.elevationM} m ASL</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {CANONICAL_SUBREGIONS.map((sr) => {
              const dists = CANONICAL_DISTRICTS.filter((d) => d.subregion === sr.name);
              return (
                <div key={sr.name} className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">{sr.name}</h3>
                    <span className="text-xs font-mono text-emerald-300">{dists.length} districts</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {dists.map((d) => d.name).join(' · ')}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Scientific Provenance, 0 Hardware Sensor Disclosure & CC BY-NC 4.0 Licensing */}
        <section aria-labelledby="provenance-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/75 border border-emerald-500/25 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Radio className="w-4 h-4" />
              <span>Telemetry &amp; Satellite Provenance Disclosure</span>
            </div>
            <h2 id="provenance-heading" className="text-lg font-bold text-white">
              External Public Scientific Feeds ({PLATFORM_METRICS.kewOwnedPhysicalSensorsCount.formattedValue} KEW Hardware Sensors)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Kashmir EcoWatch operates <strong className="text-white">0 physical field sensors or wildlife collars</strong>. All real-time and near-real-time environmental modules ingest and validate public scientific feeds including{' '}
              {liveConnectors.map((c) => c.providerName).join('; ')}. Fine-scale coordinates of Critically Endangered and poaching-vulnerable species remain masked to{' '}
              <strong className="text-white">&ge;10 km / district grids</strong> under IUCN Sensitive Data Guidelines.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 text-xs">
              <Link href="/about/methodology" className="text-emerald-300 hover:underline font-semibold inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> Methodology
              </Link>
              <Link href="/about/data-sources" className="text-sky-300 hover:underline font-semibold inline-flex items-center gap-1">
                <Database className="w-3.5 h-3.5" /> Data Sources
              </Link>
              <Link href="/open-data" className="text-teal-300 hover:underline font-semibold inline-flex items-center gap-1">
                <Scale className="w-3.5 h-3.5" /> Open Data Catalog
              </Link>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/75 border border-sky-500/25 space-y-3">
            <div className="flex items-center gap-2 text-sky-300 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Licensing, Brand Emblem &amp; Institutional Governance</span>
            </div>
            <h2 className="text-lg font-bold text-white">{ccByNc.shortBadge}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{ccByNc.summary}</p>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-white">Official Organizational Emblem &amp; Media Inquiries</div>
                <div className="text-slate-400 font-mono mt-0.5">
                  Logo Asset: {CANONICAL_SITE_URL}{KEW_IDENTITY.logoPath} · Contact: {KEW_IDENTITY.contactEmail}
                </div>
              </div>
              <a
                href={KEW_IDENTITY.logoPath}
                download
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold shrink-0"
              >
                Download Logo
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
