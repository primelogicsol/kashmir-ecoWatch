/**
 * KEW-RCB-01 | Research & Capacity Building
 * Canonical Institutional Specification for Dr. Kumar's Kashmir EcoWatch
 * Global Institute for Advanced Environmental Studies
 *
 * Governance Invariants:
 *  - Zero fabricated funded calls, active institutional partnerships, or fake cohorts.
 *  - Every illustrative/proposed assignment explicitly discloses its funding status
 *    ("Not yet secured — open for self-supported / institution-supported academic alignment").
 *  - Internal KEW fellowship/scholarship/internship classifications explicitly disclaim
 *    equivalence to government-funded or university-accredited degree fellowships.
 *  - School students (<18) remain routed through the Outdoor Classroom framework.
 */

export type ResearchProgramSlug =
  | 'field-research'
  | 'apprenticeships'
  | 'internships'
  | 'scholarships'
  | 'fellowships'
  | 'associateships';

export type ResearchPathwayId =
  | ResearchProgramSlug
  | 'citizen-science'
  | 'university-partnerships'
  | 'field-observation-portal'
  | 'projects';

export type ResearchInitiationPathway = 'bring-your-research' | 'undertake-kew-research';

export type ApplicantClassificationId =
  | 'institution'
  | 'academic-department'
  | 'faculty-member'
  | 'independent-researcher'
  | 'doctoral-postdoctoral'
  | 'postgraduate-student'
  | 'undergraduate-student'
  | 'technical-student'
  | 'citizen-scientist';

export type FellowshipTierId =
  | 'student-research'
  | 'junior-research'
  | 'doctoral-research'
  | 'postdoctoral'
  | 'senior-research'
  | 'visiting-research';

export type ResearchWorkflowStatus =
  | 'SUBMITTED'
  | 'ELIGIBILITY_REVIEW'
  | 'ALIGNMENT_REVIEW'
  | 'DIVISION_REVIEW'
  | 'SUPERVISOR_CHECK'
  | 'APPROVED'
  | 'ASSIGNMENT_ACTIVE'
  | 'DATA_VALIDATION'
  | 'COMPLETED'
  | 'INFO_REQUESTED'
  | 'REJECTED';

export interface ResearchPathwayCard {
  number: string;
  id: ResearchPathwayId;
  title: string;
  shortTagline: string;
  route: string;
  actionType: 'dedicated_program' | 'existing_system' | 'assignment_registry';
  eligibilitySummary: string;
  durationSummary: string;
  fundingDisclosure: string;
  accentColor: string;
  borderClass: string;
}

export const RESEARCH_PATHWAYS_10: readonly ResearchPathwayCard[] = [
  {
    number: '01',
    id: 'field-research',
    title: 'Scientific Field Research',
    shortTagline: 'Ground-truthing and scientific validation of environmental intelligence.',
    route: '/research-opportunities/field-research',
    actionType: 'dedicated_program',
    eligibilitySummary: 'Institutions, faculty, scientists, researchers & supervised students',
    durationSummary: '1 week – 24 months (project-specific)',
    fundingDisclosure: 'Self-supported, institutional, or project-sponsored (subject to call)',
    accentColor: 'text-emerald-400',
    borderClass: 'border-emerald-500/25 bg-emerald-500/5',
  },
  {
    number: '02',
    id: 'apprenticeships',
    title: 'Apprenticeship Program',
    shortTagline: 'Practical field techniques, instrumentation and geospatial training.',
    route: '/research-opportunities/apprenticeships',
    actionType: 'dedicated_program',
    eligibilitySummary: 'Diploma holders, technical trainees & undergraduate students (18+ for independent fieldwork)',
    durationSummary: '3–12 months (core cohort 3–6 months)',
    fundingDisclosure: 'Unfunded training placement unless explicitly sponsored in a published call',
    accentColor: 'text-teal-400',
    borderClass: 'border-teal-500/25 bg-teal-500/5',
  },
  {
    number: '03',
    id: 'internships',
    title: 'Internship Program',
    shortTagline: 'Supervised academic and applied environmental research.',
    route: '/research-opportunities/internships',
    actionType: 'dedicated_program',
    eligibilitySummary: 'Undergraduate & postgraduate students (individual or university-nominated)',
    durationSummary: '4–24 weeks (standard term 4–12 weeks)',
    fundingDisclosure: 'Academic placement; university credit subject exclusively to home university approval',
    accentColor: 'text-cyan-400',
    borderClass: 'border-cyan-500/25 bg-cyan-500/5',
  },
  {
    number: '04',
    id: 'scholarships',
    title: 'Scholarship Program',
    shortTagline: 'Financial support for eligible academic research aligned with KEW.',
    route: '/research-opportunities/scholarships',
    actionType: 'dedicated_program',
    eligibilitySummary: 'Students enrolled in recognized academic programs aligned with KEW priorities',
    durationSummary: '6–24 months',
    fundingDisclosure: 'Subject strictly to confirmed philanthropic/CSR sponsorship; no unfunded awards advertised',
    accentColor: 'text-amber-400',
    borderClass: 'border-amber-500/25 bg-amber-500/5',
  },
  {
    number: '05',
    id: 'fellowships',
    title: 'Fellowship Program',
    shortTagline: 'Advanced scientific research and specialized investigations.',
    route: '/research-opportunities/fellowships',
    actionType: 'dedicated_program',
    eligibilitySummary: 'Postgraduates, doctoral candidates, postdoctoral scholars, senior scientists & visiting faculty',
    durationSummary: '1–24 months across 6 internal KEW tiers',
    fundingDisclosure: 'Internal KEW classification; funded stipends activated only upon confirmed sponsorship',
    accentColor: 'text-purple-400',
    borderClass: 'border-purple-500/25 bg-purple-500/5',
  },
  {
    number: '06',
    id: 'associateships',
    title: 'Research Associateship',
    shortTagline: 'Faculty, independent researchers, doctoral and institutional collaboration.',
    route: '/research-opportunities/associateships',
    actionType: 'dedicated_program',
    eligibilitySummary: 'Faculty members, doctoral/postdoctoral scholars & independent scientists',
    durationSummary: '3–36 months, renewable',
    fundingDisclosure: 'Honorary / collaborative scientific appointment (non-salaried)',
    accentColor: 'text-sky-400',
    borderClass: 'border-sky-500/25 bg-sky-500/5',
  },
  {
    number: '07',
    id: 'citizen-science',
    title: 'Citizen Science Network',
    shortTagline: 'Community-based environmental observations.',
    route: '/citizen-science',
    actionType: 'existing_system',
    eligibilitySummary: 'Residents, educators, students, community groups & nature observers',
    durationSummary: 'Continuous voluntary participation',
    fundingDisclosure: 'Voluntary public-science network (existing KEW module)',
    accentColor: 'text-lime-400',
    borderClass: 'border-lime-500/25 bg-lime-500/5',
  },
  {
    number: '08',
    id: 'university-partnerships',
    title: 'University Partnerships',
    shortTagline: 'Joint research, academic supervision and institutional cooperation.',
    route: '/become-research-partner',
    actionType: 'existing_system',
    eligibilitySummary: 'Universities, colleges, research institutes, academic departments & laboratories',
    durationSummary: '1–5 years, renewable agreement',
    fundingDisclosure: 'Shared scientific collaboration subject to formal MoU / LoI / DSA',
    accentColor: 'text-indigo-400',
    borderClass: 'border-indigo-500/25 bg-indigo-500/5',
  },
  {
    number: '09',
    id: 'field-observation-portal',
    title: 'Field Observation Portal',
    shortTagline: 'Georeferenced measurements, evidence and scientific validation.',
    route: '/submit-observation',
    actionType: 'existing_system',
    eligibilitySummary: 'Registered contributors, authorized researchers, university teams & field partners',
    durationSummary: 'Per-observation / assignment-linked intake',
    fundingDisclosure: 'Open scientific telemetry & ground-truth evidence portal (supports assignment codes)',
    accentColor: 'text-orange-400',
    borderClass: 'border-orange-500/25 bg-orange-500/5',
  },
  {
    number: '10',
    id: 'projects',
    title: 'Research Opportunities',
    shortTagline: 'Open research projects, proposed studies and calls for applications.',
    route: '/research-opportunities/projects',
    actionType: 'assignment_registry',
    eligibilitySummary: 'Qualified individuals, faculty-supervised students & institutional teams',
    durationSummary: 'Assignment-specific (4 weeks – 12 months)',
    fundingDisclosure: 'Funding status explicitly published on every dossier before intake',
    accentColor: 'text-rose-400',
    borderClass: 'border-rose-500/25 bg-rose-500/5',
  },
] as const;

