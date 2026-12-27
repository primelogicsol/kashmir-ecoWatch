import React from 'react';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { buildVerifiedPilLegislationJsonLd } from '@/lib/seo/structured-data';
import { ENVIRONMENTAL_CASES_DATA } from '@/data/environmental-pil';

export const metadata: Metadata = getStaticRouteMetadata('/resources/environmental-pil');

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        id="kew-pil-tier1-legislation-jsonld"
        data={buildVerifiedPilLegislationJsonLd(ENVIRONMENTAL_CASES_DATA)}
      />
      {children}
    </>
  );
}
