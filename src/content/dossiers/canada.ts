import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Canada dossier — the contract-policing pilot.
 *
 * Research date: every institutional fact was checked against its cited source on 2026-07-26.
 *
 * Source access: laws-lois.justice.gc.ca serves the full consolidated bilingual statutes to a
 * browser user-agent; the Constitution Acts, the Criminal Code, the RCMP Act, the Charter, the
 * Supreme Court Act and the Director of Public Prosecutions Act were read that way; the RCMP
 * contract-policing figures were read from the RCMP's own page; the corrections statistic was
 * read from the Statistics Canada primary CSV. No verbatim quotation is attributed to a source
 * not read in full.
 *
 * Two things define this dossier and every module holds the line on both:
 *
 *  1. FEDERAL CRIMINAL LAW, PROVINCIAL ADMINISTRATION. Parliament has exclusive authority over
 *     the criminal law (Constitution Act 1867 s.91(27)) — one Criminal Code — but the provinces
 *     administer justice (s.92(14)). Unlike the United States and Brazil, the residual power
 *     (Peace, Order, and good Government) is FEDERAL.
 *
 *  2. CONTRACT POLICING. In eight provinces and the three territories, provincial/territorial
 *     policing is delivered by the RCMP — a federal institution that stays federally governed —
 *     under a cost-shared Police Service Agreement. Ontario and Quebec run their own provincial
 *     police. These pages never say the RCMP is owned by a province, never imply every province
 *     contracts it, and never call it a single uniform nationwide general police service.
 */

/**
 * The pilot's restricted claim — a properly scoped provincial/territorial custody figure.
 *
 * Canada's corrections are split by sentence length: two years or more is federal (Correctional
 * Service Canada); under two years, plus remand, is provincial/territorial. Statistics Canada
 * publishes the two on different bases, so the honest scoped figure is the provincial/territorial
 * average daily count alone — which also surfaces a striking, well-sourced fact: remand
 * (people not yet convicted) outnumbers sentenced custody in the provincial/territorial systems.
 */
const CANADA_PT_CUSTODY: RestrictedClaim = {
  id: 'ca-pt-custody-2023-24',
  category: 'detention-capacity',
  statement:
    'In fiscal year 2023/2024, the average daily count of adults in provincial and territorial custody in Canada was 25,349.8, of which 19,334.5 were held on remand (not yet convicted or sentenced) and 5,895.1 were serving a sentence.',
  claimType: 'fact',
  sources: ['ca-statcan-corrections'],
  sourceScope:
    'Statistics Canada Table 35-10-0154-01, "Average counts of adults in provincial and territorial correctional programs", geography "Provinces and Territories", fiscal year 2023/2024, "actual-in" (in-custody) counts: total 25,349.8; remand 19,334.5; sentenced 5,895.1; other statuses 120.2.',
  jurisdiction: 'CA',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2023/2024',
  limitation:
    'Provincial and territorial custody only. It EXCLUDES federal custody — sentences of two years or more, administered by Correctional Service Canada — so it is not the total number of adults incarcerated in Canada. It is an average daily count over the fiscal year, not a single-day snapshot, and it aggregates the ten provinces and three territories, describing none individually. It counts adults only, not youth. Remand is pre-trial or pre-sentence detention of people who are not convicted. The figure supports no comparison with any other country and no inference about crime, effectiveness or conditions.',
};

