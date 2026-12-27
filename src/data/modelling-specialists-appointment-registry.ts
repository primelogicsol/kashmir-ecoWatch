/**
 * KASHMIR ECOWATCH USA — EXECUTIVE SECRETARIAT & INSTITUTIONAL COMMUNICATIONS DIRECTORATE
 * DUAL-PORTFOLIO LOCAL REVIEW & APPOINTMENT REGISTRY (15 DUAL SEATS · 15/15 DIVISIONS · 16 TOTAL STRENGTH)
 *
 * Dual-Portfolio Mandate:
 *   1. Scientific / Technical Portfolio:
 *      - Seats 01–09: Original scientific specializations, technical responsibilities, and predictive
 *        modelling scopes recovered from src/app/about/contributors/page.tsx
 *        (Commit 64554b9d36128ab3e3d59ec73b239cc5888ff6d8; initial lineage Commit 99a1964).
 *      - Seats 10–15: Six prospective expansion seats closing the remaining 7 uncovered scientific
 *        divisions (achieving 15/15 complete scientific division coverage across KEW).
 *   2. Executive Secretariat Portfolio:
 *      - 1 Executive Secretary-General & Head of Institutional Communications + 14 Functional
 *        Portfolio Secretaries (16 total institutional strength including the Founder & Honorary Director),
 *        all operating through the central Secretariat mailbox (contact@kashmir-ecowatch.com).
 *
 * GOVERNANCE & SIGNING AUTHORITY INVARIANT:
 *   - Recorded strictly for local development and internal Founder appointment review.
 *   - Prospective candidates' willingness to serve, citizenship/ORCID verification, and written
 *     acceptance require direct confirmation before activating named public signing authority.
 *   - Proposed modelling engines/frameworks on expansion seats represent KEW responsibilities
 *     for consideration rather than pre-existing external assignments.
 */

export type LocalAppointmentState = 'proposed_recorded' | 'prospective_candidate' | 'accepted' | 'vacant';
export type SigningAuthorityState = 'effective_upon_acceptance' | 'active_authorized' | 'suspended';
export type LocalVerificationState = 'pending_acceptance_orcid_and_consent' | 'verified';
export type LocalAuthorizationState = 'local_review_only' | 'authorized_public';
export type LocalPublicationState = 'withheld_local_review_only' | 'published_verified';

export type SecretariatRecipientCategory =
  | 'Universities'
  | 'Government departments'
  | 'Colleges and schools'
  | 'Technology organizations'
  | 'NGOs and environmental associations'
  | 'General public'
  | 'Media houses'
  | 'Conference participants'
  | 'Research scholars and laboratories'
  | 'Remote sensing & geospatial agencies'
  | 'Agricultural & soil research institutions'
  | 'Infrastructure & disaster resilience centres'
  | 'Wetland & avian conservation networks'
  | 'Environmental law & accountability bodies'
  | 'Field research & ground-truthing teams';

export interface ExecutiveSecretariatCharter {
  institutionHeader: string;
  directorateTitle: string;
  strengthSummary: {
    founderAndHonoraryDirector: 1;
    executiveSecretaryGeneral: 1;
    functionalPortfolioSecretaries: 14;
    dualPortfolioSeats: 15;
    totalInstitutionalStrength: 16;
    scientificDivisionsCovered: 15;
    totalScientificDivisions: 15;
  };
  administrativeChain: {
    tier1StrategicAuthority: {
      title: 'Founder & Honorary Director';
      holderName: 'Dr. Fayaz Ahmad Khan';
      authorityScope: string;
    };
    tier2SecretariatHead: {
      title: 'Executive Secretary-General & Head of Institutional Communications';
      proposedHolderName: 'Dr. Sarah Mitchell';
      seatId: 'kew-mod-01';
      authorityScope: string;
      mandate: readonly string[];
    };
    tier3PortfolioSecretaries: {
      title: 'Fourteen Functional Portfolio Secretaries';
      seatCount: 14;
      authorityScope: string;
    };
  };
  officialCommunicationChannel: {
    officeName: 'Executive Secretariat USA';
    institutionLine1: "Dr. Kumar's Kashmir EcoWatch";
    institutionLine2: 'Global Institute for Advanced Environmental Studies';
    location: 'Loudoun County, Virginia, USA';
    centralMailbox: 'contact@kashmir-ecowatch.com';
    websiteUrl: 'https://kashmir-ecowatch.com/';
  };
  operationalGovernanceRule: string;
}

export const EXECUTIVE_SECRETARIAT_CHARTER: ExecutiveSecretariatCharter = {
  institutionHeader: 'Kashmir EcoWatch USA',
  directorateTitle: 'Executive Secretariat & Institutional Communications Directorate',
  strengthSummary: {
    founderAndHonoraryDirector: 1,
    executiveSecretaryGeneral: 1,
    functionalPortfolioSecretaries: 14,
    dualPortfolioSeats: 15,
    totalInstitutionalStrength: 16,
    scientificDivisionsCovered: 15,
    totalScientificDivisions: 15,
  },
  administrativeChain: {
    tier1StrategicAuthority: {
      title: 'Founder & Honorary Director',
      holderName: 'Dr. Fayaz Ahmad Khan',
      authorityScope:
        'Institutional policy and strategic direction; retained above routine day-to-day correspondence.',
    },
    tier2SecretariatHead: {
      title: 'Executive Secretary-General & Head of Institutional Communications',
      proposedHolderName: 'Dr. Sarah Mitchell',
      seatId: 'kew-mod-01',
      authorityScope:
        'Day-to-day Secretariat coordination, oversight of all fourteen functional Portfolio Secretaries, and direct lead for university-level correspondence & International Academic Affairs.',
      mandate: [
        'Oversee all fourteen functional Secretariat portfolios.',
        'Coordinate institutional correspondence worldwide.',
        'Manage university-level academic and strategic partnership proposals.',
        'Review official communications and institutional invitations.',
        'Coordinate with the Office of the Founder.',
        'Maintain institutional correspondence records and follow-up schedules.',
      ],
    },
    tier3PortfolioSecretaries: {
      title: 'Fourteen Functional Portfolio Secretaries',
      seatCount: 14,
      authorityScope:
        'Department-specific institutional engagement and external affairs across all 15 Western Himalayan scientific divisions.',
    },
  },
  officialCommunicationChannel: {
    officeName: 'Executive Secretariat USA',
    institutionLine1: "Dr. Kumar's Kashmir EcoWatch",
    institutionLine2: 'Global Institute for Advanced Environmental Studies',
    location: 'Loudoun County, Virginia, USA',
    centralMailbox: 'contact@kashmir-ecowatch.com',
    websiteUrl: 'https://kashmir-ecowatch.com/',
  },
  operationalGovernanceRule:
    'All fifteen dual-portfolio positions unite core Western Himalayan scientific modelling and technical responsibilities with designated Executive Secretariat communication portfolios operating centrally through contact@kashmir-ecowatch.com, achieving 15/15 scientific division representation.',
};

