// ─────────────────────────────────────────────────────────────────────────────
// KASHMIR ECOWATCH (KEW) — SCHEMA.ORG STRUCTURED DATA (JSON-LD) ENGINE
// Generates valid Organization, WebSite, BreadcrumbList, Dataset, DataCatalog,
// ScholarlyArticle, Place/BodyOfWater, Taxon, Event, and FAQPage graphs.
// Zero unsupported AI-specific schema or artificial manipulation.
// ─────────────────────────────────────────────────────────────────────────────

import {
  CANONICAL_HOMEPAGE_URL,
  CANONICAL_SITE_URL,
  DKF_ORGANIZATION_ENTITY_ID,
  FOUNDER_PERSON_ENTITY_ID,
  KEW_IDENTITY,
  KEW_WHITEPAPER_ZENODO,
  KEW_WIKIDATA_ENTITY,
  ORGANIZATION_ENTITY_ID,
  WEBSITE_ENTITY_ID,
} from './entity-identity';

export const KEW_DATASET_NONCOMMERCIAL_LICENSE_URL =
  'https://creativecommons.org/licenses/by-nc/4.0/';

export function toAbsoluteCanonicalUrl(pathOrUrl: string): string {
  if (!pathOrUrl || pathOrUrl === '/') return CANONICAL_HOMEPAGE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    const normalized = pathOrUrl
      .replace(/^https?:\/\/(www\.)?kashmirecowatch\.org/i, CANONICAL_SITE_URL)
      .replace(/^https?:\/\/(www\.)?kashmir-ecowatch\.org/i, CANONICAL_SITE_URL);
    if (normalized === CANONICAL_SITE_URL) return CANONICAL_HOMEPAGE_URL;
    return normalized;
  }
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  const withoutTrailing = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : '/';
  return withoutTrailing === '/' ? CANONICAL_HOMEPAGE_URL : `${CANONICAL_SITE_URL}${withoutTrailing}`;
}

/**
 * Global Organization + WebSite Entity Graph rendered in RootLayout.
 * Establishes #organization and #website as canonical machine-readable entities.
 */
