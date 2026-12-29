import React from 'react';
import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import {
  wetlandsData,
  riversData,
  springsData,
  watershedsData,
  glaciersData,
  waterQualitySites,
  fisheriesData,
  floodRiskZones,
  restorationSites,
  updatedWaterSystemsMetrics,
} from '@/data/water-systems';
import {
  getAllLakeHealthScores,
  getAllSpringVulnerability,
  getAllWetlandConditions,
  getAllRiverCorridorStress,
  getDistrictWaterIntelligence,
} from '@/data/hydrological-intelligence';
import { WaterSystemsOverviewClient } from '@/components/water/WaterSystemsOverviewClient';

export const metadata: Metadata = getStaticRouteMetadata('/water-systems');

const KASHMIR_10_DISTRICTS = [
  'Anantnag',
  'Bandipora',
  'Baramulla',
  'Budgam',
  'Ganderbal',
  'Kulgam',
  'Kupwara',
  'Pulwama',
  'Shopian',
  'Srinagar',
] as const;

export default function WaterSystemsPage() {
  const counts = {
    wetlands: wetlandsData.length,
    rivers: riversData.length,
    springs: springsData.length,
    watersheds: watershedsData.length,
    glaciers: glaciersData.length,
    waterQuality: waterQualitySites.length,
    fisheries: fisheriesData.length,
    floodRisk: floodRiskZones.length,
    restoration: restorationSites.length,
  };

  const topLakeScorecards = getAllLakeHealthScores().slice(0, 6);
  const districtIntelligences = KASHMIR_10_DISTRICTS.map((district) => ({
    district,
    intelligence: getDistrictWaterIntelligence(district),
  }));
  const topSpringVulnerabilities = getAllSpringVulnerability().slice(0, 5);
  const topWetlandConditions = getAllWetlandConditions().slice(0, 5);
  const topRiverStresses = getAllRiverCorridorStress().slice(0, 6);

  return (
    <WaterSystemsOverviewClient
      metrics={updatedWaterSystemsMetrics}
      counts={counts}
      topLakeScorecards={topLakeScorecards}
      districtIntelligences={districtIntelligences}
      topSpringVulnerabilities={topSpringVulnerabilities}
      topWetlandConditions={topWetlandConditions}
      topRiverStresses={topRiverStresses}
    />
  );
}
