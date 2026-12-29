// ─────────────────────────────────────────────────────────────────────────────
// KASHMIR ECOWATCH (KEW) — AUTHORITATIVE MASTER LAKE REGISTRY & TROPHIC ATLAS
// Single Source of Truth reconciling:
//   1. DEERS (2012) Directory of Lakes & Waterbodies of J&K State (415/415 Kashmir + 45 1967→2009 Present Status)
//   2. University of Kashmir Zenodo GIS Inventory (Rashid & Kashani 2025, DOI: 10.5281/zenodo.15051825, 155/155 polygons)
//   3. CAG of India Report No. 4 of 2025 (330 historical Kashmir baseline + 13 named Kashmir audit/dried-up lakes + queue)
//   4. Ministry of Jal Shakti First Census of Water Bodies (37 J&K lakes separated from 9,728 non-lake waterbodies)
//   5. Published Peer-Reviewed Limnological Literature & Individual Carlson (1977) TSI Calculations
//   6. Existing KEW Lake Directory (62 slugs preserved 100% without regression)
// AUTO-GENERATED DETERMINISTICALLY — DO NOT HARDCODE COUNTERS IN CONSUMER PAGES.
// ─────────────────────────────────────────────────────────────────────────────

export type MasterRegionalScope =
  | 'Kashmir Division'
  | 'Jammu Division'
  | 'Ladakh'
  | 'Azad Jammu and Kashmir'
  | 'Gilgit-Baltistan';

export type MasterTrophicStatus =
  | 'Oligotrophic'
  | 'Mesotrophic'
  | 'Eutrophic'
  | 'Hypereutrophic'
  | 'Insufficient Evidence';

export type MasterDataClassification =
  | 'Inventory Only'
  | 'Satellite-Screened'
  | 'Historical Limnological Observations'
  | 'Scientifically Assessed';

export interface CarlsonTsiRecord {
  secchiDepthM: number | null;
  chlorophyllAUgL: number | null;
  totalPhosphorusUgL: number | null;
  totalNitrogenUgL: number | null;
  dissolvedOxygenMgL: number | null;
  pH: number | null;
  conductivityUsCm: number | null;
  tsiSecchi: number | null;
  tsiChlorophyllA: number | null;
  tsiTotalPhosphorus: number | null;
  observationPeriod: string | null;
  methodologicalNote: string;
}

export interface GlacialLakeHazardSummary {
  susceptibilityClass: string;
  perimeterM: number;
  area1992Ha: number;
  area2024Ha: number;
  growthPercent1992To2024: number;
  sourceDoi: string;
  assessmentDate: string;
}

export interface MasterLakeRecord {
  kewLakeId: string;
  slug: string;
  officialName: string;
  localOrAlternativeNames: string[];
  isNamed: boolean;
  regionalScope: MasterRegionalScope;
  district: string;
  parentDistrict1967: string;
  districtAssignmentBasis: string;
  watershed: string;
  coordinates: { lat: number; lng: number };
  coordinatePrecision: string;
  polygonRingWgs84: Array<[number, number]> | null;
  elevationM: number;
  waterBodyType: string;
  ecologicalSetting: 'Urban' | 'Rural / Floodplain' | 'Montane / Forest' | 'Subalpine' | 'Alpine';
  hydrologicalOrigin: string;
  persistence: string;
  historicalAreaHa: number | null;
  historicalEpoch: string | null;
  area2009DeersHa: number | null;
  openWater2009Ha: number | null;
  marshy2009Ha: number | null;
  latestVerifiedAreaHa: number | null;
  latestAreaEpoch: string;
  areaDefinition: string;
  areaChangePercent: number | null;
  areaChangeClass: string;
  maxDepthM: number | null;
  meanDepthM: number | null;
  trophicStatus: MasterTrophicStatus;
  historicalTrophicStatus: string | null;
  trophicConfidence: string;
  dataClassification: MasterDataClassification;
  carlsonTsi: CarlsonTsiRecord;
  glofSusceptibility: GlacialLakeHazardSummary | null;
  opticalBloomScreeningEligible: boolean;
  environmentalPressures: string[];
  controllingAuthority: string;
  conservationPriority: string;
  reconciliationStatus: string;
  sourceRecordIds: string[];
  sourceInventoryTags: string[];
  citations: string[];
  legacyKewSlug: string | null;
}

