import React from 'react';
import type { Metadata } from 'next';
import { getStaticRouteMetadata } from '@/lib/seo/route-metadata';
import { GEOGRAPHY, LADAKH_DISTRICTS_REGISTRY } from '@/data/geography';
import { VERIFIED_SPECIES_COUNTS } from '@/data/species';
import { districtsData as activeDistrictProfiles } from '@/data/districts-intelligence';
import { groundStationsRegistry, airQualityRegistry } from '@/data/air-quality-registry';
import { GeographicScopeClientView } from '@/components/geography/GeographicScopeClientView';

export const metadata: Metadata = getStaticRouteMetadata('/geographic-scope');

export default function GeographicScopePage() {
  const tier1Districts = GEOGRAPHY.units['Kashmir Core'].length;
  const tier2JammuDistricts = GEOGRAPHY.units.Jammu.length;
  const tier2LadakhBaseline = GEOGRAPHY.units.Ladakh.length;
  const tier2LadakhNotified = LADAKH_DISTRICTS_REGISTRY.length;
  const tier2TotalNotified = tier2JammuDistricts + tier2LadakhNotified;
  const tier2TotalBaseline = tier2JammuDistricts + tier2LadakhBaseline;
  const tier3AjkDistricts = GEOGRAPHY.units.AJK.length;
  const tier3GbDistricts = GEOGRAPHY.units['Gilgit-Baltistan'].length;
  const tier3TotalDistricts = tier3AjkDistricts + tier3GbDistricts;

  const totalNotifiedDistricts = tier1Districts + tier2TotalNotified + tier3TotalDistricts;
  const totalBaselineUnits = tier1Districts + tier2TotalBaseline + tier3TotalDistricts;

  const tier1ActiveProfiles = activeDistrictProfiles.filter((d) => d.region === 'kashmir-valley').length;
  const tier2ActiveProfiles = activeDistrictProfiles.filter(
    (d) => d.region === 'jammu' || d.region === 'ladakh'
  ).length;
  const totalActiveProfiles = activeDistrictProfiles.length;

  const groundByScope = {
    'Kashmir Core': groundStationsRegistry.filter((s) => s.scope === 'Kashmir Core').length,
    'Trans-Divisional': groundStationsRegistry.filter((s) => s.scope === 'Trans-Divisional').length,
    'Transboundary / Extended': groundStationsRegistry.filter(
      (s) => s.scope === 'Transboundary / Extended'
    ).length,
  };

  const camsByScope = {
    'Kashmir Core': airQualityRegistry.filter((s) => s.scope === 'Kashmir Core').length,
    'Trans-Divisional': airQualityRegistry.filter((s) => s.scope === 'Trans-Divisional').length,
    'Transboundary / Extended': airQualityRegistry.filter(
      (s) => s.scope === 'Transboundary / Extended'
    ).length,
  };

  const verifiedTelemetry = {
    tier1Districts,
    tier2JammuDistricts,
    tier2LadakhBaseline,
    tier2LadakhNotified,
    tier2TotalNotified,
    tier2TotalBaseline,
    tier3TotalDistricts,
    totalNotifiedDistricts,
    totalBaselineUnits,
    tier1ActiveProfiles,
    tier2ActiveProfiles,
    totalActiveProfiles,
    totalGroundAqi: groundStationsRegistry.length,
    totalCamsCells: airQualityRegistry.length,
    groundByScope,
    camsByScope,
  };

  return (
    <GeographicScopeClientView
      verifiedTelemetry={verifiedTelemetry}
      VERIFIED_SPECIES_COUNTS={VERIFIED_SPECIES_COUNTS}
    />
  );
}