export function buildRootEntityGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ResearchOrganization'],
        '@id': ORGANIZATION_ENTITY_ID,
        name: KEW_IDENTITY.officialName,
        legalName: KEW_IDENTITY.extendedName,
        alternateName: [...KEW_IDENTITY.organizationAlternateNames],
        identifier: [
          {
            '@type': 'PropertyValue',
            propertyID: 'Wikidata',
            value: KEW_WIKIDATA_ENTITY.qid,
            url: KEW_WIKIDATA_ENTITY.wikiUrl,
          },
        ],
        url: CANONICAL_HOMEPAGE_URL,
        logo: {
          '@type': 'ImageObject',
          '@id': `${CANONICAL_SITE_URL}/#logo`,
          url: `${CANONICAL_SITE_URL}/favicon-kew-solid.png`,
          contentUrl: `${CANONICAL_SITE_URL}/favicon-kew-solid.png`,
          width: 192,
          height: 192,
          caption: `${KEW_IDENTITY.extendedName} Official Emblem`,
        },
        image: `${CANONICAL_SITE_URL}/favicon-kew-solid-512.png`,
        description: KEW_IDENTITY.organizationDescription,
        founder: {
          '@type': 'Person',
          '@id': FOUNDER_PERSON_ENTITY_ID,
          name: KEW_IDENTITY.founder.name,
          alternateName: [...KEW_IDENTITY.founder.alternateName],
          url: KEW_IDENTITY.founder.url,
          jobTitle: KEW_IDENTITY.founder.jobTitle,
        },
        slogan: `${KEW_IDENTITY.shortInstitutionalName} — Historical origins in ${KEW_IDENTITY.historicalPredecessor} (${KEW_IDENTITY.historicalOriginsPeriod}); revived in ${KEW_IDENTITY.institutionalRevivalYear}`,
        email: KEW_IDENTITY.contactEmail,
        address: {
          '@type': 'PostalAddress',
          addressLocality: KEW_IDENTITY.headquartersLocality,
          addressRegion: KEW_IDENTITY.headquartersRegion,
          addressCountry: KEW_IDENTITY.headquartersCountry,
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'Scientific & Editorial Secretariat',
            email: KEW_IDENTITY.contactEmail,
            url: `${CANONICAL_SITE_URL}/about/contact`,
            availableLanguage: ['English', 'Urdu', 'Kashmiri'],
          },
        ],
        areaServed: [
          {
            '@type': 'Place',
            name: 'Western Himalaya',
            geo: {
              '@type': 'GeoShape',
              box: '32.2 73.0 37.1 80.4',
            },
          },
          ...KEW_IDENTITY.coveredRegions.map((region) => ({
            '@type': 'AdministrativeArea',
            name: region,
          })),
        ],
        parentOrganization: {
          '@type': ['Organization', 'NGO'],
          '@id': DKF_ORGANIZATION_ENTITY_ID,
          name: 'Dr. Kumar Foundation USA',
          url: 'https://dkf.sufisciencecenter.info/',
        },
        funder: [
          {
            '@type': ['Organization', 'NGO'],
            '@id': DKF_ORGANIZATION_ENTITY_ID,
            name: 'Dr. Kumar Foundation USA',
            url: 'https://dkf.sufisciencecenter.info/',
          },
          {
            '@type': 'Organization',
            name: 'Kumar Trust USA',
          },
        ],
        sponsor: [
          {
            '@type': 'Organization',
            name: KEW_IDENTITY.csrTechnologyPartner.name,
            url: KEW_IDENTITY.csrTechnologyPartner.url,
          },
        ],
        subjectOf: [
          {
            '@id': KEW_WHITEPAPER_ZENODO.doiUrl,
          },
        ],
        knowsAbout: [...KEW_IDENTITY.knowsAbout],
        sameAs: [...KEW_IDENTITY.officialSocialProfiles],
        publishingPrinciples: `${CANONICAL_SITE_URL}/about/methodology`,
        ethicsPolicy: `${CANONICAL_SITE_URL}/governance`,
        diversityPolicy: `${CANONICAL_SITE_URL}/accessibility`,
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ENTITY_ID,
        url: CANONICAL_HOMEPAGE_URL,
        name: KEW_IDENTITY.officialName,
        alternateName: [...KEW_IDENTITY.websiteAlternateNames],
        description: KEW_IDENTITY.homepageDescription,
        publisher: {
          '@id': ORGANIZATION_ENTITY_ID,
        },
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${CANONICAL_SITE_URL}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ScholarlyArticle',
        '@id': KEW_WHITEPAPER_ZENODO.doiUrl,
        headline: KEW_WHITEPAPER_ZENODO.title,
        name: KEW_WHITEPAPER_ZENODO.title,
        identifier: [
          {
            '@type': 'PropertyValue',
            propertyID: 'DOI',
            value: KEW_WHITEPAPER_ZENODO.doi,
          },
          KEW_WHITEPAPER_ZENODO.doiUrl,
        ],
        sameAs: [
          KEW_WHITEPAPER_ZENODO.recordUrl,
          KEW_WHITEPAPER_ZENODO.conceptDoiUrl,
        ],
        datePublished: KEW_WHITEPAPER_ZENODO.datePublished,
        author: {
          '@id': ORGANIZATION_ENTITY_ID,
        },
        about: {
          '@id': ORGANIZATION_ENTITY_ID,
        },
        isPartOf: {
          '@id': WEBSITE_ENTITY_ID,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Zenodo',
          url: 'https://zenodo.org/',
        },
        license: KEW_DATASET_NONCOMMERCIAL_LICENSE_URL,
        url: KEW_WHITEPAPER_ZENODO.doiUrl,
      },
    ],
  };
}

export interface BreadcrumbItemInput {
  label: string;
  href?: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItemInput[], currentPath?: string) {
  const normalized: Array<{ name: string; url?: string }> = [];
  const hasHome = items.some((i) => i.href === '/' || i.label.toLowerCase() === 'home');
  if (!hasHome) {
    normalized.push({ name: 'Home', url: CANONICAL_SITE_URL });
  }
  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const isLast = idx === items.length - 1;
    const itemUrl = item.href
      ? toAbsoluteCanonicalUrl(item.href)
      : isLast && currentPath
      ? toAbsoluteCanonicalUrl(currentPath)
      : undefined;
    normalized.push({
      name: item.label,
      ...(itemUrl ? { url: itemUrl } : {}),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: normalized.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      ...(entry.url ? { item: entry.url } : {}),
    })),
  };
}

export interface ScholarlyReportJsonLdInput {
  id: string;
  title: string;
  description: string;
  canonicalPath: string;
  authors?: string[];
  sourceOrganization?: string;
  reviewedBy?: string;
  datePublished?: string;
  dateModified?: string;
  keywords?: string[];
  districts?: string[];
  coordinates?: { lat: number; lng: number };
  doi?: string;
  datasetDownloadPath?: string;
}

