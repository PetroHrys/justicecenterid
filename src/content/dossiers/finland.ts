import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Finland dossier — a unitary, bilingual, EU republic with an autonomous region (Batch A).
 *
 * Research date: facts checked against sources on 2026-07-26 and independently re-verified (no
 * factual errors found).
 *
 * Finland is the richest pilot in the batch. It is bilingual (Finnish and Swedish, Constitution
 * s. 17); it has two co-equal supreme courts (the Supreme Court and the Supreme Administrative
 * Court, s. 3 / s. 99) and no constitutional court; two constitutional guardians of legality (the
 * Chancellor of Justice, s. 108, and the Parliamentary Ombudsman, s. 109); its police sit under a
 * DIFFERENT ministry (the Interior) from its courts, prosecution and prisons (the Justice
 * ministry); and its autonomous region, Åland, holds legislative competence over policing while
 * courts, prosecution and corrections stay with the State — the batch's one genuine asymmetry,
 * modelled by reusing the `autonomous-community` level the Spain pilot minted (see the fi-aland
 * jurisdiction record and docs/research/finland-model-findings.md).
 *
 * Source access: the Constitution and the Åland Autonomy Act are cited from the Ministry of
 * Justice's official English translations (fetched as PDFs and text-extracted, confirmed by me).
 */
const FI_PRISON_DENSITY: RestrictedClaim = {
  id: 'fi-prison-density-2024',
  category: 'detention-capacity',
  statement:
    'On 31 January 2024, Finnish prisons held 3,041 people including those on remand, against a total capacity of 2,958 places — a prison density of 102.8 inmates per 100 places.',
  claimType: 'fact',
  sources: ['coe-space-i-2024'],
  sourceScope:
    'Council of Europe Annual Penal Statistics SPACE I 2024, Table 3 (total inmates including pre-trial detainees) and Table 16 (total capacity and prison density), reference date 31 January 2024. Data supplied by the national prison administration to the University of Lausanne research team.',
  jurisdiction: 'FI',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2024-01-31',
  limitation:
    'A national aggregate for a single, nationally administered prison and probation system (the Prison and Probation Service of Finland), at one reference date. A density of 102.8 means the system as a whole held more people than its stated capacity on that day — Finland is above capacity at the national level. It does not establish the position of any individual prison, nor the position on any other date. SPACE I warns that comparisons of such levels between countries "are always problematic", so this figure supports no comparison with any other country page. It is a single-day snapshot, not an average over the year.',
};

