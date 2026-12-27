/**
 * KEW-RCB-01 | Persistent PostgreSQL Application & Participation Metrics Store
 *
 * Technical Guarantees:
 *  - ZERO runtime DDL (no CREATE TABLE or ALTER TABLE at request time).
 *  - Persists into version-migrated public.research_submissions + public.review_audit_trail.
 *  - Never silently swallows PostgreSQL write failures.
 *  - AES-256-GCM encryption at rest for sensitive credentials/contact fields.
 *  - Scrypt-hashed Verification Access Code for PII-safe applicant tracking.
 *  - SHA-256 duplicate fingerprint backed by PostgreSQL partial unique index.
 */

import crypto from 'crypto';
import pool from '@/lib/db';
import { getDomainSigningSecret } from '@/lib/seo/admin-session';
import {
  SCIENTIFIC_ALIGNMENT_DOMAINS_15,
  type ApplicantClassificationId,
  type FellowshipTierId,
  type ResearchInitiationPathway,
  type ResearchProgramSlug,
  type ResearchWorkflowStatus,
} from '@/data/research-opportunities';

const CREDENTIAL_KEY_CONTEXT = 'kew-rcb-credentials-aes256gcm-v1';
const EMAIL_BLIND_KEY_CONTEXT = 'kew-rcb-email-blind-index-v1';

function getAesKey(): Buffer {
  const hex = getDomainSigningSecret(CREDENTIAL_KEY_CONTEXT);
  return Buffer.from(hex, 'hex');
}

export function encryptCredentialPayload(payload: Record<string, unknown>): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getAesKey(), iv);
  const plaintext = JSON.stringify(payload);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `rcb1:${iv.toString('base64url')}:${tag.toString('base64url')}:${encrypted.toString('base64url')}`;
}

