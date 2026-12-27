import React from 'react';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { buildFounderProfilePageJsonLd } from '@/lib/seo/structured-data';

export const metadata: Metadata = getStaticRouteMetadata('/about/founder');

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd id="kew-founder-profile-jsonld" data={buildFounderProfilePageJsonLd()} />
      {children}
    </>
  );
}
