import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The United States dossier — the decentralisation pilot.
 *
 * Research date: every institutional fact was checked against its cited source on 2026-07-24
 * (recorded as `factsVerifiedOn`, not a build date).
 *
 * Source discipline: justice.gov and fbi.gov bot-wall automated requests, so the federal
 * statutory basis for US Attorneys and the FBI is cited from the United States Code on the
 * Legal Information Institute, which reproduces the enacted text verbatim. Court structure,
 * policing fragmentation, the sheriff's elected character, tribal jurisdiction, DC's status
 * and the prison figure are all from official federal sources.
 *
 * Structural discipline: this dossier does not reuse the France or Germany page shape. The US
 * is more decentralised than either. Its recurring theme is not "federal versus one tier of
 * sub-national government" but fragmentation across thousands of separately governed
 * institutions, several kinds of sovereignty, and offices filled by local election. Every
 * module refuses the national-uniformity claim that a summary invites.
 */

/**
 * The pilot's real restricted claim.
 *
 * Prison population is the natural US corrections statistic and the one most often mangled: it
 * is routinely quoted as "the US incarcerates X" without noting that the prison count excludes
 * local jails entirely, or that it sums fifty separately administered state systems.
 */
const US_PRISON_POPULATION: RestrictedClaim = {
  id: 'us-prison-population-2023',
  category: 'detention-capacity',
  statement:
    'At yearend (31 December) 2023, 1,254,200 people were under the jurisdiction of state and federal prison authorities in the United States, of whom 143,300 were under the Federal Bureau of Prisons.',
  claimType: 'fact',
  sources: ['us-bjs-prisoners-2023'],
  sourceScope:
    'Bureau of Justice Statistics, Prisoners in 2023 — Statistical Tables, reference date 31 December 2023, published September 2025; collected through the National Prisoner Statistics program. Counts persons under the jurisdiction of state and federal correctional authorities.',
  jurisdiction: 'US',
  temporalScope: 'current',
  verifiedOn: '2026-07-24',
  metricPeriod: '2023-12-31',
  limitation:
    'This is a PRISON count and is NOT the total number of people incarcerated in the United States. It excludes local jail populations, which BJS counts in a separate Jail Inmates series and which hold several hundred thousand more people, many unconvicted. It aggregates fifty separately administered state prison systems plus the federal Bureau of Prisons, and describes none individually — the great majority (about 1.1 million) are in state systems, not federal. It is a jurisdiction count (legal authority over the prisoner) rather than a physical-custody count, and the two differ. It is not a rate, and it supports no comparison with any other country.',
};

