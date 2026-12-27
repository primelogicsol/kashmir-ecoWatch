-- ============================================================================
-- KEW-RCB-01 | Version-Controlled Forward Migration
-- Migration ID: 20261227043500_kew_rcb_01_extend_research_submissions
-- Purpose:
--   1. Repair broken column defaults on public.research_submissions
--      ("publicationStatus" and "updatedAt" previously lacked defaults, causing
--      unified intake INSERTs to fail on NOT NULL constraints).
--   2. Non-destructively flag the single legacy synthetic seed row
--      (id = 'sub_1792050250811') with is_seed_demo = true so verified public
--      participation metrics distinguish actual verified records from demo seed data.
--   3. Extend public.research_submissions with structured KEW-RCB-01 research
--      application, encryption-at-rest credential protection, verification PIN
--      hashing, assignment linkage, lifecycle stage, and duplicate-prevention columns.
--   4. Add partial unique index enforcing duplicate active application prevention
--      and supporting lookup indexes on public.research_submissions and
--      public.review_audit_trail.
-- ============================================================================

BEGIN;

-- 1. Repair missing column defaults on existing columns
ALTER TABLE public.research_submissions
  ALTER COLUMN "publicationStatus" SET DEFAULT 'UNPUBLISHED'::"PublicationStatus",
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "accessLevel" SET DEFAULT 'RESTRICTED';

-- 2. Add structured KEW-RCB-01 & unified persistent intake columns
ALTER TABLE public.research_submissions
  ADD COLUMN IF NOT EXISTS source_page TEXT NOT NULL DEFAULT '/research-opportunities/apply',
  ADD COLUMN IF NOT EXISTS program_track TEXT,
  ADD COLUMN IF NOT EXISTS fellowship_tier TEXT,
  ADD COLUMN IF NOT EXISTS initiation_pathway TEXT,
  ADD COLUMN IF NOT EXISTS assignment_code TEXT,
  ADD COLUMN IF NOT EXISTS applicant_classification TEXT,
  ADD COLUMN IF NOT EXISTS scientific_portfolio TEXT,
  ADD COLUMN IF NOT EXISTS subregion TEXT,
  ADD COLUMN IF NOT EXISTS proposed_duration TEXT,
  ADD COLUMN IF NOT EXISTS funding_category TEXT,
  ADD COLUMN IF NOT EXISTS lifecycle_stage INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS workflow_status TEXT NOT NULL DEFAULT 'SUBMITTED',
  ADD COLUMN IF NOT EXISTS assigned_desk TEXT,
  ADD COLUMN IF NOT EXISTS management_center TEXT NOT NULL DEFAULT 'SCIENTIFIC_INTAKE',
  ADD COLUMN IF NOT EXISTS priority_level TEXT NOT NULL DEFAULT 'MEDIUM',
  ADD COLUMN IF NOT EXISTS applicant_email_blind_hash TEXT,
  ADD COLUMN IF NOT EXISTS applicant_contact_enc TEXT,
  ADD COLUMN IF NOT EXISTS tracking_pin_hash TEXT,
  ADD COLUMN IF NOT EXISTS proposal_payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS declarations_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS dedup_fingerprint TEXT,
  ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_seed_demo BOOLEAN NOT NULL DEFAULT false;

-- 3. Non-destructively classify the legacy synthetic telemetry sample row
UPDATE public.research_submissions
SET
  is_seed_demo = true,
  source_page = '/share-data',
  workflow_status = 'SEED_DEMO'
WHERE id = 'sub_1792050250811';

-- 4. Indexes for duplicate prevention, secure tracking lookup, and assignment linkage
CREATE UNIQUE INDEX IF NOT EXISTS research_submissions_active_dedup_idx
  ON public.research_submissions (dedup_fingerprint)
  WHERE dedup_fingerprint IS NOT NULL
    AND workflow_status NOT IN ('REJECTED', 'WITHDRAWN', 'SEED_DEMO');

CREATE INDEX IF NOT EXISTS research_submissions_program_track_idx
  ON public.research_submissions (program_track);

CREATE INDEX IF NOT EXISTS research_submissions_assignment_code_idx
  ON public.research_submissions (assignment_code)
  WHERE assignment_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS research_submissions_workflow_status_idx
  ON public.research_submissions (workflow_status);

CREATE INDEX IF NOT EXISTS research_submissions_email_blind_hash_idx
  ON public.research_submissions (applicant_email_blind_hash)
  WHERE applicant_email_blind_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS research_submissions_verified_metrics_idx
  ON public.research_submissions (source_page, status, is_seed_demo);

COMMIT;
