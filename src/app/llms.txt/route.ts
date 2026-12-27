import { NextResponse } from 'next/server';
import { buildLlmsSummaryMarkdown } from '@/lib/seo/llms-markdown';

export const revalidate = 3600;

export async function GET() {
  return new NextResponse(buildLlmsSummaryMarkdown(), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
