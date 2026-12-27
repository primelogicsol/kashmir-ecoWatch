'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { ResearchOpportunitiesNav } from '@/components/research-opportunities/ResearchOpportunitiesNav';
import { useAuth } from '@/context/AuthContext';
import {
  APPLICANT_CLASSIFICATIONS,
  DETAILED_PROGRAM_SPECS,
  FUNDING_SUPPORT_CATEGORIES_3,
  PROPOSED_RESEARCH_ASSIGNMENTS,
  SCIENTIFIC_ALIGNMENT_DOMAINS_15,
  type ApplicantClassificationId,
  type FellowshipTierId,
  type ResearchInitiationPathway,
  type ResearchProgramSlug,
} from '@/data/research-opportunities';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  SearchCheck,
  Send,
  UserCheck,
} from 'lucide-react';

const SUPPORT_OPTIONS = [
  'Environmental datasets & baseline syntheses',
  'Satellite imagery & GIS methodological guidance',
  'Scientific mentorship & thematic desk review',
  'Research protocol & field calibration templates',
  'Academic / faculty co-supervision alignment',
  'Laboratory protocol coordination (where partner lab arranged)',
  'Future sponsored scholarship / fellowship consideration (when funded call opens)',
  'Open-data publication & CC BY-NC 4.0 attribution',
] as const;

const SUBREGION_OPTIONS = [
  'Kashmir Valley',
  'Jammu',
  'Ladakh',
  'Azad Jammu & Kashmir',
  'Gilgit-Baltistan',
  'Pan-Western Himalayan (Multi-Subregion)',
  'International / Remote Geospatial',
] as const;

