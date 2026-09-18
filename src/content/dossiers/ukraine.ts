import type { CountryDossier } from '../types';

/**
 * The Ukraine dossier — the first new state added after two were declined on access.
 *
 * ---------------------------------------------------------------------------
 * HOW IT WAS READ, AND WHY THAT IS THE POINT
 * ---------------------------------------------------------------------------
 * Two immediately preceding attempts ended in declines: one country's official hosts refused or
 * returned nothing, another's served empty shells. Ukraine looked like the same problem. The
 * Prosecutor General's Office answers 403, and the National Police returned 404 to the path tried.
 *
 * Neither mattered. What these pages needed was each body's CONSTITUTING STATUTE, and the Verkhovna
 * Rada's legislation portal publishes all of them — behind a client-rendered front that says the
 * text "is being formatted", with a `/print` route that serves the full consolidated text. That is
 * the third national portal in this programme found to have a static route behind a rendered one,
 * and the first where it was looked for before the country was written off.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS DOSSIER IS BUILT FROM
 * ---------------------------------------------------------------------------
 * Statutes, almost entirely: the Law on the Judiciary and the Status of Judges, the Law on the
 * National Police, the Law on the Prosecutor's Office, the Criminal Procedure Code, the Law on the
 * State Bureau of Investigation, and the Criminal Executive Code. One institution — the Supreme
 * Court — speaks for itself.
 *
 * That makes it unusually statute-heavy for this platform, and the consequence is stated on the
 * pages rather than hidden: these modules describe what the law constitutes, and almost nothing
 * about how any of it operates. Where an institution's own account was unobtainable, the page says
 * so instead of filling the gap from the statute and calling it a description.
 *
 * ---------------------------------------------------------------------------
 * LANGUAGE
 * ---------------------------------------------------------------------------
 * Ukrainian is authoritative. Every provision is quoted in Ukrainian; the English beside it is this
 * platform's own gloss and is never attributed to the legislator.
 *
 * ---------------------------------------------------------------------------
 * WHAT IS DELIBERATELY ABSENT
 * ---------------------------------------------------------------------------
 * No figure of any kind. No account of the effect of the war on the operation of courts, policing
 * or detention — that is a live, contested and rapidly changing subject, it would need sources of a
 * kind this platform has not gathered, and a page that described Ukrainian institutions as though
 * nothing had happened to them would be worse than one that says plainly it does not cover it.
 */