export interface DetailedProgramSpec {
  slug: ResearchProgramSlug;
  code: string;
  number: string;
  title: string;
  subtitle: string;
  secretariatLeadDesk: string;
  overview: string;
  requirementsTable: ReadonlyArray<{ category: string; requirement: string }>;
  scopeHeading: string;
  scopeItems: readonly string[];
  expectedDeliverables: readonly string[];
  governanceAndDisclosures: readonly string[];
  fellowshipTiers?: ReadonlyArray<{
    id: FellowshipTierId;
    category: string;
    eligibility: string;
    proposedDuration: string;
  }>;
}

export const DETAILED_PROGRAM_SPECS: Record<ResearchProgramSlug, DetailedProgramSpec> = {
  'field-research': {
    slug: 'field-research',
    code: 'KEW-RCB-PRG-01',
    number: '01',
    title: 'Scientific Field Research Program',
    subtitle: 'Empirical Ground-Truthing, Baseline Surveys & Environmental Model Calibration Across the Western Himalayas',
    secretariatLeadDesk: 'Secretariat for Field Research & Citizen Science Programmes',
    overview:
      'Connects institutions, faculty members, independent scientists, and faculty-supervised student researchers with empirical field validation priorities that calibrate satellite imagery, hydrological routing, cryosphere snowpack estimates, and biodiversity habitat envelopes across Kashmir EcoWatch.',
    requirementsTable: [
      { category: 'Eligibility', requirement: 'Institutions, faculty members, scientists, independent researchers, and faculty-supervised university students' },
      { category: 'Minimum Qualification', requirement: 'Demonstrated disciplinary field experience or documented academic faculty supervision' },
      { category: 'Duration', requirement: '1 week to 24 months (project- and season-specific)' },
      { category: 'Participation Mode', requirement: 'Individual researcher or institutional field team; field-based or hybrid GIS-field' },
      { category: 'Funding Status', requirement: 'Self-supported, home-institution funded, or project-sponsored where a funded call is explicitly published' },
      { category: 'School Students Safeguard', requirement: 'Primary and secondary school cohorts (<18) participate exclusively via the Outdoor Classroom framework' },
    ],
    scopeHeading: 'Scientific Field Research Scope',
    scopeItems: [
      'Satellite imagery ground-truthing (Sentinel-2, Landsat 8/9, MODIS/VIIRS land-cover and spectral index verification)',
      'Environmental baseline surveys across lakes, wetlands, karst springs, river reaches, and alpine catchments',
      'Calibrated in-situ field measurements (snow depth, water physicochemical parameters, soil profiles, air quality comparisons)',
      'Public monitoring station metadata cross-checking and spatial coordinate verification',
      'Taxonomic ecological inventories with >=10 km coordinate masking for poaching-sensitive species',
      'Safe post-event hazard occurrence documentation (flood high-water marks, cut-slope debris-flow scar inventories)',
      'Empirical calibration datasets for gridded NWP and hydrological screening models',
    ],
    expectedDeliverables: [
      'Georeferenced WGS84 field observations submitted with assignment reference codes',
      'Structured scientific datasets (CSV, GeoJSON, GeoTIFF, or Darwin Core) with instrument calibration logs',
      'Reproducible methodology and measurement uncertainty documentation',
      'Desk-reviewed technical validation report eligible for CC BY-NC 4.0 attribution',
    ],
    governanceAndDisclosures: [
      'All fieldwork must comply strictly with applicable local administrative permissions, forest/wildlife department entry permits, and seasonal mountain safety advisories.',
      'KEW does not authorize entry into restricted border zones, active avalanche/landslide hazard corridors, or core wildlife sanctuaries without statutory permits.',
      'Approved contributors retain primary authorship credit while licensing accepted syntheses under CC BY-NC 4.0 unless governed by a custom institutional Data Sharing Agreement.',
    ],
  },
  apprenticeships: {
    slug: 'apprenticeships',
    code: 'KEW-RCB-PRG-02',
    number: '02',
    title: 'Scientific & Geospatial Apprenticeship Program',
    subtitle: 'Applied Training in Field Instrumentation, GPS/GIS Mapping, Remote Sensing & Environmental Data Processing',
    secretariatLeadDesk: 'Secretariat for Field Research & Citizen Science Programmes',
    overview:
      'Designed for diploma holders, polytechnic/technical trainees, and undergraduate students seeking structured hands-on competency in environmental data collection, geospatial analytics, quality assurance, and supervised field protocols.',
    requirementsTable: [
      { category: 'Eligibility', requirement: 'Diploma holders, technical institute trainees, and undergraduate students' },
      { category: 'Age & Safety Rule', requirement: '18 years or older required for any independent field assignment; minors remain in school-supervised Outdoor Classroom programs' },
      { category: 'Duration', requirement: '3–12 months (standard foundational cohort: 3–6 months)' },
      { category: 'Mode', requirement: 'Remote geospatial/data workbench, hybrid, or supervised local field placement' },
      { category: 'Funding Arrangement', requirement: 'Unfunded skill-development placement unless explicitly backed by an announced institutional or CSR sponsorship' },
      { category: 'Equipment Policy', requirement: 'KEW provides digital GIS workflows, open satellite pipelines, and field sheets; physical instruments are provided only where an institutional host agreement exists' },
    ],
    scopeHeading: 'Core Technical Training Areas',
    scopeItems: [
      'GNSS/GPS waypoint collection, WGS84 coordinate hygiene, and spatial uncertainty logging',
      'QGIS and cloud remote sensing workflows (Sentinel-2 / Landsat spectral indices and land-cover digitization)',
      'Standardized environmental sampling protocols (water grab-sample hygiene, Secchi transparency, quadrat layout)',
      'Instrument calibration record-keeping and sensor QA/QC outlier detection',
      'Structured field documentation, geotagged photographic evidence protocols, and EXIF integrity',
      'Environmental dataset cleaning, Darwin Core / ISO 19115 schema mapping, and reproducible archiving',
    ],
    expectedDeliverables: [
      'Verified portfolio of cleaned geospatial layers or supervised field observation logs',
      'Instrument & methodology competency logbook reviewed by an assigned mentor or faculty supervisor',
      'Verifiable KEW Apprenticeship Completion & Competency Record upon validated output acceptance',
    ],
    governanceAndDisclosures: [
      'An apprenticeship is a non-employment educational training placement and does not constitute a contract of employment or guarantee future hiring.',
      'Remote geospatial tracks are available across all 5 Western Himalayan subregions and diaspora locations without requiring travel.',
    ],
  },
  internships: {
    slug: 'internships',
    code: 'KEW-RCB-PRG-03',
    number: '03',
    title: 'Academic & Applied Research Internship Program',
    subtitle: 'Short-Term Supervised Research Placements & Dissertation Alignment for Undergraduate and Postgraduate Students',
    secretariatLeadDesk: 'Secretariat for Field Research & Citizen Science Programmes · Secretariat for Education & Academic Outreach',
    overview:
      'Provides structured 4-to-24-week academic research placements enabling undergraduate and postgraduate students across science, engineering, GIS, planning, law, and environmental studies to execute thesis modules, remote sensing analyses, or ground-truthing investigations.',
    requirementsTable: [
      { category: 'Eligibility', requirement: 'Enrolled undergraduate and postgraduate students at recognized universities or colleges' },
      { category: 'Academic Streams', requirement: 'Environmental science, earth sciences, hydrology, forestry, botany/zoology, civil/environmental engineering, GIS/CS, urban planning, environmental law, or ecological economics' },
      { category: 'Duration', requirement: '4–24 weeks (standard semester/summer placement: 4–12 weeks)' },
      { category: 'Participation Pathway', requirement: 'Individual student application (with faculty reference) or formal university-nominated cohort' },
      { category: 'Academic Credit', requirement: 'Subject exclusively to prior written approval by the student’s home university or department' },
      { category: 'Funding Status', requirement: 'Non-stipendiary academic internship unless a funded internship call is separately published' },
    ],
    scopeHeading: 'Internship Research & Analytical Scope',
    scopeItems: [
      'Focused academic research projects aligned with one of KEW’s 15 scientific divisions',
      'B.Sc. / M.Sc. / B.Tech. / M.Tech. / LL.M. dissertation and capstone data-synthesis support',
      'Multi-temporal satellite remote sensing and GIS spatial validation studies',
      'Safe local ground-truthing assignments (wetland condition, urban airshed logs, springshed inventories)',
      'Scientific database curation, statutory EIA / CAG audit corroboration, and metadata standardization',
      'Preparation of peer-reviewed style technical reports and open-data documentation',
    ],
    expectedDeliverables: [
      'Supervised research technical report or dissertation chapter with transparent provenance citations',
      'Validated dataset or spatial verification contribution passing KEW’s scientific review rubric',
      'Documented Internship Completion Certificate recording verified project title, duration, and reviewing desk',
    ],
    governanceAndDisclosures: [
      'KEW does not award academic degrees or university credits directly; students seeking credit must secure home-department endorsement prior to activation.',
      'Students may retain full thesis copyright required by their university while depositing agreed non-confidential validation datasets.',
    ],
  },
  scholarships: {
    slug: 'scholarships',
    code: 'KEW-RCB-PRG-04',
    number: '04',
    title: 'Environmental Research Scholarship Program',
    subtitle: 'Sponsorship-Gated Financial Support for Student Fieldwork, Laboratory Diagnostics & Academic Research',
    secretariatLeadDesk: 'Secretariat for Research Coordination & Institutional Documentation',
    overview:
      'Establishes the transparent governance, merit evaluation, and expense-support framework through which confirmed philanthropic and CSR sponsorships fund enrolled university students conducting empirical Western Himalayan environmental research.',
    requirementsTable: [
      { category: 'Eligibility', requirement: 'Students actively enrolled in recognized undergraduate, postgraduate, or doctoral programs conducting KEW-aligned research' },
      { category: 'Evaluation Priority', requirement: 'Scientific alignment with KEW ground-truthing needs (30%), methodological rigor (20%), data contribution (20%), merit, and applicable financial-need criteria per call' },
      { category: 'Duration', requirement: '6–24 months (tied to academic research milestones)' },
      { category: 'Funding Gate', requirement: 'Strictly subject to confirmed philanthropic or CSR sponsorship — zero unfunded scholarship awards are advertised as active' },
      { category: 'Current Call Status', requirement: 'Framework Established · Awaiting Confirmed Sponsorship Call (Expressions of research interest & CSR sponsorship inquiries open)' },
      { category: 'Selection Process', requirement: 'Competitive, conflict-of-interest-screened, documented review against published call criteria' },
    ],
    scopeHeading: 'Eligible Research Support Categories (When a Funded Call is Active)',
    scopeItems: [
      'Approved research-related educational and thesis registration expenses',
      'Documented local fieldwork logistics and safe seasonal sampling expenses',
      'Accredited water, soil, and environmental laboratory analytical testing fees',
      'Calibrated portable field measurement instruments and sensor consumables',
      'Primary data collection, archival acquisition, and statistical/GIS computing workflows',
      'Pre-approved regional academic research travel within statutory safety guidelines',
    ],
    expectedDeliverables: [
      'Milestone-gated scientific progress reports and itemized utilization documentation (for funded scholars)',
      'Open-science validation dataset and reproducible methodology dossier deposited with KEW',
      'Final research monograph or dissertation synthesis acknowledging philanthropic sponsorship covenant',
    ],
    governanceAndDisclosures: [
      'Current Funding Disclosure: No cash scholarship call is currently open for disbursement. Each funded call will separately publish exact award amounts, number of awards, eligibility rules, and disbursement conditions once funds are committed.',
      'Under KEW’s Scientific Independence Covenant, philanthropic or CSR sponsors exercise zero editorial control over research findings or environmental conclusions.',
    ],
  },
  fellowships: {
    slug: 'fellowships',
    code: 'KEW-RCB-PRG-05',
    number: '05',
    title: 'Scientific Research Fellowship Program',
    subtitle: 'Six-Tier Internal KEW Research Classification Spanning Student, Doctoral, Postdoctoral, Senior & Visiting Scholars',
    secretariatLeadDesk: 'Secretariat for Research Coordination & Institutional Documentation',
    overview:
      'Provides structured research appointments for advanced environmental investigations, model validation, interdisciplinary syntheses, and methodological development aligned with the Western Himalayan Environmental Leadership Agenda (2027–2035).',
    requirementsTable: [
      { category: 'Program Classification', requirement: 'Internal Kashmir EcoWatch scientific program classification (non-statutory, non-degree)' },
      { category: 'Duration Range', requirement: '1 to 24 months depending on fellowship tier and approved research charter' },
      { category: 'Appointment Mode', requirement: 'Honorary / institutionally supported collaborative fellowship, or sponsored stipendiary fellowship when backed by a published funded call' },
      { category: 'Current Funding Status', requirement: 'Honorary & Institution-Supported Track Open for Alignment · Stipendiary Calls Pending Confirmed Endowment/Sponsorship' },
      { category: 'ORCID Requirement', requirement: 'Live verified ORCID iD and signed conflict-of-interest & consent disclosure required before public profile listing' },
    ],
    fellowshipTiers: [
      {
        id: 'student-research',
        category: 'Student Research Fellowship',
        eligibility: 'Advanced undergraduate or postgraduate researcher with faculty endorsement',
        proposedDuration: '3–6 months',
      },
      {
        id: 'junior-research',
        category: 'Junior Research Fellowship (KEW-JRF)',
        eligibility: 'Postgraduate degree holders and early-stage doctoral scholars',
        proposedDuration: '6–12 months',
      },
      {
        id: 'doctoral-research',
        category: 'Doctoral Research Fellowship',
        eligibility: 'Enrolled Ph.D. candidates working on Western Himalayan environmental dissertations',
        proposedDuration: '6–24 months',
      },
      {
        id: 'postdoctoral',
        category: 'Postdoctoral Research Fellowship',
        eligibility: 'Ph.D. holders in earth, atmospheric, ecological, hydrological, or environmental legal sciences',
        proposedDuration: '12–24 months',
      },
      {
        id: 'senior-research',
        category: 'Senior Research Fellowship (KEW-SRF)',
        eligibility: 'Experienced scientists and retired subject-matter specialists with peer-reviewed track records',
        proposedDuration: '12–24 months',
      },
      {
        id: 'visiting-research',
        category: 'Visiting Research Fellowship',
        eligibility: 'University faculty and established international or regional researchers on sabbatical/exchange',
        proposedDuration: '1–12 months',
      },
    ],
    scopeHeading: 'Fellowship Scientific Scope',
    scopeItems: [
      'Advanced empirical and modelling investigations across cryosphere, hydrology, biodiversity, airsheds, and geohazards',
      'Development and calibration of open validation protocols for satellite and NWP screening pipelines',
      'Interdisciplinary 24-section KEW-EIAI environmental investigation and sectoral EIA syntheses',
      'Statistical uncertainty quantification and ground-truth corroboration of historical baselines',
      'Co-authored peer-reviewed monographs, open reference datasets, and scientific symposium presentations',
    ],
    expectedDeliverables: [
      'Peer-reviewed quality research paper, monograph chapter, or technical methodology standard',
      'Verified ground-truth or calibration dataset integrated into KEW’s open scientific repository',
      'Public scientific seminar or symposium presentation via KEW’s Virtual Scientific Hall',
    ],
    governanceAndDisclosures: [
      'Mandatory Non-Equivalence Notice: KEW Fellowship titles (including Junior and Senior Research Fellowships) are internal Kashmir EcoWatch program classifications. They do not imply equivalence to UGC, CSIR, DST, NSF, or university-accredited government fellowships, nor do they constitute salaried employment.',
      'Stipendiary support is offered only when an explicitly funded fellowship call with committed funds is published.',
    ],
  },
  associateships: {
    slug: 'associateships',
    code: 'KEW-RCB-PRG-06',
    number: '06',
    title: 'Research Associateship Program',
    subtitle: 'Long-Term Scientific Collaboration & Student Co-Supervision for University Faculty and Independent Scientists',
    secretariatLeadDesk: 'Secretariat for Research Coordination & Institutional Documentation · Office of the Executive Secretary-General',
    overview:
      'Designed specifically for university faculty members, doctoral/postdoctoral scholars, retired specialists, and independent scientists—especially faculty who already supervise student dissertations on Western Himalayan environmental systems and wish to align ongoing research with KEW datasets and validation workflows.',
    requirementsTable: [
      { category: 'Eligibility', requirement: 'University/college faculty, independent scientists, postdoctoral scholars, doctoral researchers, and retired domain specialists' },
      { category: 'Appointment Term', requirement: '6–36 months (minimum 3-month scoping option), renewable upon mutual review' },
      { category: 'Collaboration Mode', requirement: 'Remote scientific collaboration, field-based co-supervision, or departmental/institutional linkage' },
      { category: 'Verification Gate', requirement: 'Verified ORCID iD, institutional/academic credentials, and signed written consent required for public directory attribution' },
      { category: 'Financial Nature', requirement: 'Honorary collaborative scientific appointment; eligible for joint external grant proposals' },
    ],
    scopeHeading: 'Faculty & Associate Collaboration Areas',
    scopeItems: [
      'Joint scientific research projects uniting faculty research groups with KEW analytical workstreams',
      'Academic co-supervision of undergraduate, master’s, and doctoral students undertaking KEW ground-truthing',
      'Specialist peer validation of community observations, taxonomic records, and hazard dossiers',
      'Collaborative external research grant and philanthropic proposal development',
      'Establishment of regional field measurement standards and quality-assurance rubrics',
      'Co-authored scientific publications, open monographs, and conference track leadership',
      'Department- and university-level academic liaison with the Executive Secretariat',
    ],
    expectedDeliverables: [
      'Agreed annual research collaboration or student-supervision scope',
      'Expert validation reviews, co-authored scientific syntheses, or supervised student ground-truthing datasets',
      'Optional ORCID-verified attribution on KEW thematic review desks (subject to signed consent)',
    ],
    governanceAndDisclosures: [
      'Faculty Research Autonomy: Associates retain full academic freedom and never need to abandon existing university research agendas; Bring Your Research enables seamless alignment of ongoing academic studies.',
      'Individual faculty associateships operate in personal scholarly capacity unless a formal institutional MoU is executed by the university.',
    ],
  },
};

