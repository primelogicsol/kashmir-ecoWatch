// ─────────────────────────────────────────────────────────────────────────────
// KASHMIR ECOWATCH (KEW) — UNIVERSAL ROUTE & ENTITY METADATA ENGINE
// Provides unique, accurate, brand-consistent Metadata, Canonical URLs,
// OpenGraph, Twitter Cards, Robots rules, and Highwire Scholar citation_* tags
// across all static and dynamic Next.js App Router pages.
// ─────────────────────────────────────────────────────────────────────────────

import type { Metadata } from 'next';
import { CANONICAL_SITE_URL, KEW_IDENTITY } from './entity-identity';
import { isVerifiedRealDoi, toAbsoluteCanonicalUrl } from './structured-data';
import { EXTRACTED_ROUTE_METADATA } from './generated-route-descriptions';
import {
  KEW_DEFAULT_OG_CARD_PATH,
  OG_SOCIAL_CARD_HEIGHT,
  OG_SOCIAL_CARD_MAP,
  OG_SOCIAL_CARD_MIME,
  OG_SOCIAL_CARD_WIDTH,
} from './og-image-manifest';
import {
  ALLOWED_DISPATCH_ROOT_SEGMENTS,
  CANONICAL_DISPATCH_URL,
  DISPATCH_IDENTITY,
  IS_DISPATCH_SUBDOMAIN_LIVE,
  stripDispatchPrefix,
  toDispatchCanonicalUrl,
  toInternalDispatchPath,
} from '@/lib/himalayan-dispatch-routes';

export interface ResolvedOgSocialCard {
  url: string;
  secureUrl?: string;
  width?: number;
  height?: number;
  type?: string;
  alt: string;
}

/**
 * Infers an authentic, domain-specific KEW visual plate for any module or sub-module route
 * when a page does not explicitly specify `imagePath`. Every returned path maps cleanly
 * onto a pre-rendered 1200x630 (<240 KB) JPEG in `OG_SOCIAL_CARD_MAP`.
 */
