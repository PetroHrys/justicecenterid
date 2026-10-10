import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Australia dossier — the second, independent test of contract policing.
 *
 * Research date: every institutional fact was checked against its cited source on 2026-07-26.
 *
 * Source access: the Australian Constitution was read verbatim from the official Parliament of
 * Australia consolidated PDF; the AFP's ACT-Policing arrangement from the AFP's own page; the
 * prisoner statistic from the ABS release; the Northern Territory Police from its own page. The
 * Federal Register of Legislation (legislation.gov.au) and some agency sites serve their body
 * text through a single-page application or block automated fetching; where a fact rests on such
 * a page it was obtained by search retrieval of the official page and is stated as sourced, not
 * quoted verbatim.
 *
 * Two things define this dossier:
 *
 *  1. STATE CRIMINAL LAW. Unlike Canada, Australia has no national criminal code. The Commonwealth
 *     has only enumerated powers (Constitution s.51); the residue is the States' (s.107); so each
 *     state and territory writes its own criminal law — the United States pattern.
 *
 *  2. CONTRACT POLICING, AGAIN. The Australian Capital Territory runs no police of its own — the
 *     Commonwealth AFP delivers its community policing under an arrangement — while the Northern
 *     Territory runs its own force. This is the second country, in a second federation, to show
 *     the contract-policing pattern the Canada pilot named `contracted`.
 */

/**
 * The pilot's restricted claim — a national point-in-time prisoner count.
 *
 * Australian prisons are run by the states and territories (there is no Commonwealth prison
 * system), so the national figure is an aggregate of those systems. The ABS publishes a clean
 * point-in-time census with the sentenced/unsentenced split, which is what makes it publishable.
 */
const AUSTRALIA_PRISONERS: RestrictedClaim = {
  id: 'au-prisoners-2025',
  category: 'detention-capacity',
  statement:
    'At 30 June 2025 there were 46,998 adult prisoners in custody in Australia, of whom 27,051 were sentenced and 19,850 were unsentenced (on remand, awaiting the outcome of their case).',
  claimType: 'fact',
  sources: ['au-abs-prisoners'],
  sourceScope:
    'Australian Bureau of Statistics, "Prisoners in Australia, 2025", a point-in-time census of adults in the custody of the state and territory corrective-services agencies as at 30 June 2025: 46,998 total; 27,051 sentenced; 19,850 unsentenced (remand).',
  jurisdiction: 'AU',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2025-06-30',
  limitation:
    'A national aggregate of the separately administered state and territory prison systems — there is no Commonwealth prison system, and Commonwealth offenders are held in state and territory facilities — so it describes no jurisdiction individually. It is a single-day census (30 June 2025), not an average over the year, and it counts adults only, not youth. "Unsentenced" means people held on remand who have not been convicted or sentenced. The figure supports no comparison with any other country and no inference about crime, effectiveness or conditions.',
};

