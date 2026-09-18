import type { CountryDossier } from '../types';

/**
 * England and Wales — a legal system, not a country.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS DOSSIER EXISTS AND WHY IT IS NOT CALLED 'UNITED KINGDOM'
 * ---------------------------------------------------------------------------
 * This platform has modelled the United Kingdom's three legal systems since the recruitment
 * work — England and Wales recruit under one national set of criteria, Police Scotland runs its
 * own, Northern Ireland is a third — and Wave 69 then placed British Transport Police, the Civil
 * Nuclear Constabulary and the National Crime Agency against those same three systems. What was
 * missing was any page describing the largest of them.
 *
 * It is NOT a United Kingdom dossier. There is no such thing to write: a page about "UK justice"
 * would have to be wrong about at least two systems in every sentence about policing,
 * prosecution, courts or prisons. Wave 69 guards that, and this dossier is the reason the guard
 * can stay while the gap closes.
 *
 * ---------------------------------------------------------------------------
 * THE DISCIPLINE THAT RUNS THROUGH EVERY MODULE
 * ---------------------------------------------------------------------------
 * Every statutory citation names a PROVISION and records the EXTENT that provision is shown as
 * having. Four of the five extend to England and Wales and no further. The fifth — section 3 of
 * the Constitutional Reform Act 2005 — extends to the whole United Kingdom and then disapplies
 * its own duty where imposing it would be within the legislative competence of the Scottish
 * Parliament. A United Kingdom extent is not a uniform United Kingdom rule, and that single fact
 * is the one a reader should carry away.
 *
 * Research date: every institutional fact was checked against its cited source on 2026-09-18.
 *
 * Source access: legislation.gov.uk, gov.uk, cps.gov.uk, judiciary.uk and policeconduct.gov.uk
 * all served automated requests normally. Two did not — the police inspectorate and the College
 * of Policing each returned HTTP 403 — and nothing from either is used or implied. No bot
 * protection was bypassed.
 */
