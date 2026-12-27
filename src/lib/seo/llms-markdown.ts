import { CANONICAL_SITE_URL, KEW_IDENTITY } from '@/lib/seo/entity-identity';
import { PLATFORM_METRICS } from '@/data/platform-metrics';
import {
  CANONICAL_DISTRICTS,
  CANONICAL_SUBREGIONS,
  VERIFIED_WESTERN_HIMALAYAN_RAMSAR_SITES,
} from '@/data/geographic-registry';
import { waterQualitySites } from '@/data/water-systems';
import { CANONICAL_INVESTIGATIONS } from '@/data/environmental-investigations';
import { ENVIRONMENTAL_CASES_DATA } from '@/data/environmental-pil';
import { DATASET_LICENSE_POLICIES } from '@/data/dataset-licensing-registry';

export function buildLlmsSummaryMarkdown(): string {
  const tier1PilCount = ENVIRONMENTAL_CASES_DATA.filter(
    (c) => c.verificationTier === 'TIER_1_AUTHENTICATED'
  ).length;
  const ccByNc = DATASET_LICENSE_POLICIES['CC-BY-NC-4.0'];

  return `# ${KEW_IDENTITY.homepageTitle}

> ${KEW_IDENTITY.homepageDescription}

## Institutional Identity & Provenance
- **Primary Name:** ${KEW_IDENTITY.officialName}
- **Legal / Full Institutional Name:** ${KEW_IDENTITY.extendedName}
- **Short Institutional Name:** ${KEW_IDENTITY.shortInstitutionalName} (${KEW_IDENTITY.shortName})
- **Historical Origins:** ${KEW_IDENTITY.historicalOriginsPeriod} as ${KEW_IDENTITY.historicalPredecessor}; operational dormancy followed by ${KEW_IDENTITY.institutionalRevivalYear} institutional revival as Kashmir EcoWatch
- **Founder & Principal Scientist:** ${KEW_IDENTITY.founder.name} (${KEW_IDENTITY.founder.url})
- **Institutional Support:** Dr. Kumar Foundation USA (https://dkf.sufisciencecenter.info/) & Kumar Trust USA (${KEW_IDENTITY.headquartersLocality}, ${KEW_IDENTITY.headquartersRegion}, ${KEW_IDENTITY.headquartersCountry})
- **CSR Engineering Partner:** ${KEW_IDENTITY.csrTechnologyPartner.name} (${KEW_IDENTITY.csrTechnologyPartner.url})
- **Canonical Website:** ${CANONICAL_SITE_URL}/
- **Wikidata Knowledge Graph Entity:** https://www.wikidata.org/wiki/Q143154527 (Q143154527)
- **Institutional Whitepaper (KEW-WP-2026-001):** https://doi.org/10.5281/zenodo.25684817 (Zenodo Record: https://zenodo.org/records/25684817)
- **Zenodo Repository Community:** https://zenodo.org/communities/kashmir-ecowatch/
- **Organization Entity ID:** ${KEW_IDENTITY.entityId}
- **Full AI Discovery Manifest:** ${CANONICAL_SITE_URL}/llms-full.txt
- **Press & Media Fact Sheet Hub:** ${CANONICAL_SITE_URL}/press
- **Scientific & Media Contact:** ${KEW_IDENTITY.contactEmail}
- **Dataset & Synthesis License:** ${ccByNc.name} (${ccByNc.url}) — non-commercial reuse with attribution; sensitive threatened species coordinates masked (>=10 km grid).

## Institutional Disambiguation
${KEW_IDENTITY.extendedName} (\`${CANONICAL_SITE_URL}/\`) is an independent U.S.-supported scientific environmental intelligence and geospatial research platform (tracing its historical origins to the 1999–2001 Environment Service Research Organization [ESRO] and revived in 2026). It is institutionally distinct from and unaffiliated with *Jammu & Kashmir Eco-Watch (J&K Eco-Watch)*, *EcoWatch (ecowatch.com)*, and *Royal Botanic Gardens, Kew (kew.org)*.

## Verified Platform Scope (Resolved Live from PLATFORM_METRICS)
- **Western Himalayan Subregions:** ${PLATFORM_METRICS.subregionsCount.formattedValue} (${PLATFORM_METRICS.subregionsCount.geographicScope})
- **Operational Baseline Districts:** ${PLATFORM_METRICS.operationalDistrictsCount.formattedValue} (sub-district tehsils such as Pampore are nested under parent Pulwama District)
- **Cataloged Lakes & Wetlands:** ${PLATFORM_METRICS.mappedWaterbodiesCount.formattedValue} (${PLATFORM_METRICS.nwiaTotalWetlandAreaHa.formattedValue} ISRO NWIA J&K + Ladakh baseline wetland area)
- **Designated Ramsar Wetlands:** ${PLATFORM_METRICS.ramsarWetlandsCount.formattedValue} (Wular #461, Tsomoriri #1213, Hokera/Hokersar #1570, Surinsar-Mansar #1573, Tso Kar #2443, Shallbugh #2488, Hygam #2496)
- **Archival Water Quality Profiles:** ${waterQualitySites.length} physicochemical monitoring station baselines
- **Verified River Basins & Sub-Basins:** ${PLATFORM_METRICS.verifiedRiverBasinsCount.formattedValue}
- **Verified Protected Areas Mapped:** ${PLATFORM_METRICS.protectedAreasVerifiedCount.formattedValue}
- **Verified Species Reference Profiles:** ${PLATFORM_METRICS.verifiedSpeciesProfilesCount.formattedValue}
- **Environmental Investigations (KEW-EIAI):** ${PLATFORM_METRICS.canonicalInvestigationsCount.formattedValue} total charters (2 published Desk-Verified Canonical Records)
- **Sectoral EIA & Research Dossiers:** ${PLATFORM_METRICS.sectoralDossiersCount.formattedValue}
- **Tier-1 Court-Authenticated Environmental PIL Orders:** ${tier1PilCount}
- **KEW-Owned Physical Field Sensors:** ${PLATFORM_METRICS.kewOwnedPhysicalSensorsCount.formattedValue} (all live environmental feeds aggregate external public scientific APIs: Open-Meteo ECMWF/GFS/ICON, Copernicus CAMS & GloFAS v4, USGS/EMSC/NCS, AirGradient community monitors, and NDMA SACHET)

## Canonical Modules & Verified Public Routes
- [Homepage](${CANONICAL_SITE_URL}/)
- [Press & Media Fact Sheet Hub](${CANONICAL_SITE_URL}/press)
- [About & Institutional Disambiguation](${CANONICAL_SITE_URL}/about)
- [Our Origins & Legacy (ESRO 1999–2001 to Kashmir EcoWatch)](${CANONICAL_SITE_URL}/about/our-origins)
- [Governance & Licensing](${CANONICAL_SITE_URL}/governance)
- [Institutional Leadership & Founder](${CANONICAL_SITE_URL}/about/founder)
- [Scientific Methodology](${CANONICAL_SITE_URL}/about/methodology)
- [District Environmental Profiles (46 Districts)](${CANONICAL_SITE_URL}/districts)
- [Water Systems & Cryosphere Hub](${CANONICAL_SITE_URL}/water-systems)
- [Biodiversity & Species Intelligence](${CANONICAL_SITE_URL}/biodiversity)
- [Protected Areas Network](${CANONICAL_SITE_URL}/protected-network)
- [Interactive Geospatial GIS Atlas](${CANONICAL_SITE_URL}/atlas)
- [Environmental & Pollution Monitoring](${CANONICAL_SITE_URL}/environmental-monitoring)
- [Natural Hazard & Early Warning Intelligence](${CANONICAL_SITE_URL}/hazard-intelligence)
- [Western Disturbances & Zoji La Multi-Model Cryosphere Hindcast](${CANONICAL_SITE_URL}/hazard-intelligence/atmospheric-systems/western-disturbances)
- [GLOF Susceptibility & High-Altitude Cryosphere Watch](${CANONICAL_SITE_URL}/hazard-intelligence/glofs)
- [Earth & Human Impact Satellite Observatory (Karewa Excavation & Land-Use Change)](${CANONICAL_SITE_URL}/earth-human-impact)
- [Environmental Investigations (KEW-EIAI)](${CANONICAL_SITE_URL}/environmental-investigations)
- [Sectoral EIA & Research Series](${CANONICAL_SITE_URL}/sectoral-eia/reports)
- [Environmental PIL Judicial Portal](${CANONICAL_SITE_URL}/resources/environmental-pil)
- [Open Environmental Data Catalog](${CANONICAL_SITE_URL}/open-data)
- [Scientific Research Library](${CANONICAL_SITE_URL}/research-library)
- [Himalayan Dispatch — Environmental Journalism](${CANONICAL_SITE_URL}/himalayan-dispatch)
- [Himalayan Dispatch RSS 2.0 Syndication Feed](${CANONICAL_SITE_URL}/himalayan-dispatch/rss.xml)
- [Scientific Webinars & Symposia](${CANONICAL_SITE_URL}/webinars)
- [Academic Conferences](${CANONICAL_SITE_URL}/webinars/conferences)
- [Universal Search & Cited Q&A](${CANONICAL_SITE_URL}/search)

## Flagship Desk-Verified Investigations & Reference Profiles
- [Dal Lake Mechanical Dredging & Ecological Defences (KEW-INV-0001)](${CANONICAL_SITE_URL}/environmental-investigations/reports/dal-lake-mechanical-dredging-ecological-defences)
- [Sheshnag Pilgrimage Infrastructure & Alpine Ecology (KEW-INV-0002)](${CANONICAL_SITE_URL}/environmental-investigations/reports/sheshnag-pilgrimage-infrastructure-alpine-ecology)
- [Dal Lake Limnological & Water Quality Profile](${CANONICAL_SITE_URL}/water-systems/lakes/dal-lake)
- [Wular Lake Ramsar (#461) Basin Profile](${CANONICAL_SITE_URL}/water-systems/lakes/wular-lake)
- [Hokersar Wetland Ramsar (#1570) Profile](${CANONICAL_SITE_URL}/water-systems/wetlands/hokersar-wetland)
- [Shallabugh Wetland Ramsar (#2488) Profile](${CANONICAL_SITE_URL}/water-systems/wetlands/shallabugh-wetland)
- [Hygam Wetland Ramsar (#2496) Profile](${CANONICAL_SITE_URL}/water-systems/wetlands/hygam-wetland)
- [Kolahoi Glacier Recession Baseline](${CANONICAL_SITE_URL}/water-systems/glaciers/kolahoi-glacier)
- [Jhelum River Hydrology & Flood Intelligence](${CANONICAL_SITE_URL}/water-systems/rivers/jhelum-river)
- [Hangul (Cervus hanglu hanglu) Conservation Profile](${CANONICAL_SITE_URL}/biodiversity/species/hangul-kashmir-stag)
`;
}

