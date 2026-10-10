import type { TrainingInstitution } from './types';

/**
 * NAMED POLICE TRAINING INSTITUTIONS.
 *
 * ---------------------------------------------------------------------------
 * A THRESHOLD TWO WAVES REFUSED TO LOWER, AND ONE WAVE CLEARED
 * ---------------------------------------------------------------------------
 * Wave 35 specified this family and did not build it: three candidates of twelve met the
 * standard. Wave 43 re-ran it and refused again, recording that the binding constraint was
 * access rather than effort — official police-training sites returned 403 or 404 to automated
 * requests far more often than police sites did.
 *
 * The threshold was stated then and is unchanged now: **twelve or more institutions
 * content-confirmed on official sources, across at least six systems, each with canonical name,
 * operator, official URL, active status and at least one training function.** Wave 58 probed 76
 * candidates and cleared it with twelve across twelve. Nothing was relaxed to get there; the
 * candidates that failed are enumerated in docs/research/wave-58-training-institutions.md.
 *
 * ---------------------------------------------------------------------------
 * THE RULES THAT ARE NOT NEGOTIABLE
 * ---------------------------------------------------------------------------
 * 1. **A training provider is not a recruiting authority.** `recruitingAuthority` is required
 *    on every record and is `no` on eleven of twelve. A reader who applies to an academy
 *    instead of to a police service has been misled by our modelling, not by the institution.
 *
 * 2. **"Academy" is not one thing.** The DHPol teaches nobody at entry and exists for a
 *    mid-career master's degree. Denmark's Politiskolen is an entry school. Norway's
 *    Politihøgskolen teaches more continuing students than bachelor students. They share a
 *    family and share almost nothing else, which is why `trainingFunctions` is a set rather
 *    than a type.
 *
 * 3. **A degree is claimed only where the institution claims it.** `degreeAward` is
 *    `not-established` on nine of twelve records, and that is the honest answer: naming a
 *    bachelor programme is not the same as stating a degree-awarding status. No field here can
 *    express recognition of a qualification in another jurisdiction, and none ever should.
 *
 * 4. **No course modelling.** No tuition, no deadlines, no acceptance rate, no outcome, no
 *    ranking, no course list. Those were considered and refused: they are the fields that turn
 *    a reference work into a prospectus, and most of them decay faster than we can re-check.
 */
