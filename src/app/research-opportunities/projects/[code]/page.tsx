import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { ResearchOpportunitiesNav } from '@/components/research-opportunities/ResearchOpportunitiesNav';
import {
  EVALUATION_RUBRIC_100,
  PROPOSED_RESEARCH_ASSIGNMENTS,
} from '@/data/research-opportunities';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileText,
  Send,
  ShieldAlert,
} from 'lucide-react';

export default async function ResearchAssignmentDossierPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = decodeURIComponent(code).trim().toLowerCase();

  const dossier = PROPOSED_RESEARCH_ASSIGNMENTS.find(
    (a) => a.slug.toLowerCase() === normalized || a.code.toLowerCase() === normalized
  );

  if (!dossier) {
    notFound();
  }

  const dossierRows = [
    { num: '01', label: 'Research Reference Number', value: dossier.code },
    { num: '02', label: 'Scientific Division & Category', value: `${dossier.scientificDivision} (${dossier.opportunityCategory})` },
    { num: '03', label: 'Research Problem & Objectives', value: dossier.problemAndObjectives },
    {
      num: '04',
      label: 'Connected KEW Scientific Module',
      value: dossier.relevantKewModuleLabel,
      href: dossier.relevantKewModuleRoute,
    },
    { num: '05', label: 'Geographic Study Area', value: `${dossier.geographicStudyArea} (${dossier.subregion})` },
    { num: '06', label: 'Eligible Applicants & Required Qualifications', value: `${dossier.eligibleApplicants}. ${dossier.requiredQualifications}` },
    { num: '07', label: 'Research Methodology', value: dossier.methodology },
    { num: '08', label: 'Required Instruments & Datasets', value: dossier.requiredInstrumentsAndDatasets },
    { num: '09', label: 'Expected Time Commitment', value: `${dossier.expectedDuration} · Mode: ${dossier.participationMode}` },
    { num: '10', label: 'Academic Supervision Requirements', value: dossier.supervisionRequirements },
    { num: '11', label: 'Fieldwork Permissions & Safety Conditions', value: dossier.permissionsAndSafetyConditions },
    { num: '12', label: 'Funding & Expense Status', value: dossier.fundingAndExpenseStatus },
    { num: '14', label: 'Application Window / Call Status', value: dossier.applicationWindowStatus },
    { num: '15', label: 'Scientific Evaluation Criteria', value: dossier.evaluationCriteriaSummary },
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <Heading
        icon={<FileText className="w-5 h-5 text-emerald-400" />}
        label={`${dossier.statusBanner} · ${dossier.code}`}
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              {dossier.title}
            </span>
          </>
        }
        subtitle={`${dossier.scientificDivision} · ${dossier.geographicStudyArea}`}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Research & Capacity Building', href: '/research-opportunities' },
          { label: 'Assignments', href: '/research-opportunities/projects' },
          { label: dossier.code },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/research-opportunities/apply?pathway=undertake-kew-research&assignment=${dossier.code}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20"
            >
              <Send className="w-4 h-4" />
              <span>Apply for Assignment {dossier.code}</span>
            </Link>
            <Link
              href={`/submit-observation?assignment=${dossier.code}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold text-sm"
            >
              <Camera className="w-4 h-4" />
              <span>Submit Linked Field Observation</span>
            </Link>
          </div>
        }
      />

      <ResearchOpportunitiesNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10 max-w-5xl">
        {/* Explicit Non-Funded Scoping Notice */}
        <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/35 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-200 space-y-1">
            <p className="font-mono font-bold uppercase text-xs text-amber-300">
              {dossier.statusBanner}
            </p>
            <p className="leading-relaxed">
              This dossier represents a structured KEW scientific validation specification, not an active cash-funded grant call. Researchers and university teams with existing academic support or remote analytical capacity may apply for collaborative scientific alignment immediately.
            </p>
          </div>
        </div>

        {/* 15-Field Standard Dossier Specification */}
        <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/65 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Standard 15-Field Research Assignment Dossier
            </h2>
            <span className="font-mono text-xs text-emerald-400 font-bold">
              Ref: {dossier.code}
            </span>
          </div>

          <div className="divide-y divide-white/5 text-xs sm:text-sm">
            {dossierRows.map((row) => (
              <div
                key={row.num}
                className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4"
              >
                <div className="md:col-span-4 font-bold text-slate-300 flex items-start gap-2">
                  <span className="font-mono text-xs text-emerald-400 mt-0.5">
                    {row.num}
                  </span>
                  <span>{row.label}</span>
                </div>
                <div className="md:col-span-8 text-slate-200 leading-relaxed">
                  {row.href ? (
                    <Link
                      href={row.href}
                      className="text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1.5"
                    >
                      <span>{row.value}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    row.value
                  )}
                </div>
              </div>
            ))}

            {/* Field 13: Deliverables List */}
            <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4">
              <div className="md:col-span-4 font-bold text-slate-300 flex items-start gap-2">
                <span className="font-mono text-xs text-emerald-400 mt-0.5">13</span>
                <span>Expected Scientific Deliverables</span>
              </div>
              <div className="md:col-span-8 space-y-2">
                {dossier.expectedDeliverables.map((deliv, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{deliv}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Evaluation Rubric Breakdown */}
        <section className="glass-panel p-6 rounded-3xl border border-white/10 bg-slate-900/60 space-y-4">
          <h3 className="text-base font-bold text-white">
            Scientific Evaluation Rubric Weights
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {EVALUATION_RUBRIC_100.map((item) => (
              <div
                key={item.criterion}
                className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5 flex flex-col justify-between gap-2"
              >
                <span className="text-xs text-slate-300 leading-snug">
                  {item.criterion}
                </span>
                <span className="text-lg font-mono font-black text-emerald-400">
                  {item.weightPercent}%
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/research-opportunities/projects"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Assignment Registry</span>
          </Link>
          <Link
            href={`/research-opportunities/apply?pathway=undertake-kew-research&assignment=${dossier.code}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm"
          >
            <span>Proceed to Common Application</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
