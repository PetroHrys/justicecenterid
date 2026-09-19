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
        'A service constituted in law as the continuation of the body that preceded it, carrying two statutory names; direction and control with the Chief Constable, and a separate body corporate to hold that officer to account.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'ni-police-act-2000-s1',
        'ni-police-act-2000-s2',
        'ni-police-act-2000-s3',
        'ni-police-act-2000-s32',
        'ni-police-act-2000-s33',
      ],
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
          kind: 'paragraph',
          text: 'The Act does not create a police service. It continues one. Section 1(1) provides that "the body of constables known as the Royal Ulster Constabulary shall continue in being as the Police Service of Northern Ireland (incorporating the Royal Ulster Constabulary)" — so in law the service is the same body of constables under a new name, and its full statutory name carries the former name inside it. Section 1(2) then adds that the body "shall be styled for operational purposes the ‘Police Service of Northern Ireland’". The Act therefore gives one body two names and says which one is for operational use. Section 1(3) and (4) do the same for the Reserve.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s1'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title:
            'Two names, and why the distinction is in the statute rather than in this description',
          text: 'It would be easy to write that the Royal Ulster Constabulary was renamed, and easy to write that it was replaced. The Act says something more particular than either: the body CONTINUES IN BEING, its statutory name incorporates the former name, and a separate subsection supplies a shorter name for operational use. Those are three distinct drafting choices, and a page that collapsed them into "renamed in 2001" would be describing a simpler event than the one the statute enacts. What the change meant in practice, and everything about the circumstances in which it was made, are outside what this page establishes.',
        },
        {
          kind: 'paragraph',
          text: 'Direction and accountability are separated, and the Act puts them in different sections. Under section 33(1) "the police shall be under the direction and control of the Chief Constable", who "shall have regard to the policing plan" in discharging those functions and to any code of practice under section 27 — the second duty applying only so far as it is consistent with the first. Section 2(1) then creates the body on the other side of that line: "there shall be a body corporate to be known as the Northern Ireland Policing Board". The Board is a separate legal person; the police service, as section 1 constitutes it, is a body of constables rather than a corporation.',
          claim: 'fact',
          sources: ['ni-police-act-2000-s33', 'ni-police-act-2000-s2'],
        },
        {
          kind: 'paragraph',
          text: 'What the Board is for is set out in section 3. It "shall secure the maintenance of the police in Northern Ireland" and shall secure that the police, the police support staff and traffic wardens "are efficient and effective". In carrying out those functions it shall "hold the Chief Constable to account for the exercise of his functions and those of the police, the police support staff and traffic wardens", and monitor police performance in carrying out the general duty under section 32(1), in complying with the Human Rights Act 1998, and in carrying out the policing plan. Section 2(3) records what the Board replaced: "the Police Authority for Northern Ireland is hereby dissolved".',
          claim: 'fact',
          sources: ['ni-police-act-2000-s3', 'ni-police-act-2000-s2'],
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
        'Northern Ireland now appears in the who-polices-what comparison, on section 1 rather than on section 32. The earlier absence was right for its reason: section 32 states the general duty of a constable and answers none of the five structural questions, so a row resting on it would have been five cells reading "unknown". Section 1 answers the first — one body of constables is constituted for Northern Ireland — and the remaining four are shown as not researched rather than as absences.',
        'WHETHER ANY OTHER FORCE POLICES IN NORTHERN IRELAND WAS NOT RESEARCHED. Section 1 constitutes one body of constables; it does not say that no other body operates, and nothing here should be read as saying so.',
        'The composition of the Northern Ireland Policing Board was not established. Section 2(2) gives effect to Schedule 1 for that purpose and the Schedules were not read.',
        'How the Board exercises accountability, and what a policing plan or a code of practice under section 27 contains, were not researched. The Act names these instruments; this page does not describe any of them.',
        'The Police Service of Northern Ireland Reserve is named here only as continued and renamed by section 1(3) and (4). Whether it exists today, and in what form, was not established.',
        'Nothing on this page describes the circumstances in which the 2000 Act was passed, or what the change of name meant in practice. Those are historical and political claims of a different kind, needing different evidence.',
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
      summary:
        'A police ombudsman whose statutory objective names the confidence of police officers alongside that of the public, and who must be told about a death whether or not anyone complains.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ni-police-act-1998-s51', 'ni-police-act-1998-s55'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'This page describes the office as the statute constitutes it',
          text: 'The Police Ombudsman’s own site answers HTTP 403 to an automated request and could not be read, so nothing here comes from the office’s account of itself. What is described is what the Police (Northern Ireland) Act 1998 establishes, on the official consolidated text. That is a narrower thing than a full account of how the office works, and the difference is stated rather than smoothed over.',
        },
        {
          kind: 'paragraph',
          text: 'An earlier pass deferred this page because the ombudsman could not be read, and an accountability page that omitted the body investigating the police would describe police accountability by leaving out its centre. That reasoning was right about the danger and wrong about where the fact lives. The office is created by statute, the statute is published by The National Archives, and the provisions that matter most are not on the ombudsman’s website at all.',
          claim: 'analysis',
          sources: ['ni-police-act-1998-s51'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'The office — section 51',
              description:
                '“For the purposes of this Part there shall be a Police Ombudsman for Northern Ireland”, and the holder is a corporation sole. The Ombudsman must exercise the powers conferred so as to secure “(a) the efficiency, effectiveness and independence of the police complaints system; and (b) the confidence of the public and of members of the police force in that system.” The section is shown as extending to Northern Ireland (N.I.).',
            },
            {
              term: 'Deaths must be referred — section 55(2)',
              description:
                '“The Chief Constable shall refer to the Ombudsman any matter which appears to the Chief Constable to indicate that conduct of a member of the police force may have resulted in the death of some other person.” Mandatory, owed by the head of the force, and triggered by a death rather than by a complaint.',
            },
            {
              term: 'Criminal conduct must be referred — section 55(4A)',
              description:
                'The Director shall refer any matter appearing to indicate that a police officer may have committed a criminal offence, or may in the course of a criminal investigation have behaved in a manner justifying disciplinary proceedings, where that matter is not the subject of a complaint — unless it appears the Ombudsman already knows of it.',
            },
            {
              term: 'And others may refer — section 55(1)',
              description:
                'The Board, the Department of Justice or the Secretary of State may refer a matter where it appears that an officer may have committed an offence or behaved in such a manner, and the public interest requires an investigation.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The statutory objective includes the confidence of the police themselves',
          text: 'Section 51 does not simply require an effective complaints system. It requires the Ombudsman to secure “the confidence of the public and of members of the police force in that system”. An office charged with satisfying complainants alone would be a different institution; naming officers as a constituency of the same system is a deliberate choice, and it is the kind of thing that disappears first when a statutory objective is paraphrased.',
        },
        {
          kind: 'paragraph',
          text: 'Section 55 is what makes the office something other than a complaints desk. A body that acts only on complaints cannot reach the case where nobody complains — which, in the case of a death, is exactly the case that most needs reaching. The duty to refer sits on the Chief Constable rather than on the bereaved.',
          claim: 'analysis',
          sources: ['ni-police-act-1998-s55'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The Ombudsman’s own account of its work could not be obtained. policeombudsman.org answers HTTP 403 to an automated request, and no bot protection was bypassed, no proxy rotated and no browser spoofed. Everything here rests on the statute.',
        'What the Ombudsman may do during an investigation, and what happens at the end of one, were not established. The sections read constitute the office and set out the duties to refer; the investigative powers are in other provisions not read here.',
        'Nothing here describes the Police Service of Northern Ireland’s own complaints handling, or the role of the Policing Board beyond its power to refer a matter. The service’s own site also answers 403.',
        'No claim is made about how many matters are referred, what the Ombudsman finds, or whether the arrangement works. Those are claims of a different kind.',
      ],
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
