'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { ResearchOpportunitiesNav } from '@/components/research-opportunities/ResearchOpportunitiesNav';
import {
  APPLICANT_CLASSIFICATIONS,
  EVALUATION_RUBRIC_100,
  FUNDING_SUPPORT_CATEGORIES_3,
  OPERATIONAL_WORKFLOW_8_STAGES,
  PROCESSING_TIMELINE_TARGETS,
  PROPOSED_RESEARCH_ASSIGNMENTS,
  RESEARCH_FAQS,
  RESEARCH_PATHWAYS_10,
  SCIENTIFIC_ALIGNMENT_DOMAINS_15,
} from '@/data/research-opportunities';
import {
  formatVerifiedDbCount,
  useVerifiedParticipationMetrics,
} from '@/hooks/useVerifiedParticipationMetrics';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Database,
  ExternalLink,
  FileCheck,
  FolderKanban,
  Globe2,
  GraduationCap,
  Layers,
  MapPin,
  Microscope,
  SearchCheck,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

const SUBREGIONS_5 = [
  {
    name: 'Kashmir Valley',
    districts: '10 Operational Districts',
    focus: 'Lakes, Ramsar wetlands, Jhelum tributaries, karst springs, Pir Panjal & Greater Himalayan cryosphere, winter inversion airsheds.',
  },
  {
    name: 'Jammu',
    districts: '10 Operational Districts',
    focus: 'Chenab & Tawi basins, Shivalik dry-deciduous forests, NH-44 cut-slope landslides, Surinsar-Mansar wetlands.',
  },
  {
    name: 'Ladakh',
    districts: '2 Operational Baseline Districts (+5 Aug 2024 Notified)',
    focus: 'Trans-Himalayan glaciers, GLOF moraine lakes, Tsomoriri & Tso Kar Ramsar basins, cold-desert alpine biodiversity.',
  },
  {
    name: 'Azad Jammu & Kashmir',
    districts: '10 Operational Districts',
    focus: 'Neelum, Jhelum & Poonch watersheds, Hazara-Kashmir Syntaxis seismic & slope dynamics, temperate forest corridors.',
  },
  {
    name: 'Gilgit-Baltistan',
    districts: '14 Operational Districts',
    focus: 'Karakoram & Upper Indus cryosphere, glacial surge/GLOF screening, high-mountain protected ecosystems.',
  },
] as const;

