import React from 'react';
import Link from 'next/link';
import { Heading } from '@/components/common/Heading';
import { JsonLd } from '@/components/seo/JsonLd';
import { CANONICAL_SITE_URL, KEW_IDENTITY, ORGANIZATION_ENTITY_ID, WEBSITE_ENTITY_ID } from '@/lib/seo/entity-identity';
import { Compass, Landmark, ArrowRight, ArrowUpRight } from 'lucide-react';
import styles from './OriginsManuscript.module.css';

/**
 * Authorized contemporary institutional portrait of Founder Dr. Fayaz Ahmad Khan.
 * Explicitly disclosed as a contemporary founder portrait rather than an archival
 * 1999–2001 University of Jammu or ESRO-era photograph.
 */
const FOUNDER_CONTEMPORARY_PORTRAIT_PATH = '/images/founder-profile.jpg';

const NASA_ARSET_HABS_AGENDA_URL =
  'https://appliedsciences.nasa.gov/sites/default/files/2021-05/HABs_Agenda.pdf';
const NASA_ARSET_HABS_INTRO_URL =
  'https://appliedsciences.nasa.gov/sites/default/files/Intro%20to%20HABs%20Session%201.pdf';

interface InstitutionalEvolutionChapter {
  roman: string;
  title: string;
  subtitle: string;
  paragraphs: readonly string[];
  emphasizedCoda?: string;
  institutionPlaque?: {
    primary: string;
    secondary: string;
    tertiary: string;
    postPlaqueParagraphs: readonly string[];
  };
  arsetProvenanceBlock?: {
    trainingReferenceText: string;
    agendaUrl: string;
    introMaterialUrl: string;
    institutionalDisclosureText: string;
  };
}

interface ContinuityStage {
  stageLabel: string;
  period?: string;
  heading: string;
  description: string;
  isDormant?: boolean;
  dormancyStateLabel?: string;
  integrityFootnote?: string;
}

export type ArchivalDocumentCategoryId =
  | 'esro_registration'
  | 'historical_website'
  | 'university_photographs'
  | 'organizational_correspondence'
  | 'foundational_research'
  | 'founder_historical_account'
  | 'nasa_arset_public_course_reference'
  | 'nasa_arset_personal_participation_record';

export interface ArchivalDocumentaryEntry {
  id: string;
  categoryId: ArchivalDocumentCategoryId;
  categoryLabel: string;
  title: string;
  summary: string;
  verified: boolean;
  externalLinks?: ReadonlyArray<{ label: string; url: string }>;
}

const OPENING_MANUSCRIPT = {
  sectionIdentifier: 'THE ORIGINS OF AN UNFINISHED RESPONSIBILITY',
  heading: 'When a Vision Could Not Afford to Exist',
  italicIntroduction:
    'Sometimes a vision does not disappear because it lacks purpose. It disappears because the circumstances surrounding it cannot sustain its existence.',
  paragraphs: [
    'Between 1999 and 2001, while pursuing his studies at the University of Jammu, Dr. Fayaz Ahmad Khan conceived and established an independent initiative dedicated to environmental science, ecological awareness, social responsibility and public knowledge.',
    'That initiative took institutional form as the Environment Service Research Organization (ESRO), the historical predecessor of what would eventually become Kashmir EcoWatch.',
    'The organization was formally registered. A website was developed and hosted. An intellectual foundation was laid with the conviction that Kashmir deserved independent scientific inquiry, environmental awareness and institutional commitment to the protection of its natural heritage.',
    'Yet the journey encountered a deeply painful reality.',
    'Even the recurring operational expenses required to maintain a modest website consisting of only a few pages became financially unsustainable.',
    'There was no shortage of ambition, curiosity or commitment. There was a shortage of resources.',
    "The website could no longer be sustained. The organization entered a period of dormancy. An environmental vision that might have contributed to Kashmir's scientific development had to wait for circumstances that did not yet exist.",
    'But the vision itself never died.',
    'Nearly a quarter century later, the same individual who once struggled to sustain a handful of environmental web pages in Kashmir now lives in the United States, equipped with professional experience, scientific capabilities, technological resources and the financial means to revive that unfinished responsibility.',
    "The decisive scientific catalyst emerged while the founder was undertaking NASA's Applied Remote Sensing Training (ARSET) on harmful algal blooms (HABs). The training brought into focus the possibility of applying contemporary Earth observation and water-quality monitoring techniques to Kashmir's environmental challenges. The earlier vision, interrupted by financial constraints, could now be reconsidered in light of both modern scientific capabilities and the resources the founder had accumulated abroad.",
    'What could not be maintained as a modest website has now evolved into an advanced environmental research, intelligence and education institution.',
    'Kashmir EcoWatch is therefore not simply a new website or a newly conceived institutional ambition.',
    'It is the resurrection of an unfinished responsibility.',
  ],
} as const;