export const AUSTRALIA: CountryDossier = {
  countryCode: 'AU',
  slug: 'australia',
  name: 'Australia',
  officialName: 'Commonwealth of Australia',
  summary:
    'Australia is a federation in which the states retain residual power and write their own criminal law — there is no national criminal code. Its distinctive feature for this platform is a second instance of contract policing: the Australian Capital Territory runs no police of its own, and the Commonwealth Australian Federal Police delivers its community policing under an arrangement, while the Northern Territory runs its own force.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-10-10',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['au', 'au-nsw', 'au-act', 'au-nt'],
  sources: ['au-constitution'],
  uncertainty: [
    'The Federal Register of Legislation and some agency sites serve their text through a single-page application or block automated access; facts resting on those pages were read from a search-engine copy of the official page and are stated as sourced rather than quoted verbatim.',
    'Institutional history has not been researched to the required standard and is not described. Forensic science, the border and external oversight have pages of their own, each with its own limits.',
    "No individual state or territory has been researched beyond the constitutional and arrangement structure; New South Wales, the ACT and the Northern Territory appear as jurisdiction samples. The justice system's relationship with Aboriginal and Torres Strait Islander peoples is a major subject not treated here.",
  ],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'The states write the criminal law',
      text: 'Australia is a federation, and on the axis that matters most here it is the opposite of Canada. The Commonwealth Parliament has only the enumerated powers the Constitution gives it (s.51), and there is no general criminal-law power among them; the powers not given to the Commonwealth are RETAINED by the states (s.107). So there is no national criminal code — each state and territory writes its own criminal law, with Commonwealth criminal offences confined to federal matters. This is the United States pattern, and it runs through everything: state police, state courts, state prosecutors, state prisons.',
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title: 'Contract policing, in a second country',
      text: "Australia is the second country on this site to show contract policing — a jurisdiction that is responsible for policing but has it delivered by an institution of another order of government. Every state, and the Northern Territory, runs its own police force. The exception is the Australian Capital Territory, which runs no police of its own: the Commonwealth Australian Federal Police delivers ACT community policing — through its 'ACT Policing' unit — 'on behalf of the ACT Government' under a purchase arrangement. It is the same shape as Canada's RCMP contract policing, in a differently built federation, which is why this site records the ACT's policing with the same value (`contracted`) and the Northern Territory's as its own.",
    },
    {
      kind: 'paragraph',
      text: "The institutions come in Commonwealth and state/territory pairs. Policing is the Commonwealth AFP alongside the state and territory forces. Prosecution is the Commonwealth Director of Public Prosecutions alongside the state and territory DPPs. The courts run in a federal system — the High Court of Australia, the Federal Court — alongside each state and territory's own courts, which also exercise federal jurisdiction. And corrections are run entirely by the states and territories; there is no Commonwealth prison system. The module pages take each in turn.",
      claim: 'fact',
      sources: ['au-constitution'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Australia',
      summary:
        'A federation in which the Commonwealth has only enumerated powers, the states retain the residue, and — with no national criminal code — each state and territory writes its own criminal law.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['au-constitution'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Australia is a federation under the Commonwealth of Australia Constitution Act, which took effect on 1 January 1901. The Commonwealth (federal) Parliament has only the legislative powers the Constitution enumerates: section 51 gives it "power to make laws for the peace, order, and good government of the Commonwealth with respect to" a list of subject matters. Criminal law is not among them as a general head.',
          claim: 'fact',
          sources: ['au-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Residual power sits with the states — the opposite of Canada',
          text: 'Because the Commonwealth’s powers are enumerated, everything else remains with the states. Section 107 provides that every power of a colony that became a state “shall, unless it is by this Constitution exclusively vested in the Parliament of the Commonwealth or withdrawn from the Parliament of the State, continue”. So the residual power is the states’, not the Commonwealth’s — the United States model, and the inverse of Canada, where the residual power is federal and one Criminal Code covers the country. In Australia there is no national criminal code: each state and territory has its own criminal law, and the Commonwealth Criminal Code applies only to offences against Commonwealth law.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Enumerated Commonwealth power',
              description:
                'The Commonwealth may legislate only on the subjects section 51 lists (and a few others). Where a valid state law is inconsistent with a valid Commonwealth law, section 109 makes the Commonwealth law prevail to the extent of the inconsistency — the mechanism that resolves overlap.',
            },
            {
              term: 'States and territories',
              description:
                'The six states have their powers saved by the Constitution (s.107). The territories are different: the Australian Capital Territory and the Northern Territory are self-governing under Commonwealth statutes (the ACT Self-Government Act 1988 and the NT Self-Government Act 1978), which the Commonwealth Parliament can amend — so their self-government is conferred, not constitutionally entrenched.',
            },
            {
              term: 'Courts borrowed for federal work',
              description:
                'The Commonwealth did not build a full parallel court system. Section 77(iii) lets it invest a state court with federal jurisdiction, so state and territory courts hear much federal work alongside their own — the "autochthonous expedient".',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: 'This page states the constitutional division of powers. It does not resolve the extensive case law on the reach of Commonwealth power, nor describe the human-rights framework, which in Australia rests on statute and the common law rather than a constitutional bill of rights.',
        },
      ],
      uncertainty: [
        'Constitutional provisions are cited from the official consolidated text; the extensive case law on the division of powers is not described.',
        'Australia has no single constitutional charter of rights; the criminal-justice rights framework was not researched and is not described.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Australia',
      summary:
        'State and territory police forces, the Commonwealth AFP, and the contract-policing exception — the ACT, policed by the AFP under arrangement, against the Northern Territory, which runs its own force.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['au-afp-act', 'au-afp-actpolicing', 'au-nt-police', 'au-constitution'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Most policing in Australia is done by the states and territories, each of which runs its own police force — for example the New South Wales Police Force and Victoria Police. Alongside them, the Australian Federal Police is the Commonwealth police, established under the Australian Federal Police Act 1979, and enforces Commonwealth criminal law and national security matters across the country.',
          claim: 'fact',
          sources: ['au-afp-act', 'au-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The ACT is policed by the AFP — the contract-policing case',
          text: 'One jurisdiction runs no police of its own. The Australian Capital Territory\'s community policing is delivered by the Australian Federal Police: in the AFP\'s own words, "ACT Policing is the community policing arm of the AFP", providing policing services to the Territory "on behalf of the ACT Government". The statutory hook is the AFP Act 1979, which makes providing police services in relation to the ACT a function of the AFP, arranged between the Commonwealth and the ACT. The ACT government directs and funds that policing through a purchase arrangement, but the officers are AFP members and ACT Policing is an AFP unit — the ACT does not own a force. That is why this site records the ACT\'s policing as `contracted`, the same value it uses for Canada\'s RCMP contract provinces.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'The Northern Territory is the contrast',
          text: 'The Northern Territory, though it is a self-governing territory like the ACT, runs its OWN police — the Northern Territory Police Force — under its own legislation. So two territories with the same constitutional footing differ on exactly one point: the ACT procures its policing from the Commonwealth, the Northern Territory does not. That difference is the whole reason the `contracted` value exists: it distinguishes a jurisdiction that owns its police from one that arranges for another order of government to deliver them.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes which body polices which jurisdiction and the constitutional and contractual structure behind it. It does not describe deployment, tactics, surveillance capability, operational procedure, or anything that would help a person anticipate, frustrate or evade the police, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Australian Federal Police](/police-organisations/australian-federal-police), [Victoria Police](/police-organisations/victoria-police), [Northern Territory Police Force](/police-organisations/northern-territory-police-force), [Tasmania Police](/police-organisations/tasmania-police). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The precise terms of the ACT policing arrangement (the Policing Arrangement and the periodically renegotiated Purchase Agreement) were not read from the agreements themselves and are described in general terms.',
        'The internal organisation of the AFP and the individual state and territory forces has not been researched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Australia',
      summary:
        "The High Court of Australia and the federal courts alongside each state and territory's own courts, which also exercise federal jurisdiction.",
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['au-hcourt', 'au-constitution'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'At the apex of the Australian system is the High Court of Australia, established under Chapter III of the Constitution. It interprets and applies Australian law, decides cases including challenges to the constitutional validity of laws, and hears appeals by special leave from federal, state and territory courts — the final court of appeal and the final interpreter of the Constitution.',
          claim: 'fact',
          sources: ['au-hcourt', 'au-constitution'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'The federal courts',
              description:
                'Below the High Court, the Federal Court of Australia and the Federal Circuit and Family Court of Australia handle matters under federal law. The judicial power of the Commonwealth is vested by section 71 in the High Court and the other federal courts.',
            },
            {
              term: 'State and territory courts',
              description:
                "Each state and territory has its own court system — a Supreme Court and lower courts — which hears the great majority of criminal matters under that jurisdiction's own law.",
            },
            {
              term: 'State courts doing federal work',
              description:
                'Rather than build a full parallel system, the Commonwealth invests state courts with federal jurisdiction (s.77(iii)), so a state court may decide a federal matter. This is a defining feature of the Australian judicature.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction of each court, the appeal routes, and the composition and appointment of the courts have not been researched from the primary sources beyond the constitutional outline and are not described.',
        },
      ],
      uncertainty: [
        'The jurisdictional boundaries between the federal and state court systems are stated only structurally.',
        'No individual state or territory court system has been researched.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Australia',
      summary:
        "A split prosecution service — the Commonwealth Director of Public Prosecutions for offences against Commonwealth law, and each state and territory's own DPP for offences against its law.",
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['au-cdpp', 'au-constitution'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: "Prosecution in Australia is split along the same line as the law itself. The Commonwealth Director of Public Prosecutions (CDPP) prosecutes offences against Commonwealth law. Offences against the law of a state or territory — which, criminal law being largely a state matter, is most crime — are prosecuted by that state or territory's own Director of Public Prosecutions.",
          claim: 'fact',
          sources: ['au-cdpp'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'One prosecutor per body of law',
          text: 'The logic is simple and follows the division of legislative power: whoever made the law that was broken provides the prosecutor. Because there is no national criminal code, the everyday work of criminal prosecution is done by the state and territory DPPs, while the Commonwealth DPP handles federal offences — fraud against the Commonwealth, drug importation, terrorism, and the like. This page states that allocation; it does not characterise the independence of any of these offices, which was not researched.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: 'This page states which prosecutor handles which offences. It does not describe the relationship between the Commonwealth Attorney-General and the CDPP, or the independence and discretion of the state and territory DPPs, which were not researched from primary sources.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The individual state and territory DPPs are named collectively; none has been researched.',
        'The handling of matters that straddle Commonwealth and state law is not described in detail.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Australia',
      summary:
        'Who investigates — the state and territory police for offences against their own law, the AFP for Commonwealth offences — feeding a prosecution decision that follows the same split.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['au-afp-act', 'au-cdpp', 'au-constitution'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: "Criminal investigation in Australia follows the division of the law. Offences against state or territory law — most crime — are investigated by that jurisdiction's police force (or, in the ACT, by the AFP delivering ACT policing). Offences against Commonwealth law are investigated by the Australian Federal Police. The investigation then feeds the matching prosecutor: the state or territory DPP, or the Commonwealth DPP.",
          claim: 'fact',
          sources: ['au-constitution', 'au-afp-act'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Investigation and prosecution, kept separate',
          text: 'As in the other common-law countries on this site, the body that investigates is separate from the body that decides to prosecute: police investigate and assemble the brief, and the relevant Director of Public Prosecutions decides whether and how to prosecute. This page describes that allocation of responsibility; the framing is ours, grounded in the constitutional division and the official descriptions of the prosecuting authorities.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who investigates which offences and who prosecutes them. It does not describe investigative techniques, surveillance, interrogation or detention practice, or forensic methods, and nothing here would help a person anticipate, frustrate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The rules on arrest, detention and the authorisation of investigative measures have not been researched and are not described.',
        'The coordination between the AFP and the state and territory forces on cross-jurisdictional matters is not described.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Australia',
      summary:
        'A prison system run entirely by the states and territories — there is no Commonwealth prison — with a national point-in-time count in which unsentenced remand is a large share.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['au-abs-prisoners', 'au-constitution'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [AUSTRALIA_PRISONERS],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Corrections in Australia are run entirely by the states and territories: each has its own corrective-services agency that operates its prisons. There is no Commonwealth prison system — people convicted of Commonwealth offences serve their sentences in state and territory facilities. So a national prison figure is an aggregate of these separate systems, not a single Commonwealth-run one.',
          claim: 'fact',
          sources: ['au-abs-prisoners', 'au-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The prisoner count, stated with its limits',
          text: 'The Australian Bureau of Statistics records that at 30 June 2025 there were 46,998 adult prisoners in custody in Australia, of whom 27,051 were sentenced and 19,850 were unsentenced — that is, held on remand, awaiting the outcome of their case. Three qualifications travel with the figure: it aggregates the separately run state and territory systems and describes none individually; it is a single-day census, not an average over the year; and it counts adults only. The large unsentenced share is the notable, well-sourced fact. The figure supports no comparison with any other country.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The individual state and territory prison systems, community corrections and parole, youth detention, and — a major and sensitive subject — the over-representation of Aboriginal and Torres Strait Islander people in custody have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'No individual state or territory prison system is described; the figure is a national aggregate.',
        'The over-representation of Aboriginal and Torres Strait Islander people in the prison population is a major documented issue not researched or presented here.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Australia',
      summary:
        'Every source used for the Australia pages, what each supports, and how it was accessed.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'au-constitution',
        'au-afp-act',
        'au-afp-actpolicing',
        'au-hcourt',
        'au-cdpp',
        'au-nt-police',
        'au-abs-prisoners',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Australia pages rest on seven sources: the Australian Constitution; the Australian Federal Police Act 1979; the AFP's ACT-Policing page; the High Court of Australia; the Commonwealth Director of Public Prosecutions; the Northern Territory Police Force; and the Australian Bureau of Statistics prisoner census. Each was read or retrieved and confirmed on 26 July 2026.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'How these sources were accessed',
          text: 'The Constitution was read verbatim from the official Parliament of Australia consolidated PDF, the AFP ACT-Policing page and the Northern Territory Police page directly, and the prisoner figures from the ABS release. The Federal Register of Legislation and some agency sites (the CDPP) serve their body text through a single-page application or block automated access; facts resting on those pages were read from a search-engine copy of the official page and are stated as sourced, with no verbatim quotation attributed to a page not read in full.',
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/australia-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Australia',
      summary:
        'A Commonwealth forensic command supporting the Australian Capital Territory, national and international policing — and not the states, which do most of Australia’s policing.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['au-afp-forensics-command'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Commonwealth only, in a country where the states run the police',
          text: 'Each state and territory has its own police force, and the forensic arrangements serving those forces were not researched and are not described here. What this page covers is the Australian Federal Police’s own forensic command. On the axis that decides whose page a reader needs, this is the smaller half.',
        },
        {
          kind: 'paragraph',
          text: 'The Australian Federal Police states that "Forensics Command members support Australian Capital Territory, national and international policing". Those three are the whole of what the page claims, and the states are not among them — which follows from the constitutional position described on Australia’s other pages, where the general police power stayed with the states at federation.',
          claim: 'fact',
          sources: ['au-afp-forensics-command'],
        },
        {
          kind: 'paragraph',
          text: 'The disciplines the command names are broad: crime scene investigation; firearms identification and armoury services; biological and chemical criminalistics; identification sciences including fingerprint and facial identification; document sciences; imagery and geomatics; digital forensics; audio and video analysis; bomb or hazardous scene examination; disaster victim identification; weapons and technical intelligence; forensic intelligence; and forensic drug intelligence.',
          claim: 'fact',
          sources: ['au-afp-forensics-command'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'This page rests on a recruitment page, and says so',
          text: 'The only reachable institutional statement was in the force’s recruitment section; the page describing what the AFP does answered HTTP 403 to an automated request, and no bot protection was bypassed. So this page establishes what the command covers and which disciplines it holds, and nothing about its legal basis, its governance, or its accreditation. The page names no facility locations and none is claimed here.',
        },
      ],
      uncertainty: [
        'The forensic arrangements of the state and territory police forces were not researched, and they do the great majority of Australian policing.',
        'This page rests on a recruitment page. The force’s own "what we do" section answered HTTP 403 to an automated request and no bot protection was bypassed.',
        'Accreditation, quality standards and the command’s legal basis were not established.',
        'How a defence obtains an independent forensic examination in Australia was not researched, and nothing here says what any technique can establish.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and biosecurity in Australia',
      summary:
        'A border force inside a department rather than beside it, holding customs, immigration and maritime powers together — and biosecurity kept entirely outside it, in two other portfolios.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'au-abf-act-2015',
        'au-migration-act-1958-authorised-system',
        'au-biosecurity-act-2015',
        'au-customs-act-1901-officer',
        'au-migration-act-1958-officer',
        'au-maritime-powers-act-2013-s104',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Written from the statutes, because both agency sites are empty',
          text: 'abf.gov.au and homeaffairs.gov.au each answer an automated request with over a megabyte of HTML containing roughly fifteen hundred characters of visible text — navigation, a language picker, an acknowledgement of country, and an empty "Page Content" slot. That is a client-rendered site rather than a refusal, and no bot protection was bypassed. So nothing either body says about itself is used here. Everything below comes from the Acts, which state what these bodies are, what they are for, and who may act under them — and cannot state what they do.',
        },
        {
          kind: 'paragraph',
          text: 'The border force is inside the department, not beside it. The simplified outline of the Australian Border Force Act 2015 opens: "There is an Australian Border Force within the Department." That single preposition is the structural fact. Canada’s border agency is a body corporate with its own legal personality; the United States establishes its border agency in a department as an agency; Australia places the Force within the Department itself.',
          claim: 'fact',
          sources: ['au-abf-act-2015'],
        },
        {
          kind: 'paragraph',
          text: 'One body holds the powers that other systems divide. The same outline records that the Commissioner and the public servants in the Force "are able to exercise powers under the Customs Act 1901, the Migration Act 1958, the Maritime Powers Act 2013 and other Commonwealth laws". Customs, immigration and the maritime domain are exercised by one force under three statutes — where the United States divides immigration across three agencies and gives the sea to a separate service, and Canada puts the ground between the ports with its federal police.',
          claim: 'fact',
          sources: ['au-abf-act-2015'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Two authorities directing the same people',
          text: 'Section 9(2) gives the Commissioner, "under the Minister, the control of the operations of the Australian Border Force". The outline of the same Act also records that the Secretary may give directions to Immigration and Border Protection workers to do with the administration and control of the Department. Operations run to the Commissioner; departmental administration runs to the Secretary; and the workers are the same workers. That is what "within the Department" costs, and it is a consequence a reader from a body-corporate system would not expect.',
        },
        {
          kind: 'paragraph',
          text: 'Biosecurity is the mirror image of the Canadian arrangement, and it is the sharpest contrast this platform holds on the subject. The Biosecurity Act 2015 runs entirely through two other portfolios: it defines the "Agriculture Department" as "the Department administered by the Agriculture Minister", and its provisions speak throughout of the Agriculture Minister or the Health Minister, the Agriculture Secretary or the Health Secretary, the Director of Biosecurity or the Director of Human Biosecurity, and employees of the Agriculture Department or the Health Department. Neither the Border Force nor the Home Affairs portfolio appears in that scheme.',
          claim: 'fact',
          sources: ['au-biosecurity-act-2015'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The same question, answered in opposite directions',
          text: 'Every system described here is set side by side in [who guards the border](/comparisons/who-guards-the-border), where Australia is the only one whose biosecurity sits entirely outside the border portfolio. Two Commonwealth systems, one question: does the body that checks your passport also check what you are carrying for pests and disease? [Canada](/countries/canada/border-and-customs) says yes by statute — the Canada Border Services Agency Act defines the agricultural and food-safety statutes as program legislation the Agency administers. Australia says no, just as squarely: biosecurity is administered by Agriculture and Health, and the Force exercises customs, migration and maritime powers instead. Neither is the natural arrangement; both are choices, made in writing, and visible only because both Acts were read. The [United States](/countries/united-states/border-and-customs) answers a different question again — it keeps its ports and the ground between them in one agency, as Australia does, and then divides the immigration function across three. [Germany](/countries/germany/border-and-customs) reverses the biosecurity comparison once more: there it is the immigration administration rather than biosecurity that sits outside the border bodies, with the Länder.',
        },
        {
          kind: 'paragraph',
          text: 'The three Acts the Force’s own Act names have now been read, and they do not define their actors as the Force. Under s. 104(1) of the Maritime Powers Act 2013, "Each of the following is a maritime officer: (a) a member of the Australian Defence Force; (b) an officer of Customs (within the meaning of the Customs Act 1901); (c) a member or special member of the Australian Federal Police; (d) a person appointed as a maritime officer by the Minister." The Border Force is not on that list; its connection runs through limb (b).',
          claim: 'fact',
          sources: ['au-maritime-powers-act-2013-s104'],
        },
        {
          kind: 'paragraph',
          text: 'Limb (b) leads to a departmental definition rather than a Force one. Under the Customs Act 1901, an "officer of Customs" is the Secretary of the Department, the Australian Border Force Commissioner — expressly named, including in the capacity of Comptroller-General of Customs — an APS employee in the Department, or a person authorised under the Act either generally or for a particular provision. The Migration Act 1958 draws its own category the same way: an "officer" there is an officer of the Department, a person who is an officer for the purposes of the Customs Act, or an AFP protective service officer, with the Minister able to exclude named people from each limb.',
          claim: 'fact',
          sources: ['au-customs-act-1901-officer', 'au-migration-act-1958-officer'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Being in the Force and holding a power are different questions',
          text: 'Three statutes, three categories, and none of them is "a member of the Australian Border Force". The Force\u2019s own Act says its Commissioner and its public servants are able to exercise powers under these laws; the laws themselves speak of departmental employees, named office-holders, Defence members, police, and people the Minister appoints or authorises. The sets overlap and are not the same. On top of that, a maritime officer appointed by the Minister may be appointed for one specified law only, and the appointment "may limit the exercise of powers by the person as a maritime officer" — so even within one category the powers are not uniform. A reader who takes "the Border Force has maritime powers" to mean every officer holds every power would be wrong twice over.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Clearance may be performed by a system, not only by a person',
          text: 'The Migration Act defines a "clearance authority" as "(a) a clearance officer; or (b) an authorised system", and a clearance officer as "an officer, or other person, authorised by the Minister to perform duties for the purposes of this Division". So the statute contemplates immigration clearance being carried out by an automated system as well as by a person \u2014 and it says what such a system is, which is the subject of the rest of this section.',
        },
        {
          kind: 'paragraph',
          text: 'The Act defines the term rather than naming a thing. Section 5(1): "authorised system, when used in a provision of this Act, means an automated system authorised in writing by the Minister or the Secretary for the purposes of that provision." Three things follow from that sentence and nothing else does. The system is AUTOMATED. It is authorised IN WRITING, by one of two named office-holders \u2014 section 5(1B) confirms that "the Minister or the Secretary has the power to give authorisations as provided by the definition of authorised system". And the authorisation is FOR THE PURPOSES OF THAT PROVISION, so "authorised system" is not the name of a single system but a status a system can hold for one provision at a time.',
          claim: 'fact',
          sources: ['au-migration-act-1958-authorised-system'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'What the Act provides for, and what it does not tell you',
          text: 'A statute that provides for something is not evidence that the thing exists. The Act creates a POWER to authorise an automated system in writing; whether that power has ever been exercised, for which provisions, and over what, is settled by the written authorisations rather than by the Act, and none was read. So this page establishes that Australian law makes room for automated immigration clearance and does NOT establish that any system has been authorised, that any is in use, or that any particular arrangement at an Australian airport is one. The Act also says nothing about how such a system works, and nothing here should be read as describing any technique, any technology, or anything protecting one.',
        },
        {
          kind: 'paragraph',
          text: 'What a provision may ask the system to do is set out where the provision is. Under section 166(1) a person entering Australia must present evidence of identity to a clearance authority, provide required information, and \u2014 "if under paragraph (a) the person presents evidence to an authorised system" \u2014 "provide to the authorised system a photograph or other image of the person\u2019s face". Section 5BB then supplies the legal effect: where a provision requires a person to provide an image to an authorised system and the system collects it, "the person is taken to provide" it. The deeming matters because the obligation is the person\u2019s and the act is the system\u2019s, and without the provision the two would not meet.',
          claim: 'fact',
          sources: ['au-migration-act-1958-authorised-system'],
        },
        {
          kind: 'paragraph',
          text: 'The route is bounded, and a person keeps the way back to a human being. Section 166(2) is headed "Who may use an authorised system" and permits that route only if "the person holds an eligible passport", and only if a clearance officer has not required the person to present evidence to a clearance officer instead \u2014 or, where no such requirement was made, only if "a clearance officer determines that the person has complied". Section 172(2) then puts the two in the same sentence as alternatives: a person is in immigration clearance if the person "is with an officer or at an authorised system". And what completes clearance is permission: under section 172(1) a person is immigration cleared only on leaving the port "with the permission of a clearance authority", which the definition makes either the officer or the system.',
          claim: 'fact',
          sources: ['au-migration-act-1958-authorised-system'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Two different automation provisions, which the Act keeps apart',
          text: 'The Migration Act contains a second and unrelated mechanism, and conflating them would misdescribe both. Section 495A lets the Minister arrange for the use, UNDER THE MINISTER\u2019S CONTROL, of computer programs to make decisions under what the section calls the designated migration law \u2014 and section 495A(2) deems the MINISTER to have made any decision so made. Section 495B then lets the Minister substitute a more favourable decision where a certificate states that the program "was not functioning correctly". That is a decision-making arrangement attributed to a minister. An authorised system under section 5(1) is something a person presents a passport to. One concerns who is treated as having decided; the other concerns who is treated as having been presented to. This page establishes that both exist in the same Act and that they are different provisions doing different work.',
        },
        {
          kind: 'paragraph',
          text: 'One dimension present in many systems does not apply here. Australia is in no customs union, no common travel area and no shared external-border regime of the kind that would make part of its border somebody else’s to administer. Its bilateral arrangements, including the trans-Tasman travel arrangement with New Zealand, were not researched and nothing on this page rests on them.',
          claim: 'fact',
          sources: ['au-abf-act-2015'],
        },
      ],
      uncertainty: [
        'WHETHER ANY AUTHORISED SYSTEM EXISTS IS NOT ESTABLISHED. The Act creates a power to authorise an automated system in writing; no written authorisation was read, so nothing here says that the power has been exercised, for which provisions, or over what.',
        'No named system, product, gate or arrangement at any Australian airport or seaport is identified with the statutory term, and none is described. A reader who matches the words on this page to something they have walked through is making that connection themselves.',
        'How an authorised system operates was not researched and is deliberately not described. Nothing here establishes any technique, any technology, any use of biometric or facial data beyond the words of the provisions quoted, or anything protecting such a system.',
        'What an eligible passport is under section 175A was not read. Section 166(2) conditions the route on holding one; which passports qualify, and who determines it, are not established here.',
        'Nothing either agency says about itself is used. abf.gov.au and homeaffairs.gov.au serve client-rendered shells with no page content to an automated request, and no bot protection was bypassed.',
        'What the powers under those three Acts ARE is still not established. Each Act was read for who may exercise powers under it, not for what the powers do, and nothing on this page describes a power.',
        'Whether a particular person is an authorised officer of Customs under s. 4(1)(d) or (f), or a maritime officer appointed under s. 104(1)(d), is a matter of individual authorisation that no statute settles and this page does not claim.',
        'Who the Director of Biosecurity and the Director of Human Biosecurity actually are is fixed by sections 540 and 544 of the Biosecurity Act, which fall outside the part of the document that was fetched. This page establishes the portfolios, not the officeholders.',
        'The Australian Federal Police’s role at the border, and any joint maritime command, were not researched. The Force’s maritime powers are stated from its own Act; whether another body operates alongside it at sea is not established here.',
        'Nothing on this page describes enforcement practice, detention, visa decisions, or how any power is exercised against a person. That is deliberate and permanent for this platform, not a gap awaiting research.',
        'The state and territory dimension was not researched. Border and customs functions here are Commonwealth ones, but nothing read establishes that no state body has a role.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Australia',
      summary:
        'Two Commonwealth offices with jurisdictions defined in opposite ways — an ombudsman bounded by which bodies it may look at, and an anti-corruption commission bounded by whose conduct it concerns. State and territory oversight is not described here.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['au-ombudsman-act-1976-s4-5', 'au-nacc-act-2022'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title:
            'This page describes the Commonwealth level, and Australian police are not federal',
          text: 'Each State and Territory has its own police force and its own oversight and anti-corruption bodies, established under its own law, and none of those was researched for this page. What is described here is what Commonwealth statute establishes for Commonwealth bodies. A reader wanting to know how a complaint about a State police officer is handled is reading the wrong page.',
        },
        {
          kind: 'paragraph',
          text: 'The two Commonwealth offices are worth reading side by side because their jurisdictions are drawn along different axes, and the difference decides which one a given question belongs to. The Ombudsman is bounded by the BODY complained of. The anti-corruption commission is bounded by the CONDUCT complained of, and reaches the conduct of anyone at all so long as a public official is at the other end of it.',
          claim: 'analysis',
          sources: ['au-ombudsman-act-1976-s4-5', 'au-nacc-act-2022'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Commonwealth Ombudsman — Ombudsman Act 1976, ss. 4 and 5',
              description:
                'Section 4(1) provides that for the purposes of the Act there shall be “(a) a Commonwealth Ombudsman; and (b) at least one, and not more than 3, Deputy Commonwealth Ombudsmen”. Section 5(1) provides that the Ombudsman “shall investigate action, being action that relates to a matter of administration, taken … by a Department, or by a prescribed authority, and in respect of which a complaint has been made”, and “may, of his or her own motion, investigate any action” of the same kind. Two things follow. The office must act when a complaint arrives and may act when none has; and its reach is fixed by the words “a Department, or by a prescribed authority”, which are Commonwealth terms of art and are what confine the office to the Commonwealth.',
            },
            {
              term: 'National Anti-Corruption Commission — NACC Act 2022, ss. 8, 10 and 20',
              description:
                'Section 20 provides that “The National Anti-Corruption Commission (the NACC) is established by this section”. Section 10 provides that a public official is “(a) a parliamentarian; (b) a staff member of a Commonwealth agency; (c) a staff member of the NACC”, together with those acting as their deputies or delegates. Section 8(1) then defines corrupt conduct to include “any conduct of any person (whether or not a public official) that adversely affects, or that could adversely affect, either directly or indirectly … the honest or impartial exercise of any public official’s powers”, and further covers breach of public trust, abuse of office, and misuse of information acquired in an official capacity.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Whose conduct, not whose employer',
          text: 'The phrase that does the work in the anti-corruption statute is “any conduct of any person (whether or not a public official)”. A body defined by whom it employs cannot look at the private party who offered the inducement; a body defined by the conduct can, because the public official is the anchor at the far end rather than the subject at the near one. That is a different instrument from an ombudsman, and the two are routinely described together as though they did the same work.',
        },
        {
          kind: 'paragraph',
          text: 'Neither office is a police complaints body. The Ombudsman’s subject is administration and the commission’s is corrupt conduct, and the great majority of Australian policing is done by forces that neither reaches. What happens to a complaint about a particular officer in Australia depends on which State or Territory that officer serves in — and that question is answered by a statute this page has not read.',
          claim: 'analysis',
          sources: ['au-ombudsman-act-1976-s4-5'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'State and territory oversight was not researched. Each has its own police force, its own complaints arrangements and in most cases its own anti-corruption or integrity commission, and none of them is described here.',
        'The powers of neither office were established. The sections read constitute the Ombudsman and define the Commission’s jurisdiction; what either may compel during an investigation, and whether the Commission may hold public hearings, are in later provisions that were not read.',
        'Neither office’s own account of itself could be obtained. The Commission’s site did not respond to an automated request within sixty seconds on two attempts, and the Ombudsman’s site answered HTTP 403. No bot protection was bypassed, no proxy rotated, no browser spoofed. Everything here rests on the statutes.',
        'No claim is made about how often either office acts, what it has found, or with what effect. Those need dated sources of a different kind.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Australia',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        "Australian institutional history — colonisation, federation in 1901, and above all the justice system's treatment of Aboriginal and Torres Strait Islander peoples, including deaths in custody and the findings of royal commissions — cannot be written responsibly from general knowledge and requires careful, well-sourced treatment not undertaken here.",
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Australia',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established here — federation (1901), the AFP Act (1979), and the ACT and NT self-government Acts (1988 and 1978) — are only a beginning; a responsible timeline needs primary sources for each entry, which were not gathered.',
    },
  ],
};