export interface ScientificAlignmentDomain {
  id: string;
  portfolioName: string;
  scientificArea: string;
  groundTruthingPriority: string;
  linkedModuleRoute: string;
  linkedModuleLabel: string;
  thematicDeskCode: string;
}

export const SCIENTIFIC_ALIGNMENT_DOMAINS_15: readonly ScientificAlignmentDomain[] = [
  {
    id: 'atmospheric-science',
    portfolioName: 'Atmospheric Sciences',
    scientificArea: 'Atmospheric science',
    groundTruthingPriority: 'Rainfall, snowfall, temperature extremes, and multi-model NWP weather validation',
    linkedModuleRoute: '/hazard-intelligence/atmospheric-systems/western-disturbances',
    linkedModuleLabel: 'Western Disturbances & Atmospheric Systems',
    thematicDeskCode: 'D-CEW',
  },
  {
    id: 'cryosphere',
    portfolioName: 'Cryosphere',
    scientificArea: 'Cryosphere',
    groundTruthingPriority: 'Snow depth, snowline elevation, glacier terminus observations, and satellite snow-cover classification',
    linkedModuleRoute: '/water-systems/glaciers',
    linkedModuleLabel: 'Glaciers & Cryosphere Watch',
    thematicDeskCode: 'D-GCR',
  },
  {
    id: 'hydrology',
    portfolioName: 'Water Systems (Hydrology)',
    scientificArea: 'Hydrology',
    groundTruthingPriority: 'River stage levels, spring discharge rates, and flood inundation boundary verification',
    linkedModuleRoute: '/water-systems/rivers',
    linkedModuleLabel: 'Rivers, Springs & Flood Baselines',
    thematicDeskCode: 'D-HFF',
  },
  {
    id: 'limnology',
    portfolioName: 'Water Systems (Limnology)',
    scientificArea: 'Limnology',
    groundTruthingPriority: 'Lake and wetland physicochemical water quality, Secchi depth, trophic status, and macrophyte mapping',
    linkedModuleRoute: '/water-systems/lakes',
    linkedModuleLabel: 'Lakes, Wetlands & Water Quality',
    thematicDeskCode: 'D-WQL',
  },
  {
    id: 'forest-science',
    portfolioName: 'Forestry',
    scientificArea: 'Forest science',
    groundTruthingPriority: 'Forest species composition, canopy cover density, regeneration, and thermal fire-scar verification',
    linkedModuleRoute: '/biodiversity/forest-ecosystems',
    linkedModuleLabel: 'Forest Ecosystems & Fire Watch',
    thematicDeskCode: 'D-FEFD',
  },
  {
    id: 'biodiversity',
    portfolioName: 'Biodiversity',
    scientificArea: 'Biodiversity',
    groundTruthingPriority: 'Taxonomic species records, phenology logs, and bioclimatic habitat envelope verification (>=10 km sensitivity masking)',
    linkedModuleRoute: '/biodiversity',
    linkedModuleLabel: 'Biodiversity Intelligence',
    thematicDeskCode: 'D-PASC',
  },
  {
    id: 'protected-areas',
    portfolioName: 'Protected Areas',
    scientificArea: 'Protected areas',
    groundTruthingPriority: 'Habitat condition, buffer-zone pressures, avian wetland occupancy, and conservation boundary observations',
    linkedModuleRoute: '/protected-network',
    linkedModuleLabel: 'Protected Areas & Ramsar Network',
    thematicDeskCode: 'D-WAH',
  },
  {
    id: 'geomorphology',
    portfolioName: 'Hazard Intelligence (Geomorphology)',
    scientificArea: 'Geomorphology',
    groundTruthingPriority: 'Karewa erosion, cut-slope instability, landslide scar inventories, and terrain susceptibility validation',
    linkedModuleRoute: '/hazard-intelligence/dashboards',
    linkedModuleLabel: 'Hazard Intelligence & Slope Stability',
    thematicDeskCode: 'D-GHT',
  },
  {
    id: 'disaster-science',
    portfolioName: 'Hazard Intelligence (DRR)',
    scientificArea: 'Disaster science',
    groundTruthingPriority: 'Safe post-event multi-hazard documentation, lifeline exposure mapping, and community resilience indicators',
    linkedModuleRoute: '/hazard-intelligence/dashboards',
    linkedModuleLabel: 'Multi-Hazard & Lifeline Resilience',
    thematicDeskCode: 'D-DRR',
  },
  {
    id: 'air-quality',
    portfolioName: 'Environmental Monitoring (Air)',
    scientificArea: 'Air quality',
    groundTruthingPriority: 'Calibrated local PM2.5/PM10 measurements and winter thermal-inversion CAMS model comparison',
    linkedModuleRoute: '/dashboards/air-quality',
    linkedModuleLabel: 'Air Quality & Inversion Observatory',
    thematicDeskCode: 'D-ASAQ',
  },
  {
    id: 'agriculture',
    portfolioName: 'Agriculture',
    scientificArea: 'Agriculture',
    groundTruthingPriority: 'Temperate orchard phenology, saffron Karewa land-use shifts, and crop classification validation',
    linkedModuleRoute: '/earth-human-impact',
    linkedModuleLabel: 'Agro-Ecology & Land-Use Systems',
    thematicDeskCode: 'D-AESH',
  },
  {
    id: 'soil-science',
    portfolioName: 'Soil Systems',
    scientificArea: 'Soil science',
    groundTruthingPriority: 'Soil organic carbon, nutrient profiles, terrace erosion, and agrochemical runoff indicators',
    linkedModuleRoute: '/environmental-monitoring/dashboards',
    linkedModuleLabel: 'Environmental Monitoring & Soil Health',
    thematicDeskCode: 'D-AESH',
  },
  {
    id: 'earth-observation',
    portfolioName: 'Remote Sensing & GIS',
    scientificArea: 'Earth observation',
    groundTruthingPriority: 'Land-cover classification confusion-matrix accuracy and multi-spectral satellite product validation',
    linkedModuleRoute: '/earth-human-impact/change-detection-observatory',
    linkedModuleLabel: 'Change Detection & GIS Atlas',
    thematicDeskCode: 'D-SARS',
  },
  {
    id: 'environmental-engineering',
    portfolioName: 'Sectoral EIA & Engineering',
    scientificArea: 'Environmental engineering',
    groundTruthingPriority: 'Municipal water intake, wastewater/STP outfall diagnostics, solid-waste sites, and EIA baseline verification',
    linkedModuleRoute: '/sectoral-eia',
    linkedModuleLabel: 'Sectoral EIA & Infrastructure',
    thematicDeskCode: 'D-CIR',
  },
  {
    id: 'environmental-governance',
    portfolioName: 'Environmental Governance',
    scientificArea: 'Environmental governance',
    groundTruthingPriority: 'Documentary and ground corroboration of statutory compliance, restoration outcomes, and public audit matrices',
    linkedModuleRoute: '/environmental-investigations/accountability',
    linkedModuleLabel: 'Environmental Accountability & PIL',
    thematicDeskCode: 'D-CA',
  },
] as const;

