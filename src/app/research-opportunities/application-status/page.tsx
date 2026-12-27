'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Heading } from '@/components/common/Heading';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import { ResearchOpportunitiesNav } from '@/components/research-opportunities/ResearchOpportunitiesNav';
import { OPERATIONAL_WORKFLOW_8_STAGES } from '@/data/research-opportunities';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';

function ApplicationStatusLookupInner() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [referenceId, setReferenceId] = useState(initialRef);
  const [verificationCode, setVerificationCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  const runLookup = async (refToLookup: string, pin?: string, applicantEmail?: string) => {
    if (!refToLookup.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/research-opportunities/applications/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceId: refToLookup.trim().toUpperCase(),
          verificationCode: pin?.trim() || undefined,
          email: applicantEmail?.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setResult(null);
        setError(json.error || 'No matching application found.');
      } else {
        setResult(json.data);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to reach persistent tracking registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef) {
      runLookup(initialRef);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRef]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(referenceId, verificationCode, email);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/25 bg-slate-900/75 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-400" />
              <span>Persistent Application Status Lookup</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter your <code className="text-emerald-300 font-mono">KEW-RCB-YYYY-XXXXXX</code> reference for a privacy-safe workflow check, or include your one-time Verification Access Code to view detailed applicant notes.
            </p>
          </div>
          <span className="text-[11px] font-mono text-emerald-300 inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded">
            <Lock className="w-3 h-3" /> PII-Protected Lookup
          </span>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Reference ID *
            </label>
            <input
              type="text"
              required
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="KEW-RCB-2026-123456"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm font-mono text-white"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Verification Code (Optional)
            </label>
            <input
              type="password"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="XXXX-XXXX"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 focus:border-emerald-500 outline-none text-xs sm:text-sm font-mono text-white"
            />
          </div>
          <div className="sm:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer"
            >
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/35 border border-rose-500/35 text-xs sm:text-sm text-rose-200 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 bg-slate-900/70 space-y-6">
          {/* Header & Access Tier */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <span className="text-[11px] font-mono uppercase text-slate-400">
                Application Reference
              </span>
              <h3 className="text-2xl font-mono font-black text-emerald-300">
                {result.referenceId}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Coordinating Desk: <strong className="text-white">{result.assignedDesk}</strong>
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-mono text-xs font-bold">
                Stage {result.lifecycleStage} &middot; {result.workflowStatus}
              </span>
              <span className="text-[10px] font-mono text-slate-400 inline-flex items-center gap-1">
                {result.accessTier === 'applicant_verified' ? (
                  <>
                    <KeyRound className="w-3 h-3 text-amber-400" /> Applicant-Verified View
                  </>
                ) : result.accessTier === 'admin' ? (
                  <>
                    <ShieldCheck className="w-3 h-3 text-purple-400" /> Admin RBAC View
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-slate-400" /> Public Non-PII Summary
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                Program Track
              </span>
              <span className="text-white font-bold mt-0.5 block">
                {result.programTrack}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                Scientific Portfolio
              </span>
              <span className="text-cyan-300 font-bold mt-0.5 block">
                {result.scientificPortfolio}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                Geographic Scope
              </span>
              <span className="text-white font-bold mt-0.5 block">
                {result.subregion}
              </span>
            </div>
          </div>

          {/* Applicant-Verified Details (never shown on unverified public lookup) */}
          {result.applicantView && (
            <div className="p-4 rounded-2xl bg-amber-950/15 border border-amber-500/30 space-y-2 text-xs">
              <p className="font-mono text-[10px] uppercase font-bold text-amber-300">
                Verified Applicant Record Summary (PII Masked)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-200">
                <div>
                  <strong>Research Title:</strong> {result.applicantView.researchTitle}
                </div>
                <div>
                  <strong>Applicant:</strong> {result.applicantView.applicantNameMasked} (
                  {result.applicantView.applicantEmailMasked})
                </div>
                <div>
                  <strong>Affiliation:</strong> {result.applicantView.institution}
                </div>
                <div>
                  <strong>Proposed Duration:</strong>{' '}
                  {result.applicantView.proposedDuration}
                </div>
              </div>
            </div>
          )}

          {/* Assignment Linkage & Observation Submission CTA */}
          {result.assignmentCode && (
            <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-mono text-cyan-300 font-bold">
                  Linked Assignment: {result.assignmentCode}
                </span>
                <p className="text-slate-300 mt-0.5">
                  Field observations tagged to {result.assignmentCode}:{' '}
                  <strong className="text-white">
                    {result.linkedObservationsCount}
                  </strong>
                </p>
              </div>
              <Link
                href={`/submit-observation?assignment=${encodeURIComponent(
                  result.assignmentCode
                )}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Submit Assignment Observation</span>
              </Link>
            </div>
          )}

          {/* 8-Stage Lifecycle Progress */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase font-bold text-slate-400">
              8-Stage Operational Lifecycle Progress
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {OPERATIONAL_WORKFLOW_8_STAGES.map((st) => {
                const reached = result.lifecycleStage >= st.stage;
                return (
                  <div
                    key={st.stage}
                    className={`p-3 rounded-xl border text-xs ${
                      reached
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-white'
                        : 'bg-slate-950/60 border-white/5 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                      <span>Stage 0{st.stage}</span>
                      {reached ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <p className="font-bold leading-snug">{st.title}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Immutable Status History */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <h4 className="text-xs font-mono uppercase font-bold text-slate-400">
              Persistent Audit &amp; Status History
            </h4>
            <div className="space-y-2">
              {(result.statusHistory || []).map((ev: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/80 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-emerald-300">
                      {ev.newStatus || ev.action}
                    </span>
                    <p className="text-slate-300 mt-0.5">{ev.note}</p>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 sm:text-right shrink-0">
                    <div>{ev.actorLabel}</div>
                    <div>{new Date(ev.timestampUtc).toUTCString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ApplicationStatusPortalPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <Heading
        icon={<Search className="w-5 h-5 text-emerald-400" />}
        label="KEW Persistent PostgreSQL Application & Assignment Tracker"
        title={
          <>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              Track Research Application Status
            </span>
          </>
        }
        subtitle="Check real-time review milestones, assigned scientific desk, and ground-truthing activation status with zero exposure of personal applicant information."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Research & Capacity Building', href: '/research-opportunities' },
          { label: 'Application Status' },
        ]}
        actions={
          <Link
            href="/research-opportunities/apply"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
          >
            <Send className="w-4 h-4" />
            <span>Submit New Application</span>
          </Link>
        }
      />

      <ResearchOpportunitiesNav />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <Suspense
          fallback={
            <div className="p-10 text-center text-sm text-slate-400">
              Loading Application Tracker...
            </div>
          }
        >
          <ApplicationStatusLookupInner />
        </Suspense>
      </div>
    </main>
  );
}
