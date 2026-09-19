import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Netherlands dossier — a decentralised-unitary civil-law state (Batch A).
 *
 * Research date: every institutional fact was checked against its cited source on 2026-07-26,
 * and independently re-verified by an adversarial fact-check pass (all six load-bearing facts
 * confirmed, no corrections).
 *
 * Source access: the official consolidated-legislation site wetten.overheid.nl was unreachable
 * from the research environment, so the exact statutory text of the Politiewet 2012 and the Wet
 * op de rechterlijke organisatie is NOT quoted. The Constitution is cited from the government's
 * official English translation (fetched and text-extracted); the institutional facts rest on the
 * Public Prosecution Service's own site, the Government of the Netherlands, the Custodial
 * Institutions Agency, the judiciary's portal, and the EU e-Justice Portal. The source register
 * records the access path for each.
 *
 * Two facts distinguish the Netherlands from the common-law pilots and are held in prose rather
 * than the schema: the Public Prosecution Service (Openbaar Ministerie) is part of the judiciary
 * but under the political responsibility of the Minister of Justice and Security — it is NOT an
 * independent prosecutor like the Irish DPP — and Article 120 of the Constitution forbids the
 * courts from reviewing the constitutionality of Acts of Parliament, so there is no
 * constitutional court.
 */
const NL_PRISON_DENSITY: RestrictedClaim = {
  id: 'nl-prison-density-2024',
  category: 'detention-capacity',
  statement:
    'On 31 January 2024, prisons in the Netherlands held 9,683 people including those on remand, against a total capacity of 10,344 places — a prison density of 93.6 inmates per 100 places.',
  claimType: 'fact',
  sources: ['coe-space-i-2024'],
  sourceScope:
    'Council of Europe Annual Penal Statistics SPACE I 2024, Table 3 (total inmates including pre-trial detainees) and Table 16 (total capacity and prison density), reference date 31 January 2024. Data supplied by the national prison administration to the University of Lausanne research team.',
  jurisdiction: 'NL',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2024-01-31',
  limitation:
    'A national aggregate for a single, nationally administered prison system (the Custodial Institutions Agency, DJI), at one reference date. A density of 93.6 means the system as a whole held fewer people than its stated capacity on that day; it does not establish the position of any individual prison, nor the position on any other date. SPACE I warns that comparisons of such levels between countries "are always problematic", so this figure supports no comparison with the Ireland, Germany or any other country page. It is a single-day snapshot, not an average over the year.',
};