export interface ResearchAssignmentDossier {
  code: string;
  slug: string;
  statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured';
  opportunityCategory:
    | 'Field Research Assignment'
    | 'Internship Project'
    | 'Scholarship Call Blueprint'
    | 'Research Fellowship Blueprint'
    | 'Faculty Collaboration'
    | 'Doctoral Research Support'
    | 'Institutional Research';
  title: string;
  scientificDivision: string;
  domainId: string;
  relevantKewModuleLabel: string;
  relevantKewModuleRoute: string;
  geographicStudyArea: string;
  subregion: string;
  problemAndObjectives: string;
  eligibleApplicants: string;
  requiredQualifications: string;
  methodology: string;
  requiredInstrumentsAndDatasets: string;
  expectedDuration: string;
  participationMode: string;
  supervisionRequirements: string;
  permissionsAndSafetyConditions: string;
  fundingAndExpenseStatus: string;
  expectedDeliverables: readonly string[];
  applicationWindowStatus: string;
  evaluationCriteriaSummary: string;
}

export const PROPOSED_RESEARCH_ASSIGNMENTS: readonly ResearchAssignmentDossier[] = [
  {
    code: 'KEW-RCB-CRYO-001',
    slug: 'kew-rcb-cryo-001',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Field Research Assignment',
    title: 'Satellite Snow-Cover & Ground Snow-Depth Validation',
    scientificDivision: 'Cryosphere & Atmospheric Science',
    domainId: 'cryosphere',
    relevantKewModuleLabel: 'Western Disturbances & Cryosphere Watch',
    relevantKewModuleRoute: '/hazard-intelligence/atmospheric-systems/western-disturbances',
    geographicStudyArea: 'Sonamarg / Sindh Valley accessible road-corridor benchmarks (Kashmir Valley)',
    subregion: 'Kashmir Valley',
    problemAndObjectives:
      'Compare safely collected local snow-depth measurements at accessible valley-margin and road-corridor stakes with Sentinel-2 / MODIS fractional snow-cover and multi-model NWP (ECMWF/GFS/ICON) snowfall water-equivalent grids to quantify sub-grid elevation discrepancies.',
    eligibleApplicants: 'Geography, environmental science, GIS, earth science, and glaciology researchers or faculty-supervised postgraduate cohorts',
    requiredQualifications:
      'Training in winter field measurement hygiene, WGS84 GPS logging, and basic raster GIS comparison; undergraduate students require named faculty field supervision.',
    methodology:
      'Fixed-location graduated snow-probe depth measurements (minimum 3 replicate points per plot) paired with timestamped geotagged photographs, air temperature, and cloud-free Sentinel-2 NDSI scene comparison.',
    requiredInstrumentsAndDatasets:
      'Graduated snow ruler/probe, GNSS/smartphone GPS, thermometer, camera; upstream Sentinel-2 L2A & KEW Western Disturbance NWP archive grids.',
    expectedDuration: '8–12 weeks (winter accumulation / spring melt window)',
    participationMode: 'Approved safe-access field sites + remote GIS analysis (University-supervised or qualified researcher)',
    supervisionRequirements:
      'Faculty supervisor sign-off mandatory for student teams; alignment review by Cryosphere & Atmospheric Science Desk.',
    permissionsAndSafetyConditions:
      'Strictly restricted to safe, publicly accessible valley/town/roadside sites outside avalanche runout zones and restricted security areas. Zero backcountry avalanche-terrain entry permitted.',
    fundingAndExpenseStatus:
      'Not yet secured — currently open only for self-supported academic dissertations or institutionally supported faculty-student field courses.',
    expectedDeliverables: [
      'Georeferenced snow-depth measurement table (CSV/GeoJSON) with replicate uncertainty bounds',
      'Timestamped photographic & instrument calibration metadata dossier',
      'Satellite snow-cover vs. ground measurement comparison summary & technical validation report',
    ],
    applicationWindowStatus: 'Rolling Expression of Academic Alignment (Unfunded / Institution-Supported)',
    evaluationCriteriaSummary: '100-point KEW scientific rubric (30% alignment, 20% methodology, 20% ground-truth value, 10% qualifications, 10% safety/feasibility, 10% outcomes).',
  },
  {
    code: 'KEW-RCB-HYD-002',
    slug: 'kew-rcb-hyd-002',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Internship Project',
    title: 'Satellite-Derived River Flood Extent & High-Water Mark Verification',
    scientificDivision: 'Hydrology & Flood Forecasting',
    domainId: 'hydrology',
    relevantKewModuleLabel: 'Rivers & Flood Risk Screening',
    relevantKewModuleRoute: '/water-systems/flood-risk',
    geographicStudyArea: 'Jhelum, Chenab, Lidder, Sindh, or Poonch tributary floodplains',
    subregion: 'Kashmir Valley / Jammu',
    problemAndObjectives:
      'Validate Sentinel-1 SAR water-extent masks and Copernicus GloFAS return-period floodplain envelopes against documented historical high-water marks, bridge pier gauges, and safe post-event terrace boundaries.',
    eligibleApplicants: 'Undergraduate and postgraduate civil engineering, hydrology, geography, and geoinformatics interns',
    requiredQualifications: 'Coursework in hydrology or GIS; familiarity with SAR/optical water indices (NDWI/MNDWI) and DEM cross-sections.',
    methodology:
      'Safe dry-weather post-event GPS surveying of historical flood marks and riparian terrace boundaries cross-checked against Sentinel-1 SAR backscatter flood footprints.',
    requiredInstrumentsAndDatasets:
      'GNSS/GPS receiver, laser rangefinder or measuring tape, QGIS/Google Earth Engine, Sentinel-1 GRD archive, and public CWC/I&FC historical benchmarks.',
    expectedDuration: '6–12 weeks',
    participationMode: 'Hybrid GIS analysis & safe dry-condition riparian benchmark survey',
    supervisionRequirements: 'Academic department internship supervisor + KEW Hydrology Desk methodological check.',
    permissionsAndSafetyConditions:
      'Zero measurements permitted during active flood warnings or along unstable riverbanks; strictly dry-weather post-event landmark documentation.',
    fundingAndExpenseStatus: 'Not yet secured — open for academic credit/dissertation alignment (subject to home university approval).',
    expectedDeliverables: [
      'Georeferenced high-water mark & riparian boundary validation dataset',
      'Confusion-matrix accuracy assessment of satellite flood masks',
      'Supervised internship technical validation report',
    ],
    applicationWindowStatus: 'Rolling Academic Internship Alignment (Unfunded)',
    evaluationCriteriaSummary: '100-point KEW scientific rubric with mandatory dry-weather riverbank safety attestation.',
  },
  {
    code: 'KEW-RCB-LIM-003',
    slug: 'kew-rcb-lim-003',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Scholarship Call Blueprint',
    title: 'Wetland Trophic State, Macrophyte Encroachment & Springshed Baseline Study',
    scientificDivision: 'Water Quality & Limnology · Wetland & Avian Habitats',
    domainId: 'limnology',
    relevantKewModuleLabel: 'Lakes, Wetlands & NWIA Baselines',
    relevantKewModuleRoute: '/water-systems/wetlands',
    geographicStudyArea: 'Designated Ramsar & NWIA wetlands across Kashmir Valley, Jammu & Ladakh',
    subregion: 'Kashmir Valley / Jammu / Ladakh',
    problemAndObjectives:
      'Pair seasonal surface-water physicochemical measurements (pH, DO, EC, Secchi transparency, nutrients) with Sentinel-2 NDCI/NDWI retrievals to calibrate optical eutrophication screening across Himalayan wetlands.',
    eligibleApplicants: 'M.Sc. and Ph.D. students in environmental science, limnology, aquatic ecology, or chemistry at recognized universities',
    requiredQualifications: 'Access to departmental water-testing laboratory or calibrated multiparameter probes under faculty mentorship.',
    methodology:
      'Monthly or seasonal shore/approved-transect sampling synchronized within +/-48 hours of Sentinel-2 overpass, adhering to APHA standard water examination protocols.',
    requiredInstrumentsAndDatasets:
      'Calibrated pH/DO/EC probe, Secchi disk, university lab analytical support, Sentinel-2 L2A spectral archive.',
    expectedDuration: '6–12 months',
    participationMode: 'University-laboratory anchored field & remote-sensing study',
    supervisionRequirements: 'University thesis supervisor + KEW Water Quality & Limnology Desk review.',
    permissionsAndSafetyConditions:
      'Requires statutory Wildlife Protection Department permit prior to sampling inside notified Wetland Conservation Reserves or Ramsar sites.',
    fundingAndExpenseStatus:
      'Not yet secured — blueprint prepared for CSR/philanthropic sponsorship; open currently for self/university-funded thesis collaboration.',
    expectedDeliverables: [
      'Synchronized in-situ vs. Sentinel-2 spectral water-quality calibration dataset',
      'Calibration & QA/QC laboratory blanks documentation',
      'Peer-reviewable limnological baseline report',
    ],
    applicationWindowStatus: 'Open for University Thesis Alignment · Sponsored Scholarship Call Inactive Pending Funding',
    evaluationCriteriaSummary: '100-point KEW scientific rubric; separate financial/merit rules will be published if sponsored funds are committed.',
  },
  {
    code: 'KEW-RCB-GEO-004',
    slug: 'kew-rcb-geo-004',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Doctoral Research Support',
    title: 'Land-Use Change, Cut-Slope Geomorphology & Landslide Susceptibility Validation',
    scientificDivision: 'Geo-Hazards & Tectonics · Spatial Analysis & Remote Sensing',
    domainId: 'geomorphology',
    relevantKewModuleLabel: 'Landslides & Highway Corridor Risk',
    relevantKewModuleRoute: '/hazard-intelligence/dashboards',
    geographicStudyArea: 'NH-44 Ramban–Banihal, Mughal Road, Chenab, Jhelum, or Neelum valley corridors',
    subregion: 'Jammu / Kashmir Valley / Azad Jammu & Kashmir',
    problemAndObjectives:
      'Compile multi-temporal landslide scar inventories from optical/InSAR imagery and safe roadside observations to test slope-susceptibility (SHALSTAB/AHP) threshold models against antecedent rainfall series.',
    eligibleApplicants: 'Doctoral scholars and postgraduate researchers in geology, geotechnical engineering, geomorphology, or geoinformatics',
    requiredQualifications: 'Proficiency in GIS terrain analysis, slope-stability mechanics, or Sentinel-1 InSAR interpretation.',
    methodology:
      'Remote multi-year inventory mapping combined with safe public-viewpoint lithology and drainage observation during stable dry weather.',
    requiredInstrumentsAndDatasets:
      'ALOS/SRTM 12.5–30m DEM, Sentinel-1/2 archives, GPM/ERA5 antecedent precipitation series, QGIS/Python.',
    expectedDuration: '6–18 months',
    participationMode: 'Remote geospatial modelling + optional safe dry-season corridor observation',
    supervisionRequirements: 'Doctoral advisory committee alignment + KEW Geo-Hazards Desk peer review.',
    permissionsAndSafetyConditions:
      'Zero entry onto active rockfall/debris-flow slopes or closed highway zones; remote sensing prioritized for active cut-slopes.',
    fundingAndExpenseStatus: 'Not yet secured — collaborative data, methodology, and publication support available for enrolled Ph.D. scholars.',
    expectedDeliverables: [
      'Polygon/point landslide occurrence validation catalog (GeoJSON) with temporal confidence tags',
      'ROC-AUC susceptibility model validation report',
      'Co-authored or independently published doctoral dataset citation',
    ],
    applicationWindowStatus: 'Rolling Doctoral & Faculty Alignment (Unfunded)',
    evaluationCriteriaSummary: '100-point KEW scientific rubric.',
  },
  {
    code: 'KEW-RCB-WAT-005',
    slug: 'kew-rcb-wat-005',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Faculty Collaboration',
    title: 'Long-Term Karst Springshed & Headwater Catchment Monitoring Network',
    scientificDivision: 'Hydrology & Flood Forecasting · Agricultural Ecology & Soil Health',
    domainId: 'hydrology',
    relevantKewModuleLabel: 'Springs, Groundwater & Watersheds',
    relevantKewModuleRoute: '/water-systems/springs',
    geographicStudyArea: 'Anantnag, Kulgam, Pulwama, Budgam, Rajouri, Poonch, or Gilgit-Baltistan mountain springs',
    subregion: 'All 5 Western Himalayan Subregions',
    problemAndObjectives:
      'Establish standardized seasonal discharge, temperature, electrical conductivity, and catchment land-use monitoring across perennial and intermittent Himalayan springs.',
    eligibleApplicants: 'University faculty departments, college science cohorts, and Research Associates',
    requiredQualifications: 'Faculty lead in earth sciences, environmental sciences, hydrology, or geography supervising recurring student cohorts.',
    methodology:
      'Quarterly volumetric/float/weir spring discharge timing and basic physicochemical profiling across fixed community-accessible spring outlets.',
    requiredInstrumentsAndDatasets:
      'Portable EC/pH/temp pen, stopwatch & calibrated container/flow probe, KEW springshed baseline registry.',
    expectedDuration: '12–36 months (multi-cohort faculty collaboration)',
    participationMode: 'Departmental faculty-led recurring seasonal field practicum',
    supervisionRequirements: 'Led directly by an appointed Research Associate or partner university faculty lead.',
    permissionsAndSafetyConditions: 'Community-accessible public spring outlets only, respecting local drinking-water sanctity and panchayat/municipal norms.',
    fundingAndExpenseStatus: 'Not yet secured — designed for integration into existing university field-course curricula and joint external grant proposals.',
    expectedDeliverables: [
      'Multi-season spring hydrograph & water-quality time series',
      'Catchment recharge-zone land-cover pressure notes',
      'Annual co-authored springshed bulletin',
    ],
    applicationWindowStatus: 'Rolling Faculty & Research Associateship Intake',
    evaluationCriteriaSummary: '100-point KEW scientific rubric.',
  },
  {
    code: 'KEW-RCB-BIO-006',
    slug: 'kew-rcb-bio-006',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Institutional Research',
    title: 'Regional Avian Flyway, Vascular Flora & Bioclimatic Envelope Verification',
    scientificDivision: 'Protected Areas & Species Conservation · Wetland & Avian Habitats',
    domainId: 'biodiversity',
    relevantKewModuleLabel: 'Biodiversity & Species Profiles',
    relevantKewModuleRoute: '/biodiversity',
    geographicStudyArea: 'Kashmir Valley, Jammu, Ladakh, Azad Jammu & Kashmir, and Gilgit-Baltistan',
    subregion: 'All 5 Western Himalayan Subregions',
    problemAndObjectives:
      'Corroborate elevation ranges, seasonal phenology windows, and winter waterbird occupancy across KEW’s 239 verified species reference profiles and expand herbarium/checklist-backed taxa.',
    eligibleApplicants: 'University zoology/botany/wildlife departments, natural history societies, and ORCID-verified taxonomists',
    requiredQualifications: 'Demonstrated taxonomic identification expertise, herbarium/ornithological survey experience, and Darwin Core familiarity.',
    methodology:
      'Point-count / line-transect surveys and herbarium voucher cross-referencing with mandatory >=10 km coordinate generalization for threatened taxa.',
    requiredInstrumentsAndDatasets:
      'Optics, taxonomic keys, Darwin Core spreadsheet templates, GBIF/IUCN regional checklists.',
    expectedDuration: '3–24 months',
    participationMode: 'Institutional or specialist contributor survey & desk checklist audit',
    supervisionRequirements: 'Peer corroboration via KEW Biodiversity & Wetland Habitats Desks.',
    permissionsAndSafetyConditions:
      'Strict adherence to statutory wildlife permits and KEW’s zero-tolerance rule against publishing exact coordinates of threatened/poaching-sensitive species.',
    fundingAndExpenseStatus: 'Not yet secured — open for institutional dataset exchange and Research Fellowship / Associateship alignment.',
    expectedDeliverables: [
      'Darwin Core compliant checklist & elevation-envelope verification table',
      'Sensitivity-masked spatial distribution summary',
      'Taxonomic attribution dossier',
    ],
    applicationWindowStatus: 'Rolling Institutional & Specialist Alignment',
    evaluationCriteriaSummary: '100-point KEW scientific rubric + conservation sensitivity screening.',
  },
  {
    code: 'KEW-RCB-EOS-007',
    slug: 'kew-rcb-eos-007',
    statusBanner: 'Proposed Scoping Assignment · Funding Not Yet Secured',
    opportunityCategory: 'Research Fellowship Blueprint',
    title: 'Multi-Spectral Land-Cover Change & Urban Airshed Inversion Validation',
    scientificDivision: 'Spatial Analysis & Remote Sensing · Atmospheric Sciences & Air Quality',
    domainId: 'earth-observation',
    relevantKewModuleLabel: 'Change Detection Observatory & Air Quality',
    relevantKewModuleRoute: '/earth-human-impact/change-detection-observatory',
    geographicStudyArea: 'Srinagar, Jammu, Leh, Muzaffarabad, and Gilgit urban-periurban airsheds & Karewa belts',
    subregion: 'All 5 Western Himalayan Subregions (Remote + Local Calibration)',
    problemAndObjectives:
      'Generate stratified ground-truth validation points for Sentinel-2/Landsat land-use change maps (orchard-to-built-up conversion, brick-kiln clusters) and compare calibrated low-cost/reference PM2.5 readings with Copernicus CAMS winter inversion grids.',
    eligibleApplicants: 'Postgraduate, doctoral, postdoctoral, and diaspora remote-sensing & atmospheric researchers',
    requiredQualifications: 'Google Earth Engine / Python geospatial stack, confusion-matrix accuracy statistics (Kappa/F1), or aerosol sensor calibration.',
    methodology:
      'Stratified random validation sampling using high-resolution optical reference imagery and calibrated ground air-quality time series.',
    requiredInstrumentsAndDatasets:
      'Google Earth Engine, Sentinel-2/Landsat archives, Copernicus CAMS, OpenAQ/AirGradient calibrated feeds.',
    expectedDuration: '3–12 months',
    participationMode: '100% Remote Geospatial Track or Hybrid Local Sensor Comparison',
    supervisionRequirements: 'Spatial Analysis & Atmospheric Sciences Desks methodological review.',
    permissionsAndSafetyConditions: 'Remote geospatial analysis requires zero risky field travel; any local sensor deployment must follow host-property consent.',
    fundingAndExpenseStatus: 'Not yet secured — ideal for remote Visiting/Doctoral/Junior Research Fellowship alignment.',
    expectedDeliverables: [
      'Stratified validation reference dataset & confusion matrix (GeoJSON/CSV)',
      'Reproducible Earth Engine / Python validation script',
      'Technical accuracy & bias-characterization monograph',
    ],
    applicationWindowStatus: 'Rolling Remote & Hybrid Research Alignment',
    evaluationCriteriaSummary: '100-point KEW scientific rubric.',
  },
] as const;

