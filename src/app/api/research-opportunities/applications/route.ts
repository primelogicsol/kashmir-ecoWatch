import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest, checkAuthRateLimit } from '@/lib/seo/admin-session';
import {
  APPLICANT_CLASSIFICATIONS,
  PROPOSED_RESEARCH_ASSIGNMENTS,
  SCIENTIFIC_ALIGNMENT_DOMAINS_15,
  type ApplicantClassificationId,
  type FellowshipTierId,
  type ResearchInitiationPathway,
  type ResearchProgramSlug,
  type ResearchWorkflowStatus,
} from '@/data/research-opportunities';
import {
  createResearchApplication,
  DuplicateApplicationError,
  getResearchApplicationStatus,
  listResearchApplicationsForAdmin,
  updateResearchApplicationWorkflow,
} from '@/lib/research-opportunities-store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const VALID_PROGRAMS = new Set([
  'field-research',
  'apprenticeships',
  'internships',
  'scholarships',
  'fellowships',
  'associateships',
  'ground-truthing',
]);

const VALID_WORKFLOW_STATUSES = new Set<ResearchWorkflowStatus>([
  'SUBMITTED',
  'ELIGIBILITY_REVIEW',
  'ALIGNMENT_REVIEW',
  'DIVISION_REVIEW',
  'SUPERVISOR_CHECK',
  'INFO_REQUESTED',
  'APPROVED',
  'ASSIGNMENT_ACTIVE',
  'DATA_VALIDATION',
  'COMPLETED',
  'REJECTED',
]);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// GET /api/research-opportunities/applications
// - With ?referenceId=KEW-RCB-... : returns PII-free public workflow status (or full admin dossier if admin session active)
// - Without referenceId: requires active RBAC admin session
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const referenceId = searchParams.get('referenceId');
    const sessionAuth = await verifyAdminRequest(req);

    if (referenceId) {
      const record = await getResearchApplicationStatus({
        referenceId,
        isAdmin: sessionAuth.authorized,
      });
      if (!record) {
        return NextResponse.json(
          {
            success: false,
            error: `No research application found for reference ID ${referenceId.trim().toUpperCase()}.`,
          },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: record });
    }

    if (!sessionAuth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unauthorized: Administrative RBAC session required to list research applications.',
        },
        { status: 401 }
      );
    }

    const rows = await listResearchApplicationsForAdmin({
      programTrack: searchParams.get('programTrack'),
      workflowStatus: searchParams.get('workflowStatus'),
      assignmentCode: searchParams.get('assignmentCode'),
      limit: Number(searchParams.get('limit') || 100),
    });

    return NextResponse.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: `Database read error: ${err?.message || 'Unable to query research applications.'}`,
      },
      { status: 500 }
    );
  }
}

