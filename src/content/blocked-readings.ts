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
      'The Police Ombudsman for Northern Ireland’s own account of its remit: what it may investigate, who may complain to it, and what it may do at the end of an investigation.',
    unblocks: ['northern-ireland/oversight'],
    attempted: ['Direct request to the institution’s own site, which answered 403.'],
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
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'jp-inquest-of-prosecution-act',
    host: 'laws.e-gov.go.jp',
    behaviour:
      'Serves a search-interface shell rather than the statute text to an automated request; the page is client-rendered.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The 検察審査会法 (Act on Committee for Inquest of Prosecution, Act No. 147 of 1948): the committee’s purpose, how its members are selected, and the effect of a second resolution that a prosecution is appropriate.',
    unblocks: ['japan/oversight'],
    attempted: [
      'The official statute portal, which served a shell.',
      'The Ministry of Justice translation database, which carries no English text of this Act.',
      'The Supreme Court’s English pages, where the path tried returned 404.',
    ],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'au-nacc',
    host: 'nacc.gov.au',
    behaviour: 'Did not respond within sixty seconds, on two separate attempts.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The National Anti-Corruption Commission’s own account of its jurisdiction: whose conduct it may investigate within Commonwealth scope, and what falls outside it.',
    unblocks: ['australia/oversight'],
    attempted: ['Two requests to the commission’s own site, both of which timed out.'],
    permittedRoute: 'person-in-browser',
  },
  {
    id: 'au-commonwealth-ombudsman',
    host: 'ombudsman.gov.au',
    behaviour: 'Returns HTTP 403 to an automated request.',
    observedOn: '2026-09-18',
    readingNeeded:
      'The Commonwealth Ombudsman’s statutory basis and the agencies it may investigate, together with the limit that keeps it inside Commonwealth scope.',
    unblocks: ['australia/oversight'],
    attempted: [
      'Direct request to the office’s own site, which answered 403.',
      'The Federal Register of Legislation, which would not serve the Ombudsman Act 1976 to an automated request.',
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
    permittedRoute: 'person-in-browser',
  },
];

const BY_ID = new Map(BLOCKED_READINGS.map((entry) => [entry.id, entry]));

export const getBlockedReading = (id: string): BlockedReading | undefined => BY_ID.get(id);

/** Every module named by any entry as something a reading would unblock. */
export const BLOCKED_MODULES: readonly string[] = [
  ...new Set(BLOCKED_READINGS.flatMap((entry) => entry.unblocks)),
].sort();
