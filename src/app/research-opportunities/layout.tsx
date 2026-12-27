import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';

export const metadata: Metadata = getStaticRouteMetadata('/research-opportunities');

export default function ResearchOpportunitiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
