/**
 * Readings this platform needs, cannot perform, and will not route around.
 *
 * ---------------------------------------------------------------------------
 * WHY A REGISTRY AND NOT A PARAGRAPH
 * ---------------------------------------------------------------------------
 * The knowledge in this file already existed. It was spread across four research documents and a
 * dozen `deferredReason` strings: that the Police Ombudsman for Northern Ireland answers 403, that
 * the Ministry for Primary Industries serves an Incapsula interstitial, that Japan's official
 * statute portal returns a shell. Every one of those facts was written down honestly, and none of
 * them was actionable, because prose cannot be queried, counted, or checked for rot.
 *
 * A blocked reading is a specific, finite piece of work: one document, one thing it must
 * establish, one module it unblocks. Written as a record it becomes a queue. Written as a sentence
 * inside a deferral it becomes a reason the deferral is permanent.
 *
 * ---------------------------------------------------------------------------
 * WHAT BELONGS HERE, AND THE DISTINCTION THAT DECIDES IT
 * ---------------------------------------------------------------------------
 * Only REFUSALS AND WALLS. A host that answered 403, timed out, presented an interstitial, served
 * a client-rendered shell, or offered a certificate that would not verify.
 *
 * A guessed URL that returned 404 is NOT a blocked reading and must never be entered here. That
 * distinction was the most useful thing the forensics discovery record produced — "These are
 * failed guesses, not refusals" — and collapsing the two would tell the next wave that Sweden,
 * Spain, Poland, Italy, Switzerland, Australia, Brazil and Japan are closed, when in fact nobody
 * has found their page yet. A failed guess is work. A refusal is a wall.
 *
 * ---------------------------------------------------------------------------
 * AND WHAT THE REGISTRY IS NOT
 * ---------------------------------------------------------------------------
 * It is not a list of things to try harder at. Every entry here has been tried by every permitted
 * means; `attempted` records them so nobody repeats the work. The route that remains is a person,
 * in a browser, reading the page the way the publisher intends it to be read.
 *
 * No entry licenses publication. Nothing may be written from a blocked reading until the reading
 * happens and a source record carries `retrievalRoute: 'person-in-browser'` with its own date.
 *
 * ---------------------------------------------------------------------------
 * A CORRECTION, ONE WAVE AFTER THIS FILE WAS WRITTEN
 * ---------------------------------------------------------------------------
 * The first twelve entries contained a design mistake, and three of them were simply wrong.
 *
 * The mistake: each entry named the ROUTE that failed as though it were the only route to the
 * fact. It is not. A wall in front of one door is not a wall around the building.
 *
 *   - Australia was recorded as the Federal Register of Legislation refusing to serve the
 *     Ombudsman Act. The register refuses nothing; the identifiers used were wrong, and resolved
 *     to an appropriation Act, an income tax Act and an air navigation Act, each served perfectly
 *     well. That is a failed guess — the exact thing this file says must never be entered here,
 *     entered here.
 *   - Japan was recorded as the official statute portal serving a shell, which was true of the
 *     rendered pages and not of the same portal's law-data route, which serves the full text.
 *   - Northern Ireland asked for "the ombudsman's own account of its remit". The office's site
 *     does answer 403 and still does. But what the page needed was the office's STATUTORY BASIS,
 *     which is published by The National Archives and was never blocked at all.
 *
 * So `readingNeeded` must now name the FACT to be established, never the page one hoped to get it
 * from, and `alternativesConsidered` is required: the other routes to the same fact that were
 * thought about and why they do not serve. An entry that cannot fill that field honestly is
 * usually not blocked. It is unfinished.
 */

export interface BlockedReading {
  id: string;
  /** The host, as the access-limitation registry names it. */
  host: string;
  /** What the host actually did. Observed behaviour, not a characterisation of the publisher. */
  behaviour: string;
  /** ISO date the behaviour was last observed. */
  observedOn: string;
  /** The specific document, and what a reading of it would have to establish. */
  readingNeeded: string;
  /** What becomes publishable once it is read. One entry per thing actually unblocked. */
  unblocks: readonly string[];
  /** Every route already tried, so that nobody spends a wave re-trying them. */
  attempted: readonly string[];
  /**
   * Other routes to the SAME FACT, and why they do not serve.
   *
   * Required, because omitting it is how three of this file's first entries came to be wrong. A
   * statute is published in more places than the institution it creates; a law portal that renders
   * client-side often serves the same text as data; an identifier that returns the wrong Act is a
   * mistake in the identifier rather than a refusal by the host. An entry whose author cannot say
   * what else was considered has usually not finished looking.
   */
  alternativesConsidered: readonly string[];
  /**
   * The route that remains open.
   *
   * `person-in-browser` means the publisher serves this to an ordinary reader and declines
   * automation — the common case, and the one a person can simply resolve. `none-known` means no
   * route has been identified at all, including for a person, and the entry is a record of a
   * dead end rather than a queued task.
   */
  permittedRoute: 'person-in-browser' | 'none-known';
}