const THREE_FOUNDATIONAL_COMMITMENTS = [
  {
    rubric: 'INTELLECTUAL RESPONSIBILITY',
    statement:
      'Knowledge must serve society rather than remain confined to personal advancement.',
  },
  {
    rubric: 'INSTITUTIONAL PERSEVERANCE',
    statement:
      'A meaningful vision should not be abandoned merely because circumstances temporarily prevent its realization.',
  },
  {
    rubric: 'COLLECTIVE CONSCIENCE',
    statement:
      'Society must recognize, protect and nurture scientific potential before it disappears.',
  },
] as const;

const NINE_EVOLUTION_CHAPTERS: readonly InstitutionalEvolutionChapter[] = [
  {
    roman: 'I',
    title: 'The Birth of a Scientific Vision',
    subtitle: 'University of Jammu · 1999–2001',
    paragraphs: [
      'The origins of Kashmir EcoWatch lie in the academic years of its founder at the University of Jammu. Those years cultivated an understanding that environmental degradation could not be addressed through occasional expressions of concern alone. It required scientific investigation, institutional continuity, accessible knowledge and sustained public participation.',
      'The establishment of ESRO represented an early attempt to translate that understanding into an independent organizational framework. Its ambitions exceeded the technological and financial resources available to its founder at the time.',
      'What began as a modest student-led environmental initiative carried within it a much larger vision for Kashmir.',
    ],
  },
  {
    roman: 'II',
    title: 'When Even a Few Web Pages Became Unaffordable',
    subtitle: 'The Pain of Unfulfilled Intellectual Potential',
    paragraphs: [
      'For someone with limited resources, maintaining an independent website near the beginning of the twenty-first century was not a trivial undertaking.',
      'Hosting expenses and recurring operational requirements gradually became unsustainable.',
      'The painful reality was that an initiative dedicated to public knowledge could not secure even the modest resources required to maintain its digital existence.',
      'The disappearance of a website may seem insignificant to an outside observer. But behind those few pages stood years of learning, intellectual aspiration, environmental concern and the possibility of institutional development.',
      'What disappeared was not simply a website. It was an opportunity that could not yet be realized.',
    ],
  },
  {
    roman: 'III',
    title: 'Institutional Indifference and Collective Apathy',
    subtitle: 'The Unseen Cost of Neglected Intellectual Potential',
    paragraphs: [
      'The ESRO experience raises a question extending far beyond the circumstances of one founder.',
      'How many young researchers in Kashmir have conceived meaningful scientific initiatives only to discover that enthusiasm alone cannot sustain them?',
      'How many independent projects have disappeared because there was no financial support, institutional encouragement, mentorship or collective recognition of their potential?',
      'A society does not always lose its intellectual capacity through visible catastrophe. Sometimes it loses that capacity quietly, through indifference towards ideas that have not yet become successful.',
      'Scientific initiatives cannot be nurtured merely by celebrating them after they have achieved recognition elsewhere. They require encouragement when they are fragile, uncertain and still struggling to survive.',
      'The challenge is not to assign indiscriminate blame. It is to examine whether society possesses the collective consciousness necessary to recognize intellectual potential before it is lost.',
    ],
  },
  {
    roman: 'IV',
    title: 'A Quarter Century of Silence',
    subtitle: 'An Interrupted Institution, Not an Abandoned Commitment',
    paragraphs: [
      'The operational dormancy of ESRO did not represent a rejection of its founding purpose.',
      "Life circumstances changed. Professional responsibilities expanded. Scientific experience accumulated. New technologies emerged that transformed humanity's capacity to observe and understand the Earth.",
      'Throughout this period, Kashmir continued to confront environmental pressures requiring increasingly sophisticated scientific responses.',
      'The original vision remained relevant, even as the means to realize it were still developing.',
      'What appeared outwardly as institutional silence was not necessarily the disappearance of responsibility.',
      'Some visions require years of preparation before they can acquire the capacity to endure.',
    ],
  },
  {
    roman: 'V',
    title: 'From Kashmir to the United States',
    subtitle: 'When Geography Changed but Responsibility Remained',
    paragraphs: [
      "The founder's professional journey eventually led him to the United States, where experience in environmental science, remote sensing, geospatial technologies and critical infrastructure planning expanded both his scientific perspective and his capacity to act.",
      'There is a profound irony in this journey.',
      'The same individual who once could not financially sustain a few environmental web pages in Kashmir gradually acquired the resources abroad to build a far more advanced environmental institution serving his homeland.',
      'Distance did not extinguish responsibility.',
      'Instead, it created an opportunity to return accumulated knowledge, scientific experience, technological capacity and personal resources to the region that first inspired the vision.',
    ],
  },
  {
    roman: 'VI',
    title: 'The Moment of Scientific Reawakening',
    subtitle: 'NASA ARSET · Applied Remote Sensing Training on Harmful Algal Blooms (HABs)',
    paragraphs: [
      'The revival of the original ESRO vision did not emerge solely from the acquisition of financial resources. Its decisive catalyst emerged during a period of scientific learning.',
      "While undertaking NASA's Applied Remote Sensing Training (ARSET) on harmful algal blooms, Dr. Fayaz Ahmad Khan was exploring how satellite observations and remote sensing can inform the assessment of aquatic ecosystems, water quality and the extent of algal blooms.",
      'The experience brought the unfinished aspirations of his University of Jammu years into focus once again.',
      'The scientific landscape was vastly different from that of 1999–2001. Earth observation, satellite-derived environmental data, geospatial analysis and digital knowledge infrastructure offered capabilities that had once been beyond the reach of a modest independent environmental organization.',
      'A difficult and compelling question emerged: why could such capabilities not be applied systematically to the environmental challenges of Kashmir, beginning with its lakes and extending to its rivers, wetlands, forests, glaciers and vulnerable mountain ecosystems?',
      'The original vision had not disappeared. It had waited for the resources and opportunities required to give it a more enduring institutional form.',
      'The founder now had the opportunity to bring together the accumulated knowledge of his professional journey, emerging scientific technologies, personal resources and philanthropic and corporate social responsibility support.',
      "The training became the scientific catalyst for reviving ESRO's underlying purpose through Kashmir EcoWatch. An initiative once limited by the cost of a few web pages could now aspire to become an integrated environmental intelligence, research and education institution serving the Western Himalayas.",
      'What began with scientific learning about harmful algal blooms expanded into a wider commitment to understanding, documenting and protecting the living Earth.',
    ],
    emphasizedCoda: 'The vision was not born anew. It was reawakened.',
    arsetProvenanceBlock: {
      trainingReferenceText:
        "NASA's public training materials identify a course titled Introduction to Remote Sensing of Harmful Algal Blooms, linked below for public scientific context. The founder's personal participation and its role as an intellectual catalyst are documented as founder-supplied historical recollections; precise personal attendance dates or completion certificates are withheld until independently documented and are not inferred from NASA's published course schedule.",
      agendaUrl: NASA_ARSET_HABS_AGENDA_URL,
      introMaterialUrl: NASA_ARSET_HABS_INTRO_URL,
      institutionalDisclosureText:
        "NASA ARSET is acknowledged solely as the scientific training context that inspired the founder's revival of the initiative. This does not imply NASA sponsorship, endorsement, partnership, employment, certification of Kashmir EcoWatch, or operational involvement.",
    },
  },
  {
    roman: 'VII',
    title: 'Returning Knowledge and Resources to Kashmir',
    subtitle: 'Philanthropy, Personal Responsibility and Corporate Social Responsibility',
    paragraphs: [
      "The revival of the original vision has been made possible through the founder's accumulated professional capabilities, personal philanthropic commitments and the supporting institutional framework associated with his business enterprises.",
      'Alongside his professional responsibilities, the founder has established enterprises whose corporate social responsibility initiatives can contribute technological resources, digital infrastructure and institutional support towards public-interest objectives.',
      'Through Dr. Kumar Foundation USA, Kumar Trust USA and authorized corporate social responsibility contributions, Kashmir EcoWatch is intended to pursue a more sustainable institutional model than was possible during the early ESRO years.',
      'The objective is not to transform environmental knowledge into a commercial privilege.',
      'It is to return knowledge and resources to Kashmir through a scientific institution dedicated to research, education, ecological stewardship and public engagement.',
    ],
  },
  {
    roman: 'VIII',
    title: 'From ESRO to a Global Scientific Institution',
    subtitle: 'The Institutional Resurrection of an Earlier Vision',
    paragraphs: [
      'Today, the ambition that once struggled to survive through a modest website finds expression in:',
    ],
    institutionPlaque: {
      primary: "Dr. Kumar's Kashmir EcoWatch",
      secondary: 'Global Institute for Advanced Environmental Studies',
      tertiary: 'Integrated Environmental Intelligence & Earth Systems Observatory',
      postPlaqueParagraphs: [
        'Kashmir EcoWatch integrates Earth observation, remote sensing, geospatial analytics, Earth systems science, ecosystem science, climate intelligence, hydrological modelling, biodiversity informatics and environmental risk assessment.',
        'Its institutional objectives encompass scientific research, advanced education, ecological conservation, evidence-based governance, environmental intelligence and public engagement across the Western Himalayas.',
        'The scale of the technology has changed. The institutional architecture has expanded. The scientific disciplines have multiplied.',
        "But the underlying commitment remains connected to the vision conceived during the founder's university years.",
      ],
    },
  },
  {
    roman: 'IX',
    title: "An Uncomfortable Question for Kashmir's Collective Conscience",
    subtitle: 'Would the Same Vision Survive Today?',
    paragraphs: [
      'The most important lesson of this institutional journey is not that one individual eventually acquired the resources necessary to revive an earlier ambition.',
      'The more important question concerns those who may never receive such an opportunity.',
      'Would a young environmental researcher beginning a similar journey in Kashmir today receive the encouragement necessary to sustain an independent scientific initiative?',
      'Would institutions recognize the value of a vision before it acquired international visibility?',
      'Would society support intellectual ambition while it was still vulnerable, or wait until somebody else had provided the opportunities necessary for its success?',
      'Why should meaningful scientific initiatives have to leave their homeland before acquiring the resources needed to serve it?',
      'Kashmir EcoWatch seeks neither sympathy for its historical limitations nor applause for its revival.',
      'Its history should instead encourage reflection on the collective responsibility of nurturing knowledge, protecting intellectual potential and supporting scientific ambition when it matters most.',
      'A society loses more than individual talent when it fails to nurture its thinkers.',
      'It loses possibilities that may never return.',
    ],
  },
] as const;