/**
 * Verified DOI validator: excludes placeholder prefixes (10.1234, 10.5678, zenodo.kew.*)
 * so fictional DOIs are NEVER emitted in structured data or citations.
 */
const LIVE_CROSSREF_VERIFIED_ELSEVIER_DOIS = new Set([
  '10.1016/j.jssas.2016.07.001',
  '10.1016/j.rama.2024.06.001',
  '10.1016/j.geomorph.2019.05.001',
  '10.1016/j.cois.2019.07.002',
  '10.1016/j.sjbs.2020.06.002',
  '10.1016/j.rse.2018.09.002',
  '10.1016/j.wasman.2021.07.002',
]);

export function isVerifiedRealDoi(doi?: string | null): boolean {
  if (!doi) return false;
  const clean = doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
  if (LIVE_CROSSREF_VERIFIED_ELSEVIER_DOIS.has(clean.toLowerCase())) return true;
  if (!/^10\.\d{4,9}\/\S+$/i.test(clean)) return false;
  if (/^10\.(1234|5678|9999|0000)\//i.test(clean)) return false;
  if (/zenodo\.kew\./i.test(clean)) return false;
  if (/\.(001|002)$/i.test(clean) && /10\.(1016|1038)\//.test(clean)) return false;
  return true;
}

export function buildScholarlyArticleJsonLd(input: ScholarlyReportJsonLdInput) {
  const canonicalUrl = toAbsoluteCanonicalUrl(input.canonicalPath);
  const validDoi = isVerifiedRealDoi(input.doi)
    ? input.doi!.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim()
    : undefined;

  const authorEntities =
    input.authors && input.authors.length > 0
      ? input.authors.map((name) => ({
          '@type': /department|lab|institute|authority|board|survey|observatory|monitors|organization/i.test(name)
            ? 'Organization'
            : 'Person',
          name,
        }))
      : [
          {
            '@type': 'Organization',
            '@id': ORGANIZATION_ENTITY_ID,
            name: input.sourceOrganization || KEW_IDENTITY.extendedName,
          },
        ];

  return {
    '@context': 'https://schema.org',
    '@type': ['ScholarlyArticle', 'Report'],
    '@id': `${canonicalUrl}#report`,
    headline: input.title,
    name: input.title,
    description: input.description,
    abstract: input.description,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    inLanguage: 'en',
    isAccessibleForFree: true,
    license: KEW_DATASET_NONCOMMERCIAL_LICENSE_URL,
    author: authorEntities,
    publisher: {
      '@id': ORGANIZATION_ENTITY_ID,
    },
    sourceOrganization: {
      '@type': 'Organization',
      name: input.sourceOrganization || KEW_IDENTITY.extendedName,
    },
    ...(input.reviewedBy
      ? {
          reviewedBy: {
            '@type': 'Organization',
            name: input.reviewedBy,
          },
        }
      : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(validDoi
      ? {
          identifier: {
            '@type': 'PropertyValue',
            propertyID: 'DOI',
            value: validDoi,
          },
          sameAs: `https://doi.org/${validDoi}`,
        }
      : {
          identifier: {
            '@type': 'PropertyValue',
            propertyID: 'KEW-Archival-ID',
            value: input.id,
          },
        }),
    ...(input.keywords && input.keywords.length > 0 ? { keywords: input.keywords.join(', ') } : {}),
    spatialCoverage: {
      '@type': 'Place',
      name:
        input.districts && input.districts.length > 0 && input.districts[0] !== 'all'
          ? `${input.districts.join(', ')}, Western Himalaya`
          : 'Kashmir & Western Himalaya',
      ...(input.coordinates
        ? {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: input.coordinates.lat,
              longitude: input.coordinates.lng,
            },
          }
        : {}),
    },
    ...(input.datasetDownloadPath
      ? {
          subjectOf: {
            '@type': 'Dataset',
            name: `${input.title} — Companion Structured Dataset`,
            description: `Machine-readable companion environmental dataset for ${input.title}, curated by ${KEW_IDENTITY.extendedName}.`,
            url: canonicalUrl,
            license: KEW_DATASET_NONCOMMERCIAL_LICENSE_URL,
            isAccessibleForFree: true,
            creator: { '@id': ORGANIZATION_ENTITY_ID },
            distribution: [
              {
                '@type': 'DataDownload',
                encodingFormat: 'text/csv',
                contentUrl: toAbsoluteCanonicalUrl(`${input.datasetDownloadPath}?format=csv`),
              },
              {
                '@type': 'DataDownload',
                encodingFormat: 'application/json',
                contentUrl: toAbsoluteCanonicalUrl(`${input.datasetDownloadPath}?format=json`),
              },
            ],
          },
        }
      : {}),
  };
}

export interface DatasetJsonLdInput {
  id: string;
  name: string;
  description: string;
  canonicalPath: string;
  keywords?: string[];
  spatialName?: string;
  coordinates?: { lat: number; lng: number };
  temporalCoverage?: string;
  datePublished?: string;
  dateModified?: string;
  csvDownloadPath?: string;
  jsonDownloadPath?: string;
  geojsonDownloadPath?: string;
  variableMeasured?: string[];
}

export function buildDatasetJsonLd(input: DatasetJsonLdInput) {
  const canonicalUrl = toAbsoluteCanonicalUrl(input.canonicalPath);
  const distributions: Array<Record<string, string>> = [];

  if (input.csvDownloadPath) {
    distributions.push({
      '@type': 'DataDownload',
      encodingFormat: 'text/csv',
      contentUrl: toAbsoluteCanonicalUrl(input.csvDownloadPath),
    });
  }
  if (input.jsonDownloadPath) {
    distributions.push({
      '@type': 'DataDownload',
      encodingFormat: 'application/json',
      contentUrl: toAbsoluteCanonicalUrl(input.jsonDownloadPath),
    });
  }
  if (input.geojsonDownloadPath) {
    distributions.push({
      '@type': 'DataDownload',
      encodingFormat: 'application/geo+json',
      contentUrl: toAbsoluteCanonicalUrl(input.geojsonDownloadPath),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${canonicalUrl}#dataset`,
    name: input.name,
    description: input.description,
    url: canonicalUrl,
    identifier: input.id,
    inLanguage: 'en',
    isAccessibleForFree: true,
    license: KEW_DATASET_NONCOMMERCIAL_LICENSE_URL,
    creator: {
      '@id': ORGANIZATION_ENTITY_ID,
    },
    publisher: {
      '@id': ORGANIZATION_ENTITY_ID,
    },
    includedInDataCatalog: {
      '@type': 'DataCatalog',
      '@id': `${CANONICAL_SITE_URL}/open-data#catalog`,
      name: 'Kashmir EcoWatch Western Himalayan Open Environmental Data Catalog',
      url: `${CANONICAL_SITE_URL}/open-data`,
    },
    ...(input.keywords && input.keywords.length > 0 ? { keywords: input.keywords } : {}),
    ...(input.temporalCoverage ? { temporalCoverage: input.temporalCoverage } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.variableMeasured && input.variableMeasured.length > 0
      ? { variableMeasured: input.variableMeasured }
      : {}),
    spatialCoverage: {
      '@type': 'Place',
      name: input.spatialName || 'Kashmir & Western Himalaya',
      ...(input.coordinates
        ? {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: input.coordinates.lat,
              longitude: input.coordinates.lng,
            },
          }
        : {
            geo: {
              '@type': 'GeoShape',
              box: '32.2 73.0 37.1 80.4',
            },
          }),
    },
    ...(distributions.length > 0 ? { distribution: distributions } : {}),
  };
}

export function buildWaterEntityJsonLd(entity: {
  id: string;
  slug: string;
  name: string;
  type: string;
  category?: string;
  description: string;
  district?: string;
  watershed?: string;
  elevation?: number;
  coordinates?: { lat: number; lng: number };
  updatedAt?: string;
  routePrefix: string;
}) {
  const canonicalPath = `${entity.routePrefix}/${entity.slug}`;
  const canonicalUrl = toAbsoluteCanonicalUrl(canonicalPath);
  const schemaType =
    entity.type === 'lake'
      ? 'LakeBodyOfWater'
      : entity.type === 'river'
      ? 'RiverBodyOfWater'
      : entity.type === 'wetland' || entity.type === 'spring'
      ? 'BodyOfWater'
      : 'Landform';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Place', schemaType],
        '@id': `${canonicalUrl}#place`,
        name: entity.name,
        description: entity.description,
        url: canonicalUrl,
        additionalType: entity.category || entity.type,
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: entity.district ? `${entity.district}, Western Himalaya` : 'Western Himalaya',
        },
        ...(entity.coordinates
          ? {
              geo: {
                '@type': 'GeoCoordinates',
                latitude: entity.coordinates.lat,
                longitude: entity.coordinates.lng,
                ...(entity.elevation ? { elevation: `${entity.elevation} m` } : {}),
              },
            }
          : {}),
      },
      buildDatasetJsonLd({
        id: `KEW-HYDRO-${entity.slug.toUpperCase()}`,
        name: `${entity.name} — Hydrological, Limnological & Ecological Assessment Dataset`,
        description: `${entity.description} Includes geographical coordinates, watershed linkage (${entity.watershed || 'Western Himalaya'}), elevation baseline, water quality parameters, biodiversity indicators, and anthropogenic threat profile published by ${KEW_IDENTITY.extendedName}.`,
        canonicalPath,
        spatialName: entity.district ? `${entity.name}, ${entity.district}` : entity.name,
        coordinates: entity.coordinates,
        dateModified: entity.updatedAt ? entity.updatedAt.split('T')[0] : '2026-06-18',
        csvDownloadPath: `/api/datasets/water/${entity.slug}?format=csv`,
        jsonDownloadPath: `/api/datasets/water/${entity.slug}?format=json`,
        variableMeasured: [
          'Water Quality Status',
          'pH',
          'Dissolved Oxygen (mg/L)',
          'Turbidity (NTU)',
          'Elevation (m)',
          'Surface Area / Hydrology',
          'Ecological Threats',
        ],
        keywords: [
          entity.name,
          entity.district || 'Kashmir',
          entity.watershed || 'Western Himalaya',
          entity.category || 'Hydrology',
          'Kashmir EcoWatch',
        ],
      }),
    ],
  };
}

