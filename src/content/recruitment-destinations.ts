import type { RecruitmentDestination } from './types';
import { SOURCES } from './sources';

/**
 * Official recruitment destinations — where to go, not what is open.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS IS INSTEAD OF
 * ---------------------------------------------------------------------------
 * Wave 44 was briefed to build the foundation for a recruitment and jobs product, and to run a
 * live-vacancy pilot only if ten conditions held. They do not, and the tenth settles it: on a
 * statically exported site with no scheduled rebuild, a listing published as open stays open
 * until a person rebuilds. A stale vacancy that cannot go stale on its own is not a product
 * risk, it is a promise the architecture cannot keep.
 *
 * The decision and the ten conditions are in `docs/research/wave-44-vacancy-decision.md`.
 *
 * So this registry answers the question a reader can actually be helped with — WHERE IS THE
 * OFFICIAL PLACE TO LOOK — and is built so that it cannot quietly become a job board. There is
 * no `status`, no `openingDate`, no `closingDate`, no `vacancyCount`, no `salary`. Adding one
 * would be a schema change, which is exactly the visible step this decision requires.
 *
 * ---------------------------------------------------------------------------
 * THE DISTINCTION THE REGISTRY EXISTS TO KEEP
 * ---------------------------------------------------------------------------
 * A training institution is not a recruiting authority; a national criteria service is not an
 * employer; a governance body pointing at a recruitment site is not one. Those are three
 * different things that all look like "the place to apply", and `kind` keeps them apart.
 */