const CONTINUITY_STAGES_8: readonly ContinuityStage[] = [
  {
    stageLabel: 'Stage 1 · Academic Origins',
    period: '1999–2001',
    heading: 'University of Jammu',
    description: 'Environmental science, academic inquiry and social responsibility.',
  },
  {
    stageLabel: 'Stage 2 · Institutional Foundation',
    period: '1999–2001',
    heading: 'Environment Service Research Organization (ESRO)',
    description: 'Formal registration and early digital environmental engagement.',
  },
  {
    stageLabel: 'Stage 3 · Operational Dormancy',
    heading: 'Financial and operational limitations',
    description: 'The original website becomes unsustainable; active organizational operations enter dormancy.',
    isDormant: true,
    dormancyStateLabel: 'Interrupted Operations · Dormant Interval',
  },
  {
    stageLabel: 'Stage 4 · Professional Evolution',
    heading: 'Scientific, Geospatial & Infrastructure Experience',
    description:
      'Development of scientific knowledge, professional experience and technological capabilities.',
  },
  {
    stageLabel: 'Stage 5 · Scientific Reawakening',
    heading:
      'NASA ARSET: Applied Remote Sensing Training on Harmful Algal Blooms (HABs)',
    description:
      "The founder's scientific learning about satellite-based water quality and aquatic ecosystem monitoring catalyzes the revival of the earlier environmental vision.",
    integrityFootnote:
      'Documented scientific training catalyst; does not imply NASA institutional affiliation, endorsement, or an inferred attendance date from public schedules.',
  },
  {
    stageLabel: 'Stage 6 · Philanthropic and CSR Support',
    heading: 'Dr. Kumar Foundation USA · Kumar Trust USA · Authorized CSR',
    description:
      'Personal commitments, Dr. Kumar Foundation USA, Kumar Trust USA and authorized CSR support.',
  },
  {
    stageLabel: 'Stage 7 · Institutional Revival',
    period: '2026',
    heading: "Dr. Kumar's Kashmir EcoWatch",
    description:
      'Revival of the foundational commitment as a multidisciplinary environmental intelligence and research institution.',
  },
  {
    stageLabel: 'Stage 8 · Enduring Purpose',
    heading: 'Knowledge Return Across the Western Himalayas',
    description:
      'Scientific knowledge return, environmental intelligence, ecological stewardship and public-interest education across the Western Himalayas.',
  },
] as const;