export const UKRAINE: CountryDossier = {
  countryCode: 'UA',
  slug: 'ukraine',
  name: 'Ukraine',
  officialName: 'Ukraine (Україна)',
  summary:
    'A unitary state with a three-level court system headed by one Supreme Court, a police service constituted as a central executive body, a prosecution service whose functions extend to supervising investigation and the execution of sentences, and a separate bureau constituted to investigate judges and law-enforcement officers.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-09-18',
  reviewedOn: '2026-09-18',
  factsVerifiedOn: '2026-09-18',
  jurisdictionIds: ['ua'],
  sources: ['ua-judiciary-act-1402', 'ua-supreme-court-about'],
  blocks: [
    {
      kind: 'callout',
      variant: 'scope',
      title: 'Ukraine as its statutes constitute it, and not as it operates',
      text: 'These pages are built almost entirely from the Acts that constitute each institution, because two of those institutions would not serve their own pages to an automated request. That establishes what each body is and what it is for. It establishes very little about how any of it works, and nothing at all about the effect of the war on the courts, the police or the prison system — a subject this platform has not gathered sources for and does not approximate.',
    },
  ],
  uncertainty: [
    'These pages describe what Ukrainian statutes constitute, and almost nothing about how those institutions operate. Two bodies’ own accounts of themselves could not be obtained: the Prosecutor General’s Office answers HTTP 403 to an automated request, and the National Police returned 404 to the path tried. No bot protection was bypassed, no proxy rotated, no browser spoofed.',
    'Nothing here describes the effect of the war on the operation of the courts, the police or the prison system. That subject is live, contested and changing, it needs sources of a kind this platform has not gathered, and it is not approximated here.',
    'No statistical claim of any kind is made. Prison population, capacity, staffing and crime levels are restricted categories on this platform and no dated statistical source was obtained for Ukraine.',
    'The Constitution was not read for these pages. Every institutional fact rests on the statute constituting the body, and the constitutional provisions on judicial power and the prosecution are cited nowhere here.',
    'Judicial appointment, discipline and governance were not researched. The High Council of Justice and the High Qualification Commission of Judges are not described.',
    'Forensic organisation, border and customs arrangements, institutional history and a timeline were not researched.',
  ],
  modules: [
    {
      moduleId: 'justice-system',
      title: 'The justice system of Ukraine',
      summary:
        'A unitary system whose courts run in three levels to a single Supreme Court, with a prosecution service that supervises investigation and sentence execution as well as bringing charges.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ua-judiciary-act-1402', 'ua-prosecution-act-1697', 'ua-police-act-580'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'These pages describe statutes, not operation',
          text: 'Almost everything here comes from the Act that constitutes each institution. That establishes what each body is and what it is for, and very little about how it works in practice. Two institutions’ own accounts of themselves could not be obtained. Nothing on these pages describes the effect of the war on any of these institutions, and no figure of any kind appears.',
        },
        {
          kind: 'paragraph',
          text: 'Ukraine is a unitary state and its justice institutions are national. The Law on the Judiciary and the Status of Judges provides that judicial power «здійснюється незалежними та безсторонніми судами, утвореними законом» — exercised by independent and impartial courts established by law — and that a court administering justice on the basis of the rule of law «забезпечує кожному право на справедливий суд».',
          claim: 'fact',
          sources: ['ua-judiciary-act-1402'],
        },
        {
          kind: 'paragraph',
          text: 'The prosecution service is constituted as a single system: «Прокуратура України становить єдину систему», exercising the functions the Constitution establishes. Its statutory functions reach considerably further than bringing charges, and that is the fact most likely to mislead a reader who maps the word onto a prosecution service they already know.',
          claim: 'fact',
          sources: ['ua-prosecution-act-1697'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The police are constituted to provide a service',
          text: 'The Law on the National Police defines the force as «центральний орган виконавчої влади» — a central executive body — and frames its whole task as «надання поліцейських послуг», the provision of policing services, in named spheres beginning with public safety and order and the protection of rights and freedoms. Whether a statute describes policing as the exercise of authority or as the provision of a service is a drafting choice that tends to reflect a reform programme. This platform records the choice and does not characterise what followed from it.',
        },
      ],
      uncertainty: [
        'The Constitution was not read. The constitutional provisions on judicial power and on the prosecution are cited nowhere on these pages, and every institutional fact rests on the constituting statute instead.',
        'Nothing here establishes how any of these institutions operates, how well, or under what conditions.',
        'The effect of the war on the justice system is not described and was not researched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Ukraine',
      summary:
        'Three levels — local courts, appellate courts, and one Supreme Court at the top of the whole system rather than separate supreme jurisdictions.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ua-judiciary-act-1402', 'ua-supreme-court-about'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Law on the Judiciary and the Status of Judges provides that «Систему судоустрою складають: 1) місцеві суди; 2) апеляційні суди; 3) Верховний Суд» — the court system consists of local courts, appellate courts, and the Supreme Court. Higher specialised courts operate within that framework for defined categories of case.',
          claim: 'fact',
          sources: ['ua-judiciary-act-1402'],
        },
        {
          kind: 'paragraph',
          text: 'The Supreme Court states its own position in the same terms: «Верховний Суд – це найвищий суд у системі судоустрою України» — the highest court in the system. One court at the top of the whole system is not the arrangement everywhere on this platform; several systems described here have separate supreme jurisdictions for ordinary, administrative or constitutional matters, and reading one pattern onto the other is the commonest way to get a court system wrong.',
          claim: 'analysis',
          sources: ['ua-judiciary-act-1402', 'ua-supreme-court-about'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'What this page does not establish',
          text: 'The Constitutional Court of Ukraine is a separate body and is not described here — nothing read for this page establishes its position or its relationship to the system above. Judicial appointment, discipline and governance were not researched, so the High Council of Justice and the High Qualification Commission of Judges are absent. No caseload, timeliness or outcome figure appears, and the operation of the courts during the war is not described.',
        },
      ],
      uncertainty: [
        'The Constitutional Court is not described. It sits outside the system this page sets out and nothing read establishes its position.',
        'Judicial appointment, discipline and governance were not researched.',
        'No figure of any kind is published, and nothing describes how the courts have operated during the war.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Ukraine',
      summary:
        'A single national police service constituted as a central executive body, with its whole statutory task framed as the provision of policing services.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ua-police-act-580'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'The service’s own account could not be obtained',
          text: 'The National Police site returned 404 to the path tried and its own description of itself was not read. Everything here comes from the Act that constitutes the force. No bot protection was bypassed. A page built from a statute states what a body is for; it cannot describe what it does, and this one does not try.',
        },
        {
          kind: 'paragraph',
          text: 'The Law on the National Police provides that the police «це центральний орган виконавчої влади, який служить суспільству шляхом забезпечення охорони прав і свобод люди[ни]» — a central executive body serving society by securing the protection of human rights and freedoms. Its placement inside the executive is the structural fact: this is not an independent agency, and not a force constituted separately from central government.',
          claim: 'fact',
          sources: ['ua-police-act-580'],
        },
        {
          kind: 'paragraph',
          text: 'Its tasks are framed as «надання поліцейських послуг у сферах: 1) забезпечення публічної безпеки і порядку; 2) охорони прав і свобод людини…» — the provision of policing services in named spheres, beginning with public safety and order and the protection of rights and freedoms.',
          claim: 'fact',
          sources: ['ua-police-act-580'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'What this page does not establish',
          text: 'Nothing here describes how a complaint against an officer is handled, what oversight applies, how the force is organised territorially, or what other law-enforcement bodies exist beside it. The ministry above the police is not described. No figure of any kind appears, and the operation of the police during the war is not covered.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). Three of the five answers there are unestablished, for the reasons this page gives.',
        },
      ],
      uncertainty: [
        'The National Police’s own account of itself could not be obtained; the path tried returned 404.',
        'Oversight of the police, and how a complaint against an officer is handled, were not researched.',
        'The territorial organisation of the force, and the other law-enforcement bodies beside it, are not described.',
        'No figure of any kind is published, and policing during the war is not covered.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Ukraine',
      summary:
        'A single system whose statutory functions run well past bringing charges — into supervising the bodies that investigate, and supervising the execution of sentences.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ua-prosecution-act-1697', 'ua-cpc-4651-prosecutor'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'The service’s own account could not be obtained',
          text: 'The Prosecutor General’s Office answers HTTP 403 to an automated request. Everything here comes from the Act that constitutes the service and from the Criminal Procedure Code. No bot protection was bypassed, no proxy rotated, no browser spoofed.',
        },
        {
          kind: 'paragraph',
          text: 'The Law on the Prosecutor’s Office provides that «Прокуратура України становить єдину систему» — a single system — exercising the functions the Constitution establishes, for the protection of human rights and freedoms and of the general interests of society and the state.',
          claim: 'fact',
          sources: ['ua-prosecution-act-1697'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Bringing charges',
              description:
                '«підтримання державного обвинувачення в суді» — maintaining the state prosecution in court. The function an English-speaking reader expects, and the only one of the four that maps cleanly.',
            },
            {
              term: 'Representation in court',
              description:
                '«представництво інтересів громадянина або держави в суді у випадках, визначених цим Законом» — representing the interests of a citizen or of the state in court, in cases the Act defines.',
            },
            {
              term: 'Supervision of investigation',
              description:
                '«нагляд за додержанням законів органами, що провадять оперативно-розшукову діяльність, дізнання, досудове слідство» — supervision of the observance of the law by the bodies conducting operational-search activity, inquiry and pre-trial investigation.',
            },
            {
              term: 'Supervision of sentence execution',
              description:
                '«нагляд за додержанням законів при виконанні судових рішень у кримінальних справах» — supervision of the observance of the law in the execution of court decisions in criminal cases.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Two of the four functions are not prosecution at all',
          text: 'Supervision over the bodies that investigate, and supervision over the execution of sentences, are oversight functions rather than prosecutorial ones. A service defined by all four is a different institution from one that only decides whether to charge — it sits across the investigative stage and the post-sentence stage as well. A reader who maps the English word "prosecutor" onto this office will underestimate it in both directions.',
        },
        {
          kind: 'paragraph',
          text: 'In criminal procedure the prosecutor «є самостійним у своїй процесуальній діяльності» — procedurally independent in the exercise of powers under the Code. That is a statement about the individual prosecutor’s position within the process; it establishes nothing about the independence of the service from anything outside it, and nothing read here does.',
          claim: 'fact',
          sources: ['ua-cpc-4651-prosecutor'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The Prosecutor General’s Office’s own account of itself could not be obtained; its site answers HTTP 403.',
        'How prosecutors are appointed, disciplined or removed was not researched, and nothing here establishes the service’s independence from anything outside the process.',
        'What supervision of investigation and of sentence execution amounts to in practice was not researched. The statute names the functions; it does not describe their exercise.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Investigations in Ukraine',
      summary:
        'A prosecutor procedurally independent within the process and supervising the bodies that investigate — and a separate bureau constituted to investigate judges and law-enforcement officers.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ua-cpc-4651-prosecutor', 'ua-prosecution-act-1697', 'ua-sbi-act-794'],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'This page does not list the investigating bodies',
          text: 'The Criminal Procedure Code names them in Article 38, and the fetch of the Code is truncated before it. Rather than guess, this page names only bodies established from their own constituting statutes, and says plainly that the complete list is not established here.',
        },
        {
          kind: 'paragraph',
          text: 'Two things about the Ukrainian pre-trial stage are established. The prosecutor is procedurally independent in exercising powers under the Code, and the prosecution service’s statutory functions include supervising the observance of the law by the bodies that conduct operational-search activity, inquiry and pre-trial investigation. Investigation here happens under prosecutorial supervision rather than beside it.',
          claim: 'fact',
          sources: ['ua-cpc-4651-prosecutor', 'ua-prosecution-act-1697'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A bureau constituted to investigate the people who investigate',
          text: 'The State Bureau of Investigation is «державним правоохоронним органом» charged with preventing, detecting, stopping and investigating offences within its competence — and its competence is defined by WHO committed the offence rather than by what the offence is. It covers crimes by officials, «суддями та працівниками правоохоронних органів» — judges and law-enforcement employees — by the staff of the anti-corruption bureau and the specialised anti-corruption prosecution, and military offences, with stated exceptions. Leaving those cases with the ordinary police is the arrangement in many systems on this platform; constituting a separate body for them is a deliberate alternative to it.',
        },
      ],
      uncertainty: [
        'The complete list of bodies conducting pre-trial investigation is not established. It is in Article 38 of the Criminal Procedure Code, and the reading of the Code was truncated before that article.',
        'The National Anti-Corruption Bureau is named on this page only because the State Bureau of Investigation’s jurisdiction refers to its staff. Its own constitution and functions were not researched.',
        'What prosecutorial supervision of investigation amounts to in practice was not researched.',
        'Nothing here describes investigative powers, detention on remand, or safeguards during the pre-trial stage.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Ukraine',
      summary:
        'Custody and probation under one central executive body, with the purpose of the legislation stated in the code itself.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['ua-penal-code-1129', 'ua-prosecution-act-1697'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Criminal Executive Code states its own purpose: the legislation «регламентує порядок і умови виконання та відбування кримінальних покарань з метою захисту інтересів особи, суспільства і держави» — it regulates the order and conditions of the execution and serving of criminal punishments, for the protection of the interests of the person, society and the state.',
          claim: 'fact',
          sources: ['ua-penal-code-1129'],
        },
        {
          kind: 'paragraph',
          text: 'The bodies executing sentences are «центральний орган виконавчої влади, що реалізує державну політику у сфері виконання кримінальних покарань та пробації, його територіальні органи, уповноважені органи з питань пробації» — a central executive body responsible for policy on both the execution of punishments and probation, its territorial organs, and authorised probation bodies. Custody and probation sit under one policy authority, which is not the arrangement in every system described here.',
          claim: 'fact',
          sources: ['ua-penal-code-1129'],
        },
        {
          kind: 'paragraph',
          text: 'Oversight of this stage is one of the prosecution service’s four statutory functions: supervision of the observance of the law in the execution of court decisions in criminal cases. The body that prosecutes is also the body that supervises what happens after sentence.',
          claim: 'fact',
          sources: ['ua-prosecution-act-1697'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'No figure appears on this page, and that is deliberate',
          text: 'Prison population, capacity, staffing and conditions are restricted claims on this platform: each needs a dated official statistic with its counting definition and scope recorded. No such source was obtained for Ukraine, so no number appears. Conditions of detention are not described. Nothing here covers the effect of the war on the prison system, including facilities in occupied territory, which would need sources of a kind this platform has not gathered.',
        },
      ],
      uncertainty: [
        'No statistical claim is made. Prison population, capacity, staffing and conditions are restricted categories and no dated official source was obtained.',
        'Conditions of detention are not described, and no monitoring or inspection body is named.',
        'The effect of the war on the prison system, including facilities in occupied territory, is not covered.',
        'The central executive body responsible for this policy is described as the Code describes it; its own account of itself was not read.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Ukraine',
      summary:
        'Seven records, six of them statutes read from the legislation portal’s print route, and one institution speaking for itself.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'ua-judiciary-act-1402',
        'ua-supreme-court-about',
        'ua-police-act-580',
        'ua-prosecution-act-1697',
        'ua-cpc-4651-prosecutor',
        'ua-sbi-act-794',
        'ua-penal-code-1129',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Every statute here was read from the Verkhovna Rada legislation portal’s print route. The ordinary route renders client-side and returns a page saying the text is being formatted; the print route serves the full consolidated text. This is the third national legislation portal on this platform found to have a static route behind a rendered front, after the Swiss federal filestore and the Japanese law-data endpoint.',
          claim: 'fact',
          sources: ['ua-judiciary-act-1402'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Two institutions declined an automated request',
          text: 'The Prosecutor General’s Office answered HTTP 403, and the National Police returned 404 to the path tried. Neither is described from another body’s page; both are described from the Act that constitutes them, and each page says so. No bot protection was bypassed, no proxy rotated, no browser spoofed, no CAPTCHA solved.',
        },
        {
          kind: 'paragraph',
          text: 'Ukrainian is the authoritative language of every statute cited. Each provision is quoted in Ukrainian, and the English beside it is this platform’s own gloss — no English wording is attributed to the legislator.',
          claim: 'fact',
          sources: ['ua-prosecution-act-1697'],
        },
      ],
      uncertainty: [
        'The Constitution of Ukraine is cited nowhere on these pages. Every institutional fact rests on the statute constituting the body.',
        'No source establishing how any of these institutions operates was obtained, and none is claimed.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Ukraine',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        'Oversight of the Ukrainian justice system runs through channels this attempt could not read. The prosecution service supervises the bodies that investigate and the execution of sentences — that much is established from its own Act and is stated on the prosecution page — but the bodies that examine the police, and the machinery governing and disciplining judges, were not researched. The two institutions whose own accounts would have been the starting point are precisely the two that declined an automated request: the Prosecutor General’s Office answered HTTP 403 and the National Police returned 404 to the path tried. Writing an oversight page from the supervisory functions alone would present the prosecution service as the whole of Ukrainian oversight, which it is not. No bot protection was bypassed, no proxy rotated, no browser spoofed.',
    },
    {
      moduleId: 'forensics',
      title: 'Forensic system in Ukraine',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        'The institutional organisation of forensic services in Ukraine has not been read from primary sources. Forensics is a safety-sensitive section on this platform where an under-sourced description is specifically forbidden, and nothing gathered for these pages establishes which bodies conduct forensic examination, where they sit, or what standards apply to them.',
    },
    {
      moduleId: 'border-and-customs',
      title: 'Border and customs in Ukraine',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        'The border gate on this platform requires every body at the border to state its own role from its own primary source. Nothing read for these pages establishes the division of competence between the State Border Guard Service, the customs administration and any other authority, and Ukraine’s border situation additionally involves circumstances this platform has gathered no sources for. Collapsing several authorities into a single "border force" is precisely the error the module exists to prevent.',
    },
    {
      moduleId: 'history',
      title: 'History of the justice system in Ukraine',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        'A country history module on this platform must rest on evidence of the period rather than narratives about it, must establish ruptures rather than bridge them, and must read more than one party’s account wherever events are contested. Ukrainian institutional history spans imperial, Soviet and independent periods and no archival or scholarly source has been consulted for any of it. This is the module where writing from general knowledge would do the most damage.',
    },
    {
      moduleId: 'timeline',
      title: 'Timeline for Ukraine',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'pending',
      updatedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source. The dated facts established for these pages are the enactment dates of the statutes cited — the Criminal Executive Code of 2003, the Criminal Procedure Code of 2012, the Law on the Prosecutor’s Office of 2014, the Law on the National Police and the Law on the State Bureau of Investigation of 2015, and the Law on the Judiciary of 2016. Those are a beginning and not a timeline, and padding them out with dates recalled rather than sourced is the failure the standards warn against.',
    },
  ],
};