export const MASTER_LAKE_SUMMARY_STATS = {
  "generatedAt": "2026-11-25T22:15:00Z",
  "kashmirDivisionTotalUniqueIdentities": 521,
  "extendedWesternHimalayanReferenceLakes": 32,
  "combinedPlatformMasterRecords": 553,
  "kashmirActiveOrObservedLakes": 490,
  "kashmirHistoricallyDisappearedOrConverted": 31,
  "kashmirNamedLakes": 418,
  "kashmirUnnamedLakes": 103,
  "kashmirUrbanLakes": 29,
  "kashmirRuralFloodplainLakes": 169,
  "kashmirMontaneSubalpineLakes": 13,
  "kashmirAlpineLakes": 310,
  "kashmirGlacialOriginLakes": 314,
  "kashmirWetlandAssociatedLakes": 50,
  "kashmirWithVerifiedTrophicStatus": 22,
  "kashmirWithRecent2020PlusLimnology": 13,
  "kashmirWithHistoricalLimnologyOnly": 9,
  "kashmirRequiringTrophicAssessment": 499,
  "kashmirExactGeoreferencedCount": 147,
  "kashmirOpticalBloomEligibleCount": 29,
  "kashmirTrophicBreakdown": {
    "Oligotrophic": 10,
    "Mesotrophic": 1,
    "Eutrophic": 6,
    "Hypereutrophic": 5,
    "Insufficient Evidence": 499
  },
  "externalSourceCompleteness": [
    {
      "sourceId": "SRC-DEERS-2012",
      "title": "Directory of Lakes and Waterbodies of J&K State (Dr. Hanifa Nasim & Dr. Tasneem Keng, DEERS May 2012, LISS-III 2009–2010)",
      "expectedKashmirRecords": 415,
      "retrievedKashmirRecords": 415,
      "parsedKashmirRecords": 415,
      "awaitingExtraction": 0,
      "presentStatus1967To2009Rows": 45,
      "outOfBoundaryRecords": 815,
      "outOfBoundaryNote": "Jammu Division: 150 records; Ladakh: 665 records (Combined historical statewide directory = 1,230).",
      "status": "100% Extracted & Verified (SHA-256 Verified PDF)"
    },
    {
      "sourceId": "SRC-UOK-ZENODO-2025",
      "title": "Glacial Lake Outburst Flood Susceptibility and Potential Downstream Implications Across the Kashmir Himalaya (Rashid & Kashani, March 19, 2025, DOI: 10.5281/zenodo.15051825)",
      "expectedKashmirRecords": 155,
      "retrievedKashmirRecords": 155,
      "parsedKashmirRecords": 155,
      "awaitingExtraction": 0,
      "presentStatus1967To2009Rows": 0,
      "outOfBoundaryRecords": 0,
      "outOfBoundaryNote": "All 155 UTM Zone 43N polygons lie within 14 Upper Jhelum / Kashmir Himalayan watersheds.",
      "status": "100% Extracted & Inverse-Projected to WGS84 (CC BY 4.0)"
    },
    {
      "sourceId": "SRC-CAG-2025-R4",
      "title": "CAG of India Report No. 4 of 2025: Conservation and Management of Lakes in Jammu and Kashmir (ended March 2022)",
      "expectedKashmirRecords": 330,
      "retrievedKashmirRecords": 13,
      "parsedKashmirRecords": 13,
      "awaitingExtraction": 317,
      "presentStatus1967To2009Rows": 0,
      "outOfBoundaryRecords": 367,
      "outOfBoundaryNote": "Jammu Division historical comparison = 367 records (Combined = 697). Official 4-page CAG Press Release retrieved via CloudFront CDN; main saiindia.gov.in timed out (WinError 10060) and cag.gov.in returned HTTP 500, so Appendices 2.1–2.10 (317 remaining individual Kashmir rows: 56 disappeared, 144 decreased, 104 increased, 26 unchanged) remain queued.",
      "status": "Aggregate Audit Verified + 13 Named Kashmir Lakes Linked; 317 Appendix Rows Queued"
    },
    {
      "sourceId": "SRC-JALSHAKTI-WB1",
      "title": "Ministry of Jal Shakti First Census of Water Bodies (2017–18 Reference, All-India & J&K State Report pp. 181–186)",
      "expectedKashmirRecords": 37,
      "retrievedKashmirRecords": 37,
      "parsedKashmirRecords": 37,
      "awaitingExtraction": 0,
      "presentStatus1967To2009Rows": 0,
      "outOfBoundaryRecords": 9728,
      "outOfBoundaryNote": "Of 9,765 enumerated J&K water bodies, only 37 (0.38%) are classified as Lakes; 9,728 are Ponds (5,256), Reservoirs (441), Tanks (179), Check Dams (29), and Others (3,823). Unit-level OGD API CSV requires authenticated key.",
      "status": "State Annexure Extracted & Strictly Separated from Non-Lake Ponds/Tanks"
    }
  ],
  "reconciliationCounts": {
    "deersMatchedToExistingKew": 35,
    "deersAddedAsDistinctIdentities": 380,
    "presentStatusMatchedToActiveOrMarshy": 17,
    "presentStatusAddedAsDisappeared": 28,
    "zenodoMatchedToNamedAlpineLakes": 77,
    "zenodoAddedAsGeoreferencedGlacialLakes": 78,
    "overlapAdvisory": "78 georeferenced Zenodo glacial lakes (1992–2024) without unambiguous name matches potentially correspond spatially to a subset of ungeoreferenced high-altitude DEERS 2012 tabular tarns (>=3,400 m), and per Section 16 ('Do not force a match where spatial evidence is insufficient') are retained as distinct auditable records until DEERS sheet coordinates are released."
  }
} as const;