export const NETHERLANDS: CountryDossier = {
  countryCode: 'NL',
  slug: 'netherlands',
  name: 'Netherlands',
  articleName: 'the Netherlands',
  officialName: 'the Netherlands — the European country within the Kingdom of the Netherlands',
  independentBodyNoun: 'a Dutch government body',
  summary:
    'The Netherlands is a decentralised unitary, civil-law state with national justice institutions: one national police force, one Public Prosecution Service (the Openbaar Ministerie, which is part of the judiciary but under the Minister of Justice), one court system culminating in the Hoge Raad, and one prison agency. There is no constitutional court — Article 120 of the Constitution forbids judicial review of the constitutionality of statutes.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-07-26',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['nl'],
  sources: ['nl-constitution', 'nl-ejustice-courts'],
  uncertainty: [
    'This describes the European country of the Netherlands. Aruba, Curaçao and Sint Maarten are separate countries of the Kingdom of the Netherlands with their own justice systems (sharing the Hoge Raad as court of cassation), and the Caribbean Netherlands have their own arrangements; none of that is described here.',
    'The exact statutory text of the Police Act 2012 and the Judiciary (Organisation) Act was not quoted, because the official consolidated-legislation site was unreachable; the substance rests on other official sources.',
    'The forensic system, border and customs arrangements, and institutional history have not been researched and are not described.',
  ],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'The country, not the Kingdom',
      text: 'These pages describe the European country of the Netherlands. The Kingdom of the Netherlands also comprises Aruba, Curaçao and Sint Maarten — each a separate country with its own justice system — and the Caribbean Netherlands (the BES islands). Those systems are not described here. The Hoge Raad der Nederlanden sits as the court of cassation for the whole Kingdom, but everything else on these pages is the institutions of the European Netherlands.',
    },
    {
      kind: 'paragraph',
      text: 'The Netherlands is a decentralised unitary state with a civil-law legal tradition. Provinces and municipalities have real autonomy over their own administrative affairs, but the four justice functions are national: there is no provincial or municipal police force, court system, prosecution service or prison authority. One description of the justice system is therefore an accurate description of the whole country.',
      claim: 'fact',
      sources: ['nl-constitution'],
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title: 'Two things that surprise readers from common-law systems',
      text: 'Dutch institutions carry familiar-sounding names but two features cut against the common-law default. First, the public prosecutor is not independent of the government: the Openbaar Ministerie is part of the judiciary, but the Minister of Justice and Security carries political responsibility for it and, with the Board of Prosecutors General, sets its priorities — the opposite of the deliberately independent prosecutor described on the Ireland pages. Second, there is no constitutional court and the courts may not test an Act of Parliament against the Constitution: Article 120 states that "the constitutionality of Acts of Parliament and treaties shall not be reviewed by the courts". These are the two things worth carrying into the module pages.',
    },
    {
      kind: 'paragraph',
      text: 'Four institutions carry most of the system. The national police (Politie) is a single force under the Police Act 2012. The Openbaar Ministerie (Public Prosecution Service) decides on and conducts prosecutions and directs criminal investigations. The courts — district courts, courts of appeal, and the Hoge Raad — form one national hierarchy. The Custodial Institutions Agency (Dienst Justitiële Inrichtingen, DJI) runs the prisons. Each is national; none is duplicated at a provincial or municipal level.',
      claim: 'fact',
      sources: ['nl-gov-police', 'nl-om', 'nl-ejustice-courts', 'nl-dji'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of the Netherlands',
      summary:
        'A decentralised-unitary, civil-law system under a codified constitution — with two features that surprise common-law readers: a prosecution service inside the judiciary but under the minister, and no judicial review of statutes.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-constitution', 'nl-ejustice-courts', 'nl-gov-ccp-2029'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Netherlands is a constitutional monarchy with a civil-law legal tradition. Its justice system rests on the Constitution of the Kingdom of the Netherlands (the Grondwet), whose Chapter 6 governs the administration of justice, and on codes and Acts of Parliament. Under Article 113, the trial of offences is the responsibility of the judiciary, and a sentence depriving a person of liberty may be imposed only by the judiciary.',
          claim: 'fact',
          sources: ['nl-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'No constitutional court, by constitutional command',
          text: 'Unlike Germany or many civil-law states, the Netherlands has no constitutional court and no judicial review of primary legislation. Article 120 of the Constitution provides that "the constitutionality of Acts of Parliament and treaties shall not be reviewed by the courts". Dutch courts may still set aside a statute that conflicts with a directly-effective treaty provision (for example the European Convention on Human Rights), but they may not strike down an Act of Parliament for unconstitutionality. This is a defining structural fact of the system.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Courts specified by statute',
              description:
                'Article 116 provides that the courts forming part of the judiciary are specified by Act of Parliament, and that their organisation, composition and powers are regulated by statute. There is one national court system, not a provincial or municipal one.',
            },
            {
              term: 'Judicial independence',
              description:
                'Article 117 provides that judges responsible for the administration of justice, and the Procurator General at the Supreme Court, are appointed for life by Royal Decree and may be suspended or dismissed only by a court designated by law — the constitutional guarantee of judicial independence.',
            },
            {
              term: 'Prosecution inside the judiciary',
              description:
                'The Public Prosecution Service is part of the judiciary, but — unlike the courts — it is under the political responsibility of the Minister of Justice and Security. The prosecution module explains why this makes the Dutch prosecutor a different kind of office from an independent Director of Public Prosecutions.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A new Code of Criminal Procedure is in the legislative pipeline',
          text: 'The Netherlands is replacing its 1926 Code of Criminal Procedure. The government has stated that the new Code is planned to enter into force on 1 April 2029, with the first enactment act (Books 1–6) submitted to the House of Representatives in 2023 and further books to follow. Because it is procedural reform still in the legislative process — not an enacted-with-date restructuring of the courts, prosecution, police or prisons — it is noted here rather than recorded as a scheduled institutional change.',
        },
      ],
      uncertainty: [
        "The constitutional articles are cited from the government's official English translation; the authoritative text is the Dutch original.",
        'The relationship between directly-effective treaty review (Articles 93–94) and the Article 120 bar is noted but not researched in detail.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in the Netherlands',
      summary:
        'One national police force under the Police Act 2012 — its structure, the Commissioner, and the dual authority under which it acts: the public prosecutor for criminal enforcement, the mayor for public order.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-gov-police', 'nl-ejustice-professions'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Netherlands has one national police force (the Politie), established in its current form by the Police Act 2012 (Politiewet 2012). It is headed by a single Commissioner and consists of ten Regional Units, a Central Unit, and a Police Services Centre. The Minister of Justice and Security has full ministerial accountability for the proper functioning of the police.',
          claim: 'fact',
          sources: ['nl-gov-police'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'One force, two authorities',
          text: 'A distinctive feature of Dutch policing is that the single national force acts under two separate authorities depending on the task. For the enforcement of the criminal law it acts under the authority (gezag) of the public prosecutor; for the maintenance of public order it acts under the authority of the mayor (burgemeester) of the municipality. This split of authority over one force is the Dutch answer to a question other systems answer by having separate forces.',
        },
        {
          kind: 'paragraph',
          text: 'Before 2013 the Netherlands had 25 regional police forces and a national force; the Police Act 2012 merged them into the single national police. The force is national and unitary — there is no separate provincial or municipal police in the Netherlands.',
          claim: 'fact',
          sources: ['nl-gov-police'],
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes the legal status and national structure of the police. It does not describe deployment, tactics, surveillance, intelligence capability or operational procedure, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Politie](/police-organisations/politie-nederland), [Koninklijke Marechaussee](/police-organisations/koninklijke-marechaussee), [FIOD](/police-organisations/fiod). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). The body that trains them has a page of its own: [Politieacademie](/police-training-institutions/politieacademie).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The exact statutory text of the Police Act 2012, including the articles establishing the dual authority (gezag), was not quoted because the official legislation site was unreachable; the substance rests on the Government of the Netherlands and e-Justice pages.',
        'The internal organisation, ranks and specialist units of the national police have not been researched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in the Netherlands',
      summary:
        'One national hierarchy — district courts, courts of appeal, and the Hoge Raad as court of cassation — plus the separate highest administrative courts, and why there is no constitutional court.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-ejustice-courts', 'nl-constitution', 'nl-rechtspraak'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Netherlands has a single national court system. Ordinary cases begin in one of eleven district courts (rechtbanken), which also hear minor matters through their sub-district (kanton) sections; appeals go to one of four courts of appeal (gerechtshoven); and the court of final appeal is the Hoge Raad der Nederlanden (the Supreme Court of the Netherlands), the highest court in civil, criminal and tax matters.',
          claim: 'fact',
          sources: ['nl-ejustice-courts'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Cassation, not a general re-hearing',
          text: 'The Hoge Raad is a court of cassation: under Article 118 of the Constitution it is responsible for annulling judgments that infringe the law. It reviews the application of the law rather than re-trying the facts — a civil-law model of a supreme court that differs from an appeal court hearing a case afresh.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'The ordinary courts',
              description:
                'Eleven district courts (rechtbanken) at first instance, four courts of appeal (gerechtshoven), and the Hoge Raad at the apex for civil, criminal and tax law.',
            },
            {
              term: 'Separate highest administrative courts',
              description:
                'Administrative law does not funnel into the Hoge Raad. Its highest courts are separate: the Administrative Jurisdiction Division of the Council of State (Raad van State) for general administrative law, the Central Appeals Tribunal (Centrale Raad van Beroep) for social-security and civil-service matters, and the Trade and Industry Appeals Tribunal (College van Beroep voor het bedrijfsleven) for economic regulation. There is no single unified apex court.',
            },
            {
              term: 'No constitutional court',
              description:
                'There is no constitutional court, because Article 120 forbids the courts from reviewing the constitutionality of Acts of Parliament. The place a constitutional court would occupy in other systems is, in the Netherlands, deliberately empty.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction and thresholds of each court, the specialised chambers, and the routes of appeal have not been researched from the primary statutes and are not described.',
        },
      ],
      uncertainty: [
        "The number of district and appeal courts and the apex arrangement are cited from the e-Justice Portal and the judiciary's own portal; the underlying Judiciary (Organisation) Act was not read in full.",
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in the Netherlands',
      summary:
        'The Openbaar Ministerie — part of the judiciary, governed by the Board of Prosecutors General, and under the political responsibility of the Minister of Justice. Why that makes it a different office from an independent prosecutor.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-om', 'nl-ejustice-professions'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution in the Netherlands is conducted by the Openbaar Ministerie (OM), the Public Prosecution Service. Its tasks are supervising the police in the investigation of criminal offences, prosecuting offences, and bringing suspects before the courts. Nationally it is governed by the Board of Prosecutors General (College van procureurs-generaal) in The Hague.',
          claim: 'fact',
          sources: ['nl-om'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Inside the judiciary, but answerable to a minister',
          text: 'Two facts about the OM must be held together. It states that "the Public Prosecution Service and the courts together make up the judiciary" — so it is not part of the police, and Dutch prosecutors are magistrates. But political responsibility for the OM lies with the Minister of Justice and Security, who together with the Board of Prosecutors General decides on priorities for investigation and prosecution. So the Dutch prosecutor is not the independent office described on the Ireland pages: it sits within the judiciary yet under ministerial political responsibility. That combination is the single most important thing to understand about prosecution in the Netherlands.',
        },
        {
          kind: 'paragraph',
          text: 'In criminal investigations the prosecutor is in charge: the public prosecutor directs the investigation carried out by the police. The decision whether and what to prosecute rests with the OM, not with the investigating officers.',
          claim: 'fact',
          sources: ['nl-ejustice-professions'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: "This page states the OM's place in the judiciary and its relationship to the minister as the official sources describe them. It does not research how ministerial responsibility operates in any individual case, nor the separate office of the Procurator General at the Supreme Court, which is a distinct role not examined here.",
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The Minister's statutory power to give instructions to the OM (the aanwijzingsbevoegdheid) rests in the Judiciary (Organisation) Act, whose exact text was not quoted; the political-responsibility relationship is established by the e-Justice Portal.",
        'The distinct office of the Procurator General at the Hoge Raad has not been researched.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in the Netherlands',
      summary:
        'How investigation and charging fit together: the national police investigate under the direction of the public prosecutor, who decides whether to prosecute.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-ejustice-professions', 'nl-gov-police'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Criminal investigation in the Netherlands is carried out by the national police, but it is directed by the public prosecutor: the Openbaar Ministerie is in charge of investigations and works with the police and other investigation services. This is a different arrangement from systems where the police both investigate and decide whether to charge.',
          claim: 'fact',
          sources: ['nl-ejustice-professions'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Prosecutor-led investigation',
          text: 'In the Dutch model the prosecutor leads the investigation from the outset, rather than reviewing a completed file at the end. Because the same office that directs the investigation also decides whether to prosecute, the check here is different from the Irish separation of investigator and charging authority: it comes from the prosecutor being a magistrate within the judiciary, and from judicial control of coercive measures, rather than from splitting the two decisions between two bodies. This page describes that allocation; it is our framing, grounded in the official description of who is in charge.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who investigates and who directs the investigation. It does not describe investigative techniques, surveillance or forensic methods, or the evidential thresholds at an operational level, and nothing here would help a person anticipate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The role of the investigating judge (rechter-commissaris) and judicial authorisation of coercive measures is noted as existing but has not been researched from the primary statutes.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in the Netherlands',
      summary:
        'Prisons run by a single national agency (DJI) — and a properly scoped Council of Europe figure showing the system below capacity at the start of 2024.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-dji', 'coe-space-i-2024'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [NL_PRISON_DENSITY],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prisons in the Netherlands are run by a single national body, the Custodial Institutions Agency (Dienst Justitiële Inrichtingen, DJI), an agency of the Ministry of Justice and Security. After a court imposes a custodial sentence or measure, the ministry is responsible for its enforcement, which is delegated to DJI. Because the system is national, a figure for the whole system describes the whole system, with none of the sub-national aggregation that qualifies a German or United States prison figure.',
          claim: 'fact',
          sources: ['nl-dji'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Prison numbers, stated with their limits',
          text: "The Council of Europe's Annual Penal Statistics (SPACE I 2024) record that on 31 January 2024 prisons in the Netherlands held 9,683 people, including those on remand, against a total capacity of 10,344 places — a prison density of 93.6 inmates per 100 places. That density below 100 means the system as a whole held fewer people than its stated capacity on that day. Three qualifications travel with the figure: it is a single-day snapshot, not an annual average; a national density does not establish the position of any individual prison; and SPACE I warns that its levels are not to be compared between countries, so this supports no comparison with the Ireland or Germany pages.",
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The individual institutions, the distinct regimes (including the TBS forensic-psychiatric measure and youth detention), non-custodial sanctions, probation, and the inspection of prison conditions have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'The internal structure of DJI and the individual institutions have not been researched.',
        'Non-custodial sanctions, probation, and the inspection of detention conditions have not been researched.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in the Netherlands',
      summary:
        'The National Ombudsman — a constitutional office — and the Council for the Judiciary, with an honest note on what this pilot could not establish about a dedicated police-complaints body.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['nl-constitution', 'nl-rechtspraak'],
      relatedGuides: ['why-justice-systems-need-oversight', 'what-is-justice'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Netherlands has a constitutional ombudsman. Article 78a of the Constitution provides that the National Ombudsman (Nationale ombudsman) investigates, on request or of its own accord, the actions of administrative authorities of the State and other administrative authorities, and is appointed by the House of Representatives. As a constitutionally entrenched office answerable to Parliament rather than the government, it is a general oversight body over the administration, including the police.',
          claim: 'fact',
          sources: ['nl-constitution'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'National Ombudsman (Nationale ombudsman)',
              description:
                'A constitutional office (Article 78a) that investigates the conduct of administrative authorities, appointed by the House of Representatives. It is the general external avenue for complaints about administrative action, including by the police.',
            },
            {
              term: 'Council for the Judiciary (Raad voor de rechtspraak)',
              description:
                "Part of the judiciary but not itself a court: it supports the budget, operations and administration of the courts (other than the Hoge Raad). It safeguards the courts' functioning without adjudicating cases.",
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'An honest gap',
          text: "This pilot did not establish, from an official source, a dedicated independent police-complaints authority of the kind Ireland has in Fiosrú. In practice complaints about police conduct run through the force's internal procedure with recourse to the National Ombudsman. Any separate statutory complaints commission is not described here because it was not confirmed from a primary source — an absence in our research, stated rather than filled.",
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'Whether a dedicated statutory police-complaints body exists separately from the National Ombudsman was not established from an official source.',
        'The powers and findings of the National Ombudsman and the Council for the Judiciary have not been researched in detail; only their identity and constitutional or statutory basis are stated.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for the Netherlands',
      summary:
        'Every source used for the Netherlands pages, what each supports, how it was accessed, and where its scope ends.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'nl-constitution',
        'nl-om',
        'nl-ejustice-professions',
        'nl-ejustice-courts',
        'nl-gov-police',
        'nl-dji',
        'nl-rechtspraak',
        'nl-gov-ccp-2029',
        'coe-space-i-2024',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Netherlands pages rest on nine sources: the official English translation of the Constitution, the Public Prosecution Service's own site, two European e-Justice Portal pages (legal professions and the courts), the Government of the Netherlands on the police, the Custodial Institutions Agency, the judiciary's portal, a government news item on the new Code of Criminal Procedure, and the Council of Europe's prison statistics. Each was read or retrieved and confirmed on 26 July 2026, and independently re-checked in an adversarial verification pass.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'How these sources were accessed',
          text: "The Constitution was fetched as the government's official English-translation PDF and text-extracted. The Public Prosecution Service, Government of the Netherlands, Custodial Institutions Agency, judiciary portal and e-Justice pages were read directly. The one gap: the official consolidated-legislation site (wetten.overheid.nl) was unreachable, so the exact article text of the Police Act 2012 and the Judiciary (Organisation) Act is not quoted — the substance is confirmed from the official pages above, and the source register records this.",
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/netherlands-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in the Netherlands',
      summary:
        'A single national institute for complex forensic work, constituted as an agency of the Ministry of Justice and Security and serving the police, the prosecution and the courts alike.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['nl-nfi-over'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Forensic science in the Netherlands is organised around the Nederlands Forensisch Instituut (NFI), which describes itself as the institute for complex and multidisciplinary forensic research and as a state knowledge institution for innovation and knowledge-sharing in the field. It is based in The Hague and states that it has nearly forty different research areas under one roof.',
          claim: 'fact',
          sources: ['nl-nfi-over'],
        },
        {
          kind: 'paragraph',
          text: 'The institutional position is the part that does not travel. The NFI states that it acts “als agentschap van het ministerie van Justitie en Veiligheid” — as an agency of the Ministry of Justice and Security. It is therefore neither a police laboratory nor an independent body outside government: it sits inside the justice ministry while working for parties who are opposed to each other in a courtroom.',
          claim: 'fact',
          sources: ['nl-nfi-over'],
        },
        {
          kind: 'paragraph',
          text: 'That last point is the structural fact worth carrying away. The institute states that it performs forensic research for the police, the Openbaar Ministerie, the judiciary and other investigation services, and also for international organisations such as the United Nations. A reader from a system where forensic science is a police function should not assume the Dutch arrangement is the same one under a different name.',
          claim: 'fact',
          sources: ['nl-nfi-over'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'What this page does not establish',
          text: 'The Dutch police have technical capability of their own, and nothing read here establishes what it is or where the boundary with the NFI falls. Nor does this page describe accreditation, the admissibility of expert evidence, or how a defence obtains its own examination — each of which would need its own source.',
        },
      ],
      uncertainty: [
        'The relationship between the NFI and any forensic capability held by the police themselves was not established and is not described.',
        'Accreditation, quality assurance and the standards regime for forensic evidence in the Netherlands were not researched.',
        'Nothing here establishes how a defendant obtains an independent forensic examination.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in the Netherlands',
      summary:
        'A military body under the Defence Minister carrying the border-control task, one named seaport given to the national police instead, customs defined in law as officials of the Finance Minister \u2014 and a statute that places its own officials inside the Union definition of a border guard.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-19',
      reviewedOn: '2026-09-19',
      factsVerifiedOn: '2026-09-19',
      temporalScope: 'current',
      sources: [
        'nl-politiewet-2012-3-4',
        'nl-vreemdelingenwet-2000-46-47',
        'nl-douanewet-1-2-1-3',
        'nl-marechaussee-defensie',
        'eu-sbc-2016-399-consolidated',
        'eu-sbc-2016-399-oj',
        'eu-ucc-952-2013-consolidated',
        'eu-ucc-952-2013-oj',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies exist, what statute constitutes each, and which function that statute gives it. Every body here is described from the law that governs it rather than from another body\u2019s account of it. Nothing below describes enforcement practice, detention, asylum decisions, visa requirements, or how any power is exercised against a person \u2014 those are claims of a different kind, needing different evidence, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Two layers govern the Dutch border at once, and the Dutch statutes name the Union layer themselves. At Union level, [Regulation (EU) 2016/399](/countries/netherlands/sources) \u2014 the Schengen Borders Code \u2014 lays down rules for border control of persons crossing external borders, and Article 22 provides that "Internal borders may be crossed at any point without a border check on persons, irrespective of their nationality, being carried out." Goods run on a separate instrument: the Union Customs Code applies "uniformly throughout the customs territory of the Union", and its customs authorities are "the customs administrations of the Member States". What the Dutch statutes then do with those two instruments is the subject of this page.',
          claim: 'fact',
          sources: ['eu-sbc-2016-399-consolidated', 'eu-ucc-952-2013-consolidated'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The tightest form the Union link takes anywhere on this platform',
          text: 'Germany\u2019s statutes cite the Union regulations by number, which is already more than most national law does. The Dutch Aliens Act goes one step further and places its own officials INSIDE the Union definition. Article 46(3) Vreemdelingenwet 2000 provides that the officials designated for border control "zijn de in artikel 2, onder 14, van de Schengengrenscode bedoelde grenswachters" \u2014 they ARE the border guards referred to in Article 2(14) of the Schengen Borders Code. That Union article defines a border guard as "any public official assigned, in accordance with national law, to a border crossing point"; the Dutch statute is the national law doing the assigning, and it says so expressly. The two layers are joined by the Dutch text, not by anything inferred here.',
        },
        {
          kind: 'paragraph',
          text: 'The body that carries the task is a military one. The Koninklijke Marechaussee is a component of the armed forces, and article 4(1) of the Politiewet 2012 lays police tasks on it while stating its management relationship in the same breath: the Marechaussee "die onder het beheer van Onze Minister van Defensie staat" \u2014 which stands under the management of the Minister of Defence. The tasks the article lists include the police task at Schiphol airport and other designated airfields together with the security of civil aviation, the tasks laid down by or under the Vreemdelingenwet 2000, and combating human smuggling and fraud with travel and identity documents. So the border function sits in the DEFENCE portfolio, exercised by a military body under a policing statute.',
          claim: 'fact',
          sources: ['nl-politiewet-2012-3-4', 'nl-marechaussee-defensie'],
        },
        {
          kind: 'paragraph',
          text: 'The Police Act does not, however, define the border task. It does not use the word "grensbewaking" at all: article 4(1)(f) routes the function through the Vreemdelingenwet 2000 instead, which is why two statutes are needed to establish one arrangement. The Aliens Act supplies what the Police Act left out. Article 46(1) charges supervision of compliance with the Schengen Borders Code and the statutory rules on border control to officials of the Marechaussee, to the director of a grenslogies, to police officials designated by ministerial decision \u2014 and to one further category that is unlike the rest.',
          claim: 'fact',
          sources: ['nl-politiewet-2012-3-4', 'nl-vreemdelingenwet-2000-46-47'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'One seaport, carved out by statute',
          text: 'Article 46(1)(b) charges border control to "de ambtenaren die zijn tewerkgesteld bij de regionale eenheid in het gebied waarin de haven van Rotterdam is gelegen" \u2014 officials employed at the regional unit of the national police in the area where the port of Rotterdam lies. The statute does not name the unit; it locates it by naming the port. So the general rule that the Marechaussee holds border control has one geographic exception written into primary law, and that exception is a single seaport handed to the civil police. None of the four border arrangements published here before this one contains anything of the same shape: the other systems divide by organisation, by statutory task, or by ministry, and the Netherlands additionally divides by PLACE. Why the arrangement exists, when it began, and how the two bodies relate to each other there were not researched and are not claimed.',
        },
        {
          kind: 'paragraph',
          text: 'Goods are a third portfolio again, and Dutch law defines the customs body as a function rather than as an organisation. Article 1:3 of the Algemene douanewet defines the Union Customs Code by number as "Verordening (EU) nr. 952/2013 \u2026 (PbEU 2013, L 269)", then defines the inspecteur or ontvanger as the official charged with applying the Act and designated as such by regulation of "Onze Minister van Financi\u00ebn". The next definition closes the circle: "douaneautoriteiten, bevoegde autoriteiten of douane of douanediensten: de inspecteur of ontvanger". The customs authorities the Union instrument addresses are, in Dutch law, designated officials under the Minister of Finance \u2014 a third minister, after Defence and the minister responsible for asylum and migration.',
          claim: 'fact',
          sources: ['nl-douanewet-1-2-1-3', 'eu-ucc-952-2013-consolidated'],
        },
        {
          kind: 'paragraph',
          text: 'The two instruments also draw the same territorial line from opposite directions. Article 1:2 of the Algemene douanewet applies the Act "op het grondgebied van Nederland met inbegrip van zijn luchtruim, zijn maritieme binnenwateren en territoriale zee", and article 1:3 defines "Nederland" as "het in Europa gelegen deel van het Koninkrijk" \u2014 the part of the Kingdom situated in Europe \u2014 while "Rijk" means the Netherlands together with the BES islands. Article 4 of the Union Customs Code enumerates the customs territory and reaches the same boundary from the Union side, listing "the territory of the Kingdom of the Netherlands in Europe". A Kingdom with Caribbean parts and a customs territory that stops at Europe are made to agree by both texts saying so.',
          claim: 'fact',
          sources: ['nl-douanewet-1-2-1-3', 'eu-ucc-952-2013-consolidated'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title:
            'Two Union regimes, two different maps \u2014 and a list that has not caught up',
          text: 'Schengen governs checks on PERSONS and the customs union governs GOODS, and the two are not the same territory or the same set of participants. Article 4 of the Union Customs Code enumerates the customs territory Member State by Member State, some entries carrying express exclusions \u2014 the Faroe Islands and Greenland from Denmark, Heligoland and B\u00fcsingen from Germany, Ceuta and Melilla from Spain, Livigno from Italy, the French overseas countries and territories from France. Other entries are bounded rather than excepted, and the Netherlands is one of them: the list includes the territory of the Kingdom "in Europe" without describing the rest of the Kingdom as an exclusion. THE CONSOLIDATED LIST ALSO STILL ENUMERATES the United Kingdom, the Channel Islands and the Isle of Man, which is a property of a consolidation that states of itself that it has no legal effect. A reader who takes this list for the current map of either regime will be wrong in more than one way.',
        },
        {
          kind: 'paragraph',
          text: 'Who may stay is a fourth question, and the Aliens Act separates it from border control by giving it a different and wider list of officials. Article 47(1) charges supervision of compliance with the statutory rules on aliens to police officials, to officials of the Marechaussee, and to officials designated by the Minister \u2014 where article 46 named the Marechaussee, one located police unit, a grenslogies director and designated police officials. The crossing points themselves are designated by "Onze Minister van Asiel en Migratie" under article 4(1)(f) of the Police Act. The Immigratie- en Naturalisatiedienst, the body a reader might expect to find here, is not named anywhere in the Aliens Act, and nothing about it is asserted on this page.',
          claim: 'fact',
          sources: ['nl-vreemdelingenwet-2000-46-47', 'nl-politiewet-2012-3-4'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A fifth way to divide a border',
          text: 'All five systems described here are set side by side in [who guards the border](/comparisons/who-guards-the-border). [Canada](/countries/canada/border-and-customs) divides by organisation \u2014 one agency at the ports of entry, the federal police between them. The [United States](/countries/united-states/border-and-customs) draws that same line inside one agency and splits the immigration function across three. [Australia](/countries/australia/border-and-customs) puts one force inside a department holding customs, migration and maritime powers together, and keeps biosecurity out entirely. [Germany](/countries/germany/border-and-customs) divides by statutory task, the same tasks exercised by two federal administrations at once. The Netherlands divides by MINISTRY and by PLACE: the border task sits with a military body under Defence, customs with designated officials under Finance, the crossing points with the minister responsible for asylum and migration \u2014 and one named seaport is lifted out of the scheme entirely and given to the civil police. It is also the first of the five whose own statute declares its officials to be the Union instrument\u2019s border guards rather than merely citing that instrument.',
        },
      ],
      uncertainty: [
        'The maritime arrangement for the European Netherlands was NOT established. Nothing read allocates coastguard or maritime enforcement functions, and no body is named here as holding them. The customs Act\u2019s territorial reach to the territorial sea is a statement about where that Act applies, not about who patrols.',
        'Sanitary and phytosanitary control at the Dutch border was not researched. No body is named as holding it and nothing here should be read as saying none does.',
        'The territory between crossing points was not researched. Dutch law divides these functions by task \u2014 border control under article 46, supervision of aliens under article 47 \u2014 rather than by drawing a line between ports and the ground between them, and no such line is drawn here.',
        'The powers themselves were not researched. These pages establish which body holds which task, not what an official may do, and nothing here should be read as describing a power.',
        'Why the port of Rotterdam is charged to the regional police unit rather than to the Marechaussee, when that arrangement began, and how the two bodies relate there were not researched.',
        'The grenslogies regime is not described. Its director appears in the article 46 list and that is the whole of what is established about it.',
        'The Immigratie- en Naturalisatiedienst is not described. It is not named in the Aliens Act, and its functions were not researched from any other source.',
        'Asylum procedure is not described anywhere on this page, and neither is detention, refusal at the border in any individual case, or any visa requirement.',
        'Which states apply the Schengen acquis, and the precise differences between the Schengen area and the Union customs territory, were not established. Both maps are named as different; neither is drawn here.',
        'The Union texts relied on for current wording are the consolidated versions, which state of themselves that they are "meant purely as a documentation tool" with "no legal effect". The Official Journal texts are cited alongside them for that reason.',
      ],
    },
    {
      moduleId: 'police-recruitment',
      title: 'Police recruitment in the Netherlands',
      summary:
        'Entry is admission to a police education programme rather than application to a job, and the choice of programme — including one leading directly into investigation — is made at the point of entry.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-06',
      reviewedOn: '2026-09-06',
      factsVerifiedOn: '2026-09-06',
      temporalScope: 'current',
      sources: [
        'nl-politie-toelatingseisen',
        'nl-politie-opleidingsoverzicht',
        'nl-politieacademie-basisopleidingen',
      ],
      relatedGuides: [
        'who-recruits-police-officers',
        'citizenship-nationality-and-residency-in-police-recruitment',
        'rank-role-and-specialisation',
        'what-a-police-academy-is',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page covers, and when it was checked',
          text: 'This describes entry to the Dutch national police through the politieopleiding. It does not cover the Koninklijke Marechaussee or any other Dutch body with law-enforcement functions. Verified against official sources on 6 September 2026; the current position is the one published by the Nationale Politie and the Politieacademie.',
        },
        {
          kind: 'paragraph',
          text: 'The Dutch route inverts the shape most systems use. Rather than applying for a post and being trained afterwards, a candidate is admitted to a named education programme, and the programme determines the kind of police work the person is being prepared for.',
          claim: 'analysis',
        },
        {
          kind: 'paragraph',
          text: '[Norway](/countries/norway/police-recruitment) inverts the shape the same way and arrives somewhere else: a candidate there applies through the national coordinated admissions service used for higher education generally and competes on a points score, so the police route sits inside the ordinary university system rather than beside it.',
        },
        {
          kind: 'paragraph',
          text: 'Six entry programmes are published: the politieopleiding at mbo 4-niveau lasting two years, and four three-year hbo bachelors — bachelor Politiekunde Politieagent, bachelor Politiekunde Wijkagent, bachelor Rechercheur and bachelor Politieleider.',
          claim: 'fact',
          sources: ['nl-politie-opleidingsoverzicht'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Investigation and community policing are entry routes here',
          text: 'bachelor Rechercheur prepares an investigator and bachelor Wijkagent a community officer, and both are entered at the start rather than reached after years in uniform. That is why "how do I become a detective" has a different answer in the Netherlands than in systems where investigation follows service — see rank, role and specialisation.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Nationality',
              description:
                'Dutch nationality is required at the start of the selection procedure, and the official wording allows for it being held alongside another: "je de Nederlandse nationaliteit moet hebben. Dit mag ook je tweede nationaliteit zijn." This is a genuine nationality requirement, unlike systems that ask only for a right to work.',
            },
            {
              term: 'Age',
              description:
                'A minimum age of 18 at the start of a police programme. No maximum was stated by the source consulted, and none is inferred here.',
            },
            {
              term: 'Prior education',
              description:
                'A vmbo-tl/gl, mbo-3 or mbo-4 diploma, or a transfer certificate to 4 havo/vwo. A candidate without one of those may instead sit a toelatingstoets — so the qualification is a route in, not the only route in.',
            },
            {
              term: 'Language',
              description:
                'Dutch at level B1 or above, in both written and spoken form. The level is specified rather than left to judgement.',
            },
            {
              term: 'Driving licence',
              description:
                'A category B licence for a manual car, required within nine months after the training starts rather than before applying.',
            },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Admission also considers mental and physical fitness, medical requirements, integrity and reliability, and neutrality. The official material lists these as areas of assessment; it is not reproduced here as criteria, and no standard is stated.',
          claim: 'fact',
          sources: ['nl-politie-toelatingseisen'],
        },
        {
          kind: 'paragraph',
          text: 'Teaching is split between the Politieacademie and the region where the student is posted: the two-year mbo-4 route is taught at a Politieacademie location with practical lessons in the region of posting.',
          claim: 'fact',
          sources: ['nl-politieacademie-basisopleidingen'],
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page will not tell you',
          text: 'It does not describe how the selection procedure is scored, what the medical or psychological assessment examines, or how to prepare for any stage. It cannot tell any individual whether they are eligible.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Where the current requirements live',
          text: 'The Nationale Politie publishes the admission requirements and the programme overview, and the Politieacademie publishes the programmes themselves. This platform is not affiliated with either and does not accept applications.',
        },
      ],
      uncertainty: [
        'Which prior qualification is required for each individual bachelor route was NOT RESEARCHED; the requirements read here are the general ones for the politieopleiding.',
        'Selection stages, their order and their content were NOT RESEARCHED beyond the areas of assessment the official page names.',
        'Whether any maximum age applies was NOT ESTABLISHED. The absence of a stated maximum is not evidence that none exists.',
        'Entry to the Koninklijke Marechaussee and to civilian police roles was NOT RESEARCHED.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of the Netherlands',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'The development of Dutch justice institutions — the Napoleonic codification, the 1926 Code of Criminal Procedure now being replaced, and the 2013 creation of the single national police — cannot be written responsibly from general knowledge and requires scholarly and archival sources not consulted here.',
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for the Netherlands',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established in this pilot — the Police Act 2012 and the 2013 national-police merger, and the planned 2029 Code of Criminal Procedure — are a start, but a responsible timeline needs primary sources for each milestone, which were not assembled here.',
    },
  ],
};