export const FINLAND: CountryDossier = {
  countryCode: 'FI',
  slug: 'finland',
  name: 'Finland',
  officialName: 'the Republic of Finland',
  independentBodyNoun: 'a Finnish government body',
  summary:
    'Finland is a unitary, bilingual (Finnish and Swedish), civil-law republic and an EU member state. It has two co-equal supreme courts — one for general and one for administrative cases — and no constitutional court, two constitutional guardians of legality, and a police service under a different ministry from its courts and prosecution. Its autonomous region, Åland, runs its own policing while the courts, prosecution and prisons stay with the State.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-10-10',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['fi', 'fi-aland'],
  sources: ['fi-constitution', 'fi-courts'],
  uncertainty: [
    'On Åland, only the competence allocation is modelled (policing is a regional competence; courts, prosecution and corrections are State). The name and administration of a distinct Åland police organisation were not confirmed from a primary source.',
    'A dedicated standalone police-complaints body was not established from the sources; complaints of unlawful police conduct fall to the two guardians of legality, and suspected police offences are prosecutor-led investigations.',
    'Institutional history has not been researched and is not described.',
  ],
  blocks: [
    {
      kind: 'paragraph',
      text: 'Finland is a unitary, parliamentary republic with a civil-law legal tradition, governed by the Constitution of 1999. It is a member state of the European Union (Constitution, Section 1) and has two national languages: Section 17 provides that "the national languages of Finland are Finnish and Swedish", and these pages give institution names in both alongside the English.',
      claim: 'fact',
      sources: ['fi-constitution'],
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title: 'Two supreme courts, two guardians of legality',
      text: 'Two features are worth carrying into the modules. First, Finland has two co-equal supreme courts, not one: the Supreme Court (korkein oikeus) is final in civil, commercial and criminal matters, and the Supreme Administrative Court (korkein hallinto-oikeus) is final in administrative matters (Section 3). There is no constitutional court. Second, Finland has not one but two constitutional guardians of the law — the Chancellor of Justice (Section 108) and the Parliamentary Ombudsman (Section 109) — each overseeing the lawfulness of official action. The courts and oversight modules set these out.',
    },
    {
      kind: 'callout',
      variant: 'note',
      title: 'Police under a different ministry, and an autonomous region',
      text: 'Two structural points distinguish Finland from the other Nordic pilots. The police are guided by the Ministry of the Interior, while the courts, the prosecution and the prisons come under the Ministry of Justice — a split of ministries rather than a single justice department. And Finland has an autonomous region, Åland, which under its Autonomy Act legislates its own policing, while criminal law, the courts, prosecution and the enforcement of sentences remain with the State. The law-enforcement module and the jurisdiction table below record that asymmetry.',
    },
    {
      kind: 'paragraph',
      text: 'On the mainland, four institutions carry the system. The police, under the National Police Board, conduct investigations. The National Prosecution Authority (Syyttäjälaitos) prosecutes. The two branches of courts run up to their respective supreme courts. And the Prison and Probation Service of Finland (Rikosseuraamuslaitos) enforces sentences. All but the police sit under the Ministry of Justice.',
      claim: 'fact',
      sources: ['fi-intermin-police', 'fi-prosecution', 'fi-courts', 'fi-rise'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Finland',
      summary:
        'A bilingual, unitary EU republic under the 1999 Constitution: independent courts in two branches, two guardians of legality, and constitutional review without a constitutional court.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-constitution'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Finland is governed by the Constitution of 1999. Section 3 provides that "the judicial powers are exercised by independent courts of law, with the Supreme Court and the Supreme Administrative Court as the highest instances", establishing both judicial independence and the two-branch, two-apex court structure. Section 1 records that Finland is a member state of the European Union, and Section 17 that its national languages are Finnish and Swedish.',
          claim: 'fact',
          sources: ['fi-constitution'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Constitutional review without a constitutional court',
          text: 'Finland has no constitutional court. Constitutional review works in two ways instead: it is done in advance, mainly by Parliament\'s Constitutional Law Committee when a bill is passed, and in the courts under Section 106, which provides that where the application of an Act would be "in evident conflict with the Constitution, the court of law shall give primacy to the provision in the Constitution". So a court, deciding an ordinary case, may set aside a statute in evident conflict with the Constitution, but there is no dedicated constitutional tribunal.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Two guardians of legality',
          text: 'Distinctively, Finland has two supreme overseers of the lawfulness of public action: the Chancellor of Justice of the Government (Section 108) and the Parliamentary Ombudsman (Section 109). Both ensure that the courts, the authorities and civil servants obey the law, both monitor fundamental and human rights, and both may bring charges — including, in defined circumstances, against a judge. The oversight module explains the division between them.',
        },
      ],
      uncertainty: [
        "The Constitution is cited from the Ministry of Justice's official English translation; the authoritative texts are Finnish and Swedish.",
        'The High Court of Impeachment (Section 101) and the special courts (Insurance, Labour, Market) are noted as existing but not described.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Finland',
      summary:
        'A national police under the Ministry of the Interior — a different ministry from the rest of the justice system — plus the one place where Finland is asymmetric: Åland runs its own policing.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-intermin-police', 'fi-autonomy-act'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'On the Finnish mainland the police are a national service, guided and directed by the Ministry of the Interior — which "guides and directs the police service, and prepares related legislation". Operational policing is directed by the National Police Board (Poliisihallitus), under which sit the eleven local police departments, the National Bureau of Investigation (Keskusrikospoliisi), the Police University College and the Finnish Security Intelligence Service.',
          claim: 'fact',
          sources: ['fi-intermin-police'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A police service in a different ministry',
          text: 'A structural point that sets Finland apart from the other Nordic pilots: the police come under the Ministry of the Interior, whereas the courts, the prosecution and the prisons come under the Ministry of Justice. The bodies that investigate, prosecute, try and imprison are therefore split across two ministries rather than gathered under a single justice department.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'The one asymmetry: Åland',
          text: 'Finland is unitary, but its autonomous region, Åland (Ahvenanmaa), is the exception for policing. Under the Act on the Autonomy of Åland, Åland holds legislative competence over "public order and security" (Section 18(6), with State exceptions for firearms and rescue services), so policing on Åland is a regional matter. Criminal law, the courts, the prosecution framework and the enforcement of sentences are reserved to the State (Section 27). The jurisdiction table on the country page records this: Åland is "own" for policing but "national" for courts, prosecution and corrections. The name and administration of a distinct Åland police organisation were not confirmed from a primary source, so only the competence is stated.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes the structure of the police and its ministry. It does not describe deployment, tactics, surveillance or operational procedure, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Poliisihallitus](/police-organisations/poliisihallitus), [Keskusrikospoliisi](/police-organisations/keskusrikospoliisi), [Suojelupoliisi](/police-organisations/suojelupoliisi). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). The body that trains them has a page of its own: [Poliisiammattikorkeakoulu](/police-training-institutions/poliisiammattikorkeakoulu).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The name and administration of a distinct Åland police organisation were not confirmed from a primary source; only the competence allocation (Autonomy Act Section 18(6)) is stated.',
        'The internal organisation of the mainland police departments and the National Bureau of Investigation was not researched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Finland',
      summary:
        "Two branches, two supreme courts — the Supreme Court and the Supreme Administrative Court — with no constitutional court and courts administered by an arm's-length body since 2020.",
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-constitution', 'fi-courts'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Finland has two branches of courts (Constitution, Section 98). The general courts hear civil, commercial and criminal cases: district courts (käräjäoikeus), courts of appeal (hovioikeus), and at the apex the Supreme Court (korkein oikeus). The administrative courts hear disputes with public authorities: the regional administrative courts (hallinto-oikeus) and, at the apex, the Supreme Administrative Court (korkein hallinto-oikeus). Section 99 makes each supreme court final within its branch.',
          claim: 'fact',
          sources: ['fi-constitution', 'fi-courts'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Two apex courts, no constitutional court',
          text: 'There are two co-equal supreme courts, one per branch, and no constitutional court. As on the justice-system page, constitutional questions are handled in advance by Parliament\'s Constitutional Law Committee and, in litigation, by every court under Section 106. The courts themselves state their independence plainly: "the courts are independent … bound only by the law in force. No outside party can intervene in the decision-making of the courts."',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: "Court administration at arm's length since 2020",
          text: 'Since 1 January 2020 the central administration of the courts has been the responsibility of the National Courts Administration (Tuomioistuinvirasto), which "began its operations on 1 January 2020" within the administrative branch of the Ministry of Justice — a reform to strengthen the institutional independence of the judiciary by moving court-administration tasks out of direct ministry handling.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction of each court, the special courts (Insurance, Labour, Market), the lay-member system, and the High Court of Impeachment have not been researched from the primary statutes and are not described.',
        },
      ],
      uncertainty: [
        'The court structure is cited from the Constitution and the courts portal; the Courts Act was not read in full.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Finland',
      summary:
        "The National Prosecution Authority — decisionally independent, but within the Ministry of Justice's administrative branch — headed by a Prosecutor-General the President appoints.",
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-prosecution', 'fi-constitution'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution in Finland is conducted by the National Prosecution Authority (Syyttäjälaitos), created in its current single-authority form by the Act on the National Prosecution Authority (32/2019). It is headed by the Prosecutor-General, who under Section 104 of the Constitution is the highest prosecutor and is appointed by the President of the Republic. It comprises the Office of the Prosecutor General and five prosecution districts — Southern, Western, Northern and Eastern Finland, and Åland.',
          claim: 'fact',
          sources: ['fi-prosecution', 'fi-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Independent in the decision, inside a ministry branch',
          text: 'The Authority describes itself as "the independent National Prosecution Authority … a State authority and part of the judicial system", and says that "in the decisions they make in prosecution matters, prosecutors are autonomous and independent administrators of justice". At the same time it "belongs to the administrative branch of the Ministry of Justice". So the Finnish prosecutor has decisional independence — no one may direct the prosecution decision in a case — while sitting, administratively, within a ministry. That is a different balance again from the Norwegian (King-in-Council) and Swedish (constitutional ministerstyre bar) models, reaching a similar decisional independence by another route.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: "This page states the independence and structure as the official sources describe them. It does not research how the boundary between the ministry's administrative role and the prosecutor's decisional independence operates in practice.",
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The detailed powers of the Prosecutor-General to direct subordinate prosecutors were not researched from the primary Act.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Finland',
      summary:
        'Police-led pre-trial investigation — with the prosecutor cooperating rather than directing, except where a police officer is the suspect.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-prosecution-investigation'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Criminal investigation in Finland runs through a "pre-trial investigation" (esitutkinta), which "is carried out by pre-trial investigation authorities, usually the police" — the others being the Border Guard, Customs and the Defence Forces. The prosecutor "is not a pre-trial investigation authority"; the head of the investigation (tutkinnanjohtaja) is usually a police officer. The prosecutor and the investigation authority cooperate so that the suspected offence is investigated thoroughly enough to charge.',
          claim: 'fact',
          sources: ['fi-prosecution-investigation'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Police-led — with one telling exception',
          text: 'Finland is the police-led counterpart to the prosecutor-led Nordic systems: the police normally lead the investigation and the prosecutor steers rather than directs. The exception is revealing — the prosecutor usually acts as head of the investigation where a police officer is suspected of an offence, so that the police are not investigating themselves. This page describes that allocation; it is our framing, grounded in the official description of who leads.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who leads the investigation and who takes over when a police officer is suspected. It does not describe investigative techniques, surveillance or forensic methods, or evidential thresholds at an operational level, and nothing here would help a person anticipate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The point at which the prosecutor becomes involved in an ordinary investigation, and the judicial controls on coercive measures, were not researched from the primary Criminal Investigation Act.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Finland',
      summary:
        'The Prison and Probation Service of Finland (Rikosseuraamuslaitos) under the Ministry of Justice — and a properly scoped Council of Europe figure showing the system above capacity at the start of 2024.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-rise', 'coe-space-i-2024'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [FI_PRISON_DENSITY],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Corrections in Finland are run by a single national body, the Prison and Probation Service of Finland (Rikosseuraamuslaitos, "Rise"), under the Ministry of Justice. It "is responsible for the enforcement of prison sentences and community sanctions", and it adopted its current English name on 1 September 2022 (its Finnish and Swedish names unchanged). Because the system is national, a figure for the whole system describes the whole system.',
          claim: 'fact',
          sources: ['fi-rise'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Prison numbers, stated with their limits',
          text: "The Council of Europe's Annual Penal Statistics (SPACE I 2024) record that on 31 January 2024 Finnish prisons held 3,041 people, including those on remand, against a total capacity of 2,958 places — a prison density of 102.8 inmates per 100 places. That density above 100 means the system as a whole held more people than its stated capacity on that day. Three qualifications travel with the figure: it is a single-day snapshot, not an annual average; a national density does not establish the position of any individual prison; and SPACE I warns that its levels are not to be compared between countries, so this supports no comparison with the other country pages.",
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The individual institutions and their regimes, community sanctions in detail, and the inspection of prison conditions have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'The internal structure of the Prison and Probation Service was not researched.',
        'The enforcement of sentences on Åland (a State competence under the Autonomy Act) was not separately researched.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Finland',
      summary:
        'Two constitutional guardians of legality — the Chancellor of Justice and the Parliamentary Ombudsman — each ensuring that the courts and authorities obey the law.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['fi-constitution'],
      relatedGuides: ['why-justice-systems-need-oversight', 'what-is-justice'],
      blocks: [
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Chancellor of Justice of the Government (oikeuskansleri / justitiekansler)',
              description:
                'A constitutional office (Section 108) that oversees the lawfulness of the official acts of the Government and the President of the Republic, and ensures that the courts, the authorities and public-task performers obey the law and fulfil their obligations, monitoring fundamental and human rights.',
            },
            {
              term: 'Parliamentary Ombudsman (eduskunnan oikeusasiamies / riksdagens justitieombudsman)',
              description:
                'A constitutional office elected by Parliament (Sections 38, 109) that ensures the courts, the authorities and civil servants obey the law and fulfil their obligations, monitors fundamental and human rights, and reports annually to Parliament.',
            },
            {
              term: 'Overlapping, deliberately',
              description:
                'The two guardians have wide, overlapping mandates and comparable powers — both may bring or order charges, including against a judge in defined circumstances (Section 110), and both have broad information rights (Section 111). Having two supreme overseers of legality, one attached to the Government and one to Parliament, is a distinctive feature of the Finnish (and Nordic) constitutional order.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Where police complaints go',
          text: 'This pilot did not establish a dedicated standalone police-complaints commission. Complaints of unlawful conduct by the police fall within the legality oversight of the Chancellor of Justice and the Parliamentary Ombudsman; and where a police officer is suspected of a crime, the investigation is led by a prosecutor rather than the police (see the investigations page). The absence of a separate complaints commission from these pages is a limit of our research, stated rather than filled.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not do',
          text: "It states which bodies supervise the legality of official action and their constitutional basis. It does not assess how effective they are, nor research the boundary between the two guardians' jurisdictions in detail.",
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The precise division of labour between the Chancellor of Justice and the Parliamentary Ombudsman was not researched.',
        'Any dedicated police-complaints channel, and any separate judicial-discipline council beyond Sections 102 and 110, were not established from the sources.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Finland',
      summary:
        'Every source used for the Finland pages, what each supports, how it was accessed, and where its scope ends.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'fi-constitution',
        'fi-autonomy-act',
        'fi-prosecution',
        'fi-prosecution-investigation',
        'fi-intermin-police',
        'fi-courts',
        'fi-rise',
        'coe-space-i-2024',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Finland pages rest on eight sources: the 1999 Constitution and the Act on the Autonomy of Åland (both the Ministry of Justice's official English translations), the National Prosecution Authority (two pages), the Ministry of the Interior on the police, the Finnish courts portal, the Prison and Probation Service, and the Council of Europe's prison statistics. Each was read or retrieved and confirmed on 26 July 2026, and independently re-checked in an adversarial verification pass that found no factual errors.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'How these sources were accessed',
          text: "The Constitution and the Åland Autonomy Act were read in the Ministry of Justice's official English translations; the prosecution, interior-ministry police, courts and prison-and-probation pages were read from their own official sites, all bilingual (Finnish and Swedish). The Åland source establishes the competence allocation only, not the administration of a distinct Åland police organisation. The source register records the access path for each source.",
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/finland-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Finland',
      summary:
        'The national forensic laboratory belongs to the National Bureau of Investigation, a national unit under the National Police Board, and a decree charges the Bureau with the forensic examinations investigators, prosecutors and courts request. Forensic autopsy is the responsibility of the national health and welfare institute, not of the police.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'fi-poliisin-hallinto-110-1992',
        'fi-poliisin-hallinto-asetus-158-1996',
        'fi-finas-t079-scope',
        'fi-kuolemansyy-459-1973',
        'fi-thl-668-2008',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies perform forensic examination and forensic medicine in Finland, and where they sit. Nothing here describes a technique, says what any examination can or cannot show, or bears on whether a court may use a result. Those are claims about evidence in criminal cases, they need a different kind of source, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Finland places its national forensic laboratory inside the police. The Police Administration Act makes the National Police Board the central authority under the Ministry of the Interior, and names the National Bureau of Investigation — Keskusrikospoliisi — as one of the Board’s national units: "Poliisihallituksen alaisia valtakunnallisia yksikköjä ovat keskusrikospoliisi ja Poliisiammattikorkeakoulu".',
          claim: 'fact',
          sources: ['fi-poliisin-hallinto-110-1992'],
        },
        {
          kind: 'paragraph',
          text: 'The forensic function is the Bureau’s by decree. The Government Decree on Police Administration requires it to "suorittaa tai hankkia esitutkinta-, syyttäjä- tai oikeusviranomaisen pyytämät rikostekniset tutkimukset" — to perform or procure the forensic examinations that investigating, prosecuting or judicial authorities request — together with the forensic examinations the police and other authorities need for police investigation, statutory supervision or accident investigation, and to maintain the reference collections those examinations require. Perform or procure: the decree does not say that the Bureau performs every examination itself.',
          claim: 'fact',
          sources: ['fi-poliisin-hallinto-asetus-158-1996'],
        },
        {
          kind: 'paragraph',
          text: 'The laboratory is named in the national accreditation service’s record rather than in the decree: "KESKUSRIKOSPOLIISI RIKOSTEKNINEN LABORATORIO NATIONAL BUREAU OF INVESTIGATION FORENSIC LABORATORY", accredited testing laboratory T079. The scope FINAS records is under SFS-EN ISO/IEC 17025:2017, with a decision dated 18 December 2025 and an expiry date of 13 December 2028, and its headings include drugs analysis, explosives analysis and DNA analysis among others. An accreditation covers the activities its scope lists and nothing beyond them.',
          claim: 'fact',
          sources: ['fi-finas-t079-scope'],
        },
        {
          kind: 'paragraph',
          text: 'Forensic medicine sits outside the police. The Act on the Investigation of Cause of Death requires the police to investigate the cause of death in the cases it lists, and provides that "Terveyden ja hyvinvoinnin laitos vastaa oikeuslääketieteellisestä ruumiinavaustoiminnasta" — the Finnish Institute for Health and Welfare is responsible for forensic autopsy activity. That institute is under the Ministry of Social Affairs and Health, and its own Act gives it the tasks of forensic medicine and forensic psychiatry as separately provided.',
          claim: 'fact',
          sources: ['fi-kuolemansyy-459-1973', 'fi-thl-668-2008'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A laboratory named by its accreditation',
          text: 'The decree that gives Finland’s police their forensic function names the National Bureau of Investigation, not a laboratory; the laboratory appears by name in its accreditation record. That makes Finland a police-laboratory system like [Norway](/countries/norway/forensics), whose national laboratory is likewise a department of a national police unit, and unlike [Belgium](/countries/belgium/forensics), where a scientific institute under the justice ministry holds the function instead.',
        },
      ],
      uncertainty: [
        'THE LABORATORY’S OWN PAGE WAS NOT READ. poliisi.fi answered HTTP 403 to the request made in researching this page on 2026-10-10, so the laboratory’s own account of what it examines is not described; the headings above are those of its accreditation scope. The same host has served other automated requests, so the refusal says nothing about the laboratory’s page itself.',
        'Accreditation is described only as the national accreditation service records it, for the scope that record lists. Nothing here says anything about an examination outside that scope, or about any result.',
        'How forensic work is divided between the Bureau and the police departments, and what the decree’s "procure" covers in practice, were not researched.',
        'The Institute for Health and Welfare’s own page was not read (thl.fi answered HTTP 403); its responsibility for forensic autopsy rests on the two statutes.',
        'How a defendant obtains an independent forensic examination in Finland was not researched.',
        'Nothing on this page says anything about what a forensic technique can establish, how well it works, or whether a court may use a result.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in Finland',
      summary:
        'One authority of the central administration, under the interior ministry, holds the land border, the sea and the lead role at the crossings, and carries out customs control where Customs has not organised it; Customs answers to the finance ministry, and residence is decided by the Immigration Service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'fi-rajavartiolaitoksen-hallinto-577-2005',
        'fi-rajavartiolaki-578-2005',
        'fi-tullin-hallinto-960-2012',
        'fi-tullilaki-304-2016',
        'fi-maahanmuuttovirasto-156-1995',
        'fi-ulkomaalaislaki-301-2004',
        'fi-ruokavirasto-371-2018',
        'fi-ruokavirasto-rajatarkastus-elaimet',
        'fi-ruokavirasto-kasvituotteet',
        'eu-sbc-2016-399-consolidated',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies exist at the Finnish border, which statute constitutes each, and which function that statute gives it. Every body here is described from the law that governs it, and from its own published account where one could be read, rather than from another body’s account of it. Nothing below describes enforcement practice, detention, asylum procedure, any visa requirement, or how any power is exercised against a person — those are claims of a different kind, needing different evidence, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Finland’s border body is an authority of the state’s central administration. The Act on its administration places the Rajavartiolaitos "sisäministeriön johdon ja valvonnan alaisena" — under the direction and supervision of the Ministry of the Interior — headed within the Ministry by its own Chief, with border guard districts, coast guard districts, an academy and an air patrol squadron as its units, and makes the districts and their commanders its regional authorities. The same Act provides for border troops, officials and conscripts who can be attached to the Defence Forces when national defence is intensified. It does not describe the authority itself as a military body, and nothing here does.',
          claim: 'fact',
          sources: ['fi-rajavartiolaitoksen-hallinto-577-2005'],
        },
        {
          kind: 'paragraph',
          text: 'Its tasks are set by the Border Guard Act. Section 3 makes its task "rajaturvallisuuden ylläpitäminen" — maintaining border security — and lists police and customs tasks, search and rescue, emergency care and a part in military national defence beside it. Section 17 makes it "johtava rajavalvontaviranomainen": the lead border-control authority, coordinating the other authorities that take part in border control of passenger traffic. Section 4 extends where it operates to the sea area and the exclusive economic zone. Finland has no separate coast guard: the coast guard districts are units of the same authority.',
          claim: 'fact',
          sources: ['fi-rajavartiolaki-578-2005', 'fi-rajavartiolaitoksen-hallinto-577-2005'],
        },
        {
          kind: 'paragraph',
          text: 'Customs is a separate authority under a different ministry. The Act on the Administration of Customs establishes "valtiovarainministeriön alainen Tulli" — Customs, under the Ministry of Finance, covering the whole country — and the Customs Act makes Customs the customs authority under Union customs law. The two meet at the border by statute: the Border Guard Act provides that the Border Guard carries out customs control alongside Customs at the borders and at crossing points where Customs has not organised it, and the Customs Act points to that provision.',
          claim: 'fact',
          sources: [
            'fi-tullin-hallinto-960-2012',
            'fi-tullilaki-304-2016',
            'fi-rajavartiolaki-578-2005',
          ],
        },
        {
          kind: 'paragraph',
          text: 'Who may stay is decided by a third authority. The Finnish Immigration Service operates in the Ministry of the Interior’s administrative branch and decides the matters concerning foreigners and citizenship that the law assigns to it; under the Aliens Act it grants and revokes residence permits. The border body keeps a part at the crossing itself. The Act defines the border-check authority as the Border Guard and any other authority entitled to carry out border checks under the Schengen Borders Code, and provides that "Rajatarkastusviranomainen tai poliisi päättää pääsyn epäämisestä" — the border-check authority or the police decides on refusal of entry.',
          claim: 'fact',
          sources: ['fi-maahanmuuttovirasto-156-1995', 'fi-ulkomaalaislaki-301-2004'],
        },
        {
          kind: 'paragraph',
          text: 'Animal and plant health at the border belong to the Food Authority, which sits in the Ministry of Agriculture and Forestry’s administrative branch. Its own pages say that live animals entering the Union undergo veterinary border control in the first member state they reach, that Finland has two posts for them — Helsinki-Vantaa airport and the Vaalimaa crossing — and that a consignment needing a phytosanitary certificate may enter only through permitted border control posts, where a plant inspector of the Food Authority or of an ELY Centre carries out the check.',
          claim: 'fact',
          sources: [
            'fi-ruokavirasto-371-2018',
            'fi-ruokavirasto-rajatarkastus-elaimet',
            'fi-ruokavirasto-kasvituotteet',
          ],
        },
        {
          kind: 'paragraph',
          text: 'The Union layer is written into the Finnish statute. The Border Guard Act takes the meaning of its border terms from the Schengen Borders Code, Regulation (EU) 2016/399, and makes the Border Guard responsible for cooperation with the European Border and Coast Guard Agency.',
          claim: 'fact',
          sources: ['fi-rajavartiolaki-578-2005', 'eu-sbc-2016-399-consolidated'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A border guard that is also the coast guard',
          text: 'Every system described here is set side by side in [who guards the border](/comparisons/who-guards-the-border). Finland answers the first question with an authority of the central administration that holds the land border, the sea and the lead role at the crossings in one organisation, and carries out customs control at the edges where Customs is not present. [Poland](/countries/poland/border-and-customs) also keeps land and sea together, in a formation constituted by its own Act; [Germany](/countries/germany/border-and-customs) gives the border to a federal police force.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'What is not established here',
          text: 'The Border Guard’s, Customs’ and the Immigration Service’s own sites each answered HTTP 403 to the requests made in researching this page, so each body is described from the statute that governs it and not from its own account of itself. Whether border controls are in force at any internal border, how border-check work is divided at particular crossings, and the Border Guard’s powers were not researched.',
        },
      ],
      uncertainty: [
        'THE AGENCIES’ OWN SITES WERE NOT READ. raja.fi, tulli.fi and migri.fi each answered HTTP 403 to the requests made in researching this page on 2026-10-10, as every Finnish government host tried did — including the police’s, which has served other automated requests. The refusals are of those requests, and say nothing about the agencies’ pages. Every body on this page is described from its own statute, which is a narrower thing than how it describes itself.',
        'The statutes are cited in the consolidated versions Finlex’s open-data service served on 2026-10-10. Each version is pinned to the latest amending act it incorporates; a later amendment produces a new version, which a reader should look for before relying on this page.',
        'No provision read names the ground between crossing points in those words. The Border Guard is the lead border-control authority with land districts of its own, and that is the extent of what is claimed about it.',
        'Whether border controls are in force at any internal border was not established.',
        'How the Border Guard, the police and Customs divide border-check work at particular crossings was not researched.',
        'Whether anything differs on Åland was not researched.',
        'The powers themselves were not researched. These pages establish which body holds which task, not what an officer may do.',
        'Asylum procedure, detention, visa requirements and removal are not described anywhere on this page.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Finland',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'Finnish institutional history — the Swedish and Russian inheritances, independence in 1917, the 1999 Constitution replacing the earlier constitutional acts, and the development of Åland autonomy — cannot be written responsibly from general knowledge and requires scholarly and archival sources not consulted here.',
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Finland',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established in this pilot — the 1999 Constitution, the 2019 prosecution reorganisation, the 2020 National Courts Administration and the 2022 corrections rebrand — are a start, but a responsible timeline needs primary sources for each milestone, which were not assembled here.',
    },
  ],
};