export const KASHMIR_10_DISTRICT_LAKE_SUMMARY = [
  {
    "district": "Anantnag",
    "totalVerifiedLakeIdentities": 104,
    "currentlyObservedLakes": 95,
    "historicallyDisappearedOrConverted": 9,
    "namedLakes": 88,
    "unnamedLakes": 16,
    "exactCoordinateGeoreferenced": 34,
    "glacialPolygonMapped": 31,
    "trophicDistribution": {
      "Oligotrophic": 2,
      "Mesotrophic": 0,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 102
    },
    "settingDistribution": {
      "Alpine": 90,
      "Rural / Floodplain": 12,
      "Subalpine": 2
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Bandipora",
    "totalVerifiedLakeIdentities": 29,
    "currentlyObservedLakes": 29,
    "historicallyDisappearedOrConverted": 0,
    "namedLakes": 24,
    "unnamedLakes": 5,
    "exactCoordinateGeoreferenced": 17,
    "glacialPolygonMapped": 14,
    "trophicDistribution": {
      "Oligotrophic": 0,
      "Mesotrophic": 0,
      "Eutrophic": 1,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 28
    },
    "settingDistribution": {
      "Rural / Floodplain": 12,
      "Subalpine": 1,
      "Alpine": 16
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Baramulla",
    "totalVerifiedLakeIdentities": 105,
    "currentlyObservedLakes": 99,
    "historicallyDisappearedOrConverted": 6,
    "namedLakes": 78,
    "unnamedLakes": 27,
    "exactCoordinateGeoreferenced": 5,
    "glacialPolygonMapped": 5,
    "trophicDistribution": {
      "Oligotrophic": 1,
      "Mesotrophic": 0,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 104
    },
    "settingDistribution": {
      "Alpine": 68,
      "Rural / Floodplain": 35,
      "Montane / Forest": 1,
      "Subalpine": 1
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Budgam",
    "totalVerifiedLakeIdentities": 45,
    "currentlyObservedLakes": 42,
    "historicallyDisappearedOrConverted": 3,
    "namedLakes": 36,
    "unnamedLakes": 9,
    "exactCoordinateGeoreferenced": 15,
    "glacialPolygonMapped": 14,
    "trophicDistribution": {
      "Oligotrophic": 0,
      "Mesotrophic": 1,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 44
    },
    "settingDistribution": {
      "Montane / Forest": 3,
      "Rural / Floodplain": 11,
      "Alpine": 31
    },
    "dataGapNote": "Complete DEERS 2012 district tabular extraction verified; field limnological sampling required."
  },
  {
    "district": "Ganderbal",
    "totalVerifiedLakeIdentities": 49,
    "currentlyObservedLakes": 48,
    "historicallyDisappearedOrConverted": 1,
    "namedLakes": 38,
    "unnamedLakes": 11,
    "exactCoordinateGeoreferenced": 36,
    "glacialPolygonMapped": 28,
    "trophicDistribution": {
      "Oligotrophic": 5,
      "Mesotrophic": 0,
      "Eutrophic": 3,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 41
    },
    "settingDistribution": {
      "Rural / Floodplain": 14,
      "Alpine": 35
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Kulgam",
    "totalVerifiedLakeIdentities": 25,
    "currentlyObservedLakes": 25,
    "historicallyDisappearedOrConverted": 0,
    "namedLakes": 17,
    "unnamedLakes": 8,
    "exactCoordinateGeoreferenced": 16,
    "glacialPolygonMapped": 15,
    "trophicDistribution": {
      "Oligotrophic": 1,
      "Mesotrophic": 0,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 24
    },
    "settingDistribution": {
      "Alpine": 25
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Kupwara",
    "totalVerifiedLakeIdentities": 66,
    "currentlyObservedLakes": 66,
    "historicallyDisappearedOrConverted": 0,
    "namedLakes": 59,
    "unnamedLakes": 7,
    "exactCoordinateGeoreferenced": 0,
    "glacialPolygonMapped": 0,
    "trophicDistribution": {
      "Oligotrophic": 0,
      "Mesotrophic": 0,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 66
    },
    "settingDistribution": {
      "Rural / Floodplain": 62,
      "Alpine": 2,
      "Montane / Forest": 1,
      "Subalpine": 1
    },
    "dataGapNote": "Complete DEERS 2012 district tabular extraction verified; field limnological sampling required."
  },
  {
    "district": "Pulwama",
    "totalVerifiedLakeIdentities": 26,
    "currentlyObservedLakes": 18,
    "historicallyDisappearedOrConverted": 8,
    "namedLakes": 24,
    "unnamedLakes": 2,
    "exactCoordinateGeoreferenced": 2,
    "glacialPolygonMapped": 2,
    "trophicDistribution": {
      "Oligotrophic": 0,
      "Mesotrophic": 0,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 26
    },
    "settingDistribution": {
      "Rural / Floodplain": 21,
      "Montane / Forest": 3,
      "Alpine": 2
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Shopian",
    "totalVerifiedLakeIdentities": 17,
    "currentlyObservedLakes": 17,
    "historicallyDisappearedOrConverted": 0,
    "namedLakes": 12,
    "unnamedLakes": 5,
    "exactCoordinateGeoreferenced": 13,
    "glacialPolygonMapped": 13,
    "trophicDistribution": {
      "Oligotrophic": 0,
      "Mesotrophic": 0,
      "Eutrophic": 0,
      "Hypereutrophic": 0,
      "Insufficient Evidence": 17
    },
    "settingDistribution": {
      "Alpine": 17
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  },
  {
    "district": "Srinagar",
    "totalVerifiedLakeIdentities": 55,
    "currentlyObservedLakes": 51,
    "historicallyDisappearedOrConverted": 4,
    "namedLakes": 42,
    "unnamedLakes": 13,
    "exactCoordinateGeoreferenced": 9,
    "glacialPolygonMapped": 2,
    "trophicDistribution": {
      "Oligotrophic": 1,
      "Mesotrophic": 0,
      "Eutrophic": 2,
      "Hypereutrophic": 5,
      "Insufficient Evidence": 47
    },
    "settingDistribution": {
      "Urban": 29,
      "Alpine": 24,
      "Rural / Floodplain": 2
    },
    "dataGapNote": "DEERS 2012 pre-2007 parent-district tabular entries without published coordinates remain assigned to parent district until SOI/LISS-III sheet georeferencing."
  }
] as const;