export function decryptCredentialPayload(ciphertext?: string | null): Record<string, unknown> | null {
  if (!ciphertext || !ciphertext.startsWith('rcb1:')) return null;
  try {
    const [, ivB64, tagB64, dataB64] = ciphertext.split(':');
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getAesKey(),
      Buffer.from(ivB64, 'base64url')
    );
    decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
    const json = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function computeEmailBlindHash(email: string): string {
  const secret = getDomainSigningSecret(EMAIL_BLIND_KEY_CONTEXT);
  return crypto
    .createHmac('sha256', secret)
    .update(email.trim().toLowerCase(), 'utf8')
    .digest('hex');
}

export function generateVerificationAccessCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let out = '';
  for (let i = 0; i < 8; i++) {
    if (i === 4) out += '-';
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function hashTrackingPin(pin: string): string {
  const normalized = pin.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(normalized, salt, 32).toString('hex');
  return `s1:${salt}:${derived}`;
}

export function verifyTrackingPin(pin: string, storedHash?: string | null): boolean {
  if (!pin || !storedHash || !storedHash.startsWith('s1:')) return false;
  try {
    const [, salt, expectedHex] = storedHash.split(':');
    const normalized = pin.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const actual = crypto.scryptSync(normalized, salt, 32);
    const expected = Buffer.from(expectedHex, 'hex');
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function computeApplicationDedupFingerprint(params: {
  email: string;
  programTrack: string;
  assignmentCode?: string | null;
  title: string;
}): string {
  const canonical = [
    params.email.trim().toLowerCase(),
    params.programTrack.trim().toLowerCase(),
    (params.assignmentCode || 'none').trim().toUpperCase(),
    params.title.trim().toLowerCase().replace(/\s+/g, ' '),
  ].join('|');
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

export function generateRcbReferenceId(): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(100000, 999999);
  return `KEW-RCB-${year}-${num}`;
}

export function maskApplicantName(name: string): string {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Applicant';
  return parts
    .map((p, idx) => (idx === 0 ? `${p[0]}***` : `${p[0]}.`))
    .join(' ');
}

export function maskEmail(email?: string | null): string {
  const [user, domain] = String(email || '').split('@');
  if (!user || !domain) return '[protected]';
  return `${user.slice(0, 2)}***@${domain}`;
}

export function resolveAssignedSecretariatDesk(
  programTrack: string,
  applicantClassification: string
): string {
  if (applicantClassification === 'institution') {
    return 'Office of the Executive Secretary-General — University & Institutional Partnerships';
  }
  if (
    programTrack === 'scholarships' ||
    programTrack === 'fellowships' ||
    programTrack === 'associateships'
  ) {
    return 'Secretariat for Research Coordination & Institutional Documentation';
  }
  return 'Secretariat for Field Research & Citizen Science Programmes';
}

export interface CreateResearchApplicationInput {
  applicantClassification: ApplicantClassificationId;
  programTrack: ResearchProgramSlug | 'ground-truthing';
  fellowshipTier?: FellowshipTierId;
  initiationPathway: ResearchInitiationPathway;
  assignmentCode?: string;
  fullName: string;
  email: string;
  telephone?: string;
  subregion: string;
  district: string;
  institution: string;
  departmentOrDesignation?: string;
  qualifications: string;
  researchSpecializations?: string;
  orcidId?: string;
  cvOrPublicationsRef?: string;
  existingContributorRef?: string;
  researchTitle: string;
  scientificPortfolioId: string;
  researchObjectives: string;
  studyLocation: string;
  methodology: string;
  groundTruthingContribution: string;
  expectedDeliverables: string;
  availableFacilitiesOrEquipment?: string;
  proposedDuration: string;
  supervisorOrInstitutionalContact?: string;
  supervisorEmail?: string;
  fundingCategory: 'independent-academic' | 'institutional-collaborative' | 'sponsored-call';
  supportRequested: string[];
  declarations: {
    scientificIntegrity: boolean;
    researchEthics: boolean;
    dataOwnershipAndSharing: boolean;
    conflictOfInterestDisclosed: boolean;
    fieldSafetyCompliance: boolean;
    institutionalAuthorization: boolean;
    accuracyAttested: boolean;
    conflictOfInterestNote?: string;
  };
}

export class DuplicateApplicationError extends Error {
  public readonly existingReferenceHint?: string;
  constructor(message: string, existingReferenceHint?: string) {
    super(message);
    this.name = 'DuplicateApplicationError';
    this.existingReferenceHint = existingReferenceHint;
  }
}

export async function createResearchApplication(input: CreateResearchApplicationInput) {
  const emailNormalized = input.email.trim().toLowerCase();
  const emailBlindHash = computeEmailBlindHash(emailNormalized);
  const dedupFingerprint = computeApplicationDedupFingerprint({
    email: emailNormalized,
    programTrack: input.programTrack,
    assignmentCode: input.assignmentCode,
    title: input.researchTitle,
  });

  const verificationCode = generateVerificationAccessCode();
  const trackingPinHash = hashTrackingPin(verificationCode);

  const encryptedCredentials = encryptCredentialPayload({
    telephone: input.telephone?.trim() || null,
    orcidId: input.orcidId?.trim() || null,
    cvOrPublicationsRef: input.cvOrPublicationsRef?.trim() || null,
    departmentOrDesignation: input.departmentOrDesignation?.trim() || null,
    qualifications: input.qualifications.trim(),
    supervisorOrInstitutionalContact: input.supervisorOrInstitutionalContact?.trim() || null,
    supervisorEmail: input.supervisorEmail?.trim() || null,
    existingContributorRef: input.existingContributorRef?.trim() || null,
    conflictOfInterestNote: input.declarations.conflictOfInterestNote?.trim() || null,
  });

  const domainMeta = SCIENTIFIC_ALIGNMENT_DOMAINS_15.find(
    (d) => d.id === input.scientificPortfolioId
  );
  const scientificPortfolioLabel = domainMeta
    ? `${domainMeta.portfolioName} (${domainMeta.thematicDeskCode})`
    : input.scientificPortfolioId;

  const assignedDesk = resolveAssignedSecretariatDesk(
    input.programTrack,
    input.applicantClassification
  );

  const proposalPayload = {
    researchObjectives: input.researchObjectives.trim(),
    studyLocation: input.studyLocation.trim(),
    groundTruthingContribution: input.groundTruthingContribution.trim(),
    expectedDeliverables: input.expectedDeliverables.trim(),
    availableFacilitiesOrEquipment: input.availableFacilitiesOrEquipment?.trim() || null,
    researchSpecializations: input.researchSpecializations?.trim() || null,
    supportRequested: input.supportRequested,
    thematicDeskCode: domainMeta?.thematicDeskCode || null,
  };

  const declarationsRecord = {
    ...input.declarations,
    attestedAtUtc: new Date().toISOString(),
  };

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Pre-check duplicate fingerprint for friendly message before unique index check
    const dupCheck = await client.query(
      `SELECT "referenceId", workflow_status
       FROM public.research_submissions
       WHERE dedup_fingerprint = $1
         AND workflow_status NOT IN ('REJECTED', 'WITHDRAWN', 'SEED_DEMO')
       LIMIT 1`,
      [dedupFingerprint]
    );
    if (dupCheck.rowCount && dupCheck.rowCount > 0) {
      throw new DuplicateApplicationError(
        `An active research application with identical applicant, program track, and research title is already registered (${dupCheck.rows[0].referenceId}).`,
        dupCheck.rows[0].referenceId
      );
    }

    let referenceId = generateRcbReferenceId();
    for (let attempt = 0; attempt < 5; attempt++) {
      const refExists = await client.query(
        `SELECT 1 FROM public.research_submissions WHERE "referenceId" = $1`,
        [referenceId]
      );
      if (refExists.rowCount === 0) break;
      referenceId = generateRcbReferenceId();
    }

    const id = `rcb_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const auditId = `aud_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    await client.query(
      `INSERT INTO public.research_submissions (
        id,
        "referenceId",
        title,
        institution,
        "publicationStatus",
        abstract,
        "geographicCoverage",
        methodology,
        "contributorType",
        "contributorName",
        contributor_email,
        "consentGiven",
        "qualityRating",
        themes,
        "relatedDistricts",
        "accessLevel",
        featured,
        status,
        district,
        category,
        details,
        source_page,
        program_track,
        fellowship_tier,
        initiation_pathway,
        assignment_code,
        applicant_classification,
        scientific_portfolio,
        subregion,
        proposed_duration,
        funding_category,
        lifecycle_stage,
        workflow_status,
        assigned_desk,
        management_center,
        priority_level,
        applicant_email_blind_hash,
        applicant_contact_enc,
        tracking_pin_hash,
        proposal_payload_json,
        declarations_json,
        dedup_fingerprint,
        is_anonymous,
        is_seed_demo,
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, 'UNPUBLISHED'::"PublicationStatus", $5, $6, $7, $8, $9, $10,
        true, 'UNVERIFIED'::"DataQuality", $11, $12, 'RESTRICTED', false,
        'PENDING'::"VerificationStatus", $13, $14, $15,
        '/research-opportunities/apply', $16, $17, $18, $19, $20, $21, $22, $23, $24,
        1, 'SUBMITTED', $25, 'SCIENTIFIC_INTAKE', 'MEDIUM',
        $26, $27, $28, $29::jsonb, $30::jsonb, $31, false, false,
        NOW(), NOW()
      )`,
      [
        id,
        referenceId,
        input.researchTitle.trim(),
        input.institution.trim() || 'Independent Scholar',
        input.researchObjectives.trim(),
        `${input.subregion} — ${input.studyLocation.trim()}`,
        input.methodology.trim(),
        input.applicantClassification,
        input.fullName.trim(),
        emailNormalized,
        [input.scientificPortfolioId, input.programTrack, input.initiationPathway],
        [input.district.trim()],
        input.district.trim(),
        `KEW-RCB · ${input.programTrack}`,
        input.groundTruthingContribution.trim(),
        input.programTrack,
        input.fellowshipTier || null,
        input.initiationPathway,
        input.assignmentCode?.trim().toUpperCase() || null,
        input.applicantClassification,
        scientificPortfolioLabel,
        input.subregion,
        input.proposedDuration.trim(),
        input.fundingCategory,
        assignedDesk,
        emailBlindHash,
        encryptedCredentials,
        trackingPinHash,
        JSON.stringify(proposalPayload),
        JSON.stringify(declarationsRecord),
        dedupFingerprint,
      ]
    );

    await client.query(
      `INSERT INTO public.review_audit_trail (
        id, "entityType", "entityId", action, "previousStatus", "newStatus",
        "reviewerId", "reviewerName", notes, metadata, "createdAt"
      ) VALUES ($1, 'RESEARCH_APPLICATION', $2, 'APPLICATION_SUBMITTED', NULL, 'SUBMITTED',
        NULL, 'KEW Research Intake Registry', $3, $4, NOW())`,
      [
        auditId,
        id,
        `Application registered under ${referenceId} and routed to ${assignedDesk}.`,
        JSON.stringify({
          referenceId,
          lifecycleStage: 1,
          programTrack: input.programTrack,
          initiationPathway: input.initiationPathway,
          assignmentCode: input.assignmentCode || null,
        }),
      ]
    );

    await client.query('COMMIT');

    return {
      id,
      referenceId,
      verificationCode,
      programTrack: input.programTrack,
      initiationPathway: input.initiationPathway,
      assignmentCode: input.assignmentCode?.trim().toUpperCase() || null,
      scientificPortfolio: scientificPortfolioLabel,
      assignedDesk,
      lifecycleStage: 1,
      workflowStatus: 'SUBMITTED' as ResearchWorkflowStatus,
      createdAt: new Date().toISOString(),
    };
  } catch (err: any) {
    await client.query('ROLLBACK');
    if (err instanceof DuplicateApplicationError) {
      throw err;
    }
    if (err?.code === '23505' && String(err?.constraint || '').includes('dedup')) {
      throw new DuplicateApplicationError(
        'Duplicate active research application prevented by database integrity constraint.'
      );
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function getResearchApplicationStatus(params: {
  referenceId: string;
  verificationCode?: string | null;
  email?: string | null;
  isAdmin: boolean;
}) {
  const refNormalized = params.referenceId.trim().toUpperCase();
  const res = await pool.query(
    `SELECT *
     FROM public.research_submissions
     WHERE UPPER("referenceId") = $1
       AND is_seed_demo = false
     LIMIT 1`,
    [refNormalized]
  );

  if (res.rowCount === 0) {
    return null;
  }

  const row = res.rows[0];
  const historyRes = await pool.query(
    `SELECT id, action, "previousStatus", "newStatus", "reviewerName", notes, metadata, "createdAt"
     FROM public.review_audit_trail
     WHERE "entityId" = $1
     ORDER BY "createdAt" ASC`,
    [row.id]
  );

  const pinVerified = params.verificationCode
    ? verifyTrackingPin(params.verificationCode, row.tracking_pin_hash)
    : false;

  const emailMatches = params.email
    ? computeEmailBlindHash(params.email) === row.applicant_email_blind_hash
    : false;

  const accessTier: 'admin' | 'applicant_verified' | 'public_summary' = params.isAdmin
    ? 'admin'
    : pinVerified && (!params.email || emailMatches)
    ? 'applicant_verified'
    : 'public_summary';

  const sanitizedHistory = historyRes.rows.map((h) => ({
    action: h.action,
    previousStatus: h.previousStatus,
    newStatus: h.newStatus,
    actorLabel:
      accessTier === 'admin'
        ? h.reviewerName || 'KEW Review Desk'
        : 'KEW Scientific Review Registry',
    note:
      accessTier === 'public_summary'
        ? `Lifecycle status recorded: ${h.newStatus || h.action}`
        : h.notes,
    timestampUtc:
      h.createdAt instanceof Date ? h.createdAt.toISOString() : String(h.createdAt),
  }));

  // Count linked ground-truthing observations if assignment_code exists
  let linkedObservationsCount = 0;
  if (row.assignment_code) {
    const obsCount = await pool.query(
      `SELECT COUNT(*)::int AS cnt
       FROM public.research_submissions
       WHERE assignment_code = $1
         AND source_page = '/submit-observation'
         AND is_seed_demo = false`,
      [row.assignment_code]
    );
    linkedObservationsCount = obsCount.rows[0]?.cnt || 0;
  }

  const basePublicPayload = {
    accessTier,
    referenceId: row.referenceId,
    sourcePage: row.source_page,
    programTrack: row.program_track || row.category,
    fellowshipTier: row.fellowship_tier || null,
    initiationPathway: row.initiation_pathway || null,
    assignmentCode: row.assignment_code || null,
    scientificPortfolio: row.scientific_portfolio || row.category,
    subregion: row.subregion || row.district || 'Western Himalayas',
    workflowStatus: row.workflow_status,
    verificationStatus: row.status,
    lifecycleStage: row.lifecycle_stage || 1,
    assignedDesk: row.assigned_desk || 'Scientific Review Desk',
    fundingCategory: row.funding_category || null,
    linkedObservationsCount,
    submittedAtUtc:
      row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAtUtc:
      row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    statusHistory: sanitizedHistory,
  };

  if (accessTier === 'public_summary') {
    return basePublicPayload;
  }

  if (accessTier === 'applicant_verified') {
    return {
      ...basePublicPayload,
      applicantView: {
        applicantNameMasked: maskApplicantName(row.contributorName),
        applicantEmailMasked: maskEmail(row.contributor_email),
        applicantClassification: row.applicant_classification || row.contributorType,
        institution: row.institution,
        district: row.district,
        researchTitle: row.title,
        proposedDuration: row.proposed_duration,
        studyLocation: row.geographicCoverage,
      },
    };
  }

  // Admin RBAC view
  const decryptedCredentials = decryptCredentialPayload(row.applicant_contact_enc);
  return {
    ...basePublicPayload,
    adminDossier: {
      id: row.id,
      fullName: row.contributorName,
      email: row.contributor_email,
      applicantClassification: row.applicant_classification || row.contributorType,
      institution: row.institution,
      district: row.district,
      researchTitle: row.title,
      abstract: row.abstract,
      methodology: row.methodology,
      geographicCoverage: row.geographicCoverage,
      proposedDuration: row.proposed_duration,
      proposalPayload: row.proposal_payload_json,
      declarations: row.declarations_json,
      credentials: decryptedCredentials,
      reviewedBy: row.reviewedBy,
      reviewedAt: row.reviewedAt,
    },
  };
}

const WORKFLOW_STAGE_MAP: Record<
  ResearchWorkflowStatus,
  { stage: number; dbVerificationStatus: 'PENDING' | 'COMMUNITY_VERIFIED' | 'EXPERT_VERIFIED' | 'REJECTED' | 'FLAGGED' }
> = {
  SUBMITTED: { stage: 1, dbVerificationStatus: 'PENDING' },
  ALIGNMENT_REVIEW: { stage: 2, dbVerificationStatus: 'PENDING' },
  ELIGIBILITY_REVIEW: { stage: 3, dbVerificationStatus: 'PENDING' },
  DIVISION_REVIEW: { stage: 3, dbVerificationStatus: 'PENDING' },
  SUPERVISOR_CHECK: { stage: 3, dbVerificationStatus: 'PENDING' },
  INFO_REQUESTED: { stage: 3, dbVerificationStatus: 'FLAGGED' },
  APPROVED: { stage: 4, dbVerificationStatus: 'COMMUNITY_VERIFIED' },
  ASSIGNMENT_ACTIVE: { stage: 5, dbVerificationStatus: 'COMMUNITY_VERIFIED' },
  DATA_VALIDATION: { stage: 7, dbVerificationStatus: 'EXPERT_VERIFIED' },
  COMPLETED: { stage: 8, dbVerificationStatus: 'EXPERT_VERIFIED' },
  REJECTED: { stage: 4, dbVerificationStatus: 'REJECTED' },
};

export async function updateResearchApplicationWorkflow(params: {
  referenceId: string;
  newWorkflowStatus: ResearchWorkflowStatus;
  assignedDesk?: string;
  reviewNotes?: string;
  reviewerName: string;
  reviewerId: string;
}) {
  const stageMeta = WORKFLOW_STAGE_MAP[params.newWorkflowStatus];
  if (!stageMeta) {
    throw new Error(`Unsupported workflow status: ${params.newWorkflowStatus}`);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query(
      `SELECT id, "referenceId", workflow_status, assigned_desk
       FROM public.research_submissions
       WHERE UPPER("referenceId") = $1 AND is_seed_demo = false
       FOR UPDATE`,
      [params.referenceId.trim().toUpperCase()]
    );

    if (existing.rowCount === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const row = existing.rows[0];
    const prevStatus = row.workflow_status;
    const nextDesk = params.assignedDesk?.trim() || row.assigned_desk;

    const updated = await client.query(
      `UPDATE public.research_submissions
       SET workflow_status = $1,
           lifecycle_stage = $2,
           status = $3::"VerificationStatus",
           assigned_desk = $4,
           "reviewedBy" = $5,
           "reviewedAt" = NOW(),
           "updatedAt" = NOW()
       WHERE id = $6
       RETURNING id, "referenceId", workflow_status, lifecycle_stage, status, assigned_desk, "reviewedBy", "reviewedAt", "updatedAt"`,
      [
        params.newWorkflowStatus,
        stageMeta.stage,
        stageMeta.dbVerificationStatus,
        nextDesk,
        params.reviewerName,
        row.id,
      ]
    );

    const auditId = `aud_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    await client.query(
      `INSERT INTO public.review_audit_trail (
        id, "entityType", "entityId", action, "previousStatus", "newStatus",
        "reviewerId", "reviewerName", notes, metadata, "createdAt"
      ) VALUES ($1, 'RESEARCH_APPLICATION', $2, 'WORKFLOW_STATUS_UPDATED', $3, $4, NULL, $5, $6, $7, NOW())`,
      [
        auditId,
        row.id,
        prevStatus,
        params.newWorkflowStatus,
        params.reviewerName,
        params.reviewNotes?.trim() || `Workflow transitioned from ${prevStatus} to ${params.newWorkflowStatus}.`,
        JSON.stringify({
          lifecycleStage: stageMeta.stage,
          assignedDesk: nextDesk,
          reviewerRole: params.reviewerId,
        }),
      ]
    );

    await client.query('COMMIT');
    return updated.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function listResearchApplicationsForAdmin(filters?: {
  programTrack?: string | null;
  workflowStatus?: string | null;
  assignmentCode?: string | null;
  limit?: number;
}) {
  const clauses = [
    `source_page = '/research-opportunities/apply'`,
    `is_seed_demo = false`,
  ];
  const values: unknown[] = [];

  if (filters?.programTrack && filters.programTrack !== 'ALL') {
    values.push(filters.programTrack);
    clauses.push(`program_track = $${values.length}`);
  }
  if (filters?.workflowStatus && filters.workflowStatus !== 'ALL') {
    values.push(filters.workflowStatus);
    clauses.push(`workflow_status = $${values.length}`);
  }
  if (filters?.assignmentCode) {
    values.push(filters.assignmentCode.trim().toUpperCase());
    clauses.push(`assignment_code = $${values.length}`);
  }

  const limit = Math.min(Math.max(filters?.limit || 100, 1), 250);
  values.push(limit);

  const res = await pool.query(
    `SELECT
       id, "referenceId", title, institution, "contributorName", contributor_email,
       district, subregion, program_track, fellowship_tier, initiation_pathway,
       assignment_code, applicant_classification, scientific_portfolio,
       proposed_duration, funding_category, lifecycle_stage, workflow_status,
       status, assigned_desk, "reviewedBy", "reviewedAt", "createdAt", "updatedAt"
     FROM public.research_submissions
     WHERE ${clauses.join(' AND ')}
     ORDER BY "createdAt" DESC
     LIMIT $${values.length}`,
    values
  );

  return res.rows;
}

export interface VerifiedParticipationMetrics {
  queriedAtUtc: string;
  databaseConnected: true;
  verifiedContributorsCount: number;
  verifiedObservationsCount: number;
  pendingObservationsCount: number;
  verifiedDatasetsCount: number;
  researchApplicationsSubmittedCount: number;
  researchApplicationsApprovedCount: number;
  assignmentLinkedObservationsCount: number;
  verifiedBilateralUniversityPartnersCount: number;
  activeFundedScholarshipCallsCount: number;
  supportingPhilanthropicEntitiesCount: number;
  platformCoverage: {
    subregionsCount: 5;
    operationalDistrictsCount: 46;
    scientificDivisionsCount: 15;
    citizenScienceProgramsCount: 6;
    proposedAssignmentDossiersCount: 7;
  };
}

export async function getVerifiedParticipationMetrics(): Promise<VerifiedParticipationMetrics> {
  const [
    contribRes,
    wildlifeRes,
    datasetRes,
    intakeCountsRes,
  ] = await Promise.all([
    pool.query(
      `SELECT COUNT(*)::int AS cnt FROM public.contributors WHERE "isActive" = true AND "verifiedContributions" > 0`
    ),
    pool.query(
      `SELECT COUNT(*)::int AS cnt FROM public.wildlife_sightings WHERE status IN ('COMMUNITY_VERIFIED', 'EXPERT_VERIFIED')`
    ),
    pool.query(
      `SELECT COUNT(*)::int AS cnt FROM public.dataset_contributions WHERE published = true`
    ),
    pool.query(
      `SELECT
         COUNT(*) FILTER (
           WHERE source_page = '/submit-observation'
             AND status IN ('COMMUNITY_VERIFIED', 'EXPERT_VERIFIED')
         )::int AS verified_obs_intake,
         COUNT(*) FILTER (
           WHERE source_page = '/submit-observation'
             AND status = 'PENDING'
         )::int AS pending_obs_intake,
         COUNT(*) FILTER (
           WHERE source_page IN ('/share-data', '/become-data-contributor')
             AND status IN ('COMMUNITY_VERIFIED', 'EXPERT_VERIFIED')
         )::int AS verified_data_intake,
         COUNT(*) FILTER (
           WHERE source_page = '/research-opportunities/apply'
         )::int AS rcb_total,
         COUNT(*) FILTER (
           WHERE source_page = '/research-opportunities/apply'
             AND workflow_status IN ('APPROVED', 'ASSIGNMENT_ACTIVE', 'DATA_VALIDATION', 'COMPLETED')
         )::int AS rcb_approved,
         COUNT(*) FILTER (
           WHERE assignment_code IS NOT NULL
             AND source_page = '/submit-observation'
         )::int AS assignment_obs
       FROM public.research_submissions
       WHERE is_seed_demo = false`
    ),
  ]);

  const row = intakeCountsRes.rows[0] || {};
  return {
    queriedAtUtc: new Date().toISOString(),
    databaseConnected: true,
    verifiedContributorsCount: contribRes.rows[0]?.cnt || 0,
    verifiedObservationsCount:
      (wildlifeRes.rows[0]?.cnt || 0) + (row.verified_obs_intake || 0),
    pendingObservationsCount: row.pending_obs_intake || 0,
    verifiedDatasetsCount:
      (datasetRes.rows[0]?.cnt || 0) + (row.verified_data_intake || 0),
    researchApplicationsSubmittedCount: row.rcb_total || 0,
    researchApplicationsApprovedCount: row.rcb_approved || 0,
    assignmentLinkedObservationsCount: row.assignment_obs || 0,
    // Formal bilateral university MoUs signed & documented to date: 0 (prospective outreach stage)
    verifiedBilateralUniversityPartnersCount: 0,
    // Active cash-funded scholarship/fellowship calls currently open: 0
    activeFundedScholarshipCallsCount: 0,
    // Supporting philanthropic institutions: Dr. Kumar Foundation USA & Kumar Trust USA (2)
    supportingPhilanthropicEntitiesCount: 2,
    platformCoverage: {
      subregionsCount: 5,
      operationalDistrictsCount: 46,
      scientificDivisionsCount: 15,
      citizenScienceProgramsCount: 6,
      proposedAssignmentDossiersCount: 7,
    },
  };
}