// POST /api/research-opportunities/applications
export async function POST(req: NextRequest) {
  try {
    const rate = checkAuthRateLimit(req, 'rcb-apply', 25);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many submission requests. Please wait before submitting again.',
        },
        { status: 429 }
      );
    }

    const body = await req.json();

    const applicantClassification = String(
      body.applicantClassification || ''
    ) as ApplicantClassificationId;
    const classMeta = APPLICANT_CLASSIFICATIONS.find(
      (c) => c.id === applicantClassification
    );
    if (!classMeta) {
      return NextResponse.json(
        { success: false, error: 'Valid applicant classification is required.' },
        { status: 400 }
      );
    }

    const programTrack = String(body.programTrack || '') as
      | ResearchProgramSlug
      | 'ground-truthing';
    if (!VALID_PROGRAMS.has(programTrack)) {
      return NextResponse.json(
        { success: false, error: 'Valid research program track is required.' },
        { status: 400 }
      );
    }

    const initiationPathway = String(
      body.initiationPathway || ''
    ) as ResearchInitiationPathway;
    if (
      initiationPathway !== 'bring-your-research' &&
      initiationPathway !== 'undertake-kew-research'
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Please select either "Bring Your Research" or "Undertake KEW Research".',
        },
        { status: 400 }
      );
    }

    const assignmentCode = body.assignmentCode
      ? String(body.assignmentCode).trim().toUpperCase()
      : undefined;
    if (initiationPathway === 'undertake-kew-research') {
      if (!assignmentCode) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Please select a KEW research assignment code when applying under "Undertake KEW Research".',
          },
          { status: 400 }
        );
      }
      const validAssignment = PROPOSED_RESEARCH_ASSIGNMENTS.some(
        (a) => a.code === assignmentCode
      );
      if (!validAssignment) {
        return NextResponse.json(
          {
            success: false,
            error: `Unrecognized research assignment code: ${assignmentCode}.`,
          },
          { status: 400 }
        );
      }
    }

    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim();
    const subregion = String(body.subregion || '').trim();
    const district = String(body.district || '').trim();
    const institution = String(body.institution || '').trim();
    const qualifications = String(body.qualifications || '').trim();
    const researchTitle = String(body.researchTitle || '').trim();
    const scientificPortfolioId = String(body.scientificPortfolioId || '').trim();
    const researchObjectives = String(body.researchObjectives || '').trim();
    const studyLocation = String(body.studyLocation || '').trim();
    const methodology = String(body.methodology || '').trim();
    const groundTruthingContribution = String(
      body.groundTruthingContribution || ''
    ).trim();
    const expectedDeliverables = String(body.expectedDeliverables || '').trim();
    const proposedDuration = String(body.proposedDuration || '').trim();

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Applicant full name is required.' },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'A valid contact email address is required.' },
        { status: 400 }
      );
    }
    if (!subregion || !district) {
      return NextResponse.json(
        { success: false, error: 'Subregion and district are required.' },
        { status: 400 }
      );
    }
    if (!qualifications) {
      return NextResponse.json(
        { success: false, error: 'Academic qualifications and experience are required.' },
        { status: 400 }
      );
    }
    if (!researchTitle || researchTitle.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Research title (minimum 6 characters) is required.' },
        { status: 400 }
      );
    }
    if (
      !SCIENTIFIC_ALIGNMENT_DOMAINS_15.some((d) => d.id === scientificPortfolioId)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Selection of an aligned KEW scientific portfolio is mandatory.',
        },
        { status: 400 }
      );
    }
    if (
      !researchObjectives ||
      !studyLocation ||
      !methodology ||
      !groundTruthingContribution ||
      !expectedDeliverables ||
      !proposedDuration
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Research objectives, study location, methodology, ground-truthing contribution, expected deliverables, and proposed duration are all required.',
        },
        { status: 400 }
      );
    }

    if (
      (classMeta.requiresSupervisor || classMeta.requiresInstitutionRep) &&
      !String(body.supervisorOrInstitutionalContact || '').trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Academic supervisor or authorized institutional contact details are required for this applicant category.',
        },
        { status: 400 }
      );
    }

    const decl = body.declarations || {};
    const requiredDeclarations = [
      'scientificIntegrity',
      'researchEthics',
      'dataOwnershipAndSharing',
      'conflictOfInterestDisclosed',
      'fieldSafetyCompliance',
      'institutionalAuthorization',
      'accuracyAttested',
    ] as const;

    for (const key of requiredDeclarations) {
      if (decl[key] !== true) {
        return NextResponse.json(
          {
            success: false,
            error: `All seven scientific integrity, safety, and ethics declarations must be confirmed (missing: ${key}).`,
          },
          { status: 400 }
        );
      }
    }

    const fundingCategory =
      body.fundingCategory === 'institutional-collaborative' ||
      body.fundingCategory === 'sponsored-call'
        ? body.fundingCategory
        : 'independent-academic';

    const created = await createResearchApplication({
      applicantClassification,
      programTrack,
      fellowshipTier: body.fellowshipTier
        ? (String(body.fellowshipTier) as FellowshipTierId)
        : undefined,
      initiationPathway,
      assignmentCode,
      fullName,
      email,
      telephone: body.telephone ? String(body.telephone) : undefined,
      subregion,
      district,
      institution: institution || 'Independent Scholar',
      departmentOrDesignation: body.departmentOrDesignation
        ? String(body.departmentOrDesignation)
        : undefined,
      qualifications,
      researchSpecializations: body.researchSpecializations
        ? String(body.researchSpecializations)
        : undefined,
      orcidId: body.orcidId ? String(body.orcidId) : undefined,
      cvOrPublicationsRef: body.cvOrPublicationsRef
        ? String(body.cvOrPublicationsRef)
        : undefined,
      existingContributorRef: body.existingContributorRef
        ? String(body.existingContributorRef)
        : undefined,
      researchTitle,
      scientificPortfolioId,
      researchObjectives,
      studyLocation,
      methodology,
      groundTruthingContribution,
      expectedDeliverables,
      availableFacilitiesOrEquipment: body.availableFacilitiesOrEquipment
        ? String(body.availableFacilitiesOrEquipment)
        : undefined,
      proposedDuration,
      supervisorOrInstitutionalContact: body.supervisorOrInstitutionalContact
        ? String(body.supervisorOrInstitutionalContact)
        : undefined,
      supervisorEmail: body.supervisorEmail
        ? String(body.supervisorEmail)
        : undefined,
      fundingCategory,
      supportRequested: Array.isArray(body.supportRequested)
        ? body.supportRequested.map(String)
        : [],
      declarations: {
        scientificIntegrity: true,
        researchEthics: true,
        dataOwnershipAndSharing: true,
        conflictOfInterestDisclosed: true,
        fieldSafetyCompliance: true,
        institutionalAuthorization: true,
        accuracyAttested: true,
        conflictOfInterestNote: decl.conflictOfInterestNote
          ? String(decl.conflictOfInterestNote)
          : undefined,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: created,
        message: `Research application persistently recorded under reference ${created.referenceId}. Save your one-time Verification Access Code (${created.verificationCode}) for authenticated status tracking.`,
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err instanceof DuplicateApplicationError) {
      return NextResponse.json(
        {
          success: false,
          code: 'DUPLICATE_SUBMISSION',
          error: err.message,
          existingReferenceId: err.existingReferenceHint || null,
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        code: 'DATABASE_PERSISTENCE_ERROR',
        error: `Application could not be persisted to PostgreSQL: ${
          err?.message || 'Unexpected storage error'
        }`,
      },
      { status: 500 }
    );
  }
}

// PATCH /api/research-opportunities/applications (RBAC Admin Workflow Transition)
export async function PATCH(req: NextRequest) {
  try {
    const sessionAuth = await verifyAdminRequest(req);
    if (!sessionAuth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unauthorized: Administrative RBAC session required to review or transition research applications.',
        },
        { status: 401 }
      );
    }

    const body = await req.json();
    const referenceId = String(body.referenceId || '').trim().toUpperCase();
    const workflowStatus = String(
      body.workflowStatus || ''
    ).trim() as ResearchWorkflowStatus;

    if (!referenceId) {
      return NextResponse.json(
        { success: false, error: 'referenceId is required.' },
        { status: 400 }
      );
    }
    if (!VALID_WORKFLOW_STATUSES.has(workflowStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid workflowStatus. Allowed values: ${Array.from(
            VALID_WORKFLOW_STATUSES
          ).join(', ')}`,
        },
        { status: 400 }
      );
    }

    const updated = await updateResearchApplicationWorkflow({
      referenceId,
      newWorkflowStatus: workflowStatus,
      assignedDesk: body.assignedDesk ? String(body.assignedDesk) : undefined,
      reviewNotes: body.reviewNotes ? String(body.reviewNotes) : undefined,
      reviewerName:
        body.reviewerName ||
        (sessionAuth as any).actor ||
        'KEW Scientific Review Administrator',
      reviewerId: (sessionAuth as any).role || 'admin_rbac',
    });

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          error: `No research application found for referenceId ${referenceId}.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: `Failed to update research application workflow: ${
          err?.message || 'Database error'
        }`,
      },
      { status: 500 }
    );
  }
}
