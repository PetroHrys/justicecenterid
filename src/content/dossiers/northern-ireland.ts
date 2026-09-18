import type { CountryDossier } from '../types';

/**
 * Northern Ireland — the third of the United Kingdom's three legal systems, and the thinnest
 * dossier on this platform.
 *
 * ---------------------------------------------------------------------------
 * WHY IT IS THIN, AND WHY IT IS PUBLISHED ANYWAY
 * ---------------------------------------------------------------------------
 * Two bodies central to this subject decline automated requests: the Police Service of Northern
 * Ireland and the Police Ombudsman for Northern Ireland, each returning HTTP 403. The Northern
 * Ireland Policing Board was not reached at the addresses tried, which is a failed attempt
 * rather than a refusal.
 *
 * The response is the one this platform always gives to being declined: stop asking, say so, and
 * publish only what other official sources carry. No bot protection was bypassed, no proxy
 * rotated, no browser spoofed. The oversight module is DEFERRED rather than written around the
 * hole, because an accountability page that omits the body which investigates the police would
 * be worse than no page.
 *
 * What remains is four sourced modules and one deferral, all of them saying what they do not
 * establish. Publishing that is better than leaving the third legal system of the United Kingdom
 * as a blank beside the other two — the blank teaches a reader nothing, and this at least
 * teaches them that Northern Ireland is separate, and where the limits of the record are.
 *
 * Research date: every institutional fact was checked against its cited source on 2026-09-18.
 */