export const BLOCKED_READINGS: readonly BlockedReading[] = [
  {
    id: 'ni-police-ombudsman',
    host: 'policeombudsman.org',
    behaviour: 'Returns HTTP 403 to an automated request.',
    observedOn: '2026-09-18',
    readingNeeded:
      'What the Police Ombudsman for Northern Ireland actually does with a matter once it reaches the office — how an investigation proceeds and what may follow it. The office exists and its duties to receive are established from statute; what it may DO is not.',
    unblocks: ['northern-ireland/oversight (what follows an investigation)'],
    attempted: ['Direct request to the institution\u2019s own site, which answered 403.'],
    alternativesConsidered: [
      'The Police (Northern Ireland) Act 1998 on legislation.gov.uk, which was read and which established the office, its statutory objective and the duties to refer \u2014 the oversight page is written from it. The investigative powers are in further sections of the same Act and remain a reading nobody has done rather than a blocked one.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'ni-psni',
    host: 'psni.police.uk',
    behaviour:
      'Returns HTTP 403 to an automated request; already in the access-limitation list.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Police Service of Northern Ireland’s own account of itself, to describe the service rather than only the statutory duty that constitutes it.',
    unblocks: ['northern-ireland/law-enforcement (fuller account)'],
    attempted: ['Direct request to the service’s own site, which answered 403.'],
    alternativesConsidered: [
      'The Police (Northern Ireland) Act 2000 on legislation.gov.uk, already cited for the service\u2019s statutory duty. It constitutes the service and cannot describe it.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'nz-mpi-biosecurity',
    host: 'mpi.govt.nz',
    behaviour:
      'Answers an automated request with an Incapsula interstitial rather than the page.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Ministry for Primary Industries’ own account of its role at the New Zealand border, sufficient to establish the division of competence between biosecurity, customs and immigration.',
    unblocks: ['new-zealand/border-and-customs'],
    attempted: ['Direct request to the ministry’s own site, which returned an interstitial.'],
    alternativesConsidered: [
      'The Biosecurity Act 1993 on legislation.govt.nz, which would establish powers but not the division of operational competence at the border that the module gate requires.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'br-cnj',
    host: 'cnj.jus.br',
    behaviour: 'Returns HTTP 403 to an automated request.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Conselho Nacional de Justiça’s own account of itself, principally its composition, which the constitutional provisions read so far do not establish.',
    unblocks: ['brazil/oversight (composition of the CNJ)'],
    attempted: ['Direct request to the council’s own site, which answered 403.'],
    alternativesConsidered: [
      'The Constitution on the Planalto site, already read, which establishes the CNJ\u2019s competences under Art. 103-B \u00a7 4\u00ba but not the composition, which is in other parts of Art. 103-B not yet read. That is a reading nobody has done rather than a blocked one, and it may close this entry without the council\u2019s own page.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'ca-crcc',
    host: 'crcc-ccetp.gc.ca',
    behaviour: 'Presents a certificate chain that will not verify to an automated request.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Civilian Review and Complaints Commission’s own account of how a complaint is made, investigated and reviewed — the procedure the statute assumes but which the sections read do not set out.',
    unblocks: ['canada/oversight (the complaints procedure)'],
    attempted: [
      'Direct request to the commission’s own site, whose certificate would not verify. No certificate check was disabled.',
    ],
    alternativesConsidered: [
      'Part VI of the RCMP Act on the Justice Laws Website, already read for the Commission\u2019s constitution and review power. The complaints PROCEDURE is in further sections of the same Part and is a reading nobody has done rather than a blocked one.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'us-fbi-forensics',
    host: 'fbi.gov',
    behaviour: 'Returns HTTP 403 to an automated request.',
    observedOn: '2026-09-17',
    readingNeeded:
      'The FBI Laboratory’s own account of its institutional position and services, sufficient to place forensic science within United States federal law enforcement.',
    unblocks: ['united-states/forensics'],
    attempted: ['Direct request to the bureau’s own site, which answered 403.'],
    alternativesConsidered: [
      'No alternative identified. The bureau\u2019s own institutional description has no statutory equivalent, because the laboratory is an administrative arrangement rather than a body created by statute.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'fr-interieur-forensics',
    host: 'interieur.gouv.fr',
    behaviour:
      'Returns HTTP 403 to an automated request; already in the access-limitation list for the same behaviour.',
    observedOn: '2026-09-17',
    readingNeeded:
      'The ministry’s own account of the forensic services of the police nationale and the gendarmerie nationale, and the boundary between them.',
    unblocks: ['france/forensics'],
    attempted: ['Direct request to the ministry’s own site, which answered 403.'],
    alternativesConsidered: [
      'Legifrance, which publishes the decrees organising the police nationale and the gendarmerie nationale and is itself on the declining-host list. Those decrees would establish structure rather than the forensic services\u2019 own account of what they do.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'be-incc',
    host: 'incc.fgov.be',
    behaviour: 'Returns HTTP 403 to an automated request.',
    observedOn: '2026-09-17',
    readingNeeded:
      'The Institut National de Criminalistique et de Criminologie’s own account of its institutional position and its relationship to the police and the prosecution.',
    unblocks: ['belgium/forensics'],
    attempted: ['Direct request to the institute’s own site, which answered 403.'],
    alternativesConsidered: [
      'The law establishing the institute, which was not located on a Belgian official portal; that is a reading nobody has done rather than a blocked one.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'gr-astynomia-forensics',
    host: 'astynomia.gr',
    behaviour: 'Returns HTTP 403 to an automated request.',
    observedOn: '2026-09-17',
    readingNeeded:
      'The Hellenic Police’s own account of its forensic science division and where that division sits within the force.',
    unblocks: ['greece/forensics'],
    attempted: ['Direct request to the force’s own site, which answered 403.'],
    alternativesConsidered: [
      'No alternative identified. The division is an internal organisational unit rather than a body created by a published instrument.',
    ],
    permittedRoute: 'person-in-browser',
  },
  /* ==================================================================== */
  /* Wave 89 — Russia, attempted and declined on access                   */
  /* ==================================================================== */
  /*
   * Eight official hosts were tried and one served. These entries are the four readings that would
   * be enough for a first dossier; the full attempt, including the five hosts not listed here
   * because nothing on them is needed first, is recorded in docs/research/wave-89-russia-attempted.md.
   *
   * ONE ENTRY WAS WRITTEN HERE AND REMOVED BEFORE IT SHIPPED, which is worth more than the three
   * that stayed. The Prosecutor General's Office was registered as a wall because its about page
   * 404ed after a redirect. A guard refused the entry — this file forbids a 404 as a blocking
   * behaviour, because a 404 is what a wrong path looks like — and the host root was then tested,
   * the method a later wave established after a host was found answering 404 to everything. The
   * root loads. So that 404 was a guessed path, the office may well be readable, and registering it
   * as blocked would have told the next attempt not to bother.
   *
   * Note what the behaviours are. Most are not refusals in the sense the rest of this register
   * holds — several returned no response at all, which is consistent with network-level blocking in
   * either direction and says less about the publisher than a 403 does. That distinction is kept in
   * the behaviour text rather than smoothed into "declined".
   */
  {
    id: 'ru-constitution-judicial-power',
    host: 'constitution.ru',
    behaviour:
      'Refused the connection outright (ECONNREFUSED). This is a network-level failure rather than a served refusal, and it says less about the publisher than a 403 would.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The judicial-power articles of the Constitution of the Russian Federation — that justice is administered only by courts, that judges are independent and subordinate only to the Constitution and federal law, and the article constituting the prokuratura.',
    unblocks: ['russia/justice-system', 'russia/courts', 'russia/prosecution'],
    attempted: [
      'The official constitution site, which refused the connection.',
      'The presidential acts site, which returned no response.',
      'The official legal information portal, which returned no response.',
      'The Constitutional Court’s site, which refused the connection.',
    ],
    alternativesConsidered: [
      'The Supreme Court’s English site, which serves and is the one reachable Russian host, but publishes plenum decisions, case reviews and statistics rather than the Constitution or the federal constitutional laws on the judicial system.',
      'Third-party republications of the constitutional text were not used and will not be: this platform does not treat a republisher as proof of a current official text.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'ru-mvd-police',
    host: 'mvd.ru',
    behaviour: 'Returned no response at all, on the English-language host.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Ministry of Internal Affairs’ own account of the police: what the politsiya is, what it is responsible for, and how it sits within the ministry.',
    unblocks: ['russia/law-enforcement'],
    attempted: ['The ministry’s English host, which returned no response.'],
    alternativesConsidered: [
      'The federal law on the police, published on the official legal information portal, which returned no response.',
      'The Investigative Committee’s site, which answered 403 and in any case describes a different body — investigation in this system is separated from the police, which is itself one of the facts a dossier would need to establish rather than assume.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'ru-investigative-committee',
    host: 'sledcom.ru',
    behaviour: 'Returned HTTP 403 to an automated request.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Investigative Committee’s own account of itself: what it investigates, and its relationship to the prosecution service and to the police — the separation that makes Russian pre-trial procedure unlike most systems described here.',
    unblocks: ['russia/investigations'],
    attempted: ['The committee’s own about page, which answered 403.'],
    alternativesConsidered: [
      'The federal law establishing the committee, on the official legal information portal, which returned no response.',
      'The Prosecutor General’s Office, which would describe the relationship from the other side — and which 404ed. Describing either body from the other’s page is in any case the thing this platform refuses.',
    ],
    permittedRoute: 'person-in-browser',
  },
];

const BY_ID = new Map(BLOCKED_READINGS.map((entry) => [entry.id, entry]));

export const getBlockedReading = (id: string): BlockedReading | undefined => BY_ID.get(id);

/** Every module named by any entry as something a reading would unblock. */
export const BLOCKED_MODULES: readonly string[] = [
  ...new Set(BLOCKED_READINGS.flatMap((entry) => entry.unblocks)),
].sort();