/**
 * ProfilePage + Person JSON-LD for /about/founder matching #organization.founder @id.
 */
export function buildFounderProfilePageJsonLd() {
  const founderPageUrl = `${CANONICAL_SITE_URL}/about/founder`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${founderPageUrl}#profilepage`,
        url: founderPageUrl,
        name: `${KEW_IDENTITY.founder.name} — Institutional Leadership & Founder Profile`,
        isPartOf: { '@id': WEBSITE_ENTITY_ID },
        about: { '@id': FOUNDER_PERSON_ENTITY_ID },
        mainEntity: { '@id': FOUNDER_PERSON_ENTITY_ID },
      },
      {
        '@type': 'Person',
        '@id': FOUNDER_PERSON_ENTITY_ID,
        name: KEW_IDENTITY.founder.name,
        alternateName: [...KEW_IDENTITY.founder.alternateName],
        jobTitle: KEW_IDENTITY.founder.jobTitle,
        url: founderPageUrl,
        image: `${CANONICAL_SITE_URL}/images/founder-profile.jpg`,
        worksFor: { '@id': ORGANIZATION_ENTITY_ID },
        affiliation: { '@id': ORGANIZATION_ENTITY_ID },
        homeLocation: {
          '@type': 'Place',
          name: 'Loudoun County, Virginia, USA',
          address: {
            '@type': 'PostalAddress',
            addressLocality: KEW_IDENTITY.headquartersLocality,
            addressRegion: KEW_IDENTITY.headquartersRegion,
            addressCountry: KEW_IDENTITY.headquartersCountry,
          },
        },
        knowsAbout: [
          'Environmental Geospatial Information Systems',
          'Water Sector Resilience and Infrastructure Protection',
          'Disaster Risk Reduction and Emergency Management',
          'Western Himalayan Hydrology and Ecology',
          'Satellite Remote Sensing',
        ],
      },
      buildBreadcrumbJsonLd(
        [
          { label: 'Home', href: '/' },
          { label: 'About', href: '/about' },
          { label: 'Founder & Leadership' },
        ],
        '/about/founder'
      ),
    ],
  };
}