export const EVALUATION_RUBRIC_100 = [
  { criterion: 'Alignment with KEW scientific & ground-truthing requirements', weightPercent: 30 },
  { criterion: 'Scientific methodology, calibration hygiene & validity', weightPercent: 20 },
  { criterion: 'Ground-truthing & open scientific data contribution potential', weightPercent: 20 },
  { criterion: 'Relevant disciplinary knowledge, qualifications & supervision', weightPercent: 10 },
  { criterion: 'Operational feasibility, statutory permissions & field safety', weightPercent: 10 },
  { criterion: 'Expected scientific outcomes & reproducible deliverables', weightPercent: 10 },
] as const;

export const OPERATIONAL_WORKFLOW_8_STAGES = [
  {
    stage: 1,
    statusCode: 'SUBMITTED' as ResearchWorkflowStatus,
    title: 'Research Interest Submitted',
    summary: 'Applicant selects classification and pathway (Bring Your Research or Undertake KEW Research) with unique KEW-RCB reference issued.',
  },
  {
    stage: 2,
    statusCode: 'ALIGNMENT_REVIEW' as ResearchWorkflowStatus,
    title: 'Scientific Alignment Review',
    summary: 'Proposal matched against KEW’s 15 scientific divisions and ground-truthing validation priorities.',
  },
  {
    stage: 3,
    statusCode: 'ELIGIBILITY_REVIEW' as ResearchWorkflowStatus,
    title: 'Credential & Feasibility Review',
    summary: 'Qualifications, ORCID/enrollment credentials, academic supervision, safety plan, and local permission requirements assessed.',
  },
  {
    stage: 4,
    statusCode: 'APPROVED' as ResearchWorkflowStatus,
    title: 'Research Approval & Agreement',
    summary: 'Deliverables, timeline, ethics/data-sharing terms, and explicit funding status documented prior to start.',
  },
  {
    stage: 5,
    statusCode: 'ASSIGNMENT_ACTIVE' as ResearchWorkflowStatus,
    title: 'Assignment Activation',
    summary: 'Approved researcher connected to existing KEW datasets, assignment reference codes, and observation/data deposit portals.',
  },
  {
    stage: 6,
    statusCode: 'ASSIGNMENT_ACTIVE' as ResearchWorkflowStatus,
    title: 'Fieldwork & Data Collection',
    summary: 'Empirical observations or remote-sensing validation conducted under approved scientific and safety protocols.',
  },
  {
    stage: 7,
    statusCode: 'DATA_VALIDATION' as ResearchWorkflowStatus,
    title: 'Scientific Validation',
    summary: 'Thematic review desk audits evidence, instrument calibration, spatial uncertainty, and conservation sensitivity masking.',
  },
  {
    stage: 8,
    statusCode: 'COMPLETED' as ResearchWorkflowStatus,
    title: 'Research Completion & Recognition',
    summary: 'Validated outputs integrated into KEW, scholarly attribution recorded, and verifiable completion recognition issued.',
  },
] as const;

