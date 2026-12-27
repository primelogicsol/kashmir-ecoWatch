'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { submitToOperations } from '@/lib/operationsClient';
import {
  EXECUTIVE_SECRETARIAT_CHARTER,
  MODELLING_SPECIALISTS_APPOINTMENT_REGISTRY,
  SECRETARIAT_COMMUNICATION_ROUTING_TABLE,
  SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS,
  type UnifiedInstitutionalEnquiryCategory,
} from '@/data/modelling-specialists-appointment-registry';
import {
  Award,
  Building2,
  Landmark,
  Users,
  Globe2,
  Activity,
  Map,
  Radio,
  Network,
  LeafyGreen,
  Droplets,
  Mail,
  Send,
  CheckCircle2,
  Clock,
  Shield,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  FileText,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  Phone,
  MapPin,
  Workflow,
  Calendar,
  Newspaper,
  Microscope,
  ExternalLink,
  Satellite,
  Sprout,
  Feather,
  Scale,
  Compass,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe2,
  Activity,
  Map,
  Radio,
  Network,
  LeafyGreen,
  Droplets,
  Satellite,
  Sprout,
  Shield,
  Feather,
  Scale,
  Compass,
};

const QUICK_JUMP_SECTIONS = [
  { num: '01', id: 'institutional-mandate', label: 'Mandate' },
  { num: '02', id: 'office-esg', label: 'Office of the ESG' },
  { num: '03', id: 'org-structure', label: 'Org Structure' },
  { num: '04', id: 'eight-secretariats', label: '14 Secretariats' },
  { num: '05', id: 'dual-portfolios', label: '15 Dual Portfolios' },
  { num: '06', id: 'communication-matrix', label: 'Comms Matrix' },
  { num: '07', id: 'academic-outreach', label: 'Academic Outreach' },
  { num: '08', id: 'gov-international', label: 'Gov & International' },
  { num: '09', id: 'research-fellowships', label: 'Research & Fellowships' },
  { num: '10', id: 'conferences-exchanges', label: 'Conferences' },
  { num: '11', id: 'media-public', label: 'Media & Public' },
  { num: '12', id: 'official-channels', label: 'Official Channels' },
  { num: '13', id: 'enquiry-pathways', label: 'Enquiry Router' },
  { num: '14', id: 'governance-hierarchy', label: 'Governance Charter' },
];