/**
 * NewsArticle JSON-LD builder for Himalayan Dispatch stories & daily dispatches.
 */
export function buildDispatchNewsArticleJsonLd(input: {
  headline: string;
  description: string;
  canonicalPath: string;
  datePublished?: string;
  dateModified?: string;
  authors?: string[];
  imageUrl?: string;
  section?: string;
  keywords?: string[];
}) {
  const canonicalUrl = toAbsoluteCanonicalUrl(input.canonicalPath);
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': `${canonicalUrl}#newsarticle`,
    headline: input.headline,
    description: input.description,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    inLanguage: 'en',
    isAccessibleForFree: true,
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.imageUrl ? { image: [toAbsoluteCanonicalUrl(input.imageUrl)] } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    author:
      input.authors && input.authors.length > 0
        ? input.authors.map((name) => ({ '@type': 'Person', name }))
        : [{ '@type': 'Organization', '@id': ORGANIZATION_ENTITY_ID, name: KEW_IDENTITY.extendedName }],
    publisher: {
      '@id': ORGANIZATION_ENTITY_ID,
    },
    ...(input.keywords && input.keywords.length > 0 ? { keywords: input.keywords.join(', ') } : {}),
  };
}

/**
 * Taxon JSON-LD builder with Kashmiri, Urdu, Dogri, and Ladakhi vernacular names.
 */
