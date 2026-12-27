-- ============================================================================
-- KEW-RCB-01 | Version-Controlled Rollback Procedure
-- Migration ID: 20261227043500_kew_rcb_01_extend_research_submissions
-- Purpose:
--   Cleanly reverts all indexes, columns, and column default changes introduced
--   by migration.sql without dropping pre-existing public.research_submissions
--   columns or rows.
-- ============================================================================

BEGIN;

DROP INDEX IF EXISTS public.research_submissions_verified_metrics_idx;
DROP INDEX IF EXISTS public.research_submissions_email_blind_hash_idx;
DROP INDEX IF EXISTS public.research_submissions_workflow_status_idx;
DROP INDEX IF EXISTS public.research_submissions_assignment_code_idx;
DROP INDEX IF EXISTS public.research_submissions_program_track_idx;
DROP INDEX IF EXISTS public.research_submissions_active_dedup_idx;

ALTER TABLE public.research_submissions
  DROP COLUMN IF EXISTS is_seed_demo,
  DROP COLUMN IF EXISTS is_anonymous,
  DROP COLUMN IF EXISTS dedup_fingerprint,
  DROP COLUMN IF EXISTS declarations_json,
  DROP COLUMN IF EXISTS proposal_payload_json,
  DROP COLUMN IF EXISTS tracking_pin_hash,
  DROP COLUMN IF EXISTS applicant_contact_enc,
  DROP COLUMN IF EXISTS applicant_email_blind_hash,
  DROP COLUMN IF EXISTS priority_level,
  DROP COLUMN IF EXISTS management_center,
  DROP COLUMN IF EXISTS assigned_desk,
  DROP COLUMN IF EXISTS workflow_status,
  DROP COLUMN IF EXISTS lifecycle_stage,
  DROP COLUMN IF EXISTS funding_category,
  DROP COLUMN IF EXISTS proposed_duration,
  DROP COLUMN IF EXISTS subregion,
  DROP COLUMN IF EXISTS scientific_portfolio,
  DROP COLUMN IF EXISTS applicant_classification,
  DROP COLUMN IF EXISTS assignment_code,
  DROP COLUMN IF EXISTS initiation_pathway,
  DROP COLUMN IF EXISTS fellowship_tier,
  DROP COLUMN IF EXISTS program_track,
  DROP COLUMN IF EXISTS source_page;

ALTER TABLE public.research_submissions
  ALTER COLUMN "publicationStatus" DROP DEFAULT,
  ALTER COLUMN "updatedAt" DROP DEFAULT,
  ALTER COLUMN "accessLevel" SET DEFAULT 'public'::text;

COMMIT;