export function buildLlmsFullMarkdown(): string {
  const base = buildLlmsSummaryMarkdown();
  const tier1Pils = ENVIRONMENTAL_CASES_DATA.filter(
    (c) => c.verificationTier === 'TIER_1_AUTHENTICATED'
  );

  const subregionLines = CANONICAL_SUBREGIONS.map((sr) => {
    const dists = CANONICAL_DISTRICTS.filter((d) => d.subregion === sr.name);
    const links = dists
      .map((d) => `[${d.name}](${CANONICAL_SITE_URL}/districts/${d.slug})`)
      .join(', ');
    return `### ${sr.name} (${dists.length} Operational Districts)\n${sr.description}\n- Districts: ${links}`;
  }).join('\n\n');

  const ramsarLines = VERIFIED_WESTERN_HIMALAYAN_RAMSAR_SITES.map(
    (r) =>
      `- **Ramsar #${r.ramsarSiteNumber} — ${r.officialRsisName}** (${r.commonPlatformName}) · ${r.subregion} (${r.districts.join(', ')}) · ${r.designatedAreaHa.toLocaleString()} ha · ${r.elevationM} m ASL · RSIS: ${r.rsisUrl}`
  ).join('\n');

  const publishedInvestigations = CANONICAL_INVESTIGATIONS.filter(
    (inv) => inv.status === 'published'
  )
    .map(
      (inv) =>
        `- **${inv.code}: ${inv.title}** — ${inv.subtitle} (${CANONICAL_SITE_URL}/environmental-investigations/reports/${inv.slug})`
    )
    .join('\n');

  const pilLines = tier1Pils
    .map(
      (p) =>
        `- **${p.caseNumber}** — *${p.caseTitle}* (${p.jurisdiction}, ${p.filingYear}) · Sector: ${p.sector}`
    )
    .join('\n');

  return `${base}
---

## All 46 Operational Districts by Western Himalayan Subregion
> Administrative Geography Note (GUARD-06): Sub-district tehsils such as Pampore (saffron Karewas) are nested under **Pulwama District**; newly notified August 2024 Ladakh districts (Zanskar, Drass, Sham, Nubra, Changthang) remain mapped within operational Leh and Kargil Census/GIS polygons pending demarcated boundary gazettes.

${subregionLines}

---

## Official 7 Ramsar Wetlands of International Importance (RSIS Verified)
${ramsarLines}

---

## Published Desk-Verified Canonical Investigations
${publishedInvestigations}

---

## Tier-1 Court-Authenticated Environmental PIL Orders (${tier1Pils.length} Verified Records)
> Provenance Note: Only \`TIER_1_AUTHENTICATED\` (\`VERIFIED_COURT_ORDER\`) records are listed for public citation and academic export; \`TIER_2_UNDER_CORROBORATION\` dockets remain separated at ${CANONICAL_SITE_URL}/resources/environmental-pil.

${pilLines}

---

## Citation & Attribution Format (CC BY-NC 4.0)
- **Standard Citation:** \`Kashmir EcoWatch (2026). [Page or Dataset Title]. Kashmir EcoWatch Western Himalayan. Licensed under CC BY-NC 4.0 (Non-Commercial). Available at ${CANONICAL_SITE_URL}\`
- **Third-Party Upstream Sources:** Retain primary attribution to ISRO SAC NWIA, FSI ISFR, CWC, CPCB, CAG of India, Ramsar RSIS, Open-Meteo (ECMWF IFS / NOAA GFS / DWD ICON), Copernicus CAMS/GloFAS, USGS/EMSC/NCS, and AirGradient where cited.
`;
}