/**
 * Data-driven archival evidence registry supporting all 8 documentary categories.
 * Strictly renders ONLY verified entries (`verified === true`) so zero unverified,
 * fabricated, or empty placeholder cards ever appear in production.
 */
const ARCHIVAL_DOCUMENTARY_RECORDS: readonly ArchivalDocumentaryEntry[] = [
  {
    id: 'esro-reg-doc',
    categoryId: 'esro_registration',
    categoryLabel: 'Original ESRO Registration Documentation',
    title: 'ESRO Registration Record (1999–2001)',
    summary: '',
    verified: false,
  },
  {
    id: 'esro-web-materials',
    categoryId: 'historical_website',
    categoryLabel: 'Authenticated Historical Website Materials',
    title: 'Early ESRO Digital Pages',
    summary: '',
    verified: false,
  },
  {
    id: 'univ-jammu-photos',
    categoryId: 'university_photographs',
    categoryLabel: 'University-Era Photographs',
    title: 'University of Jammu Academic Period Photographs',
    summary: '',
    verified: false,
  },
  {
    id: 'esro-correspondence',
    categoryId: 'organizational_correspondence',
    categoryLabel: 'Original Organizational Correspondence',
    title: 'Early ESRO Institutional Correspondence',
    summary: '',
    verified: false,
  },
  {
    id: 'esro-foundational-research',
    categoryId: 'foundational_research',
    categoryLabel: 'Foundational Research Documents',
    title: 'Early Environmental Study Notes & Baselines',
    summary: '',
    verified: false,
  },
  {
    id: 'founder-historical-account',
    categoryId: 'founder_historical_account',
    categoryLabel: 'Founder-Supplied Historical Account · Verified Narrative Record',
    title:
      'Founding Chronology of the Environment Service Research Organization (ESRO, 1999–2001) & Institutional Revival (2026)',
    summary:
      'Authoritative founder-supplied historical account by Dr. Fayaz Ahmad Khan recording the conception and formal registration of ESRO during his academic studies at the University of Jammu (1999–2001), the subsequent operational dormancy when web-hosting costs became unsustainable, and the revival of that unfinished responsibility in 2026.',
    verified: true,
  },
  {
    id: 'nasa-arset-public-course',
    categoryId: 'nasa_arset_public_course_reference',
    categoryLabel: 'Verified Public Scientific Training Reference · Contextual Curriculum',
    title:
      'NASA Applied Remote Sensing Training (ARSET): Introduction to Remote Sensing of Harmful Algal Blooms',
    summary:
      'Official publicly published curriculum materials for the NASA ARSET course on satellite observation of harmful algal blooms and aquatic water quality. Linked strictly as public scientific context for the training theme referenced in the founder’s account (distinct from personal enrollment records and carrying zero implication of NASA affiliation or endorsement).',
    verified: true,
    externalLinks: [
      {
        label: 'Official Course Agenda (NASA Applied Sciences PDF)',
        url: NASA_ARSET_HABS_AGENDA_URL,
      },
      {
        label: 'Official Introductory Session Material (Session 1 PDF)',
        url: NASA_ARSET_HABS_INTRO_URL,
      },
    ],
  },
  {
    id: 'nasa-arset-personal-cert',
    categoryId: 'nasa_arset_personal_participation_record',
    categoryLabel: 'Personal Training Participation Record',
    title: 'Authenticated Personal NASA ARSET Enrollment / Completion Record',
    summary: '',
    verified: false,
  },
] as const;