export const PROCESSING_TIMELINE_TARGETS = [
  { stage: 'Application acknowledgement & KEW-RCB reference', target: 'Immediate upon submission' },
  { stage: 'Preliminary eligibility & completeness screen', target: 'Within 5 working days (proposed target)' },
  { stage: 'Credential & scientific alignment review', target: '7–15 working days (proposed target)' },
  { stage: 'Scientific division methodological assessment', target: '10–20 working days (proposed target)' },
  { stage: 'Supervisor & resource confirmation', target: '5–15 working days (proposed target)' },
  { stage: 'Standard collaboration / placement decision', target: 'Normally 30–45 working days (proposed target)' },
  { stage: 'Sponsored scholarship or fellowship decision', target: 'Published separately per confirmed funding call' },
  { stage: 'Final research output validation', target: 'Within 30 working days of complete dataset deposit' },
] as const;

export const FUNDING_SUPPORT_CATEGORIES_3 = [
  {
    id: 'independent-academic',
    title: '1. Independent Academic Research',
    kewCommitment: 'Access to existing KEW synthesized datasets, methodological rubrics, assignment protocols, and agreed scholarly attribution.',
    statusBadge: 'Active · Open for Alignment',
  },
  {
    id: 'institutional-collaborative',
    title: '2. Institutional Collaborative Research',
    kewCommitment: 'Shared scientific workflows, co-supervised student placements, and bilateral data exchange subject to an institutional LoI / MoU / DSA.',
    statusBadge: 'Active · Agreement-Based',
  },
  {
    id: 'sponsored-call',
    title: '3. Sponsored Research (Scholarships & Stipendiary Fellowships)',
    kewCommitment: 'Approved scholarship, fellowship stipend, laboratory testing, or field expense support — activated ONLY when committed philanthropic/CSR funds are secured and published.',
    statusBadge: 'Gated · Subject to Confirmed Sponsorship Calls',
  },
] as const;