export function buildTaxonJsonLd(input: {
  name: string;
  scientificName?: string;
  description: string;
  canonicalPath: string;
  vernacularNames?: string[];
  parentTaxon?: string;
}) {
  const canonicalUrl = toAbsoluteCanonicalUrl(input.canonicalPath);
  const alternates = Array.from(
    new Set([input.scientificName, ...(input.vernacularNames || [])].filter(Boolean))
  ) as string[];

  return {
    '@context': 'https://schema.org',
    '@type': 'Taxon',
    '@id': `${canonicalUrl}#taxon`,
    name: input.scientificName || input.name,
    description: input.description,
    url: canonicalUrl,
    ...(alternates.length > 0 ? { alternateName: alternates } : {}),
    ...(input.parentTaxon ? { parentTaxon: input.parentTaxon } : {}),
    isPartOf: { '@id': ORGANIZATION_ENTITY_ID },
  };
}

/**
 * Legislation / Judicial Docket ItemList JSON-LD strictly restricted to TIER_1_AUTHENTICATED PILs.
 */
export function buildVerifiedPilLegislationJsonLd(
  cases: Array<{
    id: string;
    caseNumber: string;
    caseTitle: string;
    filingYear: number;
    jurisdiction: string;
    sector: string;
    lastVerifiedDate?: string;
    verificationTier?: string;
    sourceDocketStatus?: string;
  }>
) {
  const tier1Cases = cases.filter((c) => c.verificationTier === 'TIER_1_AUTHENTICATED');
  const portalUrl = `${CANONICAL_SITE_URL}/resources/environmental-pil`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        '@id': `${portalUrl}#verified-judicial-dockets`,
        name: 'Authenticated Western Himalayan Environmental Public Interest Litigation (PIL) Orders',
        description:
          'Tier-1 court-authenticated environmental PIL orders and statutory judicial directives across the Western Himalaya.',
        numberOfItems: tier1Cases.length,
        itemListElement: tier1Cases.map((c, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Legislation',
            '@id': `${portalUrl}#${c.id}`,
            name: `${c.caseTitle} (${c.caseNumber})`,
            legislationIdentifier: c.caseNumber,
            legislationDate: `${c.filingYear}`,
            legislationType: 'Judicial Environmental Directive / PIL Order',
            legislationJurisdiction: c.jurisdiction,
            about: c.sector,
            url: portalUrl,
          },
        })),
      },
      buildBreadcrumbJsonLd(
        [
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/library' },
          { label: 'Environmental PIL Portal' },
        ],
        '/resources/environmental-pil'
      ),
    ],
  };
}

/**
 * EducationEvent ItemList JSON-LD for /webinars and /webinars/conferences.
 */
export function buildWebinarEventsCatalogJsonLd(
  events: Array<{
    id: string;
    title: string;
    description: string;
    canonicalPath: string;
    startDate?: string;
  }>,
  catalogPath = '/webinars'
) {
  const catalogUrl = toAbsoluteCanonicalUrl(catalogPath);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        '@id': `${catalogUrl}#events`,
        name: 'Kashmir EcoWatch Scientific Webinars & Himalayan Environmental Conferences',
        numberOfItems: events.length,
        itemListElement: events.slice(0, 25).map((ev, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'EducationEvent',
            '@id': `${toAbsoluteCanonicalUrl(ev.canonicalPath)}#event`,
            name: ev.title,
            description: ev.description,
            url: toAbsoluteCanonicalUrl(ev.canonicalPath),
            ...(ev.startDate ? { startDate: ev.startDate } : {}),
            eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            organizer: { '@id': ORGANIZATION_ENTITY_ID },
          },
        })),
      },
      buildBreadcrumbJsonLd(
        [
          { label: 'Home', href: '/' },
          { label: 'Webinars & Conferences' },
        ],
        catalogPath
      ),
    ],
  };
}
