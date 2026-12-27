import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';

export const metadata: Metadata = getStaticRouteMetadata('/about/secretariat');

export default function SecretariatRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