export const CANADA: CountryDossier = {
  countryCode: 'CA',
  slug: 'canada',
  name: 'Canada',
  officialName: 'Canada',
  summary:
    'Canada is a federation with one federal criminal law but provincially administered justice. Its defining feature is contract policing: in eight provinces and the three territories the federal RCMP delivers provincial and territorial policing under agreement, while Ontario and Quebec run their own provincial police. Federal and provincial courts, prosecutors and prisons run in parallel, and the law is authoritative in both English and French.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-10-10',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['ca', 'ca-on', 'ca-qc', 'ca-bc', 'ca-yt'],
  sources: ['ca-constitution-1867'],
  uncertainty: [
    'Canadian federal law is authoritative in both English and French; sources are cited in English, with the French title recorded, and neither language version prevails over the other.',
    'Institutional history has not been researched to the required standard and is not described. Forensic science, the border and external oversight have pages of their own, each with its own limits.',
    'No individual province or territory has been researched beyond the constitutional and agreement structure; Ontario, Quebec, British Columbia and the Yukon appear as jurisdiction samples, not as researched institutions. No Indigenous jurisdiction is described as such; First Nations policing arrangements are noted only in prose.',
  ],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'One criminal law, delivered many ways',
      text: 'Canada is a federation, and its justice system splits along a line worth stating at the outset. The criminal LAW is federal: Parliament has exclusive authority over "The Criminal Law ... including the Procedure in Criminal Matters" (Constitution Act 1867, s.91(27)), so there is one Criminal Code for the whole country. But the ADMINISTRATION of justice is provincial (s.92(14)) — the provinces run the courts, the prosecutors and the prisons for shorter sentences, and either run their own police or arrange for policing. Unlike the United States and Brazil, the residual power in Canada is federal, not provincial.',
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title: 'Contract policing — the thing to understand about Canada',
      text: "The feature with no clean equivalent on the other country pages is how policing is delivered. Policing is constitutionally the province's responsibility, but most provinces do not run their own police force. In eight of the ten provinces and in all three territories, provincial and territorial policing is delivered by the RCMP — Canada's federal police force — under a Police Service Agreement, a cost-shared contract. The RCMP stays a federal institution, governed by Canada, even while it polices a province and enforces provincial priorities. Only Ontario (the Ontario Provincial Police) and Quebec (the Sûreté du Québec) run their own provincial forces. So a province can be responsible for policing without owning the police that do it — the arrangement the law-enforcement page sets out.",
    },
    {
      kind: 'callout',
      variant: 'note',
      title: 'The law is bilingual, and Quebec is bijural',
      text: 'Two more distinctions run through everything here. First, Canadian federal law is enacted in English and French and, by the equal-authenticity rule (Charter s.18(1)), both versions are equally authoritative — neither is a translation of the other. These pages cite the English and keep French institutional names, such as the Sûreté du Québec, without inventing English ones. Second, Canada is bijural: the common law governs private law in nine provinces and the territories, while Quebec applies the civil-law tradition to private-law matters. The criminal law, however, is the same federal Criminal Code everywhere.',
    },
    {
      kind: 'paragraph',
      text: 'The institutions that carry the system, then, come in federal and provincial pairs. Policing is federal (the RCMP), provincial (the Ontario Provincial Police, the Sûreté du Québec) and municipal at once. Prosecution is split between the federal Public Prosecution Service of Canada and the provincial Crown services. The courts run in two systems, federal and provincial, under the Supreme Court of Canada. And corrections are divided by sentence length — federal penitentiaries for two years or more, provincial custody for less. The module pages take each in turn.',
      claim: 'fact',
      sources: ['ca-constitution-1867'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Canada',
      summary:
        'A federation with one federal criminal law but provincially administered justice, Charter legal rights that run throughout, and a bijural, bilingual legal order.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['ca-constitution-1867', 'ca-charter-1982', 'ca-criminal-code'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Canada is a constitutional federal state under the Constitution Acts of 1867 and 1982. The division of legislative powers is what shapes its justice system. Under the Constitution Act 1867, Parliament has exclusive authority over "The Criminal Law, except the Constitution of Courts of Criminal Jurisdiction, but including the Procedure in Criminal Matters" (s.91(27)) and over federal penitentiaries (s.91(28)); the provinces have exclusive authority over "The Administration of Justice in the Province, including the Constitution, Maintenance, and Organization of Provincial Courts" (s.92(14)) and over provincial prisons (s.92(6)).',
          claim: 'fact',
          sources: ['ca-constitution-1867'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Federal law, provincial administration — and a federal residual power',
          text: 'This produces the characteristic Canadian arrangement: one uniform Criminal Code, enacted federally, but administered through provincially organized courts, prosecutors and police. It resembles the German and Brazilian pattern of federal law with sub-national administration, with one sharp difference from both Brazil and the United States: the residual "Peace, Order, and good Government" power belongs to the FEDERAL Parliament (s.91), not to the provinces. Provincial authority is a set of constitutionally enumerated, exclusive powers (s.92), not a residual reserved to the provinces.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Charter legal rights',
              description:
                'The Canadian Charter of Rights and Freedoms (Constitution Act 1982) guarantees, under "Legal Rights", the right to "life, liberty and security of the person" (s.7), the right "to be presumed innocent until proven guilty according to law in a fair and public hearing by an independent and impartial tribunal" (s.11(d)), and the right "not to be subjected to any cruel and unusual treatment or punishment" (s.12). These apply across the whole country.',
            },
            {
              term: 'Bijural',
              description:
                'Canada uses two legal traditions. The common law governs private law in nine provinces and the territories; Quebec applies the civil-law tradition to private-law matters. The criminal law is federal and the same everywhere, so bijuralism is a feature of private law, not of the criminal justice this site describes — but it is why Quebec institutions are described in their own terms.',
            },
            {
              term: 'Bilingual and equally authoritative',
              description:
                'Federal statutes are enacted in English and French, and by the equal-authenticity rule (Charter s.18(1)) "both language versions are equally authoritative". Neither is a translation of the other; a point of law can turn on either version.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: 'This page states the constitutional division of powers and the Charter rights that frame criminal justice. It does not resolve the many areas of overlapping or contested jurisdiction between Parliament and the provinces, which are the subject of a large constitutional case law not researched here.',
        },
      ],
      uncertainty: [
        'Constitutional provisions are cited from the official consolidated text; the French version is equally authoritative and any fine point may turn on it.',
        'The extensive case law on the federal/provincial division of powers has not been researched and is not described.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Canada',
      summary:
        'Contract policing — the RCMP delivering provincial and territorial policing under agreement in eight provinces and three territories, Ontario and Quebec running their own forces, and why a contracting province does not own the RCMP.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['ca-rcmp-act', 'ca-rcmp-contract', 'ca-sq', 'ca-constitution-1867'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Canadian policing operates on three levels at once — federal, provincial and municipal — but the way it is delivered is unusual. The Royal Canadian Mounted Police is a federal force: under the RCMP Act "There shall continue to be a police force for Canada ... known as the Royal Canadian Mounted Police" (s.3), and the Commissioner "under the direction of the Minister, has the control and management of the Force" (s.5). It is, and remains, a federal institution governed by Canada.',
          claim: 'fact',
          sources: ['ca-rcmp-act'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Contract policing — a federal force delivering provincial policing',
          text: 'Policing is constitutionally the province\'s responsibility (Constitution Act 1867, s.92(14)), but most provinces do not run their own force. The RCMP Act lets the Minister "enter into an arrangement with the government of any province for the use or employment of the Force ... in aiding the administration of justice in the province" (s.20). Under these Police Service Agreements the RCMP states it "currently provides contract policing services to eight provinces (Ontario and Quebec have their own provincial police service), three territories and under direct contract to some 150 municipalities". The provinces and territories pay 70% of the cost and the federal government 30%. Crucially, the RCMP remains federal throughout: "As Canada\'s national police force, the RCMP maintains national standards and policies across contract policing jurisdictions." A contracting province is responsible for policing and pays most of the bill, but it does not own the force — the arrangement is a service under agreement, not a transfer of the institution.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'The provinces that run their own police',
              description:
                'Ontario and Quebec are the exceptions: Ontario is policed provincially by the Ontario Provincial Police, and Quebec by the Sûreté du Québec (named in French; no official English name is used here). These are the provinces\' own forces, not RCMP contracts, which is why they are the contrast that makes "contract policing" a meaningful category rather than a nationwide default.',
            },
            {
              term: 'Municipal policing, and variation within a province',
              description:
                'Even within a contract province, policing is not uniform. Larger municipalities may run their own municipal police (for example the Vancouver Police Department in British Columbia) or hold their own RCMP municipal contracts, on a different cost-share. So "the RCMP polices British Columbia" is true of the province generally but not of every city in it.',
            },
            {
              term: 'First Nations policing',
              description:
                'First Nations and Inuit communities are policed under a range of arrangements — some communities run their own police services, others are policed by the RCMP or a provincial force under agreement, through the federal First Nations and Inuit Policing Program. These arrangements are noted here in general terms and are not described in detail; this pilot creates no Indigenous-jurisdiction page.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'What the RCMP is, and is not',
          text: 'The RCMP is genuinely several things at once: a federal police force with federal duties, and — under contract — the provincial or territorial police in most of Canada, and the municipal police in many places. What it is not is a single uniform national police service that polices all of Canada directly, and it is not owned by, or a branch of, the provinces it polices. Ontario and Quebec are policed provincially without it. Independent oversight of RCMP conduct runs through the Civilian Review and Complaints Commission for the RCMP; provincial and municipal forces have their own, separate oversight bodies, which this pilot has not researched.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes the constitutional and contractual structure of Canadian policing. It does not describe deployment, tactics, surveillance capability, operational procedure, or anything that would help a person anticipate, frustrate or evade the police, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Royal Canadian Mounted Police](/police-organisations/royal-canadian-mounted-police), [Sûreté du Québec](/police-organisations/surete-du-quebec), [Ontario Provincial Police](/police-organisations/ontario-provincial-police), [Canada Border Services Agency](/police-organisations/canada-border-services-agency). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The Police Service Agreements run to 2032 but are terminable earlier on notice and are renewable; the exact notice and renewal terms were not read from the agreements themselves and are stated only in general terms.',
        'The internal organisation and specialised units of the RCMP and the provincial forces have not been researched.',
        'The detail of First Nations policing arrangements, which vary by community and agreement, has not been researched and is deliberately not described.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Canada',
      summary:
        'The Supreme Court of Canada over two court systems — federal and provincial — and the s.96 hybrid: superior-court judges appointed and paid by the federal government in courts the provinces constitute and administer.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['ca-scc-act', 'ca-constitution-1867'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'At the top of the Canadian court system is the Supreme Court of Canada, the final court of appeal for the whole country. Under the Supreme Court Act it "shall consist of a chief justice to be called the Chief Justice of Canada, and eight puisne judges" (s.4) — nine judges — and at least three of them must be appointed from Quebec (s.6), reflecting Quebec\'s distinct civil-law tradition.',
          claim: 'fact',
          sources: ['ca-scc-act'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Two court systems',
              description:
                'Below the Supreme Court, Canada has a federal system — the Federal Court and the Federal Court of Appeal, which handle federal-law matters and judicial review of federal decisions — and, in each province, the provincial courts. Most criminal cases are heard in the provincial system.',
            },
            {
              term: 'The provincial superior courts, and the s.96 hybrid',
              description:
                'Each province has superior courts (with names such as the Superior Court of Justice or the Court of King\'s Bench). Here the two orders of government meet in one institution: the province "constitutes, maintains and organizes" the court (s.92(14)), but the Governor General — the federal executive — "shall appoint the Judges of the Superior, District, and County Courts in each Province" (s.96), and Parliament fixes and pays their salaries (s.100). The province owns and administers the court; the federal government appoints and pays its judges.',
            },
            {
              term: 'The provincial (lower) courts',
              description:
                'Below the superior courts sit the provincial or territorial courts, whose judges are appointed by the province or territory. These courts handle the large majority of criminal matters at first instance.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'One institution, two orders of government',
          text: "The s.96 superior courts are the clearest example of a Canadian pattern: a single institution held by one order of government and staffed by another. The province owns the court; the federal government appoints the judge. It is the same shape as contract policing — a function that belongs to one level, delivered or staffed through another — and this site describes both in prose rather than treating the court as anything other than the province's own.",
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction of each court, the appeal routes, the appointment process and the administrative bodies of the judiciary have not been researched from the primary sources beyond the constitutional outline and are not described.',
        },
      ],
      uncertainty: [
        'The jurisdictional boundaries between the federal and provincial court systems, and between the superior and provincial courts, are stated only at a structural level.',
        'The Tax Court of Canada and specialised federal tribunals are not described.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Canada',
      summary:
        'A split prosecution service — the federal Public Prosecution Service of Canada for federal offences and for everything in the territories, and provincial Crown services for most Criminal Code offences in the provinces.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['ca-ppsc-about', 'ca-dpp-act', 'ca-constitution-1867'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution in Canada is split between the federal government and the provinces, along two axes: the type of offence, and geography. Federally, the Public Prosecution Service of Canada is headed by the Director of Public Prosecutions, whom "the Governor in Council shall, on the recommendation of the Attorney General, appoint" under the Director of Public Prosecutions Act (s.3(1)).',
          claim: 'fact',
          sources: ['ca-dpp-act'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Who prosecutes what, and where',
          text: 'The split has a clean logic. By offence type, the PPSC prosecutes offences under federal statutes (drug offences, regulatory and other federal laws), while in the provinces the great majority of Criminal Code offences are prosecuted by the PROVINCIAL Crown services. By geography, the territories are the exception: the PPSC states that "In the territories, we are the only prosecutors and conduct all prosecutions of offences against the Criminal Code and all federal laws/acts." So in a province, Criminal Code prosecutions are provincial; in a territory, they are federal. This is why the territories\' prosecution is recorded on this site as national rather than their own.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: 'This page states who prosecutes which offences and where. It does not describe the relationship between the Director of Public Prosecutions and the Attorney General of Canada, the independence of the provincial Crown services, or the exercise of prosecutorial discretion, which were not researched from primary sources.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The precise allocation of concurrent prosecutions (for example Criminal Code counts joined to federal charges) is stated only in general terms.',
        'The provincial Crown prosecution services are named collectively; no individual provincial service has been researched.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Canada',
      summary:
        'Who investigates and who charges — the police investigate, and in most provinces the police lay the charge, while British Columbia, Quebec and New Brunswick require Crown pre-charge approval.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['ca-ppsc-about', 'ca-criminal-code', 'ca-constitution-1867'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Criminal investigation in Canada is conducted by the police — the RCMP where it is the police of jurisdiction, the provincial forces in Ontario and Quebec, and municipal forces — applying the one federal Criminal Code. Because policing is delivered in different ways across the country, the investigating force in a given place depends on who polices it, but the criminal law and procedure they apply are federal and uniform.',
          claim: 'fact',
          sources: ['ca-constitution-1867'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Who lays the charge',
          text: 'How a charge is brought differs by province. In most of Canada the police lay the charge — they decide to commence a prosecution — and the Crown then conducts it. But British Columbia, Quebec and New Brunswick use Crown pre-charge approval ("charge approval"): a Crown prosecutor reviews the police investigation and approves the charge before it is laid. Either way, the decision to prosecute and the conduct of the case belong to the Crown, not the investigator. This page describes that allocation; the framing is ours, grounded in the official descriptions of the two roles.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who investigates and who charges. It does not describe investigative techniques, interrogation or detention practice, surveillance, or forensic methods, and nothing here would help a person anticipate, frustrate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The rules on arrest, detention, and judicial authorisation of investigative measures have not been researched from the Criminal Code and are not described.',
        "The pre-charge-approval provinces are named; the detail of each province's charge-approval standard has not been researched.",
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Canada',
      summary:
        'A system split by sentence length — federal penitentiaries for two years or more, provincial and territorial custody for less and for remand — with a scoped figure in which remand outnumbers sentenced custody.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['ca-constitution-1867', 'ca-criminal-code', 'ca-statcan-corrections'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [CANADA_PT_CUSTODY],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Canadian corrections are split between the two orders of government by the length of the sentence. The Constitution assigns federal penitentiaries to Parliament (s.91(28)) and provincial prisons to the provinces (s.92(6)); the Criminal Code draws the line: a person sentenced to "life", or to "a term of two years or more", "shall be sentenced to imprisonment in a penitentiary" (s.743.1). So sentences of two years or more are served in federal penitentiaries, run by the Correctional Service of Canada, and sentences of under two years — together with remand (pre-trial detention) — are the responsibility of the provinces and territories.',
          claim: 'fact',
          sources: ['ca-constitution-1867', 'ca-criminal-code'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Two years is the dividing line — and it matters for every figure',
          text: 'Because custody is split at the two-year mark, a Canadian custody figure is only meaningful with its side of the line attached. Federal counts (Correctional Service of Canada) and provincial/territorial counts (the provinces and territories) are collected separately and on different bases, and adding them together mixes two systems. A "prison population" figure for Canada is therefore never a single number without a qualifier.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Provincial and territorial custody, stated with its limits',
          text: 'Statistics Canada records that in fiscal year 2023/2024 the average daily count of adults in provincial and territorial custody was 25,349.8 — of whom 19,334.5 were on remand (not yet convicted or sentenced) and only 5,895.1 were serving a sentence. That remand outnumbers sentenced custody is the striking, well-sourced fact here. Three qualifications travel with the figure: it is provincial and territorial only, excluding the federal penitentiary population (two years or more), so it is not the total incarcerated in Canada; it is an average daily count over the year, not a single-day snapshot; and it aggregates all provinces and territories, describing none individually. It supports no comparison with any other country.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The federal penitentiary system, the Parole Board of Canada, individual provincial and territorial systems, youth corrections, community supervision and the monitoring of conditions have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'No individual province, territory or federal figure is stated; the claim is a provincial/territorial aggregate.',
        'The federal penitentiary population, published on a different basis, is deliberately not combined with the provincial/territorial figure.',
        'Parole and community supervision are named but not described.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Canada',
      summary:
        'Every source used for the Canada pages, what each supports, how it was accessed, and that federal law is authoritative in both English and French.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'ca-constitution-1867',
        'ca-charter-1982',
        'ca-criminal-code',
        'ca-rcmp-act',
        'ca-rcmp-contract',
        'ca-ppsc-about',
        'ca-dpp-act',
        'ca-scc-act',
        'ca-statcan-corrections',
        'ca-sq',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Canada pages rest on ten sources: the Constitution Act 1867, the Charter, the Criminal Code, the RCMP Act, the Supreme Court Act and the Director of Public Prosecutions Act (all from the federal Justice Laws Website); the RCMP's contract-policing page; the Public Prosecution Service of Canada's About page; the Statistics Canada corrections table; and the Sûreté du Québec's official site for its name. Each was read or extracted and confirmed on 26 July 2026.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'English and French are equally authoritative',
          text: "The federal statutes cited here are enacted in English and French, and by the equal-authenticity rule (Charter s.18(1)) both versions have legal effect. These pages cite the English and record the French where it matters; neither is a translation of the other, and a point of law can rest on either. Quebec's institutions are named in French.",
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/canada-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Canada',
      summary:
        'Inside the national police, and covering all of Canada except the two most populous provinces, which run their own public laboratories.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ca-rcmp-fsis', 'ca-rcmp-nfls'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title:
            'This page describes the federal service, and it does not cover most Canadians',
          text: 'The national laboratory serves police across Canada except Ontario and Quebec, which have their own public forensic laboratories for provincial and municipal investigations. Those laboratories were not researched and are not described here. Between them the two provinces hold most of the country’s population, so a reader who takes this page for "forensic science in Canada" will be reading about the smaller part of it.',
        },
        {
          kind: 'paragraph',
          text: 'Forensic Science and Identification Services is, on the force’s own account, "an integral part of National Police Services, with a mandate to provide quality investigative support services for frontline policing". It provides forensic science services, crime scene forensic identification, fingerprint identification and criminal record repositories, and the National DNA Data Bank.',
          claim: 'fact',
          sources: ['ca-rcmp-fsis'],
        },
        {
          kind: 'paragraph',
          text: 'The laboratory arm is narrower and more precisely stated. National Forensic Laboratory Services "provides forensic services in biology, firearms, toxicology and trace evidence" — four named disciplines — "for police from across Canada, excluding Ontario and Quebec who have their own public forensic laboratories for provincial and municipal investigations". It "operates as a single public laboratory system with 3 sites located in Ottawa, Edmonton and Surrey".',
          claim: 'fact',
          sources: ['ca-rcmp-nfls'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A third shape, beside inside and outside the police',
          text: 'Most systems described on this platform place forensic science either outside the police or inside it. Canada is inside — and bounded by federalism as well. The national force runs the laboratory, and two provinces sit outside its coverage by their own arrangement. So "who does forensic work in Canada" has no single answer: it depends which province the investigation is in, and the national service says so itself rather than leaving a reader to discover it.',
        },
      ],
      uncertainty: [
        'The Ontario and Quebec public forensic laboratories were not researched. They are named here only because the national service names them as outside its coverage.',
        'Accreditation and quality standards were not established. Neither page read states an accreditation standard, and none is claimed.',
        'How a defence obtains an independent forensic examination in Canada was not researched.',
        'Nothing on this page says anything about what a forensic technique can establish. That is a claim about evidence in criminal cases and needs a different kind of source.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Border and customs in Canada',
      summary:
        'One agency at the ports of entry doing customs, immigration examination and food safety together; the federal police between them, in every domain including maritime; and the line between the two drawn by which minister is responsible rather than by which agency is present.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'ca-cbsa-about',
        'ca-cbsa-act-s3-s5',
        'ca-irpa-s4',
        'ca-rcmp-border-integrity',
        'ca-coast-guard-about',
        'ca-ircc-mandate',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Every body here describes its own role',
          text: 'The rule this page was written to satisfy is that no body is described from another body’s page, because collapsing several authorities into a single “border force” is the error a border page most easily commits. The agency at the ports of entry, the federal police between them, the coast guard and the immigration department each speak for themselves below, and where a division could only be settled by statute, the statute is cited rather than an agency’s summary of it.',
        },
        {
          kind: 'paragraph',
          text: 'Canada puts an unusual amount into one agency at the ports of entry and then hands almost everything else to the federal police. The Canada Border Services Agency is established by its own Act as a body corporate, providing “integrated border services”, and the Act’s definition of the law it administers is the part that does the work: program legislation includes the Customs Act, the Immigration and Refugee Protection Act, the Excise Act 2001, the Special Import Measures Act, the Customs Tariff and agricultural and food-safety statutes. Customs, immigration examination and biosecurity at the border are one agency’s job here, where in several systems on this platform they are three.',
          claim: 'fact',
          sources: ['ca-cbsa-act-s3-s5', 'ca-cbsa-about'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Canada Border Services Agency — at the ports of entry',
              description:
                'Established by s. 3(1) of its own Act as a body corporate. Section 5(1) gives it integrated border services in support of national security and public safety, through supporting the administration or enforcement of program legislation, implementing agreements with foreign states and provincial governments, implementing arrangements with Canadian departments, and supporting other departments in matters for which they have responsibility. On its own account it stops prohibited goods and determines who may enter or remain, and it sits beside the RCMP rather than inside it.',
            },
            {
              term: 'Royal Canadian Mounted Police — between them',
              description:
                'On the force’s own account, “The RCMP is primarily responsible for border security between official ports of entry”, and the RCMP and the Agency “share the responsibility of securing Canada’s borders at and between ports of entry from inbound and outbound criminal threats in all domains: air, land, maritime and the Arctic”. At the ports of entry the force has a role “when investigations are referred to us by CBSA”, where it assists and supports its partners.',
            },
            {
              term: 'Canadian Coast Guard — present, and not an enforcement body on its own account',
              description:
                'The service’s page states that it works “to ensure the safety of mariners in Canadian waters and protect Canada’s marine environment”, supports the movement of maritime trade, and helps ensure sovereignty and security “through our presence in Canadian waters”. It states no law-enforcement role and does not mention the RCMP. That is what the page says and does not say; it is not a finding about what any statute provides.',
            },
            {
              term: 'Immigration, Refugees and Citizenship Canada — not at the border',
              description:
                'The department’s mandate page describes facilitating the entry of temporary residents, managing selection, settlement and integration, granting citizenship and issuing passports. It does not address a role at the border or in admissibility decisions and does not mention the border agency at all.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The division is between ministers, and no agency page states it',
          text: 'Section 4 of the Immigration and Refugee Protection Act makes the Minister of Citizenship and Immigration responsible for administering the Act — and then gives the Minister of Public Safety and Emergency Preparedness “examinations at ports of entry”, “the enforcement of this Act, including arrest, detention and removal”, and the policies on enforcement and on inadmissibility for security, human-rights violations, sanctions, transborder criminality and organized criminality. That is why the immigration department’s own mandate page can describe its work without mentioning the border: the border half of immigration law belongs to a different minister. No agency page says this, and a page built only from agency pages would have had to guess it.',
        },
        {
          kind: 'paragraph',
          text: 'The maritime question resolves the same way, from two directions. The federal police claim the maritime domain expressly as part of what it secures between ports of entry. The coast guard describes itself in terms of safety, the marine environment and presence, and claims no enforcement role. Neither statement alone would settle it; together they say that the enforcement half of the Canadian maritime border is not the coast guard’s to claim.',
          claim: 'analysis',
          sources: ['ca-rcmp-border-integrity', 'ca-coast-guard-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'What this page does not establish',
          text: 'Nothing here describes the bilateral arrangements between Canada and the United States, which the police force’s own page mentions and which were not researched. Nothing describes provincial or territorial involvement at the border, or the role of Indigenous governments whose territories the border crosses. The Canadian Food Inspection Agency is not described: the border agency’s own Act places agricultural and food-safety statutes among the law it administers at the border, and what remains with the inspection agency away from the border was not researched. And no figure of any kind appears — no seizure counts, no traveller volumes, no staffing.',
        },
        {
          kind: 'paragraph',
          text: 'Three other systems are now described the same way, and all four are set side by side in [who guards the border](/comparisons/who-guards-the-border) — where Canada is the only one whose border body is a body corporate with its own legal personality. The comparison is worth making from here because Canada is the one that puts the most into a single body. The [United States](/countries/united-states/border-and-customs) draws Canada’s ports-versus-between-the-ports line INSIDE one agency instead of between two organisations, and divides the immigration function across three agencies by statute. [Germany](/countries/germany/border-and-customs) divides differently again — the same statutory border-police tasks are exercised by two federal administrations at once, while deciding who may remain is not a federal question there at all. [Australia](/countries/australia/border-and-customs) goes further in one direction and the opposite way in another: one force holds customs, migration and maritime powers together, but biosecurity is kept entirely outside it, in the agriculture and health portfolios — the exact reverse of the arrangement described above, where the agricultural and food-safety statutes are program legislation this Agency administers.',
          claim: 'analysis',
          sources: ['ca-cbsa-act-s3-s5'],
        },
      ],
      uncertainty: [
        'The Canada–United States bilateral arrangements were not researched. The federal police’s own page refers to joint operations with United States law enforcement, and nothing about those arrangements is described here.',
        'The Canadian Coast Guard’s statutory position was not read. Its landing page states no enforcement role, which is weaker evidence than a statute would be, and this page treats it as a fact about the page rather than about the law.',
        'The Canadian Food Inspection Agency was not researched. The border agency’s Act places agricultural and food-safety statutes among its program legislation, which settles who administers them at the border and nothing about the division away from it.',
        'Provincial and territorial roles, and the position of Indigenous governments whose territories the international border crosses, were not researched and are not described.',
        'No statistical claim of any kind is made. Seizure counts, traveller volumes and staffing are restricted claims on this platform, and no dated statistical source was obtained for any of them.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Canada',
      summary:
        'One statutory commission for one police force, with civilian composition written into the Act rather than left to appointment practice. Every province with its own police has its own oversight bodies, and those are not described here.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ca-rcmp-act-part-vi-crcc'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'This page is about the RCMP, and much Canadian policing is not the RCMP',
          text: 'Ontario, Quebec and the municipalities with their own services are policed by forces the federal Parliament does not legislate for, and each has its own complaints and special-investigations bodies established under provincial law. None of those was researched for this page. What is described here is the commission Parliament created for the Royal Canadian Mounted Police, and it reaches no other force.',
        },
        {
          kind: 'paragraph',
          text: 'Canada’s federal answer is a single body with a single subject, and the Act that creates it is unusually explicit about what that body must be made of. Rather than describing the commission as civilian and leaving membership to whoever appoints it, Parliament wrote the exclusion into the statute. That is the fact most worth carrying away from this page, because it is the difference between a practice that can change quietly and a requirement that cannot.',
          claim: 'analysis',
          sources: ['ca-rcmp-act-part-vi-crcc'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Establishment — s. 45.29(1)',
              description:
                '“The Civilian Review and Complaints Commission for the Royal Canadian Mounted Police is established, consisting of a Chairperson and not more than four other members”. A statutory body with a statutory ceiling on its size.',
            },
            {
              term: 'Who may not sit — s. 45.29(2)',
              description:
                'A person is not eligible to be a member of the Commission if that person “is a member or former member” — the Act excludes not only serving RCMP members but those who once were — or is not a Canadian citizen or a permanent resident. Civilian composition is therefore a legislated requirement.',
            },
            {
              term: 'Powers — s. 45.33',
              description:
                '“The Commission shall exercise or perform the powers, duties and functions that are assigned to it by this Act.” The powers are those the Act gives and no others, which is worth stating rather than assuming: this is a body of enumerated functions.',
            },
            {
              term: 'Review on its own initiative — s. 45.34(1)',
              description:
                'For the purpose of ensuring that the activities of the Force are carried out in accordance with the Act, the Witness Protection Program Act, any regulations or ministerial directions made under them, or any policy, procedure or guideline relating to the operation of the Force, the Commission may — “on the request of the Minister or on its own initiative” — conduct a review of specified activities of the Force. The power to start without being asked is the one that distinguishes a reviewing body from a complaints desk.',
            },
            {
              term: 'Service standards — s. 45.37',
              description:
                'The Commission must establish, and make public, service standards for the time limits within which it deals with complaints. A duty to publish its own timeliness commitments is itself a form of accountability, and it is in the statute rather than in policy.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Two powers, and they answer different questions',
          text: 'Section 45.34 gives a power to review activities of the Force against the rules the Force is meant to follow; section 45.37 assumes a complaints function with published time limits. Complaints handling answers “what happened to this person”. Activity review answers “is the Force doing this lawfully at all”, and it can be started by the Commission itself. A body with only the first is reactive by construction; the Canadian statute gives both.',
        },
        {
          kind: 'paragraph',
          text: 'The limit is equally worth stating. This is one commission, created by federal statute, for one police force. In a country where policing is delivered by the RCMP under contract in some provinces and by provincial or municipal forces in others, a reader’s question about a particular officer may fall entirely outside it — and which side of the line they fall on depends on where they are.',
          claim: 'analysis',
          sources: ['ca-rcmp-act-part-vi-crcc'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'Provincial and municipal oversight bodies were not researched. Each province with its own police has its own complaints and special-investigations arrangements, established under provincial law, and none of them is described here.',
        'The Commission’s own pages could not be read. crcc-ccetp.gc.ca presented a certificate that would not verify to an automated request, so everything here comes from the statute rather than from the Commission’s account of itself. No certificate check was disabled and no bot protection was bypassed.',
        'The complaints procedure itself was not described. Part VI contains the process for making, investigating and reviewing a complaint; the sections read for this page establish the Commission, its eligibility rule, its review power and its duty to publish service standards, and not the procedure.',
        'No claim is made about how many complaints the Commission receives, how it decides them, or what effect its findings have. Those need sources of a different kind.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Canada',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        "Canadian institutional history — Confederation, the development of the RCMP from the North-West Mounted Police, and above all the justice system's relationship with Indigenous peoples, including the residential-school system and its findings — cannot be written responsibly from general knowledge and requires careful, well-sourced treatment not undertaken here.",
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Canada',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established here — the Constitution Act 1867, the Charter (1982), and the current Police Service Agreements (2012–2032) — are only a beginning; a responsible timeline needs primary sources for each entry, which were not gathered.',
    },
  ],
};