export const UNITED_STATES: CountryDossier = {
  countryCode: 'US',
  slug: 'united-states',
  name: 'United States',
  articleName: 'the United States',
  officialName: 'United States of America',
  summary:
    'The United States is a federation in which the states hold reserved powers, most policing, prosecution, courts and prisons are organised below the federal level, many law-enforcement and prosecution offices are filled by local election, and tribal nations exercise inherent sovereignty.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-07-24',
  reviewedOn: '2026-07-24',
  factsVerifiedOn: '2026-07-24',
  jurisdictionIds: ['us', 'us-ca', 'us-la', 'us-dc', 'us-tribal'],
  sources: ['us-const-amend-10', 'us-courts-comparing'],
  uncertainty: [
    'Only a deliberate sample of sub-national jurisdictions is modelled — the federal level, two states, the District of Columbia and tribal jurisdiction as a category. Nothing here describes the other 48 states, and no sample is representative of them.',
    'No specific named tribe, county, parish or municipality is described. Tribal jurisdiction is modelled as a category to test the model, not as an account of any particular nation.',
  ],
  blocks: [
    {
      kind: 'paragraph',
      text: 'The United States is a federation, and its defining feature for justice is decentralisation. The Tenth Amendment to the Constitution provides that "the powers not delegated to the United States by the Constitution, nor prohibited by it to the states, are reserved to the states respectively, or to the people." The federal government holds enumerated powers; general authority rests with the states.',
      claim: 'fact',
      sources: ['us-const-amend-10'],
    },
    {
      kind: 'callout',
      variant: 'scope',
      title: 'There is no "the American police", and no national one',
      text: 'In June 2018 there were 17,541 general-purpose state and local law-enforcement agencies in the United States (Bureau of Justice Statistics). Roughly two-thirds are municipal police departments, a sixth are sheriffs’ offices, and the rest are state, tribal, special-jurisdiction and other bodies. Federal agencies exist alongside all of these with defined federal responsibilities. Any sentence beginning "the US police…" is describing thousands of separately governed institutions as if they were one.',
    },
    {
      kind: 'paragraph',
      text: 'Two features make the US harder to summarise than the federal systems described elsewhere on this site. First, many of the officials who run local justice institutions are elected, not appointed: the head of a sheriff’s office is usually an elected sheriff, and chief local prosecutors are commonly elected too. Second, the country contains more than one kind of sovereign.',
      claim: 'fact',
      sources: ['us-bjs-agency-characteristics', 'us-bjs-prosecutors'],
    },
    {
      kind: 'callout',
      variant: 'note',
      title: 'More than two levels, and more than one kind of sovereignty',
      text: 'Alongside the federal government and the fifty states there are: the District of Columbia, which is not a state and sits under the plenary authority of Congress; territories; and tribal nations, whose sovereignty is inherent — it predates the Constitution and is not derived from either the federal government or a state. A tribe located within a state is not for that reason a subdivision of it. Geographic inclusion is not legal subordination, and the jurisdiction model on this site is built to keep the two apart.',
    },
    {
      kind: 'paragraph',
      text: 'The court system is doubled. As the federal judiciary puts it, the federal government and each state government have their own separate court systems. A matter is heard in a federal court or a state court depending chiefly on the law involved, and most criminal, contract, family and probate cases are matters for state courts.',
      claim: 'fact',
      sources: ['us-courts-comparing'],
    },
    {
      kind: 'paragraph',
      text: 'Prosecution is doubled in the same way. Federal prosecutors — the United States Attorneys — are appointed by the President and confirmed by the Senate and prosecute federal offences. State and local prosecution is organised separately by each state, and its chief prosecutors carry different titles from one state to the next.',
      claim: 'fact',
      sources: ['us-attorneys-28usc541-547', 'us-bjs-prosecutors'],
    },
    {
      kind: 'callout',
      variant: 'uncertainty',
      title: 'What this dossier does not tell you',
      text: 'It describes the constitutional and statutory allocation of functions and the shape of federal institutions. It does not describe how any individual state, county, parish, municipality or named tribe organises its justice institutions. Five jurisdictions are modelled as samples — the federal level, California, Louisiana, the District of Columbia and tribal jurisdiction as a category — and even for those, only the structural point each one tests is asserted.',
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of the United States',
      summary:
        'How US federalism divides justice: reserved state powers, two separate court systems, and why most criminal justice is a matter for the states.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['us-const-amend-10', 'us-courts-comparing'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The starting point for the US justice system is not a grant of power to the centre but a reservation of power to the states. The Tenth Amendment reserves to the states, or to the people, every power not delegated to the federal government. The federal government’s authority over crime and justice is therefore the exception carved out by enumerated powers; the general authority is the states’.',
          claim: 'fact',
          sources: ['us-const-amend-10'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The inversion, compared with the federal systems described elsewhere',
          text: 'This is the opposite emphasis from the German case set out on this site. In Germany, criminal law and court organisation sit under federal legislative power while the Länder administer. In the United States, each state legislates AND administers its own justice system — its own courts, its own police powers, its own prosecution, its own prisons — and federal criminal law is a comparatively narrow overlay of federal offences. Recording California’s legislative competence over its courts as "exclusive-subnational", where a German Länd’s was "concurrent", is the model capturing that difference.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Two court systems',
              description:
                'The federal judiciary states that the federal government and each state government have their own separate court systems. Federal courts hear cases arising under the Constitution, federal law and treaties, disputes between states, admiralty, bankruptcy and habeas matters; state courts hear most criminal, contract, tort, family and probate cases.',
            },
            {
              term: 'Federal structure',
              description:
                'Created under Article III, the federal system runs from the U.S. district courts, through the U.S. courts of appeals, to the Supreme Court of the United States. This is set out on the courts module.',
            },
            {
              term: 'State variation',
              description:
                'Each state establishes its own courts through its own constitution and laws, and the systems vary. There is no single national template a state is required to follow.',
            },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Because most criminal law is state law, most of the justice system a person encounters — the police, the prosecutor, the trial court, the prison — is a state or local institution, not a federal one. The federal justice system is large and consequential, but it operates within enumerated federal competence rather than as the general criminal-justice system of the country.',
          claim: 'analysis',
          sources: ['us-const-amend-10', 'us-courts-comparing'],
        },
      ],
      uncertainty: [
        'The internal structure of any individual state’s justice system has not been researched.',
        'The relationship between state supreme courts and the federal courts on questions of federal law has not been described and requires its own sourcing.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in the United States',
      summary:
        'Why US policing is thousands of separately governed agencies rather than one force: federal agencies with defined roles, state police, elected sheriffs, municipal police, and tribal police.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: [
        'us-bjs-csllea-2018',
        'us-bjs-agency-characteristics',
        'us-usmarshals-duties',
        'us-fbi-28usc533',
        'us-bia-pl280',
        'us-const-amend-10',
      ],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'US law enforcement is not a force but a field. In June 2018 the Bureau of Justice Statistics counted 17,541 general-purpose state and local law-enforcement agencies. About 67% were local (municipal) police departments, about 17% were sheriffs’ offices, and the remaining 15% were primary state, tribal, special-jurisdiction agencies, constables and marshals. Federal agencies operate alongside all of these.',
          claim: 'fact',
          sources: ['us-bjs-csllea-2018'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Elected local law enforcement',
          text: 'One feature has no equivalent in the French or German systems described on this site: the sheriff is normally an elected official. The Bureau of Justice Statistics states that the head of a sheriff’s office "is a sheriff who is usually an elected official", with countywide jurisdiction, empowered by the state to serve counties and independent cities. An elected sheriff answers to a county electorate, not to a state or federal chain of command — which is part of why the system is so decentralised, and why "who does the sheriff report to?" often has no vertical answer.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Federal agencies (defined roles, not general jurisdiction)',
              description:
                'Federal law-enforcement authority is tied to federal offences. The statutory basis for federal investigators (28 U.S.C. § 533) authorises officials "to detect and prosecute crimes against the United States". The U.S. Marshals Service is the enforcement arm of the federal courts — protecting the federal judiciary, apprehending federal fugitives, and transporting federal prisoners — and it ASSISTS state and local agencies with fugitives rather than commanding them.',
            },
            {
              term: 'State police',
              description:
                'Each state may maintain its own police or highway patrol under its own law. These are state institutions; they are not branches of a federal force and they do not command local police.',
            },
            {
              term: 'Sheriffs and municipal police',
              description:
                'Below the state level, sheriffs (usually elected, countywide) and municipal police departments do most day-to-day policing. Their powers derive from state and local law and vary between and within states.',
            },
            {
              term: 'Tribal police',
              description:
                'Tribal nations maintain their own law enforcement as an exercise of inherent sovereignty. Their jurisdiction turns on Indian country, on whether Public Law 280 applies, and on federal law; it is addressed with care below and is not a subordinate local arrangement.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Why "the FBI is in charge" is wrong',
          text: 'A common assumption is that federal agencies sit atop state and local police. They do not. The Tenth Amendment leaves general policing to the states, federal investigative authority reaches "crimes against the United States" rather than all crime, and the Marshals’ relationship to local agencies is assistance, not command. No source read for this pilot establishes any federal power to direct state or local police. Cooperation across levels is common; a chain of command across them is not the structure.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Tribal jurisdiction is not a local carve-out',
          text: 'The Bureau of Indian Affairs records that tribal courts and tribal authority operate over "Indian country", that Public Law 280 (1953) transferred certain criminal and civil jurisdiction to named states — Alaska, California, Minnesota, Nebraska, Oregon and Wisconsin, each with exceptions — without terminating tribal jurisdiction, and that this jurisdiction may be exercised concurrently. The law did not give those states general regulatory or taxing power over tribes. Tribal law enforcement is an exercise of inherent sovereignty, not a delegation from the state it sits within.',
          // Reference: Public Law 280 concurrent-jurisdiction structure.
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes constitutional allocation, institutional status and the fragmentation of US policing. It does not describe deployment, tactics, surveillance capability, jurisdictional gaps that could be exploited, checkpoint procedure or investigative countermeasures, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [United States Marshals Service](/police-organisations/united-states-marshals-service), [New York City Police Department](/police-organisations/new-york-city-police-department), [California Highway Patrol](/police-organisations/california-highway-patrol), [U.S. Customs and Border Protection](/police-organisations/us-customs-and-border-protection), [United States Secret Service](/police-organisations/united-states-secret-service), [United States Capitol Police](/police-organisations/united-states-capitol-police), [United States Postal Inspection Service](/police-organisations/united-states-postal-inspection-service), [United States Park Police](/police-organisations/united-states-park-police). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). The body that trains them has a page of its own: [Federal Law Enforcement Training Centers](/police-training-institutions/federal-law-enforcement-training-centers).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The statutory competences of individual federal agencies (FBI, DEA, ATF and others) have not been researched beyond the general investigative basis in 28 U.S.C. § 533.',
        'No individual state, county or municipal police organisation has been researched.',
        'The detailed allocation of criminal jurisdiction in Indian country — including the Major Crimes Act, the effect of Public Law 280 in specific states, and recent Supreme Court decisions — has not been researched and is not stated.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in the United States',
      summary:
        'The two separate court systems of the United States — federal and state — how the federal system is structured, and why most cases are heard in state courts.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['us-courts-comparing', 'us-const-amend-10'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The United States has two court systems, not one. The federal judiciary states plainly that the federal government and each of the state governments have their own court systems. Which system hears a case depends chiefly on the law at issue.',
          claim: 'fact',
          sources: ['us-courts-comparing'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'The federal courts',
              description:
                'Established under Article III of the Constitution, the federal system runs from the U.S. district courts (the trial courts), through the U.S. courts of appeals, to the Supreme Court of the United States at its head. Federal courts hear cases involving the Constitution, federal laws and treaties, disputes between states, ambassadors, admiralty, bankruptcy and habeas corpus.',
            },
            {
              term: 'The state courts',
              description:
                'Each state establishes its own courts through its own constitution and laws. Most have a court of last resort (often called a supreme court), commonly with intermediate appellate courts and trial courts below. State courts hear most criminal cases, most contract and tort cases, and family and probate matters.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Most cases are state cases',
          text: 'Because most criminal and civil law is state law, most litigation — including most criminal prosecutions — takes place in state courts, not federal ones. The federal courts are powerful and their reach on federal questions is decisive, but they are not the ordinary courts of the country in the way a unitary state’s national courts are.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'State systems are not copies of the federal one',
          text: 'The federal three-tier shape is not a template the states are required to follow. State court structures vary in the number of tiers, the names of the courts, and how judges reach the bench (some elected, some appointed). This page describes the federal structure and the fact of state variation; it does not describe any individual state’s court system, which would require that state’s own sources.',
        },
      ],
      uncertainty: [
        'The court structure of any individual state, including the two sample states, has not been researched.',
        'The specialised federal courts, and the routes by which state cases reach the Supreme Court on federal questions, have not been researched and are not described.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in the United States',
      summary:
        'Federal prosecutors appointed by the President, state and local prosecutors organised by each state and often elected — and why there is no single national prosecution service.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['us-attorneys-28usc541-547', 'us-bjs-prosecutors', 'us-const-amend-10'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'There is no single prosecution service in the United States. Prosecution is split between the federal system and the states, and within the states it is organised locally.',
          claim: 'analysis',
          sources: ['us-const-amend-10'],
        },
        {
          kind: 'paragraph',
          text: 'Federal prosecution is conducted by the United States Attorneys. Under 28 U.S.C. § 541, the President appoints, with the advice and consent of the Senate, a United States attorney for each judicial district, for a four-year term and subject to removal by the President. Under 28 U.S.C. § 547, each United States attorney is to prosecute "for all offences against the United States" within the district — that is, federal offences.',
          claim: 'fact',
          sources: ['us-attorneys-28usc541-547'],
        },
        {
          kind: 'paragraph',
          text: 'State and local prosecution is organised separately by each state, in the executive branch of state government, and handles the great majority of criminal cases. The Bureau of Justice Statistics records that the chief local prosecutor — "also referred to as the district attorney, county attorney, commonwealth attorney, or state’s attorney" — represents the state in criminal cases, is "answerable to the public as an elected or appointed public official", and holds broad discretion over who is charged.',
          claim: 'fact',
          sources: ['us-bjs-prosecutors'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Not every prosecutor is a "district attorney", and many are elected',
          text: 'The title varies by state — district attorney, county attorney, commonwealth’s attorney, state’s attorney — and so does the selection method: most chief local prosecutors are locally elected, though some are appointed. This is a sharp contrast with the appointed federal United States Attorneys, and with the career prosecution services of France and Germany described elsewhere on this site. Forcing all of them into one label, or into the French or German model, would misdescribe the office.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: 'The relationship between United States Attorneys and the Attorney General and Department of Justice, and the degree of independence of elected local prosecutors, are important questions this pilot has not researched from primary sources. The page states who is appointed or elected and what they prosecute; it does not characterise the independence of either.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The relationship between United States Attorneys and the Department of Justice hierarchy has not been researched from primary sources.',
        'The proportion of chief local prosecutors who are elected rather than appointed has not been sourced to a figure and is stated only qualitatively.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in the United States',
      summary:
        'Who investigates crime in a country with no national police: state and local agencies for most crime, federal investigators for federal offences, and the prosecutor’s role.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: [
        'us-fbi-28usc533',
        'us-usmarshals-duties',
        'us-bjs-csllea-2018',
        'us-const-amend-10',
      ],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Most criminal investigation in the United States is done by state and local agencies — the 17,541 general-purpose state and local law-enforcement agencies counted by the Bureau of Justice Statistics — because most crime is a matter of state law. There is no national police force with general investigative authority over all crime.',
          claim: 'fact',
          sources: ['us-bjs-csllea-2018', 'us-const-amend-10'],
        },
        {
          kind: 'paragraph',
          text: 'Federal investigative authority is tied to federal offences. The statutory basis for federal investigators (28 U.S.C. § 533) authorises the appointment of officials "to detect and prosecute crimes against the United States", and preserves the investigative authority assigned by law to other agencies. Federal investigators therefore work within enumerated federal competence rather than across all crime.',
          claim: 'fact',
          sources: ['us-fbi-28usc533'],
        },
        {
          kind: 'paragraph',
          text: 'The U.S. Marshals Service, the enforcement arm of the federal courts, is the federal government’s primary agency for fugitive investigations and holds the broadest arrest authority among federal law-enforcement agencies; it assists state and local agencies in locating and apprehending their most violent fugitives. Assistance across levels is routine; a command relationship across them is not.',
          claim: 'fact',
          sources: ['us-usmarshals-duties'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The consequence of fragmentation',
          text: 'Because investigative responsibility is split across the federal government and thousands of state and local agencies, coordination is a standing feature of US criminal investigation rather than an exception — and its absence, at the seams between jurisdictions, is a recurring subject of official inquiry. This page states the structural allocation; it does not describe investigative methods, and it does not identify where jurisdictional seams could be exploited.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who holds investigative responsibility and the safeguard that federal authority is tied to federal offences. It does not describe investigative technique, surveillance capability, evidential thresholds, or anything that would help a person anticipate, frustrate or evade an investigation — including any exploitation of the gaps between overlapping jurisdictions.',
        },
      ],
      uncertainty: [
        'The role of the grand jury, and of judicial authorisation for investigative measures, has not been researched from primary sources and is not described.',
        'The specific investigative jurisdiction of individual federal agencies has not been enumerated.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in the United States',
      summary:
        'Why US incarceration is many systems rather than one, the difference between prisons and jails, and a properly scoped figure for the prison population.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['us-const-amend-10', 'us-bjs-prisoners-2023'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [US_PRISON_POPULATION],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Incarceration in the United States is administered at more than one level, and by many separate authorities. Each state runs its own prison system under its own law; the federal Bureau of Prisons runs the federal system; and counties and cities run local jails. Reserved state powers under the Tenth Amendment put the general administration of criminal punishment with the states.',
          claim: 'fact',
          sources: ['us-const-amend-10', 'us-bjs-prisoners-2023'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Prisons and jails are not the same thing',
          text: 'This distinction is essential to reading any US incarceration figure. PRISONS hold people under the jurisdiction of state or federal correctional authorities, typically serving sentences of more than a year. JAILS are locally run and hold a separate population — people awaiting trial and those serving short sentences. The Bureau of Justice Statistics counts them in separate series. A "prison population" figure is therefore never the total number of people incarcerated in the country.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The prison population, stated with its limits',
          text: 'At yearend 2023 the Bureau of Justice Statistics recorded 1,254,200 people under the jurisdiction of state and federal prison authorities, of whom 143,300 were under the Federal Bureau of Prisons — meaning about 1.1 million were in state systems, not federal (Prisoners in 2023, reference date 31 December 2023). Four qualifications travel with that figure. It excludes local jails entirely, so it is not the total incarcerated population. It aggregates fifty separately administered state systems plus the federal one and describes none individually. It counts legal jurisdiction over a prisoner rather than physical custody, and the two differ. And it is not a rate and supports no comparison with any other country.',
        },
        {
          kind: 'paragraph',
          text: 'Because prison administration is a state function, conditions, regimes and organisation differ between the states, and a national total is a starting point for a state-level question rather than an answer to it. This pilot has researched no individual state’s corrections system and describes none.',
          claim: 'analysis',
          sources: ['us-const-amend-10'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'Local jails as a system, probation and parole, community supervision, the death penalty (which varies by state and by the federal government), prison oversight and inspection, and juvenile justice have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'No individual state corrections system has been researched.',
        'Local jail populations, probation and parole are named but not described.',
        'The legislative-competence position for corrections is recorded per jurisdiction in the model, but the detailed federal/state division of correctional law has not been researched.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for the United States',
      summary:
        'Every source used for the United States pages, what each supports, how it was verified, and where its scope ends.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: [
        'us-const-amend-10',
        'us-courts-comparing',
        'us-usmarshals-duties',
        'us-attorneys-28usc541-547',
        'us-fbi-28usc533',
        'us-bjs-csllea-2018',
        'us-bjs-agency-characteristics',
        'us-bjs-prosecutors',
        'us-bia-pl280',
        'us-dc-home-rule',
        'us-bjs-prisoners-2023',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The United States pages rest on eleven sources: the Tenth Amendment, four provisions of the United States Code, the federal judiciary’s own account of court structure, the U.S. Marshals Service, four Bureau of Justice Statistics publications, a Bureau of Indian Affairs statement on Public Law 280, and the Council of the District of Columbia. Each was read directly and confirmed on 24 July 2026.',
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Why some federal texts are cited from Cornell rather than the agency',
          text: 'justice.gov and fbi.gov return an error to an automated request while serving their pages to a browser — the same bot-wall pattern documented for French legal sources. Where the enacted statutory text was needed (the appointment and duties of United States Attorneys, the basis for federal investigators), it is cited from the United States Code as reproduced verbatim by the Legal Information Institute at Cornell Law School. The enacted text is authoritative regardless of who reproduces it, and each record says where it was read.',
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/united-states-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic system in the United States',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-07-24',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        'Forensic services in the US are distributed across federal, state, county and municipal laboratories with no single national organisation, and no source on that structure has been read. A description assembled from general knowledge would assert a uniformity that does not exist, in a safety-sensitive section where the editorial policy forbids exactly that.',
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in the United States',
      summary:
        'One agency at the ports of entry and between them; the immigration function split three ways inside a single department; and, at sea, a service that enforces whichever department’s law it is as that department’s agent.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'us-usc-6-211',
        'us-usc-6-252',
        'us-usc-6-271',
        'us-usc-14-102',
        'us-usc-14-522',
        'us-cbp-about',
        'us-ice-about',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'This page describes what these bodies are, not what they do to people',
          text: 'What follows is institutional: which body exists, what statute establishes it, and which function that statute gives it. Nothing here describes enforcement practice, detention, removal, or how any power is exercised against a person — those are claims of a different kind, needing different evidence, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'The border agency is created by statute and its internal geography is created by the same statute. 6 U.S.C. § 211(a) provides that "There is established in the Department an agency to be known as U.S. Customs and Border Protection". Section 211(e)(1) then provides that "There is established in U.S. Customs and Border Protection the U.S. Border Patrol" — so the Border Patrol is not a separate force but an office inside the agency, headed by a Chief who reports to the Commissioner.',
          claim: 'fact',
          sources: ['us-usc-6-211'],
        },
        {
          kind: 'paragraph',
          text: 'The line that matters most is drawn inside that one agency. The Border Patrol\u2019s statutory responsibility is interdicting people and goods crossing "at a place other than a designated port of entry" (§ 211(e)(3)(A)). The ports of entry themselves are worked by the agency\u2019s other operational offices, and Air and Marine Operations — also established inside CBP, by § 211(f) — has primary responsibility in the air and maritime environment. One agency therefore covers the ports, the ground between them, and the air and sea approaches.',
          claim: 'fact',
          sources: ['us-usc-6-211'],
        },
        {
          kind: 'paragraph',
          text: 'The immigration function, by contrast, is divided — and the statute says so itself rather than leaving it to an organisation chart. Section 211(c)(8) directs CBP to "in coordination with U.S. Immigration and Customs Enforcement and United States Citizenship and Immigration Services, enforce and administer all immigration laws", and gives CBP the inspection and admission of people entering or departing, and the interdiction and short-term detention of people unlawfully entering or recently entered. Three named agencies, one function, and a statutory instruction that they coordinate.',
          claim: 'fact',
          sources: ['us-usc-6-211'],
        },
        {
          kind: 'paragraph',
          text: 'What distinguishes the second agency from the first is where it works rather than what it enforces. ICE\u2019s own account is that it "was created in 2003 through a merger of the investigative and interior enforcement elements of the former U.S. Customs Service and the Immigration and Naturalization Service", and it names Homeland Security Investigations, Enforcement and Removal Operations and the Office of the Principal Legal Advisor among its directorates. The word doing the work is interior: CBP and ICE both enforce customs and immigration law, and the border is the division between them.',
          claim: 'fact',
          sources: ['us-ice-about'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Two agencies whose legal names are not the names they use',
          text: 'The Code establishes ICE in a sentence that does not call it ICE. Section 252 is headed "U.S. Immigration and Customs Enforcement", and every provision after the first uses that name — but § 252(a)(1) itself reads: "There shall be in the Department of Homeland Security a bureau to be known as the Bureau of Border Security." The same is true next door: § 271(a)(1) establishes "a bureau to be known as the Bureau of Citizenship and Immigration Services", and refers throughout to "the Bureau of Border Security". Both names come from the 2002 Act that created them; neither agency uses its codified name. Section 211, amended later, does use the operating name. This is worth stating plainly because a reader searching the Code for the agency they have heard of will not find the sentence that creates it.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A chain of command stated as enacted, not as verified',
          text: 'Section 252 provides that the head of ICE reports to the Under Secretary for Border and Transportation Security, and § 271 that the Director of the benefits bureau reports directly to the Deputy Secretary. Those are what the Code says. Whether the first line still runs that way was not researched, and nothing here claims it does — a codified reporting relationship is evidence of what was enacted, not proof of a current organisation chart.',
        },
        {
          kind: 'paragraph',
          text: 'At sea the arrangement changes shape entirely. The Coast Guard is required by 14 U.S.C. § 102(1) to "enforce or assist in the enforcement of all applicable Federal laws on, under, and over the high seas and waters subject to the jurisdiction of the United States" — a duty defined by PLACE rather than by subject matter, which is the opposite of how the three Homeland Security agencies are defined. Section 522(a) gives it the power to make inquiries, examinations, inspections, searches, seizures and arrests in those waters.',
          claim: 'fact',
          sources: ['us-usc-14-102', 'us-usc-14-522'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'At sea, the Coast Guard enforces whoever’s law it is',
          text: 'Section 522(b)(1) settles what would otherwise be the hardest question on this page. Coast Guard officers enforcing a federal law under that section "shall be deemed to be acting as agents of the particular executive department or independent establishment charged with the administration of the particular law". So the Coast Guard does not hold a border mandate of its own alongside the others: in the maritime domain it acts as the agent of whichever department owns the law being enforced. That is a fourth way of dividing a border — not by function and not by geography, but by agency in the legal sense of the word.',
        },
        {
          kind: 'paragraph',
          text: 'One dimension present in many systems is absent here. The United States is in no customs union, no common travel area and no shared external-border regime of the kind that would make its border partly somebody else\u2019s to administer. Its bilateral arrangements with Canada and Mexico were not researched and nothing on this page rests on them.',
          claim: 'fact',
          sources: ['us-usc-6-211'],
        },
        {
          kind: 'paragraph',
          text: 'All four systems described here are set side by side in [who guards the border](/comparisons/who-guards-the-border), where the United States is the only one that divides the immigration function across three agencies by statute. The contrast with the other systems is sharp in both directions. [Canada](/countries/canada/border-and-customs) puts customs, immigration examination and food-safety inspection into a single agency at the ports of entry, and the federal police between them — so the ports/between-ports line is a line between two organisations. The United States draws that same line inside one agency, and instead divides the immigration function across three. Neither country has a single body that both guards the border and decides who may stay. [Australia](/countries/australia/border-and-customs) is a third arrangement again: one force holding customs, migration and maritime powers together, inside the department rather than beside it. [Germany](/countries/germany/border-and-customs) is the only one of the four with a supranational layer above it, and divides by statutory task instead of by organisation.',
          claim: 'analysis',
          sources: ['us-usc-6-211'],
        },
      ],
      uncertainty: [
        'The Coast Guard is described from its own title of the United States Code, not from its own pages. uscg.mil answered an automated request with HTTP 403 and no bot protection was bypassed, so what the service says about itself is not used anywhere here. Its organisation, and its relationship to the Navy beyond the cross-reference in § 102(7), are not established.',
        'How the Coast Guard\u2019s maritime role and Air and Marine Operations\u2019 maritime role fit together was not established. Both are stated here from their own statutes; nothing read says which acts where, and nothing on this page should be taken to.',
        'Nothing here describes enforcement practice, detention, removal, or the exercise of any power against a person. That is deliberate and permanent for this platform, not a gap awaiting research.',
        'The internal structure of CBP beyond the offices the statute establishes was not researched, and the Office of Field Operations — which works the ports of entry — is named on the agency\u2019s pages rather than in § 211, so it is not described here.',
        'Whether the reporting line in § 252 is the current one was not established. The section is read for what it enacts.',
        'Staffing figures appear on both agencies\u2019 own pages and are not published here. A workforce number is a claim about the present that decays without notice, and neither page carries a dated series behind it.',
        'State and local involvement in immigration enforcement was not researched, and nothing here describes it. In a system where most policing is state and local, that is a substantial absence rather than a minor one.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in the United States',
      summary:
        'Two federal offices with two different reaches — an inspector general confined to one department, and a civil-rights section whose subject is police forces the federal government does not run. The thousands of state and local mechanisms are not described here.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['us-doj-oig-about', 'us-doj-crt-special-litigation'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'This page is about two federal offices, not about American policing',
          text: 'Most policing in the United States is done by state, county and municipal agencies, and most oversight of it is state and local: civilian review boards that exist in some cities and not others, state attorneys general, county prosecutors and sheriffs who face election. None of that was researched and none of it is described here. This page describes two offices inside one federal department, because those are what was read.',
        },
        {
          kind: 'paragraph',
          text: 'The two offices are worth putting side by side because they answer different questions, and confusing them is the commonest way to get American oversight wrong. One looks inward at a federal department. The other looks outward at police forces and institutions the federal government has no authority to run. Neither is a national police complaints body, and the United States does not have one.',
          claim: 'analysis',
          sources: ['us-doj-oig-about', 'us-doj-crt-special-litigation'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Office of the Inspector General — inward, and departmental',
              description:
                'The office describes itself as “a statutorily created independent entity” within the Department of Justice. Its head is “appointed by the President subject to Senate confirmation” and “reports to the Attorney General and Congress”. Its work is to detect and deter “waste, fraud, abuse, and misconduct in the DOJ”, and its reach runs to “DOJ employees, operations, grantees, and contractors”. The dual reporting line is the institutional fact: an office that reported only to the department it examines would be a different kind of office.',
            },
            {
              term: 'Special Litigation Section, Civil Rights Division — outward, and civil',
              description:
                'The section states that its work covers “the rights of people in state or local institutions, including: jails, prisons, juvenile detention facilities, and health care facilities for persons with disabilities”, and “the rights of people who interact with state or local police or sheriffs’ departments”. It names as the authorities it works under the Civil Rights of Institutionalized Persons Act (42 U.S.C. § 1997), the Violent Crime Control and Law Enforcement Act of 1994 (34 U.S.C. § 12601) and the Religious Land Use and Institutionalized Persons Act (42 U.S.C. § 2000cc). This is the mechanism by which a federal authority reaches a police department it does not employ, does not fund and cannot command.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A federal remedy for a non-federal problem',
          text: 'The Special Litigation Section is the more interesting of the two precisely because of what it is not. It is not a complaints body, it does not act for the individual who was harmed, and it is not a criminal route. It is a civil litigating section whose subject is the conduct of agencies belonging to other governments. In a country where the federal level runs almost none of the police, that is the shape a federal answer has to take — and knowing its shape is what tells a reader why it is used rarely rather than routinely.',
        },
        {
          kind: 'paragraph',
          text: 'What this page cannot tell a reader is the thing most readers want to know: what happens to a complaint about a particular police officer. In the United States that depends on which of thousands of agencies employs the officer, which state they are in, and whether that city has a review board — and the answer is not federal. Saying so plainly is more useful than assembling a national picture out of the two federal offices that happen to have readable pages.',
          claim: 'analysis',
          sources: ['us-doj-oig-about'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'State and local oversight was not researched. Civilian review boards, state attorneys general, county prosecutors, sheriffs facing election and state commissions on police standards are the mechanisms that actually apply to most American policing, and none of them is described here.',
        'The statutes were not read. The two pages read for this module name their authorities by citation; the texts of 42 U.S.C. § 1997, 34 U.S.C. § 12601 and 42 U.S.C. § 2000cc were not obtained, because the official United States Code hosts refused the connection or returned a 404 to an automated request. Nothing on this page quotes any of them.',
        'Federal inspectors general other than the Department of Justice’s were not researched, and there are many; nothing here describes the system of inspectors general as a whole.',
        'No claim is made about how often either office acts, how many investigations either has opened, or what any court has decided. Those are different kinds of claim needing different sources.',
      ],
    },
    {
      moduleId: 'police-recruitment',
      title: 'Police recruitment in the United States',
      summary:
        'There is no national police recruitment, no national entry requirement and no national academy. What can be established is the shape of the fragmentation, and one federal survey measures it.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-06',
      reviewedOn: '2026-09-06',
      factsVerifiedOn: '2026-09-06',
      temporalScope: 'current',
      sources: ['us-bjs-training-academies-2022'],
      relatedGuides: [
        'who-recruits-police-officers',
        'what-a-police-academy-is',
        'what-police-recruits-are-taught',
        'how-police-selection-is-structured',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page covers, and what it deliberately does not claim',
          text: 'This page explains the STRUCTURE of United States police recruitment. It states NO entry requirement, because no national requirement was established and no single employer speaks for the country. Verified on 6 September 2026.',
        },
        {
          kind: 'paragraph',
          text: 'Policing in the United States is carried out by a large number of separate employers at municipal, county, state and federal level. Each hires on its own terms. There is no national recruiter, and asking for "the US police requirements" asks for something that does not exist.',
          claim: 'analysis',
        },
        {
          kind: 'paragraph',
          text: '[Germany](/countries/germany/police-recruitment) is the other system described here with no national recruiter, and the reason differs: there the absence follows from policing being organised at Land level, with the Bundespolizei recruiting separately again, rather than from the number of separate employers.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The most common error, and why it is easy to make',
          text: 'A single department publishes its requirements clearly, and those requirements then circulate as though they were national. They are one employer\u2019s. A page that repeated them under a United States heading would be describing one city and labelling it a country.',
        },
        {
          kind: 'paragraph',
          text: 'The federal survey of training academies shows the fragmentation in measurable form. The Bureau of Justice Statistics 2022 census found academies operated both by law enforcement agencies and by colleges and technical schools, and recorded an average of 806 hours of core basic training — with averages ranging by academy type from 681 hours at state POST or equivalent academies to 969 at state police and highway patrol academies, 734 at sheriff\u2019s office academies and 759 at academies run by two-year colleges.',
          claim: 'fact',
          sources: ['us-bjs-training-academies-2022'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Read that as a recruitment fact, not a training fact',
          text: 'A range from 681 to 969 hours by academy type is what a decentralised system looks like from the inside. Different employers send recruits to differently governed academies of different lengths, which is why a national entry standard could not be stated even if someone wanted to.',
        },
        {
          kind: 'paragraph',
          text: 'The same census records that 89.2% of academies reported mandatory field training after basic training for some or all recruits, averaging 503 hours — so in most cases formal instruction is followed by a further supervised period before a recruit works independently.',
          claim: 'fact',
          sources: ['us-bjs-training-academies-2022'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'What could not be established',
          text: 'Minimum selection standards in the United States are commonly described as being set by each state\u2019s standards body and by each employing agency. This platform could not verify that against a current official source: the California standards body\u2019s site refused connections during research, and the only federal material located on the subject was decades old and was not used. No entry requirement therefore appears on this page.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page will not tell you',
          text: 'It states no age, education, citizenship, medical or fitness requirement for any United States employer, and it cannot tell any individual whether they are eligible anywhere.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Where the current requirements live',
          text: 'With the individual employing agency, and with the state standards body that certifies officers in that state. There is no single national source to point to, and that is the substance of this page. This platform is not affiliated with any United States law-enforcement employer and does not accept applications.',
        },
      ],
      uncertainty: [
        'NO United States entry requirement is stated anywhere on this page, because none was established from a current official source.',
        'The role of state standards bodies in setting minimum requirements could NOT be verified: post.ca.gov refused connections, and located federal material on the subject dated from the 1970s and was rejected as a source.',
        'Federal law-enforcement recruitment was NOT RESEARCHED and is not described.',
        'The BJS figures describe state and local training academies in 2022 and establish nothing about any individual employer\u2019s hiring requirements.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of the United States',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'US institutional history is inseparable from the history of slavery, Reconstruction, segregation, and the treatment of Native nations, and cannot be written responsibly from general knowledge. It requires archival and scholarly sources not consulted here, and a national summary would erase exactly the state, tribal, constitutional and racial complexity that makes the history matter.',
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for the United States',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and jurisdiction. The dated facts established in this pilot — the Tenth Amendment (1791), Public Law 280 (1953), the DC Home Rule Act (1973) — are not a timeline, and filling the gap with recalled dates is the decorative-timeline failure the standards warn against.',
    },
  ],
};