const CLOSING_MANUSCRIPT = {
  heading: 'The Commitment Never Changed',
  paragraphs: [
    'A quarter century ago, an environmental vision struggled to survive because the resources required to sustain it were unavailable.',
    'The scientific reawakening during NASA ARSET training on harmful algal blooms helped reconnect that earlier vision with the possibilities of modern Earth observation.',
    'Today, that vision has acquired scientific capabilities, technological infrastructure and institutional support far beyond what its founder could have afforded during his university years.',
    "The founder's geographical circumstances have changed.",
    'His financial circumstances have changed.',
    'His scientific capabilities have changed.',
    'His commitment has not.',
    'Kashmir EcoWatch stands not simply as an expression of technological advancement, but as a reminder that intellectual responsibility can endure even when circumstances temporarily prevent its realization.',
    'The most painful question is not why ESRO could not sustain its early operations.',
    'It is whether Kashmir has developed, during the intervening quarter century, the collective consciousness necessary to ensure that another young researcher does not encounter the same fate.',
  ],
  highlightedLines: [
    'In his university years, he had the vision but lacked the resources.',
    'Today, he possesses the vision and the resources.',
    'What remains to be seen is whether Kashmir possesses the collective consciousness to recognize their significance.',
  ],
} as const;

const RELATED_INSTITUTIONAL_PAGES = [
  { label: 'About KEW', href: '/about' },
  { label: 'Message', href: '/about/message' },
  { label: 'Our Mission', href: '/about/mission' },
  { label: 'Governance', href: '/about/governance' },
  { label: 'Institutional Leadership', href: '/about/founder' },
  { label: 'CSR & Grants', href: '/about/csr-collaborations' },
  { label: 'Support KEW', href: '/about/support-sponsorship' },
] as const;

const originsWebPageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  '@id': `${CANONICAL_SITE_URL}/about/our-origins#webpage`,
  url: `${CANONICAL_SITE_URL}/about/our-origins`,
  name: 'Our Origins & Legacy: From ESRO to Kashmir EcoWatch | Kashmir EcoWatch',
  headline: 'A Vision Deferred, Not Abandoned — A Quarter Century of Unfinished Responsibility',
  description:
    "Discover Kashmir EcoWatch's ESRO origins (1999–2001), its scientific reawakening during NASA ARSET training on harmful algal blooms, and its 2026 institutional revival.",
  inLanguage: 'en',
  isPartOf: {
    '@id': WEBSITE_ENTITY_ID,
  },
  about: {
    '@id': ORGANIZATION_ENTITY_ID,
  },
  author: {
    '@type': 'Person',
    '@id': KEW_IDENTITY.founder.entityId,
    name: KEW_IDENTITY.founder.name,
    url: KEW_IDENTITY.founder.url,
  },
};