export const RECRUITMENT_DESTINATIONS: readonly RecruitmentDestination[] = [
  {
    id: 'cz-police-recruitment',
    kind: 'force-recruitment-portal',
    title: 'Nábor Policie ČR',
    publisher: 'Policie České republiky',
    countryCode: 'CZ',
    countryName: 'Czechia',
    countrySlug: 'czechia',
    institutionSlug: 'policie-ceske-republiky',
    sourceId: 'cz-police-recruitment-requirements',
    whatItCovers:
      'The conditions of service the national force requires — Czech citizenship, a minimum age of 18, the criminal-record conditions, maturita for the great majority of posts, the rule that an officer may not be a member of any political party or movement, and the existence of psychological, physical and medical assessment.',
    employerNote: 'The Police of the Czech Republic, a single national force.',
    limits: [
      'It states conditions, not openings. Nothing on this platform establishes whether the force is recruiting at any given moment.',
    ],
  },
  {
    id: 'de-berlin-ausbildung',
    kind: 'force-recruitment-portal',
    title: 'Polizei Berlin — Ausbildung (mittlerer Dienst)',
    publisher: 'Polizei Berlin (Land Berlin)',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    institutionSlug: 'polizei-berlin',
    sourceId: 'de-berlin-polizei-ausbildung',
    whatItCovers:
      'One of Berlin’s two entry tracks: a Vorbereitungsdienst of two and a half years, entered on the erweiterte Berufsbildungsreife or on the Berufsbildungsreife plus completed vocational training and two years of work, leading to appointment as Polizeimeisterin or Polizeimeister.',
    employerNote: 'The Land of Berlin, as the employer of its own police force.',
    limits: [
      'Berlin only. Each of the other fifteen Länder recruits separately, as does the Bundespolizei, and nothing here establishes what any of them requires.',
    ],
  },
  {
    id: 'de-berlin-studium',
    kind: 'force-recruitment-portal',
    title: 'Polizei Berlin — Studium (gehobener Dienst)',
    publisher: 'Polizei Berlin (Land Berlin)',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    institutionSlug: 'polizei-berlin',
    sourceId: 'de-berlin-polizei-studium',
    whatItCovers:
      'Berlin’s other entry track: a three-year Studium in fifteen modules, entered on at least the Fachhochschulreife or the Abitur, or an education recognised as equivalent, awarding a Bachelor of Arts on completion.',
    employerNote: 'The Land of Berlin, as the employer of its own police force.',
    limits: [
      'Berlin only, and one of two tracks. Which track an applicant is eligible for is decided by the qualification they hold.',
    ],
  },
  {
    id: 'de-bayern-recruitment',
    kind: 'force-recruitment-portal',
    title: 'Bayerische Polizei — Deine Ausbildung',
    publisher: 'Bayerische Polizei (Freistaat Bayern)',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    sourceId: 'de-bayern-polizei-ausbildung',
    whatItCovers:
      'The shape of Bavarian police training — two and a half years in five sections of six months — and the force’s own application route.',
    limits: [
      'The page states NO school qualification or entry requirement, and none is claimed from it.',
      'Bavaria only. It establishes nothing about any other Land.',
    ],
  },
  {
    id: 'ie-garda-careers',
    kind: 'force-recruitment-portal',
    title: 'An Garda Síochána — Careers',
    publisher: 'An Garda Síochána',
    countryCode: 'IE',
    countryName: 'Ireland',
    countrySlug: 'ireland',
    institutionSlug: 'an-garda-siochana',
    sourceId: 'ie-garda-educational-requirements',
    whatItCovers:
      'The standing educational requirement for Garda Trainee entry: a Leaving Certificate at stated grades, a Level 5 major award, or a recognised qualification at Level 5 or above, with proficiency in Irish and/or English.',
    employerNote: 'An Garda Síochána, the national police and security service.',
    limits: [
      'The educational requirement is standing; the age window, the closing date and the process are set by each competition and are not published here.',
    ],
  },
  {
    id: 'ie-garda-2024-campaign',
    kind: 'campaign-document',
    title: 'Garda Trainee 2024 — information booklet',
    publisher: 'An Garda Síochána',
    countryCode: 'IE',
    countryName: 'Ireland',
    countrySlug: 'ireland',
    institutionSlug: 'an-garda-siochana',
    sourceId: 'ie-garda-eligibility-regulations',
    whatItCovers:
      'The conditions of one competition — the 2024 Garda Trainee campaign — including its eligibility conditions and the durable statutory instruments they rest on.',
    limits: [
      'IT IS A CLOSED COMPETITION. Its age window closed at midnight on 8 February 2024 and is not a standing rule of Irish policing.',
      'It is listed here as a document, not as a place to apply.',
    ],
  },
  {
    id: 'nl-politie-recruitment',
    kind: 'force-recruitment-portal',
    title: 'Kom bij de politie — toelatingseisen',
    publisher: 'Nationale Politie (Netherlands)',
    countryCode: 'NL',
    countryName: 'Netherlands',
    countrySlug: 'netherlands',
    institutionSlug: 'politie-nederland',
    sourceId: 'nl-politie-toelatingseisen',
    whatItCovers:
      'The admission requirements for the Dutch police training: the minimum age at the start of training, Dutch nationality — which may be a second nationality — the accepted prior qualifications or an admission test for those without them, Dutch at level B1 written and spoken, and a category B driving licence within nine months of starting.',
    employerNote: 'The Netherlands Police, a single national force.',
    limits: [
      'Admission to training is the subject. Whether the force is recruiting at any moment is not established here.',
    ],
  },
  {
    id: 'nl-politieacademie',
    kind: 'training-institution-admissions',
    title: 'Politieacademie — basispolitieopleidingen',
    publisher: 'Politieacademie (Netherlands)',
    countryCode: 'NL',
    countryName: 'Netherlands',
    countrySlug: 'netherlands',
    sourceId: 'nl-politieacademie-basisopleidingen',
    whatItCovers:
      'What the basic Dutch police training is: a two-year programme at niveau 4, taught at a Politieacademie location with practical lessons in the region the student is posted to.',
    employerNote:
      'NOT AN EMPLOYER. The Politieacademie teaches; the Nationale Politie employs. An applicant goes to the police, not to the academy.',
    limits: [
      'It describes the training and does NOT establish the prior qualification required to enter any route. The admission requirements are published by the police, above.',
    ],
  },
  {
    id: 'no-phs-admissions',
    kind: 'training-institution-admissions',
    title: 'Politihøgskolen — opptakskrav',
    publisher: 'Politihøgskolen (Norway)',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    sourceId: 'no-politihogskolen-opptakskrav',
    whatItCovers:
      'Admission to the Norwegian police bachelor degree — Norwegian citizenship, generell studiekompetanse, at least a grade 3 in written Norwegian hovedmål, a class B licence, a clean record documented by politiattest, and a medical certificate, each attached to its own deadline in the annual cycle.',
    employerNote:
      'NOT AN EMPLOYER. This admits students to a degree. The Norwegian police employs officers separately, and this platform has not researched that process.',
    limits: [
      'A TRAINING INSTITUTION IS NOT A RECRUITING AUTHORITY. Being admitted to Politihøgskolen is not being employed by the police.',
      'The page addresses one named admission cycle. Its deadlines recur annually, but the cycle it speaks to is a particular one, so the dates are not restated here.',
      'The page states NO age requirement, and none is claimed from it.',
    ],
  },
  {
    id: 'nz-police-recruitment',
    kind: 'force-recruitment-portal',
    title: 'New Cops — what do I need?',
    publisher: 'New Zealand Police',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    countrySlug: 'new-zealand',
    institutionSlug: 'new-zealand-police',
    sourceId: 'nz-police-eligibility',
    whatItCovers:
      'The eligibility conditions New Zealand Police publishes: citizenship or residency, the age rule including the explicit statement that there is no upper age limit, the driving-licence rule, English, fitness, eyesight and disclosure requirements.',
    employerNote: 'New Zealand Police, a single national force.',
    limits: [
      'It states that fitness, eyesight, conviction-disclosure and medical-history requirements exist. It is not the standard itself, and no fitness or medical criterion is taken from it.',
    ],
  },
  {
    id: 'ew-joining-the-police',
    kind: 'national-recruitment-service',
    title: 'Join the Police (England and Wales)',
    publisher: 'Join the Police — national police recruitment service, England and Wales',
    countryCode: 'GB-EAW',
    countryName: 'England and Wales',
    sourceId: 'ew-police-eligibility-criteria',
    whatItCovers:
      'The national eligibility criteria that the 43 forces of England and Wales recruit under: the age 17/18 split, right to work, three-year residency for vetting, a Level 3 minimum, and the statement that no degree is needed to apply.',
    employerNote:
      'NOT AN EMPLOYER. Each of the 43 forces employs its own officers and may add to the national criteria. This service publishes the floor, not the whole requirement.',
    limits: [
      'England and Wales only. The page does not mention Scotland or Northern Ireland, which recruit separately.',
      'It is a criteria service, not a vacancy list.',
    ],
  },
  {
    id: 'scotland-police-recruitment',
    kind: 'force-recruitment-portal',
    title: 'Police Scotland — police officer recruitment',
    publisher: 'Police Scotland',
    countryCode: 'GB-SCT',
    countryName: 'Scotland',
    institutionSlug: 'police-scotland',
    sourceId: 'uk-scotland-police-recruitment-portal',
    whatItCovers:
      'That Police Scotland runs its own police-officer recruitment, separate from any England-and-Wales process, and that applicants must have lived in the UK for at least three years.',
    employerNote: 'Police Scotland, the single service for the whole of Scotland.',
    limits: [
      'The qualification, age, nationality and fitness requirements are NOT established. They sit on further pages that could not be content-confirmed.',
    ],
  },
  {
    id: 'ni-policing-board-referral',
    kind: 'governance-referral',
    title: 'Northern Ireland Policing Board — PSNI recruitment',
    publisher: 'Northern Ireland Policing Board',
    countryCode: 'GB-NIR',
    countryName: 'Northern Ireland',
    sourceId: 'uk-ni-policing-board-psni-recruitment',
    whatItCovers:
      'That the Policing Board directs anyone interested in a career with the Police Service of Northern Ireland to a dedicated recruitment site, and that it holds a statutory duty to assess how far the membership of the police is representative of the community.',
    employerNote:
      'NOT AN EMPLOYER AND NOT A RECRUITMENT PAGE. The Board is a governance body pointing at one.',
    limits: [
      'No eligibility requirement is established for Northern Ireland. psni.police.uk refuses automated requests and the dedicated site could not be content-confirmed for requirements.',
    ],
  },
];