export const TRAINING_INSTITUTIONS: readonly TrainingInstitution[] = [
  {
    slug: 'politieacademie',
    officialName: 'Politieacademie',
    englishName: 'Police Academy of the Netherlands',
    countryCode: 'NL',
    countryName: 'Netherlands',
    countrySlug: 'netherlands',
    operator:
      'Part of the Netherlands police since 2017, and at the same time an independent administrative body (zelfstandig bestuursorgaan) reporting directly to the Ministry of Justice and Security.',
    operatorSourceId: 'nl-politieacademie-organisatiestructuur',
    operatorInstitutionSlug: 'politie-nederland',
    status: 'active',
    summary:
      'The education and knowledge institute for the Netherlands police — inside the service and, at the same time, an independent administrative body that sets its own policy.',
    whatItIs:
      'The Politieacademie states both halves of its position in consecutive sentences: it has been part of the police since 2017, and it is a zelfstandig bestuursorgaan, meaning it makes its own policy and carries out its own tasks. Those are not in tension. Being inside the organisation is a fact about position; being an independent administrative body is a fact about who decides what it does. Its reporting line runs past the police entirely, directly to the Ministry of Justice and Security, and its quality is judged from two directions at once — by the Inspectie Justitie en Veiligheid for its courses and examinations, and by the NVAO for its soundness as higher education.',
    trainingFunctions: ['initial-training', 'in-service-training', 'research'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.politieacademie.nl/',
    officialUrlSourceId: 'nl-politieacademie-over-ons',
    uncertainty: [
      'What the zbo form entails in Dutch administrative law was not established; the statute was not read and no legal consequence is claimed from the label.',
      'Whether the academy awards academic degrees in its own right is not stated on the pages read.',
    ],
    sources: ['nl-politieacademie-organisatiestructuur', 'nl-politieacademie-over-ons'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'politihogskolen',
    officialName: 'Politihøgskolen',
    englishName: 'Norwegian Police University College',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    operator:
      'The Norwegian police, which the institution describes itself as belonging to — “politiets utdanningsinstitusjon”.',
    operatorSourceId: 'no-politihogskolen-om-oss-2026',
    operatorInstitutionSlug: 'politiet-norge',
    status: 'active',
    summary:
      'The Norwegian police’s own education institution, whose stated mission joins teaching, research and dissemination rather than teaching alone.',
    whatItIs:
      'Politihøgskolen describes itself as the police’s education institution and states a societal mission of securing legal certainty, safety, law and order through education, research and dissemination — three functions named together, so teaching is one of three rather than the whole. It dates its own beginning to 1920, when the first twenty-four students enrolled at Statens politiskole. The institution publishes far more continuing and post-qualification students than bachelor students, which inverts the public picture of a police academy: the largest part of its teaching is for people who are already officers.',
    trainingFunctions: [
      'initial-training',
      'in-service-training',
      'academic-education',
      'research',
    ],
    degreeAward: 'not-established',
    admissionsNote:
      'Admission to the bachelor politiutdanning runs on an annual cycle with published requirements and deadlines; the requirements are the institution’s, not an employer’s.',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.politihogskolen.no/',
    officialUrlSourceId: 'no-politihogskolen-om-oss-2026',
    uncertainty: [
      'The institution names bachelor and master programmes but does not describe its own degree-awarding status on the page read, so none is claimed.',
      'Student numbers are published by the institution and are deliberately not carried here.',
    ],
    sources: ['no-politihogskolen-om-oss-2026', 'no-politihogskolen-opptakskrav'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'deutsche-hochschule-der-polizei',
    officialName: 'Deutsche Hochschule der Polizei',
    englishName: 'German Police University',
    acronym: 'DHPol',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    operator:
      'Borne jointly by the interior ministries and interior senators of the federation and the Länder.',
    operatorSourceId: 'de-dhpol-die-hochschule',
    status: 'active',
    summary:
      'A specialised state university for serving police officers from across Germany, whose central task is a two-year master’s degree taken mid-career rather than any entry training.',
    whatItIs:
      'The DHPol describes itself as a universitäre Spezialhochschule borne by the interior ministries and interior senators of the federation and the Länder, and states that its inclusion in North Rhine-Westphalian higher education law in December 2016 made its status as a state university precise in higher-education law. Its central task is an accredited two-year master’s degree, “Öffentliche Verwaltung – Polizeimanagement”, whose students are serving police officers from across the federal territory. It is the clearest case in this family of an institution that is unmistakably a university and equally unmistakably not a police academy: nobody enters policing through it.',
    trainingFunctions: ['leadership-training', 'academic-education', 'research'],
    degreeAward: 'awards-degrees',
    admissionsNote:
      'Its students are serving police officers; the master’s degree is a route to senior service rather than a route into policing.',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.dhpol.de/',
    officialUrlSourceId: 'de-dhpol-die-hochschule',
    uncertainty: [
      'Entry-level police training in Germany belongs to the sixteen Länder and is not described here.',
    ],
    sources: ['de-dhpol-die-hochschule'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'valsts-policijas-koledza',
    officialName: 'Valsts policijas koledža',
    englishName: 'State Police College',
    countryCode: 'LV',
    countryName: 'Latvia',
    operator:
      'Founded in 2006 by the Cabinet of Ministers as a higher education institution subordinate to the State Police.',
    operatorSourceId: 'lv-policijas-koledza-par-mums',
    operatorInstitutionSlug: 'valsts-policija',
    status: 'active',
    summary:
      'Latvia’s police college, subordinate to the State Police, and a member of a consortium that deliberately did not become a university.',
    whatItIs:
      'The college began in 1991 as a training centre of the Interior Ministry’s Police Department, and in 2006 the Cabinet of Ministers founded it as a higher education institution subordinate to the State Police. In 2022 it entered a consortium with Rīga Stradiņš University, the University of Latvia and the Ministry of the Interior, establishing an Internal Security Academy. The college is careful about what that consortium is: a cooperation format sharing the resources and academic staff of three institutions, explicitly WITHOUT creating a new legal person. An arrangement that looks like a merger and is stated not to be one is worth recording precisely, because the difference decides which body awards what.',
    trainingFunctions: ['initial-training', 'in-service-training', 'academic-education'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.policijas.koledza.gov.lv/',
    officialUrlSourceId: 'lv-policijas-koledza-par-mums',
    uncertainty: [
      'What qualifications the college awards in its own right, and what the consortium awards, are not distinguished on the page read.',
    ],
    sources: ['lv-policijas-koledza-par-mums'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'institut-suisse-de-police',
    officialName: 'Institut Suisse de Police',
    acronym: 'ISP',
    countryCode: 'CH',
    countryName: 'Switzerland',
    countrySlug: 'switzerland',
    operator:
      'A Conseil de fondation whose members represent, on a parity basis, the interests of the three main national regions and cultures.',
    operatorSourceId: 'ch-institut-suisse-police-organisation',
    status: 'active',
    summary:
      'Switzerland’s police institute, governed by a foundation council built to hold the country’s three main language regions in balance.',
    whatItIs:
      'The ISP is placed under the direct authority of a Conseil de fondation whose members represent the three main national regions and cultures on a parity basis. That governance is the institution: in a federal state where policing belongs to the cantons, a shared training institute can only exist if no region can outvote the others, and the foundation council is how that is arranged. The institute describes itself as organised around operational, leadership and support processes with a simple hierarchy.',
    trainingFunctions: ['in-service-training', 'specialist-training'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.institut-police.ch/',
    officialUrlSourceId: 'ch-institut-suisse-police-organisation',
    uncertainty: [
      'Cantonal police training arrangements are not described here, and the institute’s relationship to them was not established.',
    ],
    sources: ['ch-institut-suisse-police-organisation'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'cepol',
    officialName: 'CEPOL',
    englishName: 'European Union Agency for Law Enforcement Training',
    acronym: 'CEPOL',
    countryCode: 'EU',
    countryName: 'European Union',
    operator: 'An agency of the European Union.',
    operatorSourceId: 'eu-cepol-mission',
    status: 'active',
    summary:
      'The European Union’s law-enforcement training agency, which trains across borders rather than for any one member state’s service.',
    whatItIs:
      'CEPOL states that it facilitates the prevention of and fight against serious and organised crime, terrorism and emerging security threats by facilitating and enhancing cross-border cooperation through vocational training, and that it supports, develops, implements and coordinates standardised and specialised training in line with EU law enforcement training priorities. Its audience is staff of police, customs and other relevant services — which is the distinguishing feature: it trains people who already work for a national service, in the specific competence of working with one another.',
    trainingFunctions: ['in-service-training', 'specialist-training'],
    degreeAward: 'does-not-award-degrees',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.cepol.europa.eu/',
    officialUrlSourceId: 'eu-cepol-mission',
    uncertainty: [
      'CEPOL describes vocational training and names no academic qualification; how its training is recognised in any member state was not established.',
    ],
    sources: ['eu-cepol-mission'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'sicherheitsakademie',
    officialName: 'Sicherheitsakademie',
    englishName: 'Security Academy',
    acronym: 'SIAK',
    countryCode: 'AT',
    countryName: 'Austria',
    countrySlug: 'austria',
    operator:
      'The Federal Ministry of the Interior, whose staff it exists to educate, under the Sicherheitspolizeigesetz.',
    operatorSourceId: 'at-sicherheitsakademie',
    status: 'active',
    summary:
      'Austria’s statutory education and research body for the staff of the Federal Ministry of the Interior — a training institution whose existence is written into a policing act.',
    whatItIs:
      'The Sicherheitsakademie states that it is, under the Sicherheitspolizeigesetz, the education and research institution for the staff of the Federal Ministry of the Interior, and that its core competences lie in police and social sciences and in leadership, personality and organisational development. A training body named in the policing statute rather than constituted separately is an unusual arrangement in this family, and it means the academy’s existence does not depend on an administrative decision that could be reversed without amending the act.',
    trainingFunctions: ['in-service-training', 'leadership-training', 'research'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.bmi.gv.at/104/start.aspx',
    officialUrlSourceId: 'at-sicherheitsakademie',
    uncertainty: [
      'The Sicherheitspolizeigesetz was not fetched; the statutory basis rests on the academy’s own citation of it.',
      'Whether the academy delivers entry training for Austrian police officers was not established on the page read.',
    ],
    sources: ['at-sicherheitsakademie'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'poliisiammattikorkeakoulu',
    officialName: 'Poliisiammattikorkeakoulu',
    englishName: 'Police University College',
    countryCode: 'FI',
    countryName: 'Finland',
    countrySlug: 'finland',
    operator:
      'A national unit of the Finnish police under the National Police Board, named as such in law alongside the National Bureau of Investigation.',
    operatorSourceId: 'fi-poliisin-hallinto-110-1992',
    operatorInstitutionSlug: 'poliisihallitus',
    status: 'active',
    summary:
      'Finland’s Police University College, which the law and the police list among the police’s own national units rather than as an external provider.',
    whatItIs:
      'The Police Administration Act names the National Bureau of Investigation and the Police University College as the National Police Board’s national units, and the police’s own English page listed them the same way when it was read on 19 September 2026. That is what places the College: it is a national unit of the service, listed beside the country’s principal criminal investigation body, rather than a university that happens to teach police officers. The College uses the English name “Police University College” for itself.',
    trainingFunctions: ['initial-training', 'in-service-training'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://polamk.fi/',
    officialUrlSourceId: 'fi-polamk-site',
    uncertainty: [
      'The College’s programmes, admission arrangements and any degree-awarding status are NOT described on this page. An earlier note said its about page did not resolve; that is out of date — the page was read on 19 September 2026 and is cited where this site describes Finnish police education.',
      'The police’s own page has changed since it was read on 19 September 2026 and could not be read again (HTTP 403 on 10 October 2026), so what it says now is not known; the College’s place rests on the Act.',
    ],
    sources: [
      'fi-poliisin-hallinto-110-1992',
      'fi-poliisi-tasks-and-activities',
      'fi-polamk-site',
    ],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'home-team-academy',
    officialName: 'Home Team Academy',
    acronym: 'HTA',
    countryCode: 'SG',
    countryName: 'Singapore',
    countrySlug: 'singapore',
    operator: 'A department of the Ministry of Home Affairs.',
    operatorSourceId: 'sg-home-team-academy-about',
    status: 'active',
    summary:
      'Singapore’s central training academy for the Home Team, serving several departments rather than the police alone.',
    whatItIs:
      'The Home Team Academy opened in September 2006 and states that it is a department of the Ministry of Home Affairs. It describes its work as centralised leadership development training for Home Team officers and structured development for Home Team trainers. Its audience is the reason it is listed here rather than as a police academy: the Home Team spans several departments, and an academy built to train across all of them is a different institution from one built for a single force.',
    trainingFunctions: ['in-service-training', 'leadership-training'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.hta.gov.sg/',
    officialUrlSourceId: 'sg-home-team-academy-about',
    uncertainty: [
      'Whether the academy delivers entry training for the Singapore Police Force was not established; the page describes leadership and trainer development.',
    ],
    sources: ['sg-home-team-academy-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'federal-law-enforcement-training-centers',
    officialName: 'Federal Law Enforcement Training Centers',
    acronym: 'FLETC',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    operator:
      'The Department of Homeland Security, to which FLETC transferred from the Treasury Department on 1 March 2003.',
    operatorSourceId: 'us-fletc-history',
    status: 'active',
    summary:
      'The shared training organisation for United States federal law enforcement, built to end each agency training its own people separately.',
    whatItIs:
      'FLETC was founded in 1970 to answer a specific problem its own history states plainly: before then, training quality varied greatly between agencies, standardised training was an unexplored concept, and each agency independently trained its own personnel. It operates a collaborative model in which partner organisations deliver training unique to their missions while FLETC provides what is common to all law-enforcement officers. Its audience extends beyond federal agencies to state, local and tribal departments. It transferred from Treasury to the Department of Homeland Security on 1 March 2003.',
    trainingFunctions: ['initial-training', 'in-service-training', 'specialist-training'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://www.fletc.gov/',
    officialUrlSourceId: 'us-fletc-about',
    uncertainty: [
      'FLETC trains officers recruited by other agencies; which agencies send which officers was not established here.',
    ],
    sources: ['us-fletc-about', 'us-fletc-history'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'academia-nacional-de-policia',
    officialName: 'Academia Nacional de Polícia',
    englishName: 'National Police Academy',
    acronym: 'ANP',
    countryCode: 'BR',
    countryName: 'Brazil',
    countrySlug: 'brazil',
    operator:
      'The Polícia Federal, which publishes the academy as part of its own composition.',
    operatorSourceId: 'br-anp-institucional',
    operatorInstitutionSlug: 'policia-federal-brasil',
    status: 'active',
    summary:
      'The Brazilian Federal Police’s own academy in Brasília, described by the force as the entry point into the Polícia Federal.',
    whatItIs:
      'The Polícia Federal publishes the Academia Nacional de Polícia as part of its own composition and describes it as the entry point to the force. It was created in 1960 as the Academia de Polícia and later renamed and moved to a larger site in Brasília. Being described by a force as its own entry point is a precise and unusual claim in this family: most of these institutions train people the service has already recruited, and this one is presented as the door.',
    trainingFunctions: ['initial-training', 'in-service-training'],
    degreeAward: 'not-established',
    admissionsNote:
      'The force calls the academy the entry point to the Polícia Federal. Whether the academy itself decides admission, or the force recruits and then sends people to it, is NOT stated and is not inferred here.',
    recruitingAuthority: 'not-established',
    officialUrl:
      'https://www.gov.br/pf/pt-br/assuntos/academia-nacional-de-policia-anp/institucional',
    officialUrlSourceId: 'br-anp-institucional',
    uncertainty: [
      'Whether the academy recruits, or receives people the force has recruited, was not established — which is why recruitingAuthority is left unresolved rather than answered.',
      'The page carries superlative claims and cumulative graduate totals; neither is published.',
    ],
    sources: ['br-anp-institucional'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'politiskolen',
    officialName: 'Politiskolen',
    englishName: 'The Police School',
    countryCode: 'DK',
    countryName: 'Denmark',
    countrySlug: 'denmark',
    operator:
      'The Danish police, which publishes the school under “Om politiet” on its own site.',
    operatorSourceId: 'dk-politiskolen',
    operatorInstitutionSlug: 'dansk-politi',
    status: 'active',
    summary:
      'The Danish police’s own school, delivering the police educations from two named education centres.',
    whatItIs:
      'The Danish police publishes Politiskolen as part of itself, and describes the police educations it delivers as developing a candidate mentally and physically and opening several career routes. The school operates two education centres — Uddannelsescenter Vest in Vejle and Uddannelsescenter Øst in Brøndby — both reachable on police addresses. It is the plainest kind of institution in this family and a useful counterweight to the universities in it: a service’s own school, with premises, doing entry training.',
    trainingFunctions: ['initial-training', 'in-service-training'],
    degreeAward: 'not-established',
    recruitingAuthority: 'no',
    officialUrl: 'https://politi.dk/om-politiet/politiskolen',
    officialUrlSourceId: 'dk-politiskolen',
    uncertainty: [
      'Admission requirements are linked from the page rather than stated on it, and are not published here.',
    ],
    sources: ['dk-politiskolen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
];

/** Published institutions, which is what every consumer should read. */
export const PUBLISHED_TRAINING_INSTITUTIONS: readonly TrainingInstitution[] =
  TRAINING_INSTITUTIONS.filter((i) => i.contentStatus === 'published');

/** Those that get a page of their own. */
export const ROUTED_TRAINING_INSTITUTIONS: readonly TrainingInstitution[] =
  PUBLISHED_TRAINING_INSTITUTIONS;

export function getTrainingInstitution(slug: string): TrainingInstitution | undefined {
  return ROUTED_TRAINING_INSTITUTIONS.find((i) => i.slug === slug);
}

/** Canonical path for a routed training institution. */
export function trainingInstitutionPath(institution: TrainingInstitution): string {
  return `/police-training-institutions/${institution.slug}`;
}

/** Grouped by system, for the hub. Alphabetical by system name; order carries no meaning. */
export function trainingInstitutionsBySystem(): {
  countryCode: string;
  countryName: string;
  countrySlug?: string;
  institutions: TrainingInstitution[];
}[] {
  const by = new Map<string, TrainingInstitution[]>();
  for (const i of ROUTED_TRAINING_INSTITUTIONS) {
    const list = by.get(i.countryCode) ?? [];
    list.push(i);
    by.set(i.countryCode, list);
  }
  return [...by.entries()]
    .map(([countryCode, institutions]) => ({
      countryCode,
      countryName: institutions[0]!.countryName,
      countrySlug: institutions[0]!.countrySlug,
      institutions,
    }))
    .sort((a, b) => a.countryName.localeCompare(b.countryName, 'en'));
}