export function inferModuleOgImagePath(routePath: string): string {
  const p = (routePath || '/').split(/[?#]/)[0].toLowerCase();
  if (p === '/') return '/images/protected-network.png';
  if (p.startsWith('/water-systems/glaciers')) return '/images/water-module/water-glacier.jpg';
  if (p.startsWith('/water-systems/wetlands') || p.startsWith('/water-systems/nwia'))
    return '/images/water-module/water-wetland.jpg';
  if (p.startsWith('/water-systems/rivers')) return '/images/water-module/water-river.jpg';
  if (p.startsWith('/water-systems/springs') || p.startsWith('/water-systems/groundwater'))
    return '/images/water-module/springs.jpg';
  if (p.startsWith('/water-systems/watersheds')) return '/images/water-module/watersheds.png';
  if (p.startsWith('/water-systems')) return '/images/water-module/water-lake.jpg';

  if (p.startsWith('/biodiversity/birds')) return '/images/biodiversity/biodiversity-birds-wetland.jpg';
  if (p.startsWith('/biodiversity/fish')) return '/images/biodiversity/biodiversity-fish-aquatic.jpg';
  if (
    p.startsWith('/biodiversity/flora') ||
    p.startsWith('/biodiversity/plants') ||
    p.startsWith('/biodiversity/medicinal') ||
    p.startsWith('/biodiversity/forest')
  )
    return '/images/biodiversity/biodiversity-botany-flora.jpg';
  if (p.startsWith('/biodiversity/pollinator'))
    return '/images/biodiversity/biodiversity-pollinators-bloom.jpg';
  if (p.startsWith('/biodiversity')) return '/images/biodiversity/biodiversity-hangul-stag.jpg';

  if (p.startsWith('/protected-network/wetland-reserves'))
    return '/images/protected-network/protected-wetland-reserves-hokersar.jpg';
  if (p.startsWith('/protected-network/wildlife-sanctuaries'))
    return '/images/protected-network/protected-wildlife-sanctuaries-overa.jpg';
  if (p.startsWith('/protected-network/conservation-reserves'))
    return '/images/protected-network/protected-conservation-reserves-shikargah.jpg';
  if (
    p.startsWith('/protected-network/important-bird-areas') ||
    p.startsWith('/protected-network/iba')
  )
    return '/images/protected-network/protected-bird-habitat-areas-iba.jpg';
  if (
    p.startsWith('/protected-network/human-wildlife-conflict') ||
    p.startsWith('/protected-network/hwc')
  )
    return '/images/protected-network/protected-hwc-rapid-response-rescue.jpg';
  if (p.startsWith('/protected-network/trails') || p.startsWith('/trails-sightings'))
    return '/images/protected-network/protected-research-trails-sightings.jpg';
  if (p.startsWith('/protected-network/atlas') || p.startsWith('/atlas'))
    return '/images/protected-network/protected-area-atlas-gis.jpg';
  if (p.startsWith('/protected-network') || p.startsWith('/protected-areas'))
    return '/images/protected-network/protected-national-parks-dachigam.jpg';

  if (p.startsWith('/environmental-monitoring/chinar-monitoring/naseem-bagh'))
    return '/images/env-monitoring/naseem-bagh-chinar-gis.jpg';
  if (p.startsWith('/environmental-monitoring/chinar-monitoring'))
    return '/images/env-monitoring/kashmir-chinar-hero.jpg';
  if (p.startsWith('/environmental-monitoring/air-pollution') || p.startsWith('/dashboards/air-quality'))
    return '/images/env-monitoring/kashmir-air-pollution-monitoring.jpg';
  if (p.startsWith('/environmental-monitoring/drinking-water'))
    return '/images/env-monitoring/kashmir-drinking-water-lab.jpg';
  if (
    p.startsWith('/environmental-monitoring/solid-waste') ||
    p.startsWith('/environmental-monitoring/plastic-pollution')
  )
    return '/images/env-monitoring/kashmir-solid-waste-facility.jpg';
  if (
    p.startsWith('/environmental-monitoring/sewage') ||
    p.startsWith('/environmental-monitoring/wastewater')
  )
    return '/images/env-monitoring/sewage-treatment-plant-stp.jpg';
  if (p.startsWith('/environmental-monitoring/noise-pollution'))
    return '/images/env-monitoring/kashmir-noise-hero.jpg';
  if (p.startsWith('/environmental-monitoring/transportation-pollution'))
    return '/images/env-monitoring/kashmir-transport-hero.jpg';
  if (p.startsWith('/environmental-monitoring') || p.startsWith('/monitoring-overview'))
    return '/images/env-monitoring/kashmir-env-command-center.jpg';

  if (
    p.startsWith('/hazard-intelligence/floods') ||
    p.startsWith('/risk-monitoring/flood') ||
    p.startsWith('/risk-monitoring/hydrological')
  )
    return '/images/hazard-intelligence/hazard-floods-riverine.jpg';
  if (p.startsWith('/hazard-intelligence/earthquakes') || p.startsWith('/risk-monitoring/earthquake'))
    return '/images/hazard-intelligence/hazard-earthquakes-seismic.jpg';
  if (p.startsWith('/hazard-intelligence/landslides') || p.startsWith('/risk-monitoring/landslide'))
    return '/images/hazard-intelligence/hazard-landslides-monitoring.jpg';
  if (p.startsWith('/hazard-intelligence/avalanches') || p.startsWith('/risk-monitoring/avalanche'))
    return '/images/hazard-intelligence/hazard-avalanches-snow.jpg';
  if (
    p.startsWith('/hazard-intelligence/forest-fires') ||
    p.startsWith('/risk-monitoring/forest-fire')
  )
    return '/images/hazard-intelligence/hazard-forest-fires-wildfire.jpg';
  if (p.startsWith('/hazard-intelligence/glofs') || p.startsWith('/risk-monitoring/glacier'))
    return '/images/hazard-intelligence/hazard-glofs-glacial-lakes.jpg';
  if (p.startsWith('/hazard-intelligence/algal-bloom'))
    return '/images/hazard-intelligence/hazard-algal-bloom-lake.jpg';
  if (
    p.startsWith('/hazard-intelligence') ||
    p.startsWith('/risk-monitoring') ||
    p.startsWith('/alerts') ||
    p.startsWith('/alert-archive') ||
    p.startsWith('/risk-updates') ||
    p.startsWith('/live-incident-map')
  )
    return '/images/hazard-intelligence/hazard-command-center.jpg';

  if (p.startsWith('/earth-human-impact'))
    return '/images/earth-human-impact/ehii-command-center-satellite.jpg';

  if (p.startsWith('/sectoral-eia/sectors/agriculture'))
    return '/images/sectoral-eia/eia-agriculture-riverbed-soil.jpg';
  if (p.startsWith('/sectoral-eia/sectors/horticulture'))
    return '/images/sectoral-eia/eia-horticulture-agrochemical.jpg';
  if (p.startsWith('/sectoral-eia/sectors/handicrafts'))
    return '/images/sectoral-eia/eia-handicrafts-dye-effluent.jpg';
  if (p.startsWith('/sectoral-eia'))
    return '/images/sectoral-eia/eia-tourism-carrying-capacity.jpg';

  if (p.startsWith('/resources/kew-green-heroes'))
    return '/images/green-heroes/stewardship-action.jpg';
  if (p.startsWith('/resources/environmental-pil') || p.startsWith('/environmental-investigations'))
    return '/images/environmental-pil/kashmir-high-court-wetland.jpg';
  if (
    p.startsWith('/resources') ||
    p.startsWith('/research-library') ||
    p.startsWith('/library') ||
    p.startsWith('/open-data') ||
    p.startsWith('/contribute-data')
  )
    return '/images/publications/geospatial-gis-earth-observation-lab.jpg';

  if (p.startsWith('/ecovoices'))
    return '/images/environmental-calendar/calendar-hero-ecovoices-studio.jpg';
  if (
    p.startsWith('/environmental-calendar') ||
    p.startsWith('/citizen-science') ||
    p.startsWith('/join-citizen-science') ||
    p.startsWith('/submit-observation')
  )
    return '/images/environmental-calendar/calendar-hero-outdoor-classroom.jpg';

  if (p.startsWith('/webinars')) return '/images/webinars/webinar-hero-1.webp';
  if (p.startsWith('/ngo-impact')) return '/images/ngo-module/community.jpg';
  if (p.startsWith('/governance') || p.startsWith('/about/governance'))
    return '/images/governance-alamdar-hero.jpg';
  if (p.startsWith('/about/our-origins') || p.startsWith('/about/founder'))
    return '/images/founder-profile.jpg';
  if (p.startsWith('/about/message'))
    return '/images/about/dr-ghulam-mohammad-kumar-life-and-work.png';
  if (
    p.startsWith('/districts') ||
    p.startsWith('/field-reports') ||
    p.startsWith('/seasonal-ecology')
  )
    return '/images/publications/sheshnag-alpine-glacial-lake.jpg';

  return KEW_DEFAULT_OG_CARD_PATH;
}

/**
 * Resolves any image path or external URL onto a complete Open Graph & Twitter Card
 * descriptor with explicit `width`, `height`, `type`, and `secureUrl` so Facebook,
 * WhatsApp, LinkedIn, X, and Telegram render previews on the very first share.
 */
export function resolveSocialOgCard(
  rawImagePath: string | undefined,
  origin: string,
  alt: string,
  fallbackRoutePath = '/'
): ResolvedOgSocialCard {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const candidate = (rawImagePath || '').trim() || inferModuleOgImagePath(fallbackRoutePath);

  if (/^https?:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      const isSameDomain =
        parsed.hostname === 'kashmir-ecowatch.com' ||
        parsed.hostname === 'www.kashmir-ecowatch.com' ||
        parsed.hostname === 'dispatch.kashmir-ecowatch.com';
      if (isSameDomain) {
        const mappedSameHost = OG_SOCIAL_CARD_MAP[parsed.pathname];
        if (mappedSameHost) {
          const finalUrl = `${cleanOrigin}${mappedSameHost}`;
          return {
            url: finalUrl,
            secureUrl: finalUrl.startsWith('https://') ? finalUrl : undefined,
            width: OG_SOCIAL_CARD_WIDTH,
            height: OG_SOCIAL_CARD_HEIGHT,
            type: OG_SOCIAL_CARD_MIME,
            alt,
          };
        }
      }
    } catch {
      // Fall through to external URL descriptor
    }
    return {
      url: candidate,
      secureUrl: candidate.startsWith('https://') ? candidate : undefined,
      alt,
    };
  }

  const cleanLocal = (candidate.split(/[?#]/)[0] || KEW_DEFAULT_OG_CARD_PATH).startsWith('/')
    ? candidate.split(/[?#]/)[0]
    : `/${candidate.split(/[?#]/)[0]}`;

  const mappedOgPath = OG_SOCIAL_CARD_MAP[cleanLocal];
  if (mappedOgPath) {
    const finalUrl = `${cleanOrigin}${mappedOgPath}`;
    return {
      url: finalUrl,
      secureUrl: finalUrl.startsWith('https://') ? finalUrl : undefined,
      width: OG_SOCIAL_CARD_WIDTH,
      height: OG_SOCIAL_CARD_HEIGHT,
      type: OG_SOCIAL_CARD_MIME,
      alt,
    };
  }

  const directUrl = `${cleanOrigin}${cleanLocal}`;
  const inferredMime = /\.png$/i.test(cleanLocal)
    ? 'image/png'
    : /\.webp$/i.test(cleanLocal)
    ? 'image/webp'
    : /\.jpe?g$/i.test(cleanLocal)
    ? 'image/jpeg'
    : undefined;

  return {
    url: directUrl,
    secureUrl: directUrl.startsWith('https://') ? directUrl : undefined,
    ...(inferredMime ? { type: inferredMime } : {}),
    alt,
  };
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  canonicalPath: string;
  publication?: 'kew' | 'himalayan-dispatch';
  ogType?: 'website' | 'article';
  imagePath?: string;
  keywords?: string[];
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  geoMeta?: {
    regionCode: 'IN-JK' | 'IN-LA' | 'PK-JK' | 'PK-GB';
    placename: string;
    latitude?: number;
    longitude?: number;
  };
  scholarCitation?: {
    title: string;
    authors: string[];
    publicationDate: string;
    institution?: string;
    doi?: string;
    pdfOrDataUrl?: string;
    keywords?: string[];
  };
}

function isHimalayanDispatchMetadataPath(canonicalPath: string, explicitPub?: string): boolean {
  if (explicitPub === 'himalayan-dispatch') return true;
  if (explicitPub === 'kew') return false;
  const clean = (canonicalPath || '').split(/[?#]/)[0] || '/';
  if (clean === '/himalayan-dispatch' || clean.startsWith('/himalayan-dispatch/')) {
    return true;
  }
  const firstSeg = clean.split('/').filter(Boolean)[0] || '';
  return firstSeg.length > 0 && ALLOWED_DISPATCH_ROOT_SEGMENTS.has(firstSeg);
}

/**
 * Duplicate/alias route canonical consolidation map.
 * Ensures overlapping legacy/alias routes point canonical tags to the primary route.
 */
export const DUPLICATE_ROUTE_CANONICAL_OVERRIDES: Record<string, string> = {
  '/about/privacy': '/privacy',
  '/risk-monitoring/avalanche-winter-risks': '/risk-monitoring/avalanche-winter',
  '/risk-monitoring/biodiversity-risks': '/risk-monitoring/biodiversity-risk-intelligence',
  '/risk-monitoring/earthquake-risks': '/risk-monitoring/earthquake',
  '/risk-monitoring/flood-flash-flood-risks': '/risk-monitoring/flood-flash-flood',
  '/risk-monitoring/forest-fire-risks': '/risk-monitoring/forest-fire',
  '/risk-monitoring/glacier-cryosphere-risks': '/risk-monitoring/glacier-cryosphere',
  '/risk-monitoring/hydrological-risks': '/risk-monitoring/hydrological-risk',
  '/risk-monitoring/landslide-slope-risks': '/risk-monitoring/landslide-slope',
};

export const NON_INDEXABLE_ROUTE_PREFIXES = [
  '/admin',
  '/himalayan-dispatch/newsroom',
  '/himalayan-dispatch/editorial-cms',
  '/himalayan-dispatch/journalist-sign-in',
  '/himalayan-dispatch/pitch',
  '/newsroom',
  '/editorial-cms',
  '/journalist-sign-in',
  '/pitch',
  '/environmental-investigations/submit',
  '/ngo-impact/submit',
  '/sectoral-eia/assessment/new',
  '/protected-network/reports-and-plans/request',
  '/protected-network/trails-and-sightings/request',
  '/webinars/admin',
  '/webinars/institution/',
  '/api',
  '/auth',
  '/dashboard',
  '/preview-error',
  '/test-tailwind',
  '/webinars/camera-test',
  '/webinars/create',
  '/webinars/room',
];

export function isNonPublicRoute(routePath: string): boolean {
  const clean = routePath.split(/[?#]/)[0] || '/';
  if (
    clean === '/webinars/institution/register' ||
    clean === '/webinars/institution/verification'
  ) {
    return false;
  }
  return NON_INDEXABLE_ROUTE_PREFIXES.some(
    (prefix) => clean === prefix || clean.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`)
  );
}

export function buildPageMetadata(opts: PageMetadataOptions): Metadata {
  if (isHimalayanDispatchMetadataPath(opts.canonicalPath, opts.publication)) {
    const cleanDispatchTitle = opts.title
      .replace(/\s*\|\s*Kashmir EcoWatch.*$/i, '')
      .replace(/\s*—\s*Kashmir Environmental Intelligence Platform$/i, '')
      .trim();

    const fullDispatchTitle = cleanDispatchTitle.toLowerCase().includes('himalayan dispatch')
      ? cleanDispatchTitle
      : `${cleanDispatchTitle} | ${DISPATCH_IDENTITY.officialName}`;

    const dispatchSubpath = stripDispatchPrefix(opts.canonicalPath);
    const activeDispatchOrigin = IS_DISPATCH_SUBDOMAIN_LIVE
      ? CANONICAL_DISPATCH_URL
      : CANONICAL_SITE_URL;
    const dispatchCanonicalUrl = IS_DISPATCH_SUBDOMAIN_LIVE
      ? toDispatchCanonicalUrl(dispatchSubpath)
      : toAbsoluteCanonicalUrl(toInternalDispatchPath(dispatchSubpath));
    const rawImg = opts.imagePath || DISPATCH_IDENTITY.defaultOgImagePath;
    const dispatchOgAlt = `${cleanDispatchTitle} — ${DISPATCH_IDENTITY.officialName}`;
    const dispatchOgCard = resolveSocialOgCard(
      rawImg,
      activeDispatchOrigin,
      dispatchOgAlt,
      opts.canonicalPath
    );
    const rssFeedHref = IS_DISPATCH_SUBDOMAIN_LIVE
      ? DISPATCH_IDENTITY.rssFeedUrl
      : `${CANONICAL_SITE_URL}/himalayan-dispatch/rss.xml`;
    const shouldNoIndexDispatch = Boolean(opts.noIndex || isNonPublicRoute(opts.canonicalPath));

    return {
      metadataBase: new URL(activeDispatchOrigin),
      applicationName: DISPATCH_IDENTITY.officialName,
      title: {
        absolute: fullDispatchTitle,
      },
      description: opts.description,
      ...(opts.keywords && opts.keywords.length > 0
        ? {
            keywords: Array.from(
              new Set([
                ...opts.keywords,
                DISPATCH_IDENTITY.officialName,
                'Western Himalayas',
                'Environmental Journalism',
              ])
            ),
          }
        : {}),
      authors:
        opts.authors && opts.authors.length > 0
          ? opts.authors.map((name) => ({ name }))
          : [{ name: DISPATCH_IDENTITY.officialName, url: IS_DISPATCH_SUBDOMAIN_LIVE ? DISPATCH_IDENTITY.canonicalHomepageUrl : `${CANONICAL_SITE_URL}/himalayan-dispatch` }],
      creator: DISPATCH_IDENTITY.officialName,
      publisher: DISPATCH_IDENTITY.publisherName,
      alternates: {
        canonical: dispatchCanonicalUrl,
        types: {
          'application/rss+xml': [
            {
              url: rssFeedHref,
              title: 'Himalayan Dispatch RSS Feed',
            },
          ],
        },
      },
      robots: shouldNoIndexDispatch
        ? {
            index: false,
            follow: false,
            nocache: true,
            googleBot: {
              index: false,
              follow: false,
              noimageindex: true,
            },
          }
        : {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
            googleBot: {
              index: true,
              follow: true,
              'max-snippet': -1,
              'max-image-preview': 'large',
              'max-video-preview': -1,
            },
          },
      openGraph: {
        title: fullDispatchTitle,
        description: opts.description,
        url: dispatchCanonicalUrl,
        siteName: DISPATCH_IDENTITY.officialName,
        locale: 'en_US',
        type: opts.ogType || 'website',
        images: [
          {
            url: dispatchOgCard.url,
            ...(dispatchOgCard.secureUrl ? { secureUrl: dispatchOgCard.secureUrl } : {}),
            ...(dispatchOgCard.width ? { width: dispatchOgCard.width } : {}),
            ...(dispatchOgCard.height ? { height: dispatchOgCard.height } : {}),
            ...(dispatchOgCard.type ? { type: dispatchOgCard.type } : {}),
            alt: dispatchOgCard.alt,
          },
        ],
        ...(opts.ogType === 'article' && opts.publishedTime
          ? { publishedTime: opts.publishedTime }
          : {}),
        ...(opts.ogType === 'article' && opts.modifiedTime
          ? { modifiedTime: opts.modifiedTime }
          : {}),
      },
      twitter: {
        card: 'summary_large_image',
        site: KEW_IDENTITY.twitterHandle,
        creator: KEW_IDENTITY.twitterHandle,
        title: fullDispatchTitle,
        description: opts.description,
        images: [
          {
            url: dispatchOgCard.url,
            ...(dispatchOgCard.width ? { width: dispatchOgCard.width } : {}),
            ...(dispatchOgCard.height ? { height: dispatchOgCard.height } : {}),
            alt: dispatchOgCard.alt,
          },
        ],
      },
    };
  }

  const hasExplicitBrandSuffix = /\|\s*Kashmir EcoWatch\s*$/i.test(opts.title.trim());
  const cleanBaseTitle = opts.title
    .replace(/\s*\|\s*Kashmir EcoWatch.*$/i, '')
    .replace(/\s*—\s*Kashmir Environmental Intelligence Platform$/i, '')
    .trim();

  const fullTitle =
    opts.canonicalPath === '/'
      ? KEW_IDENTITY.homepageTitle
      : hasExplicitBrandSuffix
      ? `${cleanBaseTitle} | ${KEW_IDENTITY.officialName}`
      : cleanBaseTitle.toLowerCase().includes('kashmir ecowatch')
      ? cleanBaseTitle
      : `${cleanBaseTitle} | ${KEW_IDENTITY.officialName}`;

  const effectiveCanonicalPath =
    DUPLICATE_ROUTE_CANONICAL_OVERRIDES[opts.canonicalPath] || opts.canonicalPath;
  const canonicalUrl = toAbsoluteCanonicalUrl(effectiveCanonicalPath);
  const kewOgAlt = `${cleanBaseTitle} — ${KEW_IDENTITY.extendedName}`;
  const kewOgCard = resolveSocialOgCard(
    opts.imagePath,
    CANONICAL_SITE_URL,
    kewOgAlt,
    effectiveCanonicalPath
  );
  const shouldNoIndex = Boolean(opts.noIndex || isNonPublicRoute(opts.canonicalPath));

  const otherMeta: Record<string, string | string[]> = {};
  if (opts.scholarCitation) {
    const sc = opts.scholarCitation;
    otherMeta['citation_title'] = sc.title;
    otherMeta['citation_author'] =
      sc.authors && sc.authors.length > 0 ? sc.authors : [KEW_IDENTITY.extendedName];
    if (sc.publicationDate) {
      otherMeta['citation_publication_date'] = sc.publicationDate.replace(/-/g, '/');
    }
    otherMeta['citation_technical_report_institution'] =
      sc.institution || KEW_IDENTITY.extendedName;
    otherMeta['citation_publisher'] = KEW_IDENTITY.extendedName;
    otherMeta['citation_public_url'] = canonicalUrl;
    if (sc.pdfOrDataUrl) {
      otherMeta['citation_fulltext_html_url'] = canonicalUrl;
      if (/\/pdf(\?|$)|\.pdf(\?|$)/i.test(sc.pdfOrDataUrl)) {
        otherMeta['citation_pdf_url'] = toAbsoluteCanonicalUrl(sc.pdfOrDataUrl);
      }
    }
    if (sc.doi && isVerifiedRealDoi(sc.doi)) {
      otherMeta['citation_doi'] = sc.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
    }
    if (sc.keywords && sc.keywords.length > 0) {
      otherMeta['citation_keywords'] = sc.keywords.join('; ');
    }
  }
  if (opts.modifiedTime) {
    otherMeta['article:modified_time'] = opts.modifiedTime;
  }
  if (opts.geoMeta) {
    otherMeta['geo.region'] = opts.geoMeta.regionCode;
    otherMeta['geo.placename'] = opts.geoMeta.placename;
    if (
      typeof opts.geoMeta.latitude === 'number' &&
      Number.isFinite(opts.geoMeta.latitude) &&
      typeof opts.geoMeta.longitude === 'number' &&
      Number.isFinite(opts.geoMeta.longitude)
    ) {
      const latStr = opts.geoMeta.latitude.toFixed(4);
      const lngStr = opts.geoMeta.longitude.toFixed(4);
      otherMeta['geo.position'] = `${latStr};${lngStr}`;
      otherMeta['ICBM'] = `${latStr}, ${lngStr}`;
    }
  }

  return {
    applicationName: KEW_IDENTITY.applicationName,
    title: {
      absolute: fullTitle,
    },
    description: opts.description,
    ...(opts.keywords && opts.keywords.length > 0
      ? {
          keywords: Array.from(
            new Set([
              ...opts.keywords,
              KEW_IDENTITY.officialName,
              KEW_IDENTITY.extendedName,
              'Western Himalaya',
            ])
          ),
        }
      : {}),
    authors:
      opts.authors && opts.authors.length > 0
        ? opts.authors.map((name) => ({ name }))
        : [{ name: KEW_IDENTITY.extendedName, url: CANONICAL_SITE_URL }],
    creator: KEW_IDENTITY.extendedName,
    publisher: KEW_IDENTITY.extendedName,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: shouldNoIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        }
      : {
          index: true,
          follow: true,
          'max-snippet': -1,
          'max-image-preview': 'large',
          'max-video-preview': -1,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title: fullTitle,
      description: opts.description,
      url: canonicalUrl,
      siteName: KEW_IDENTITY.officialName,
      locale: 'en_US',
      type: opts.ogType || 'website',
      images: [
        {
          url: kewOgCard.url,
          ...(kewOgCard.secureUrl ? { secureUrl: kewOgCard.secureUrl } : {}),
          ...(kewOgCard.width ? { width: kewOgCard.width } : {}),
          ...(kewOgCard.height ? { height: kewOgCard.height } : {}),
          ...(kewOgCard.type ? { type: kewOgCard.type } : {}),
          alt: kewOgCard.alt,
        },
      ],
      ...(opts.ogType === 'article' && opts.publishedTime
        ? { publishedTime: opts.publishedTime }
        : {}),
      ...(opts.ogType === 'article' && opts.modifiedTime
        ? { modifiedTime: opts.modifiedTime }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: KEW_IDENTITY.twitterHandle,
      creator: KEW_IDENTITY.twitterHandle,
      title: fullTitle,
      description: opts.description,
      images: [
        {
          url: kewOgCard.url,
          ...(kewOgCard.width ? { width: kewOgCard.width } : {}),
          ...(kewOgCard.height ? { height: kewOgCard.height } : {}),
          alt: kewOgCard.alt,
        },
      ],
    },
    ...(Object.keys(otherMeta).length > 0 ? { other: otherMeta } : {}),
  };
}

/**
 * Curated high-precision titles & descriptions for core flagship public routes,
 * supplemented by deterministic scientific route synthesis for all sub-modules.
 */
const CURATED_STATIC_ROUTES: Record<
  string,
  { title: string; description: string; imagePath?: string; keywords?: string[] }
> = {
  '/': {
    title: 'Kashmir EcoWatch (KEW) | Western Himalayan',
    description:
      'Kashmir EcoWatch (KEW Western Himalayan) provides environmental intelligence, satellite monitoring, GIS, biodiversity research, climate science and ecological assessments across the Western Himalaya.',
    imagePath: '/images/protected-network.png',
    keywords: [
      'Kashmir EcoWatch',
      'Kashmir Eco Watch',
      'Kashmir Ecowatch',
      'KEW',
      'KEW Western Himalayan',
      'Kashmir EcoWatch Western Himalayan',
      'Kashmir Eco Watch Western Himalayan',
      'Kashmir Ecowatch Western Himalayan',
      'Western Himalayan ecology',
    ],
  },
  '/about': {
    title: 'About Kashmir EcoWatch Western Himalayan — Institutional Identity & History',
    description:
      'Learn about Kashmir EcoWatch Western Himalayan (KEW), tracing its historical origins to the Environment Service Research Organization (ESRO, 1999–2001) and revived in 2026 to deliver independent non-commercial environmental science across the Western Himalaya.',
    keywords: ['About Kashmir EcoWatch', 'Kashmir EcoWatch Western Himalayan', 'ESRO 1999-2001', 'Dr. Kumar Foundation USA'],
  },
  '/about/our-origins': {
    title: 'Our Origins & Legacy: From ESRO to Kashmir EcoWatch | Kashmir EcoWatch',
    description:
      "Discover Kashmir EcoWatch's ESRO origins (1999–2001), its scientific reawakening during NASA ARSET training on harmful algal blooms, and its 2026 institutional revival.",
    imagePath: '/images/founder-profile.jpg',
    keywords: [
      'Kashmir EcoWatch origins',
      'Environment Service Research Organization',
      'ESRO 1999-2001',
      'University of Jammu',
      'NASA ARSET harmful algal blooms',
      'Fayaz Ahmad Khan',
      'Kashmir EcoWatch history',
    ],
  },
  '/about/message': {
    title: 'Message from Dr. Ghulam Mohammad Kumar — Nature, Humanity, Knowledge & Our Shared Responsibility',
    description:
      'Philosophical reflections and ethical foundations inspired by Dr. Ghulam Mohammad Kumar on nature as a sacred trust, environmental stewardship, scientific inquiry, education as awakening, selfless service, and returning knowledge to Kashmir.',
    imagePath: '/images/about/dr-ghulam-mohammad-kumar-life-and-work.png',
    keywords: [
      'Dr. Ghulam Mohammad Kumar',
      'Message from Dr. Ghulam Mohammad Kumar',
      'Dr. Kumar Foundation USA',
      'Kashmir EcoWatch philosophy',
      'Knowledge Return System Kashmir',
    ],
  },
  '/about/methodology': {
    title: 'Scientific Methodology, Data Provenance & Validation Standards',
    description:
      'Eight-stage scientific verification methodology, sensor calibration standards, satellite remote sensing protocols, uncertainty disclosure, and FAIR open-data principles used by Kashmir EcoWatch.',
    keywords: ['Kashmir EcoWatch methodology', 'environmental telemetry validation', 'remote sensing methodology'],
  },
  '/governance': {
    title: 'Institutional Governance, Scientific Charter & Alamdar-e-Kashmir Ethos',
    description:
      'Standalone institutional governance portal, scientific charter, editorial independence safeguards, historical ESRO (1999–2001) origins and 2026 revival lineage, and Sheikh Noor-ud-Din Wali ecological ethics of Kashmir EcoWatch.',
    imagePath: '/images/governance-alamdar-hero.jpg',
    keywords: [
      'Kashmir EcoWatch governance',
      'KEW scientific charter',
      'Alamdar-e-Kashmir ecological ethos',
      'Dr. Kumar Foundation USA stewardship',
    ],
  },
  '/about/governance': {
    title: 'Ecological Governance, Institutional Charter & Alamdar-e-Kashmir Ethos',
    description:
      'Independent non-commercial governance framework of Kashmir EcoWatch, uniting Sheikh Noor-ud-Din Wali moral ecology with Rio Earth Summit scientific accountability.',
  },
  '/about/founder': {
    title: 'Institutional Leadership & Founding Scientific Stewardship',
    description:
      'Founding leadership, quarter-century environmental science heritage rooted in ESRO (1999–2001), and institutional stewardship behind Kashmir EcoWatch Western Himalayan.',
  },
  '/about/secretariat': {
    title: 'Executive Secretariat & Institutional Communications Directorate',
    description:
      'Executive Secretariat & Institutional Communications Directorate of Dr. Kumar’s Kashmir EcoWatch, coordinating academic partnerships, government relations, research fellowships, scientific conferences, and international outreach.',
    keywords: [
      'Kashmir EcoWatch Executive Secretariat',
      'Institutional Communications Directorate',
      'Western Himalayan academic outreach',
      'KEW research coordination',
    ],
  },
  '/research-opportunities': {
    title: 'Research & Capacity Building — Scientific Research, Ground-Truthing & Academic Collaboration',
    description:
      'Connect university faculty, doctoral scholars, students, and research institutions with empirical Western Himalayan ground-truthing, internships, apprenticeships, fellowships, and scientific collaboration at Dr. Kumar’s Kashmir EcoWatch.',
    keywords: [
      'Kashmir EcoWatch research opportunities',
      'Western Himalayan ground-truthing',
      'environmental science internships fellowships',
      'KEW scientific collaboration',
    ],
  },
  '/about/mission': {
    title: 'Strategic Mission & Western Himalayan Ecological Mandate',
    description:
      'Explore the scientific mission of Kashmir EcoWatch to safeguard lakes, wetlands, glaciers, forests, wildlife, and mountain communities across five Western Himalayan regions.',
  },
  '/about/data-sources': {
    title: 'Verified Scientific Data Sources, Satellite Feeds & Agency Registries',
    description:
      'Directory of satellite Earth observation archives, hydrometric stations, peer-reviewed monographs, NWIA wetland inventories, and citizen science feeds integrated by Kashmir EcoWatch.',
  },
  '/about/contact': {
    title: 'Contact Kashmir EcoWatch Secretariat & Scientific Desk',
    description:
      'Reach the Kashmir EcoWatch Western Himalayan Secretariat for research collaboration, dataset inquiries, media verification, and environmental reporting.',
  },
  '/ecovoices': {
    title: 'EcoVoices — Environmental Arts, Music & Creative Expression',
    description:
      'EcoVoices is Kashmir EcoWatch’s independent platform for communicating environmental consciousness through music, poetry, literature, visual arts, natural soundscapes, and cinematic storytelling across the Western Himalayas.',
    imagePath: '/images/environmental-calendar/calendar-hero-ecovoices-studio.jpg',
    keywords: [
      'EcoVoices',
      'Environmental Arts Kashmir',
      'Environmental Music Kashmir',
      'Pani Gawah Hai',
      'SufiPulse USA',
      'Dr. Zarf-e-Noori',
    ],
  },
  '/environmental-calendar': {
    title: 'Student Action Hub — Environmental Awareness, Education, Participation & Action',
    description:
      'Student Action Hub is Kashmir EcoWatch’s platform for environmental awareness, education, participation, and student action—uniting the annual Environmental Calendar of UN and regional observances with the Outdoor Classroom curriculum, Adopt-an-Ecosystem observatories, and fieldwork guides across Jammu, Kashmir & Ladakh.',
    imagePath: '/images/environmental-calendar/calendar-hero-students-water.jpg',
    keywords: [
      'Student Action Hub',
      'Kashmir Student Action Hub',
      'Environmental Awareness Education Participation Action',
      'Outdoor Classroom Kashmir',
      'Kashmir Environmental Calendar',
      'Adopt an Ecosystem Kashmir',
      'Student Citizen Science Himalaya',
    ],
  },
  '/research-library': {
    title: 'Scientific Research Library, Environmental Assessments & Monographs',
    description:
      'Access original environmental impact assessments, limnological baselines, glacier recession studies, biodiversity surveys, and scientific reports published by Kashmir EcoWatch.',
    keywords: ['Kashmir environmental research', 'Kashmir EIA reports', 'Sheshnag Lake assessment', 'Kashmir scientific publications'],
  },
  '/research-library/environmental-impact-assessment': {
    title: 'Jammu & Kashmir Comprehensive Environmental Impact Assessment (EIA) Baseline',
    description:
      'Section-by-section scientific Environmental Impact Assessment covering water resources, soil degradation, deforestation, wetland loss, and climate stressors across Jammu, Kashmir, and Ladakh.',
  },
  '/library': {
    title: 'Verified Evidence & Scientific Publications Archive',
    description:
      'Peer-reviewed studies, hydrological monitoring datasets, Hangul population surveys, wetland assessments, and citable scientific dossiers curated by Kashmir EcoWatch.',
  },
  '/open-data': {
    title: 'Open Environmental Data Catalog & Downloadable Scientific Datasets',
    description:
      'FAIR-compliant open environmental datasets covering 52 categories across Kashmir hydrology, NWIA wetlands, glaciers, Red Data Book species, air quality, and GIS vectors under CC BY-NC 4.0.',
    keywords: ['Kashmir open environmental data', 'Kashmir GIS datasets', 'Himalayan hydrology dataset', 'NWIA Kashmir dataset'],
  },
  '/atlas': {
    title: 'Western Himalayan Interactive Geospatial & Ecological GIS Atlas',
    description:
      'Interactive multi-layer environmental GIS atlas mapping protected areas, Ramsar wetlands, alpine lakes, glaciers, rivers, watersheds, wildlife corridors, and hazard zones across Kashmir and the Western Himalaya.',
    imagePath: '/images/protected-network/protected-area-atlas-gis.jpg',
    keywords: ['Kashmir GIS map', 'Kashmir ecological atlas', 'Western Himalaya protected areas map'],
  },
  '/protected-network': {
    title: 'Protected Areas Network — National Parks, Sanctuaries & Ramsar Wetlands',
    description:
      'Comprehensive scientific directory of 182 Western Himalayan protected areas including Dachigam, Hemis, Kishtwar, Hokersar, Wular, wildlife sanctuaries, conservation reserves, and IBAs.',
    imagePath: '/images/protected-network/protected-national-parks-dachigam.jpg',
  },
  '/protected-network/atlas': {
    title: 'Protected Areas GIS Atlas — Boundaries, Corridors & Ramsar Reserves',
    description:
      'Geospatial conservation atlas of 182 National Parks, Wildlife Sanctuaries, Wetland Reserves, Conservation Reserves, Important Bird Areas, and 43 wildlife corridors across the Western Himalaya.',
    imagePath: '/images/protected-network/protected-area-atlas-gis.jpg',
  },
  '/protected-areas': {
    title: 'Protected Areas Directory — Sanctuaries, National Parks & Reserves',
    description:
      'Explore Kashmir and Western Himalayan national parks, wildlife sanctuaries, Ramsar wetlands, management plans, and species habitats.',
  },
  '/environmental-monitoring': {
    title: 'Environmental & Pollution Monitoring — Air, Water, Waste & Chinar Telemetry',
    description:
      'District-level environmental monitoring across Kashmir tracking Srinagar AQI, PM2.5 winter inversions, drinking water quality, sewage treatment, solid waste, noise, plastic pollution, and heritage Chinar trees.',
    imagePath: '/images/env-monitoring/kashmir-env-command-center.jpg',
  },
  '/environmental-monitoring/air-pollution': {
    title: 'Kashmir Air Quality & Winter PM2.5 Pollution Monitoring (Srinagar AQI)',
    description:
      'Real-time and baseline air quality intelligence across Srinagar and 20 districts, tracking PM2.5, PM10, winter thermal inversions, brick kiln plumes, and Khrew cement airsheds.',
    imagePath: '/images/env-monitoring/kashmir-air-pollution-monitoring.jpg',
  },
  '/water-systems': {
    title: 'Water Systems & Cryosphere — Lakes, Wetlands, Glaciers, Rivers & Springs',
    description:
      'Hydrological and limnological intelligence across 1,141 Kashmir and Western Himalayan water bodies including Dal Lake, Wular Lake, Sheshnag Lake, Hokersar, Kolahoi Glacier, Jhelum River, and karst springs.',
    imagePath: '/images/water-module/water-lake.jpg',
  },
  '/water-systems/lakes': {
    title: 'Lakes of Kashmir & Western Himalaya — Dal, Wular, Sheshnag & Alpine Tarns',
    description:
      'Scientific inventory and limnological profiles of 553 cataloged waterbodies across freshwater, urban, floodplain, and high-altitude glacial lakes in Kashmir and the Western Himalaya including Dal, Wular, Sheshnag, Manasbal, and Nigeen.',
    imagePath: '/images/water-module/water-lake.jpg',
  },
  '/water-systems/wetlands': {
    title: 'Wetlands & Ramsar Sites of Kashmir — Hokersar, Haigam, Shallabugh & Anchar',
    description:
      'Ecological baselines, NWIA hydro-morphological classifications, waterfowl habitats, and encroachment assessments for 80 Kashmir and Western Himalayan wetlands.',
    imagePath: '/images/water-module/water-wetland.jpg',
  },
  '/water-systems/glaciers': {
    title: 'Glaciers of Kashmir & Western Himalaya — Kolahoi, Machoi, Siachen & Cryosphere',
    description:
      'Decadal glacier recession rates, mass balance baselines, elevation profiles, and GLOF susceptibility across 99 Western Himalayan and Karakoram glaciers.',
    imagePath: '/images/water-module/water-glacier.jpg',
  },
  '/water-systems/rivers': {
    title: 'Rivers & Tributaries of Kashmir — Jhelum, Lidder, Sind, Chenab & Indus Hydrology',
    description:
      'Basin hydrology, discharge regimes, water quality, riverbed mining impacts, and flood thresholds across 127 rivers and mountain streams in the Western Himalaya.',
    imagePath: '/images/water-module/water-river.jpg',
  },
  '/water-systems/springs': {
    title: 'Karst & Alluvial Springs of Kashmir — Verinag, Kokernag, Achabal & Aquifer Health',
    description:
      'Hydrogeological inventory, discharge trends, and spring-shed conservation profiles for 100 freshwater and thermal springs across Kashmir.',
    imagePath: '/images/water-module/springs.jpg',
  },
  '/water-systems/nwia-classification': {
    title: 'NWIA Wetland Inventory & High-Altitude Lakes Classification Explorer',
    description:
      'Interactive National Wetland Inventory and Assessment (NWIA) dataset explorer covering 42,663 ha of district wetlands and 2,106 high-altitude alpine lakes with CSV/JSON export.',
  },
  '/biodiversity': {
    title: 'Biodiversity & Species Intelligence — Hangul, Wildlife, Birds, Fish & Flora',
    description:
      'Taxonomic and conservation intelligence covering 2,799+ documented Western Himalayan species, Red Data Book threatened fauna, migratory waterbirds, endemic plants, and cold-water fisheries.',
    imagePath: '/images/biodiversity/biodiversity-hangul-stag.jpg',
  },
  '/biodiversity/threatened-species': {
    title: 'Threatened Species & Red Data Book of Kashmir Fauna and Flora',
    description:
      'IUCN Red List and Wildlife Protection Act profiles of Critically Endangered, Endangered, and Vulnerable species of Kashmir including Hangul, Snow Leopard, Markhor, and endemic alpine herbs.',
    imagePath: '/images/biodiversity/biodiversity-hangul-stag.jpg',
  },
  '/citizen-science': {
    title: 'Citizen Science & Community Ecological Observation Network',
    description:
      'Participatory environmental science programs, field verification protocols, wildlife sighting masks, and community watershed stewardship across Kashmir.',
  },
  '/hazard-intelligence': {
    title: 'Natural Hazard & Early Warning Intelligence — Floods, Earthquakes, Landslides & GLOFs',
    description:
      'Multi-hazard environmental intelligence integrating USGS/EMSC seismic feeds, Open-Meteo hydro-meteorology, Tawi/Chenab/Jhelum flood screening, NH-44 landslides, Western Disturbances, and GLOF susceptibility.',
    imagePath: '/images/hazard-intelligence/hazard-command-center.jpg',
  },
  '/hazard-intelligence/glofs': {
    title: 'Glacial Lake Outburst Flood (GLOF) Susceptibility & Cryosphere Watch — Ladakh, Kashmir & Karakoram',
    description:
      'High-altitude moraine-dammed glacial lake monitoring, Kolahoi and Zanskar glacier retreat baselines, freeze-thaw thermal stress, and downstream GLOF hazard screening across the Western Himalaya.',
    imagePath: '/images/hazard-intelligence/hazard-glofs-glacial-lakes.jpg',
  },
  '/hazard-intelligence/atmospheric-systems/western-disturbances': {
    title: 'Western Disturbances Telemetry, 300 hPa Vorticity Tracker & Zoji La Multi-Model Cryosphere Hindcast',
    description:
      'Live 30°E–75°E upper-tropospheric vorticity tracking, 168h ECMWF IFS / NOAA GFS / DWD ICON ensemble forecasts, and archived NWP hindcast verification across 31 Western Himalayan corridors.',
    imagePath: '/images/hazard-intelligence/hazard-avalanches-snow.jpg',
  },
  '/sectoral-eia': {
    title: 'Sectoral Environmental Impact Assessment (SEIAE) — Tourism, Agriculture, Horticulture & Riverbed Mining',
    description:
      'Quantitative environmental impact assessments for Kashmir tourism carrying capacity, paddy conversion, orchard agrochemicals, riverbed sand mining, and traditional handicraft lifecycles.',
  },
  '/earth-human-impact': {
    title: 'Earth & Human Impact Observatory — Karewa Excavation, Glacier Retreat & Wetland Shrinkage',
    description:
      'Multi-decadal remote sensing tracking Pleistocene Karewa excavation across Pulwama District (including Pampore Karewas) and Budgam District, Kolahoi glacier recession, riverbed sand mining, and wetland loss.',
    imagePath: '/images/earth-human-impact/ehii-command-center-satellite.jpg',
  },
  '/press': {
    title: 'Press & Media Kit — Verified Regional Environmental Fact Sheets, Provenance & Citation Guide',
    description:
      'Official press and academic citation hub for Kashmir EcoWatch Western Himalayan: verified regional baselines across 5 subregions and 46 districts, canonical research links, data provenance, and CC BY-NC 4.0 attribution rules.',
    imagePath: '/images/publications/geospatial-gis-earth-observation-lab.jpg',
    keywords: [
      'Kashmir EcoWatch press kit',
      'Kashmir environmental statistics',
      'Western Himalayan media fact sheet',
      'Dal Lake water quality data',
      'Kashmir wetland and glacier citations',
    ],
  },
  '/field-reports': {
    title: 'Field Intelligence Reports & Ecological Survey Bulletins',
    description:
      'Field-verified ecological surveys, limnological assessments, wildlife census bulletins, and hazard reconnaissance reports across Kashmir districts.',
  },
  '/districts': {
    title: 'District Environmental Profiles — Kashmir, Jammu, Ladakh, AJ&K & Gilgit-Baltistan',
    description:
      'District-by-district environmental baselines covering watersheds, forest cover, air quality, wetlands, biodiversity indicators, and hazard susceptibility.',
  },
  '/webinars': {
    title: 'Scientific Webinars, Environmental Symposia & Himalayan Conferences',
    description:
      'Academic webinars, scientific conferences, speaker proceedings, and environmental research workshops hosted on Kashmir EcoWatch.',
  },
  '/search': {
    title: 'Universal Environmental Search & Cited Scientific Q&A Workbench',
    description:
      'Search 6,400+ verified ecological entities, lakes, wetlands, glaciers, species, GIS layers, and scientific reports across Kashmir EcoWatch in English, Urdu, and Kashmiri.',
  },
  '/environmental-monitoring/noise-pollution': {
    title: 'Noise Pollution Monitoring, Acoustic Zones & CPCB Standards — Environmental Monitoring',
    description:
      'Ambient acoustic monitoring, hospital and silent-zone decibel compliance, urban traffic noise contours, and district acoustic scores across Kashmir and the Western Himalaya.',
  },
  '/environmental-monitoring/transportation-pollution': {
    title: 'Transportation Emissions, NH-44 Corridor & Vehicular Pollution — Environmental Monitoring',
    description:
      'Vehicular tailpipe emissions inventory, NH-44 mountain freight corridor black-carbon loading, fleet electrification metrics, and district air-quality impacts across Kashmir.',
  },
  '/contribute-data/district-datasets': {
    title: 'Submit District Environmental Datasets — Contribute Data',
    description:
      'Contribute verified district-level environmental baselines, watershed tables, land-cover inventories, and municipal monitoring datasets to Kashmir EcoWatch Western Himalayan.',
  },
  '/contribute-data/geotagged-evidence': {
    title: 'Submit Geotagged Ecological Field Evidence — Contribute Data',
    description:
      'Upload GPS-referenced ecological observations, wetland boundary documentation, pollution incident imagery, and field verification records to Kashmir EcoWatch.',
  },
  '/contribute-data/monitoring-station-exports': {
    title: 'Submit Monitoring Station Telemetry Exports — Contribute Data',
    description:
      'Transmit automated weather, air-quality, hydrometric, and water-quality sensor CSV/JSON exports to the Kashmir EcoWatch Western Himalayan data intake pipeline.',
  },
  '/contribute-data/research-survey-data': {
    title: 'Submit Field Research & Academic Survey Datasets — Contribute Data',
    description:
      'Deposit peer-reviewed or institutional field survey datasets, limnological transects, and cryosphere observations for open-science archival on Kashmir EcoWatch.',
  },
  '/contribute-data/species-survey-records': {
    title: 'Submit Biodiversity & Species Survey Records — Contribute Data',
    description:
      'Contribute taxonomic checklists, avian point-counts, camera-trap summaries, and botanical phenology records across Western Himalayan habitats (with anti-poaching coordinate masking).',
  },
  '/contribute-data/water-quality-readings': {
    title: 'Submit Limnological & Water Quality Readings — Contribute Data',
    description:
      'Submit APHA-standard physicochemical water quality readings (pH, DO, BOD, conductivity, nutrients) for lakes, wetlands, rivers, and springs across Kashmir.',
  },
};

const ACRONYM_MAP: Record<string, string> = {
  eia: 'EIA',
  pil: 'PIL',
  gis: 'GIS',
  sdg: 'SDG',
  nwia: 'NWIA',
  glofs: 'GLOFs',
  kew: 'KEW',
  ngo: 'NGO',
  csr: 'CSR',
  faq: 'FAQ',
  qna: 'Q&A',
  ehii: 'EHII',
  seiae: 'SEIAE',
  hwc: 'Human-Wildlife Conflict',
  aqi: 'AQI',
  stp: 'STP',
};

function formatSegment(seg: string): string {
  if (seg.toLowerCase() === 'environmental-calendar') {
    return 'Student Action Hub';
  }
  return seg
    .split('-')
    .map((w) => ACRONYM_MAP[w.toLowerCase()] || w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Generates accurate, unique, brand-consistent Metadata for any static route path.
 */
export function getStaticRouteMetadata(routePath: string): Metadata {
  const normalized =
    routePath.length > 1 && routePath.endsWith('/') ? routePath.slice(0, -1) : routePath || '/';

  if (isNonPublicRoute(normalized)) {
    const label = normalized
      .split('/')
      .filter(Boolean)
      .map(formatSegment)
      .join(' · ');
    return buildPageMetadata({
      title: `${label || 'Administrative Console'} — Internal Operations`,
      description: `Restricted administrative and operational workspace on ${KEW_IDENTITY.officialName}.`,
      canonicalPath: normalized,
      noIndex: true,
    });
  }

  const curated = CURATED_STATIC_ROUTES[normalized];
  if (curated) {
    return buildPageMetadata({
      title: curated.title,
      description: curated.description,
      canonicalPath: normalized,
      imagePath: curated.imagePath,
      keywords: curated.keywords,
    });
  }

  const extracted = EXTRACTED_ROUTE_METADATA[normalized];
  const segments = normalized.split('/').filter(Boolean);
  const formattedSegments = segments.map(formatSegment);
  const leaf = formattedSegments[formattedSegments.length - 1] || 'Environmental Intelligence';
  const parentChain = formattedSegments.slice(0, -1).join(' · ');

  if (extracted && (extracted.title || extracted.description)) {
    const cleanExtractedTitle = extracted.title || leaf;
    const contextualTitle =
      parentChain && !cleanExtractedTitle.toLowerCase().includes(formattedSegments[0].toLowerCase())
        ? `${cleanExtractedTitle} — ${parentChain}`
        : cleanExtractedTitle;
    const rawExtractedDesc = (extracted.description || '').trim();
    const contextualDesc =
      rawExtractedDesc.length >= 65
        ? rawExtractedDesc
        : `Scientific ${cleanExtractedTitle.toLowerCase()} intelligence, empirical baselines, geospatial mapping, and verified environmental data${
            parentChain ? ` under ${parentChain}` : ''
          } across Kashmir and the Western Himalaya, published by ${KEW_IDENTITY.extendedName}.`;

    return buildPageMetadata({
      title: contextualTitle,
      description: contextualDesc.slice(0, 300),
      canonicalPath: normalized,
      keywords: [
        cleanExtractedTitle,
        extracted.label || '',
        formattedSegments[0] || 'Kashmir Ecology',
        `Kashmir ${leaf.toLowerCase()}`,
      ].filter(Boolean),
    });
  }

  const pageTitle = parentChain
    ? `${leaf} — ${parentChain} (Western Himalaya)`
    : `${leaf} — Western Himalayan Environmental Intelligence`;

  const moduleContext = formattedSegments[0] || 'Environmental Science';
  const description = parentChain
    ? `Scientific ${leaf.toLowerCase()} intelligence, empirical baselines, geospatial indicators, and verified environmental data under ${parentChain} across Kashmir and the Western Himalaya, published by ${KEW_IDENTITY.extendedName}.`
    : `Comprehensive ${leaf.toLowerCase()} data, scientific monitoring, and ecological intelligence across Kashmir and the Western Himalaya on ${KEW_IDENTITY.extendedName}.`;

  return buildPageMetadata({
    title: pageTitle,
    description,
    canonicalPath: normalized,
    keywords: [
      leaf,
      moduleContext,
      `Kashmir ${leaf.toLowerCase()}`,
      `Western Himalayan ${moduleContext.toLowerCase()}`,
    ],
  });
}
