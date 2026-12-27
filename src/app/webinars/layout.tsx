import React from 'react';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { buildWebinarEventsCatalogJsonLd } from '@/lib/seo/structured-data';
import { CONFERENCES_DETAILED } from '@/data/conference-system';
import { SCIENTIFIC_WEBINARS } from '@/data/webinars';

export const metadata: Metadata = getStaticRouteMetadata('/webinars');

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  const catalogItems = [
    ...CONFERENCES_DETAILED.map((c) => ({
      id: c.id,
      title: c.title,
      description:
        (c as any).subtitle ||
        (c as any).description ||
        c.theme ||
        'Western Himalayan scientific conference on Kashmir EcoWatch.',
      canonicalPath: `/webinars/conferences/${c.id}`,
    })),
    ...SCIENTIFIC_WEBINARS.map((w) => ({
      id: w.id,
      title: w.title,
      description:
        (w as any).abstract ||
        (w as any).subtitle ||
        `${w.title} (${w.discipline}) hosted on Kashmir EcoWatch.`,
      canonicalPath: `/webinars/${w.id}`,
    })),
  ];

  return (
    <>
      <JsonLd
        id="kew-webinars-events-jsonld"
        data={buildWebinarEventsCatalogJsonLd(catalogItems, '/webinars')}
      />
      {children}
    </>
  );
}