export default function OurOriginsAndLegacyPage() {
  const verifiedArchivalEntries = ARCHIVAL_DOCUMENTARY_RECORDS.filter((entry) => entry.verified);

  return (
    <main
      className={`${styles.pageShell} text-slate-100 selection:bg-amber-200/20 selection:text-amber-100`}
    >
      <JsonLd id="kew-our-origins-webpage" data={originsWebPageJsonLd} />

      {/* ─── 01. Cinematic Companion Hero ───────────────────────────────────── */}
      <Heading
        className={`kew-origins-founder-hero ${styles.heroStage}`}
        icon={<Landmark className="w-5 h-5 text-emerald-400" />}
        label="INSTITUTIONAL MEMORY & COLLECTIVE CONSCIENCE"
        title={
          <span className={styles.heroHeadlineBlock}>
            <span className="kew-hero-headline-gradient block w-full leading-[1.14] pb-1 sm:pb-1.5 overflow-visible whitespace-normal break-words bg-gradient-to-r from-emerald-400 via-teal-300 to-teal-200 bg-clip-text text-transparent">
              A Vision Deferred, Not Abandoned
            </span>
            <span className={styles.heroSubtitleRow}>
              <span className={styles.heroGoldSubtitle}>
                A Quarter Century of Unfinished Responsibility
              </span>
            </span>
          </span>
        }
        subtitle="From the Environment Service Research Organization (1999–2001), through a scientific reawakening during NASA ARSET training, to Dr. Kumar's Kashmir EcoWatch."
        images={[FOUNDER_CONTEMPORARY_PORTRAIT_PATH]}
        visualAttribution="Contemporary Founder Portrait: Dr. Fayaz Ahmad Khan (KEW Institutional Archive · Non-Archival)"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About', href: '/about' },
          { label: 'Our Origins & Legacy' },
        ]}
        actions={
          <>
            <div className={styles.heroCallingWrapper}>
              <span className={styles.heroCallingLine}>
                The resources changed. The geography changed. The circumstances changed. The
                commitment never did.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#opening-manuscript"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/50 transition-all duration-200"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/about/mission"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200/30 bg-[#080E1C]/80 hover:bg-slate-900/90 text-white font-semibold text-sm transition-all duration-200 backdrop-blur-sm"
              >
                <Compass className="w-4 h-4 text-emerald-400" />
                <span>Explore Institutional Mission</span>
              </Link>
            </div>
          </>
        }
      />

      {/* ─── Institutional Historical Manuscript Surface ────────────────────── */}
      <div data-kew-dark-surface="true" className={styles.manuscriptSurface}>
        <div className={styles.manuscriptContainer}>
          {/* ─── 02. Opening Manuscript ──────────────────────────────────────── */}
          <section
            id="opening-manuscript"
            aria-labelledby="opening-manuscript-heading"
            className="scroll-mt-24"
          >
            <div className={styles.readingColumn}>
              <span className={styles.rubric}>{OPENING_MANUSCRIPT.sectionIdentifier}</span>
              <h2 id="opening-manuscript-heading" className={styles.manuscriptTitle}>
                {OPENING_MANUSCRIPT.heading}
              </h2>
              <p className={styles.openingEpigraph}>{OPENING_MANUSCRIPT.italicIntroduction}</p>

              <div className={styles.shortGoldRule} aria-hidden="true" />

              <p className={styles.leadProse}>{OPENING_MANUSCRIPT.paragraphs[0]}</p>

              <div className={styles.bodyProseGroup}>
                {OPENING_MANUSCRIPT.paragraphs.slice(1).map((para, idx) => (
                  <p key={idx} className={styles.bodyProse}>
                    {para}
                  </p>
                ))}
              </div>
            </div>

            {/* ─── 03. Three Foundational Commitments ────────────────────────── */}
            <div className={styles.triadSection} aria-label="Three foundational commitments">
              <div className={styles.triadGrid}>
                {THREE_FOUNDATIONAL_COMMITMENTS.map((item) => (
                  <div key={item.rubric} className={styles.triadItem}>
                    <span className={styles.triadHeading}>{item.rubric}</span>
                    <p className={styles.triadStatement}>{item.statement}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className={styles.ornamentalRule} aria-hidden="true">
            <span className={styles.ornamentalRuleLine} />
            <span className={styles.ornamentalDiamond} />
            <span className={styles.ornamentalRuleLine} />
          </div>

          {/* ─── 04. Nine Chapters of Institutional Evolution (I–IX) ─────────── */}
          <section
            id="nine-chapters"
            aria-labelledby="nine-chapters-heading"
            className="scroll-mt-24"
          >
            <div className={`${styles.readingColumn} ${styles.chaptersIntro}`}>
              <span className={styles.rubric}>Nine Chapters of Institutional Evolution</span>
              <h2 id="nine-chapters-heading" className={styles.sectionTitle}>
                From University Aspiration to Scientific Revival
              </h2>
              <p className={styles.sectionIntroProse}>
                Nine historical chapters tracing the founding of the Environment Service Research
                Organization (1999–2001), its painful financial interruption, its scientific
                reawakening through modern Earth observation training, and its resurrection as
                Kashmir EcoWatch.
              </p>
            </div>

            <div className={styles.chapterList}>
              {NINE_EVOLUTION_CHAPTERS.map((chapter) => (
                <article key={chapter.roman} className={styles.chapterArticle}>
                  <div className={styles.readingColumn}>
                    <div className={styles.chapterLayout}>
                      <div className={styles.chapterNumeral} aria-hidden="true">
                        {chapter.roman}
                      </div>
                      <div className={styles.chapterContent}>
                        <h3 className={styles.chapterTitle}>
                          <span className="sr-only">{chapter.roman}. </span>
                          {chapter.title}
                        </h3>
                        <p className={styles.chapterSubtitle}>{chapter.subtitle}</p>

                        <div className={styles.chapterProseStack}>
                          {chapter.paragraphs.map((para, idx) => (
                            <p key={idx} className={styles.chapterProse}>
                              {para}
                            </p>
                          ))}

                          {chapter.emphasizedCoda && (
                            <p className={styles.chapterEmphasisLine}>{chapter.emphasizedCoda}</p>
                          )}

                          {chapter.institutionPlaque && (
                            <>
                              <div className={styles.chapterInstitutionPlaque}>
                                <span className={styles.plaquePrimary}>
                                  {chapter.institutionPlaque.primary}
                                </span>
                                <span className={styles.plaqueSecondary}>
                                  {chapter.institutionPlaque.secondary}
                                </span>
                                <span className={styles.plaqueTertiary}>
                                  {chapter.institutionPlaque.tertiary}
                                </span>
                              </div>
                              {chapter.institutionPlaque.postPlaqueParagraphs.map((para, idx) => (
                                <p key={`post-${idx}`} className={styles.chapterProse}>
                                  {para}
                                </p>
                              ))}
                            </>
                          )}
                        </div>

                        {chapter.arsetProvenanceBlock && (
                          <div className={styles.chapterAuthenticityPanel}>
                            <p className={styles.authenticityNote}>
                              <strong className={styles.strongIvory}>
                                Training reference and authenticity:
                              </strong>{' '}
                              {chapter.arsetProvenanceBlock.trainingReferenceText}
                            </p>
                            <div className={styles.authenticityLinks}>
                              <a
                                href={chapter.arsetProvenanceBlock.agendaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.sourceLink}
                              >
                                <span>Official Course Agenda (HABs_Agenda.pdf)</span>
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                              </a>
                              <a
                                href={chapter.arsetProvenanceBlock.introMaterialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.sourceLink}
                              >
                                <span>Official Introductory Material (Session 1 PDF)</span>
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </div>
                            <p className={styles.authenticityNote}>
                              <strong className={styles.strongIvory}>
                                Institutional disclosure:
                              </strong>{' '}
                              {chapter.arsetProvenanceBlock.institutionalDisclosureText}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className={styles.ornamentalRule} aria-hidden="true">
            <span className={styles.ornamentalRuleLine} />
            <span className={styles.ornamentalDiamond} />
            <span className={styles.ornamentalRuleLine} />
          </div>

          {/* ─── 05. Eight-Stage Institutional Continuity Visualization ─────── */}
          <section
            id="institutional-continuity"
            aria-labelledby="continuity-heading"
            className={`${styles.continuumSection} scroll-mt-24`}
          >
            <div className={styles.readingColumn}>
              <span className={styles.rubric}>THE CONTINUITY OF A VISION</span>
              <h2 id="continuity-heading" className={styles.sectionTitle}>
                From Academic Aspiration to Global Environmental Intelligence
              </h2>
              <p className={styles.sectionIntroProse}>
                An honest historical chronology distinguishing early academic foundation (1999–2001)
                and intervening operational dormancy from the scientific reawakening and 2026
                institutional revival of Kashmir EcoWatch.
              </p>

              <ol className={styles.continuumList}>
                {CONTINUITY_STAGES_8.map((stage) => (
                  <li
                    key={stage.stageLabel}
                    className={
                      stage.isDormant ? styles.continuumStepDormant : styles.continuumStep
                    }
                  >
                    <div className={styles.continuumHeaderRow}>
                      <span
                        className={
                          stage.isDormant ? styles.continuumRubricDormant : styles.continuumRubric
                        }
                      >
                        {stage.stageLabel}
                      </span>
                      {stage.period && (
                        <span className={styles.continuumPeriodTag}>· {stage.period}</span>
                      )}
                      {stage.dormancyStateLabel && (
                        <span className={styles.dormancyBadge}>{stage.dormancyStateLabel}</span>
                      )}
                    </div>
                    <h3
                      className={
                        stage.isDormant ? styles.continuumHeadingDormant : styles.continuumHeading
                      }
                    >
                      {stage.heading}
                    </h3>
                    <p className={styles.continuumSubline}>{stage.description}</p>
                    {stage.integrityFootnote && (
                      <p className={styles.continuumFootnote}>{stage.integrityFootnote}</p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <div className={styles.ornamentalRule} aria-hidden="true">
            <span className={styles.ornamentalRuleLine} />
            <span className={styles.ornamentalDiamond} />
            <span className={styles.ornamentalRuleLine} />
          </div>

          {/* ─── 06. Historical Archive & Documentary Evidence ───────────────── */}
          <section
            id="documentary-heritage"
            aria-labelledby="documentary-heritage-heading"
            className="scroll-mt-24"
          >
            <div className={styles.readingColumn}>
              <span className={styles.rubric}>INSTITUTIONAL MEMORY &amp; DOCUMENTARY HERITAGE</span>
              <h2 id="documentary-heritage-heading" className={styles.sectionTitle}>
                Preserving the Evidence of an Earlier Vision
              </h2>
              <p className={styles.sectionIntroProse}>
                Kashmir EcoWatch publishes historical records only as primary documents and dates
                are verified against documentary evidence.
              </p>

              {verifiedArchivalEntries.length > 0 && (
                <div className={styles.archiveLedger}>
                  {verifiedArchivalEntries.map((entry) => (
                    <article key={entry.id} className={styles.archiveItem}>
                      <span className={styles.archiveCategoryTag}>{entry.categoryLabel}</span>
                      <h3 className={styles.archiveItemTitle}>{entry.title}</h3>
                      <p className={styles.archiveItemSummary}>{entry.summary}</p>
                      {entry.externalLinks && entry.externalLinks.length > 0 && (
                        <div className={styles.authenticityLinks}>
                          {entry.externalLinks.map((lnk) => (
                            <a
                              key={lnk.url}
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.sourceLink}
                            >
                              <span>{lnk.label}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}

              <div className={styles.archiveAssemblyNotice}>
                <span className={styles.colophonLabel}>
                  Primary Archival Assembly &amp; Authentication Notice
                </span>
                <p className={styles.colophonText}>
                  Primary physical and digital records from the 1999–2001 University of Jammu and
                  ESRO period — including original registration documentation, preserved early
                  website materials, university-era photographs, organizational correspondence,
                  foundational study papers, and personal NASA ARSET training completion records —
                  are currently being assembled and authenticated for future archival publication.
                  No reconstructed documents, registration numbers, or inferred attendance dates are
                  displayed prior to primary verification.
                </p>
              </div>
            </div>
          </section>

          <div className={styles.ornamentalRule} aria-hidden="true">
            <span className={styles.ornamentalRuleLine} />
            <span className={styles.ornamentalDiamond} />
            <span className={styles.ornamentalRuleLine} />
          </div>

          {/* ─── 07. Closing Philosophical Manuscript ────────────────────────── */}
          <section
            id="closing-reflection"
            aria-labelledby="closing-reflection-heading"
            className="scroll-mt-24"
          >
            <div className={styles.readingColumn}>
              <span className={styles.rubric}>ENDURING STEWARDSHIP &amp; CONSCIENCE</span>
              <h2 id="closing-reflection-heading" className={styles.manuscriptTitle}>
                {CLOSING_MANUSCRIPT.heading}
              </h2>

              <div className={styles.shortGoldRule} aria-hidden="true" />

              <p className={styles.leadProse}>{CLOSING_MANUSCRIPT.paragraphs[0]}</p>

              <div className={styles.bodyProseGroup}>
                {CLOSING_MANUSCRIPT.paragraphs.slice(1).map((para, idx) => (
                  <p key={idx} className={styles.bodyProse}>
                    {para}
                  </p>
                ))}
              </div>

              <blockquote className={styles.closingHighlightBlock}>
                {CLOSING_MANUSCRIPT.highlightedLines.map((line, idx) => (
                  <p key={idx} className={styles.closingHighlightLine}>
                    {line}
                  </p>
                ))}
              </blockquote>
            </div>
          </section>

          {/* ─── 08. Photographic & Historical Provenance Colophon ───────────── */}
          <section
            aria-labelledby="origins-provenance-heading"
            className={styles.colophonSection}
          >
            <div className={`${styles.readingColumn} ${styles.colophonStack}`}>
              <div className={styles.colophonNote}>
                <span id="origins-provenance-heading" className={styles.colophonLabel}>
                  Photographic Source &amp; Temporal Distinction
                </span>
                <p className={styles.colophonText}>
                  The hero portrait depicts{' '}
                  <strong className={styles.strongIvory}>Dr. Fayaz Ahmad Khan</strong> in an
                  authorized <strong className={styles.strongIvory}>contemporary</strong> portrait
                  from the Kashmir EcoWatch Institutional Archive. It is explicitly distinguished
                  from archival 1999–2001 University of Jammu or ESRO-era photography, which will be
                  added to the Documentary Heritage ledger only if authenticated historical prints
                  are recovered.
                </p>
              </div>

              <div className={styles.colophonNote}>
                <span className={styles.colophonLabel}>
                  Historical Chronology &amp; Institutional Non-Affiliation Standard
                </span>
                <p className={styles.colophonText}>
                  Historical origins of the{' '}
                  <strong className={styles.strongIvory}>
                    Environment Service Research Organization (ESRO)
                  </strong>{' '}
                  are recorded as <strong className={styles.strongIvory}>1999–2001</strong> pending
                  archival verification of the exact registration instrument, followed by an
                  extended period of operational dormancy prior to the{' '}
                  <strong className={styles.strongIvory}>2026</strong> institutional revival of
                  Kashmir EcoWatch. References to NASA&apos;s Applied Remote Sensing Training
                  (ARSET) identify the educational context that inspired the scientific revival of
                  the vision and imply zero NASA sponsorship, endorsement, certification, or
                  partnership.
                </p>
              </div>
            </div>
          </section>

          {/* ─── 09. Related Institutional Pages ─────────────────────────────── */}
          <nav aria-label="Related institutional pages" className={styles.closingNavSection}>
            <div className={styles.readingColumn}>
              <span className={styles.rubric}>
                INSTITUTIONAL CONTINUITY &amp; PUBLIC RESPONSIBILITY
              </span>
              <h2 className={styles.closingHeading}>
                From Historical Origins to Scientific Stewardship
              </h2>
              <p className={styles.closingSummary}>
                Explore the philosophical principles, governance safeguards, leadership credentials,
                and philanthropic stewardship sustaining Kashmir EcoWatch across the Western
                Himalayas.
              </p>

              <div className={styles.closingLinksRow}>
                {RELATED_INSTITUTIONAL_PAGES.map((item) => (
                  <Link key={item.href} href={item.href} className={styles.closingLink}>
                    <span>{item.label}</span>
                    <ArrowRight className={styles.closingLinkArrow} />
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>
      </div>
    </main>
  );
}
