import { NextResponse } from 'next/server';
import { CANONICAL_SITE_URL } from '@/lib/seo/entity-identity';
import {
  CANONICAL_DISPATCH_URL,
  DISPATCH_IDENTITY,
  IS_DISPATCH_SUBDOMAIN_LIVE,
  toCanonicalIssueSlug,
} from '@/lib/himalayan-dispatch-routes';
import {
  getPublicDailyDispatches,
  getPublicPublishedStories,
} from '@/lib/himalayan-dispatch-store';

export const dynamic = 'force-dynamic';

function escapeXml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeIsoDate(raw?: string | null): string {
  if (!raw) return new Date().toISOString();
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

export async function GET() {
  const baseOrigin = IS_DISPATCH_SUBDOMAIN_LIVE ? CANONICAL_DISPATCH_URL : CANONICAL_SITE_URL;
  const prefix = IS_DISPATCH_SUBDOMAIN_LIVE ? '' : '/himalayan-dispatch';

  const items: Array<{
    loc: string;
    pubDate: string;
    title: string;
    keywords?: string;
  }> = [];

  for (const dd of getPublicDailyDispatches()) {
    items.push({
      loc: `${baseOrigin}${prefix}/daily-dispatch/${encodeURIComponent(dd.slug)}`,
      pubDate: normalizeIsoDate(dd.publishedAt || dd.updatedAt),
      title: dd.headline,
      keywords: Array.isArray((dd as any).tags) ? (dd as any).tags.slice(0, 8).join(', ') : undefined,
    });
  }

  for (const st of getPublicPublishedStories()) {
    const issueSlug = toCanonicalIssueSlug(st.editionSlug);
    items.push({
      loc: `${baseOrigin}${prefix}/issues/${encodeURIComponent(issueSlug)}/${encodeURIComponent(st.slug)}`,
      pubDate: normalizeIsoDate(st.publishedAt || st.updatedAt),
      title: st.title,
      keywords: Array.isArray((st as any).tags) ? (st as any).tags.slice(0, 8).join(', ') : undefined,
    });
  }

  items.sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate));

  const urlNodes = items
    .map(
      (item) => `  <url>
    <loc>${escapeXml(item.loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(DISPATCH_IDENTITY.officialName)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(item.pubDate)}</news:publication_date>
      <news:title>${escapeXml(item.title)}</news:title>${
        item.keywords ? `\n      <news:keywords>${escapeXml(item.keywords)}</news:keywords>` : ''
      }
    </news:news>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlNodes}
</urlset>
`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900, s-maxage=900',
    },
  });
}
