import React from 'react';
import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import {
  getAllDistrictIntelligence,
  getDistrictSummaryStats,
} from '@/data/district-intelligence-aggregator';
import { DistrictsHubClientView } from '@/components/districts/DistrictsHubClientView';

export const metadata: Metadata = getStaticRouteMetadata('/districts');

export default function DistrictsPage() {
  const stats = getDistrictSummaryStats();
  const allDistrictRecords = getAllDistrictIntelligence('all');
  return <DistrictsHubClientView stats={stats} allDistrictRecords={allDistrictRecords} />;
}