export const APPLICANT_CLASSIFICATIONS: ReadonlyArray<{
  id: ApplicantClassificationId;
  label: string;
  verificationRequirement: string;
  requiresSupervisor: boolean;
  requiresInstitutionRep: boolean;
  recommendsOrcid: boolean;
}> = [
  {
    id: 'institution',
    label: 'Institution (University / College / Research Institute)',
    verificationRequirement: 'Authorized institutional representative details and official domain email',
    requiresSupervisor: false,
    requiresInstitutionRep: true,
    recommendsOrcid: false,
  },
  {
    id: 'academic-department',
    label: 'Academic Department or Scientific Laboratory',
    verificationRequirement: 'Head of Department / Principal Investigator contact and institutional affiliation',
    requiresSupervisor: false,
    requiresInstitutionRep: true,
    recommendsOrcid: true,
  },
  {
    id: 'faculty-member',
    label: 'Faculty Member',
    verificationRequirement: 'Current institutional affiliation and live ORCID iD (required before named public attribution)',
    requiresSupervisor: false,
    requiresInstitutionRep: false,
    recommendsOrcid: true,
  },
  {
    id: 'independent-researcher',
    label: 'Independent Scientist / Retired Specialist',
    verificationRequirement: 'Academic/professional qualifications, research portfolio or publications, and ORCID iD',
    requiresSupervisor: false,
    requiresInstitutionRep: false,
    recommendsOrcid: true,
  },
  {
    id: 'doctoral-postdoctoral',
    label: 'Doctoral or Postdoctoral Researcher',
    verificationRequirement: 'Doctoral enrollment / Ph.D. credential details, supervisor contact (for Ph.D. candidates), and ORCID iD',
    requiresSupervisor: true,
    requiresInstitutionRep: false,
    recommendsOrcid: true,
  },
  {
    id: 'postgraduate-student',
    label: 'Postgraduate Student (M.Sc. / M.A. / M.Tech. / LL.M.)',
    verificationRequirement: 'University enrollment details and academic faculty supervisor / referee contact',
    requiresSupervisor: true,
    requiresInstitutionRep: false,
    recommendsOrcid: false,
  },
  {
    id: 'undergraduate-student',
    label: 'Undergraduate Student (Aged 18+)',
    verificationRequirement: 'College/university enrollment verification and supervising faculty mentor details',
    requiresSupervisor: true,
    requiresInstitutionRep: false,
    recommendsOrcid: false,
  },
  {
    id: 'technical-student',
    label: 'Diploma / Technical Student (Aged 18+)',
    verificationRequirement: 'Polytechnic/technical institute enrollment and instructor reference (18+ required for independent fieldwork)',
    requiresSupervisor: true,
    requiresInstitutionRep: false,
    recommendsOrcid: false,
  },
  {
    id: 'citizen-scientist',
    label: 'Experienced Citizen Scientist Advancing to Field Validation',
    verificationRequirement: 'Prior verified observation track record and adherence to calibrated field protocols',
    requiresSupervisor: false,
    requiresInstitutionRep: false,
    recommendsOrcid: false,
  },
];