export const ENGLAND_AND_WALES: CountryDossier = {
  countryCode: 'GB',
  slug: 'england-and-wales',
  name: 'England and Wales',
  officialName: 'England and Wales — one of the three legal systems of the United Kingdom',
  summary:
    'England and Wales is a legal system rather than a state: dozens of territorial police forces under elected commissioners, one prosecution service whose Director acts under the superintendence of a law officer, courts divided into six jurisdictions, and a single agency carrying out sentences in custody and in the community. It is not the United Kingdom, and it is not Scotland or Northern Ireland.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-09-18',
  reviewedOn: '2026-09-18',
  factsVerifiedOn: '2026-09-18',
  jurisdictionIds: ['gb-ew'],
  sources: ['ew-police-act-1996-s1', 'ew-cra-2005-s3'],
  uncertainty: [
    'Nothing on these pages describes Scotland or Northern Ireland, each of which is a separate legal system within the United Kingdom with its own police, prosecution, courts and corrections.',
    'No statistical claim of any kind is made. No figure for prison population, capacity, staffing or crime appears anywhere in this dossier, because no statistical source was obtained.',
    'Forensic services, border and customs arrangements, institutional history and a timeline have not been researched and are not described.',
    'Welsh devolution was not researched. Nothing here distinguishes a function devolved to Wales from one that is not.',
  ],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'England and Wales, not the United Kingdom',
      text: 'Everything on these pages describes England and Wales, which is one of the three legal systems of the United Kingdom. It does not describe Scotland and it does not describe Northern Ireland, each of which has its own police, prosecution, courts and corrections. Where a statutory provision is cited here, its recorded extent is given, because the extent is what keeps the three apart: sections 1 of the Police Act 1996, 1 of the Police Reform and Social Responsibility Act 2011, 3 of the Prosecution of Offences Act 1985 and 24 of the Police and Criminal Evidence Act 1984 are each shown as extending to England and Wales (E+W) and no further.',
    },
  ],
  modules: [
    {
      moduleId: 'justice-system',
      title: 'The justice system of England and Wales',
      summary:
        'One of three legal systems inside a single state, with its own police areas, its own prosecutor, its own courts and its own prison and probation service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-police-act-1996-s1', 'ew-cra-2005-s3', 'ew-judiciary-jurisdictions'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'England and Wales, not the United Kingdom',
          text: 'Everything on these pages describes England and Wales, which is one of the three legal systems of the United Kingdom. It does not describe Scotland and it does not describe Northern Ireland, each of which has its own police, prosecution, courts and corrections. Where a statutory provision is cited here, its recorded extent is given, because the extent is what keeps the three apart: sections 1 of the Police Act 1996, 1 of the Police Reform and Social Responsibility Act 2011, 3 of the Prosecution of Offences Act 1985 and 24 of the Police and Criminal Evidence Act 1984 are each shown as extending to England and Wales (E+W) and no further.',
        },
        {
          kind: 'paragraph',
          text: 'England and Wales is a legal system rather than a state. The state is the United Kingdom, which contains three legal systems; this is the largest of them, and it is the one in which the institutions described on these pages operate.',
          claim: 'fact',
          sources: ['ew-police-act-1996-s1'],
        },
        {
          kind: 'paragraph',
          text: 'The clearest short demonstration that a United Kingdom statute is not automatically a uniform rule is section 3 of the Constitutional Reform Act 2005. It provides that the Lord Chancellor, other Ministers of the Crown and all with responsibility for matters relating to the judiciary or otherwise to the administration of justice must uphold the continued independence of the judiciary — and then, in subsection (2), disapplies that duty where imposing it would be within the legislative competence of the Scottish Parliament. The section extends to the whole United Kingdom and carves Scotland out inside itself.',
          claim: 'fact',
          sources: ['ew-cra-2005-s3'],
        },
        {
          kind: 'paragraph',
          text: 'Judicial work in England and Wales is presented by the judiciary itself as six jurisdictions: civil, criminal, family, tribunals, military and coroners. Civil justice is mainly dealt with in the County Courts.',
          claim: 'fact',
          sources: ['ew-judiciary-jurisdictions'],
        },
      ],
      uncertainty: [
        'This page does not describe Scotland or Northern Ireland, which are separate legal systems with their own institutions.',
        'The constitutional relationship between the three systems, and which matters are reserved to the United Kingdom Parliament, were not researched and are not described.',
        'Wales has a devolved legislature whose competences were not researched. Nothing here establishes which functions described on these pages are devolved and which are not.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Police in England and Wales',
      summary:
        'Policing is organised by statute into police areas, each with an elected commissioner outside London — dozens of separate forces rather than one national service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-police-act-1996-s1', 'ew-pcc-act-2011-s1', 'ew-home-office-about'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Section 1 of the Police Act 1996 provides that "England and Wales shall be divided into police areas", and that those areas are the ones listed in Schedule 1 to the Act together with the metropolitan police district and the City of London police area. Policing here is territorial and plural by statute: there is no single national police force.',
          claim: 'fact',
          sources: ['ew-police-act-1996-s1'],
        },
        {
          kind: 'paragraph',
          text: 'Governance follows the same territorial pattern. Section 1 of the Police Reform and Social Responsibility Act 2011 provides that "there is to be a police and crime commissioner for each police area listed in Schedule 1 to the Police Act 1996 (police areas outside London)", and that a commissioner is a corporation sole — an office rather than a board.',
          claim: 'fact',
          sources: ['ew-pcc-act-2011-s1'],
        },
        {
          kind: 'paragraph',
          text: 'Both sections are shown as extending to England and Wales. The Home Office describes itself as the lead government department for immigration and passports, drugs policy, crime, counter-terrorism and police, with a responsibility for supporting visible, responsible and accountable policing — but the department is not the employer of the forces, and the statute puts the areas and their commissioners where the constitutional weight sits.',
          claim: 'fact',
          sources: ['ew-police-act-1996-s1', 'ew-pcc-act-2011-s1', 'ew-home-office-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'London is different, and this page does not say how',
          text: 'The 2011 Act creates commissioners for the areas OUTSIDE London, and the metropolitan police district and the City of London police area are listed separately in the 1996 Act. The arrangements for both were not researched, and nothing here describes them.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). England and Wales is the clearest case in that comparison of a system with no national force at all.',
        },
      ],
      uncertainty: [
        'The London arrangements — the metropolitan police district and the City of London police area — were not researched and are not described.',
        'The number of forces is not stated here. Schedule 1 was not fetched, and a count taken from anywhere else would not be a reading of the statute.',
        'Nothing here describes what a police and crime commissioner may and may not do, the role of chief constables, or the relationship between them.',
        'The three cross-system bodies that also police in England and Wales — British Transport Police, the Civil Nuclear Constabulary and the National Crime Agency — are described on their own pages and are not territorial forces.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in England and Wales',
      summary:
        'A prosecution service that describes itself as independent of police and government, headed by a Director who discharges his functions under the superintendence of the Attorney General.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-cps-about', 'ew-posa-1985-s3'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution is conducted by the Crown Prosecution Service, which describes itself as "an independent organisation that prosecutes criminal cases investigated by police and other bodies in England and Wales" and states that it is "independent of police and the government". Its stated responsibilities include deciding which cases to prosecute, determining charges for complex cases, advising police during investigations, presenting cases in court and supporting victims and witnesses.',
          claim: 'fact',
          sources: ['ew-cps-about'],
        },
        {
          kind: 'paragraph',
          text: 'The service also describes its constitutional form: it is "a non-ministerial department (a government department led by civil servants, not a minister)" that is accountable to both Parliament and the public.',
          claim: 'fact',
          sources: ['ew-cps-about'],
        },
        {
          kind: 'paragraph',
          text: 'That self-description has to be read alongside the statute. Section 3 of the Prosecution of Offences Act 1985 provides that "the Director shall discharge his functions under this or any other enactment under the superintendence of the Attorney General", and makes it the Director\'s duty to take over the conduct of all criminal proceedings, other than specified proceedings, instituted on behalf of a police force.',
          claim: 'fact',
          sources: ['ew-posa-1985-s3'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Two true things that a reader has to hold together',
          text: 'The service says it is independent of government. The statute says its Director acts under the superintendence of a government law officer. Neither statement is being doubted here and neither is being resolved: "superintendence" is a term of art whose content was not researched, and this page states both rather than choosing the one that makes a simpler sentence. Several systems on this platform have an arrangement of this shape, and the honest position is always the same — record the power and do not characterise its use.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'What "superintendence" by the Attorney General entails in practice — whether it reaches individual cases, and on what terms — was not researched and is not characterised.',
        "The Code for Crown Prosecutors, the charging decision thresholds and the Director's Guidance were not fetched and are not described.",
        'Prosecutions brought by bodies other than the CPS, and private prosecutions, were not researched.',
        'The staffing figure the service publishes is its own and is not republished here.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigation in England and Wales',
      summary:
        'The police investigate and the prosecutor advises; the constable’s power of arrest without warrant is set out in statute and rests on reasonable grounds.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-pace-1984-s24', 'ew-cps-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Section 24 of the Police and Criminal Evidence Act 1984 sets out when a constable may arrest without a warrant. A constable may arrest anyone who is about to commit an offence, anyone in the act of committing one, and anyone the constable has reasonable grounds for suspecting to be about to commit or to be committing one. Where a constable has reasonable grounds for suspecting that an offence has been committed, the constable may arrest anyone reasonably suspected of being guilty of it.',
          claim: 'fact',
          sources: ['ew-pace-1984-s24'],
        },
        {
          kind: 'paragraph',
          text: 'The division of labour between investigator and prosecutor is stated by the prosecutor. The Crown Prosecution Service prosecutes cases "investigated by police and other bodies", and among its responsibilities it lists determining charges for complex cases and advising police during investigations. The investigation is the police\'s; the charging decision in those cases is not.',
          claim: 'fact',
          sources: ['ew-cps-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'This is a power, not a procedure',
          text: 'Section 24 also imposes further conditions on the exercise of the power of arrest, which were not set out on the page read and are not described here. Nothing on this page states what happens after an arrest — detention limits, rights of a detained person, or the custody officer’s role — each of which is governed by other parts of the same Act and was not researched.',
        },
      ],
      uncertainty: [
        'The further conditions section 24 places on the exercise of the power of arrest were not researched and are not stated.',
        'Detention, custody, questioning and the rights of a detained person were not researched.',
        'Which cases the police may charge themselves, and which must go to the prosecutor, were not established from any source read.',
        'Investigative bodies other than the territorial police were not researched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in England and Wales',
      summary:
        'Judicial work divided into six jurisdictions, with a statutory guarantee of judicial independence that is United Kingdom-wide and carves Scotland out inside itself.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-judiciary-jurisdictions', 'ew-cra-2005-s3'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The judiciary presents the work of the courts and tribunals of England and Wales as six jurisdictions: civil, criminal, family, tribunals, military and coroners. Civil justice is mainly dealt with in the County Courts; the tribunals are described as specialist courts whose judges and members hear a wide range of cases; and coroners investigate certain deaths which are deemed to be unnatural or violent, or where the cause is unknown.',
          claim: 'fact',
          sources: ['ew-judiciary-jurisdictions'],
        },
        {
          kind: 'paragraph',
          text: 'Judicial independence has a statutory guarantee. Section 3 of the Constitutional Reform Act 2005 provides that the Lord Chancellor, other Ministers of the Crown and all with responsibility for matters relating to the judiciary or otherwise to the administration of justice must uphold the continued independence of the judiciary.',
          claim: 'fact',
          sources: ['ew-cra-2005-s3'],
        },
        {
          kind: 'paragraph',
          text: 'The section extends to the whole United Kingdom, and subsection (2) disapplies the duty where imposing it would be within the legislative competence of the Scottish Parliament. A United Kingdom extent is therefore not the same thing as a uniform United Kingdom rule, which is the single most useful thing to carry away from reading these statutes.',
          claim: 'fact',
          sources: ['ew-cra-2005-s3'],
        },
      ],
      uncertainty: [
        'The hierarchy of individual courts, rights of appeal and routes between them were not researched and are not described.',
        'The composition of any bench — including the role of magistrates and of juries — was not researched.',
        'The United Kingdom Supreme Court, which hears appeals from more than one legal system, was not researched and is not described.',
        'How judges are appointed, and by whom, was not researched.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Prisons and probation in England and Wales',
      summary:
        'One agency carries out sentences in custody and in the community, made up of a prison service, a probation service and a youth custody service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-hmpps-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'HM Prison and Probation Service states that it carries out the sentences given by the courts, either in custody or in the community, and that it works to reduce reoffending by rehabilitating the people in its care through education and employment.',
          claim: 'fact',
          sources: ['ew-hmpps-about'],
        },
        {
          kind: 'paragraph',
          text: 'The agency describes itself as made up of HM Prison Service, the Probation Service, the Youth Custody Service and a headquarters. Within England and Wales it states that it is responsible for running prison and probation services, for rehabilitation services for people leaving prison, and for contract-managing private-sector prisons and services including the prisoner escort service and electronic tagging.',
          claim: 'fact',
          sources: ['ew-hmpps-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'No figures are published here',
          text: 'This page states how corrections is organised and nothing about how many people are held, in what conditions, at what cost or with what result. Prison population, capacity, staffing and conditions are restricted claims on this platform: each requires a dated official statistical source with its own scope and limitation recorded, and none was obtained for England and Wales.',
        },
      ],
      uncertainty: [
        'No figure for prison population, capacity, staffing or density is published here, and none was obtained.',
        'The relationship between the agency and the Ministry of Justice was not researched.',
        'Sentencing — what sentences exist and how they are chosen — was not researched and is not described.',
        'The distinction between public and private prisons is recorded only as the agency states it; how it works in practice was not researched.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in England and Wales',
      summary:
        'A statutory complaints watchdog for the police, and a statutory duty on ministers to uphold judicial independence — two different mechanisms for two different institutions.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ew-iopc-about', 'ew-cra-2005-s3', 'ew-pcc-act-2011-s1'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Police conduct is overseen by the Independent Office for Police Conduct, which states that it oversees the police complaints system in England and Wales, investigates the most serious matters relating to police conduct including deaths following police contact, and sets the standards by which the police should handle complaints. It describes itself as independent.',
          claim: 'fact',
          sources: ['ew-iopc-about'],
        },
        {
          kind: 'paragraph',
          text: 'Democratic accountability for a force outside London runs through the police and crime commissioner created by section 1 of the Police Reform and Social Responsibility Act 2011 — an elected office, and a corporation sole, for each police area listed in Schedule 1 to the Police Act 1996.',
          claim: 'fact',
          sources: ['ew-pcc-act-2011-s1'],
        },
        {
          kind: 'paragraph',
          text: 'Judicial independence is protected by a different mechanism entirely: a statutory duty on ministers rather than a watchdog. Section 3 of the Constitutional Reform Act 2005 places the duty to uphold the continued independence of the judiciary on the Lord Chancellor, other Ministers of the Crown, and all with responsibility for matters relating to the judiciary or the administration of justice.',
          claim: 'fact',
          sources: ['ew-cra-2005-s3'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'What powers the Independent Office for Police Conduct holds, and what it may compel, were not researched.',
        'Inspection bodies for policing, prisons and prosecution were not researched. One declined an automated request during this work and was not read.',
        'What a police and crime commissioner may do to hold a chief constable to account was not established.',
        'Complaints mechanisms for the prosecution service and for the courts were not researched.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for England and Wales',
      summary: 'What was read, what each source can carry, and what none of them establishes.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'ew-police-act-1996-s1',
        'ew-pcc-act-2011-s1',
        'ew-posa-1985-s3',
        'ew-pace-1984-s24',
        'ew-cra-2005-s3',
        'ew-cps-about',
        'ew-hmpps-about',
        'ew-iopc-about',
        'ew-judiciary-jurisdictions',
        'ew-home-office-about',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'This dossier rests on ten sources: five sections of primary legislation read on legislation.gov.uk, the official consolidated text published by The National Archives, and five institutional pages in which a body describes its own remit.',
          claim: 'fact',
          sources: ['ew-police-act-1996-s1', 'ew-cps-about'],
        },
        {
          kind: 'paragraph',
          text: 'Every statutory citation names a provision rather than an Act, and records the extent that provision is shown as having. That is not pedantry: four of the five extend to England and Wales and no further, and the fifth extends to the whole United Kingdom while disapplying its own duty in Scotland. An Act name alone cannot carry either fact.',
          claim: 'fact',
          sources: ['ew-police-act-1996-s1', 'ew-cra-2005-s3'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What five institutional self-descriptions cannot do',
          text: "A body describing its own remit is good evidence of what that body says it does, and weak evidence of everything else — its relationships with other bodies, the limits on its powers, and how any of it works in practice. Where this dossier states such a thing, it is the body's own words, attributed. Where the statute says something that sits awkwardly beside the self-description, as with the prosecution service, both are recorded and neither is resolved.",
        },
      ],
      uncertainty: [
        'Two official sites declined an automated request during this work and were not read: the police inspectorate and the College of Policing. Nothing from either is used or implied.',
        'No statistical source was obtained for England and Wales, so no figure for any restricted-claim category — prison population, capacity, staffing, crime levels — appears anywhere in this dossier.',
        'Schedule 1 to the Police Act 1996 was not fetched, so no count of police forces is stated.',
        'Wales-specific devolution was not researched, and nothing here distinguishes a function devolved to Wales from one that is not.',
      ],
    },
  ],
};
