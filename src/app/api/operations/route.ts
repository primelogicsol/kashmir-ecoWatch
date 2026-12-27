import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/seo/admin-session';
import pool from '@/lib/db';
import { recordKewSubmissionConsentLedger } from '@/lib/himalayan-dispatch-correspondence';
import {
  OperationRecord,
  OperationStatus,
  generateTrackingId,
  SOURCE_PAGE_MAP,
  PublicSourcePage,
  SubmissionPriority,
  TimelineEvent,
} from '@/lib/operations';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function maskEmailForPublicLookup(email?: string | null): string {
  const [user, domain] = String(email || '').split('@');
  if (!user || !domain) return '[protected]';
  return `${user.slice(0, 2)}***@${domain}`;
}

function maskNameForPublicLookup(name?: string | null, isAnonymous?: boolean): string {
  if (isAnonymous) return 'Identity Protected';
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Contributor';
  return parts.map((p, idx) => (idx === 0 ? `${p[0]}***` : `${p[0]}.`)).join(' ');
}

function mapDbWorkflowToOperationStatus(workflowStatus?: string | null, verificationStatus?: string | null): OperationStatus {
  const wf = String(workflowStatus || '').toUpperCase();
  if (wf === 'APPROVED' || wf === 'ASSIGNMENT_ACTIVE') return 'APPROVED';
  if (wf === 'COMPLETED' || wf === 'RESOLVED') return 'RESOLVED';
  if (wf === 'INFO_REQUESTED') return 'INFO_REQUESTED';
  if (wf === 'REFERRED') return 'REFERRED';
  if (wf === 'REJECTED') return 'REJECTED';
  if (
    wf === 'IN_REVIEW' ||
    wf === 'ELIGIBILITY_REVIEW' ||
    wf === 'ALIGNMENT_REVIEW' ||
    wf === 'DIVISION_REVIEW' ||
    wf === 'DATA_VALIDATION'
  ) {
    return 'IN_REVIEW';
  }
  if (verificationStatus === 'EXPERT_VERIFIED') return 'APPROVED';
  if (verificationStatus === 'REJECTED') return 'REJECTED';
  return 'PENDING';
}

function mapOperationRowToRecord(row: any, timelineRows: any[]): OperationRecord {
  const sourcePage = (row.source_page || '/submit-observation') as PublicSourcePage;
  const meta = SOURCE_PAGE_MAP[sourcePage] || {
    prefix: 'KEW-GEN',
    managementCenter: 'SCIENTIFIC_INTAKE',
    managementCenterLabel: 'Scientific Intake',
    label: 'General Intake',
    userDashboardSection: 'My Submissions',
  };

  const timeline: TimelineEvent[] =
    timelineRows.length > 0
      ? timelineRows.map((t) => ({
          timestamp:
            t.createdAt instanceof Date ? t.createdAt.toUTCString() : String(t.createdAt),
          actor: t.reviewerName || 'KEW Operations Registry',
          action: t.newStatus ? `Status: ${t.newStatus}` : t.action,
          note: t.notes || undefined,
        }))
      : [
          {
            timestamp:
              row.createdAt instanceof Date ? row.createdAt.toUTCString() : String(row.createdAt),
            actor: 'KEW Operations Registry',
            action: `Submitted via ${meta.label}`,
          },
        ];

  return {
    id: row.id,
    trackingId: row.referenceId,
    sourcePage,
    sourcePageLabel: meta.label,
    managementCenter: (row.management_center || meta.managementCenter) as any,
    managementCenterLabel: meta.managementCenterLabel,
    userDashboardSection: meta.userDashboardSection,
    title: row.title,
    category: row.category || 'General Ingestion',
    priority: (row.priority_level || 'MEDIUM') as SubmissionPriority,
    status: mapDbWorkflowToOperationStatus(row.workflow_status, row.status),
    ownerName: row.contributorName,
    ownerEmail: row.contributor_email || '',
    organization: row.institution || undefined,
    district: row.district || undefined,
    assignmentCode: row.assignment_code || undefined,
    details: row.details || row.abstract || '',
    assignedTo: row.assigned_desk || row.reviewedBy || undefined,
    slaDeadline: row.priority_level === 'CRITICAL' ? 'Immediate (< 4 Hours)' : '< 24 Hours SLA',
    isEscalated: row.priority_level === 'CRITICAL',
    isAnonymous: Boolean(row.is_anonymous),
    timeline,
    createdAt:
      row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt:
      row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  };
}

