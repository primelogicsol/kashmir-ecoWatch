-- ============================================================================
-- KEW-RCB-00 | Idempotent Baseline Schema for Fresh PostgreSQL Environments
-- Migration ID: 20261227043000_kew_rcb_00_baseline_research_tables
-- Purpose:
--   Ensures required ENUM types and core participation/research tables exist on
--   fresh PostgreSQL instances (such as dedicated production database
--   kashmir_ecowatch) prior to running 20261227043500_kew_rcb_01_extend_research_submissions.
--   100% non-destructive no-op on databases where these objects already exist.
-- ============================================================================

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PublicationStatus') THEN
    CREATE TYPE "PublicationStatus" AS ENUM ('PUBLISHED', 'IN_REVIEW', 'PREPRINT', 'UNPUBLISHED', 'RESTRICTED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DataQuality') THEN
    CREATE TYPE "DataQuality" AS ENUM ('HIGH', 'MEDIUM', 'LOW', 'UNVERIFIED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'VerificationStatus') THEN
    CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'COMMUNITY_VERIFIED', 'EXPERT_VERIFIED', 'REJECTED', 'FLAGGED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ContributorTier') THEN
    CREATE TYPE "ContributorTier" AS ENUM ('OBSERVER', 'CONTRIBUTOR', 'EXPERT', 'STEWARD', 'INSTITUTIONAL', 'ADMIN');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public._prisma_migrations (
  id VARCHAR(36) PRIMARY KEY,
  checksum VARCHAR(64) NOT NULL,
  finished_at TIMESTAMPTZ,
  migration_name VARCHAR(255) NOT NULL,
  logs TEXT,
  rolled_back_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  applied_steps_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  "createdAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.contributors (
  id TEXT PRIMARY KEY,
  "userId" TEXT,
  name TEXT NOT NULL,
  email TEXT,
  district TEXT,
  "roleType" TEXT,
  tier "ContributorTier" NOT NULL DEFAULT 'OBSERVER'::"ContributorTier",
  "trustScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "institutionalAffiliation" TEXT,
  expertise TEXT[],
  "totalContributions" INTEGER NOT NULL DEFAULT 0,
  "verifiedContributions" INTEGER NOT NULL DEFAULT 0,
  "rejectedContributions" INTEGER NOT NULL DEFAULT 0,
  badges TEXT[],
  "joinedAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastActiveAt" TIMESTAMP WITHOUT TIME ZONE,
  "isActive" BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.wildlife_sightings (
  id TEXT PRIMARY KEY,
  "referenceId" TEXT UNIQUE NOT NULL,
  "speciesName" TEXT NOT NULL,
  district TEXT,
  status "VerificationStatus" NOT NULL DEFAULT 'PENDING'::"VerificationStatus",
  "dataQuality" "DataQuality" NOT NULL DEFAULT 'UNVERIFIED'::"DataQuality",
  "createdAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.dataset_contributions (
  id TEXT PRIMARY KEY,
  "referenceId" TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT,
  district TEXT,
  status "VerificationStatus" NOT NULL DEFAULT 'PENDING'::"VerificationStatus",
  published BOOLEAN NOT NULL DEFAULT false,
  "publishedAt" TIMESTAMP WITHOUT TIME ZONE,
  "createdAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.research_submissions (
  id TEXT PRIMARY KEY,
  "referenceId" TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  "publicationStatus" "PublicationStatus" NOT NULL DEFAULT 'UNPUBLISHED'::"PublicationStatus",
  abstract TEXT NOT NULL,
  "datasetLink" TEXT,
  doi TEXT,
  "timeRangeStart" TIMESTAMP WITHOUT TIME ZONE,
  "timeRangeEnd" TIMESTAMP WITHOUT TIME ZONE,
  "geographicCoverage" TEXT,
  methodology TEXT,
  "fileUrl" TEXT,
  "fileType" TEXT,
  "fileSize" INTEGER,
  "contributorType" TEXT,
  "contributorName" TEXT NOT NULL,
  "consentGiven" BOOLEAN NOT NULL DEFAULT false,
  "relevanceScore" INTEGER DEFAULT 5,
  "qualityRating" "DataQuality" NOT NULL DEFAULT 'UNVERIFIED'::"DataQuality",
  themes TEXT[],
  "relatedSpecies" TEXT[],
  "relatedDistricts" TEXT[],
  "relatedPAs" TEXT[],
  "accessLevel" TEXT NOT NULL DEFAULT 'RESTRICTED',
  featured BOOLEAN NOT NULL DEFAULT false,
  "reviewedBy" TEXT,
  "reviewedAt" TIMESTAMP WITHOUT TIME ZONE,
  status "VerificationStatus" NOT NULL DEFAULT 'PENDING'::"VerificationStatus",
  "createdAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  contributor_email TEXT,
  district TEXT,
  category TEXT,
  details TEXT
);

CREATE INDEX IF NOT EXISTS "research_submissions_publicationStatus_idx"
  ON public.research_submissions ("publicationStatus");
CREATE INDEX IF NOT EXISTS research_submissions_status_idx
  ON public.research_submissions (status);
CREATE INDEX IF NOT EXISTS "research_submissions_createdAt_idx"
  ON public.research_submissions ("createdAt");

CREATE TABLE IF NOT EXISTS public.review_audit_trail (
  id TEXT PRIMARY KEY,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  action TEXT NOT NULL,
  "previousStatus" TEXT,
  "newStatus" TEXT,
  "reviewerId" TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  "reviewerName" TEXT,
  notes TEXT,
  metadata TEXT,
  "createdAt" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "review_audit_trail_entityType_idx"
  ON public.review_audit_trail ("entityType");
CREATE INDEX IF NOT EXISTS "review_audit_trail_entityId_idx"
  ON public.review_audit_trail ("entityId");
CREATE INDEX IF NOT EXISTS "review_audit_trail_createdAt_idx"
  ON public.review_audit_trail ("createdAt");

COMMIT;
