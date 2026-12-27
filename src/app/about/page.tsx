'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Heading } from '@/components/common/Heading';
import { PLATFORM_METRICS } from '@/data/platform-metrics';
import {
  Shield, Database, Users, Globe, BookOpen, Map,
  CheckCircle2, ArrowRight, Activity, Droplets, Mountain,
  Sparkles, Compass, Layers, Eye, Cpu, Award, GraduationCap,
  ExternalLink, Heart, AlertTriangle, FileText, ChevronRight,
  Flame, Wind, HelpCircle, Binary, Landmark, Building2, Trees
} from 'lucide-react';

export default function AboutPage() {
  const [activeModuleTab, setActiveModuleTab] = useState<'biodiversity' | 'water' | 'hazards' | 'monitoring' | 'phenology' | 'stewardship'>('biodiversity');

  // Core Vital Statistics — Resolved from centralized PLATFORM_METRICS registry
  const macroStats = [
    { value: `${PLATFORM_METRICS.subregionsCount.formattedValue} / ${PLATFORM_METRICS.operationalDistrictsCount.formattedValue}`, label: 'Subregions & Districts', sub: '5 Western Himalayan subregions · 46 districts', icon: Map, color: 'text-emerald-400' },
    { value: PLATFORM_METRICS.verifiedSpeciesProfilesCount.formattedValue, label: 'Verified Species Profiles', sub: 'Taxonomically audited reference checklist', icon: Mountain, color: 'text-sky-400' },
    { value: PLATFORM_METRICS.mappedWaterbodiesCount.formattedValue, label: 'Mapped Waterbodies', sub: `${PLATFORM_METRICS.ramsarWetlandsCount.formattedValue} designated Ramsar sites + 546 basins`, icon: Droplets, color: 'text-rose-400' },
    { value: PLATFORM_METRICS.protectedAreasVerifiedCount.formattedValue, label: 'Verified Protected Areas', sub: `${PLATFORM_METRICS.ramsarWetlandsCount.formattedValue} Ramsar wetlands & statutory reserves`, icon: Shield, color: 'text-amber-400' },
    { value: '19 / 24', label: 'Research & EIAI Frameworks', sub: '19-stage sectoral · 24-section EIAI template', icon: Cpu, color: 'text-purple-400' },
    { value: 'CC BY-NC 4.0', label: 'Non-Commercial Open License', sub: 'KEW syntheses · third-party rights retained', icon: Globe, color: 'text-teal-400' },
  ];

  // The 4 Fundamental Pillars
  const pillars = [
    {
      icon: Shield,
      title: 'Ecological Integrity',
      description: 'Preserving the fragile Western Himalayan biosphere through peer-validated empirical observation, ground-truthed sensor telemetry, and community stewardship.',
      color: 'from-emerald-500/20 to-teal-500/20',
      borderColor: 'border-emerald-500/30',
      textColor: 'text-emerald-400',
      tag: 'Core Ethos'
    },
    {
      icon: Database,
      title: 'Open Science & Provenance',
      description: 'Every dataset, geospatial layer, indicator calculation, and algorithmic transformation is open, fully auditable, and academically citable under FAIR principles.',
      color: 'from-blue-500/20 to-indigo-500/20',
      borderColor: 'border-blue-500/30',
      textColor: 'text-blue-400',
      tag: 'FAIR Data'
    },
    {
      icon: Users,
      title: 'Community-Led Evidence',
      description: 'Local knowledge, indigenous phenological memory, and citizen sightings are treated as first-class empirical data, rigorously corroborated alongside satellite passes.',
      color: 'from-amber-500/20 to-orange-500/20',
      borderColor: 'border-amber-500/30',
      textColor: 'text-amber-400',
      tag: 'Citizen Science'
    },
    {
      icon: Globe,
      title: 'Global Framework Interlock',
      description: 'Threading micro-watershed and district-level metrics directly into UN Sustainable Development Goals (SDG 6, 11, 13, 15), Sendai DRR, and Kunming-Montreal targets.',
      color: 'from-purple-500/20 to-pink-500/20',
      borderColor: 'border-purple-500/30',
      textColor: 'text-purple-400',
      tag: 'UN Standards'
    }
  ];

  // Core Modules Data
  const modulesData = {
    biodiversity: {
      title: 'Biodiversity & Species Intelligence',
      badge: `${PLATFORM_METRICS.verifiedSpeciesProfilesCount.formattedValue} Verified Species Profiles`,
      desc: 'A curated taxonomic reference directory for the Western Himalayan biodiversity hotspot, tracking verified mammals, avifauna, freshwater fish, and threatened vascular flora across elevation gradients.',
      features: [
        'Avian migration flyways & waterbird baselines across Wular, Hokersar, Shallabugh & Hygam',
        'Mammalian range envelopes including Snow Leopard, Hangul (Cervus hanglu hanglu), and Himalayan Brown Bear',
        'Endemic medicinal flora catalogued with IUCN Red List conservation statuses & anti-poaching GPS masking',
        'Cold-water ichthyofauna baselines across Jhelum, Indus, Chenab, Lidder, and Sind drainages'
      ],
      link: '/biodiversity',
      linkText: 'Explore Biodiversity Module'
    },
    water: {
      title: 'Hydrology & Cryosphere Systems',
      badge: `${PLATFORM_METRICS.mappedWaterbodiesCount.formattedValue} Cataloged Waterbodies · ${PLATFORM_METRICS.ramsarWetlandsCount.formattedValue} Ramsar Sites`,
      desc: 'Hydro-ecological baselines of trans-Himalayan aquifers, glacial lakes, Jhelum and Upper Indus tributaries, 28 verified river sub-basins, and 7 designated Ramsar wetland ecosystems.',
      features: [
        'ISRO SAC National Wetland Inventory (NWIA 2011) hydro-morphological baselines (391,501 ha across J&K & Ladakh)',
        'Glacial lake outburst flood (GLOF) susceptibility and Western Himalayan cryosphere retreat syntheses',
        'Karst and alluvial spring-shed inventories and rural potable aquifer vulnerability profiles',
        'Published limnological benchmarks: Dissolved Oxygen, BOD, COD, and Carlson TSI diagnostics'
      ],
      link: '/water-systems',
      linkText: 'Explore Water Systems'
    },
    hazards: {
      title: 'Hazard & Early Warning Intelligence',
      badge: 'External Agency & Gridded NWP Feeds',
      desc: 'Multi-hazard situational synthesis aggregating external space-agency thermal detections, USGS/EMSC/NCS seismic catalogs, and Open-Meteo/ECMWF gridded numerical weather models (0 KEW-owned physical field stations).',
      features: [
        'NASA FIRMS satellite-detected thermal anomalies and forest fire corridor history',
        'USGS / EMSC / NCS seismic event feeds across the Western Himalayan fault belt',
        'Winter avalanche path mapping with terrain aspect and gridded snowpack indicators',
        'Hydrological flood screening driven by GloFAS / Open-Meteo precipitation models'
      ],
      link: '/hazard-intelligence',
      linkText: 'Open Hazard Intelligence'
    },
    monitoring: {
      title: 'Environmental & Pollution Monitoring',
      badge: `${PLATFORM_METRICS.operationalDistrictsCount.formattedValue} Operational Districts (${PLATFORM_METRICS.subregionsCount.formattedValue} Subregions)`,
      desc: 'Documentary and gridded observation of anthropogenic stressors across 5 Western Himalayan subregions, synthesizing statutory audit reports, satellite indices, and community air monitors.',
      features: [
        'Gridded CAMS atmospheric PM2.5/PM10 estimates & AirGradient community monitors',
        'Municipal solid waste dumping site documentation and legacy landfill audits',
        'Sewage Treatment Plant (STP) statutory design capacity vs. CAG audit utilization baselines',
        'Biomedical waste rules compliance and brick-kiln plume dispersion syntheses'
      ],
      link: '/environmental-monitoring',
      linkText: 'Access Monitoring Dashboards'
    },
    phenology: {
      title: 'Seasonal Ecology & Earth Systems',
      badge: 'Phenological Calendars',
      desc: 'Mapping seasonal biological rhythms against climatic shifts to monitor how warming winters, erratic snowfalls, and shifted springs affect Himalayan ecosystems.',
      features: [
        'Wildflower and alpine meadow bloom window chronologies (Gulmarg, Sonamarg, Sinthan)',
        'Pollinator active windows and commercial apple orchard bloom synchrony',
        'Transhumant nomadic shepherd migratory trail calendars (Gaddi, Bakarwal)',
        'Wintering waterfowl arrival and departure shifts across Kashmir wetlands'
      ],
      link: '/seasonal-ecology',
      linkText: 'View Seasonal Calendars'
    },
    stewardship: {
      title: 'Citizen Science & Public Stewardship',
      badge: 'Public Impact Engine',
      desc: 'Empowering local foresters, youth, students, and mountaineers to record real-world ground truth, bridging high-orbit satellite data with on-the-ground reality.',
      features: [
        'Crowdsourced geolocated wildlife sightings with sensitivity masking for poaching prevention',
        'Direct reporting portal for illegal encroachments, timber cutting, and riverbed mining',
        'Registry of 50+ grassroots environmental NGOs working across Jammu & Kashmir',
        'Open dataset repositories for university researchers, journalists, and policy makers'
      ],
      link: '/citizen-science',
      linkText: 'Join Citizen Science Network'
    }
  };

  // 8-Stage Pipeline
  const pipelineSteps = [
    { step: '01', title: 'Data Ingestion', desc: 'Continuous automated ingestion from satellites (Sentinel, Landsat), USGS, NASA FIRMS, and verified sensor APIs.', color: 'from-blue-500 to-cyan-500' },
    { step: '02', title: 'Relevance Classification', desc: 'Algorithmic routing to specific thematic buckets: biodiversity, hydrology, hazard, or environmental monitoring.', color: 'from-cyan-500 to-teal-500' },
    { step: '03', title: 'Plausibility Check', desc: 'Geospatial bounding, elevation plausibility, timestamp consistency, and duplicate telemetry screening.', color: 'from-teal-500 to-emerald-500' },
    { step: '04', title: 'Standardization', desc: 'Harmonization against international schemas (Darwin Core for taxonomy, ISO 19115 for geospatial data).', color: 'from-emerald-500 to-green-500' },
    { step: '05', title: 'Geospatial Mapping', desc: 'Integration into interactive GIS vector layers, watershed polygon hierarchies, and district boundary maps.', color: 'from-green-500 to-amber-500' },
    { step: '06', title: 'Expert Peer Review', desc: 'Evaluation by the KEW Global Diaspora Environmental Expert Committee for sensitive species or high-impact hazards.', color: 'from-amber-500 to-orange-500' },
    { step: '07', title: 'Status Tagging', desc: 'Publication with transparent confidence badges: Verified, Institutionally Sourced, or Under Review.', color: 'from-orange-500 to-rose-500' },
    { step: '08', title: 'Living Feedback', desc: 'Continuous dynamic updating, community post-verification, and annual longitudinal retrospective audits.', color: 'from-rose-500 to-purple-500' }
  ];

  // Subpages Directory Hub
  const subpages = [
    {
      title: 'Our Origins & Legacy',
      desc: 'From the Environment Service Research Organization (1999–2001), through dormancy and NASA ARSET scientific reawakening, to Kashmir EcoWatch (2026).',
      href: '/about/our-origins',
      icon: Landmark,
      tag: 'History'
    },
    {
      title: 'Our Mission & Roadmap',
      desc: 'The strategic vision, milestone roadmap (2026–2030), and operational values governing Kashmir EcoWatch.',
      href: '/about/mission',
      icon: Compass,
      tag: 'Strategy'
    },
    {
      title: 'Founder & Leadership',
      desc: 'Biography and 25+ year credentials of Mr. Fayaz Ahmad Khan (PhD, FEMA APS, EPA, UN Certified).',
      href: '/about/founder',
      icon: Award,
      tag: 'Leadership'
    },
    {
      title: 'Executive Secretariat',
      desc: 'Institutional communications, academic engagement, government relations, research coordination, and international outreach directorate.',
      href: '/about/secretariat',
      icon: Building2,
      tag: 'Secretariat'
    },
    {
      title: 'Ecological Governance',
      desc: 'Bridging Sheikh Noor-ud-Din’s 14th-century forest ethics with 21st-century planetary boundaries and Rio frameworks.',
      href: '/about/governance',
      icon: Landmark,
      tag: 'Philosophy'
    },
    {
      title: 'Scientific Methodology',
      desc: 'Documentation of the 8-stage data validation pipeline, the 19-stage sectoral research dossier workflow (KEW-SR-2026), and the 24-section KEW-EIAI canonical investigation report template.',
      href: '/about/methodology',
      icon: BookOpen,
      tag: 'Documentation'
    },
    {
      title: 'Research Partners',
      desc: 'Academic institutions, university departments, and environmental researchers collaborating with KEW.',
      href: '/about/partners',
      icon: GraduationCap,
      tag: 'Institutions'
    },
    {
      title: 'Research Opportunities',
      desc: 'Scientific field research, ground-truthing assignments, internships, apprenticeships, fellowships, and faculty associateships.',
      href: '/research-opportunities',
      icon: Compass,
      tag: 'Capacity Building'
    },
    {
      title: 'Verification Protocols',
      desc: 'Quality assurance workflows, sensitivity masking for endangered taxa, and incident corroboration steps.',
      href: '/about/verification',
      icon: CheckCircle2,
      tag: 'Quality'
    },
    {
      title: 'Authoritative Data Sources',
      desc: 'Detailed index of satellite programs, government gazettes, NGO reports, and meteorological data providers.',
      href: '/about/data-sources',
      icon: Database,
      tag: 'Data Index'
    },
    {
      title: 'Sponsorship & Support',
      desc: 'Philanthropic backing by Dr. Kumar Foundation USA and corporate CSR stewardship by Prime Logic Solutions.',
      href: '/about/support-sponsorship',
      icon: Heart,
      tag: 'Philanthropy'
    },
    {
      title: 'Contributor Community',
      desc: 'The dedicated network of scientists, forest rangers, local photographers, and student researchers.',
      href: '/about/contributors',
      icon: Users,
      tag: 'Network'
    },
    {
      title: 'Contact & Inquiries',
      desc: 'Get in touch for institutional collaboration, media verification, data sharing, or academic access.',
      href: '/about/contact',
      icon: ExternalLink,
      tag: 'Inquiries'
    }
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* ─── Hero Surface ────────────────────────────────────────────────────────── */}
      <Heading 
        icon={<Shield className="w-5 h-5 text-emerald-400" />}
        label="Independent Environmental Intelligence Observatory · Historical Origins: 1999–2001"
        title="Western Himalayan About the Platform"
        subtitle="Kashmir EcoWatch — tracing its historical origins to the Environment Service Research Organization (ESRO, 1999–2001) and revived in 2026 — is a unified scientific observatory synthesising biodiversity, water systems, climate resilience, and hazard intelligence across the Western Himalayas."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About Kashmir EcoWatch' }
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/about/mission"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all duration-300"
            >
              <span>Our Strategic Mission</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about/founder"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white border border-white/10 hover:border-emerald-500/40 font-semibold text-sm transition-all duration-300 backdrop-blur-md"
            >
              <span>Founder Leadership</span>
              <Award className="w-4 h-4 text-emerald-400" />
            </Link>
            <Link
              href="/open-data"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/5 hover:border-white/20 font-medium text-sm transition-all duration-300"
            >
              <Database className="w-4 h-4 text-sky-400" />
              <span>Open Data Portal</span>
            </Link>
          </div>
        }
      />

      {/* ─── Macro Vitals Strip ─────────────────────────────────────────────────── */}
      <section className="relative z-10 mt-6 sm:mt-8 mb-16 container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {macroStats.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="glass-panel p-4 sm:p-5 rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md flex flex-col justify-between hover:border-emerald-500/40 transition-colors shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-2xl sm:text-3xl font-black tracking-tight ${item.color}`}>
                  {item.value}
                </span>
                <item.icon className="w-5 h-5 text-slate-400 shrink-0 opacity-70" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-white leading-snug">{item.label}</p>
                <p className="text-[11px] text-slate-400 leading-tight mt-1 truncate">{item.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Main Content Container ────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-24">

        {/* ─── Section 1: The Knowledge Return System & Manifesto ──────────────── */}
        <section className="relative">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Our Core Thesis</span>
              </div>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <Link
                href="/about/our-origins"
                className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[11px] font-mono font-medium text-emerald-300 transition-colors"
              >
                <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                <span>Historical Origins: ESRO (Environment Service Research Organization, 1999–2001) · Revived 2026</span>
              </Link>
              <a
                href="https://doi.org/10.5281/zenodo.25684817"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-emerald-500/30 text-[11px] font-mono font-medium text-slate-300 hover:text-emerald-300 transition-colors"
              >
                <span>Institutional Charter &amp; Methodology · DOI: 10.5281/zenodo.25684817</span>
                <ExternalLink className="w-3 h-3 text-emerald-400" />
              </a>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-8">
              A Knowledge Return System for Kashmir
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 bg-slate-900/50 space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <p className="text-lg sm:text-xl text-slate-200 leading-relaxed font-light">
                    <strong className="text-emerald-400 font-semibold">Kashmir EcoWatch</strong>{' '}was conceived around a fundamental premise: <strong className="text-white font-semibold">knowledge about Kashmir belongs first and foremost to Kashmir.</strong>
                  </p>
                  <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                    Rooted in historical origins between <strong className="text-white font-semibold">1999 and 2001</strong> at the University of Jammu as the{' '}
                    <Link
                      href="/about/our-origins"
                      className="text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40 hover:decoration-emerald-300 underline-offset-4 font-semibold transition-colors"
                    >
                      Environment Service Research Organization (ESRO)
                    </Link>
                    , the initiative encountered operational dormancy when early web-hosting costs became financially unsustainable — before experiencing a scientific reawakening during NASA ARSET remote-sensing training on harmful algal blooms and reviving in <strong className="text-white font-semibold">2026</strong> as{' '}<strong className="text-emerald-400 font-semibold">Kashmir EcoWatch</strong>.
                  </p>
                  <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                    For centuries, explorers, glaciologists, and naturalists have traversed the Pir Panjal, Zanskar, and Greater Himalayan ranges. Yet, the empirical results of that work often stayed trapped in overseas repositories, subscription journals, or departmental silos.
                  </p>
                  <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                    When rapid climate change triggers glacial retreat, altered snowfall regimes, seasonal water stress, and intensified flash floods, frontline communities and local researchers cannot wait for distant papers. They need <span className="text-emerald-400 font-medium">real-time, verifiable, open-access ecological intelligence</span> to protect life, water, and soil.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Rooted In</p>
                      <p className="text-sm font-bold text-white">Open Scientific Access & FAIR Principles</p>
                    </div>
                  </div>
                  <Link
                    href="/about/methodology"
                    className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                  >
                    <span>Read Methodology</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Civilizational Heritage Box */}
              <div className="lg:col-span-5 glass-panel p-8 sm:p-10 rounded-3xl border border-emerald-500/20 bg-slate-900 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4">
                    <Compass className="w-4 h-4" />
                    <span>Civilizational Heritage</span>
                  </div>
                  <blockquote className="border-l-4 border-emerald-500 pl-4 py-2 mb-6">
                    <p className="text-xl sm:text-2xl font-serif italic text-emerald-200 leading-snug">
                      &ldquo;Ann poshi teli yeli wan poshi&rdquo;
                    </p>
                    <footer className="text-xs text-slate-400 mt-2 font-mono">
                      — Sheikh Noor-ud-Din Noorani (Alamdar-e-Kashmir, 14th Century)
                    </footer>
                  </blockquote>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                    Six centuries before modern Earth System Science formalised planetary boundaries, Kashmiri civilizational wisdom identified that food security and human survival depend directly on forest and water balance.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 text-xs text-slate-300 space-y-1">
                    <div className="font-semibold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Living Bridge Principle</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Connecting global remote sensing telemetry with local indigenous ecological memory and district stewardship.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200/90 italic flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed">
                      &ldquo;<strong className="text-emerald-300 font-semibold">Kashmir EcoWatch</strong>{' '}is the 2026 digital revision of Alamdar-e-Kashmir&rsquo;s vision — translating timeless Himalayan forest and water ethics into open satellite telemetry and living community science.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 2: Four Foundational Pillars ──────────────────────────────── */}
        <section>
          <div className="max-w-5xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Guiding Tenets</span>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-2 mb-4">
                The Four Pillars of Kashmir EcoWatch
              </h2>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                Operating at the convergence of open data science, community stewardship, and high-altitude mountain environmental ethics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className={`glass-panel p-7 sm:p-8 rounded-3xl border ${pillar.borderColor} bg-slate-900/40 relative overflow-hidden flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl`}
                >
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className={`w-14 h-14 rounded-2xl bg-slate-900 ${pillar.color} border border-white/10 flex items-center justify-center shrink-0`}>
                      <pillar.icon className={`w-7 h-7 ${pillar.textColor}`} />
                    </div>
                    <span className="text-[11px] font-mono px-3 py-1 rounded-[4px] bg-white/5 border border-white/10 text-slate-300">
                      {pillar.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3">{pillar.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{pillar.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 3: The Interactive Intelligence Ecosystem ─────────────────── */}
        <section className="relative">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-sky-400">System Architecture</span>
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-1">
                  Core Intelligence Domains
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Explore how our 6 specialized intelligence engines monitor Kashmir’s biosphere.
                </p>
              </div>

              {/* Module Filter Pills */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-white/10 rounded-xl overflow-x-auto max-w-full">
                {[
                  { id: 'biodiversity', label: 'Taxa' },
                  { id: 'water', label: 'Hydrology' },
                  { id: 'hazards', label: 'Hazards' },
                  { id: 'monitoring', label: 'Monitoring' },
                  { id: 'phenology', label: 'Ecology' },
                  { id: 'stewardship', label: 'Citizen' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveModuleTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      activeModuleTab === tab.id
                        ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Module Surface Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModuleTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="glass-panel p-8 sm:p-10 rounded-3xl border border-sky-500/20 bg-slate-900/60 shadow-2xl"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold mb-3">
                      <Binary className="w-3.5 h-3.5" />
                      <span>{modulesData[activeModuleTab].badge}</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black text-white">
                      {modulesData[activeModuleTab].title}
                    </h3>
                  </div>

                  <Link
                    href={modulesData[activeModuleTab].link}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs sm:text-sm border border-white/10 hover:border-sky-500/30 transition-all shrink-0 w-fit"
                  >
                    <span>{modulesData[activeModuleTab].linkText}</span>
                    <ArrowRight className="w-4 h-4 text-sky-400" />
                  </Link>
                </div>

                <p className="text-slate-300 text-base sm:text-lg font-light leading-relaxed mb-8 max-w-3xl">
                  {modulesData[activeModuleTab].desc}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/10">
                  {modulesData[activeModuleTab].features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/40 border border-white/5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-300 leading-snug">{feature}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ─── Section 4: The 8-Stage Scientific Pipeline ────────────────────────── */}
        <section>
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-purple-400">Scientific Rigor</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mb-4">
              Our 8-Stage Data Validation Pipeline
            </h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-3xl mb-12">
              Every telemetry record, satellite detection, and citizen observation passes through an auditable eight-stage pipeline before being integrated into public intelligence dashboards.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {pipelineSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="glass-panel p-5 sm:p-6 rounded-2xl border border-white/10 bg-slate-900/40 flex flex-col justify-between hover:border-purple-500/30 transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-sm font-black bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                        STEP {step.step}
                      </span>
                      <div className="w-2 h-2 rounded-full bg-slate-700 group-hover:bg-purple-400 transition-colors" />
                    </div>
                    <h4 className="text-base font-bold text-white mb-2 leading-snug">{step.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-2xl bg-slate-900/60 border border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-300">
              <p className="leading-relaxed">
                <strong className="text-white">Distinct Methodological Architectures:</strong> The <strong>8-stage data validation pipeline</strong> above governs dataset ingestion; KEW&apos;s <strong>101 Sectoral Research Dossiers</strong> follow a <strong>19-stage internal editorial synthesis workflow</strong>; and KEW&apos;s <strong>53 Canonical Environmental Investigations (KEW-EIAI)</strong> follow a <strong>24-section multidisciplinary forensic report template</strong>.
              </p>
              <Link
                href="/about/methodology"
                className="inline-flex items-center gap-2 text-xs font-bold text-purple-400 hover:text-purple-300 shrink-0"
              >
                <span>Read Methodology</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ─── Section 5: Institutional Governance & Founder ──────────────────────── */}
        <section className="relative">
          <div className="max-w-5xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Governance & Leadership</span>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-2 mb-4">
                Founded in Science, Backed by Philanthropy
              </h2>
              <p className="text-sm sm:text-base text-slate-400">
                Operating with institutional transparency, multi-agency certified leadership, and philanthropic independence.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
              {/* Founder Profile Snapshot */}
              <div className="lg:col-span-8 glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 bg-slate-900/50 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-28 h-28 sm:w-36 sm:h-36 shrink-0 rounded-2xl overflow-hidden border-2 border-emerald-500/30 shadow-xl relative bg-slate-800">
                  <Image
                    src="/images/founder-profile.jpg"
                    alt="Mr. Fayaz Ahmad Khan"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Honorary Director & Founder</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white">Mr. Fayaz Ahmad Khan</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Kashmiri-American environmental scientist and SaaS platform architect with <strong className="text-white">25+ years of experience</strong> leading 600+ multi-disciplinary disaster and critical infrastructure teams. Conceived and founded the{' '}
                    <Link
                      href="/about/our-origins"
                      className="text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40 hover:decoration-emerald-300 underline-offset-4 font-semibold transition-colors"
                    >
                      Environment Service Research Organization (ESRO)
                    </Link>{' '}
                    during his academic years at the University of Jammu (<strong className="text-white">1999–2001</strong>), reviving that unfinished scientific commitment in 2026 as{' '}<strong className="text-emerald-400 font-semibold">Kashmir EcoWatch</strong>. PhD in Environmental Geospatial Information Science with FEMA APS, EPA, and UN water security credentials.
                  </p>
                  <div className="pt-2 flex items-center gap-4 flex-wrap">
                    <Link
                      href="/about/founder"
                      className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                    >
                      <span>Full Bio & Certifications</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/about/our-origins"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-emerald-300"
                    >
                      <span>Our Origins &amp; Legacy</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Sponsoring Foundation & CSR */}
              <div className="lg:col-span-4 space-y-4">
                <div className="glass-panel p-6 rounded-2xl border border-amber-500/20 bg-amber-950/10">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                    <Heart className="w-4 h-4" />
                    <span>Philanthropic Sponsorship</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">Dr. Kumar Foundation USA</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Sole philanthropic patron funding Kashmir EcoWatch to guarantee 100% independent, non-commercial public access for generations to come.
                  </p>
                  <Link
                    href="/about/support-sponsorship"
                    className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-semibold mt-3"
                  >
                    <span>Sponsorship Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="glass-panel p-6 rounded-2xl border border-sky-500/20 bg-sky-950/10">
                  <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider mb-2">
                    <Building2 className="w-4 h-4" />
                    <span>CSR Infrastructure Stewardship</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">Prime Logic Solutions</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Engineering, cloud hosting, and continuous portal maintenance executed as part of its Corporate Social Responsibility (CSR) commitment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 6: Complete Subpages Directory Gateway ────────────────────── */}
        <section>
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Platform Directory</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mb-4">
              Explore the About Ecosystem
            </h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl mb-10">
              Deep dive into specific institutional documents, verification frameworks, methodology whitepapers, and partner networks.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {subpages.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="glass-panel p-6 rounded-2xl border border-white/10 bg-slate-900/40 hover:border-emerald-500/40 hover:bg-slate-900/70 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center group-hover:border-emerald-500/40 transition-colors">
                        <item.icon className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-[4px] bg-white/5 text-slate-400 border border-white/5">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      {item.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 7: Geographic Scope & Biomes ──────────────────────────────── */}
        <section>
          <div className="max-w-5xl mx-auto glass-panel p-8 sm:p-12 rounded-3xl border border-white/10 bg-slate-900/40">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-teal-400">Geographic Coverage</span>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  From Valley Marshes to High Himalayan Ridges
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Kashmir EcoWatch monitors the entire Western Himalayan ecotone, extending from the subtropical Jammu foothills through the temperate Kashmir Valley basin to the sub-alpine conifers of the Pir Panjal and cold desert trans-Himalayan biomes.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5">
                    <p className="text-lg font-bold text-emerald-400">{PLATFORM_METRICS.subregionsCount.formattedValue} Subregions · {PLATFORM_METRICS.operationalDistrictsCount.formattedValue} Districts</p>
                    <p className="text-[11px] text-slate-400">10 KV · 10 Jammu · 2 Ladakh · 10 AJ&amp;K · 14 GB</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5">
                    <p className="text-lg font-bold text-sky-400">{PLATFORM_METRICS.protectedAreasVerifiedCount.formattedValue} PAs · {PLATFORM_METRICS.ramsarWetlandsCount.formattedValue} Ramsar Sites</p>
                    <p className="text-[11px] text-slate-400">{PLATFORM_METRICS.mappedWaterbodiesCount.formattedValue} cataloged waterbodies (300m–7,000m+)</p>
                  </div>
                </div>
                <Link
                  href="/geographic-scope"
                  className="inline-flex items-center gap-2 text-xs font-bold text-teal-400 hover:text-teal-300 pt-2"
                >
                  <span>View Full Geographic Notice & Boundaries</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="lg:col-span-6 space-y-3">
                {[
                  { name: 'Valley Floor & Wetlands', alt: '1,500m – 1,800m', desc: 'Alluvial floodplains, Jhelum meanders, Dal, Wular, and freshwater reedbeds.', color: 'border-emerald-500/30' },
                  { name: 'Karewa Terraces & Sub-Montane', alt: '1,800m – 2,400m', desc: 'Pleistocene plateau soils, saffron beds, apple belt, and transition woodlands.', color: 'border-amber-500/30' },
                  { name: 'Montane & Sub-Alpine Conifers', alt: '2,400m – 3,500m', desc: 'Dense deodar, blue pine, fir forests, and critical Hangul deer sanctuaries.', color: 'border-sky-500/30' },
                  { name: 'Alpine Meadows & Cryosphere', alt: '3,500m – 6,000m+', desc: 'Margs (Gulmarg, Sonamarg), high alpine cirque lakes, moraines, and glaciers.', color: 'border-purple-500/30' }
                ].map((biome, i) => (
                  <div key={i} className={`p-4 rounded-xl bg-slate-950/40 border ${biome.color}`}>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-bold text-white">{biome.name}</h4>
                      <span className="text-[10px] font-mono text-slate-400">{biome.alt}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-snug">{biome.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 8: Global Framework Alignments ───────────────────────────── */}
        <section id="international-frameworks">
          <div className="max-w-7xl mx-auto px-2 sm:px-4">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Global Standards · International Reference Frameworks
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight mt-1 mb-3">
                Aligned with International Environmental Frameworks &amp; Standards
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto">
                International reference frameworks guiding Kashmir EcoWatch&apos;s approach to ecological monitoring, scientific assessment, conservation, disaster resilience, and environmental governance.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-4.5">
              {[
                {
                  num: '01',
                  title: 'UN SDG 6 & 15',
                  subtitle: 'Water & Ecosystems',
                  desc: 'Clean water systems, freshwater ecosystem protection, sustainable forest management, biodiversity conservation, and mountain ecological resilience.',
                  category: 'Global Development Goal',
                  categoryColor: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
                  targets: 'SDG 6.6 & 15.1, 15.4',
                  officialUrl: 'https://sdgs.un.org/goals',
                  kewModule: 'Water & Forests',
                  kewHref: '/water-systems',
                  icon: Droplets,
                  color: 'text-sky-400'
                },
                {
                  num: '02',
                  title: 'Sendai Framework for DRR',
                  subtitle: 'Disaster Resilience',
                  desc: 'Priority 1 risk understanding and Target G multi-hazard early warning accessibility, disaster intelligence, and community preparedness.',
                  category: 'International Framework',
                  categoryColor: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
                  targets: 'Priority 1 & Target G',
                  officialUrl: 'https://www.undrr.org/implementing-sendai-framework/what-sendai-framework',
                  kewModule: 'Hazard Intelligence',
                  kewHref: '/hazard-intelligence',
                  icon: AlertTriangle,
                  color: 'text-rose-400'
                },
                {
                  num: '03',
                  title: 'Kunming–Montreal GBF',
                  subtitle: '30-by-30 Conservation',
                  desc: 'Target 3 protected-area conservation, ecological connectivity, and geospatial monitoring supporting the global 30-by-30 ambition.',
                  category: 'International Framework',
                  categoryColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
                  targets: 'GBF Target 3',
                  officialUrl: 'https://www.cbd.int/gbf',
                  kewModule: 'Protected Network',
                  kewHref: '/protected-network',
                  icon: Mountain,
                  color: 'text-emerald-400'
                },
                {
                  num: '04',
                  title: 'Ramsar Convention',
                  subtitle: 'Wetland Protection',
                  desc: 'Wetland ecological character monitoring, aquatic ecosystem conservation, and sustainable management of internationally significant wetlands.',
                  category: 'Legally-Binding Treaty',
                  categoryColor: 'bg-teal-500/10 text-teal-300 border-teal-500/20',
                  targets: 'Article 3.1 & Res. XIV.13',
                  officialUrl: 'https://www.ramsar.org/',
                  kewModule: 'Wetlands Observatory',
                  kewHref: '/water-systems/wetlands',
                  icon: Shield,
                  color: 'text-teal-400'
                },
                {
                  num: '05',
                  title: 'UNFCCC & Paris Agreement',
                  subtitle: 'Climate Adaptation',
                  desc: 'Climate adaptation, mountain ecosystem resilience, greenhouse gas monitoring, and climate vulnerability assessment under international climate objectives.',
                  category: 'Legally-Binding Treaty',
                  categoryColor: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
                  targets: 'Articles 7.1 & 8.4',
                  officialUrl: 'https://unfccc.int/process-and-meetings/the-paris-agreement',
                  kewModule: 'Sectoral EIA & Climate',
                  kewHref: '/sectoral-eia',
                  icon: Flame,
                  color: 'text-amber-400'
                },
                {
                  num: '06',
                  title: 'UN SDG 13: Climate Action',
                  subtitle: 'Cryosphere & Risk Intelligence',
                  desc: 'Climate change monitoring, glacier recession analysis, disaster resilience, adaptation planning, and environmental risk intelligence.',
                  category: 'Global Development Goal',
                  categoryColor: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
                  targets: 'Targets 13.1 & 13.3',
                  officialUrl: 'https://sdgs.un.org/goals/goal13',
                  kewModule: 'Glacier Telemetry',
                  kewHref: '/water-systems/glaciers',
                  icon: Activity,
                  color: 'text-cyan-400'
                },
                {
                  num: '07',
                  title: 'UN SDG 11: Sustainable Communities',
                  subtitle: 'Resilient Settlements',
                  desc: 'Urban environmental quality, disaster-risk reduction, sustainable settlements, infrastructure resilience, and community environmental safety.',
                  category: 'Global Development Goal',
                  categoryColor: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
                  targets: 'Targets 11.5 & 11.6',
                  officialUrl: 'https://sdgs.un.org/goals/goal11',
                  kewModule: 'Air & Solid Waste',
                  kewHref: '/environmental-monitoring/air-pollution',
                  icon: Building2,
                  color: 'text-purple-400'
                },
                {
                  num: '08',
                  title: 'UN SDG 12: Responsible Consumption',
                  subtitle: 'Pollution Prevention',
                  desc: 'Industrial environmental impacts, solid waste management, pollution prevention, sustainable production, and resource efficiency.',
                  category: 'Global Development Goal',
                  categoryColor: 'bg-orange-500/10 text-orange-300 border-orange-500/20',
                  targets: 'Targets 12.4 & 12.5',
                  officialUrl: 'https://sdgs.un.org/goals/goal12',
                  kewModule: 'Solid Waste Tracking',
                  kewHref: '/environmental-monitoring/solid-waste',
                  icon: Layers,
                  color: 'text-orange-400'
                },
                {
                  num: '09',
                  title: 'UNCCD: Land Degradation Neutrality',
                  subtitle: 'Slope & Soil Health',
                  desc: 'Soil degradation, land-cover change, landscape restoration, land productivity, and sustainable mountain ecosystem management.',
                  category: 'Legally-Binding Treaty',
                  categoryColor: 'bg-lime-500/10 text-lime-300 border-lime-500/20',
                  targets: 'LDN Target 15.3',
                  officialUrl: 'https://www.unccd.int/',
                  kewModule: 'Forests & Landforms',
                  kewHref: '/biodiversity/forest-ecosystems',
                  icon: Compass,
                  color: 'text-lime-400'
                },
                {
                  num: '10',
                  title: 'UNESCO Man & Biosphere',
                  subtitle: 'Socio-Ecological Systems',
                  desc: 'Biodiversity conservation, ecological research, community participation, and sustainable management of interconnected human and natural landscapes.',
                  category: 'Intergovernmental Programme',
                  categoryColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
                  targets: 'MAB Strategy 2015–2025',
                  officialUrl: 'https://www.unesco.org/en/mab',
                  kewModule: 'Protected Areas',
                  kewHref: '/protected-areas',
                  icon: Globe,
                  color: 'text-emerald-400'
                },
                {
                  num: '11',
                  title: 'Convention on Biological Diversity',
                  subtitle: 'Habitat Restoration',
                  desc: 'Ecosystem conservation, habitat restoration, species protection, genetic diversity, and sustainable biodiversity management.',
                  category: 'Legally-Binding Treaty',
                  categoryColor: 'bg-teal-500/10 text-teal-300 border-teal-500/20',
                  targets: 'Articles 7, 8 & 14',
                  officialUrl: 'https://www.cbd.int/',
                  kewModule: 'Flora & Fauna Engine',
                  kewHref: '/biodiversity',
                  icon: Trees,
                  color: 'text-teal-400'
                },
                {
                  num: '12',
                  title: 'IUCN Red List Standards',
                  subtitle: 'Taxa Threat Classification',
                  desc: 'Species conservation-status assessment, extinction-risk classification, threatened wildlife monitoring, and biodiversity evidence management.',
                  category: 'Scientific Standard',
                  categoryColor: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
                  targets: 'Categories Criteria v3.1',
                  officialUrl: 'https://www.iucnredlist.org/',
                  kewModule: 'Species Intelligence',
                  kewHref: '/protected-network/species-intelligence',
                  icon: Award,
                  color: 'text-rose-400'
                },
                {
                  num: '13',
                  title: 'IPCC Climate Assessment Frameworks',
                  subtitle: 'Cryosphere Projections',
                  desc: 'Evidence-informed climate-risk assessment, cryosphere research, climate projections, uncertainty reporting, and regional adaptation analysis.',
                  category: 'Scientific Standard',
                  categoryColor: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
                  targets: 'SROCC & AR6 WGII',
                  officialUrl: 'https://www.ipcc.ch/',
                  kewModule: 'Resilience Indices',
                  kewHref: '/environmental-monitoring/environmental-resilience',
                  icon: Binary,
                  color: 'text-indigo-400'
                },
                {
                  num: '14',
                  title: 'UN SDG 17: Global Partnerships',
                  subtitle: 'Open Data Collaboration',
                  desc: 'Scientific collaboration, institutional knowledge exchange, research partnerships, environmental data sharing, and international capacity development.',
                  category: 'Global Development Goal',
                  categoryColor: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
                  targets: 'Targets 17.6 & 17.18',
                  officialUrl: 'https://sdgs.un.org/goals/goal17',
                  kewModule: 'Open Data Portal',
                  kewHref: '/open-data',
                  icon: Users,
                  color: 'text-blue-400'
                },
                {
                  num: '15',
                  title: 'GBF Target 21: Biodiversity Knowledge',
                  subtitle: 'Public Knowledge Access',
                  desc: 'Public access to biodiversity information, scientific evidence, environmental education, participatory monitoring, and responsible knowledge sharing.',
                  category: 'International Framework',
                  categoryColor: 'bg-pink-500/10 text-pink-300 border-pink-500/20',
                  targets: 'GBF Target 21',
                  officialUrl: 'https://www.cbd.int/gbf/targets/21',
                  kewModule: 'Citizen Science',
                  kewHref: '/join-citizen-science',
                  icon: BookOpen,
                  color: 'text-pink-400'
                },
                {
                  num: '16',
                  title: 'GBF Target 14: Mainstreaming',
                  subtitle: 'Sectoral Impact Integration',
                  desc: 'Integration of biodiversity considerations into environmental impact assessments, sectoral planning, development decisions, and ecosystem governance.',
                  category: 'International Framework',
                  categoryColor: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
                  targets: 'GBF Target 14',
                  officialUrl: 'https://www.cbd.int/gbf/targets/14',
                  kewModule: 'Sectoral Impact Atlas',
                  kewHref: '/sectoral-eia/impact-atlas',
                  icon: FileText,
                  color: 'text-amber-400'
                }
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-[8px] border border-white/10 bg-slate-900/60 hover:border-emerald-500/40 p-4 sm:p-5 flex flex-col justify-between transition-all group shadow-sm hover:bg-slate-900/80"
                >
                  <div>
                    {/* Card Header: Number & Instrument Category Badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-mono font-bold text-slate-500">
                        {item.num}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-[4px] border ${item.categoryColor} truncate`}>
                        {item.category}
                      </span>
                    </div>

                    {/* Icon + Title */}
                    <div className="flex items-start gap-2.5 mb-2">
                      <item.icon className={`w-5 h-5 ${item.color} shrink-0 mt-0.5`} />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug break-words">
                          {item.title}
                        </h4>
                        <span className="text-[11px] font-medium text-emerald-400/80 block mt-0.5 font-mono">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-300 leading-relaxed mb-4 break-words">
                      {item.desc}
                    </p>
                  </div>

                  {/* Card Footer: Target & Links */}
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span className="text-slate-500">Target / Scope:</span>
                      <span className="text-slate-300 font-semibold truncate max-w-[150px]">{item.targets}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <Link
                        href={item.kewHref}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                        title={`View ${item.kewModule} module`}
                      >
                        <span>{item.kewModule}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>

                      <a
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-slate-200 transition-colors"
                        title={`Official ${item.title} documentation`}
                      >
                        <span>Official</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Non-Endorsement & Institutional Alignment Notice */}
            <div className="mt-8 p-4 sm:p-5 rounded-[8px] bg-slate-950 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-white">Institutional Reference Notice:</strong> Kashmir EcoWatch references these multilateral conventions, voluntary frameworks, and scientific standards to structure its empirical taxonomy, observation pipelines, and indicator calculations. Reference to international instruments does not imply formal accreditation, institutional certification, regulatory audit status, or official endorsement by the United Nations, Ramsar Secretariat, IUCN, or other governing bodies.
                </p>
              </div>
            </div>

            {/* Institutional Identity & Entity Disambiguation Clarification */}
            <div
              id="institutional-disambiguation"
              className="mt-4 p-4 sm:p-5 rounded-[8px] bg-slate-950 border border-emerald-500/25 space-y-2 text-xs text-slate-300 scroll-mt-28"
            >
              <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider font-mono text-[11px]">
                <Landmark className="w-4 h-4 shrink-0" />
                <span>Institutional Identity &amp; Entity Disambiguation Notice</span>
              </div>
              <p className="leading-relaxed">
                <strong className="text-white">Kashmir EcoWatch</strong> (full institutional name:{' '}
                <strong className="text-white">Kashmir EcoWatch Western Himalayan</strong>; short institutional name:{' '}
                <strong className="text-white">KEW Western Himalayan</strong>; acronym:{' '}
                <strong className="text-white">KEW</strong>; official website:{' '}
                <Link href="/" className="text-emerald-400 hover:underline font-mono">
                  https://kashmir-ecowatch.com/
                </Link>
                ) is an independent, non-commercial scientific environmental intelligence, GIS, satellite-monitoring, and ecological research platform headquartered in Loudoun County, Virginia, USA. It traces its historical origins to <strong className="text-white">1999–2001</strong> as the{' '}
                <Link
                  href="/about/our-origins"
                  className="text-emerald-400 hover:text-emerald-300 underline decoration-emerald-500/40 hover:decoration-emerald-300 underline-offset-4 font-semibold transition-colors"
                >
                  Environment Service Research Organization (ESRO)
                </Link>{' '}
                (revived in <strong className="text-white">2026</strong> following an intervening period of operational dormancy) and is operated and supported by{' '}
                <strong className="text-white">Dr. Kumar Foundation USA</strong> and{' '}
                <strong className="text-white">Kumar Trust USA</strong>.
              </p>
              <p className="leading-relaxed text-slate-400">
                <strong className="text-slate-200">Clarification on Distinct Organizations:</strong> Kashmir EcoWatch Western Himalayan is an independent research institution and is organizationally separate from and unaffiliated with{' '}
                <em>Jammu &amp; Kashmir Eco-Watch (J&amp;K Eco-Watch)</em>, a Kashmir-based grassroots citizens&rsquo; environmental movement operating under the Youth Parliament of J&amp;K; the U.S. environmental news publication{' '}
                <em>EcoWatch (ecowatch.com)</em>; and the{' '}
                <em>Royal Botanic Gardens, Kew (kew.org)</em> in London, United Kingdom.
              </p>
            </div>
          </div>
        </section>

        {/* ─── Section 9: Grand Call to Action Matrix ───────────────────────────── */}
        <section className="pb-16">
          <div className="max-w-5xl mx-auto glass-panel p-8 sm:p-12 rounded-3xl border border-emerald-500/30 bg-slate-900 relative overflow-hidden text-center shadow-2xl">
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Participate & Explore</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
                Empower Kashmir’s Environmental Future
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Whether you are a university researcher, student, local community member, or mountaineer, your observations and inquiries help protect this living Himalayan sanctuary.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                <Link
                  href="/atlas"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center gap-2"
                >
                  <Map className="w-4 h-4" />
                  <span>Launch Ecological Atlas</span>
                </Link>
                <Link
                  href="/submit-observation"
                  className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-white/10 hover:border-emerald-500/30 font-semibold text-sm transition-all flex items-center gap-2"
                >
                  <Eye className="w-4 h-4 text-emerald-400" />
                  <span>Submit Field Observation</span>
                </Link>
                <Link
                  href="/about/qna"
                  className="px-6 py-3.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-white border border-purple-500/30 hover:border-purple-400 font-semibold text-sm transition-all flex items-center gap-2"
                >
                  <HelpCircle className="w-4 h-4 text-purple-400" />
                  <span>KEW Q&amp;A Knowledge Base (50)</span>
                </Link>
                <Link
                  href="/about/contact"
                  className="px-6 py-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/5 hover:border-white/20 font-medium text-sm transition-all flex items-center gap-2"
                >
                  <span>Contact Our Team</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
