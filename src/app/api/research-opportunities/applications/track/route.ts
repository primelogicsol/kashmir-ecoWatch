import { NextRequest, NextResponse } from 'next/server';
import { checkAuthRateLimit, verifyAdminRequest } from '@/lib/seo/admin-session';
import { getResearchApplicationStatus } from '@/lib/research-opportunities-store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * POST /api/research-opportunities/applications/track
 * Accepts referenceId + optional verificationCode & email in the POST body
 * (never in URL query parameters) to prevent sensitive tokens/emails from
 * appearing in browser history, referrers, or access logs.
 */
export async function POST(req: NextRequest) {
  try {
    const rate = checkAuthRateLimit(req, 'rcb-track', 40);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many tracking requests. Please wait briefly and try again.',
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const referenceId = String(body.referenceId || '').trim().toUpperCase();
    if (!referenceId) {
      return NextResponse.json(
        { success: false, error: 'Application Reference ID is required.' },
        { status: 400 }
      );
    }

    const sessionAuth = await verifyAdminRequest(req);
    const statusPayload = await getResearchApplicationStatus({
      referenceId,
      verificationCode: body.verificationCode ? String(body.verificationCode) : null,
      email: body.email ? String(body.email) : null,
      isAdmin: sessionAuth.authorized,
    });

    if (!statusPayload) {
      return NextResponse.json(
        {
          success: false,
          error: `No application found matching reference ${referenceId}.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: statusPayload,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: `Tracking lookup error: ${err?.message || 'Database unavailable'}`,
      },
      { status: 500 }
    );
  }
}