export function getRecruitmentDestination(id: string): RecruitmentDestination | undefined {
  return RECRUITMENT_DESTINATIONS.find((d) => d.id === id);
}

/** Grouped by system, in the order a reader meets them. */
export function destinationsBySystem(): {
  countryCode: string;
  countryName: string;
  countrySlug?: string;
  destinations: RecruitmentDestination[];
}[] {
  const groups = new Map<string, RecruitmentDestination[]>();
  for (const d of RECRUITMENT_DESTINATIONS) {
    const existing = groups.get(d.countryCode);
    if (existing) existing.push(d);
    else groups.set(d.countryCode, [d]);
  }
  return [...groups.entries()]
    .map(([countryCode, destinations]) => ({
      countryCode,
      countryName: destinations[0]!.countryName,
      countrySlug: destinations[0]!.countrySlug,
      destinations,
    }))
    .sort((a, b) => a.countryName.localeCompare(b.countryName, 'en'));
}

/**
 * The freshness state of the destination registry, derived rather than stored.
 *
 * A destination is only as current as the source behind it, so the registry has no dates of
 * its own — it reads them from the source record, which is the thing the review queue already
 * tracks.
 */
export function destinationFreshness(destination: RecruitmentDestination): {
  verifiedOn?: string;
  checkedOn?: string;
  health?: string;
} {
  const source = SOURCES.find((s) => s.id === destination.sourceId);
  return {
    verifiedOn: source?.verifiedOn,
    checkedOn: source?.accessedOn,
    health: source?.health,
  };
}

/**
 * The verification date the registry as a whole can honestly claim.
 *
 * The OLDEST of its sources' dates, not the newest. A hub that showed the newest would be
 * claiming currency it has only for the most recently checked entry, and the reader has no way
 * to tell which entry that is — so the number would flatter the weakest row. The oldest is the
 * date at which every destination below has been checked at least once.
 */
export function registryVerifiedOn(): string | undefined {
  const dates = RECRUITMENT_DESTINATIONS.map(
    (destination) => SOURCES.find((s) => s.id === destination.sourceId)?.verifiedOn,
  )
    .filter((date): date is string => Boolean(date))
    .sort();
  return dates[0];
}
