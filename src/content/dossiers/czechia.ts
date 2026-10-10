import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Czechia dossier — a unitary civil-law republic whose prosecution sits inside the Ministry of
 * Justice (Batch B).
 *
 * Research date: facts checked against primary and intergovernmental sources on 2026-07-26 (the
 * Constitutional Court's official English text of the Constitution; the EU e-Justice portal; the
 * prosecution, prison-service, police, ombudsman and GIBS official sites; and the European
 * Commission's Rule of Law report), and independently re-verified in an adversarial pass.
 *
 * The model result: Czechia is unitary — all four justice functions are national, no region record.
 * Its distinctive features are a tri-apex court structure (Supreme Court + a separate Supreme
 * Administrative Court + a separate Constitutional Court), a prosecution that is "a component of the
 * executive power … part of the Ministry of Justice" (recently reformed, by an enacted 2024 law, to
 * insulate the Prosecutor General), and the absence of any national judicial council.
 *
 * Translation note: the Constitutional Court's official English text renders "státní zastupitelství"
 * as "State Attorney's Office" (Art. 80); the service itself brands in English as the "Public
 * Prosecutor's Office", headed by the "Prosecutor General's Office" (Nejvyšší státní zastupitelství).
 * Both denote the same institution; this dossier uses "Public Prosecutor's Office" and notes the
 * constitutional rendering.
 */
const CZ_PRISON_DENSITY: RestrictedClaim = {
  id: 'cz-prison-density-2024',
  category: 'detention-capacity',
  statement:
    'On 31 January 2024, Czech prisons held 19,569 people including those on remand, against a total capacity of 20,301 places — a prison density of 96.4 inmates per 100 places.',
  claimType: 'fact',
  sources: ['coe-space-i-2024'],
  sourceScope:
    'Council of Europe Annual Penal Statistics SPACE I 2024, Table 3 (total inmates including pre-trial detainees) and Table 16 (total capacity and prison density), reference date 31 January 2024.',
  jurisdiction: 'CZ',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2024-01-31',
  limitation:
    'A national aggregate for a single, nationally administered prison system (the Prison Service of the Czech Republic), at one reference date. A density of 96.4 means the system as a whole held slightly fewer people than its stated capacity on that day; it does not establish the position of any individual prison, nor the position on any other date. SPACE I warns that comparisons of such levels between countries "are always problematic", so this figure supports no comparison with any other country page. It is a single-day snapshot, not an average over the year.',
};