export const NORTHERN_IRELAND: CountryDossier = {
  countryCode: 'GB',
  slug: 'northern-ireland',
  name: 'Northern Ireland',
  officialName: 'Northern Ireland — one of the three legal systems of the United Kingdom',
  summary:
    'Northern Ireland is a legal system rather than a state: its own police service, its own principal prosecuting authority, its own courts and its own prison service, all separate from those of England and Wales and of Scotland. It is part of the United Kingdom and is not Ireland, which is a separate sovereign state.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-09-18',
  reviewedOn: '2026-09-18',
  factsVerifiedOn: '2026-09-18',
  jurisdictionIds: ['gb-nir'],
  sources: ['ni-police-act-2000-s32', 'ni-pps-about'],
  uncertainty: [
    'The Police Service of Northern Ireland and the Police Ombudsman for Northern Ireland both decline automated requests. Nothing from either is used or implied anywhere in this dossier.',
    'The oversight module is deferred because the ombudsman could not be read, not because oversight is unimportant.',
    'Nothing on these pages describes England and Wales or Scotland, which are separate legal systems, or Ireland, which is a separate sovereign state.',
    'No statistical claim of any kind is made, because no statistical source was obtained.',
  ],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'Northern Ireland, and what could not be read',
      text: 'Everything on these pages describes Northern Ireland, which is one of the three legal systems of the United Kingdom. It does not describe England and Wales or Scotland, and it does not describe Ireland, which is a separate sovereign state. Two Northern Irish bodies central to this subject decline automated requests: the Police Service of Northern Ireland and the Police Ombudsman for Northern Ireland. Nothing from either is used or implied anywhere in this dossier, no bot protection was bypassed, and the oversight module is deferred for that reason rather than for want of interest.',
    },
  ],
  modules: [
    {
      moduleId: 'justice-system',
      title: 'The justice system of Northern Ireland',
      summary:
        'The third legal system of the United Kingdom, with its own police service, its own prosecuting authority, its own courts and its own prison service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-police-act-2000-s32', 'ni-pps-about', 'ni-courts-tribunals'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Northern Ireland, and what could not be read',
          text: 'Everything on these pages describes Northern Ireland, which is one of the three legal systems of the United Kingdom. It does not describe England and Wales or Scotland, and it does not describe Ireland, which is a separate sovereign state. Two Northern Irish bodies central to this subject decline automated requests: the Police Service of Northern Ireland and the Police Ombudsman for Northern Ireland. Nothing from either is used or implied anywhere in this dossier, no bot protection was bypassed, and the oversight module is deferred for that reason rather than for want of interest.',
        },
        {
          kind: 'paragraph',
          text: 'Northern Ireland is one of the three legal systems of the United Kingdom. Its police, prosecution, courts and prisons are its own, and the statutes that constitute them are shown as extending to Northern Ireland (N.I.) rather than to the United Kingdom as a whole.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s32'],
        },
        {
          kind: 'paragraph',
          text: 'Prosecution is conducted by the Public Prosecution Service, which describes itself as the principal prosecuting authority in Northern Ireland. Courts and tribunals are administered by the Northern Ireland Courts and Tribunals Service under the Department of Justice.',
          claim: 'fact',
          sources: ['ni-pps-about', 'ni-courts-tribunals'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'A separate state shares the island',
          text: 'Northern Ireland is part of the United Kingdom. Ireland — the sovereign state — occupies the rest of the island and has its own police, prosecution, courts and prisons, described in its own dossier on this platform. Neither describes the other, and the two should not be read together as one jurisdiction.',
        },
      ],
      uncertainty: [
        'This page does not describe England and Wales or Scotland, which are separate legal systems.',
        'It does not describe Ireland, which is a separate sovereign state with its own institutions.',
        'The constitutional arrangements particular to Northern Ireland, including devolution and the Belfast Agreement, were not researched and are not described.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Police in Northern Ireland',
      summary:
        'The general duty of a police officer is set out in statute; the service itself declines automated requests and is described only from sources that carry the fact.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-police-act-2000-s32'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Section 32 of the Police (Northern Ireland) Act 2000 states the general duty of police officers: to protect life and property; to preserve order; to prevent the commission of offences; and, where an offence has been committed, to take measures to bring the offender to justice.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s32'],
        },
        {
          kind: 'paragraph',
          text: 'The section is shown as extending to Northern Ireland. It is a statement of duty rather than of powers or structure, and nothing else about the service is asserted here.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s32'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'The service\u2019s own account could not be read',
          text: 'The Police Service of Northern Ireland returns HTTP 403 to an automated request. Its own description of itself, its structure and its size are therefore not used anywhere on this page. No bot protection was bypassed to obtain them, and a reader should treat the absence as a limit on this platform rather than a fact about the service.',
        },
      ],
      uncertainty: [
        "The Police Service of Northern Ireland's own account of itself could not be read and is not used.",
        'The governance of the service, including the Northern Ireland Policing Board, was not researched.',
        'The powers of a police officer in Northern Ireland, as distinct from the general duty, were not researched.',
        'The National Crime Agency also operates in Northern Ireland on terms that differ from elsewhere; that is described on its own page.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Northern Ireland',
      summary:
        'A single principal prosecuting authority, led by a Director appointed by the Attorney General for Northern Ireland.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-pps-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Public Prosecution Service describes itself as the principal prosecuting authority in Northern Ireland. It makes prosecution decisions in cases investigated by the police there, and also considers cases investigated by other statutory authorities such as HM Revenue and Customs.',
          claim: 'fact',
          sources: ['ni-pps-about'],
        },
        {
          kind: 'paragraph',
          text: "It is led by the Director of Public Prosecutions for Northern Ireland. A Deputy Director has the same powers as the Director but must exercise them subject to the Director's direction and control, and both posts are public appointments made by the Attorney General for Northern Ireland.",
          claim: 'fact',
          sources: ['ni-pps-about'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Named office-holders are not republished',
          text: 'The service names the current Director and Deputy Director on the page read. This platform does not republish the names of serving office-holders, because a name is the fastest thing on any such page to go out of date and the institutional facts do not depend on it.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'What "direction and control" means as between the Director and the Deputy was not researched.',
        'The relationship between the Public Prosecution Service and the Attorney General for Northern Ireland, beyond the power of appointment, was not researched.',
        'The Code for Prosecutors and the test applied to a prosecution decision were not fetched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Northern Ireland',
      summary:
        'Courts and tribunals administered by a single service under the Department of Justice.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-courts-tribunals'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Courts and tribunals in Northern Ireland are administered by the Northern Ireland Courts and Tribunals Service, which sits under the Department of Justice and publishes the practical information a member of the public needs about attending court, paying fines, appealing a sentence and jury service.',
          claim: 'fact',
          sources: ['ni-courts-tribunals'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'An administrative overview, not a description of the courts',
          text: 'The source read is a department topic page. It establishes who administers the courts and what the public can do there. It does not establish the court hierarchy, the jurisdiction of any court, or the routes of appeal between them, and none of those is stated on this page.',
        },
      ],
      uncertainty: [
        'The court hierarchy in Northern Ireland was not researched and is not described.',
        'The jurisdiction of each court and the routes of appeal between them were not established.',
        'Judicial appointment in Northern Ireland was not researched.',
        'The composition of any bench, including the use of juries, was not researched.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigation in Northern Ireland',
      summary:
        'The police investigate and the prosecuting authority decides; the detail of both is held back because the police service could not be read.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-police-act-2000-s32', 'ni-pps-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Section 32 of the Police (Northern Ireland) Act 2000 places on police officers the duty, where an offence has been committed, to take measures to bring the offender to justice. The Public Prosecution Service states that it makes prosecution decisions in cases investigated by the police in Northern Ireland.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s32', 'ni-pps-about'],
        },
        {
          kind: 'paragraph',
          text: 'That is the division of labour and it is as far as the sources go. Investigation belongs to the police; the decision whether to prosecute belongs to the prosecuting authority.',
          claim: 'fact',
          sources: ['ni-pps-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'Nothing here describes how an investigation is conducted',
          text: 'Arrest, detention, questioning and the rights of a detained person in Northern Ireland were not researched. The police service\\u2019s own account of its procedures could not be read, and the PACE codes applying in Northern Ireland were not fetched.',
        },
      ],
      uncertainty: [
        'Arrest, detention and questioning in Northern Ireland were not researched.',
        'The PACE codes of practice applying in Northern Ireland were not fetched.',
        'Whether and when the police may charge without reference to the prosecuting authority was not established.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Prisons in Northern Ireland',
      summary:
        'A prison service under the Department of Justice, operating under its own 1995 rules.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-prisons-doj'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Northern Ireland Prison Service operates under the Department of Justice. The Department states that The Northern Ireland Prison and Young Offenders Rules 1995 set out the minimum entitlements that any inmate who serves a period of custody must receive, and that the Prison Service has developed policies over and above those statutory obligations.',
          claim: 'fact',
          sources: ['ni-prisons-doj'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'No figures, and no description of conditions',
          text: 'Nothing here states how many prisons there are, how many people are held, in what conditions or at what cost. Those are restricted claims on this platform, each requiring a dated official statistical source with its own scope and limitation, and none was obtained for Northern Ireland.',
        },
      ],
      uncertainty: [
        'No figure for prison estate, population, capacity or staffing is published here.',
        'Prison conditions in Northern Ireland were not researched and are not characterised.',
        'Probation and community sentences were not researched; nothing here establishes which body delivers them.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Northern Ireland',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        "The Police Ombudsman for Northern Ireland is the central oversight body for this subject, and policeombudsman.org returns HTTP 403 to an automated request. The Northern Ireland Policing Board was not reached at the addresses tried. Writing an oversight page for Northern Ireland without the ombudsman would describe the accountability of the police service by leaving out the body that investigates it, which is a worse error than the gap. No bot protection was bypassed, and the module is deferred until the ombudsman's own account can be read by a person and recorded with a date.",
    },
    {
      moduleId: 'sources',
      title: 'Sources for Northern Ireland',
      summary: 'Four sources, two refusals, and what follows from both.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'ni-police-act-2000-s32',
        'ni-pps-about',
        'ni-courts-tribunals',
        'ni-prisons-doj',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "This dossier rests on four sources: one section of primary legislation read on legislation.gov.uk, the Public Prosecution Service's own account of itself, and two Department of Justice topic pages covering courts and prisons.",
          claim: 'fact',
          sources: ['ni-police-act-2000-s32', 'ni-pps-about'],
        },
        {
          kind: 'paragraph',
          text: 'It is the thinnest dossier on this platform, and the reason is recorded rather than smoothed over. Two bodies central to the subject decline automated requests: the Police Service of Northern Ireland and the Police Ombudsman for Northern Ireland. Nothing from either is used or implied, no bot protection was bypassed, and the oversight module is deferred in consequence.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s32'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Thin is not the same as wrong',
          text: 'Every statement in this dossier is sourced, and the pages say what they do not establish. What is missing is missing visibly: a police module that describes a duty and not a service, a courts module that names an administrator and not a hierarchy, and an oversight module that is not published at all.',
        },
      ],
      uncertainty: [
        'The Police Service of Northern Ireland declines automated requests and was not read.',
        'The Police Ombudsman for Northern Ireland declines automated requests and was not read; the oversight module is deferred for that reason.',
        'The Northern Ireland Policing Board was not reached at the addresses tried, which is a failed attempt rather than a refusal.',
        'No statistical source was obtained, so no figure for any restricted-claim category appears anywhere in this dossier.',
      ],
    },
  ],
};