export interface ModellingSpecialistDualPortfolioRecord {
  seatId: string;
  seatNumber: number;
  name: string;
  cohortOrigin: 'historical_core_9' | 'scientific_expansion_6';
  prospectiveAcademicBackground?: string;
  dualPortfolioSummary: string;
  scientificPortfolio: {
    portfolioHeading: 'II · Scientific Modelling Portfolio' | 'II · Scientific & Technical Portfolio';
    originalDesignation: string;
    historicalBadge: 'Predictive AI' | 'Domain Analytics';
    commit64554b9d_expertise: string;
    commit99a1964_initialExpertise: string;
    engineLabel: 'Engine' | 'Framework';
    commit64554b9d_primaryModelEngine: string;
    commit99a1964_initialModelLabel: string;
    commit64554b9d_focusAndOutputs: string;
    alignedKewPipeline: string;
    alignedDivisionCode: string;
    alignedDivisionName: string;
    coveredDivisions: readonly string[];
    operationalTechnicalScope: readonly string[];
  };
  secretariatPortfolio: {
    executiveDesignation: string;
    initialDraftDesignation: string;
    secretariatTier: 'Executive Secretary-General' | 'Portfolio Secretary';
    reportsTo: string;
    primaryRecipientCategory: SecretariatRecipientCategory;
    communicationResponsibilities: string;
    mailboxChannel: 'contact@kashmir-ecowatch.com';
    signingAuthorityState: SigningAuthorityState;
  };
  historicalUiTokens: {
    lucideIcon: string;
    accentColorClass: string;
    cardBorderBgClass: string;
  };
  crossRegistryNotes: string | null;
  appointmentRecord: {
    recordedAtUtc: string;
    sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8' | 'KEW-SEC-01-EXPANSION';
    initialLineageCommit: '99a1964' | 'KEW-SEC-01-EXPANSION';
    appointmentState: LocalAppointmentState;
    verificationState: LocalVerificationState;
    authorizationState: LocalAuthorizationState;
    publicationState: LocalPublicationState;
    publicEligible: false;
  };
}

