'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { ResearchOpportunitiesNav } from '@/components/research-opportunities/ResearchOpportunitiesNav';
import {
  PROPOSED_RESEARCH_ASSIGNMENTS,
  SCIENTIFIC_ALIGNMENT_DOMAINS_15,
} from '@/data/research-opportunities';
import {
  ArrowRight,
  ExternalLink,
  Filter,
  FolderKanban,
  MapPin,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export default function ResearchProjectsRegistryPage() {
  const [selectedDomain, setSelectedDomain] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(
    () => [
      'ALL',
      ...Array.from(
        new Set(PROPOSED_RESEARCH_ASSIGNMENTS.map((a) => a.opportunityCategory))
      ),
    ],
    []
  );

  const filtered = useMemo(() => {
    return PROPOSED_RESEARCH_ASSIGNMENTS.filter((item) => {
      if (selectedDomain !== 'ALL' && item.domainId !== selectedDomain) return false;
      if (
        selectedCategory !== 'ALL' &&
        item.opportunityCategory !== selectedCategory
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          item.code,
          item.title,
          item.scientificDivision,
          item.geographicStudyArea,
          item.problemAndObjectives,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedDomain, selectedCategory, searchQuery]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <Heading
        icon={<FolderKanban className="w-5 h-5 text-emerald-400" />}
        label="KEW Ground-Truthing & Scientific Validation Assignment Registry"
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              Research Opportunities &amp; Assignment Dossiers
            </span>
          </>
        }
        subtitle="Standardized 15-field ground-truthing and validation dossiers connecting Western Himalayan academic dissertations, faculty field courses, and research teams directly with KEW intelligence modules."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Research & Capacity Building', href: '/research-opportunities' },
          { label: 'Assignment Registry' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/research-opportunities/apply?pathway=bring-your-research"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>Bring Your Own Research</span>
            </Link>
            <Link
              href="/research-opportunities/apply?pathway=undertake-kew-research"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold text-sm"
            >
              <Send className="w-4 h-4" />
              <span>Apply for an Assignment</span>
            </Link>
          </div>
        }
      />

      <ResearchOpportunitiesNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10 max-w-6xl">
        {/* Transparent Funding Disclosure */}
        <div className="p-5 sm:p-6 rounded-2xl bg-amber-950/20 border border-amber-500/30 flex items-start gap-3.5">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm text-slate-200">
            <p className="font-bold text-amber-300 uppercase tracking-wider font-mono text-xs">
              Funding &amp; Status Disclosure — Proposed Scoping Dossiers
            </p>
            <p className="leading-relaxed">
              Every assignment in this registry represents a <strong className="text-white">proposed scientific validation study</strong> whose dedicated external funding is <strong className="text-amber-200">not yet secured</strong>. These dossiers are open immediately for <strong className="text-white">self-supported university dissertations, faculty-led academic coursework, and remote geospatial collaboration</strong>, as well as institutional CSR/philanthropic sponsorship scoping.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10 bg-slate-900/70 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
              Search Reference, Topic, or Location
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g., KEW-RCB-CRYO-001, snow, flood, wetland..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
              Scientific Domain
            </label>
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            >
              <option value="ALL">All 15 Scientific Domains</option>
              {SCIENTIFIC_ALIGNMENT_DOMAINS_15.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.scientificArea} ({d.portfolioName})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
              Opportunity Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Assignment Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-400" />
              Showing {filtered.length} of {PROPOSED_RESEARCH_ASSIGNMENTS.length} standardized assignment dossiers
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((proj) => (
              <article
                key={proj.code}
                className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/10 bg-slate-900/65 flex flex-col justify-between gap-5 hover:border-emerald-500/35 transition-all"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                      {proj.code}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Proposed &bull; Funding Not Yet Secured
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                      {proj.opportunityCategory} &middot; {proj.scientificDivision}
                    </p>
                    <h2 className="text-lg sm:text-xl font-black text-white mt-1 leading-snug">
                      {proj.title}
                    </h2>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {proj.problemAndObjectives}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/5">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Study Area
                      </span>
                      <span className="text-slate-200 font-semibold flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">{proj.subregion}</span>
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/5">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Expected Duration
                      </span>
                      <span className="text-slate-200 font-semibold block mt-0.5 truncate">
                        {proj.expectedDuration}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={proj.relevantKewModuleRoute}
                    className="text-xs text-slate-400 hover:text-cyan-300 inline-flex items-center gap-1"
                  >
                    <span>Module: {proj.relevantKewModuleLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/research-opportunities/projects/${proj.slug}`}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-white/10"
                    >
                      15-Field Dossier
                    </Link>
                    <Link
                      href={`/research-opportunities/apply?pathway=undertake-kew-research&assignment=${proj.code}`}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <span>Apply</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
