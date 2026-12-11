import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';

export const metadata: Metadata = getStaticRouteMetadata("/earth-human-impact/aquatic-cryosphere/lake-encroachment/dal-lake-forensic-observatory");

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
