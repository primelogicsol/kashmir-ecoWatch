import React from 'react';
import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { updatedWaterSystemsMetrics } from '@/data/water-systems';
import { WaterSystemsDashboardsClient } from '@/components/water/WaterSystemsDashboardsClient';

export const metadata: Metadata = getStaticRouteMetadata('/water-systems/dashboards');

export default function WaterSystemsDashboardsPage() {
  return <WaterSystemsDashboardsClient updatedWaterSystemsMetrics={updatedWaterSystemsMetrics} />;
}