export const MODELLING_SPECIALISTS_APPOINTMENT_REGISTRY: readonly ModellingSpecialistDualPortfolioRecord[] = [
  // ─── COHORT A: ORIGINAL 9 RECOVERED SCIENTIFIC & SECRETARIAT SEATS ──────────
  {
    seatId: 'kew-mod-01',
    seatNumber: 1,
    name: 'Dr. Sarah Mitchell',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Lead Climate Modeller (Scientific) · Executive Secretary-General & Head of Institutional Communications (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Lead Climate Modeller',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Climate Reanalysis & Mesoscale Downscaling',
      commit99a1964_initialExpertise: 'Climate Reanalysis & Machine Learning',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'ECMWF ERA5 & WRF 3km High-Resolution Downscaling',
      commit99a1964_initialModelLabel: 'ECMWF ERA5 & WRF Downscaling',
      commit64554b9d_focusAndOutputs:
        'Daily regional precipitation and thermal anomaly grids for high-altitude micro-climates',
      alignedKewPipeline:
        'Gridded Meteorological & Reanalysis Pipeline (Open-Meteo / ECMWF IFS, NOAA GFS, DWD ICON & ERA5)',
      alignedDivisionCode: 'D-CEW',
      alignedDivisionName: 'Division of Climate & Extreme Weather',
      coveredDivisions: ['Climate & Extreme Weather'],
      operationalTechnicalScope: [
        'Mesoscale atmospheric downscaling and ERA5 multi-decadal climate reanalysis across Western Himalayan elevation bands',
        'Western Disturbance baroclinic wave diagnostics, 0°C freezing-level isotherm profiling, and orographic precipitation partitioning',
        'High-altitude thermal and precipitation anomaly grids across Kashmir, Jammu, Ladakh, AJ&K, and Gilgit-Baltistan',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation:
        'Executive Secretary-General & Head of Institutional Communications',
      initialDraftDesignation: 'Executive Secretary, International Academic Affairs',
      secretariatTier: 'Executive Secretary-General',
      reportsTo: 'Founder & Honorary Director (Dr. Fayaz Ahmad Khan)',
      primaryRecipientCategory: 'Universities',
      communicationResponsibilities:
        'Universities, research institutions and international academic partnerships; day-to-day oversight of all fourteen Secretariat portfolios, global correspondence coordination, partnership proposal management, official invitation review, Founder Office liaison, and correspondence record/follow-up governance.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Globe2',
      accentColorClass: 'text-cyan-400',
      cardBorderBgClass: 'bg-cyan-500/10 border-cyan-500/20',
    },
    crossRegistryNotes:
      'Retains direct university-level correspondence alongside Executive Secretary-General oversight of all 14 functional portfolios.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-02',
    seatNumber: 2,
    name: 'Dr. James Harrison',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Hydrological Forecasting Lead (Scientific) · Secretary, Government & Institutional Affairs (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Hydrological Forecasting Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'River Routing & Inundation Hydrodynamics',
      commit99a1964_initialExpertise: 'River Routing & Flood Dynamics',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'GloFAS & Hydro-AI Flood Extent Predictor',
      commit99a1964_initialModelLabel: 'GloFAS & Hydrological AI',
      commit64554b9d_focusAndOutputs:
        '72-hour lead time flash flood alerts and Jhelum tributary crest projections',
      alignedKewPipeline:
        'Hydrological Discharge & Flood Screening Pipeline (Copernicus GloFAS & Historical CWC Benchmarks)',
      alignedDivisionCode: 'D-HFF',
      alignedDivisionName: 'Division of Hydrology & Flood Forecasting',
      coveredDivisions: ['Hydrology & Flood Forecasting'],
      operationalTechnicalScope: [
        'Distributed river discharge routing and return-period screening across Upper Indus, Jhelum, Chenab, Lidder, Sindh, Shyok, Zanskar, and Neelum basins',
        '72-hour lead-time tributary crest projection and floodplain inundation exposure modelling',
        'Calibration of gridded GloFAS ensemble river discharge series against archival CWC / I&FC gauge benchmarks',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Government & Institutional Affairs',
      initialDraftDesignation: 'Secretary, Government & Institutional Affairs',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Government departments',
      communicationResponsibilities:
        'Government departments, statutory bodies and public sector institutions.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Activity',
      accentColorClass: 'text-blue-400',
      cardBorderBgClass: 'bg-blue-500/10 border-blue-500/20',
    },
    crossRegistryNotes: null,
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-03',
    seatNumber: 3,
    name: 'Dr. Emily Carter',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Avalanche & Cryosphere Analyst (Scientific) · Secretary, Education & Academic Outreach (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Avalanche & Cryosphere Analyst',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Snowpack Physics & Glacier Mass Balance',
      commit99a1964_initialExpertise: 'Snowpack Physics & Glacier Mass Balance',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'SNOWPACK & High-Altitude Alpine Equilibrium Models',
      commit99a1964_initialModelLabel: 'SNOWPACK & Alpine Models',
      commit64554b9d_focusAndOutputs:
        'Slope-specific avalanche hazard bulletins for mountain passes and ski basins',
      alignedKewPipeline: 'Cryosphere, Alpine Snowpack & GLOF Screening Workflow',
      alignedDivisionCode: 'D-GCR',
      alignedDivisionName: 'Division of Glaciology & Cryosphere Risk',
      coveredDivisions: ['Glaciology & Cryosphere Risk'],
      operationalTechnicalScope: [
        'Stratigraphic snowpack stability, wind-slab loading, and wet-snow metamorphism modelling across high-altitude passes (Zoji La, Sadhna, Razdan, Peer Ki Gali, Khardung La)',
        'Glacier mass-balance equilibrium-line altitude (ELA) tracking across Kolahoi, Machoi, Drang-Drung, and Karakoram icefields',
        'Slope-specific avalanche susceptibility screening and moraine-dammed GLOF trigger evaluation',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Education & Academic Outreach',
      initialDraftDesignation: 'Secretary, Education & Capacity Building',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Colleges and schools',
      communicationResponsibilities:
        'Schools, colleges, student programmes and faculty educational outreach.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Map',
      accentColorClass: 'text-indigo-400',
      cardBorderBgClass: 'bg-indigo-500/10 border-indigo-500/20',
    },
    crossRegistryNotes:
      'Retains educational outreach across schools, colleges, and curriculum programmes (distinct from university-level partnerships under ESG and field ground-truthing under Citizen Science).',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-04',
    seatNumber: 4,
    name: 'Dr. Marcus Sterling',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Fire Spread & Geospatial Modeller (Scientific) · Secretary, Technology & Strategic Partnerships (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Fire Spread & Geospatial Modeller',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Wildfire Behavior & Thermal Radiative Power',
      commit99a1964_initialExpertise: 'Wildfire Behavior & Thermal Anomalies',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'FARSITE & NASA FIRMS VIIRS/MODIS Pipeline',
      commit99a1964_initialModelLabel: 'FARSITE & NASA FIRMS',
      commit64554b9d_focusAndOutputs:
        'Real-time thermal hotspot classification and fire vector path simulations',
      alignedKewPipeline:
        'Thermal Hotspot & Forest Fire Screening Pipeline (NASA FIRMS VIIRS 375m / MODIS)',
      alignedDivisionCode: 'D-FEFD',
      alignedDivisionName: 'Division of Forest Ecology & Fire Dynamics',
      coveredDivisions: ['Forest Ecology & Fire Dynamics'],
      operationalTechnicalScope: [
        'Orbital thermal anomaly ingestion and Fire Radiative Power (FRP) classification from NASA FIRMS VIIRS and MODIS sensors',
        'Topography- and wind-coupled wildfire spread vector modelling across Pir Panjal, Chenab, and Jhelum coniferous forest belts',
        'False-positive industrial/kiln thermal filtering and protected-forest perimeter proximity alerting',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Technology & Strategic Partnerships',
      initialDraftDesignation: 'Secretary, Technology & Strategic Partnerships',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Technology organizations',
      communicationResponsibilities:
        'Technology companies, GIS institutions and digital infrastructure partnerships.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Radio',
      accentColorClass: 'text-orange-400',
      cardBorderBgClass: 'bg-orange-500/10 border-orange-500/20',
    },
    crossRegistryNotes: null,
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-05',
    seatNumber: 5,
    name: 'Dr. William Vance',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Landslide Susceptibility Modeller (Scientific) · Secretary, NGO & Civil Society Affairs (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Landslide Susceptibility Modeller',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Soil Saturation, Slope Stability & Geomorphology',
      commit99a1964_initialExpertise: 'Soil Saturation & Geomorphology',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'USGS SHALSTAB & InSAR Displacement Analytics',
      commit99a1964_initialModelLabel: 'USGS SHALSTAB Terrain Models',
      commit64554b9d_focusAndOutputs:
        'Critical highway corridor debris flow probability indices (NH44, Mughal Road)',
      alignedKewPipeline: 'Cut-Slope Landslide & Antecedent Moisture Susceptibility Pipeline',
      alignedDivisionCode: 'D-GHT',
      alignedDivisionName: 'Division of Geo-Hazards & Tectonics',
      coveredDivisions: ['Geo-Hazards & Tectonics'],
      operationalTechnicalScope: [
        'Coupled topographic slope-stability (SHALSTAB) and antecedent rainfall pore-pressure threshold modelling',
        'Sentinel-1 InSAR surface deformation and slow-moving slope subsidence screening (Ramban–Banihal NH-44, Mughal Road, Zoji La, KKH, Neelum)',
        'Corridor-level rockfall, mudslide, and debris-flow susceptibility indexing under Western Disturbance and monsoon forcing',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, NGO & Civil Society Affairs',
      initialDraftDesignation: 'Secretary, NGO & Civil Society Affairs',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'NGOs and environmental associations',
      communicationResponsibilities:
        'NGOs, environmental associations and community organizations.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Network',
      accentColorClass: 'text-amber-400',
      cardBorderBgClass: 'bg-amber-500/10 border-amber-500/20',
    },
    crossRegistryNotes: null,
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-06',
    seatNumber: 6,
    name: 'Dr. Claire Bennett',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Biodiversity & Species AI Lead (Scientific) · Secretary, Public Engagement & Community Outreach (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Biodiversity & Species AI Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Ecological Niche & Habitat Suitability Modelling',
      commit99a1964_initialExpertise: 'Ecological Niche Modelling',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'MaxEnt Species AI & Protected Habitat Envelopes',
      commit99a1964_initialModelLabel: 'MaxEnt & Predictive Distribution AI',
      commit64554b9d_focusAndOutputs:
        'Climate-induced species range shift maps for endangered flora and fauna',
      alignedKewPipeline:
        'Bioclimatic Species Distribution & Habitat Envelope Pipeline (GBIF / IUCN / Darwin Core)',
      alignedDivisionCode: 'D-PASC',
      alignedDivisionName: 'Division of Protected Areas & Species Conservation',
      coveredDivisions: ['Protected Areas & Species Conservation'],
      operationalTechnicalScope: [
        'Maximum-entropy (MaxEnt) ecological niche and elevation-bioregion envelope modelling across 5 Western Himalayan subregions',
        'Climate-driven altitudinal range-shift projections and wildlife corridor connectivity analysis for Hangul, Snow Leopard, Markhor, and Musk Deer',
        'Poaching-sensitive coordinate generalization (>=10 km grid masking) and Darwin Core taxonomic harmonization',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Public Engagement & Community Outreach',
      initialDraftDesignation: 'Secretary, Public Engagement & Outreach',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'General public',
      communicationResponsibilities:
        'Public campaigns, environmental awareness programmes and community outreach.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'LeafyGreen',
      accentColorClass: 'text-emerald-400',
      cardBorderBgClass: 'bg-emerald-500/10 border-emerald-500/20',
    },
    crossRegistryNotes: null,
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-07',
    seatNumber: 7,
    name: 'Dr. Jonathan Hayes',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Atmospheric Chemistry Lead (Scientific) · Secretary, Media & Scientific Communications (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Atmospheric Chemistry Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Air Quality & Inversion Layer Dispersion',
      commit99a1964_initialExpertise: 'Air Quality & Dispersion Modelling',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'Copernicus CAMS & AERMOD Chemical Dispersion',
      commit99a1964_initialModelLabel: 'CAMS & AERMOD Tracking',
      commit64554b9d_focusAndOutputs:
        'Valley-wide particulate matter forecast models and biomass burning plume tracking',
      alignedKewPipeline:
        'Atmospheric Composition & Multi-Source ADFCE Air Quality Fusion Pipeline (Copernicus CAMS / OpenAQ / AirGradient)',
      alignedDivisionCode: 'D-ASAQ',
      alignedDivisionName: 'Division of Atmospheric Sciences & Air Quality',
      coveredDivisions: ['Atmospheric Sciences & Air Quality'],
      operationalTechnicalScope: [
        'Bowl-topography winter thermal inversion boundary-layer dispersion modelling (PM2.5, PM10, NO2, SO2, O3, CO)',
        'Multi-source fusion and optical QC (PM2.5 <= PM10, CPCB 0–500 NAQI sub-index computation) across Copernicus CAMS and community monitors',
        'Brick-kiln cluster, biomass-heating, and highway transport plume attribution across the Kashmir Valley and Jammu foreland',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Media & Scientific Communications',
      initialDraftDesignation: 'Secretary, Media & Scientific Communications',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Media houses',
      communicationResponsibilities:
        'Newspapers, journalists, broadcasters, press releases and scientific communication.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Network',
      accentColorClass: 'text-purple-400',
      cardBorderBgClass: 'bg-purple-500/10 border-purple-500/20',
    },
    crossRegistryNotes: null,
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-08',
    seatNumber: 8,
    name: 'Dr. Rachel Foster',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Seismic Risk Analyst (Scientific) · Secretary, Conferences & International Relations (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Seismic Risk Analyst',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Tectonic Fault Mechanics & Ground Acceleration',
      commit99a1964_initialExpertise: 'Tectonic Fault & Hazard Assessment',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'USGS PSHA & ShakeMap Peak Ground Acceleration (PGA)',
      commit99a1964_initialModelLabel: 'USGS PSHA & ShakeMap AI',
      commit64554b9d_focusAndOutputs:
        'Automated seismic shockwave alerts calibrated for Western Himalayan fault systems',
      alignedKewPipeline:
        'Seismic Catalog & Tectonic Hazard Screening Pipeline (USGS ANSS ComCat, EMSC & NCS)',
      alignedDivisionCode: 'D-GHT',
      alignedDivisionName: 'Division of Geo-Hazards & Tectonics',
      coveredDivisions: ['Geo-Hazards & Tectonics'],
      operationalTechnicalScope: [
        'Probabilistic Seismic Hazard Assessment (PSHA) and empirical ground-motion attenuation screening across MBT, MCT, Hazara–Kashmir Syntaxis, and Karakoram Fault systems',
        'Multi-agency real-time earthquake catalog reconciliation (USGS ComCat, EMSC, NCS) and hypocentral depth-tier classification',
        'District- and lifeline-level Peak Ground Acceleration (PGA) exposure estimation and coseismic landslide trigger coupling',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Conferences & International Relations',
      initialDraftDesignation: 'Secretary, Conferences & International Events',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Conference participants',
      communicationResponsibilities:
        'Webinars, conferences, seminars and international scientific delegations.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Activity',
      accentColorClass: 'text-rose-400',
      cardBorderBgClass: 'bg-rose-500/10 border-rose-500/20',
    },
    crossRegistryNotes: null,
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-09',
    seatNumber: 9,
    name: 'Dr. David Chen',
    cohortOrigin: 'historical_core_9',
    dualPortfolioSummary:
      'Water Quality & Limnology AI Specialist (Scientific) · Secretary, Research Coordination & Institutional Documentation (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Water Quality & Limnology AI Specialist',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Satellite Multi-Spectral Limnology & Algal Blooms',
      commit99a1964_initialExpertise: 'Algal Bloom & Multi-spectral Analysis',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'Sentinel-2 Cyanobacteria Index & Multi-Band Chlorophyll-a',
      commit99a1964_initialModelLabel: 'Sentinel-2 Cyanobacteria Detection',
      commit64554b9d_focusAndOutputs:
        'Lake eutrophication dashboards and drinking water intake contamination warnings',
      alignedKewPipeline:
        'Satellite Optical & Spectral Limnology Pipeline (Copernicus Sentinel-2 L2A NDCI / NDWI / Carlson TSI)',
      alignedDivisionCode: 'D-WQL',
      alignedDivisionName: 'Division of Water Quality & Limnology',
      coveredDivisions: ['Water Quality & Limnology'],
      operationalTechnicalScope: [
        'Sentinel-2 L2A red-edge Normalized Difference Chlorophyll Index (NDCI), turbidity, and macrophyte encroachment retrieval across Western Himalayan lakes and wetlands',
        'Carlson Trophic State Index (TSI) screening and warm-season cyanobacteria bloom watch across Dal, Wular, Anchar, Manasbal, Hokera, and Surinsar-Mansar',
        'Municipal surface-water intake catchment eutrophication screening and watershed nutrient-load synthesis',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Research Coordination & Institutional Documentation',
      initialDraftDesignation: 'Secretary, Research Coordination & Documentation',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Research scholars and laboratories',
      communicationResponsibilities:
        'Research proposals, fellowship administration, institutional records, academic correspondence and documentation.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Droplets',
      accentColorClass: 'text-sky-400',
      cardBorderBgClass: 'bg-sky-500/10 border-sky-500/20',
    },
    crossRegistryNotes:
      'Retains research & fellowship administration and institutional documentation (working alongside Citizen Science & Field Validation for actual field ground-truthing).',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: '64554b9d36128ab3e3d59ec73b239cc5888ff6d8',
      initialLineageCommit: '99a1964',
      appointmentState: 'proposed_recorded',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },

  // ─── COHORT B: SIX EXPANSION SEATS CLOSING ALL 7 REMAINING DIVISIONS (15/15) ─
  {
    seatId: 'kew-mod-10',
    seatNumber: 10,
    name: 'Dr. Michael Wimberly',
    cohortOrigin: 'scientific_expansion_6',
    prospectiveAcademicBackground: 'University of Oklahoma, USA (ou.edu) — willingness to serve & direct confirmation required',
    dualPortfolioSummary:
      'Geospatial Intelligence & Remote Sensing Modelling Lead (Scientific) · Secretary, Earth Observation & Geospatial Cooperation (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Geospatial Intelligence & Remote Sensing Modelling Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Earth Observation, Spatial Analytics & Satellite Ecological Indicators',
      commit99a1964_initialExpertise: 'Earth Observation & Geospatial Modelling',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'Sentinel-2, Landsat and Google Earth Engine',
      commit99a1964_initialModelLabel: 'Sentinel-2, Landsat & Earth Engine',
      commit64554b9d_focusAndOutputs:
        'Land-use change maps, environmental spatial assessments and satellite-derived ecological indicators',
      alignedKewPipeline:
        'Satellite Optical & Spectral Indices Pipeline (Copernicus Sentinel-2 L2A & USGS Landsat 8/9 Archive)',
      alignedDivisionCode: 'D-SARS',
      alignedDivisionName: 'Division of Spatial Analysis & Remote Sensing',
      coveredDivisions: ['Spatial Analysis & Remote Sensing'],
      operationalTechnicalScope: [
        'Multi-decadal Landsat and Sentinel-2 land-cover, canopy fragmentation, and wetland surface-area change detection',
        'Cloud-native Google Earth Engine geospatial analytics and ISO 19115 spatial layer harmonization',
        'Satellite-derived NDVI, NDWI, and ecological disturbance indicators across 46 Western Himalayan districts',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Earth Observation & Geospatial Cooperation',
      initialDraftDesignation: 'Secretary, Earth Observation & Geospatial Cooperation',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Remote sensing & geospatial agencies',
      communicationResponsibilities:
        'Satellite data institutions, geospatial research laboratories, remote sensing agencies and spatial data partnerships.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Satellite',
      accentColorClass: 'text-teal-400',
      cardBorderBgClass: 'bg-teal-500/10 border-teal-500/20',
    },
    crossRegistryNotes:
      'Prospective US academic candidate (University of Oklahoma); willingness to serve, citizenship, and written consent require direct confirmation prior to public activation.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: 'KEW-SEC-01-EXPANSION',
      initialLineageCommit: 'KEW-SEC-01-EXPANSION',
      appointmentState: 'prospective_candidate',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-11',
    seatNumber: 11,
    name: 'Dr. Charles White',
    cohortOrigin: 'scientific_expansion_6',
    prospectiveAcademicBackground: 'Pennsylvania State University, USA (Department of Plant Science) — willingness to serve & direct confirmation required',
    dualPortfolioSummary:
      'Agricultural Ecology & Soil Systems Modeller (Scientific) · Secretary, Agricultural & Soil Research Institutions (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Agricultural Ecology & Soil Systems Modeller',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Agro-Ecological Systems, Soil Fertility & Nutrient Dynamics',
      commit99a1964_initialExpertise: 'Agricultural Ecology & Soil Nutrient Modelling',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine: 'APSIM, DSSAT and soil nutrient modelling frameworks',
      commit99a1964_initialModelLabel: 'APSIM & DSSAT Soil Systems',
      commit64554b9d_focusAndOutputs:
        'Soil fertility assessments, agricultural productivity projections and land degradation indicators',
      alignedKewPipeline:
        'Agro-Ecological, Karewa Soil Health & Horticultural Nutrient Runoff Synthesis Pipeline',
      alignedDivisionCode: 'D-AESH',
      alignedDivisionName: 'Division of Agricultural Ecology & Soil Health',
      coveredDivisions: ['Agricultural Ecology & Soil Health'],
      operationalTechnicalScope: [
        'Process-based crop and soil nutrient biogeochemistry modelling (APSIM / DSSAT) across temperate orchard and saffron Karewa landscapes',
        'Soil organic carbon, terrace erosion, and agrochemical leaching assessments across Western Himalayan watersheds',
        'Climate-resilient mountain horticulture and land-degradation neutrality indicators',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Agricultural & Soil Research Institutions',
      initialDraftDesignation: 'Secretary, Agricultural & Soil Research Institutions',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Agricultural & soil research institutions',
      communicationResponsibilities:
        'Agricultural universities, soil testing laboratories, agricultural research stations and farming research institutions.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Sprout',
      accentColorClass: 'text-lime-400',
      cardBorderBgClass: 'bg-lime-500/10 border-lime-500/20',
    },
    crossRegistryNotes:
      'Prospective US academic candidate (Pennsylvania State University); willingness to serve, citizenship, and written consent require direct confirmation prior to public activation.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: 'KEW-SEC-01-EXPANSION',
      initialLineageCommit: 'KEW-SEC-01-EXPANSION',
      appointmentState: 'prospective_candidate',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-12',
    seatNumber: 12,
    name: 'Dr. Seth Guikema',
    cohortOrigin: 'scientific_expansion_6',
    prospectiveAcademicBackground: 'University of Michigan, USA (micde.umich.edu) — willingness to serve & direct confirmation required',
    dualPortfolioSummary:
      'Critical Infrastructure & Multi-Hazard Risk Modelling Lead (Scientific) · Secretary, Critical Infrastructure & Disaster Resilience (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Critical Infrastructure & Multi-Hazard Risk Modelling Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Lifeline Network Reliability, Cascading Failures & Disaster Risk Reduction',
      commit99a1964_initialExpertise: 'Critical Infrastructure & Disaster Risk Modelling',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine:
        'Probabilistic risk models, infrastructure network simulations and agent-based modelling',
      commit99a1964_initialModelLabel: 'Probabilistic Infrastructure & DRR Simulations',
      commit64554b9d_focusAndOutputs:
        'Infrastructure vulnerability assessments, cascading failure simulations and disaster resilience indices',
      alignedKewPipeline:
        'Lifeline Infrastructure Resilience & Sendai Multi-Hazard Risk Synthesis Pipeline',
      alignedDivisionCode: 'D-CIR · D-DRR',
      alignedDivisionName:
        'Division of Critical Infrastructure Resilience · Division of Disaster Risk Reduction',
      coveredDivisions: ['Critical Infrastructure Resilience', 'Disaster Risk Reduction'],
      operationalTechnicalScope: [
        'Probabilistic multi-hazard vulnerability and cascading outage simulations across mountain highways (NH-44, Zoji La, KKH), power grids, and municipal water utilities',
        'Agent-based emergency response and community evacuation resilience modelling aligned with UNDRR Sendai Framework targets',
        'Compound winter storm, flood, seismic, and landslide impact indexing on critical Himalayan lifelines',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Critical Infrastructure & Disaster Resilience',
      initialDraftDesignation: 'Secretary, Critical Infrastructure & Disaster Resilience',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Infrastructure & disaster resilience centres',
      communicationResponsibilities:
        'Emergency management institutions, infrastructure operators, engineering organizations and disaster resilience research centres.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Shield',
      accentColorClass: 'text-amber-300',
      cardBorderBgClass: 'bg-amber-500/10 border-amber-500/20',
    },
    crossRegistryNotes:
      'Covers both Division of Critical Infrastructure Resilience and Division of Disaster Risk Reduction. Prospective US academic candidate (University of Michigan); direct confirmation required.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: 'KEW-SEC-01-EXPANSION',
      initialLineageCommit: 'KEW-SEC-01-EXPANSION',
      appointmentState: 'prospective_candidate',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-13',
    seatNumber: 13,
    name: 'Dr. Auriel Fournier',
    cohortOrigin: 'scientific_expansion_6',
    prospectiveAcademicBackground: 'University of Illinois, USA (Illinois Experts) — willingness to serve & direct confirmation required',
    dualPortfolioSummary:
      'Wetland Ecology & Avian Habitat Modelling Lead (Scientific) · Secretary, Wetlands & International Conservation Networks (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Wetland Ecology & Avian Habitat Modelling Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Migratory Waterbird Connectivity, Wetland Occupancy & Flyway Ecology',
      commit99a1964_initialExpertise: 'Wetland Ecology & Avian Occupancy Modelling',
      engineLabel: 'Engine',
      commit64554b9d_primaryModelEngine:
        'Species occupancy models, migratory connectivity models and habitat suitability analysis',
      commit99a1964_initialModelLabel: 'Avian Occupancy & Migratory Connectivity Models',
      commit64554b9d_focusAndOutputs:
        'Migratory bird distribution assessments, wetland habitat vulnerability and avian population indicators',
      alignedKewPipeline:
        'Ramsar Wetland & Central Asian Flyway Avian Habitat Synthesis Pipeline',
      alignedDivisionCode: 'D-WAH',
      alignedDivisionName: 'Division of Wetland & Avian Habitats',
      coveredDivisions: ['Wetland & Avian Habitats'],
      operationalTechnicalScope: [
        'Dynamic species occupancy and Central Asian Flyway migratory connectivity modelling across the 7 designated Western Himalayan Ramsar wetlands (Wular, Hokera, Shallbugh, Hygam, Surinsar-Mansar, Tsomoriri, Tso Kar)',
        'Seasonal hydroperiod, reedbed encroachment, and waterbird winter foraging suitability assessments',
        'Wetland habitat vulnerability and avian bio-indicator trend syntheses',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Wetlands & International Conservation Networks',
      initialDraftDesignation: 'Secretary, Wetlands & International Conservation Networks',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Wetland & avian conservation networks',
      communicationResponsibilities:
        'Wetland research institutions, ornithological societies, migratory bird research networks and conservation organizations.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Feather',
      accentColorClass: 'text-sky-300',
      cardBorderBgClass: 'bg-sky-500/10 border-sky-500/20',
    },
    crossRegistryNotes:
      'Prospective US academic candidate (University of Illinois); willingness to serve, citizenship, and written consent require direct confirmation prior to public activation.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: 'KEW-SEC-01-EXPANSION',
      initialLineageCommit: 'KEW-SEC-01-EXPANSION',
      appointmentState: 'prospective_candidate',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-14',
    seatNumber: 14,
    name: 'Dr. J. B. Ruhl',
    cohortOrigin: 'scientific_expansion_6',
    prospectiveAcademicBackground: 'Vanderbilt University, USA — willingness to serve & direct confirmation required',
    dualPortfolioSummary:
      'Environmental Regulatory Systems & Governance Analyst (Scientific & Technical) · Secretary, Environmental Law & Institutional Accountability (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific & Technical Portfolio',
      originalDesignation: 'Environmental Regulatory Systems & Governance Analyst',
      historicalBadge: 'Domain Analytics',
      commit64554b9d_expertise: 'Environmental Law, Adaptive Governance & Regulatory Complexity',
      commit99a1964_initialExpertise: 'Environmental Law & Regulatory Systems',
      engineLabel: 'Framework',
      commit64554b9d_primaryModelEngine:
        'Comparative environmental law, adaptive governance and complex regulatory systems analysis',
      commit99a1964_initialModelLabel: 'Comparative Environmental Law & Adaptive Governance',
      commit64554b9d_focusAndOutputs:
        'Environmental compliance matrices, statutory accountability assessments and governance research dossiers',
      alignedKewPipeline:
        'Statutory Accountability, Public Interest Litigation & 24-Section KEW-EIAI Governance Pipeline',
      alignedDivisionCode: 'D-CA',
      alignedDivisionName: 'Division of Environmental Law & Accountability',
      coveredDivisions: ['Environmental Law & Accountability'],
      operationalTechnicalScope: [
        'Comparative statutory compliance and institutional accountability mapping across wetland, forest, pollution-control, and EIA regulations',
        'Adaptive governance analysis of trans-jurisdictional river basins, protected corridors, and climate-resilience mandates',
        'Methodological oversight of 24-section KEW-EIAI statutory responsibility matrices and judicial/CAG audit syntheses',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Environmental Law & Institutional Accountability',
      initialDraftDesignation: 'Secretary, Environmental Law & Institutional Accountability',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Environmental law & accountability bodies',
      communicationResponsibilities:
        'Environmental law institutions, legal research centres, regulatory policy organizations and accountability institutions.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Scale',
      accentColorClass: 'text-purple-300',
      cardBorderBgClass: 'bg-purple-500/10 border-purple-500/20',
    },
    crossRegistryNotes:
      'Prospective US academic candidate (Vanderbilt University); willingness to serve, citizenship, and written consent require direct confirmation prior to public activation.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: 'KEW-SEC-01-EXPANSION',
      initialLineageCommit: 'KEW-SEC-01-EXPANSION',
      appointmentState: 'prospective_candidate',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
  {
    seatId: 'kew-mod-15',
    seatNumber: 15,
    name: 'Dr. Caren Cooper',
    cohortOrigin: 'scientific_expansion_6',
    prospectiveAcademicBackground: 'North Carolina State University, USA (faculty.cnr.ncsu.edu) — willingness to serve & direct confirmation required',
    dualPortfolioSummary:
      'Participatory Environmental Science & Field Validation Lead (Scientific) · Secretary, Field Research & Citizen Science Programmes (Secretariat)',
    scientificPortfolio: {
      portfolioHeading: 'II · Scientific Modelling Portfolio',
      originalDesignation: 'Participatory Environmental Science & Field Validation Lead',
      historicalBadge: 'Predictive AI',
      commit64554b9d_expertise: 'Participatory Observation Systems, Quality Assurance & Empirical Ground-Truthing',
      commit99a1964_initialExpertise: 'Participatory Citizen Science & Field Validation',
      engineLabel: 'Framework',
      commit64554b9d_primaryModelEngine:
        'Participatory observation systems, geospatial analytics, environmental sensor networks and empirical model validation',
      commit99a1964_initialModelLabel: 'Participatory Observation & Ground-Truthing Validation',
      commit64554b9d_focusAndOutputs:
        'Ground-truthing datasets, field observation quality assessments and community environmental monitoring reports',
      alignedKewPipeline:
        '8-Stage Citizen Science Intake, Field Ground-Truthing & Community Sensor Validation Pipeline',
      alignedDivisionCode: 'D-FOCS',
      alignedDivisionName: 'Division of Citizen Science & Community Stewardship',
      coveredDivisions: ['Citizen Science & Community Stewardship'],
      operationalTechnicalScope: [
        'Empirical field ground-truthing protocols calibrating satellite and gridded NWP estimates against in-situ observations',
        'Statistical quality assurance, observer bias correction, and >=10 km wildlife sensitivity masking across community submissions',
        'Operational field-team coordination for university student apprenticeships and participatory watershed/air/biodiversity campaigns',
      ],
    },
    secretariatPortfolio: {
      executiveDesignation: 'Secretary, Field Research & Citizen Science Programmes',
      initialDraftDesignation: 'Secretary, Field Research & Citizen Science Programmes',
      secretariatTier: 'Portfolio Secretary',
      reportsTo:
        'Executive Secretary-General & Head of Institutional Communications (Dr. Sarah Mitchell)',
      primaryRecipientCategory: 'Field research & ground-truthing teams',
      communicationResponsibilities:
        'University field research teams, student apprenticeships, citizen science networks and institutional ground-truthing partnerships.',
      mailboxChannel: 'contact@kashmir-ecowatch.com',
      signingAuthorityState: 'effective_upon_acceptance',
    },
    historicalUiTokens: {
      lucideIcon: 'Compass',
      accentColorClass: 'text-emerald-300',
      cardBorderBgClass: 'bg-emerald-500/10 border-emerald-500/20',
    },
    crossRegistryNotes:
      'Assigned actual field research, student apprenticeships, and empirical ground-truthing operations (complementing Dr. Sarah Mitchell on university correspondence, Dr. Emily Carter on educational outreach, and Dr. David Chen on fellowship administration). Prospective US candidate (NC State University); direct confirmation required.',
    appointmentRecord: {
      recordedAtUtc: '2026-12-27T04:05:00.000Z',
      sourceCommit: 'KEW-SEC-01-EXPANSION',
      initialLineageCommit: 'KEW-SEC-01-EXPANSION',
      appointmentState: 'prospective_candidate',
      verificationState: 'pending_acceptance_orcid_and_consent',
      authorizationState: 'local_review_only',
      publicationState: 'withheld_local_review_only',
      publicEligible: false,
    },
  },
] as const;

export const SECRETARIAT_COMMUNICATION_ROUTING_TABLE: ReadonlyArray<{
  recipientCategory: SecretariatRecipientCategory;
  responsibleSecretary: string;
  executiveDesignation: string;
  coveredDivisionLabel: string;
  seatId: string;
  centralMailbox: 'contact@kashmir-ecowatch.com';
}> = MODELLING_SPECIALISTS_APPOINTMENT_REGISTRY.map((entry) => ({
  recipientCategory: entry.secretariatPortfolio.primaryRecipientCategory,
  responsibleSecretary: entry.name,
  executiveDesignation: entry.secretariatPortfolio.executiveDesignation,
  coveredDivisionLabel: entry.scientificPortfolio.alignedDivisionName,
  seatId: entry.seatId,
  centralMailbox: entry.secretariatPortfolio.mailboxChannel,
}));

export type UnifiedInstitutionalEnquiryCategory =
  | 'Universities'
  | 'Colleges'
  | 'Schools'
  | 'Government departments'
  | 'Research institutions'
  | 'Scientific laboratories'
  | 'Remote sensing & geospatial agencies'
  | 'Agricultural & soil research institutions'
  | 'Infrastructure & disaster resilience centres'
  | 'Wetland & avian conservation networks'
  | 'Environmental law & accountability bodies'
  | 'Field research & ground-truthing teams'
  | 'NGOs'
  | 'Media organizations'
  | 'International institutions'
  | 'Philanthropic and CSR organizations'
  | 'Independent researchers and students';

export interface UnifiedEnquiryPathwayConfig {
  id: string;
  category: UnifiedInstitutionalEnquiryCategory;
  secretariatDeskLabel: string;
  proposedPortfolioLead: string;
  proposedDesignation: string;
  seatId: string;
  scopeSummary: string;
  defaultPriority: 'HIGH' | 'MEDIUM' | 'LOW';
  centralMailbox: 'contact@kashmir-ecowatch.com';
}

export const SECRETARIAT_UNIFIED_ENQUIRY_PATHWAYS: readonly UnifiedEnquiryPathwayConfig[] = [
  {
    id: 'enq-universities',
    category: 'Universities',
    secretariatDeskLabel: 'Office of the Executive Secretary-General — International Academic Affairs',
    proposedPortfolioLead: 'Dr. Sarah Mitchell',
    proposedDesignation: 'Executive Secretary-General & Head of Institutional Communications',
    seatId: 'kew-mod-01',
    scopeSummary: 'University-level academic correspondence, joint Western Himalayan research partnerships, MoU scoping, and inter-university consortium proposals.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-colleges',
    category: 'Colleges',
    secretariatDeskLabel: 'Secretariat for Education & Academic Outreach',
    proposedPortfolioLead: 'Dr. Emily Carter',
    proposedDesignation: 'Secretary, Education & Academic Outreach',
    seatId: 'kew-mod-03',
    scopeSummary: 'College faculty engagement, undergraduate/postgraduate environmental seminars, and curriculum-linked ecological workshops.',
    defaultPriority: 'LOW',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-schools',
    category: 'Schools',
    secretariatDeskLabel: 'Secretariat for Education & Academic Outreach',
    proposedPortfolioLead: 'Dr. Emily Carter',
    proposedDesignation: 'Secretary, Education & Academic Outreach',
    seatId: 'kew-mod-03',
    scopeSummary: 'Outdoor Classroom registration, Adopt-an-Ecosystem school cohorts, teacher curriculum guides, and student eco-clubs.',
    defaultPriority: 'LOW',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-government',
    category: 'Government departments',
    secretariatDeskLabel: 'Secretariat for Government & Institutional Affairs',
    proposedPortfolioLead: 'Dr. James Harrison',
    proposedDesignation: 'Secretary, Government & Institutional Affairs',
    seatId: 'kew-mod-02',
    scopeSummary: 'Statutory agency correspondence, hydrometeorological briefings, environmental audit dossiers, and public-sector data exchange.',
    defaultPriority: 'HIGH',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-research-inst',
    category: 'Research institutions',
    secretariatDeskLabel: 'Office of the Executive Secretary-General — International Academic Affairs',
    proposedPortfolioLead: 'Dr. Sarah Mitchell',
    proposedDesignation: 'Executive Secretary-General & Head of Institutional Communications',
    seatId: 'kew-mod-01',
    scopeSummary: 'Specialized mountain observatories, cryosphere institutes, and multi-institutional scientific research partnerships.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-labs',
    category: 'Scientific laboratories',
    secretariatDeskLabel: 'Secretariat for Research Coordination & Institutional Documentation',
    proposedPortfolioLead: 'Dr. David Chen',
    proposedDesignation: 'Secretary, Research Coordination & Institutional Documentation',
    seatId: 'kew-mod-09',
    scopeSummary: 'Laboratory analytical protocols, water-quality calibration benchmarks, archival dataset documentation, and research records.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-remote-sensing',
    category: 'Remote sensing & geospatial agencies',
    secretariatDeskLabel: 'Secretariat for Earth Observation & Geospatial Cooperation',
    proposedPortfolioLead: 'Dr. Michael Wimberly',
    proposedDesignation: 'Secretary, Earth Observation & Geospatial Cooperation',
    seatId: 'kew-mod-10',
    scopeSummary: 'Satellite Earth-observation archives, Sentinel/Landsat/GEE geospatial laboratories, and spatial data partnerships.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-agri-soil',
    category: 'Agricultural & soil research institutions',
    secretariatDeskLabel: 'Secretariat for Agricultural & Soil Research Institutions',
    proposedPortfolioLead: 'Dr. Charles White',
    proposedDesignation: 'Secretary, Agricultural & Soil Research Institutions',
    seatId: 'kew-mod-11',
    scopeSummary: 'Agricultural universities, soil-testing laboratories, Karewa agro-ecology stations, and horticultural research institutes.',
    defaultPriority: 'LOW',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-infra-drr',
    category: 'Infrastructure & disaster resilience centres',
    secretariatDeskLabel: 'Secretariat for Critical Infrastructure & Disaster Resilience',
    proposedPortfolioLead: 'Dr. Seth Guikema',
    proposedDesignation: 'Secretary, Critical Infrastructure & Disaster Resilience',
    seatId: 'kew-mod-12',
    scopeSummary: 'Emergency management centres, lifeline infrastructure operators, civil-engineering institutes, and Sendai DRR resilience bodies.',
    defaultPriority: 'HIGH',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-wetlands-avian',
    category: 'Wetland & avian conservation networks',
    secretariatDeskLabel: 'Secretariat for Wetlands & International Conservation Networks',
    proposedPortfolioLead: 'Dr. Auriel Fournier',
    proposedDesignation: 'Secretary, Wetlands & International Conservation Networks',
    seatId: 'kew-mod-13',
    scopeSummary: 'Ramsar wetland research centres, ornithological societies, Central Asian Flyway waterbird networks, and avian conservation bodies.',
    defaultPriority: 'LOW',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-env-law',
    category: 'Environmental law & accountability bodies',
    secretariatDeskLabel: 'Secretariat for Environmental Law & Institutional Accountability',
    proposedPortfolioLead: 'Dr. J. B. Ruhl',
    proposedDesignation: 'Secretary, Environmental Law & Institutional Accountability',
    seatId: 'kew-mod-14',
    scopeSummary: 'Environmental law faculties, legal research clinics, regulatory policy institutes, and public accountability bodies.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-field-groundtruth',
    category: 'Field research & ground-truthing teams',
    secretariatDeskLabel: 'Secretariat for Field Research & Citizen Science Programmes',
    proposedPortfolioLead: 'Dr. Caren Cooper',
    proposedDesignation: 'Secretary, Field Research & Citizen Science Programmes',
    seatId: 'kew-mod-15',
    scopeSummary: 'University field research teams, student field apprenticeships, citizen-science networks, and empirical ground-truthing campaigns.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-ngos',
    category: 'NGOs',
    secretariatDeskLabel: 'Secretariat for NGO & Civil Society Affairs',
    proposedPortfolioLead: 'Dr. William Vance',
    proposedDesignation: 'Secretary, NGO & Civil Society Affairs',
    seatId: 'kew-mod-05',
    scopeSummary: 'Conservation NGOs, watershed stewardship groups, wildlife rescue networks, and grassroots civil-society associations.',
    defaultPriority: 'LOW',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-media',
    category: 'Media organizations',
    secretariatDeskLabel: 'Secretariat for Media & Scientific Communications',
    proposedPortfolioLead: 'Dr. Jonathan Hayes',
    proposedDesignation: 'Secretary, Media & Scientific Communications',
    seatId: 'kew-mod-07',
    scopeSummary: 'Newspapers, journalists, broadcasters, scientific fact-verification requests, and official press briefings.',
    defaultPriority: 'HIGH',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-international',
    category: 'International institutions',
    secretariatDeskLabel: 'Secretariat for Conferences & International Relations',
    proposedPortfolioLead: 'Dr. Rachel Foster',
    proposedDesignation: 'Secretary, Conferences & International Relations',
    seatId: 'kew-mod-08',
    scopeSummary: 'Multilateral environmental programs, international scientific delegations, global symposiums, and transboundary mountain exchanges.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-philanthropic-csr',
    category: 'Philanthropic and CSR organizations',
    secretariatDeskLabel: 'Secretariat for Technology & Strategic Partnerships',
    proposedPortfolioLead: 'Dr. Marcus Sterling',
    proposedDesignation: 'Secretary, Technology & Strategic Partnerships',
    seatId: 'kew-mod-04',
    scopeSummary: 'Technology companies, GIS institutions, CSR cloud/digital infrastructure stewardship, and non-commercial philanthropic grants.',
    defaultPriority: 'MEDIUM',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
  {
    id: 'enq-independent-scholars',
    category: 'Independent researchers and students',
    secretariatDeskLabel: 'Secretariat for Research Coordination & Institutional Documentation',
    proposedPortfolioLead: 'Dr. David Chen',
    proposedDesignation: 'Secretary, Research Coordination & Institutional Documentation',
    seatId: 'kew-mod-09',
    scopeSummary: 'Fellowship administration, research proposals, doctoral/masters thesis inquiries, and ORCID contributor onboarding.',
    defaultPriority: 'LOW',
    centralMailbox: 'contact@kashmir-ecowatch.com',
  },
] as const;