export const CZECHIA: CountryDossier = {
  countryCode: 'CZ',
  slug: 'czechia',
  name: 'Czechia',
  officialName: 'the Czech Republic',
  independentBodyNoun: 'a Czech government body',
  summary:
    'Czechia is a unitary, civil-law republic under its 1993 Constitution, with all justice functions national. It has three apex courts — a Supreme Court, a separate Supreme Administrative Court, and a separate Constitutional Court — a public prosecution service that is part of the Ministry of Justice, and no national judicial council.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-10-10',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['cz'],
  sources: ['cz-constitution', 'cz-ejustice'],
  uncertainty: [
    "The exact Criminal Procedure Code provision under which the prosecutor supervises the legality of pre-trial proceedings was not fetched from primary statutory text; the prosecutor's direction of the pre-trial phase rests here on the Constitution (Art. 80) and the prosecution service's own account.",
    "The Prison Service Act (No. 555/1992) is named from the institution's own reference and was not separately fetched. Of the Police Act (No. 273/2008), only §§ 1 and 4–6 were read, in the official Collection of Laws, for the forensic and border pages; elsewhere it is named from the institutions' own references.",
    'Institutional history has not been researched and is not described. The forensic page describes the national police institute and the statute on autopsies; the other specialised police forensic workplaces were not researched. The border page describes each body from its statute; whether internal-border protection is in force on any day was not established.',
  ],
  blocks: [
    {
      kind: 'paragraph',
      text: 'Czechia is a unitary parliamentary republic with a civil-law tradition, governed by the Constitution of the Czech Republic (constitutional Act No. 1/1993), in force since 1 January 1993, together with the Charter of Fundamental Rights and Freedoms. Judicial power is exercised "in the name of the Republic by independent courts" (Article 81), and only a court may decide on guilt and punishment (Article 90).',
      claim: 'fact',
      sources: ['cz-constitution'],
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title: 'A prosecution inside the justice ministry',
      text: 'The most distinctive feature of the Czech system is where its prosecution sits. The Public Prosecutor\'s Office is not an independent branch: on its own account it "is conceived as a component of the executive power … part of the Ministry of Justice". That places Czechia at the executive-attached end of the spectrum — further even than Austria, whose prosecution is a separate service answering to the Minister. A 2024 reform, described on the prosecution page, has since added protections for the Prosecutor General\'s tenure.',
    },
    {
      kind: 'paragraph',
      text: 'The system runs through national institutions. A single national police force under the Ministry of the Interior investigates, supervised by the public prosecution. Three apex courts sit at the top: the Supreme Court, a separate Supreme Administrative Court, and a separate Constitutional Court. The prisons are run by a national Prison Service under the Ministry of Justice. And oversight runs through the Ombudsman and an independent inspectorate of the security forces.',
      claim: 'fact',
      sources: ['cz-ejustice', 'cz-police', 'cz-vezenska-sluzba'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Czechia',
      summary:
        'A unitary republic under the 1993 Constitution, with independent courts, a tri-apex structure, and a separate Constitutional Court to protect constitutionality.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-constitution', 'cz-ejustice'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Czechia became an independent state on 1 January 1993, and its Constitution took effect the same day. It is a unitary state: it has self-governing regions (kraje) and municipalities, but all four justice functions are national. The central administrative authority for the courts is the Ministry of Justice (Article 91 organises the courts; the e-Justice portal confirms the ministerial administration).',
          claim: 'fact',
          sources: ['cz-constitution', 'cz-ejustice'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'The Constitutional Court protects constitutionality',
          text: 'The Constitution establishes a separate Constitutional Court (Ústavní soud, in Brno) as "the judicial body responsible for the protection of constitutionality" (Article 83). It has fifteen Justices appointed for ten-year terms by the President with the Senate\'s consent (Article 84), and its jurisdiction (Article 87) includes annulling statutes that conflict with the constitutional order and deciding individual constitutional complaints. It sits outside the ordinary court hierarchy — the e-Justice portal notes that "the special court system consists only of the Constitutional Court".',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'No national judicial council',
          text: 'Unlike many European states, Czechia has no national self-governing council of the judiciary. Court administration is exercised by the Ministry of Justice (directly and through court presidents); the only judicial councils are advisory bodies established within individual courts. Creating a national judicial council has been a recurring reform debate but is not enacted, and this dossier does not imply one exists.',
        },
      ],
      uncertainty: [
        "Constitutional articles are cited from the Constitutional Court's official English translation; the authoritative text is Czech.",
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Czechia',
      summary:
        'A single national police force under the Ministry of the Interior, organised into a Presidium, central units and fourteen regional directorates that are units of the national force.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-police'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Policing in Czechia is national. The Police of the Czech Republic (Policie České republiky) is a single national force under the Ministry of the Interior, governed by Act No. 273/2008. It is organised as the Police Presidium (Policejní prezidium), nationwide central units (celostátní útvary), and fourteen Regional Police Directorates (Krajská ředitelství policie).',
          claim: 'fact',
          sources: ['cz-police'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Regional in name, national in fact',
          text: 'The fourteen regional directorates share their boundaries with the self-governing regions, but they are internal territorial units of the national police force — not police services run by the regions. Czechia has one police corps, not a set of regional or federal forces.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: "This page describes the force's national structure and statutory basis. It does not describe deployment, tactics, surveillance or operational procedure, and it will not.",
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Policie České republiky](/police-organisations/policie-ceske-republiky). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The Police Act (No. 273/2008) is named from the force's own references; the primary statute was not separately fetched.",
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Czechia',
      summary:
        'District, regional and high courts under the Supreme Court, a separate Supreme Administrative Court, and a separate Constitutional Court — three apex bodies.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-constitution', 'cz-ejustice'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Constitution sets the court system: "The court system comprises the Supreme Court, the Supreme Administrative Court, superior, regional, and district courts" (Article 91(1)). The ordinary hierarchy runs from district courts (okresní soudy) through regional courts (krajské soudy) and two high courts (vrchní soudy, in Prague and Olomouc) up to the Supreme Court (Nejvyšší soud, in Brno), the highest court save for matters reserved to the Constitutional or Supreme Administrative Court (Article 92).',
          claim: 'fact',
          sources: ['cz-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Three apex courts',
          text: 'Czechia has three courts of last resort in their own domains: the Supreme Court for ordinary civil and criminal matters, a separate Supreme Administrative Court (Nejvyšší správní soud, in Brno) as the administrative court of last instance, and a separate Constitutional Court for constitutional matters. This tri-apex shape — two apex ordinary courts plus a constitutional court — is the same structural family as Austria, and the dossier records it as a fact rather than assuming a single supreme court.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction of each court and the specialised competences of the high and regional courts have not been set out from the procedural statutes beyond the constitutional articles cited and the e-Justice overview.',
        },
      ],
      uncertainty: [
        'The court hierarchy is cited from the Constitution and the e-Justice portal; the courts-organisation statute (Act No. 6/2002) was not read in full.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Czechia',
      summary:
        'The Public Prosecutor\'s Office — "a component of the executive power … part of the Ministry of Justice" — headed by the Prosecutor General\'s Office, with an enacted 2024 reform insulating the Prosecutor General.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-constitution', 'cz-verejnazaloba', 'cz-ec-rol-2024'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution is conducted by the Public Prosecutor\'s Office (státní zastupitelství — rendered "State Attorney\'s Office" in the constitutional English text). The Constitution places it in executive power: it "shall issue and argue public indictments in criminal proceedings" and performs other statutory functions (Article 80), with its status set by Act No. 283/1993 (effective 1 January 1994). The system is hierarchical, headed by the Prosecutor General\'s Office (Nejvyšší státní zastupitelství, in Brno) above high, regional and district offices.',
          claim: 'fact',
          sources: ['cz-constitution', 'cz-verejnazaloba'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Part of the ministry, not merely under it',
          text: "Czechia's prosecution is at the executive-attached end of the range on this site. On the service's own account it \"is conceived as a component of the executive power. It is part of the Ministry of Justice, and it has no independent relations with constitutional authorities such as the Parliament and the President.\" Where Austria's prosecution is a separate service answering to the Minister, and Portugal's is constitutionally autonomous, Czechia's is embedded within the justice ministry.",
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A 2024 reform, recorded with its dates',
          text: "The European Commission's 2024 Rule of Law Report records that an amendment to Act No. 283/1993 was adopted by Parliament on 7 March 2024 and entered into force on 1 July 2024, introducing a seven-year, non-renewable term for the Prosecutor General and providing that chief prosecutors may be dismissed only through disciplinary proceedings. This is stated as enacted law, with its dates, attributed to the Commission — not characterised beyond what that source records.",
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The prosecution's day-to-day supervision of pre-trial proceedings rests on the Constitution and the service's own account; the exact Criminal Procedure Code section was not fetched from primary text.",
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Czechia',
      summary:
        'The police conduct investigations, but the pre-trial phase is supervised and directed by the public prosecution.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-constitution', 'cz-verejnazaloba'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: "Criminal investigation in Czechia follows the civil-law pattern: the police carry out the investigative work, but the pre-trial phase is supervised and directed by the public prosecution. The Constitution makes the prosecution responsible for issuing and arguing public indictments (Article 80), and the criminal-police service investigates under the prosecutor's supervision of the legality of the preparatory proceedings.",
          claim: 'fact',
          sources: ['cz-constitution', 'cz-verejnazaloba'],
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page states who investigates and who supervises. It does not describe investigative techniques, surveillance, forensic methods or evidential thresholds at an operational level, and nothing here would help a person anticipate or evade an investigation.',
        },
      ],
      uncertainty: [
        "The exact statutory provision governing prosecutorial supervision of pre-trial proceedings was not fetched from the primary Criminal Procedure Code text; the role is established from the Constitution and the prosecution's own account.",
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Czechia',
      summary:
        'The Prison Service of the Czech Republic under the Ministry of Justice — and a properly scoped Council of Europe figure showing the system just under capacity at the start of 2024.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-vezenska-sluzba', 'coe-space-i-2024'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [CZ_PRISON_DENSITY],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prisons in Czechia are run by a single national service, the Prison Service of the Czech Republic (Vězeňská služba České republiky), under the Ministry of Justice and governed by Act No. 555/1992. It manages the remand prisons, prisons and forensic-detention facilities through a Directorate General, and also operates the Judicial Guard (justiční stráž) that secures courts and prosecution premises. Because the system is national, a figure for the whole system describes the whole system.',
          claim: 'fact',
          sources: ['cz-vezenska-sluzba'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Prison numbers, stated with their limits',
          text: "The Council of Europe's Annual Penal Statistics (SPACE I 2024) record that on 31 January 2024 Czech prisons held 19,569 people, including those on remand, against a total capacity of 20,301 places — a prison density of 96.4 inmates per 100 places. That density below 100 means the system as a whole held slightly fewer people than its stated capacity on that day. Three qualifications travel with the figure: it is a single-day snapshot, not an annual average; a national density does not establish the position of any individual prison; and SPACE I warns that its levels are not to be compared between countries, so this supports no comparison with the other country pages.",
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The individual prisons and their regimes, forensic detention, and the inspection of prison conditions have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        "The Prison Service Act (No. 555/1992) is named from the service's own account; the primary statute was not separately fetched.",
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Czechia',
      summary:
        'The Ombudsman, an independent inspectorate that investigates crimes by security-force officers, and ministerial court administration in the absence of a judicial council.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['cz-ochrance', 'cz-gibs', 'cz-ejustice'],
      relatedGuides: ['why-justice-systems-need-oversight', 'what-is-justice'],
      blocks: [
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Public Defender of Rights (Veřejný ochránce práv)',
              description:
                'The Ombudsman, based in Brno, handles complaints against the conduct or inaction of public authorities, conducts inspections of places where persons are deprived of liberty (prisons, detention, psychiatric hospitals and social-care homes), and acts as the national equality and anti-discrimination body.',
            },
            {
              term: 'General Inspection of Security Forces (GIBS)',
              description:
                'An independent body (governed by Act No. 341/2011) that searches for, detects and investigates suspected crimes by officers of the Police of the Czech Republic, the Prison Service and the Customs Administration, and opens their criminal prosecutions.',
            },
            {
              term: 'Court administration (no national judicial council)',
              description:
                'Czechia has no national self-governing judicial council. The administration of the courts is exercised by the Ministry of Justice, directly and through court presidents; only advisory councils exist within individual courts.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not do',
          text: 'It names the bodies that oversee the courts, the prosecution and the security forces, and their basis. It does not assess how effective any of them is.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The detailed powers and findings of these bodies were not researched beyond their remits.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Czechia',
      summary:
        'Every source used for the Czechia pages, what each supports, how it was accessed, and where its scope ends.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'cz-constitution',
        'cz-ejustice',
        'cz-verejnazaloba',
        'cz-police',
        'cz-vezenska-sluzba',
        'cz-ochrance',
        'cz-gibs',
        'cz-ec-rol-2024',
        'coe-space-i-2024',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Czechia pages rest on the Constitution (the Constitutional Court's official English text), the EU e-Justice portal, the official sites of the Public Prosecutor's Office, the Police, the Prison Service, the Ombudsman and the General Inspection of Security Forces, the European Commission's 2024 Rule of Law Report for the prosecution reform, and the Council of Europe's prison statistics. Each was read or retrieved and confirmed on 26 July 2026 and independently re-checked.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'How these sources were accessed, and one flagged limit',
          text: 'The Constitution and the Commission report were read from their official published texts; the institutional pages were read directly. Institution names carry a Czech/English rendering caveat (the constitutional "State Attorney\'s Office" versus the service\'s own "Public Prosecutor\'s Office"). One deliberate limit: the exact Criminal Procedure Code section for prosecutorial supervision of pre-trial proceedings was not fetched from primary text, so the investigations page anchors that role to the Constitution and the prosecution\'s own account rather than to a section number.',
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/czechia-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Czechia',
      summary:
        'The Institute of Criminalistics is a national unit of the Police of the Czech Republic, which answers to the Ministry of the Interior. It prepares expert opinions chiefly for the authorities in criminal proceedings and coordinates other specialised police workplaces. Judicial autopsies are performed by health-care providers in forensic medicine, not by the police.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'cz-policie-273-2008',
        'cz-kriminalisticky-ustav-o-nas',
        'cz-kriminalisticky-ustav-akreditace',
        'cz-cai-1494',
        'cz-zdravotni-sluzby-372-2011',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies perform forensic examination and forensic medicine in Czechia, and where they sit. Nothing here describes a technique, says what any examination can or cannot show, or bears on whether a court may use a result. Those are claims about evidence in criminal cases, they need a different kind of source, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Czechia places its national forensic institute inside the police. The Police Act makes the police subordinate to the Ministry of the Interior — "Policie je podřízena ministerstvu" — and among the units that compose them lists "útvary policie s celostátní působností" — units with national competence — which the Minister of the Interior establishes on the Police President’s proposal. The Kriminalistický ústav, the Institute of Criminalistics, describes itself as one of those units: "jedním z nejstarších útvarů Policie České republiky s celostátní působností".',
          claim: 'fact',
          sources: ['cz-policie-273-2008', 'cz-kriminalisticky-ustav-o-nas'],
        },
        {
          kind: 'paragraph',
          text: 'Its own page gives it forensic-technical and expert work in two fields: handwriting expertise, and criminalistics, whose branches run from dactyloscopy and ballistics to genetics, chemistry and cybernetics. It "zpracovává znalecké posudky a odborná vyjádření zejména pro orgány činné v trestním řízení" — prepares expert opinions and professional statements chiefly for the authorities in criminal proceedings. It performs that expert work under Act No. 254/2019 Sb. on experts, and is entered in the list of expert institutes kept by the Ministry of Justice.',
          claim: 'fact',
          sources: ['cz-kriminalisticky-ustav-o-nas'],
        },
        {
          kind: 'paragraph',
          text: 'The Institute is not the whole of the police’s forensic work, and its own page says so. It "plní metodickou a koordinační úlohu vůči specializovaným policejním pracovištím na území České republiky" — it has a methodological and coordinating role towards specialised police workplaces across the country. Those workplaces are not the Institute, and this page does not describe them.',
          claim: 'fact',
          sources: ['cz-kriminalisticky-ustav-o-nas'],
        },
        {
          kind: 'paragraph',
          text: 'The Institute states that on 18 July 2025 it was accredited again as testing laboratory No. 1494 under ČSN EN ISO/IEC 17025:2018, with certificate 370/2025 issued by the Czech accreditation institute. That institute’s register records the entry under the Ministry of the Interior, with the site named "Kriminalistický ústav Policie České republiky", the certificate "valid until 18. 7. 2030", and the field "Forenzní zkoušení" — forensic testing. Which examinations the accreditation covers is set out in the certificate’s scope, which was not read. An accreditation covers the activities its scope lists and nothing beyond them.',
          claim: 'fact',
          sources: ['cz-kriminalisticky-ustav-akreditace', 'cz-cai-1494'],
        },
        {
          kind: 'paragraph',
          text: 'Forensic medicine sits outside the police. The Health Services Act names judicial autopsies — "soudní, které se provádějí při podezření, že úmrtí bylo způsobeno trestným činem", carried out where a death is suspected to have been caused by a crime — and provides that "Soudní pitvy provádí poskytovatelé v oboru soudní lékařství": they are performed by health-care providers in forensic medicine. The criminal-proceedings authority that ordered the autopsy arranges the body’s transport and pays for it and for every other cost of the autopsy. If a crime is suspected during an autopsy of another kind, that autopsy is interrupted and the police are told.',
          claim: 'fact',
          sources: ['cz-zdravotni-sluzby-372-2011'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A police institute that coordinates others',
          text: 'Czechia is a police-laboratory system, like [Finland](/countries/finland/forensics) and [Norway](/countries/norway/forensics), and unlike [Belgium](/countries/belgium/forensics), where a scientific institute under the justice ministry holds the function instead. Its national institute is a unit of the police itself. Its own page also describes a coordinating role towards other specialised police workplaces, so the institute is one part of the police’s forensic capacity rather than all of it.',
        },
      ],
      uncertainty: [
        'The specialised police workplaces the Institute coordinates were NOT RESEARCHED: where they sit, what they examine, and how work is divided between them and the Institute.',
        'The Ministry of Justice’s list of expert institutes was not read: its public site is assembled in the browser and served no list to an automated request on 2026-10-10. Whether other expert institutes perform forensic examinations, and which, is not described.',
        'The act establishing the Kriminalistický ústav was not read. Its place as a national police unit rests on its own page and on the category of unit the Police Act creates.',
        'Accreditation is described only as the Institute and the accreditation register state it. The certificate’s scope was not read, so nothing here says which examinations are accredited, and the validity date is the one the register showed on 2026-10-10.',
        'Both statutes were read in the official Collection of Laws, through the document service its own pages load, in the versions in force on 2026-10-10. The provisions relied on read identically in the next versions that service lists.',
        'How a defendant obtains an independent expert opinion in Czechia was not researched.',
        'Nothing on this page says anything about what a forensic technique can establish, how well it works, or whether a court may use a result.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in Czechia',
      summary:
        'Czechia has no border body and no external land border: its external-border crossing points are its international airports, and the law gives external-border protection to the police, within which the alien police service carries out border checks. Customs belong to a separate armed customs administration under the finance ministry; residence and international protection to the interior ministry; animal and plant health to agriculture bodies.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'cz-ochrana-hranic-191-2016',
        'cz-policie-273-2008',
        'cz-pobyt-cizincu-326-1999',
        'cz-rscp-o-nas',
        'cz-celni-sprava-17-2012',
        'cz-celnisprava-o-nas',
        'cz-azyl-325-1999',
        'cz-veterinarni-166-1999',
        'cz-rostlinolekarska-326-2004',
        'eu-sbc-2016-399-consolidated',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies exist at the Czech border, which statute constitutes each, and which function that statute gives it. Every statute here was read in the official Collection of Laws, and every body’s own page cited is a current page. Nothing below describes enforcement practice, detention, asylum procedure, any visa requirement or how a power is exercised against a person.',
        },
        {
          kind: 'paragraph',
          text: 'Czechia guards its border with its police. The State Border Protection Act provides that "Ochranu vnějších hranic zajišťuje policie" — the police protect the external borders — and the Police Act makes the police a "jednotný ozbrojený bezpečnostní sbor", a single armed security corps under the Ministry of the Interior. Within the police, the Aliens Act gives border checks to the Directorate of the Alien Police Service, which "provádí hraniční kontrolu" and decides refusals of entry. The directorate’s own page calls the alien police service a "specializovanou složkou Policie České republiky" and places the directorate directly under the Police Presidium.',
          claim: 'fact',
          sources: [
            'cz-ochrana-hranic-191-2016',
            'cz-policie-273-2008',
            'cz-pobyt-cizincu-326-1999',
            'cz-rscp-o-nas',
          ],
        },
        {
          kind: 'paragraph',
          text: 'The external border is crossed only at airports. The same Act defines a border crossing point as a "prostor na mezinárodním letišti" designated for crossing the external borders, and the customs administration says that in customs terms Czechia has, "s výjimkou mezinárodních letišť pouze vnitřní hranice (sousedí pouze se státy EU)" — only internal borders apart from its international airports. At an international airport, the Aliens Act gives the border tasks to an alien-police inspectorate there.',
          claim: 'fact',
          sources: [
            'cz-ochrana-hranic-191-2016',
            'cz-celnisprava-o-nas',
            'cz-pobyt-cizincu-326-1999',
          ],
        },
        {
          kind: 'paragraph',
          text: 'The internal borders are open, and the Act provides for closing them only for a time: the government may by a measure of general nature "dočasně znovu zavést ochranu vnitřních hranic", and then "Ochranu vnitřních hranic zajišťuje policie". Whether such protection is in force on any given day was not established here.',
          claim: 'fact',
          sources: ['cz-ochrana-hranic-191-2016'],
        },
        {
          kind: 'paragraph',
          text: 'Customs belong to a separate body under a different ministry. The Customs Administration "je soustavou správních orgánů a ozbrojeným bezpečnostním sborem" — a system of administrative bodies and an armed security corps — and its General Directorate is subordinate to the Ministry of Finance. Its own page adds that it "zajišťuje některé bezpečnostní úkoly"; which ones was not researched.',
          claim: 'fact',
          sources: ['cz-celni-sprava-17-2012', 'cz-celnisprava-o-nas'],
        },
        {
          kind: 'paragraph',
          text: 'Who may stay is decided by the Ministry of the Interior, and who is expelled by the police. Under the Aliens Act the ministry decides long-term, temporary and permanent residence permits and "vykonává dozor nad policií při výkonu státní správy" — supervises the police in this field — while the Directorate of the Alien Police Service "rozhoduje o správním vyhoštění cizinců". Under the Asylum Act the ministry decides international protection, including in the procedure at the border.',
          claim: 'fact',
          sources: ['cz-pobyt-cizincu-326-1999', 'cz-azyl-325-1999'],
        },
        {
          kind: 'paragraph',
          text: 'Animal and plant health at the border belong to agriculture bodies. Animals and animal products from outside the Union may enter only through a border veterinary station, a "pohraniční veterinární stanice". The State Veterinary Administration, subordinate to the Ministry of Agriculture, designates the stations, and the regional veterinary administration that includes one carries out the check. Plant-health checks on goods entering the Union are carried out by the Central Institute for Supervising and Testing in Agriculture, which designates the border control posts where they take place.',
          claim: 'fact',
          sources: ['cz-veterinarni-166-1999', 'cz-rostlinolekarska-326-2004'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A police border at the airports',
          text: 'Every system described here is set side by side in [who guards the border](/comparisons/who-guards-the-border). Czechia, like [Austria](/countries/austria/border-and-customs), gives the border to the police rather than to a border body. Like [Sweden](/countries/sweden/border-and-customs) it has no external land border to hold, but where Sweden’s external border is air and sea, Czechia’s is its international airports alone.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'What is not established here',
          text: 'Whether internal-border protection is in force on any day was not established. Which security tasks the customs administration performs, the ministry the plant-health institute answers to, and Frontex were not researched.',
        },
      ],
      uncertainty: [
        'All six statutes were read in the official Collection of Laws, through the document service its own pages load, in the versions in force on 2026-10-10. Where a later version is listed — for the Customs Administration Act and the Police Act — the provisions relied on read identically in it.',
        'Whether the government has temporarily reintroduced internal-border protection, at any border or on any day, was NOT ESTABLISHED.',
        'Which security tasks the customs administration performs, and any customs role at the airports, were not researched.',
        'To which ministry the plant-health institute answers was not read and is not described.',
        'Frontex and the European Border and Coast Guard were not researched.',
        'Police and Interior Ministry pages found in an earlier attempt were archive copies labelled as possibly out of date. None is cited; the alien police are described from the Aliens Act and from the directorate’s current page.',
        'The powers themselves were not researched. These pages establish which body holds which task, not what an officer may do.',
        'Asylum procedure, detention, visa requirements and the carrying out of an expulsion are not described anywhere on this page.',
      ],
    },
    {
      moduleId: 'police-recruitment',
      title: 'Police recruitment in Czechia',
      summary:
        'Entry is a service relationship governed by statute, and the conditions include two that most systems do not state at all: a bar on political party membership, and defined look-back periods for previous convictions.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-06',
      reviewedOn: '2026-09-06',
      factsVerifiedOn: '2026-09-06',
      temporalScope: 'current',
      sources: ['cz-police-recruitment-requirements'],
      relatedGuides: [
        'who-recruits-police-officers',
        'citizenship-nationality-and-residency-in-police-recruitment',
        'how-police-selection-is-structured',
        'police-entry-requirements-across-systems',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page covers, and when it was checked',
          text: 'This describes entry to the Police of the Czech Republic (Policie České republiky). It does not cover the municipal police (obecní policie), which are separate bodies run by municipalities, nor any other Czech authority. Verified against the official recruitment portal on 6 September 2026; the current position is the one Policie ČR publishes.',
        },
        {
          kind: 'paragraph',
          text: 'Czechia recruits nationally into a statutory service relationship. The governing provision is § 13 odst. 1 zákona č. 361/2003 Sb., o služebním poměru příslušníků bezpečnostních sborů — the Act on the service relationship of members of the security forces — so the conditions of entry are set in legislation rather than in a recruitment policy.',
          claim: 'fact',
          sources: ['cz-police-recruitment-requirements'],
        },
        {
          kind: 'paragraph',
          text: 'That is the opposite pole from the education-admission systems described here. In [Norway](/countries/norway/police-recruitment) a candidate applies to a bachelor programme through the national higher-education admissions service; in Czechia a candidate enters a relationship whose conditions a statute fixes.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Which gives the requirements a different kind of durability',
          text: 'Where entry conditions sit in a statute, they change when the statute changes rather than when a recruitment round opens. That is the opposite end of the range from a competition booklet whose age window expires with its closing date — and it is why this page can state conditions plainly while the Ireland page cannot.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Citizenship and age',
              description:
                'Czech citizenship, and over 18. This is a citizenship requirement in the strict sense — not a nationality category, not a right to work, and not a residency alternative.',
            },
            {
              term: 'Education — for most posts, not all',
              description:
                'The official wording is precise about its own reach: "Pro naprostou většinu policejních míst je vyžadována alespoň maturita" — for the overwhelming majority of police posts, at least the maturita (the secondary school-leaving examination) is required. "Most posts" is not "all posts", and this page does not upgrade it.',
            },
            {
              term: 'Previous convictions, with stated look-back periods',
              description:
                'An applicant must not have been finally convicted of an intentional criminal offence in the last ten years, or of an offence committed by negligence in the last five. Most systems require disclosure without publishing how far back the assessment reaches; here the periods are stated.',
            },
            {
              term: 'No political party membership',
              description:
                'An applicant must not be a member of any political party or political movement. This is a condition about the officer’s civic position rather than their capability, and it is unusual enough among the researched systems to be worth naming.',
            },
            {
              term: 'Assessment',
              description:
                'The process includes psychological assessment, physical testing and a medical examination. What any of them contains is not described here.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page will not tell you',
          text: 'It does not describe what the psychological assessment examines, what the physical testing consists of, or how a previous conviction is assessed in an individual case. Whether any particular history or condition affects an application is a question for Policie ČR, and the look-back periods stated above are conditions of the statute rather than a prediction about anyone.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Where the current requirements live',
          text: 'With Policie ČR, on its official recruitment portal. Much of the older Czech police web now redirects into an archive that warns its content may not be current, so the live portal is the source that matters. This platform is not affiliated with Policie ČR and does not accept applications.',
        },
      ],
      uncertainty: [
        'An earlier attempt to document Czech recruitment was abandoned because every reachable official page redirected into an archive carrying the notice that its content may not be current. This module rests on a current page checked explicitly for that notice.',
        'The stages and order of the přijímací řízení, and the content of any assessment, were NOT RESEARCHED.',
        'Pay and recruitment-bonus figures are published on the portal and are deliberately not reproduced here.',
        'Entry to the municipal police (obecní policie), which are separate bodies under municipal control, was NOT RESEARCHED.',
        'Whether zákon č. 361/2003 Sb. contains further conditions beyond those the portal summarises was NOT ESTABLISHED; the Act itself was not read.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Czechia',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        "Czech institutional history — the 1993 dissolution of Czechoslovakia and the building of the new state's courts and prosecution, and the post-1989 transition — cannot be written responsibly from general knowledge and requires scholarly and archival sources not consulted here.",
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Czechia',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established in this pilot — the 1993 Constitution, Act No. 283/1993 on the prosecution, and the 2024 prosecution reform — are a start, but a responsible timeline needs primary sources for each milestone, which were not assembled here.',
    },
  ],
};
