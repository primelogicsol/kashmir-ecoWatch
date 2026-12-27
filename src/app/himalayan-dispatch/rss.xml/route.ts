import { NextRequest, NextResponse } from 'next/server';
import {
  getPublicDailyDispatches,
  getPublicEditions,
  getPublicPublishedStories,
} from '@/lib/himalayan-dispatch-store';
import {
  CANONICAL_KEW_PLATFORM_URL,
  DISPATCH_IDENTITY,
  HD_LEGACY_PREFIX,
  IS_DISPATCH_SUBDOMAIN_LIVE,
  isDispatchHostname,
  stripDispatchPrefix,
  toCanonicalIssueSlug,
  toDispatchCanonicalUrl,
} from '@/lib/himalayan-dispatch-routes';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toValidRfc822Date(isoOrDate?: string): string {
  if (!isoOrDate) return new Date().toUTCString();
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toUTCString();
  }
  return parsed.toUTCString();
}

export async function GET(request: NextRequest) {
  const rawHost =
    request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const onActiveSubdomain =
    IS_DISPATCH_SUBDOMAIN_LIVE &&
    (request.headers.get('x-hd-subdomain') === '1' || isDispatchHostname(rawHost));

  const buildCanonicalFeedUrl = (subpath: string): string => {
    const clean = stripDispatchPrefix(subpath);
    if (onActiveSubdomain) {
      return toDispatchCanonicalUrl(clean);
    }
    return clean === '/'
      ? `${CANONICAL_KEW_PLATFORM_URL}${HD_LEGACY_PREFIX}`
      : `${CANONICAL_KEW_PLATFORM_URL}${HD_LEGACY_PREFIX}${clean}`;
  };

  const channelLink = onActiveSubdomain
    ? DISPATCH_IDENTITY.canonicalHomepageUrl
    : `${CANONICAL_KEW_PLATFORM_URL}${HD_LEGACY_PREFIX}`;
  const selfFeedLink = onActiveSubdomain
    ? `${DISPATCH_IDENTITY.canonicalUrl}/rss.xml`
    : `${CANONICAL_KEW_PLATFORM_URL}${HD_LEGACY_PREFIX}/rss.xml`;

  const editions = getPublicEditions()
    .filter((ed) => ed.status !== 'forthcoming')
    .map((ed) => {
      const issueCanonicalSlug = toCanonicalIssueSlug(ed.slug);
      const summaryParts = [
        `${ed.volumeLabel} · ${ed.issueNumberLabel} — ${ed.subtitle}`,
      ];
      if (ed.editorsNoteTitle) {
        summaryParts.push(`Editor's Note: ${ed.editorsNoteTitle}.`);
      }
      return {
        title: `${ed.title} (${ed.volumeLabel} · ${ed.issueNumberLabel})`,
        url: buildCanonicalFeedUrl(`/issues/${issueCanonicalSlug}`),
        pubDateIso: ed.publishedIsoDate || '2026-11-25',
        creator: ed.editorsNoteAuthor || 'Himalayan Dispatch Editorial Desk',
        categoryA: `Published Issue · ${ed.volumeLabel}`,
        categoryB: ed.coverLocation || 'Western Himalayas',
        extraCategory: undefined as string | undefined,
        description: summaryParts.join(' '),
      };
    });

  const stories = getPublicPublishedStories().map((st) => {
    const parts = [st.excerpt || st.subtitle];
    if (st.aiAssistanceDisclosure) {
      parts.push(`[Automated Synthesis Disclosure: ${st.aiAssistanceDisclosure}]`);
    }
    if (st.conceptualFolioDisclosure) {
      parts.push(`[Editorial Folio Note: ${st.conceptualFolioDisclosure}]`);
    }
    if (st.corrections && st.corrections.length > 0) {
      for (const c of st.corrections) {
        parts.push(`[${c.kind} (${c.date}): ${c.note}]`);
      }
    }
    return {
      title: st.title,
      url: buildCanonicalFeedUrl(
        `/issues/${toCanonicalIssueSlug(st.editionSlug)}/${st.slug}`
      ),
      pubDateIso: st.publishedAt,
      creator: st.bylineDisplay || 'Himalayan Dispatch Desk',
      categoryA: st.departmentRubric,
      categoryB: st.region,
      extraCategory:
        st.isAiAssisted || st.aiAssistanceDisclosure
          ? 'Automated Multi-Source Synthesis'
          : undefined,
      description: parts.join(' '),
    };
  });

  const daily = getPublicDailyDispatches().map((dd) => {
    const parts = [dd.standfirst];
    if (dd.aiAssistanceDisclosure) {
      parts.push(`[Editorial & Synthesis Disclosure: ${dd.aiAssistanceDisclosure}]`);
    }
    if (dd.corrections && dd.corrections.length > 0) {
      for (const c of dd.corrections) {
        parts.push(`[${c.kind} (${c.date}): ${c.note}]`);
      }
    }
    return {
      title: dd.headline,
      url: buildCanonicalFeedUrl(`/daily-dispatch/${dd.slug}`),
      pubDateIso: dd.publishedAt,
      creator: dd.bylineDisplay || 'Himalayan Dispatch Desk',
      categoryA: `Daily Dispatch · ${dd.departmentLabel}`,
      categoryB: dd.bureauLabel,
      extraCategory: dd.aiAssistanceDisclosure
        ? 'Automated / Observatory Synthesis'
        : undefined,
      description: parts.join(' '),
    };
  });

  const seenUrls = new Set<string>();
  const merged = [...editions, ...stories, ...daily]
    .filter((item) => {
      if (seenUrls.has(item.url)) return false;
      seenUrls.add(item.url);
      return true;
    })
    .sort((a, b) => (b.pubDateIso || '').localeCompare(a.pubDateIso || ''))
    .slice(0, 80);

  const nowRfc = new Date().toUTCString();

  const itemsXml = merged
    .map((item) => {
      const pubDate = toValidRfc822Date(item.pubDateIso);
      const extraCatXml = item.extraCategory
        ? `\n      <category>${escapeXml(item.extraCategory)}</category>`
        : '';
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <dc:creator>${escapeXml(item.creator)}</dc:creator>
      <category>${escapeXml(item.categoryA)}</category>
      <category>${escapeXml(item.categoryB)}</category>${extraCatXml}
      <description>${escapeXml(item.description)}</description>
    </item>`;
    })
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Himalayan Dispatch — Environmental Journalism &amp; Periodical</title>
    <link>${escapeXml(channelLink)}</link>
    <atom:link href="${escapeXml(selfFeedLink)}" rel="self" type="application/rss+xml" />
    <description>Syndication feed of published issues, longform environmental investigations, monographs, and daily dispatches from Himalayan Dispatch (Kashmir EcoWatch) across Kashmir Valley, Jammu, Ladakh, AJ&amp;K, and Gilgit-Baltistan.</description>
    <language>en-us</language>
    <copyright>Copyright 2026 Himalayan Dispatch — Kashmir EcoWatch (CC BY-NC 4.0 Syndication with Attribution)</copyright>
    <managingEditor>contact@kashmir-ecowatch.com (Himalayan Dispatch Editorial Desk)</managingEditor>
    <lastBuildDate>${escapeXml(nowRfc)}</lastBuildDate>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
    },
  });
}