function CommonApplicationFormInner() {
  const searchParams = useSearchParams();
  const { user, isLoggedIn } = useAuth();

  const initialProgram = (searchParams.get('program') || 'field-research') as
    | ResearchProgramSlug
    | 'ground-truthing';
  const initialAssignment = (searchParams.get('assignment') || '').toUpperCase();
  const initialPathway: ResearchInitiationPathway =
    searchParams.get('pathway') === 'undertake-kew-research' || Boolean(initialAssignment)
      ? 'undertake-kew-research'
      : 'bring-your-research';

  const [initiationPathway, setInitiationPathway] =
    useState<ResearchInitiationPathway>(initialPathway);
  const [programTrack, setProgramTrack] = useState<
    ResearchProgramSlug | 'ground-truthing'
  >(initialProgram);
  const [fellowshipTier, setFellowshipTier] =
    useState<FellowshipTierId>('junior-research');
  const [assignmentCode, setAssignmentCode] = useState<string>(
    initialAssignment || PROPOSED_RESEARCH_ASSIGNMENTS[0].code
  );
  const [applicantClassification, setApplicantClassification] =
    useState<ApplicantClassificationId>('faculty-member');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    telephone: '',
    subregion: 'Kashmir Valley',
    district: 'Srinagar',
    institution: '',
    departmentOrDesignation: '',
    qualifications: '',
    researchSpecializations: '',
    orcidId: '',
    cvOrPublicationsRef: '',
    researchTitle: '',
    scientificPortfolioId: 'cryosphere',
    researchObjectives: '',
    studyLocation: '',
    methodology: '',
    groundTruthingContribution: '',
    expectedDeliverables: '',
    availableFacilitiesOrEquipment: '',
    proposedDuration: '12 weeks',
    supervisorOrInstitutionalContact: '',
    supervisorEmail: '',
    fundingCategory: 'independent-academic' as
      | 'independent-academic'
      | 'institutional-collaborative'
      | 'sponsored-call',
    conflictOfInterestNote: '',
  });

  const [supportRequested, setSupportRequested] = useState<string[]>([
    SUPPORT_OPTIONS[0],
    SUPPORT_OPTIONS[2],
  ]);

  const [declarations, setDeclarations] = useState({
    scientificIntegrity: false,
    researchEthics: false,
    dataOwnershipAndSharing: false,
    conflictOfInterestDisclosed: false,
    fieldSafetyCompliance: false,
    institutionalAuthorization: false,
    accuracyAttested: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [duplicateRef, setDuplicateRef] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    verificationCode: string;
    assignedDesk: string;
    scientificPortfolio: string;
    workflowStatus: string;
    createdAt: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<'ref' | 'pin' | null>(null);

  // Pre-fill from existing authenticated KEW contributor session (avoiding duplicate identities)
  useEffect(() => {
    if (isLoggedIn && user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        district: prev.district || user.district || 'Srinagar',
        institution: prev.institution || user.institution || '',
      }));
    }
  }, [isLoggedIn, user]);

  // Auto-align fields when an assignment code is selected under "Undertake KEW Research"
  useEffect(() => {
    if (initiationPathway === 'undertake-kew-research' && assignmentCode) {
      const match = PROPOSED_RESEARCH_ASSIGNMENTS.find(
        (a) => a.code === assignmentCode
      );
      if (match) {
        setFormData((prev) => ({
          ...prev,
          researchTitle: prev.researchTitle || match.title,
          scientificPortfolioId: match.domainId,
          studyLocation: prev.studyLocation || match.geographicStudyArea,
          proposedDuration: prev.proposedDuration || match.expectedDuration,
        }));
      }
    }
  }, [initiationPathway, assignmentCode]);

  const activeClassMeta =
    APPLICANT_CLASSIFICATIONS.find((c) => c.id === applicantClassification) ||
    APPLICANT_CLASSIFICATIONS[0];

  const toggleSupport = (item: string) => {
    setSupportRequested((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleCopy = (val: string, field: 'ref' | 'pin') => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setDuplicateRef(null);

    try {
      const res = await fetch('/api/research-opportunities/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantClassification,
          programTrack,
          fellowshipTier:
            programTrack === 'fellowships' ? fellowshipTier : undefined,
          initiationPathway,
          assignmentCode:
            initiationPathway === 'undertake-kew-research'
              ? assignmentCode
              : undefined,
          ...formData,
          existingContributorRef: isLoggedIn && user ? user.id : undefined,
          supportRequested,
          declarations: {
            ...declarations,
            conflictOfInterestNote: formData.conflictOfInterestNote || undefined,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        if (res.status === 409 && json.existingReferenceId) {
          setDuplicateRef(json.existingReferenceId);
        }
        setErrorMessage(json.error || 'Submission could not be saved.');
        setSubmitting(false);
        return;
      }

      setReceipt(json.data);
      setSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Network or database connection error.');
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="max-w-3xl mx-auto glass-panel p-7 sm:p-10 rounded-3xl border border-emerald-500/35 bg-slate-900/80 shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
              PostgreSQL Persistent Record Confirmed
            </span>
            <h2 className="text-2xl font-black text-white">
              Research Application Registered
            </h2>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Your application has been durably stored in the Kashmir EcoWatch PostgreSQL research registry and routed to <strong className="text-white">{receipt.assignedDesk}</strong>. Please save both credentials below: your <strong className="text-emerald-300">Application Reference ID</strong> and your one-time <strong className="text-amber-300">Verification Access Code</strong> (shown once for privacy-protected tracking).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-1.5">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">
              Unique Application Reference
            </span>
            <div className="flex items-center justify-between gap-2">
              <span
                data-testid="issued-rcb-reference"
                className="text-lg font-mono font-black text-emerald-300"
              >
                {receipt.referenceId}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(receipt.referenceId, 'ref')}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedField === 'ref' ? (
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

          <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/35 space-y-1.5">
            <span className="text-[10px] font-mono uppercase text-amber-300 block flex items-center gap-1">
              <KeyRound className="w-3 h-3" /> One-Time Verification Access Code
            </span>
            <div className="flex items-center justify-between gap-2">
              <span
                data-testid="issued-rcb-pin"
                className="text-lg font-mono font-black text-amber-300"
              >
                {receipt.verificationCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(receipt.verificationCode, 'pin')}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedField === 'pin' ? (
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
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/75 border border-white/10 text-xs text-slate-300 space-y-1">
          <div>
            <strong className="text-white">Aligned Portfolio:</strong>{' '}
            {receipt.scientificPortfolio}
          </div>
          <div>
            <strong className="text-white">Current Lifecycle Status:</strong>{' '}
            <span className="font-mono text-emerald-400">
              Stage 1 &middot; {receipt.workflowStatus}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href={`/research-opportunities/application-status?ref=${encodeURIComponent(
              receipt.referenceId
            )}`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm"
          >
            <SearchCheck className="w-4 h-4" />
            <span>Track Application Status Now</span>
          </Link>
          <Link
            href="/research-opportunities"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm"
          >
            <span>Return to Research Hub</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      {/* Existing Contributor Session Integration Banner */}
      {isLoggedIn && user ? (
        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/35 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs sm:text-sm">
            <UserCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-white">
                Connected to Existing KEW Contributor Profile ({user.email})
              </p>
              <p className="text-xs text-slate-300">
                No duplicate account required — your contributor identity is automatically linked.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-slate-300">
            Already registered as a KEW contributor? Sign in to pre-fill your profile without creating a duplicate identity, or apply directly below.
          </span>
          <Link
            href="/auth?mode=signin"
            className="text-emerald-400 hover:text-emerald-300 font-bold whitespace-nowrap"
          >
            Sign In (Optional) &rarr;
          </Link>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-xs sm:text-sm text-rose-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-rose-300">{errorMessage}</p>
            {duplicateRef && (
              <p>
                Track your existing application here:{' '}
                <Link
                  href={`/research-opportunities/application-status?ref=${encodeURIComponent(
                    duplicateRef
                  )}`}
                  className="underline font-mono font-bold text-white"
                >
                  {duplicateRef}
                </Link>
              </p>
            )}
          </div>
        </div>
      )}

      {/* STEP 0: Research Initiation Pathway & Program Track */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/25 bg-slate-900/70 space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
            Pathway &amp; Program Selection
          </span>
          <h2 className="text-xl font-black text-white">
            Select Research Initiation Mode &amp; Program Track
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              id: 'bring-your-research' as ResearchInitiationPathway,
              title: 'Bring Your Research',
              desc: 'Align an ongoing or proposed university dissertation, faculty study, or institutional dataset with KEW.',
            },
            {
              id: 'undertake-kew-research' as ResearchInitiationPathway,
              title: 'Undertake KEW Research',
              desc: 'Apply to execute a pre-scoped KEW ground-truthing or scientific validation assignment dossier.',
            },
          ].map((pw) => {
            const active = initiationPathway === pw.id;
            return (
              <button
                key={pw.id}
                type="button"
                onClick={() => setInitiationPathway(pw.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400 shadow-lg'
                    : 'bg-slate-950/70 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{pw.title}</span>
                  {active && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-400 text-slate-950 font-bold">
                      Selected
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{pw.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="rcb-program"
              className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
            >
              Program Track <span className="text-rose-400">*</span>
            </label>
            <select
              id="rcb-program"
              value={programTrack}
              onChange={(e) => setProgramTrack(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            >
              <option value="field-research">01 · Scientific Field Research</option>
              <option value="apprenticeships">02 · Apprenticeship Program (18+)</option>
              <option value="internships">03 · Internship Program (4–24 weeks)</option>
              <option value="scholarships">04 · Scholarship Program (Sponsorship-Gated)</option>
              <option value="fellowships">05 · Fellowship Program (Internal KEW Classification)</option>
              <option value="associateships">06 · Research Associateship (Faculty / Scholars)</option>
              <option value="ground-truthing">10 · Specific Ground-Truthing Assignment</option>
            </select>
          </div>

          {programTrack === 'fellowships' && (
            <div>
              <label
                htmlFor="rcb-fellowship-tier"
                className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
              >
                Internal KEW Fellowship Category
              </label>
              <select
                id="rcb-fellowship-tier"
                value={fellowshipTier}
                onChange={(e) =>
                  setFellowshipTier(e.target.value as FellowshipTierId)
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
              >
                {DETAILED_PROGRAM_SPECS.fellowships.fellowshipTiers?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.category} ({t.proposedDuration})
                  </option>
                ))}
              </select>
            </div>
          )}

          {initiationPathway === 'undertake-kew-research' && (
            <div className={programTrack === 'fellowships' ? 'sm:col-span-2' : ''}>
              <label
                htmlFor="rcb-assignment-code"
                className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
              >
                Selected KEW Assignment Dossier <span className="text-rose-400">*</span>
              </label>
              <select
                id="rcb-assignment-code"
                value={assignmentCode}
                onChange={(e) => setAssignmentCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
              >
                {PROPOSED_RESEARCH_ASSIGNMENTS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} — {a.title} (Funding Not Yet Secured)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* SECTION A: Applicant Classification */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/65 space-y-4">
        <span className="text-xs font-mono uppercase text-cyan-300 font-bold">
          Section A · Applicant Classification
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <label
              htmlFor="rcb-classification"
              className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
            >
              Applicant Category <span className="text-rose-400">*</span>
            </label>
            <select
              id="rcb-classification"
              value={applicantClassification}
              onChange={(e) =>
                setApplicantClassification(
                  e.target.value as ApplicantClassificationId
                )
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            >
              {APPLICANT_CLASSIFICATIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-cyan-500/25 text-xs text-slate-300">
            <span className="font-mono text-[10px] uppercase text-cyan-300 font-bold block mb-0.5">
              Category Verification Requirement
            </span>
            {activeClassMeta.verificationRequirement}
          </div>
        </div>
      </section>

      {/* SECTION B: Applicant & Credential Details */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/65 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
            Section B · Applicant &amp; Credential Details
          </span>
          <span className="text-[11px] font-mono text-slate-400 inline-flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-400" /> Credentials AES-256-GCM Encrypted at Rest
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="rcb-name" className="text-xs font-bold text-slate-300 block mb-1">
              Full Name / Focal Representative <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-name"
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Prof. / Dr. / Researcher Full Name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="rcb-email" className="text-xs font-bold text-slate-300 block mb-1">
              Official / Academic Email <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="name@university.edu"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="rcb-phone" className="text-xs font-bold text-slate-300 block mb-1">
              Telephone (Encrypted)
            </label>
            <input
              id="rcb-phone"
              type="tel"
              value={formData.telephone}
              onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
              placeholder="+91 / +92 / +1 ..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="rcb-orcid" className="text-xs font-bold text-slate-300 block mb-1">
              ORCID iD {activeClassMeta.recommendsOrcid && '(Recommended)'}
            </label>
            <input
              id="rcb-orcid"
              type="text"
              value={formData.orcidId}
              onChange={(e) => setFormData({ ...formData, orcidId: e.target.value })}
              placeholder="0000-0002-XXXX-XXXX"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="rcb-subregion" className="text-xs font-bold text-slate-300 block mb-1">
              Subregion <span className="text-rose-400">*</span>
            </label>
            <select
              id="rcb-subregion"
              value={formData.subregion}
              onChange={(e) => setFormData({ ...formData, subregion: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            >
              {SUBREGION_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rcb-district" className="text-xs font-bold text-slate-300 block mb-1">
              District / Base City <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-district"
              type="text"
              required
              value={formData.district}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
              placeholder="e.g., Srinagar, Leh, Jammu, Muzaffarabad, Gilgit..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="rcb-inst" className="text-xs font-bold text-slate-300 block mb-1">
              Institutional Affiliation
            </label>
            <input
              id="rcb-inst"
              type="text"
              value={formData.institution}
              onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
              placeholder="University / College / Institute / Independent"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="rcb-dept" className="text-xs font-bold text-slate-300 block mb-1">
              Department or Designation
            </label>
            <input
              id="rcb-dept"
              type="text"
              value={formData.departmentOrDesignation}
              onChange={(e) =>
                setFormData({ ...formData, departmentOrDesignation: e.target.value })
              }
              placeholder="e.g., Dept. of Earth Sciences · Doctoral Scholar"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rcb-qual" className="text-xs font-bold text-slate-300 block mb-1">
              Academic Qualifications &amp; Relevant Experience <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-qual"
              type="text"
              required
              value={formData.qualifications}
              onChange={(e) =>
                setFormData({ ...formData, qualifications: e.target.value })
              }
              placeholder="Degrees, disciplinary training, GIS/field instrumentation experience..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="rcb-spec" className="text-xs font-bold text-slate-300 block mb-1">
              Research Specializations
            </label>
            <input
              id="rcb-spec"
              type="text"
              value={formData.researchSpecializations}
              onChange={(e) =>
                setFormData({ ...formData, researchSpecializations: e.target.value })
              }
              placeholder="Glaciology, Limnology, Remote Sensing, Environmental Law..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="rcb-cv" className="text-xs font-bold text-slate-300 block mb-1">
              CV / Google Scholar / Publication DOI Reference (Encrypted)
            </label>
            <input
              id="rcb-cv"
              type="text"
              value={formData.cvOrPublicationsRef}
              onChange={(e) =>
                setFormData({ ...formData, cvOrPublicationsRef: e.target.value })
              }
              placeholder="Institutional profile URL, ORCID link, or key DOI"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
        </div>
      </section>

      {/* SECTION C: Research Proposal & Ground-Truthing Alignment */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/65 space-y-5">
        <span className="text-xs font-mono uppercase text-cyan-300 font-bold">
          Section C · Research Proposal &amp; KEW Scientific Alignment
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="rcb-title" className="text-xs font-bold text-slate-300 block mb-1">
              Research / Project Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-title"
              type="text"
              required
              value={formData.researchTitle}
              onChange={(e) =>
                setFormData({ ...formData, researchTitle: e.target.value })
              }
              placeholder="Concise scientific title of your ongoing study or selected assignment"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="rcb-portfolio" className="text-xs font-bold text-slate-300 block mb-1">
              Aligned KEW Scientific Portfolio <span className="text-rose-400">*</span>
            </label>
            <select
              id="rcb-portfolio"
              value={formData.scientificPortfolioId}
              onChange={(e) =>
                setFormData({ ...formData, scientificPortfolioId: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            >
              {SCIENTIFIC_ALIGNMENT_DOMAINS_15.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.portfolioName} — {d.scientificArea}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rcb-duration" className="text-xs font-bold text-slate-300 block mb-1">
              Proposed Duration <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-duration"
              type="text"
              required
              value={formData.proposedDuration}
              onChange={(e) =>
                setFormData({ ...formData, proposedDuration: e.target.value })
              }
              placeholder="e.g., 8 weeks / 6 months / 12 months"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rcb-location" className="text-xs font-bold text-slate-300 block mb-1">
              Geographic Study Location / Basin <span className="text-rose-400">*</span>
            </label>
            <input
              id="rcb-location"
              type="text"
              required
              value={formData.studyLocation}
              onChange={(e) =>
                setFormData({ ...formData, studyLocation: e.target.value })
              }
              placeholder="Specific catchment, lake, wetland, pass, district, or remote satellite tile extent"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rcb-obj" className="text-xs font-bold text-slate-300 block mb-1">
              Research Objectives &amp; Scientific Question <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="rcb-obj"
              rows={3}
              required
              value={formData.researchObjectives}
              onChange={(e) =>
                setFormData({ ...formData, researchObjectives: e.target.value })
              }
              placeholder="Summarize your primary scientific question and how it connects to Western Himalayan environmental baselines..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rcb-method" className="text-xs font-bold text-slate-300 block mb-1">
              Scientific Methodology &amp; Calibration Approach <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="rcb-method"
              rows={3}
              required
              value={formData.methodology}
              onChange={(e) =>
                setFormData({ ...formData, methodology: e.target.value })
              }
              placeholder="Describe sampling design, instruments, remote-sensing datasets, QA/QC checks, and uncertainty estimation..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white resize-none"
            />
          </div>

          <div>
            <label htmlFor="rcb-gt" className="text-xs font-bold text-slate-300 block mb-1">
              Ground-Truthing Contribution to KEW <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="rcb-gt"
              rows={2}
              required
              value={formData.groundTruthingContribution}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  groundTruthingContribution: e.target.value,
                })
              }
              placeholder="What empirical verification or calibration will this contribute?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white resize-none"
            />
          </div>

          <div>
            <label htmlFor="rcb-deliv" className="text-xs font-bold text-slate-300 block mb-1">
              Expected Datasets &amp; Deliverables <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="rcb-deliv"
              rows={2}
              required
              value={formData.expectedDeliverables}
              onChange={(e) =>
                setFormData({ ...formData, expectedDeliverables: e.target.value })
              }
              placeholder="Georeferenced CSV/GeoJSON, validation report, thesis summary..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rcb-equip" className="text-xs font-bold text-slate-300 block mb-1">
              Available Facilities, Laboratory Access, or Field Equipment
            </label>
            <input
              id="rcb-equip"
              type="text"
              value={formData.availableFacilitiesOrEquipment}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  availableFacilitiesOrEquipment: e.target.value,
                })
              }
              placeholder="e.g., University water-chemistry lab, GNSS receiver, QGIS/Earth Engine workstation..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="rcb-sup" className="text-xs font-bold text-slate-300 block mb-1">
              Academic Supervisor / Authorized Institutional Contact{' '}
              {(activeClassMeta.requiresSupervisor ||
                activeClassMeta.requiresInstitutionRep) && (
                <span className="text-rose-400">*</span>
              )}
            </label>
            <input
              id="rcb-sup"
              type="text"
              required={
                activeClassMeta.requiresSupervisor ||
                activeClassMeta.requiresInstitutionRep
              }
              value={formData.supervisorOrInstitutionalContact}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  supervisorOrInstitutionalContact: e.target.value,
                })
              }
              placeholder="Name, title & department (encrypted at rest)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="rcb-sup-email" className="text-xs font-bold text-slate-300 block mb-1">
              Supervisor / Institutional Contact Email
            </label>
            <input
              id="rcb-sup-email"
              type="email"
              value={formData.supervisorEmail}
              onChange={(e) =>
                setFormData({ ...formData, supervisorEmail: e.target.value })
              }
              placeholder="supervisor@university.edu"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
            />
          </div>
        </div>
      </section>

      {/* SECTION D: Funding & Support Requested */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/65 space-y-5">
        <span className="text-xs font-mono uppercase text-amber-300 font-bold">
          Section D · Funding Mode &amp; Scientific Support Requested
        </span>

        <div>
          <label
            htmlFor="rcb-funding"
            className="text-xs font-bold text-slate-300 block mb-1.5"
          >
            Research Support Category
          </label>
          <select
            id="rcb-funding"
            value={formData.fundingCategory}
            onChange={(e) =>
              setFormData({ ...formData, fundingCategory: e.target.value as any })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm text-white"
          >
            {FUNDING_SUPPORT_CATEGORIES_3.map((f) => (
              <option key={f.id} value={f.id}>
                {f.title} ({f.statusBadge})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SUPPORT_OPTIONS.map((opt) => {
            const checked = supportRequested.includes(opt);
            return (
              <label
                key={opt}
                className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 cursor-pointer transition-colors ${
                  checked
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-white'
                    : 'bg-slate-950/70 border-white/10 text-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSupport(opt)}
                  className="mt-0.5 accent-emerald-500"
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* SECTION E: Seven Mandatory Declarations */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/25 bg-slate-900/70 space-y-4">
        <span className="text-xs font-mono uppercase text-emerald-400 font-bold">
          Section E · Mandatory Scientific Integrity, Ethics &amp; Safety Declarations
        </span>

        <div className="space-y-2.5 text-xs sm:text-sm text-slate-200">
          {[
            {
              key: 'scientificIntegrity',
              label:
                '1. Scientific Integrity: All measurements, observations, and analyses will be authentic, unmanipulated, and accompanied by honest uncertainty metadata.',
            },
            {
              key: 'researchEthics',
              label:
                '2. Research Ethics & Conservation Sensitivity: I will respect local communities and enforce >=10 km coordinate masking for threatened or poaching-sensitive species.',
            },
            {
              key: 'dataOwnershipAndSharing',
              label:
                '3. Data Ownership & Open Science: I retain scholarly authorship while authorizing KEW to validate and publish agreed non-confidential syntheses under CC BY-NC 4.0 (unless a custom institutional DSA applies).',
            },
            {
              key: 'conflictOfInterestDisclosed',
              label:
                '4. Conflict of Interest: Any commercial, regulatory, or project-developer conflicts of interest are disclosed below (or none exist).',
            },
            {
              key: 'fieldSafetyCompliance',
              label:
                '5. Field Safety & Statutory Permissions: Any fieldwork will comply strictly with local administrative/forest/wildlife permits and avoid active hazard zones.',
            },
            {
              key: 'institutionalAuthorization',
              label:
                '6. Institutional / Academic Supervision: Where applying as an institution or supervised student, appropriate departmental/supervisor endorsement is in place or disclosed.',
            },
            {
              key: 'accuracyAttested',
              label:
                '7. Accuracy & Funding Acknowledgement: All submitted details are accurate, and I understand no cash stipend, employment, or academic credit is implied unless separately confirmed in writing.',
            },
          ].map((d) => (
            <label
              key={d.key}
              className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/75 border border-white/5 cursor-pointer"
            >
              <input
                type="checkbox"
                required
                checked={(declarations as any)[d.key]}
                onChange={(e) =>
                  setDeclarations({
                    ...declarations,
                    [d.key]: e.target.checked,
                  })
                }
                className="mt-1 accent-emerald-500"
              />
              <span className="leading-relaxed">{d.label}</span>
            </label>
          ))}
        </div>

        <div>
          <label htmlFor="rcb-coi" className="text-xs font-bold text-slate-400 block mb-1">
            Optional Conflict-of-Interest Disclosure Note
          </label>
          <input
            id="rcb-coi"
            type="text"
            value={formData.conflictOfInterestNote}
            onChange={(e) =>
              setFormData({ ...formData, conflictOfInterestNote: e.target.value })
            }
            placeholder="None, or specify any relevant funding/consulting relationship"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs text-white"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 disabled:opacity-60 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20 inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>
            {submitting
              ? 'Persisting Application to PostgreSQL...'
              : 'Submit Research Application'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </form>
  );
}

export default function CommonApplicationPortalPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <Heading
        icon={<Send className="w-5 h-5 text-emerald-400" />}
        label="KEW Common Research & Ground-Truthing Application Portal"
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              Submit Research Interest or Assignment Application
            </span>
          </>
        }
        subtitle="One unified, persistent PostgreSQL-backed intake serving institutions, faculty members, doctoral scholars, students (18+), and experienced citizen scientists across all six KEW research programs."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Research & Capacity Building', href: '/research-opportunities' },
          { label: 'Common Application' },
        ]}
      />

      <ResearchOpportunitiesNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto p-10 text-center text-sm text-slate-400">
              Loading Common Application Portal...
            </div>
          }
        >
          <CommonApplicationFormInner />
        </Suspense>
      </div>
    </main>
  );
}