export const RESEARCH_FAQS = [
  {
    question: 'Do universities or faculty have to abandon their own research topics to collaborate with KEW?',
    answer:
      'No. Through the "Bring Your Research" pathway, faculty members, doctoral scholars, and institutions submit their ongoing or planned research. KEW evaluates alignment with its 15 scientific divisions so existing dissertations and departmental projects can mutually benefit from KEW synthesis datasets and open attribution.',
  },
  {
    question: 'Are funded scholarships or paid fellowships currently open?',
    answer:
      'KEW strictly prohibits advertising funded positions unless money is formally committed. Currently, the framework is open for independent academic alignment, university-supported dissertations, honorary Research Associateships/Fellowships, and CSR sponsorship scoping. Whenever a funded scholarship or stipendiary fellowship call is activated, its exact budget, award count, and deadline will be published separately.',
  },
  {
    question: 'Are KEW Fellowships equivalent to UGC/CSIR JRF/SRF or university degrees?',
    answer:
      'No. Student, Junior, Doctoral, Postdoctoral, Senior, and Visiting Research Fellowships on KEW are internal Kashmir EcoWatch scientific program classifications. They do not imply equivalence to government-funded or university-accredited fellowships, nor do they confer academic degrees or salaried employment.',
  },
  {
    question: 'How do school students (under 18) participate?',
    answer:
      'Primary, middle, and secondary school students continue exclusively through KEW’s existing tuition-free Outdoor Classroom framework under direct school and teacher supervision, rather than independent adult field assignments.',
  },
  {
    question: 'How is my application tracked, and is my personal information protected?',
    answer:
      'Every application is stored persistently in PostgreSQL with a unique KEW-RCB reference ID and a one-time Verification Access Code. Sensitive contact and credential fields are encrypted at rest (AES-256-GCM). Public status lookup by reference ID displays only non-personal workflow stages, while detailed applicant notes require your Verification Access Code.',
  },
  {
    question: 'Can international researchers and Kashmir diaspora scholars participate?',
    answer:
      'Yes. International academics, remote-sensing specialists, and diaspora researchers can collaborate remotely across all 15 scientific divisions or participate in field studies through appropriately authorized local institutional partnerships.',
  },
] as const;
