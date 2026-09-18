import type { CountryDossier } from '../types';

/**
 * Scotland — the second of the United Kingdom's three legal systems.
 *
 * Scotland has been a separate legal system throughout the Union, and the two features that make
 * it unlike England and Wales are structural rather than cosmetic: policing is a single national
 * service constituted by one Act of the Scottish Parliament, and the prosecution service is also
 * the death investigation authority.
 *
 * Research date: every institutional fact was checked against its cited source on 2026-09-18.
 *
 * Source access: legislation.gov.uk, copfs.gov.uk, scotcourts.gov.uk, sps.gov.uk and pirc.scot
 * all served automated requests normally. No bot protection was bypassed anywhere in this work.
 */
export const SCOTLAND: CountryDossier = {
  countryCode: 'GB',
  slug: 'scotland',
  name: 'Scotland',
  officialName: 'Scotland — one of the three legal systems of the United Kingdom',
  summary:
    'Scotland is a legal system rather than a state: one national police service constituted by an Act of the Scottish Parliament, a prosecution service that also investigates every sudden or unexplained death, its own courts under their own names, and its own prison service. It is not the United Kingdom, and it is not England and Wales or Northern Ireland.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-09-18',
  reviewedOn: '2026-09-18',
  factsVerifiedOn: '2026-09-18',
  jurisdictionIds: ['gb-sct'],
  sources: ['sc-pfra-2012-s6', 'sc-copfs-about'],
  uncertainty: [
    'Nothing on these pages describes England and Wales or Northern Ireland, each of which is a separate legal system within the United Kingdom.',
    'No statistical claim of any kind is made. No figure for prison population, capacity, staffing or crime appears anywhere in this dossier, because no statistical source was obtained.',
    'The distinctive substantive rules of Scots law were not researched and are not described.',
    'Forensic services, border and customs arrangements, institutional history and a timeline have not been researched.',
  ],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'Scotland, not the United Kingdom',
      text: 'Everything on these pages describes Scotland, which is one of the three legal systems of the United Kingdom and has been a separate legal system since long before the Union. It does not describe England and Wales and it does not describe Northern Ireland. The statutes cited here are Acts of the Scottish Parliament shown as extending to Scotland (S), and that extent is what makes this a system rather than a variation.',
    },
  ],
  modules: [
    {
      moduleId: 'justice-system',
      title: 'The justice system of Scotland',
      summary:
        'A separate legal system with one national police service, a prosecution service that also investigates deaths, its own courts and its own prison service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-pfra-2012-s6', 'sc-copfs-about', 'sc-scts-courts'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Scotland, not the United Kingdom',
          text: 'Everything on these pages describes Scotland, which is one of the three legal systems of the United Kingdom and has been a separate legal system since long before the Union. It does not describe England and Wales and it does not describe Northern Ireland. The statutes cited here are Acts of the Scottish Parliament shown as extending to Scotland (S), and that extent is what makes this a system rather than a variation.',
        },
        {
          kind: 'paragraph',
          text: 'Scotland is one of the three legal systems of the United Kingdom, and the institutions on these pages exist only within it. Section 6 of the Police and Fire Reform (Scotland) Act 2012 — an Act of the Scottish Parliament, shown as extending to Scotland — constitutes the Police Service of Scotland, and the courts, prosecution and prison arrangements are equally its own.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s6'],
        },
        {
          kind: 'paragraph',
          text: 'Two features distinguish it sharply from England and Wales. Policing is a single national service rather than dozens of territorial forces. And the prosecution service is also the death investigation authority, which is a combination the other two systems do not have.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s6', 'sc-copfs-about'],
        },
        {
          kind: 'paragraph',
          text: 'The court names are its own too: the Court of Session and the High Court of Justiciary are together known as the Supreme Courts of Scotland, with Sheriff Courts, the Sheriff Appeal Court and Justice of the Peace Courts beneath them.',
          claim: 'fact',
          sources: ['sc-scts-courts'],
        },
      ],
      uncertainty: [
        'This page does not describe England and Wales or Northern Ireland, which are separate legal systems.',
        'Which matters are reserved to the United Kingdom Parliament and which are devolved was not researched and is not described.',
        "Scots law's distinctive substantive rules — including the third verdict and corroboration — were not researched and are not described.",
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Police in Scotland',
      summary:
        'One national service for the whole country, constituted by statute, with a statutory authority beside it.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-pfra-2012-s6', 'sc-pfra-2012-s1', 'uk-police-scotland-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Section 6 of the Police and Fire Reform (Scotland) Act 2012 constitutes the Police Service of Scotland as consisting of a constable holding the office of chief constable, one or more deputy chief constables, one or more assistant chief constables, and other individuals holding the office of constable.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s6'],
        },
        {
          kind: 'paragraph',
          text: 'Section 1 of the same Act establishes a body corporate to be known as the Scottish Police Authority, or in Gaelic Ùghdarras Poilis na h-Alba, with Schedule 1 making provision about its constitution, members and staff.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s1'],
        },
        {
          kind: 'paragraph',
          text: 'Police Scotland describes itself as policing the whole of Scotland as a single service. Both sections are shown as extending to Scotland, and the contrast with England and Wales is structural rather than a matter of scale: there, statute divides the territory into police areas and gives each an elected commissioner; here, one Act constitutes one service and one authority.',
          claim: 'fact',
          sources: ['uk-police-scotland-about', 'sc-pfra-2012-s6', 'sc-pfra-2012-s1'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'What the Authority does is not on this page',
          text: 'Section 1 establishes the Scottish Police Authority and says where to find provision about its constitution. What the Authority may do, and how it relates to the chief constable, are in other provisions that were not read.',
        },
        {
          kind: 'paragraph',
          text: 'The organisations that police in Scotland have pages of their own: [Police Scotland](/police-organisations/police-scotland), and two bodies that are not Scottish forces but operate here — [British Transport Police](/police-organisations/british-transport-police) on the railway estate and the [Civil Nuclear Constabulary](/police-organisations/civil-nuclear-constabulary) at civil nuclear sites, each constituted under an Act extending to England, Wales and Scotland alike. How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what).',
        },
      ],
      uncertainty: [
        'What the Scottish Police Authority does, and its relationship to the chief constable, were not researched.',
        'The functions and powers of the Police Service of Scotland are in provisions not read here and are not described.',
        'British Transport Police and the Civil Nuclear Constabulary also operate in Scotland; both are described on their own pages and neither is a Scottish force.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Scotland',
      summary:
        'One service that prosecutes crime, investigates deaths, and investigates criminal allegations against on-duty police officers.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-copfs-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution in Scotland is conducted by the Crown Office and Procurator Fiscal Service, which describes itself as "Scotland\'s prosecution service and death investigation authority".',
          claim: 'fact',
          sources: ['sc-copfs-about'],
        },
        {
          kind: 'paragraph',
          text: 'The death investigation role is not an add-on. COPFS states that death investigations are conducted on behalf of the Lord Advocate and cover all sudden, suspicious, accidental and unexplained deaths — work that in England and Wales belongs to coroners, who are part of the judiciary rather than the prosecution.',
          claim: 'fact',
          sources: ['sc-copfs-about'],
        },
        {
          kind: 'paragraph',
          text: 'The service also states a role in investigating criminal allegations against on-duty police officers. Prosecution, death investigation and police-conduct investigation therefore sit in one service, which is an arrangement no other system published on this platform has.',
          claim: 'fact',
          sources: ['sc-copfs-about'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'How any of these three functions is conducted was not researched; the source establishes that COPFS holds them, not how it exercises them.',
        'The office of the Lord Advocate, and the relationship between the Lord Advocate and the Scottish Government, were not researched.',
        'Section 12 of the Criminal Procedure (Scotland) Act 1995 concerns instructions by the Lord Advocate as to the reporting of offences; its text was not set out on the page read and no claim is made from it.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigation in Scotland',
      summary:
        'The police investigate and report; the prosecution service directs, and also investigates deaths and allegations against police itself.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-copfs-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: "COPFS states that its role in the justice process includes the processing of reported crimes and the preparation of criminal cases for court. Investigation is reported to the prosecutor, and the decision on what happens next is the prosecutor's.",
          claim: 'fact',
          sources: ['sc-copfs-about'],
        },
        {
          kind: 'paragraph',
          text: 'Two categories of investigation are conducted by the prosecution service rather than reported to it: deaths, which COPFS investigates on behalf of the Lord Advocate, and criminal allegations against on-duty police officers.',
          claim: 'fact',
          sources: ['sc-copfs-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'The mechanics are not described here',
          text: 'Nothing on this page states what powers a procurator fiscal has to direct an investigation, what a police report must contain, or what happens between a report and a decision. Those are in statute and in guidance that were not read.',
        },
      ],
      uncertainty: [
        'The statutory powers of a procurator fiscal to direct investigation were not researched.',
        'Arrest, detention and questioning in Scotland were not researched and are not described.',
        'What a police report to the prosecutor must contain was not established.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Scotland',
      summary:
        'Its own hierarchy with its own names, administered by a single service that also runs the tribunals.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-scts-courts'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Court of Session, the High Court of Justiciary, the Sheriff Courts, the Sheriff Appeal Court and the Justice of the Peace Courts are administered by the Scottish Courts and Tribunals Service.',
          claim: 'fact',
          sources: ['sc-scts-courts'],
        },
        {
          kind: 'paragraph',
          text: 'The High Court of Justiciary and the Court of Session are collectively known as the Supreme Courts of Scotland. That name belongs to the Scottish hierarchy and is not the United Kingdom Supreme Court, which is a different body and is not described here.',
          claim: 'fact',
          sources: ['sc-scts-courts'],
        },
        {
          kind: 'paragraph',
          text: 'The same service is also responsible for the Office of the Public Guardian, the Scottish Tribunals and the Accountant of Court.',
          claim: 'fact',
          sources: ['sc-scts-courts'],
        },
      ],
      uncertainty: [
        'The jurisdiction of each court, and the routes of appeal between them, were not researched.',
        'The composition of any bench, including the jury and the role of the sheriff, was not researched.',
        'The relationship between the Supreme Courts of Scotland and the United Kingdom Supreme Court was not researched and is not described.',
        'How judges are appointed in Scotland was not researched.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Prisons in Scotland',
      summary:
        'An executive agency of the Scottish Government, accountable to the Scottish Parliament for custodial care under its own rules.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-sps-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Scottish Prison Service describes itself as an Executive Agency of the Scottish Government. It states that it is responsible for those committed to its care by the courts and is accountable to the Scottish Parliament for the delivery of custodial care in accordance with The Prisons and Young Offenders Institutions (Scotland) Rules 2011.',
          claim: 'fact',
          sources: ['sc-sps-about'],
        },
        {
          kind: 'paragraph',
          text: 'The agency also states that it operates a Victim Notification Scheme for registered victims of crime, who have the right to receive information about the progression and eventual release of the person convicted of the offence against them, and that it manages the contract for the Scotland-wide Court Custody and Prisoner Escorting Service.',
          claim: 'fact',
          sources: ['sc-sps-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'No figures are published here',
          text: "The agency's page carries a count of its establishments and a staffing figure. Neither is republished. Both fall in restricted-claim categories on this platform, which require a dated official statistical source with its own scope and limitation recorded, and this page is an organisational self-description rather than a statistical one.",
        },
      ],
      uncertainty: [
        'No figure for the number of prisons, prison population, capacity or staffing is published here.',
        'The relationship between the agency and Scottish Ministers was not researched.',
        'Sentencing, and how a sentence is chosen, were not researched.',
        'Community sentences and their supervision in Scotland were not researched; nothing here establishes which body delivers them.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Scotland',
      summary:
        'A dedicated commissioner for police complaints and investigations, alongside a prosecution service that investigates criminal allegations against officers.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['sc-pirc-about', 'sc-copfs-about', 'sc-pfra-2012-s1'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Police Investigations and Review Commissioner states that its aim is to secure public confidence in policing in Scotland, and lists among its priorities delivering investigations, delivering Complaint Handling Reviews and audits, and strengthening independent investigation and oversight of complaints.',
          claim: 'fact',
          sources: ['sc-pirc-about'],
        },
        {
          kind: 'paragraph',
          text: "Criminal allegations against on-duty police officers are a separate route: COPFS states that it has a role in investigating them. Complaint handling and criminal investigation of officers are therefore in different hands, which is a distinction worth noticing before assuming either body does the other's work.",
          claim: 'fact',
          sources: ['sc-copfs-about', 'sc-pirc-about'],
        },
        {
          kind: 'paragraph',
          text: 'Governance of the service runs through the Scottish Police Authority, the body corporate established by section 1 of the Police and Fire Reform (Scotland) Act 2012.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s1'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The statutory powers of the Police Investigations and Review Commissioner were not researched.',
        'Where the boundary falls between a complaint handled by the commissioner and a criminal allegation investigated by the prosecution service was not established.',
        'Inspection of policing and prisons in Scotland was not researched.',
        'Oversight of the courts and of the prosecution service was not researched.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Scotland',
      summary: 'What was read, what each source can carry, and what none of them establishes.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'sc-pfra-2012-s1',
        'sc-pfra-2012-s6',
        'sc-copfs-about',
        'sc-scts-courts',
        'sc-sps-about',
        'sc-pirc-about',
        'uk-police-scotland-about',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'This dossier rests on seven sources: two sections of an Act of the Scottish Parliament read on legislation.gov.uk, and five pages in which a Scottish institution describes its own remit.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s1', 'sc-copfs-about'],
        },
        {
          kind: 'paragraph',
          text: 'Both statutory citations name a section and record the extent it is shown as having, which for an Act of the Scottish Parliament is Scotland (S). That is the fact that makes Scotland a legal system rather than a region, and an Act name alone could not carry it.',
          claim: 'fact',
          sources: ['sc-pfra-2012-s1', 'sc-pfra-2012-s6'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Five self-descriptions and two sections',
          text: "An institution describing its own remit is good evidence of what it says it does and weak evidence of everything else. Every statement in this dossier attributed to COPFS, the Scottish Courts and Tribunals Service, the Scottish Prison Service, the commissioner or Police Scotland is that body's own account of itself, and is marked as such.",
        },
      ],
      uncertainty: [
        'No statistical source was obtained for Scotland, so no figure for any restricted-claim category appears anywhere in this dossier.',
        'No source was obtained for the office of the Lord Advocate, for judicial appointments, or for inspection bodies.',
        'Forensic services, border and customs arrangements, institutional history and a timeline have not been researched and are not described.',
      ],
    },
  ],
};