export default function ExecutiveSecretariatPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<UnifiedInstitutionalEnquiryCategory>('Universities');
  const [portfolioFilter, setPortfolioFilter] = useState<'all' | 'esg' | 'secretaries'>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [formData, setFormData] = useState({
    contactName: '',
    email: '',
    organization: '',
    countryOrRegion: '',
    subjectTitle: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [trackingId, setTrackingId] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const esgRecord = MODELLING_SPECIALISTS_APPOINTMENT_REGISTRY[0];
  const eightSecretariats = MODELLING_SPECIALISTS_APPOINTMENT_REGISTRY.slice(1);

  const filteredPortfolios = MODELLING_SPECIALISTS_APPOINTMENT_REGISTRY.filter((item) => {
    if (portfolioFilter === 'esg') return item.seatId === 'kew-mod-01';
    if (portfolioFilter === 'secretaries') return item.seatId !== 'kew-mod-01';
    return true;
  });

  const activePathway =
    SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS.find((p) => p.category === selectedCategory) ||
    SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS[0];

  const handleCopyMailbox = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(
        EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.centralMailbox
      );
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleSelectPathway = (cat: UnifiedInstitutionalEnquiryCategory) => {
    setSelectedCategory(cat);
    const el = document.getElementById('secretariat-intake-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const buildSecretariatMailtoUrl = (refId: string) => {
    const subjectSummary =
      formData.subjectTitle.trim() ||
      `${selectedCategory} Institutional Correspondence — ${formData.organization.trim() || formData.contactName.trim()}`;
    const subject = encodeURIComponent(
      `[${refId}] [KEW Secretariat · ${selectedCategory}] ${subjectSummary}`
    );
    const body = encodeURIComponent(
      [
        `Tracking Reference ID: ${refId}`,
        `Secretariat Routing Desk: ${activePathway.secretariatDeskLabel}`,
        `Responsible Secretary: ${activePathway.proposedPortfolioLead} (${activePathway.proposedDesignation})`,
        `Institutional Category: ${selectedCategory}`,
        `Sender Name: ${formData.contactName.trim()}`,
        `Sender Email: ${formData.email.trim()}`,
        `Organization / Affiliation: ${formData.organization.trim() || 'Independent'}`,
        `Country / Subregion: ${formData.countryOrRegion.trim() || 'Not specified'}`,
        '',
        'Message / Proposal:',
        formData.message.trim(),
      ].join('\n')
    );
    return `mailto:${activePathway.centralMailbox}?subject=${subject}&body=${body}`;
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.contactName.trim() || !formData.email.trim() || !formData.message.trim()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const subjectSummary =
      formData.subjectTitle.trim() ||
      `${selectedCategory} Institutional Correspondence — ${formData.organization.trim() || formData.contactName.trim()}`;

    const structuredDetails = [
      `[Executive Secretariat Routing Desk]: ${activePathway.secretariatDeskLabel}`,
      `[Recipient Sector]: ${selectedCategory}`,
      `[Portfolio Secretary]: ${activePathway.proposedPortfolioLead} (${activePathway.proposedDesignation})`,
      `[Country / Region]: ${formData.countryOrRegion.trim() || 'Not specified'}`,
      `[Central Mailbox]: ${activePathway.centralMailbox}`,
      '',
      formData.message.trim(),
    ].join('\n');

    const res = await submitToOperations({
      sourcePage: '/about/secretariat',
      title: `[Secretariat · ${selectedCategory}] ${subjectSummary}`,
      category: `Executive Secretariat — ${selectedCategory}`,
      ownerName: formData.contactName.trim(),
      ownerEmail: formData.email.trim(),
      organization: formData.organization.trim() || undefined,
      district: formData.countryOrRegion.trim() || 'Western Himalayas / International',
      details: structuredDetails,
      priority: activePathway.defaultPriority,
    });

    if (!res.success && res.error) {
      setSubmitError(res.error);
      setIsSubmitting(false);
      return;
    }

    const issuedRef = res.trackingId || `KEW-SEC-${Date.now().toString().slice(-6)}`;
    setTrackingId(issuedRef);
    setSubmitted(true);
    setIsSubmitting(false);

    // Trigger IONOS MX mailto dispatch in background (reusing /about/contact delivery mechanism)
    try {
      window.location.href = buildSecretariatMailtoUrl(issuedRef);
    } catch {}
  };

  const macroStats = [
    {
      value: '1 + 14',
      label: 'Secretariat Structure',
      sub: '1 Executive Secretary-General · 14 Portfolio Secretaries',
      icon: Landmark,
      color: 'text-emerald-400',
    },
    {
      value: '15 / 15',
      label: 'Scientific Divisions',
      sub: 'Complete 15-division dual-portfolio coverage',
      icon: Workflow,
      color: 'text-cyan-400',
    },
    {
      value: '16',
      label: 'Institutional Strength',
      sub: '1 Founder · 1 ESG · 14 Functional Secretaries',
      icon: Users,
      color: 'text-sky-400',
    },
    {
      value: '<24h',
      label: 'Triage & Routing SLA',
      sub: 'contact@kashmir-ecowatch.com central intake',
      icon: Clock,
      color: 'text-amber-400',
    },
    {
      value: 'USA HQ',
      label: 'Secretariat Seat',
      sub: 'Loudoun County, Virginia, USA',
      icon: Building2,
      color: 'text-purple-400',
    },
    {
      value: 'CC BY-NC',
      label: 'Open Science Ethos',
      sub: 'Non-commercial public correspondence',
      icon: ShieldCheck,
      color: 'text-rose-400',
    },
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200 pb-20">
      {/* ─── Hero Surface ────────────────────────────────────────────────────────── */}
      <Heading
        icon={<Landmark className="w-5 h-5 text-emerald-400" />}
        label="Executive Secretariat USA · Institutional Communications & Global Outreach"
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              Executive Secretariat &amp; Institutional Communications Directorate
            </span>
          </>
        }
        subtitle="Operating under the Office of the Founder & Honorary Director to coordinate global academic partnerships, university outreach, government relations, research & fellowship documentation, scientific conferences, civil-society engagement, and official correspondence across Dr. Kumar’s Kashmir EcoWatch."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About', href: '/about' },
          { label: 'Executive Secretariat' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#enquiry-pathways"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all duration-300"
            >
              <span>Route Institutional Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#dual-portfolios"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 hover:text-white border border-cyan-500/30 font-semibold text-sm transition-all duration-300"
            >
              <Users className="w-4 h-4 text-cyan-400" />
              <span>15 Dual-Portfolio Seats</span>
            </a>
            <Link
              href="/about/founder"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-white border border-purple-500/30 font-semibold text-sm transition-all duration-300"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Office of the Founder</span>
            </Link>
          </div>
        }
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 pt-8">
        {/* ─── Macro KPI Banner ────────────────────────────────────────────────── */}
        <section className="relative z-20">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {macroStats.map((stat, idx) => (
                <div
                  key={idx}
                  className="glass-panel p-4 sm:p-5 rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md flex flex-col justify-between hover:border-emerald-500/40 transition-all shadow-xl min-h-[140px] overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-2 gap-1">
                    <span
                      className={`font-black tracking-tight leading-none ${
                        stat.value.length > 6 ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
                      } ${stat.color}`}
                    >
                      {stat.value}
                    </span>
                    <stat.icon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0 opacity-70" />
                  </div>
                  <div className="mt-auto">
                    <p className="text-xs sm:text-sm font-bold text-white leading-tight line-clamp-2">
                      {stat.label}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 leading-tight mt-1 line-clamp-2">
                      {stat.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 14-Section Directory Strip ──────────────────────────────────────── */}
        <section aria-label="Secretariat Section Index">
          <div className="max-w-6xl mx-auto">
            <div className="p-3 rounded-2xl bg-slate-900/70 border border-white/10 flex items-center gap-2 overflow-x-auto">
              {QUICK_JUMP_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-emerald-500/15 border border-white/5 hover:border-emerald-500/30 text-[11px] font-semibold text-slate-300 hover:text-emerald-300 whitespace-nowrap transition-colors"
                >
                  <span className="font-mono text-[10px] text-emerald-400">{sec.num}</span>
                  <span>{sec.label}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ─── SECTION 1: Institutional Mandate ────────────────────────────────── */}
        <section id="institutional-mandate" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto glass-panel p-7 sm:p-10 rounded-3xl border border-emerald-500/20 bg-slate-900/70 shadow-2xl space-y-6">
            <div className="max-w-4xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest font-mono">
                <span>Section 01 · Institutional Mandate</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
                Centralizing Worldwide Institutional Communications Under Scientific Stewardship
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                The <strong className="text-white">Executive Secretariat &amp; Institutional Communications Directorate</strong> serves as the permanent administrative and diplomatic nerve center of <strong className="text-white">Dr. Kumar&rsquo;s Kashmir EcoWatch</strong> (Global Institute for Advanced Environmental Studies). Operating under the strategic policy authority of the <strong className="text-emerald-300">Office of the Founder &amp; Honorary Director</strong>, the Secretariat handles day-to-day institutional engagement so founding leadership remains focused on scientific policy, long-term ecological strategy, and institutional integrity.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-white/10">
              {[
                {
                  title: 'Academic & University Liaison',
                  desc: 'Structuring collaborative research frameworks, visiting lectures, student field programmes, and open-data exchange with regional and international universities.',
                  icon: GraduationCap,
                  color: 'text-cyan-400',
                },
                {
                  title: 'Statutory & Inter-Agency Relations',
                  desc: 'Transmitting desk-verified environmental syntheses, hazard intelligence briefings, and accountability dossiers to statutory departments and multilateral bodies.',
                  icon: Landmark,
                  color: 'text-blue-400',
                },
                {
                  title: 'Research & Fellowship Coordination',
                  desc: 'Managing incoming research proposals, archival documentation, laboratory protocols, and operational readiness for field ground-truthing fellowships.',
                  icon: Microscope,
                  color: 'text-emerald-400',
                },
              ].map((pillar, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-slate-950/70 border border-white/5 space-y-2"
                >
                  <pillar.icon className={`w-6 h-6 ${pillar.color}`} />
                  <h3 className="text-base font-bold text-white">{pillar.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── SECTION 2: Office of the Executive Secretary-General ────────────── */}
        <section id="office-esg" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto glass-panel p-7 sm:p-10 rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-slate-900 via-slate-900/95 to-cyan-950/20 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-xs font-bold uppercase tracking-widest font-mono">
                  <span>Section 02 · Office of the Executive Secretary-General</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Executive Coordination &amp; Global Academic Portfolio
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  The Office of the Executive Secretary-General coordinates day-to-day operations across all fourteen functional secretariats while directly leading university-level correspondence and international academic affairs.
                </p>

                <div className="p-5 rounded-2xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
                  <div>
                    <h3 className="text-xl font-bold text-white">{esgRecord.name}</h3>
                    <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider mt-0.5">
                      {esgRecord.secretariatPortfolio.executiveDesignation}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-white/10 text-xs text-slate-300 space-y-1">
                    <p>
                      <strong className="text-white">Retained Scientific Portfolio:</strong>{' '}
                      {esgRecord.scientificPortfolio.originalDesignation} (
                      {esgRecord.scientificPortfolio.commit64554b9d_expertise})
                    </p>
                    <p>
                      <strong className="text-white">Direct Recipient Desk:</strong>{' '}
                      Universities, Research Institutions &amp; International Academic Partnerships
                    </p>
                    <p>
                      <strong className="text-white">Reports To:</strong>{' '}
                      {esgRecord.secretariatPortfolio.reportsTo}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="p-6 rounded-2xl bg-slate-950/70 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">
                      Six-Point Mandate of the Executive Secretary-General
                    </h3>
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                      Charter Article II
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier2SecretariatHead.mandate.map(
                      (item, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 flex items-start gap-2.5"
                        >
                          <span className="w-5 h-5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-200 leading-relaxed">{item}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 3: Secretariat Organizational Structure ─────────────────── */}
        <section id="org-structure" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-widest font-mono mb-2">
                <span>Section 03 · Secretariat Organizational Structure</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Three-Tier Institutional Command &amp; Secretariat Architecture
              </h2>
            </div>

            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-6">
              {/* Tier 1 */}
              <div className="max-w-2xl mx-auto p-5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-slate-950 to-emerald-950/30 border border-purple-500/35 text-center space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-purple-300 font-bold">
                  Tier 1 · Strategic &amp; Policy Authority
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier1StrategicAuthority.holderName}
                </h3>
                <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier1StrategicAuthority.title}
                </p>
                <p className="text-xs text-slate-300 max-w-xl mx-auto">
                  {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier1StrategicAuthority.authorityScope}
                </p>
              </div>

              <div className="flex justify-center">
                <div className="w-px h-6 bg-gradient-to-b from-purple-500/50 to-cyan-500/50" />
              </div>

              {/* Tier 2 */}
              <div className="max-w-2xl mx-auto p-5 rounded-2xl bg-slate-950/90 border border-cyan-500/35 text-center space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
                  Tier 2 · Day-to-Day Directorate Coordination
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier2SecretariatHead.proposedHolderName}
                </h3>
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier2SecretariatHead.title}
                </p>
                <p className="text-xs text-slate-300 max-w-xl mx-auto">
                  {EXECUTIVE_SECRETARIAT_CHARTER.administrativeChain.tier2SecretariatHead.authorityScope}
                </p>
              </div>

              <div className="flex justify-center">
                <div className="w-px h-6 bg-gradient-to-b from-cyan-500/50 to-emerald-500/50" />
              </div>

              {/* Tier 3 */}
              <div className="space-y-3">
                <div className="text-center">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                    Tier 3 · Fourteen Functional Portfolio Secretariats · 15/15 Scientific Divisions Covered (Total Institutional Strength: 16)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {eightSecretariats.map((sec) => (
                    <div
                      key={sec.seatId}
                      className="p-3.5 rounded-xl bg-slate-950/80 border border-white/10 space-y-1"
                    >
                      <p className="text-xs font-bold text-white leading-snug">
                        {sec.secretariatPortfolio.executiveDesignation}
                      </p>
                      <p className="text-[11px] text-emerald-300 font-semibold">{sec.name}</p>
                      <p className="text-[10px] text-slate-400">
                        Desk: {sec.secretariatPortfolio.primaryRecipientCategory}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 4: Fourteen Functional Secretariats ─────────────────────── */}
        <section id="eight-secretariats" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest font-mono mb-2">
                <span>Section 04 · Fourteen Functional Secretariats</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Departmental Secretariats &amp; Complete 15-Division Scientific Coverage
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-3xl mt-1">
                Each functional secretariat manages specialized external correspondence while remaining anchored in a core Western Himalayan scientific or governance division.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {eightSecretariats.map((item) => {
                const IconComp = ICON_MAP[item.historicalUiTokens.lucideIcon] || Globe2;
                return (
                  <div
                    key={item.seatId}
                    className={`glass-panel p-5 rounded-2xl border ${item.historicalUiTokens.cardBorderBgClass} flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-center">
                          <IconComp className={`w-5 h-5 ${item.historicalUiTokens.accentColorClass}`} />
                        </div>
                      </div>
                      <h3 className="text-sm font-bold text-white leading-snug">
                        {item.secretariatPortfolio.executiveDesignation}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.secretariatPortfolio.communicationResponsibilities}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-white/10 text-[11px] space-y-0.5">
                      <div className="text-slate-400">
                        Secretary: <strong className="text-white">{item.name}</strong>
                      </div>
                      <div className="text-emerald-400 font-mono text-[10px]">
                        Sector: {item.secretariatPortfolio.primaryRecipientCategory}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── SECTION 5: Scientific & Administrative Dual Portfolios (9 Cards) ── */}
        <section id="dual-portfolios" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-bold uppercase tracking-widest font-mono mb-2">
                  <span>Section 05 · Scientific &amp; Administrative Dual Portfolios</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Executive Secretariat &amp; Scientific Modelling Portfolios
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 max-w-3xl mt-1">
                  Uniting scientific modelling specializations, primary analytical engines, and technical outputs alongside institutional communication portfolios.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-900 border border-white/10 self-start">
                {[
                  { id: 'all', label: 'All 15 Dual Seats' },
                  { id: 'esg', label: 'Executive Secretary-General (1)' },
                  { id: 'secretaries', label: 'Portfolio Secretaries (14)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPortfolioFilter(tab.id as typeof portfolioFilter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      portfolioFilter === tab.id
                        ? 'bg-emerald-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPortfolios.map((member) => {
                const IconComp = ICON_MAP[member.historicalUiTokens.lucideIcon] || Globe2;
                return (
                  <div
                    key={member.seatId}
                    className={`glass-panel p-6 rounded-3xl border ${member.historicalUiTokens.cardBorderBgClass} flex flex-col justify-between gap-4 shadow-xl`}
                  >
                    <div className="space-y-4">
                      {/* Header Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-center shrink-0">
                          <IconComp className={`w-6 h-6 ${member.historicalUiTokens.accentColorClass}`} />
                        </div>
                      </div>

                      {/* Identity */}
                      <div>
                        <h3 className="text-xl font-bold text-white">{member.name}</h3>
                        <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider mt-1">
                          {member.secretariatPortfolio.executiveDesignation}
                        </p>
                      </div>

                      {/* Portfolio A: Executive Secretariat */}
                      <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-emerald-500/20 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-400">
                            I · Executive Secretariat Portfolio
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {member.secretariatPortfolio.primaryRecipientCategory}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {member.secretariatPortfolio.communicationResponsibilities}
                        </p>
                      </div>

                      {/* Portfolio B: Scientific Modelling / Technical Portfolio */}
                      <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-cyan-500/20 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-400">
                            {member.scientificPortfolio.portfolioHeading}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-white">
                          {member.scientificPortfolio.originalDesignation}
                        </p>
                        <p className="text-[11px] text-cyan-200 font-medium">
                          {member.scientificPortfolio.commit64554b9d_expertise}
                        </p>
                        <p className="text-[11px] text-slate-300">
                          <strong className="text-slate-200">
                            {member.scientificPortfolio.engineLabel}:
                          </strong>{' '}
                          {member.scientificPortfolio.commit64554b9d_primaryModelEngine}
                        </p>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          <strong className="text-slate-300">Outputs:</strong>{' '}
                          {member.scientificPortfolio.commit64554b9d_focusAndOutputs}
                        </p>
                      </div>
                    </div>

                    {/* Footer Channel & Division Metadata */}
                    <div className="pt-3 border-t border-white/10 flex flex-col gap-1 text-[10px] font-mono text-slate-400">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-emerald-300/90 truncate">
                          {member.secretariatPortfolio.mailboxChannel}
                        </span>
                      </div>
                      <div className="space-y-0.5 text-slate-300 leading-snug">
                        {member.scientificPortfolio.coveredDivisions.map((divName) => (
                          <div key={divName}>Division of {divName}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── SECTION 6: Institutional Communication Responsibilities ─────────── */}
        <section id="communication-matrix" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 space-y-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs font-bold uppercase tracking-widest font-mono mb-2">
                <span>Section 06 · Institutional Communication Responsibilities</span>
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Recipient Assignment &amp; Central Mailbox Routing Ledger
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                All external communications are logged through <span className="font-mono text-emerald-300">contact@kashmir-ecowatch.com</span> and routed to the designated portfolio desk under Executive Secretary-General coordination.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[760px]">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400 font-mono">
                    <th className="py-2.5 pr-3">Recipient Category</th>
                    <th className="py-2.5 px-3">Responsible Secretary</th>
                    <th className="py-2.5 px-3">Secretariat Designation</th>
                    <th className="py-2.5 px-3">Scientific Division</th>
                    <th className="py-2.5 pl-3">Official Mailbox</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {SECRETARIAT_COMMUNICATION_ROUTING_TABLE.map((row) => (
                    <tr key={row.seatId} className="hover:bg-white/[0.03]">
                      <td className="py-3 pr-3 font-bold text-white">{row.recipientCategory}</td>
                      <td className="py-3 px-3 text-emerald-300 font-semibold whitespace-nowrap">
                        {row.responsibleSecretary}
                      </td>
                      <td className="py-3 px-3 text-slate-200">{row.executiveDesignation}</td>
                      <td className="py-3 px-3 text-cyan-300/90 text-[11px]">
                        {row.coveredDivisionLabel}
                      </td>
                      <td className="py-3 pl-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                        {row.centralMailbox}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ─── SECTIONS 7–11: Domain Engagement Pillars ────────────────────────── */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SECTION 7: Academic & University Outreach */}
          <section
            id="academic-outreach"
            className="scroll-mt-28 glass-panel p-6 sm:p-8 rounded-3xl border border-cyan-500/20 bg-slate-900/60 space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[11px] font-bold uppercase tracking-wider font-mono">
              <span>Section 07 · Academic &amp; University Outreach</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Universities, Colleges, Schools &amp; Faculty Engagement
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Coordinated jointly by the <strong className="text-white">Office of the Executive Secretary-General</strong> (universities &amp; international academic partnerships) and the <strong className="text-white">Secretariat for Education &amp; Academic Outreach</strong> (colleges, schools, student practicums, and Outdoor Classroom cohorts).
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Departmental data-sharing dialogues with Western Himalayan and international environmental science faculties (explicitly disclosing non-endorsement unless a formal Bilateral MoU is signed).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>College GIS/limnology seminars and free school enrollment in the 8-stage Outdoor Classroom &amp; Adopt-an-Ecosystem programme.</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/environmental-calendar/outdoor-classroom"
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
              >
                <span>Outdoor Classroom Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/about/partners"
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
              >
                <span>Academic Ecosystem Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* SECTION 8: Government & International Relations */}
          <section
            id="gov-international"
            className="scroll-mt-28 glass-panel p-6 sm:p-8 rounded-3xl border border-blue-500/20 bg-slate-900/60 space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] font-bold uppercase tracking-wider font-mono">
              <span>Section 08 · Government &amp; International Relations</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Statutory Departments &amp; Multilateral Mountain Frameworks
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Managed through the <strong className="text-white">Secretariat for Government &amp; Institutional Affairs</strong> alongside the <strong className="text-white">Secretariat for Conferences &amp; International Relations</strong> to provide open, non-partisan scientific syntheses across all five Western Himalayan subregions.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Official transmission of 24-section KEW-EIAI accountability reports, Sectoral EIA assessments, and multi-hazard briefings to statutory authorities.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Alignment of regional ecological indicators with UNDRR Sendai, UN SDGs (6, 11, 13, 15), Ramsar RSIS, and Kunming-Montreal GBF targets.</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/environmental-investigations/accountability"
                className="text-xs font-bold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
              >
                <span>Statutory Accountability Matrix</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* SECTION 9: Research, Scholarship & Fellowship Coordination */}
          <section
            id="research-fellowships"
            className="scroll-mt-28 glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/25 bg-slate-900/60 space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-bold uppercase tracking-wider font-mono">
              <span>Section 09 · Research, Scholarship &amp; Fellowship Coordination</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Coordinated Fellowship Administration &amp; Empirical Ground-Truthing
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Structured with clear non-overlapping responsibilities: the <strong className="text-white">Secretariat for Research Coordination &amp; Institutional Documentation</strong> (<strong className="text-emerald-300">Dr. David Chen</strong>) manages research proposals, fellowship administration, and archival records, while the <strong className="text-white">Secretariat for Field Research &amp; Citizen Science Programmes</strong> (<strong className="text-emerald-300">Dr. Caren Cooper</strong>) leads university field teams, student apprenticeships, and empirical ground-truthing campaigns.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Standardized proposal intake, chain-of-custody field protocol documentation, and 8-stage validation routing for empirical observations.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Permanent correspondence logging, fellow dossier archiving, and CC BY-NC 4.0 open-science publication compliance.</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/research-opportunities"
                className="text-xs font-bold text-emerald-300 hover:text-white inline-flex items-center gap-1"
              >
                <span>Research &amp; Capacity Building</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/research-library"
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
              >
                <span>Research Library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/share-data"
                className="text-xs font-bold text-teal-400 hover:text-teal-300 inline-flex items-center gap-1"
              >
                <span>Dataset Deposit Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* SECTION 10: Conferences & Scientific Exchanges */}
          <section
            id="conferences-exchanges"
            className="scroll-mt-28 glass-panel p-6 sm:p-8 rounded-3xl border border-rose-500/20 bg-slate-900/60 space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[11px] font-bold uppercase tracking-wider font-mono">
              <span>Section 10 · Conferences &amp; Scientific Exchanges</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Symposiums, Webinars &amp; International Delegations
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Coordinated by the <strong className="text-white">Secretariat for Conferences &amp; International Relations</strong> to convene multi-disciplinary symposiums, virtual scientific halls, and host-institution partnerships.
            </p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>Speaker invitation governance (requiring confirmed written opt-in prior to public speaker listing), abstract review routing, and verifiable attendance credentials.</span>
              </li>
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>University co-hosting workflows via KEW&rsquo;s Virtual Scientific Hall and 2027–2028 scientific calendar.</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/webinars"
                className="text-xs font-bold text-rose-400 hover:text-rose-300 inline-flex items-center gap-1"
              >
                <span>Webinars &amp; Conferences Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/webinars/host-a-conference"
                className="text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1"
              >
                <span>Co-Host a Symposium</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        </div>

        {/* ─── SECTION 11: Media & Public Communications ───────────────────────── */}
        <section id="media-public" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/20 bg-slate-900/60">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] font-bold uppercase tracking-wider font-mono">
                  <span>Section 11 · Media &amp; Public Communications</span>
                </div>
                <h2 className="text-2xl font-black text-white">
                  Press Briefings, Scientific Fact-Verification &amp; Public Outreach
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  The <strong className="text-white">Secretariat for Media &amp; Scientific Communications</strong> serves newspapers, broadcasters, and environmental journalists with provenance-verified datasets and technical briefings, while the <strong className="text-white">Secretariat for Public Engagement &amp; Community Outreach</strong> leads public ecological literacy and awareness alongside the <strong className="text-white">Secretariat for NGO &amp; Civil Society Affairs</strong> and the <strong className="text-white">Secretariat for Field Research &amp; Citizen Science Programmes</strong>.
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1.5">
                  <Newspaper className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">Press &amp; Media Desk</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Rapid data-provenance checks, hazard context briefings, and open citation support under CC BY-NC 4.0.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1.5">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Citizen &amp; NGO Desk</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Community steward networks, watershed cleanups, and wildlife GPS-masked reporting campaigns.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 12: Official Correspondence Channels ────────────────────── */}
        <section id="official-channels" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-widest font-mono mb-2">
                <span>Section 12 · Official Correspondence Channels</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Executive Secretariat USA — Verified Seat &amp; Central Mailbox
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Address Block */}
              <div className="glass-panel p-6 rounded-3xl border border-purple-500/30 bg-purple-950/15 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-purple-500/20 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-purple-400" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      Secretariat Seat
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.officeName}
                  </h3>
                  <div className="text-xs text-slate-300 leading-relaxed space-y-0.5">
                    <p className="font-semibold text-white">
                      {EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.institutionLine1}
                    </p>
                    <p>
                      {EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.institutionLine2}
                    </p>
                    <p className="text-slate-400">
                      {EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.location}
                    </p>
                  </div>
                </div>
                <div className="pt-3 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Official Portal</span>
                  <a
                    href={EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.websiteUrl}
                    className="font-mono text-purple-300 hover:underline inline-flex items-center gap-1"
                  >
                    <span>kashmir-ecowatch.com</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Central Mailbox */}
              <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-emerald-950/15 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Central Mailbox
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">Unified Secretariat Intake</h3>
                  <a
                    href={`mailto:${EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.centralMailbox}`}
                    className="text-sm sm:text-base font-mono font-bold text-emerald-300 hover:text-emerald-200 break-all block"
                  >
                    {EXECUTIVE_SECRETARIAT_CHARTER.officialCommunicationChannel.centralMailbox}
                  </a>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    All fifteen Secretariat portfolios operate exclusively through this central institutional mailbox for unified auditability and &lt;24h SLA triage.
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" /> &lt;24h Routing SLA
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMailbox}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Executive Voice & Contact Portal */}
              <div className="glass-panel p-6 rounded-3xl border border-sky-500/30 bg-sky-950/15 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-sky-500/20 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-sky-400" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                      Executive Liaison
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">Voice Desk &amp; Portal</h3>
                  <a
                    href="tel:+19166990091"
                    className="text-base font-mono font-bold text-sky-300 hover:text-sky-200 block"
                  >
                    +1 916 699 0091
                  </a>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Weekend senior institutional coordination (Sat–Sun EST) and unified Operations Communications Center ticket tracking.
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">Sat – Sun (EST)</span>
                  <Link
                    href="/about/contact"
                    className="text-sky-300 hover:text-white font-semibold inline-flex items-center gap-1"
                  >
                    <span>Contact Desk</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 13: Institutional Enquiry Pathways (11 Categories) ──────── */}
        <section id="enquiry-pathways" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest font-mono mb-2">
                <span>Section 13 · Institutional Enquiry Pathways</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Unified Institutional Enquiry Routing Mechanism
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-3xl mt-1">
                Select your institutional category below to route correspondence directly through KEW&rsquo;s existing unified Communications Center engine (<span className="font-mono text-emerald-300">contact@kashmir-ecowatch.com</span>) across all 15 Secretariat portfolios with automatic <span className="font-mono text-slate-300">KEW-SEC</span> tracking ID issuance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Category Selector Cards (5 Cols) */}
              <div className="lg:col-span-5 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  1. Select Institutional Sector ({SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS.length} Pathways)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 lg:max-h-[600px] lg:overflow-y-auto lg:pr-1">
                  {SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS.map((pathway) => {
                    const isSelected = pathway.category === selectedCategory;
                    return (
                      <button
                        key={pathway.id}
                        type="button"
                        onClick={() => handleSelectPathway(pathway.category)}
                        className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-400/50 shadow-lg shadow-emerald-950/40'
                            : 'bg-slate-900/60 border-white/10 hover:border-white/25 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">{pathway.category}</span>
                          {isSelected && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-400 text-slate-950 font-bold">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-emerald-300 font-medium mt-1 truncate">
                          {pathway.secretariatDeskLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Unified Intake Form Reusing Existing Operations Engine (7 Cols) */}
              <div
                id="secretariat-intake-form"
                className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/60 shadow-2xl space-y-6"
              >
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/25 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                      Active Routing Destination
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Mailbox: {activePathway.centralMailbox}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {activePathway.secretariatDeskLabel}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {activePathway.scopeSummary}
                  </p>
                  <p className="text-[11px] text-slate-400 pt-1">
                    Responsible Secretary:{' '}
                    <strong className="text-slate-200">{activePathway.proposedPortfolioLead}</strong>{' '}
                    ({activePathway.proposedDesignation})
                  </p>
                </div>

                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      Institutional Correspondence Logged
                    </h3>
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-500/30 inline-block">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Unified Operations Tracking Reference (&lt;24h SLA)
                      </span>
                      <span className="text-lg font-mono font-bold text-emerald-300">
                        {trackingId}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                      Routed to <strong className="text-white">{activePathway.secretariatDeskLabel}</strong> via{' '}
                      <span className="font-mono text-emerald-300">contact@kashmir-ecowatch.com</span>. You may also transmit attachments directly quoting reference{' '}
                      <strong className="font-mono text-white">{trackingId}</strong>.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <a
                        data-testid="secretariat-mailto-dispatch"
                        href={buildSecretariatMailtoUrl(trackingId)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Open in Email Client</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setFormData({
                            contactName: '',
                            email: '',
                            organization: '',
                            countryOrRegion: '',
                            subjectTitle: '',
                            message: '',
                          });
                        }}
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="sec-sector-select"
                          className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                        >
                          Institutional Category <span className="text-rose-400">*</span>
                        </label>
                        <select
                          id="sec-sector-select"
                          value={selectedCategory}
                          onChange={(e) =>
                            setSelectedCategory(
                              e.target.value as UnifiedInstitutionalEnquiryCategory
                            )
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm"
                        >
                          {SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS.map((p) => (
                            <option key={p.id} value={p.category}>
                              {p.category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="sec-country"
                          className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                        >
                          Country / Subregion
                        </label>
                        <input
                          id="sec-country"
                          type="text"
                          placeholder="e.g., Kashmir / USA / UK / Switzerland"
                          value={formData.countryOrRegion}
                          onChange={(e) =>
                            setFormData({ ...formData, countryOrRegion: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="sec-name"
                          className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                        >
                          Full Name &amp; Title <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="sec-name"
                          type="text"
                          required
                          placeholder="Prof. / Dr. / Official Representative"
                          value={formData.contactName}
                          onChange={(e) =>
                            setFormData({ ...formData, contactName: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sec-email"
                          className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                        >
                          Official Email <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="sec-email"
                          type="email"
                          required
                          placeholder="name@university-or-agency.org"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="sec-org"
                          className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                        >
                          Institution / Organization
                        </label>
                        <input
                          id="sec-org"
                          type="text"
                          placeholder="University / Department / Laboratory / NGO"
                          value={formData.organization}
                          onChange={(e) =>
                            setFormData({ ...formData, organization: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sec-subject"
                          className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                        >
                          Correspondence Subject
                        </label>
                        <input
                          id="sec-subject"
                          type="text"
                          placeholder="Academic partnership, invitation, or data inquiry"
                          value={formData.subjectTitle}
                          onChange={(e) =>
                            setFormData({ ...formData, subjectTitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sec-message"
                        className="text-xs font-bold text-slate-300 mb-1.5 block uppercase tracking-wider"
                      >
                        Institutional Message / Proposal <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        id="sec-message"
                        rows={4}
                        required
                        placeholder="Provide details of your institutional inquiry, collaboration proposal, invitation, or documentation request..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-emerald-500 outline-none text-white text-xs sm:text-sm resize-none"
                      />
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 disabled:opacity-60 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {isSubmitting
                          ? 'Routing to Executive Secretariat...'
                          : `Dispatch to ${selectedCategory} Secretariat Desk`}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 14: Governance & Reporting Hierarchy ────────────────────── */}
        <section id="governance-hierarchy" className="scroll-mt-28">
          <div className="max-w-6xl mx-auto glass-panel p-7 sm:p-10 rounded-3xl border border-white/10 bg-slate-900/50 space-y-6">
            <div className="max-w-4xl space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest font-mono">
                <span>Section 14 · Governance &amp; Reporting Hierarchy</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Separation of Strategic Policy, Day-to-Day Coordination &amp; Departmental Engagement
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                All fifteen dual-portfolio positions unite core Western Himalayan scientific modelling and regulatory-governance responsibilities across all 15/15 scientific divisions with designated Executive Secretariat communication portfolios operating centrally through <span className="font-mono text-emerald-300">contact@kashmir-ecowatch.com</span> (total institutional strength: 16 including the Founder &amp; Honorary Director).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-950/75 border border-purple-500/25 space-y-2">
                <Shield className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">
                  1. Founder Policy Reservation
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The Founder &amp; Honorary Director retains final authority over institutional charter policy, bilateral MoU execution, and strategic research mandates while remaining insulated from routine correspondence triage.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-950/75 border border-cyan-500/25 space-y-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  2. Institutional Correspondence &amp; Record Standards
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  All official correspondence, academic invitations, and partnership proposals are logged through the central Secretariat mailbox with structured attribution, ORCID verification standards, and archival documentation.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-950/75 border border-emerald-500/25 space-y-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  3. Non-Commercial Philanthropic Stewardship
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Maintained with zero commercial monetization under Dr. Kumar Foundation USA &amp; Kumar Trust USA, with CC BY-NC 4.0 open-science licensing on eligible KEW syntheses and CSR engineering stewardship by Prime Logic Solutions USA.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-slate-400">
                Explore linked institutional governance &amp; leadership portals:
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/about/governance"
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
                >
                  Institutional Governance
                </Link>
                <Link
                  href="/about/founder"
                  className="px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-xs font-semibold text-purple-200 transition-colors"
                >
                  Institutional Leadership
                </Link>
                <Link
                  href="/about/contributors"
                  className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-200 transition-colors"
                >
                  Contributors &amp; Onboarding
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
