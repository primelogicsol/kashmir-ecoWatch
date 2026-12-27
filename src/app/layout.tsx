import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Nastaliq_Urdu } from 'next/font/google';
import './globals.css';
import { Providers } from '@/app/providers';
import { SafeHeader } from '@/components/common/SafeHeader';
import { SafeFooter } from '@/components/common/SafeFooter';
import { MobileQuickTelemetryBar } from '@/components/navigation/MobileQuickTelemetryBar';
import { JsonLd } from '@/components/seo/JsonLd';
import { DiscoveryReferralBeacon } from '@/components/seo/DiscoveryReferralBeacon';
import { CANONICAL_HOMEPAGE_URL, CANONICAL_SITE_URL, KEW_IDENTITY } from '@/lib/seo/entity-identity';
import {
  KEW_DEFAULT_OG_CARD_PATH,
  OG_SOCIAL_CARD_HEIGHT,
  OG_SOCIAL_CARD_MIME,
  OG_SOCIAL_CARD_WIDTH,
} from '@/lib/seo/og-image-manifest';
import { buildRootEntityGraph } from '@/lib/seo/structured-data';

const inter = Inter({ subsets: ['latin'] });
const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-urdu',
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#020617',
};

const verificationOther: Record<string, string> = {};
if (process.env.BING_SITE_VERIFICATION) {
  verificationOther['msvalidate.01'] = process.env.BING_SITE_VERIFICATION;
}
if (process.env.BAIDU_SITE_VERIFICATION) {
  verificationOther['baidu-site-verification'] = process.env.BAIDU_SITE_VERIFICATION;
}

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_SITE_URL),
  applicationName: KEW_IDENTITY.applicationName,
  title: {
    default: KEW_IDENTITY.homepageTitle,
    template: `%s | ${KEW_IDENTITY.officialName}`,
  },
  description: KEW_IDENTITY.homepageDescription,
  keywords: [
    'Kashmir EcoWatch',
    'Kashmir Eco Watch',
    'Kashmir Ecowatch',
    'KEW',
    'KEW Western Himalayan',
    'Kashmir EcoWatch Western Himalayan',
    'Kashmir Eco Watch Western Himalayan',
    'Kashmir Ecowatch Western Himalayan',
    'Kashmir environment',
    'Western Himalayan ecology',
    'Dal Lake pollution',
    'Sheshnag Lake ecology',
    'Wular Lake',
    'Hokersar Wetland',
    'Kolahoi Glacier',
    'Hangul conservation',
    'Kashmir biodiversity',
    'Kashmir GIS',
  ],
  authors: [{ name: KEW_IDENTITY.extendedName, url: CANONICAL_HOMEPAGE_URL }],
  creator: KEW_IDENTITY.extendedName,
  publisher: KEW_IDENTITY.extendedName,
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: `${CANONICAL_SITE_URL}/favicon-kew-solid.png`, sizes: '192x192', type: 'image/png' },
      { url: `${CANONICAL_SITE_URL}/favicon-kew-solid-512.png`, sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: `${CANONICAL_SITE_URL}/favicon-kew-solid.png`, sizes: '180x180', type: 'image/png' },
    ],
  },
  alternates: {
    canonical: CANONICAL_HOMEPAGE_URL,
  },
  openGraph: {
    title: KEW_IDENTITY.homepageTitle,
    description: KEW_IDENTITY.homepageDescription,
    url: CANONICAL_HOMEPAGE_URL,
    siteName: KEW_IDENTITY.officialName,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${CANONICAL_SITE_URL}${KEW_DEFAULT_OG_CARD_PATH}`,
        secureUrl: `${CANONICAL_SITE_URL}${KEW_DEFAULT_OG_CARD_PATH}`,
        width: OG_SOCIAL_CARD_WIDTH,
        height: OG_SOCIAL_CARD_HEIGHT,
        type: OG_SOCIAL_CARD_MIME,
        alt: `${KEW_IDENTITY.extendedName} Social Preview`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: KEW_IDENTITY.twitterHandle,
    creator: KEW_IDENTITY.twitterHandle,
    title: KEW_IDENTITY.homepageTitle,
    description: KEW_IDENTITY.homepageDescription,
    images: [
      {
        url: `${CANONICAL_SITE_URL}${KEW_DEFAULT_OG_CARD_PATH}`,
        width: OG_SOCIAL_CARD_WIDTH,
        height: OG_SOCIAL_CARD_HEIGHT,
        alt: `${KEW_IDENTITY.extendedName} Social Preview`,
      },
    ],
  },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.YANDEX_VERIFICATION
      ? { yandex: process.env.YANDEX_VERIFICATION }
      : {}),
    ...(process.env.YAHOO_VERIFICATION
      ? { yahoo: process.env.YAHOO_VERIFICATION }
      : {}),
    ...(Object.keys(verificationOther).length > 0 ? { other: verificationOther } : {}),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${notoNastaliqUrdu.variable}`} suppressHydrationWarning>
      <head>
        <link
          rel="search"
          type="application/opensearchdescription+xml"
          title="Kashmir EcoWatch"
          href="/opensearch.xml"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem('kew_user_settings');var s=raw?JSON.parse(raw):{};var m=s.themeMode||'dark';var d=document.documentElement;var useLight=m==='light'||(m==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches);if(useLight){d.classList.remove('dark');d.classList.add('light');}else{d.classList.remove('light');d.classList.add('dark');}if(s.highContrast){d.classList.add('high-contrast');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <a
          href="#kew-main-surface"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-700 focus:text-white focus:text-xs focus:font-bold focus:shadow-xl"
        >
          Skip to main content
        </a>
        <JsonLd id="kew-entity-graph" data={buildRootEntityGraph()} />
        <Providers>
          <DiscoveryReferralBeacon />
          <SafeHeader />
          <div id="kew-main-surface" className="pb-16 md:pb-0 min-h-screen flex flex-col">
            {children}
          </div>
          <MobileQuickTelemetryBar />
          <SafeFooter />
        </Providers>
      </body>
    </html>
  );
}
