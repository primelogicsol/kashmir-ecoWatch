import React from 'react';
import type { Metadata } from 'next';
import { Cormorant_Garamond, Newsreader } from 'next/font/google';
import { JsonLd } from '@/components/seo/JsonLd';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { buildFounderProfilePageJsonLd } from '@/lib/seo/structured-data';

export const metadata: Metadata = getStaticRouteMetadata('/about/founder');

const msgDisplaySerif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-msg-display',
  display: 'swap',
});

const msgBodySerif = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-msg-serif',
  display: 'swap',
});

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${msgDisplaySerif.variable} ${msgBodySerif.variable}`}>
      <JsonLd id="kew-founder-profile-jsonld" data={buildFounderProfilePageJsonLd()} />
      {children}
    </div>
  );
}
