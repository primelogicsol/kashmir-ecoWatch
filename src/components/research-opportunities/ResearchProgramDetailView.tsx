'use client';

import React from 'react';
import Link from 'next/link';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { ResearchOpportunitiesNav } from '@/components/research-opportunities/ResearchOpportunitiesNav';
import {
  DETAILED_PROGRAM_SPECS,
  EVALUATION_RUBRIC_100,
  PROPOSED_RESEARCH_ASSIGNMENTS,
  type ResearchProgramSlug,
} from '@/data/research-opportunities';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileCheck,
  FolderKanban,
  Landmark,
  Microscope,
  SearchCheck,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export function ResearchProgramDetailView({ slug }: { slug: ResearchProgramSlug }) {
  const spec = DETAILED_PROGRAM_SPECS[slug];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <Heading
        icon={<Microscope className="w-5 h-5 text-emerald-400" />}
        label={`KEW Research & Capacity Building · Pathway ${spec.number} (${spec.code})`}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              {spec.title}
            </span>
          </>
        }
        subtitle={spec.subtitle}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Research & Capacity Building', href: '/research-opportunities' },
          { label: spec.title },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/research-opportunities/apply?program=${spec.slug}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all"
            >
              <span>Submit Application / Research Interest</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/research-opportunities/projects"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold text-sm transition-all"
            >
              <FolderKanban className="w-4 h-4" />
              <span>View Proposed Assignments</span>
            </Link>
            <Link
              href="/research-opportunities/application-status"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/15 font-semibold text-sm transition-all"
            >
              <SearchCheck className="w-4 h-4 text-emerald-400" />
              <span>Track Application</span>
            </Link>
          </div>
        }
      />

      <ResearchOpportunitiesNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12 max-w-6xl">
        {/* Program Mandate & Secretariat Desk */}
        <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/20 bg-slate-900/70 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono font-bold uppercase">
              <Landmark className="w-3.5 h-3.5" />
              <span>Coordinating Desk: {spec.secretariatLeadDesk}</span>
            </span>
            <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded">
              Proposed Program Standard · Institutional Alignment Open
            </span>
          </div>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{spec.overview}</p>
        </section>

        {/* Eligibility, Duration & Governance Requirements Table */}
        <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-5">
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Eligibility, Duration &amp; Participation Standards
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                  <th className="py-3 pr-4 w-56">Category</th>
                  <th className="py-3 pl-4">Program Standard &amp; Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {spec.requirementsTable.map((row) => (
                  <tr key={row.category} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 pr-4 font-bold text-emerald-300 align-top">
                      {row.category}
                    </td>
                    <td className="py-3.5 pl-4 text-slate-200 leading-relaxed">
                      {row.requirement}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Six-Tier Fellowship Table (if Fellowships) */}
        {spec.fellowshipTiers && (
          <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/25 bg-slate-900/65 space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-mono uppercase text-purple-300 font-bold">
                Internal KEW Fellowship Classifications
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Six Fellowship Categories &amp; Proposed Durations
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-3 pr-4">Fellowship Category</th>
                    <th className="py-3 px-4">Eligibility</th>
                    <th className="py-3 pl-4">Proposed Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {spec.fellowshipTiers.map((t) => (
                    <tr key={t.id}>
                      <td className="py-3.5 pr-4 font-bold text-white">{t.category}</td>
                      <td className="py-3.5 px-4 text-slate-300">{t.eligibility}</td>
                      <td className="py-3.5 pl-4 font-mono text-purple-300 whitespace-nowrap">
                        {t.proposedDuration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Scope & Expected Deliverables */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-4">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>{spec.scopeHeading}</span>
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
              {spec.scopeItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-5 glass-panel p-6 sm:p-8 rounded-3xl border border-cyan-500/20 bg-slate-900/60 space-y-4">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-400" />
              <span>Expected Scientific Deliverables</span>
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
              {spec.expectedDeliverables.map((item, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/75 border border-white/5 leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <h3 className="text-xs font-mono uppercase font-bold text-slate-400">
                100-Point Evaluation Weights
              </h3>
              <div className="space-y-1.5">
                {EVALUATION_RUBRIC_100.map((r) => (
                  <div
                    key={r.criterion}
                    className="flex items-center justify-between gap-2 text-xs text-slate-300"
                  >
                    <span className="truncate">{r.criterion}</span>
                    <span className="font-mono font-bold text-emerald-400 shrink-0">
                      {r.weightPercent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Mandatory Funding, Safety & Institutional Disclosures */}
        <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-500/30 bg-amber-950/15 space-y-3">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider font-mono">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Mandatory Governance, Funding &amp; Safety Disclosures</span>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
            {spec.governanceAndDisclosures.map((d, idx) => (
              <li key={idx} className="leading-relaxed">
                &bull; {d}
              </li>
            ))}
          </ul>
        </section>

        {/* Two Pathways + Related Proposed Assignments */}
        <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-white">
                Apply via Either Research Initiation Pathway
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Align your ongoing university dissertation/research (&ldquo;Bring Your Research&rdquo;) or select a proposed KEW ground-truthing assignment dossier.
              </p>
            </div>
            <Link
              href={`/research-opportunities/apply?program=${spec.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shrink-0"
            >
              <Award className="w-4 h-4" />
              <span>Apply to {spec.title}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PROPOSED_RESEARCH_ASSIGNMENTS.slice(0, 3).map((a) => (
              <Link
                key={a.code}
                href={`/research-opportunities/projects/${a.slug}`}
                className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 hover:border-emerald-500/40 transition-all space-y-2 block"
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="text-emerald-400 font-bold">{a.code}</span>
                  <span className="text-amber-300">Proposed · Unfunded</span>
                </div>
                <h3 className="text-sm font-bold text-white leading-snug">{a.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{a.problemAndObjectives}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
