import type { RankSystem } from './types';

/**
 * How police ranks work, one system at a time.
 *
 * ---------------------------------------------------------------------------
 * THE RULE THIS FILE EXISTS TO ENFORCE
 * ---------------------------------------------------------------------------
 * CROSS-COUNTRY RANK EQUIVALENCE IS FALSE, AND THERE IS NO FIELD FOR IT.
 *
 * The temptation is obvious and the data model refuses it. There is no
 * `equivalenceLevel`, no NATO-style code, no `correspondsTo`. Every rank's `order` is its
 * position in ITS OWN system and means nothing outside it. A Sergeant in Scotland sits second
 * of nine; a Sergeant in Japan sits second of nine as well — and the two organisations, the
 * authority the rank carries and the route to it have nothing to do with each other.
 *
 * ---------------------------------------------------------------------------
 * A LADDER IS NOT UNIVERSAL EITHER
 * ---------------------------------------------------------------------------
 * Three of the systems here have no single ordered ladder, and that is a finding rather than
 * a gap: Norway's police budget works in position codes, Singapore publishes schemes and
 * tracks, and Berlin enters officers into separate career tracks at different education
 * levels. `ranks: []` with `insteadOfALadder` is the honest record, and the test suite
 * requires the second whenever the first is empty.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS FILE DELIBERATELY DOES NOT CARRY
 * ---------------------------------------------------------------------------
 * ---------------------------------------------------------------------------
 * ONE SYSTEM WAS REMOVED RATHER THAN PUBLISHED
 * ---------------------------------------------------------------------------
 * A Czech rank list from 1992 was researched, written and then deleted. Its only source was
 * a page on `archiv.policie.gov.cz`, and Wave 25.5 installed a corpus-wide guard forbidding
 * any source URL on a known archive host — because an archived page cannot establish a
 * current arrangement, and the Czech recruitment research was deferred on exactly that ground.
 *
 * The page here was explicitly historical and would not have made a current claim. Narrowing
 * a working guard so that new content can pass it is still the wrong move: the guard is older
 * than this wave and was written by someone who had just been burned. Wave 39, which is about
 * heritage and will need archival sources as its primary evidence, has to confront that rule
 * properly rather than around the edges.
 *
 * No pay figures — they change annually and this platform has no freshness architecture for
 * them. No time-in-rank, no promotion criteria beyond what a source states in terms, and no
 * named individual office-holder. No insignia image: a force's rank chart is normally a
 * copyrighted work, and Wave 33 made the image policy enforceable exactly so that a later
 * wave could not quietly publish one.
 */