export default function ResearchOpportunitiesHubPage() {
  const verifiedState = useVerifiedParticipationMetrics();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const submittedCountDisplay = formatVerifiedDbCount(
    verifiedState,
    (m) => m.researchApplicationsSubmittedCount,
    '0'
  );
  const approvedCountDisplay = formatVerifiedDbCount(
    verifiedState,
    (m) => m.researchApplicationsApprovedCount,
    '0'
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Canonical Hero */}
      <Heading
        icon={<Microscope className="w-5 h-5 text-emerald-400" />}
        label="Scientific Research · Academic Collaboration · Ground-Truthing"
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              Research &amp; Capacity Building
            </span>
          </>
        }
        subtitle="Connecting institutional, faculty, doctoral, and student research with the empirical ground-truthing, scientific validation, and environmental intelligence requirements of Kashmir EcoWatch across the Western Himalayas."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About', href: '/about' },
          { label: 'Research & Capacity Building' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/research-opportunities/apply"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Submit Research Interest</span>
            </Link>
            <Link
              href="/research-opportunities/projects"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold text-sm transition-all"
            >
              <FolderKanban className="w-4 h-4" />
              <span>Explore Research Assignments</span>
            </Link>
            <Link
              href="/research-opportunities/application-status"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/15 font-semibold text-sm transition-all"
            >
              <SearchCheck className="w-4 h-4 text-emerald-400" />
              <span>Track Application Status</span>
            </Link>
          </div>
        }
      />

      <ResearchOpportunitiesNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-16 max-w-6xl">
        {/* Verified Live Database & Coverage KPI Bar */}
        <section aria-label="Verified Research & Coverage Indicators">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {[
              {
                value: '10',
                label: 'Integrated Pathways',
                sub: '6 Research Programs · 4 Connected Systems',
                color: 'text-emerald-400',
                icon: Compass,
              },
              {
                value: '15',
                label: 'Scientific Domains',
                sub: '15/15 KEW analytical divisions',
                color: 'text-cyan-400',
                icon: Layers,
              },
              {
                value: '5 · 46',
                label: 'Subregions & Districts',
                sub: 'Western Himalayan spatial scope',
                color: 'text-sky-400',
                icon: MapPin,
              },
              {
                value: `${PROPOSED_RESEARCH_ASSIGNMENTS.length}`,
                label: 'Proposed Dossiers',
                sub: 'Scoping assignments (unfunded)',
                color: 'text-amber-400',
                icon: FolderKanban,
              },
              {
                value: submittedCountDisplay,
                label: 'Applications Logged',
                sub:
                  verifiedState.available && verifiedState.metrics?.researchApplicationsSubmittedCount === 0
                    ? 'PostgreSQL verified · Intake Open'
                    : verifiedState.available
                    ? `${approvedCountDisplay} approved in PostgreSQL`
                    : 'Database status check',
                color: 'text-purple-400',
                icon: Database,
              },
              {
                value: 'CC BY-NC',
                label: 'Open Science Attribution',
                sub: 'ORCID credit · source rights retained',
                color: 'text-rose-400',
                icon: ShieldCheck,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="glass-panel p-4 sm:p-5 rounded-2xl border border-white/10 bg-slate-900/70 flex flex-col justify-between min-h-[132px]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`text-2xl font-black tracking-tight ${kpi.color}`}>
                    {kpi.value}
                  </span>
                  <kpi.icon className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {kpi.label}
                  </p>
                  <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{kpi.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 1: Institutional Mandate & Objectives */}
        <section id="mandate" className="glass-panel p-7 sm:p-10 rounded-3xl border border-emerald-500/20 bg-slate-900/70 space-y-6">
          <div className="space-y-3 max-w-4xl">
            <span className="inline-block px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono font-bold uppercase">
              01 · Institutional Mandate &amp; Objectives
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              A Permanent Scientific Collaboration &amp; Ground-Truthing Network
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Rather than building a disconnected academic portal, <strong className="text-white">Dr. Kumar&rsquo;s Kashmir EcoWatch</strong> connects university faculties, doctoral scholars, students, and independent scientists directly with the empirical validation requirements of KEW&rsquo;s existing hazard, water, biodiversity, cryosphere, air-quality, and statutory accountability systems.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
            {[
              {
                title: 'Empirical Ground-Truthing',
                desc: 'Calibrating Sentinel/Landsat optical indices, SAR flood footprints, and gridded NWP forecasts against documented in-situ Himalayan observations.',
                icon: Microscope,
                color: 'text-emerald-400',
              },
              {
                title: 'Respecting University Agendas',
                desc: 'Enabling faculty and students to align ongoing dissertations and departmental studies without abandoning their own academic priorities.',
                icon: GraduationCap,
                color: 'text-cyan-400',
              },
              {
                title: 'Zero Duplicate Infrastructure',
                desc: 'Integrating directly with KEW’s Outdoor Classroom, Citizen Science, Research Partnerships, Field Observation Portal, and Executive Secretariat.',
                icon: Building2,
                color: 'text-purple-400',
              },
            ].map((item) => (
              <div key={item.title} className="p-5 rounded-2xl bg-slate-950/75 border border-white/5 space-y-2">
                <item.icon className={`w-6 h-6 ${item.color}`} />
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: Who Can Participate */}
        <section id="who-can-participate" className="space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-[4px] bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-xs font-mono font-bold uppercase mb-2">
              02 · Who Can Participate
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Eligible Applicant Categories &amp; Verification Safeguards
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {APPLICANT_CLASSIFICATIONS.map((c) => (
              <div
                key={c.id}
                className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-900/60 space-y-2 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm font-bold text-white">{c.label}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                    {c.verificationRequirement}
                  </p>
                </div>
                <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5 text-[10px] font-mono">
                  {c.recommendsOrcid && (
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      ORCID Verification
                    </span>
                  )}
                  {c.requiresSupervisor && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      Supervisor Required
                    </span>
                  )}
                  {c.requiresInstitutionRep && (
                    <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                      Authorized Representative
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase text-emerald-400 font-bold">
                Safeguard for School Students (Under 18)
              </p>
              <p className="text-xs sm:text-sm text-slate-300">
                Primary, middle, and secondary school students continue exclusively through KEW&rsquo;s existing 100% tuition-free <strong className="text-white">Outdoor Classroom</strong> framework under direct school and teacher supervision.
              </p>
            </div>
            <Link
              href="/environmental-calendar/outdoor-classroom"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
            >
              <span>Outdoor Classroom</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* SECTION 3: Mandatory Research Alignment (Two Initiation Pathways) */}
        <section id="research-alignment" className="space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-[4px] bg-purple-500/10 border border-purple-500/25 text-purple-300 text-xs font-mono font-bold uppercase mb-2">
              03 · Two Research Initiation Pathways
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Bring Your Own Academic Research or Undertake a KEW Assignment
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel p-7 rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/25 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[11px] font-mono uppercase font-bold text-emerald-400">
                  Pathway A · Applicant-Initiated Research
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">Bring Your Research</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Submit ongoing or proposed research already conducted by your university department, faculty group, doctoral dissertation, or laboratory that aligns with at least one KEW scientific division.
                </p>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  <li>&bull; University dissertations, faculty studies, and archival field datasets</li>
                  <li>&bull; Zero requirement to abandon existing institutional research priorities</li>
                  <li>&bull; Evaluated for mutual data access, methodological corroboration, and open attribution</li>
                </ul>
              </div>
              <div className="pt-3">
                <Link
                  href="/research-opportunities/apply?pathway=bring-your-research"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm"
                >
                  <span>Submit Ongoing / Proposed Research</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="glass-panel p-7 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/25 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[11px] font-mono uppercase font-bold text-cyan-400">
                  Pathway B · KEW-Initiated Ground-Truthing
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">Undertake KEW Research</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Select a specific scientific validation or ground-truthing assignment dossier originating directly from a KEW intelligence module (such as snow-depth verification, SAR flood extent validation, or wetland trophic calibration).
                </p>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  <li>&bull; Pre-scoped 15-field assignment dossiers with clear deliverables</li>
                  <li>&bull; Direct observation tagging via existing Field Observation Portal</li>
                  <li>&bull; Transparent upfront disclosure of funding &amp; safety requirements</li>
                </ul>
              </div>
              <div className="pt-3">
                <Link
                  href="/research-opportunities/projects"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs sm:text-sm"
                >
                  <span>Browse KEW Assignment Registry</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Ten Research & Capacity-Building Pathways */}
        <section id="ten-pathways" className="space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono font-bold uppercase mb-2">
              04 · Ten Research &amp; Capacity-Building Pathways
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Six Formal Research Programs Connected to Four Existing KEW Systems
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Proposed program standards subject to institutional review. Existing Citizen Science, University Partnerships, and Field Observation portals are integrated directly without URL duplication.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {RESEARCH_PATHWAYS_10.map((card) => (
              <Link
                key={card.id}
                href={card.route}
                className={`glass-panel p-5 rounded-2xl border ${card.borderClass} hover:border-emerald-400/50 transition-all flex flex-col justify-between gap-4 group`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-xs font-bold ${card.accentColor}`}>
                      {card.number}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950/80 text-slate-300 border border-white/10">
                      {card.actionType === 'existing_system'
                        ? 'Integrated Hub'
                        : card.actionType === 'assignment_registry'
                        ? 'Registry'
                        : 'Program'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.shortTagline}</p>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-1 text-[11px] text-slate-400">
                  <div>
                    <strong className="text-slate-200">Duration:</strong> {card.durationSummary}
                  </div>
                  <div className="flex items-center justify-between pt-1 text-emerald-400 font-bold text-xs">
                    <span>Open Pathway</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* SECTION 5: Scientific Research Domains (15 Areas) */}
        <section id="scientific-domains" className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-5">
          <div>
            <span className="inline-block px-3 py-1 rounded-[4px] bg-sky-500/10 border border-sky-500/25 text-sky-300 text-xs font-mono font-bold uppercase mb-2">
              05 · Scientific Research Alignment (15 Domains)
            </span>
            <h2 className="text-2xl font-black text-white">
              Mandatory Alignment With KEW Scientific Modules &amp; Thematic Desks
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-mono uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Scientific Area</th>
                  <th className="py-2.5 px-3">KEW Portfolio</th>
                  <th className="py-2.5 px-3">Ground-Truthing &amp; Validation Priority</th>
                  <th className="py-2.5 pl-3">Connected KEW Module</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {SCIENTIFIC_ALIGNMENT_DOMAINS_15.map((d) => (
                  <tr key={d.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-3 font-bold text-white whitespace-nowrap">
                      {d.scientificArea}
                    </td>
                    <td className="py-3 px-3 text-emerald-300 font-medium whitespace-nowrap">
                      {d.portfolioName}
                    </td>
                    <td className="py-3 px-3 text-slate-300 leading-relaxed">
                      {d.groundTruthingPriority}
                    </td>
                    <td className="py-3 pl-3 whitespace-nowrap">
                      <Link
                        href={d.linkedModuleRoute}
                        className="text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 font-semibold"
                      >
                        <span>{d.linkedModuleLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 6: Available Research Projects (Proposed Dossiers Preview) */}
        <section id="available-projects" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-[4px] bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-mono font-bold uppercase mb-2">
                06 · Proposed Research &amp; Ground-Truthing Dossiers
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Scoping Assignments Open for Academic Alignment
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Every dossier below is transparently labeled as a proposed scoping study (<strong className="text-amber-300">Funding Not Yet Secured</strong>) — open for self-supported dissertations, faculty-led coursework, or institutional co-sponsorship.
              </p>
            </div>
            <Link
              href="/research-opportunities/projects"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold shrink-0"
            >
              <span>View All {PROPOSED_RESEARCH_ASSIGNMENTS.length} Dossiers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROPOSED_RESEARCH_ASSIGNMENTS.slice(0, 6).map((proj) => (
              <div
                key={proj.code}
                className="glass-panel p-6 rounded-3xl border border-white/10 bg-slate-900/65 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                      {proj.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Funding: Not Yet Secured
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-cyan-300">
                      {proj.opportunityCategory} &bull; {proj.scientificDivision}
                    </p>
                    <h3 className="text-base font-bold text-white mt-0.5 leading-snug">
                      {proj.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {proj.problemAndObjectives}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-2 text-[11px] text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Scope: <strong className="text-slate-200">{proj.subregion}</strong></span>
                    <span>Duration: <strong className="text-slate-200">{proj.expectedDuration}</strong></span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <Link
                      href={`/research-opportunities/projects/${proj.slug}`}
                      className="text-xs font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                    >
                      <span>Open 15-Field Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/research-opportunities/apply?pathway=undertake-kew-research&assignment=${proj.code}`}
                      className="text-xs font-semibold text-cyan-300 hover:text-white"
                    >
                      Apply &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7: Geographic Coverage */}
        <section id="geographic-coverage" className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-[4px] bg-teal-500/10 border border-teal-500/25 text-teal-300 text-xs font-mono font-bold uppercase mb-2">
              07 · Geographic Research Coverage
            </span>
            <h2 className="text-2xl font-black text-white">
              Five Western Himalayan Subregions &amp; Global Remote Collaboration
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {SUBREGIONS_5.map((reg) => (
              <div
                key={reg.name}
                className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1.5"
              >
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{reg.name}</span>
                </div>
                <p className="text-[10px] font-mono text-cyan-300">{reg.districts}</p>
                <p className="text-[11px] text-slate-400 leading-relaxed">{reg.focus}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-cyan-500/20 flex items-start gap-3">
              <Globe2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-white">International &amp; Diaspora Scholars:</strong> Remote participation in satellite calibration, climate reanalysis, hydrological modelling, and statutory synthesis is open worldwide; physical fieldwork requires authorized local institutional partnership.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-amber-500/20 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-white">Permissions &amp; Mountain Safety Rule:</strong> All fieldwork must comply strictly with local civil permissions, wildlife/forest entry permits, institutional authorization, and seasonal weather/hazard safety restrictions.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 8: Selection Rubric, 8-Stage Operational Workflow & Timeline */}
        <section id="selection-process" className="space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-[4px] bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-mono font-bold uppercase mb-2">
              08 · Participation, Evaluation &amp; Operational Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Eight-Stage Operational Lifecycle &amp; 100-Point Scientific Rubric
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {OPERATIONAL_WORKFLOW_8_STAGES.map((st) => (
              <div
                key={st.stage}
                className="glass-panel p-4 rounded-2xl border border-white/10 bg-slate-900/60 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center">
                    {st.stage}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{st.statusCode}</span>
                </div>
                <h3 className="text-sm font-bold text-white">{st.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{st.summary}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-white/10 bg-slate-900/60 space-y-4">
              <h3 className="text-base font-bold text-white">
                Scientific Evaluation Rubric (Total: 100%)
              </h3>
              <div className="space-y-2.5">
                {EVALUATION_RUBRIC_100.map((r) => (
                  <div key={r.criterion} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200">{r.criterion}</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {r.weightPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                        style={{ width: `${r.weightPercent * 3}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-white/10 bg-slate-900/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Proposed Service Review Targets</span>
                </h3>
                <span className="text-[10px] font-mono text-amber-300">
                  Planning Targets Only
                </span>
              </div>
              <div className="divide-y divide-white/5 text-xs">
                {PROCESSING_TIMELINE_TARGETS.map((t) => (
                  <div key={t.stage} className="py-2 flex items-center justify-between gap-3">
                    <span className="text-slate-300">{t.stage}</span>
                    <span className="font-mono text-slate-200 text-right">{t.target}</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 italic pt-1">
                Disclosure: Timelines above represent proposed institutional service targets, not guaranteed processing commitments.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 9, 10, 11: Supervision & QA, Funding Status, Outcomes & Recognition */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Section 9 */}
          <section id="supervision-qa" className="glass-panel p-6 rounded-3xl border border-cyan-500/20 bg-slate-900/60 space-y-3">
            <span className="text-[11px] font-mono uppercase font-bold text-cyan-300">
              09 · Supervision &amp; Quality Assurance
            </span>
            <h2 className="text-xl font-black text-white">
              Scientific Verification &amp; Data Hygiene
            </h2>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Coordinated across KEW&rsquo;s 15 thematic desks and the <Link href="/about/secretariat" className="text-cyan-300 underline">Executive Secretariat</Link>.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Mandatory WGS84 GPS metadata, instrument calibration notes, and explicit measurement uncertainty reporting.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Automatic &ge;10 km coordinate masking for threatened or poaching-sensitive flora and fauna.</span>
              </li>
            </ul>
          </section>

          {/* Section 10 */}
          <section id="funding-status" className="glass-panel p-6 rounded-3xl border border-amber-500/25 bg-slate-900/60 space-y-3">
            <span className="text-[11px] font-mono uppercase font-bold text-amber-300">
              10 · Funding &amp; Sponsorship Governance
            </span>
            <h2 className="text-xl font-black text-white">
              Three Transparent Support Categories
            </h2>
            <div className="space-y-2.5">
              {FUNDING_SUPPORT_CATEGORIES_3.map((cat) => (
                <div key={cat.id} className="p-3 rounded-xl bg-slate-950/75 border border-white/5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{cat.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{cat.kewCommitment}</p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              KEW never advertises funded stipends, lab access, equipment, employment, or academic credit unless committed arrangements are in place. Organizations wishing to sponsor fellowships may inquire via <Link href="/about/csr-collaborations" className="underline text-amber-300">CSR &amp; Grants</Link>.
            </p>
          </section>

          {/* Section 11 */}
          <section id="outcomes-recognition" className="glass-panel p-6 rounded-3xl border border-emerald-500/20 bg-slate-900/60 space-y-3">
            <span className="text-[11px] font-mono uppercase font-bold text-emerald-300">
              11 · Research Outcomes &amp; Recognition
            </span>
            <h2 className="text-xl font-black text-white">
              Attribution, Open Datasets &amp; Credentials
            </h2>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <Award className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Named scholarly attribution on accepted datasets and syntheses (with ORCID verification &amp; signed written consent).</span>
              </li>
              <li className="flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Invitation to present validated findings in KEW&rsquo;s <Link href="/webinars" className="text-emerald-300 underline">Webinars &amp; Conferences</Link> symposium tracks.</span>
              </li>
              <li className="flex items-start gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Verifiable completion and data-contribution records issued upon final scientific validation.</span>
              </li>
            </ul>
          </section>
        </div>

        {/* SECTION 12: Applications & Frequently Asked Questions */}
        <section id="applications-faq" className="glass-panel p-6 sm:p-10 rounded-3xl border border-white/10 bg-slate-900/65 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="inline-block px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono font-bold uppercase mb-2">
                12 · Common Application &amp; Frequently Asked Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Ready to Align Your Research or Apply for an Assignment?
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/research-opportunities/apply"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm"
              >
                <Send className="w-4 h-4" />
                <span>Open Common Application</span>
              </Link>
              <Link
                href="/research-opportunities/application-status"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white border border-white/15 font-semibold text-xs sm:text-sm"
              >
                <SearchCheck className="w-4 h-4 text-emerald-400" />
                <span>Check Application Status</span>
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            {RESEARCH_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl bg-slate-950/80 border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