// GET /api/operations — Backed by PostgreSQL public.research_submissions + public.review_audit_trail
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const trackingId = searchParams.get('trackingId');
    const email = searchParams.get('email');
    const center = searchParams.get('center');
    const priority = searchParams.get('priority');
    const status = searchParams.get('status');

    const sessionAuth = await verifyAdminRequest(req);

    if (trackingId) {
      const refUpper = trackingId.trim().toUpperCase();
      const rowRes = await pool.query(
        `SELECT *
         FROM public.research_submissions
         WHERE UPPER("referenceId") = $1
           AND is_seed_demo = false
         LIMIT 1`,
        [refUpper]
      );

      if (rowRes.rowCount === 0) {
        return NextResponse.json(
          { success: false, error: `No persistent record found for Tracking ID: ${refUpper}` },
          { status: 404 }
        );
      }

      const row = rowRes.rows[0];
      const auditRes = await pool.query(
        `SELECT action, "previousStatus", "newStatus", "reviewerName", notes, "createdAt"
         FROM public.review_audit_trail
         WHERE "entityId" = $1
         ORDER BY "createdAt" ASC`,
        [row.id]
      );

      const fullRecord = mapOperationRowToRecord(row, auditRes.rows);
      if (sessionAuth.authorized) {
        return NextResponse.json({ success: true, data: fullRecord });
      }

      // Redact personal information for unauthenticated public tracking lookup
      const safePublicRecord: OperationRecord = {
        ...fullRecord,
        ownerName: maskNameForPublicLookup(fullRecord.ownerName, fullRecord.isAnonymous),
        ownerEmail: maskEmailForPublicLookup(fullRecord.ownerEmail),
        organization: undefined,
        details: '[Protected submission body — visible only to authorized reviewers]',
        timeline: fullRecord.timeline.map((ev) => ({
          timestamp: ev.timestamp,
          actor: 'KEW Review Registry',
          action: ev.action,
        })),
      };

      return NextResponse.json({ success: true, data: safePublicRecord });
    }

    if (!sessionAuth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Unauthorized: Listing contributor submissions requires an active administrator session. Public contributors may check status using their issued Tracking ID.',
        },
        { status: 401 }
      );
    }

    const clauses = [`is_seed_demo = false`];
    const params: unknown[] = [];

    if (email) {
      params.push(email.trim().toLowerCase());
      clauses.push(`LOWER(contributor_email) = $${params.length}`);
    }
    if (center && center !== 'ALL') {
      params.push(center);
      clauses.push(`management_center = $${params.length}`);
    }
    if (priority && priority !== 'ALL') {
      params.push(priority);
      clauses.push(`priority_level = $${params.length}`);
    }

    const listRes = await pool.query(
      `SELECT *
       FROM public.research_submissions
       WHERE ${clauses.join(' AND ')}
       ORDER BY "createdAt" DESC
       LIMIT 200`,
      params
    );

    let records = listRes.rows.map((r) => mapOperationRowToRecord(r, []));
    if (status && status !== 'ALL') {
      records = records.filter((r) => r.status === status);
    }

    return NextResponse.json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST /api/operations — Durably persists to PostgreSQL (never swallows DB failures)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const sourcePage = (body.sourcePage || '/submit-observation') as PublicSourcePage;
    const meta = SOURCE_PAGE_MAP[sourcePage] || {
      prefix: 'KEW-GEN',
      managementCenter: 'SCIENTIFIC_INTAKE',
      managementCenterLabel: 'Scientific Intake',
      label: 'General Intake',
      userDashboardSection: 'My Submissions',
    };

    if (!body.title || !body.ownerEmail) {
      return NextResponse.json(
        { success: false, error: 'Title and contact email are required.' },
        { status: 400 }
      );
    }

    let priority: SubmissionPriority = body.priority || 'MEDIUM';
    if (sourcePage === '/report-issue') {
      const detailsLower = String(body.details || '').toLowerCase();
      if (
        detailsLower.includes('chemical') ||
        detailsLower.includes('effluent') ||
        detailsLower.includes('fire') ||
        detailsLower.includes('kill') ||
        detailsLower.includes('emergency') ||
        detailsLower.includes('toxic')
      ) {
        priority = 'CRITICAL';
      } else {
        priority = 'HIGH';
      }
    }

    const editorialConsiderationConsent = body.editorialConsiderationConsent === true;
    const originatingPlatform: 'kashmir_ecowatch' | 'himalayan_dispatch' =
      body.originatingPlatform === 'himalayan_dispatch'
        ? 'himalayan_dispatch'
        : 'kashmir_ecowatch';
    const isAnonymous = body.isAnonymous === true;
    const resolvedDetails = String(body.details || body.summary || body.title);
    const assignmentCode = body.assignmentCode
      ? String(body.assignmentCode).trim().toUpperCase()
      : null;

    const trackingId = generateTrackingId(sourcePage);
    const id = `op_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const auditId = `aud_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const nowIso = new Date().toISOString();

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO public.research_submissions (
          id, "referenceId", title, abstract, institution, "publicationStatus",
          "contributorName", contributor_email, "contributorType",
          "consentGiven", "qualityRating", "accessLevel", featured, status,
          district, category, details,
          source_page, assignment_code, workflow_status, lifecycle_stage,
          assigned_desk, management_center, priority_level,
          is_anonymous, is_seed_demo, "createdAt", "updatedAt"
        ) VALUES (
          $1, $2, $3, $4, $5, 'UNPUBLISHED'::"PublicationStatus",
          $6, $7, 'contributor',
          true, 'UNVERIFIED'::"DataQuality", 'RESTRICTED', false, 'PENDING'::"VerificationStatus",
          $8, $9, $10,
          $11, $12, 'PENDING', 1,
          $13, $14, $15,
          $16, false, NOW(), NOW()
        )`,
        [
          id,
          trackingId,
          String(body.title).trim(),
          resolvedDetails,
          body.organization || 'Kashmir EcoWatch Contributor Network',
          body.ownerName || 'Contributor',
          String(body.ownerEmail).trim().toLowerCase(),
          body.district || 'Srinagar',
          body.category || 'General Ingestion',
          resolvedDetails,
          sourcePage,
          assignmentCode,
          priority === 'CRITICAL' ? 'Immediate Triage Officer' : meta.managementCenterLabel,
          meta.managementCenter,
          priority,
          isAnonymous,
        ]
      );

      await client.query(
        `INSERT INTO public.review_audit_trail (
          id, "entityType", "entityId", action, "previousStatus", "newStatus",
          "reviewerId", "reviewerName", notes, metadata, "createdAt"
        ) VALUES ($1, 'OPERATION_RECORD', $2, 'SUBMISSION_CREATED', NULL, 'PENDING',
          NULL, 'KEW Unified Intake Engine', $3, $4, NOW())`,
        [
          auditId,
          id,
          `Submitted via ${meta.label} (${trackingId})${
            assignmentCode ? ` [Linked Assignment: ${assignmentCode}]` : ''
          }.`,
          JSON.stringify({ sourcePage, assignmentCode, priority }),
        ]
      );

      await client.query('COMMIT');
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }

    // Record consent state in PostgreSQL KEW consent ledger
    await recordKewSubmissionConsentLedger({
      trackingId,
      sourcePage,
      sourceLabel: meta.label,
      title: String(body.title).trim(),
      category: body.category || 'General Ingestion',
      district: body.district || 'Western Himalayas',
      originatingPlatform,
      editorialConsiderationConsent,
      isAnonymous,
      ownerName: body.ownerName || 'Contributor',
      ownerEmail: String(body.ownerEmail).trim().toLowerCase(),
      summaryText: resolvedDetails,
    });

    const newRecord: OperationRecord = {
      id,
      trackingId,
      sourcePage,
      sourcePageLabel: meta.label,
      managementCenter: meta.managementCenter,
      managementCenterLabel: meta.managementCenterLabel,
      userDashboardSection: meta.userDashboardSection,
      title: String(body.title).trim(),
      category: body.category || 'General Ingestion',
      priority,
      status: 'PENDING',
      ownerName: body.ownerName || 'Contributor',
      ownerEmail: String(body.ownerEmail).trim().toLowerCase(),
      organization: body.organization || undefined,
      district: body.district || 'Srinagar',
      assignmentCode: assignmentCode || undefined,
      details: resolvedDetails,
      assignedTo: priority === 'CRITICAL' ? 'Immediate Triage Officer' : meta.managementCenterLabel,
      isEscalated: priority === 'CRITICAL',
      slaDeadline: priority === 'CRITICAL' ? 'Immediate (< 4 Hours)' : '< 24 Hours SLA',
      originatingPlatform,
      editorialConsiderationConsent,
      isAnonymous,
      timeline: [
        {
          timestamp: new Date().toUTCString(),
          actor: isAnonymous ? 'Identity Protected' : body.ownerName || 'Public Contributor',
          action: `Submitted via ${meta.label}`,
          note: `Assigned persistent tracking ID ${trackingId} to ${meta.managementCenterLabel}.`,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    return NextResponse.json({
      success: true,
      trackingId,
      record: newRecord,
      message: `Your submission has been persistently recorded under tracking ID ${trackingId}.`,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: `Database persistence error: ${err?.message || 'Unable to store submission.'}`,
      },
      { status: 500 }
    );
  }
}

// PATCH /api/operations — RBAC-protected persistent status & assignment transition
export async function PATCH(req: NextRequest) {
  try {
    const sessionAuth = await verifyAdminRequest(req);
    if (!sessionAuth.authorized) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication session required.' },
        { status: 401 }
      );
    }

    const { trackingId, status, assignedTo, priority, note, actor } = await req.json();
    if (!trackingId) {
      return NextResponse.json({ success: false, error: 'trackingId required' }, { status: 400 });
    }

    const refUpper = String(trackingId).trim().toUpperCase();
    const dbVerificationStatus =
      status === 'APPROVED' || status === 'RESOLVED'
        ? 'EXPERT_VERIFIED'
        : status === 'REJECTED'
        ? 'REJECTED'
        : status === 'INFO_REQUESTED'
        ? 'FLAGGED'
        : 'PENDING';

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const existing = await client.query(
        `SELECT * FROM public.research_submissions WHERE UPPER("referenceId") = $1 AND is_seed_demo = false FOR UPDATE`,
        [refUpper]
      );
      if (existing.rowCount === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'Record not found' }, { status: 404 });
      }

      const prevRow = existing.rows[0];
      const nextWf = status || prevRow.workflow_status;
      const nextDesk = assignedTo || prevRow.assigned_desk;
      const nextPriority = priority || prevRow.priority_level;

      const updatedRes = await client.query(
        `UPDATE public.research_submissions
         SET workflow_status = $1,
             status = $2::"VerificationStatus",
             assigned_desk = $3,
             priority_level = $4,
             "reviewedBy" = $5,
             "reviewedAt" = NOW(),
             "updatedAt" = NOW()
         WHERE id = $6
         RETURNING *`,
        [
          nextWf,
          dbVerificationStatus,
          nextDesk,
          nextPriority,
          actor || 'Platform Administrator',
          prevRow.id,
        ]
      );

      const auditId = `aud_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      await client.query(
        `INSERT INTO public.review_audit_trail (
          id, "entityType", "entityId", action, "previousStatus", "newStatus",
          "reviewerId", "reviewerName", notes, "createdAt"
        ) VALUES ($1, 'OPERATION_RECORD', $2, 'ADMIN_STATUS_UPDATE', $3, $4, NULL, $5, $6, NOW())`,
        [
          auditId,
          prevRow.id,
          prevRow.workflow_status,
          nextWf,
          actor || 'Platform Administrator',
          note || (assignedTo ? `Assigned to ${assignedTo}` : `Status updated to ${nextWf}`),
        ]
      );

      const historyRes = await client.query(
        `SELECT action, "previousStatus", "newStatus", "reviewerName", notes, "createdAt"
         FROM public.review_audit_trail
         WHERE "entityId" = $1
         ORDER BY "createdAt" ASC`,
        [prevRow.id]
      );

      await client.query('COMMIT');
      return NextResponse.json({
        success: true,
        record: mapOperationRowToRecord(updatedRes.rows[0], historyRes.rows),
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