export const RANK_SYSTEMS: readonly RankSystem[] = [
  {
    slug: 'ireland',
    institutionSlug: 'an-garda-siochana',
    institutionName: 'An Garda Síochána',
    countryCode: 'IE',
    countryName: 'Ireland',
    countrySlug: 'ireland',
    title: 'Police ranks in Ireland',
    question: 'What ranks does An Garda Síochána have, and what does each one command?',
    summary:
      'Nine ranks in one national force, with three of them tied by name to a level of the force’s own territorial structure: a division is commanded by a Chief Superintendent, a district by a Superintendent, a sub-district normally by a Sergeant.',
    structureNote:
      'An Garda Síochána publishes its ranks as a single list for a single national force, and publishes alongside it the territorial correspondence that gives three of them their meaning. A division is commanded by a Chief Superintendent; each division divides into districts commanded by a Superintendent, who is assisted by a number of Inspectors; and districts divide into sub-districts, each normally the responsibility of a Sergeant. Rank and command are therefore visible together in a way most services do not publish, and the ladder is short — nine steps including the reserve — because there is only one force to fit into it.',
    ranks: [
      {
        title: 'Reserve Garda',
        order: 1,
        note: 'The force lists this LAST in its own rank list. It is placed first here only because this page reads from the most junior upward, and nothing establishes that a Reserve Garda is junior to a Garda in the sense the rest of the list uses. The two should not be read as consecutive rungs.',
      },
      {
        title: 'Garda',
        order: 2,
        note: 'The rank every member of the service holds on entry.',
      },
      {
        title: 'Sergeant',
        order: 3,
        supervisory: true,
        note: 'A sub-district is normally the responsibility of a Sergeant.',
      },
      {
        title: 'Inspector',
        order: 4,
        supervisory: true,
        note: 'A Superintendent in charge of a district is assisted by a number of Inspectors.',
      },
      {
        title: 'Superintendent',
        order: 5,
        supervisory: true,
        note: 'A district is commanded by a Superintendent.',
      },
      {
        title: 'Chief Superintendent',
        order: 6,
        supervisory: true,
        note: 'A division is commanded by a Chief Superintendent.',
      },
      { title: 'Assistant Commissioner', order: 7, supervisory: true },
      { title: 'Deputy Commissioner', order: 8, supervisory: true },
      {
        title: 'Commissioner',
        order: 9,
        supervisory: true,
        note: 'Responsible for the general direction, management and control of the service, and appointed by Government.',
      },
    ],
    postsNote:
      'The force’s own list mixes rank with the command a rank is normally given. Commanding a division is not a separate rank from Chief Superintendent — it is what a Chief Superintendent does — and that is the distinction to hold on to when reading any rank list.',
    uncertainty: [
      'Promotion criteria, time in rank and pay are NOT established here. The structure page carries none of them.',
      'What the Reserve Garda role involves, and how it relates to the rank of Garda, is NOT established by the source cited.',
      'Nothing here establishes how detective work is designated in Ireland.',
    ],
    sources: ['ie-garda-organisational-structure', 'ie-garda-act-2005'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'new-zealand',
    institutionSlug: 'new-zealand-police',
    institutionName: 'New Zealand Police',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    countrySlug: 'new-zealand',
    title: 'Police ranks in New Zealand',
    question: 'What ranks does New Zealand Police have, and is "detective" one of them?',
    summary:
      'Nine ranks, one of which is not a promotion at all — senior constable is granted in recognition of fourteen years’ good conduct — and a set of detective designations that mirror the ranks without replacing them.',
    structureNote:
      'New Zealand Police states its own shape plainly: "All police officers start as a constable", and three quarters of the service stays there. The published distribution is constables 75 per cent, sergeants 15 per cent, senior sergeants 5 per cent, and inspectors and above 5 per cent — so the ladder is real but most officers spend a career on its first rung, which is the opposite of the impression a rank list gives on its own.',
    ranks: [
      {
        title: 'Constable',
        order: 1,
        note: 'The entry rank. "All police officers start as a constable."',
      },
      {
        title: 'Senior Constable',
        order: 2,
        note: 'Not a supervisory promotion. "Appointment to senior constable is in recognition of 14 years’ good conduct and experience."',
      },
      {
        title: 'Sergeant',
        order: 3,
        supervisory: true,
        note: 'May be responsible for all operational decisions and policing activities in a given town or city.',
      },
      {
        title: 'Senior Sergeant',
        order: 4,
        supervisory: true,
        note: 'Can hold tactical command and lead policing activities across a whole district.',
      },
      {
        title: 'Inspector',
        order: 5,
        supervisory: true,
        note: 'Typically sets the direction for a policing area or a particular district function.',
      },
      {
        title: 'Superintendent',
        order: 6,
        supervisory: true,
        note: 'Usually commands one of the twelve police districts.',
      },
      {
        title: 'Assistant Commissioner',
        order: 7,
        supervisory: true,
        note: 'A senior manager in the Police Executive.',
      },
      { title: 'Deputy Commissioner', order: 8, supervisory: true },
      { title: 'Commissioner', order: 9, supervisory: true },
    ],
    designationsNote:
      'Detective, detective sergeant, detective senior sergeant, detective inspector and detective superintendent "mirror the rank structure of their uniformed colleagues". The designation travels alongside the rank rather than replacing it — a detective sergeant is a sergeant — and criminal investigation staff do not normally wear police uniform or rank insignia. This is one system’s arrangement and says nothing about how any other service designates investigators.',
    insigniaNote:
      'The service states that its rank insignia "have their origins in our colonial past", dating to 1846, and that the uniforms adopted insignia worn by the British military. It publishes its own table placing each police rank against a New Zealand ARMY rank — Commissioner against Lieutenant General down to Constable against Private, with senior constable having no equivalent. That is a comparison between two services of the SAME state, published by one of them. It is not a mapping to any other country’s police, and it does not become one by being borrowed.',
    uncertainty: [
      'The insignia image on the source page carries no licence statement and is therefore not reproduced here.',
      'Promotion criteria for any rank other than senior constable are NOT established by the sources cited.',
      'The published distribution of officers between ranks is the service’s own figure and is not dated on the page read; it is described here as what the service states rather than as a current measurement.',
    ],
    sources: ['nz-police-whats-in-a-rank', 'nz-police-insignia-history', 'nz-police-structure'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'scotland',
    institutionSlug: 'police-scotland',
    institutionName: 'Police Scotland',
    countryCode: 'GB-SCT',
    countryName: 'Scotland',
    title: 'Police ranks in Scotland',
    question: 'What ranks does Police Scotland have?',
    summary:
      'Six banded officer ranks from constable to chief superintendent, with the three chief-officer ranks held separately — and a first pay step that arrives after one year rather than on promotion.',
    structureNote:
      'Police Scotland’s own pay and grading structure bands six officer ranks — Constable, Sergeant, Inspector, Chief Inspector, Superintendent and Chief Superintendent — and lists Chief Constable, Deputy Chief Constables and Assistant Chief Constables separately as executive-level posts. The separation is worth noticing: the chief-officer ranks are not simply the top of the same table, which is a common arrangement in British policing and is not how every service organises itself.',
    ranks: [
      {
        title: 'Constable',
        order: 1,
        group: 'Officer bandings',
        note: 'The entry rank. A constable moves to a second pay point "on completion of one years’ service as a constable" — a step within the rank, not a promotion out of it.',
      },
      { title: 'Sergeant', order: 2, group: 'Officer bandings' },
      { title: 'Inspector', order: 3, group: 'Officer bandings' },
      { title: 'Chief Inspector', order: 4, group: 'Officer bandings' },
      { title: 'Superintendent', order: 5, group: 'Officer bandings' },
      { title: 'Chief Superintendent', order: 6, group: 'Officer bandings' },
      { title: 'Assistant Chief Constable', order: 7, group: 'Executive level' },
      { title: 'Deputy Chief Constable', order: 8, group: 'Executive level' },
      { title: 'Chief Constable', order: 9, group: 'Executive level' },
    ],
    uncertainty: [
      'Pay figures are published by the service and are deliberately not reproduced here: they change annually and this platform has no freshness architecture for them.',
      'NO rank here is marked as carrying supervision or command. The pay and grading page does not state it, and an earlier draft of this page inferred it from the banding order — which is the inference this whole family exists to avoid.',
      'This establishes nothing about England and Wales or Northern Ireland. Those are separate services under separate arrangements, and neither was researched.',
    ],
    sources: ['uk-police-scotland-pay-grading', 'uk-police-scotland-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'japan',
    institutionSlug: 'national-police-agency-japan',
    institutionName: 'Japanese police',
    countryCode: 'JP',
    countryName: 'Japan',
    countrySlug: 'japan',
    title: 'Police ranks in Japan',
    question: 'What ranks do Japanese police officers hold, and who is above them?',
    summary:
      'Nine ranks — and above all nine, a POST rather than a rank: the National Police Agency’s own overview states that the highest position in the Japanese police is held by the NPA Commissioner General.',
    structureNote:
      'The National Police Agency states it directly: "Police officers are divided into nine ranks: Superintendent General, Senior Commissioner, Commissioner, Assistant Commissioner, Superintendent, Chief Inspector, Inspector, Sergeant, and Police Officer. On top of the nine ranks, the highest position in the Japanese police is held by the NPA Commissioner General." That last sentence is the most useful thing on this page. Japan does not put its most senior officer at the top of the rank ladder; it places the leadership of the police outside the ladder entirely, as a post. Anyone reading a rank list as though it were an organisation chart will get Japan wrong, and will probably get several other countries wrong too.',
    ranks: [
      { title: 'Police Officer', order: 1 },
      { title: 'Sergeant', order: 2 },
      { title: 'Inspector', order: 3 },
      { title: 'Chief Inspector', order: 4 },
      { title: 'Superintendent', order: 5 },
      { title: 'Assistant Commissioner', order: 6 },
      { title: 'Commissioner', order: 7 },
      { title: 'Senior Commissioner', order: 8 },
      { title: 'Superintendent General', order: 9 },
    ],
    postsNote:
      'The NPA Commissioner General is a POST, not a rank, and the Agency says so: it sits "on top of the nine ranks". Japanese policing is carried out by the prefectural forces under the Agency’s coordination and supervision, so the rank an officer holds and the force that employs them are separate facts.',
    uncertainty: [
      'The rank names given are the National Police Agency’s own English renderings in its English-language overview. They are not translations made here, and they are not equivalents of the identically spelled ranks in any English-speaking service.',
      'How ranks map to posts within a prefectural force is NOT established by the source cited.',
      'The overview dates from 2020. Whether the rank structure has changed since was not verified.',
    ],
    sources: ['jp-npa-police-of-japan-2020'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'spain',
    institutionSlug: 'policia-nacional-espana',
    institutionName: 'Policía Nacional',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    title: 'Police ranks in Spain',
    question: 'Does the Policía Nacional have a rank ladder, and what is an escala?',
    summary:
      'Not a ladder but four escalas, each with a function the statute assigns it — direction, command, supervision and material execution — and seven categorías distributed among them.',
    structureNote:
      'Ley Orgánica 9/2015 does not organise the Policía Nacional as a single ordered ladder. It establishes four escalas and puts the categorías inside them, and article 18.1 gives each escala a job: the Escala Superior has "la dirección de los servicios policiales", the Escala Ejecutiva "el mando de los servicios policiales", the Escala de Subinspección "la supervisión de los servicios policiales", and the Escala Básica "la ejecución material de las funciones encomendadas a la Policía Nacional". A reader who flattens this into a nine-step ladder loses the thing that makes it intelligible: the escala, not the categoría, is what determines the kind of authority a member holds.',
    orderNote:
      'Listed in the order Ley Orgánica 9/2015 sets out the escalas, and the categorías within each. The statute assigns functions to ESCALAS; it does not present these seven categorías as a single promotion ladder, and this list is not one.',
    ranks: [
      { title: 'Policía', order: 1, group: 'Escala Básica' },
      { title: 'Oficial de Policía', order: 2, group: 'Escala Básica' },
      {
        title: 'Subinspector',
        order: 3,
        group: 'Escala de Subinspección',
        supervisory: true,
        note: 'The escala is assigned "la supervisión de los servicios policiales".',
      },
      {
        title: 'Inspector',
        order: 4,
        group: 'Escala Ejecutiva',
        supervisory: true,
        note: 'The escala is assigned "el mando de los servicios policiales".',
      },
      { title: 'Inspector Jefe', order: 5, group: 'Escala Ejecutiva', supervisory: true },
      {
        title: 'Comisario',
        order: 6,
        group: 'Escala Superior',
        supervisory: true,
        note: 'The escala is assigned "la dirección de los servicios policiales".',
      },
      { title: 'Comisario Principal', order: 7, group: 'Escala Superior', supervisory: true },
    ],
    uncertainty: [
      'The ordering shown here follows the statute’s own sequence of escalas and of categorías within them. The statute assigns functions to escalas; it does not present the seven categorías as a single promotion ladder, and nothing here should be read as one.',
      'This covers the Policía Nacional only. The Guardia Civil and the autonomous-community forces each have their own personnel regime, and none was researched.',
      'Entry routes, promotion processes and time in each categoría are NOT established here.',
    ],
    sources: ['es-lo-9-2015-regimen-personal', 'es-lofcs'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'norway',
    institutionSlug: 'politiet-norge',
    institutionName: 'Politiet',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    title: 'How police positions work in Norway',
    question: 'Does the Norwegian police have ranks?',
    summary:
      'No ordered rank ladder could be established. What the Police Directorate’s own budget analysis works in is stillingskoder — position codes — and this page publishes that rather than a ladder assembled from elsewhere.',
    structureNote:
      'The Norwegian Police Directorate’s annual resource analysis calculates staffing costs by position code rather than by rank. For police positions it names "politibetjent 1" and "politioverbetjent"; for civilian positions, førstekonsulent and seniorrådgiver. A police service that budgets in position codes is telling you something about how it is organised, and it is not the same thing as a rank structure — which is why this page carries no list.',
    ranks: [],
    insteadOfALadder:
      'Position codes (stillingskoder) used across the state employment system, rather than ranks belonging to the police. The resource analysis names two police codes — politibetjent 1 and politioverbetjent — because those are the ones it calculates costs for, not because they are the only ones that exist.',
    uncertainty: [
      'No official Norwegian source setting out a complete police rank or position structure could be read this wave. The two codes named are the two the budget document happens to cost.',
      'Whether Norway uses the word "rank" for these positions at all is NOT established.',
      'Cost figures in the source are deliberately not republished.',
    ],
    sources: ['no-politiet-ressursanalyse-2024', 'no-politiet-organisasjonen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'singapore',
    institutionSlug: 'singapore-police-force',
    institutionName: 'Singapore Police Force',
    countryCode: 'SG',
    countryName: 'Singapore',
    countrySlug: 'singapore',
    title: 'How police careers are structured in Singapore',
    question: 'Does the Singapore Police Force run a single rank ladder?',
    summary:
      'What the Force publishes is schemes and tracks, not one ladder — including a specialist track that advances without the rank progression running alongside it.',
    structureNote:
      'The Singapore Police Force’s own career material is organised around entry schemes and tracks rather than around an ordered list of ranks. A Direct-Entry Sergeant scheme exists alongside an Inspector track, and the Force states that "high-performing Direct-Entry Sergeants can be directly promoted to the rank of Inspector within the first few years in the Force, even without a degree". A separate specialist track offers Senior Specialist, Principal Specialist and Expert stages as an alternative to ordinary rank progression — so in this system deepening technical expertise is a published career path rather than a departure from one.',
    ranks: [],
    insteadOfALadder:
      'Entry schemes and parallel tracks: a Direct-Entry Sergeant scheme, an Inspector track, and a specialist track with Senior Specialist, Principal Specialist and Expert stages. The Force does publish a rank list, but as an image with no accompanying text, so the ranks themselves are not reproduced here.',
    uncertainty: [
      'The full SPF rank list is NOT established. The Force publishes it as an image without text, and a rank list read off a picture is not a sourced rank list.',
      'How the specialist track relates to rank — whether a Principal Specialist holds a rank, and which — is NOT established.',
    ],
    sources: ['sg-police-career-roadmap', 'sg-spf'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'germany-berlin',
    institutionSlug: 'polizei-berlin',
    institutionName: 'Polizei Berlin',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    title: 'How police careers are structured in Berlin',
    question: 'Why does Germany not have one police rank ladder?',
    summary:
      'Because entry itself branches. Berlin runs two career tracks entered at different education levels, and which one a person enters is decided at the start rather than reached by promotion.',
    structureNote:
      'Germany has sixteen Land forces plus the federal Bundespolizei, each recruiting separately, and no national layer to quote — so a "German police rank ladder" would be wrong sixteen or seventeen times over. Berlin is published here as one worked instance, and what it shows is structural rather than local: the mittlerer Dienst is entered through a two-and-a-half-year Vorbereitungsdienst, the gehobener Dienst through a three-year Studium awarding a Bachelor of Arts, and which track a person enters is decided at entry. The tracks are not two rungs of one ladder.',
    ranks: [],
    insteadOfALadder:
      'Laufbahnen — career tracks entered at different education levels. Berlin’s mittlerer Dienst leads to appointment as Polizeimeisterin or Polizeimeister in a Beamtenverhältnis auf Probe; the gehobener Dienst is entered through a degree programme. Entry decides the track.',
    uncertainty: [
      'The material is for Berlin only. Each of the other fifteen Länder recruits separately, as does the Bundespolizei, and nothing here establishes what any of them does.',
      'The rank designations (Amtsbezeichnungen) within either track beyond the entry appointment are NOT established here.',
      'Whether and how a member moves between tracks is NOT established.',
    ],
    sources: ['de-berlin-polizei-ausbildung', 'de-berlin-polizei-studium'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
];

export const PUBLISHED_RANK_SYSTEMS: readonly RankSystem[] = RANK_SYSTEMS.filter(
  (system) => system.contentStatus === 'published',
);

export const ROUTED_RANK_SYSTEMS: readonly RankSystem[] = PUBLISHED_RANK_SYSTEMS.filter(
  (system) => system.review === 'fact-checked',
);

export function getRankSystem(slug: string): RankSystem | undefined {
  return ROUTED_RANK_SYSTEMS.find((system) => system.slug === slug);
}

export function rankSystemPath(system: RankSystem): string {
  return `/police-ranks/${system.slug}`;
}

/** Systems that publish an ordered ladder, and systems that do not. The split is the point. */
export function rankSystemsByShape(): {
  withLadder: RankSystem[];
  withoutLadder: RankSystem[];
} {
  return {
    withLadder: ROUTED_RANK_SYSTEMS.filter((s) => s.ranks.length > 0),
    withoutLadder: ROUTED_RANK_SYSTEMS.filter((s) => s.ranks.length === 0),
  };
}
