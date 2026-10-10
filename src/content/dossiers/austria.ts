import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Austria dossier — a federation whose justice system is fully federal (Batch B).
 *
 * Research date: facts checked against Austrian primary sources (the RIS official legal database,
 * the OGH, the Ministries of Justice and the Interior, the Ombudsman Board, and the government
 * consultation portal) on 2026-07-26, and independently re-verified in an adversarial pass. Four
 * load-bearing constitutional/statutory passages were additionally re-fetched by hand at authoring
 * time (B-VG Art. 82(1) and Art. 90a, StAG §2(1), and the OGH's "three co-equal courts" statement).
 *
 * The model result: Austria is a federation, but — like Belgium and unlike Germany — the four
 * justice functions are federal competences. So it is one `federal` record with every core
 * competence `exclusive-federal`, and no Land record. Two features it does NOT share with its
 * neighbours: three co-equal apex courts, and a prosecution that is currently subordinate to the
 * Federal Minister of Justice (with a 2026 reform, still only a consultation draft, that would
 * change that).
 */
const AT_PRISON_POPULATION: RestrictedClaim = {
  id: 'at-prison-population-2024',
  category: 'detention-capacity',
  statement:
    'On 31 January 2024, Austrian prisons held 9,258 people including those on remand — a prison population rate of 101.1 inmates per 100,000 inhabitants. The Council of Europe survey did not report a total prison capacity for Austria, so no occupancy level or density can be stated.',
  claimType: 'fact',
  sources: ['coe-space-i-2024'],
  sourceScope:
    'Council of Europe Annual Penal Statistics SPACE I 2024, Table 3 (total inmates including pre-trial detainees, and the rate per 100,000 inhabitants), reference date 31 January 2024. Table 16 recorded no total-capacity figure for Austria, so no density/occupancy value is taken.',
  jurisdiction: 'AT',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2024-01-31',
  limitation:
    'A national count and rate for a single, nationally administered prison system, at one reference date. Because SPACE I reported no capacity figure for Austria, nothing can be said here about whether the system was above or below capacity — no occupancy or density claim is made. The rate per 100,000 uses the population denominator SPACE I applied; SPACE I warns that its levels are not to be compared between countries, so this figure supports no comparison with any other country page. It is a single-day snapshot, not an average over the year.',
};

export const AUSTRIA: CountryDossier = {
  countryCode: 'AT',
  slug: 'austria',
  name: 'Austria',
  officialName: 'the Republic of Austria',
  independentBodyNoun: 'an Austrian government body',
  summary:
    'Austria is a federation of nine Länder, but — like Belgium and unlike Germany — its courts, prosecution, police and prisons are all federal, not run by the Länder. It has three co-equal apex courts, and a public prosecution service that is currently subordinate to the Federal Minister of Justice; a 2026 draft reform, still in consultation, would make that service independent.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-10-10',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['at'],
  sources: ['at-bvg', 'at-stag'],
  uncertainty: [
    'Austria has no single High Council of the Judiciary of the Southern-European type; judicial independence rests with individual judges (Art. 87) and court administration involves judicial staffing senates (Personalsenate) and ultimately the Ministry of Justice. The precise statement "there is no judicial council" was not confirmed from a single dedicated source and is described, not asserted categorically.',
    'A dedicated independent police-complaints authority was not confirmed from a fetched source; complaints run through the security-authority hierarchy under the Interior Ministry and, for criminal conduct, the ordinary prosecution and courts.',
    'Institutional history has not been researched and is not described.',
  ],
  blocks: [
    {
      kind: 'paragraph',
      text: 'Austria is a federal republic of nine Länder with a civil-law tradition, governed by the Federal Constitutional Law (Bundes-Verfassungsgesetz, B-VG) of 1920/1930. Its distinctive feature for this site is that federalism stops at the courtroom door: the administration of justice, criminal and civil law, the security police and the prison system are all federal competences under Article 10 of the Constitution, and Article 82(1) provides that ordinary jurisdiction "emanates from the Federation".',
      claim: 'fact',
      sources: ['at-bvg'],
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title:
        'A federation, but justice is federal — the Belgium result, not the Germany result',
      text: 'Two federations on this site sit at opposite poles. In Germany, the Länder run the courts, the police and the prisons. In Austria, the Federation does: there are no Land ordinary courts, no Land criminal codes, no Land prosecution services, no Land prisons and no separate Land police forces. The nine Land police directorates are federal authorities under the Interior Minister, not Land institutions. Austria therefore lands in the same box as Belgium — federal in form, centralised for justice — which is why it is modelled as one federal record with every core competence exclusive to the Federation.',
    },
    {
      kind: 'paragraph',
      text: 'The system runs through federal institutions. A single national police under the Federal Ministry of the Interior investigates under the direction of the public prosecution. Three co-equal apex courts sit at the top of the judiciary. The prosecution service is an organ of the ordinary judiciary but answers, through a chain of instruction, to the Federal Minister of Justice. And the prisons are run by the Federal Ministry of Justice.',
      claim: 'fact',
      sources: ['at-bmi', 'at-ogh', 'at-stag', 'at-justiz-strafvollzug'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Austria',
      summary:
        'A federation whose justice functions are all federal: ordinary jurisdiction emanates from the Federation, and three co-equal apex courts sit at the top.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['at-bvg'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Austria is a parliamentary federal republic with a civil-law tradition. The Constitution assigns civil law, criminal law, the administration of justice and the protective institutions to the Federation (Article 10(1) Z 6), and the security police to the Federation save for the local security police (Z 7). Judges are independent in the exercise of their office (Article 87(1)), and ordinary jurisdiction "emanates from the Federation" (Article 82(1)).',
          claim: 'fact',
          sources: ['at-bvg'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'The one thing the Länder do organise',
          text: 'The single devolved element in the judicial architecture is administrative: each Land organises its own administrative court (Article 129), a carve-out from the otherwise-federal scheme (Article 10(1) Z 1). That reform took effect on 1 January 2014 and is also why Article 82 now speaks of "ordinary" jurisdiction rather than "all" jurisdiction. It touches the organisation of administrative courts only — the ordinary courts, the criminal law, the prosecution, the police and the prisons remain wholly federal.',
        },
      ],
      uncertainty: [
        'Constitutional articles are cited from the RIS consolidated German text; there is no single official English constitution.',
        'Austria has no Southern-European-style judicial council; this is described rather than asserted from one dedicated source.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Austria',
      summary:
        'A single national police under the Federal Ministry of the Interior, organised into nine Land directorates that are federal — not Land — authorities.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'at-bvg',
        'at-bmi',
        'at-bmi-bundespolizei',
        'at-bmi-bundeskriminalamt',
        'at-bmi-dsn',
        'at-bmi-cobra',
      ],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Policing in Austria is federal. The Federal Minister of the Interior is the supreme security authority, with the nine Land police directorates (Landespolizeidirektionen) subordinate to that Minister (Article 78a(1)), one for each Land (Article 78b(1)). Those directorates are federal authorities, not police forces run by the Länder. Within the Federal Ministry of the Interior sit the national police (Bundespolizei), the federal criminal police office (Bundeskriminalamt), the state-protection and intelligence directorate, and the special unit Cobra.',
          claim: 'fact',
          sources: [
            'at-bvg',
            'at-bmi-bundespolizei',
            'at-bmi-bundeskriminalamt',
            'at-bmi-dsn',
            'at-bmi-cobra',
          ],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'One national force, not nine Land forces',
          text: 'The contrast with Germany is exact. Germany has Land police forces (Landespolizei) as well as federal bodies; Austria has a single national police, with the nine directorates being the territorial arms of one federal service. So Austria is modelled as one national police, not as regional forces.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes which national bodies exist and their constitutional basis. It does not describe deployment, tactics, surveillance or operational procedure, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Bundespolizei](/police-organisations/bundespolizei-osterreich), [Bundeskriminalamt](/police-organisations/bundeskriminalamt-osterreich). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). The body that trains them has a page of its own: [Sicherheitsakademie](/police-training-institutions/sicherheitsakademie).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The internal organisation of the federal police bodies was not researched beyond the Ministry's own listing.",
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Austria',
      summary:
        'Three co-equal apex courts — the Supreme Court of Justice, the Constitutional Court and the Supreme Administrative Court — none superior to the others.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['at-bvg', 'at-ogh'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The ordinary courts hear civil and criminal cases through four tiers: district courts (Bezirksgerichte), regional courts (Landesgerichte), higher regional courts (Oberlandesgerichte), and at the apex the Supreme Court of Justice (Oberster Gerichtshof), "the highest instance in civil and criminal matters" (Article 92(1)). Lay participation is constitutionally required: the justice ministry states that the constitution provides for it in Article 91, and that lay adjudication is part of the democratic basic principle of the Austrian constitution. Jurors (Geschworene) sit for the gravest offences — those carrying life imprisonment, or a lower limit above five years and an upper limit above ten — and lay assessors (Schöffen) sit with a professional judge where the offence carries more than five years.',
          claim: 'fact',
          /*
           * WAVE 31 CORRECTION. This block cited at-bvg alone for Article 91, and that record's note
           * itemises Art. 10, 78a, 78b, 87, 90a, 92, 129/133, 144 and 148a — not Art. 91. The claim
           * therefore rested on a record that did not attest it, which Wave 30 recorded as an open
           * finding because RIS returned 503 to every request for the article. RIS is still down, so
           * the article's own text remains UNREAD; what changed is that the ministry administering
           * the courts states in its own words which article provides for lay participation, and
           * that source now carries the Article 91 claim and the offence thresholds. The words "and
           * political" were removed — nothing read here supports them.
           */
          sources: ['at-bvg', 'at-justiz-rechtsprechungsgrundsaetze'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Three top courts, all equal',
          text: 'Austria does not have one supreme court but three, standing side by side. The Supreme Court of Justice describes itself as "one of three judicial bodies charged with final appellate jurisdiction … hierarchically on the same level, there being no superiority or subordination between them". The other two are the Constitutional Court (Verfassungsgerichtshof, Article 144) for constitutional-rights and norm-control matters, and the Supreme Administrative Court (Verwaltungsgerichtshof, Article 133) for administrative matters. Each is final in its own domain.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction of each court, the two-tier administrative-court system below the Verwaltungsgerichtshof, and the composition rules have not been set out from the primary statutes beyond the constitutional articles cited.',
        },
      ],
      uncertainty: [
        "The court hierarchy is cited from the Constitution and the OGH's own site; the courts-organisation statutes were not read in full.",
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Austria',
      summary:
        'The Staatsanwaltschaft — an organ of the ordinary judiciary, but subordinate through a chain of instruction to the Federal Minister of Justice, with a 2026 draft reform that would change that.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['at-bvg', 'at-stag', 'at-bundesstaatsanwaltschaft-draft'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution is conducted by the public prosecution service (Staatsanwaltschaft), whose members are constitutionally "organs of the ordinary judiciary" that exercise investigation and indictment functions, bound by instructions as federal law provides (Article 90a). The service is tiered: prosecutors\' offices (Staatsanwaltschaften) at the regional courts, senior prosecutors\' offices (Oberstaatsanwaltschaften) at the higher regional courts, and the Procurator General (Generalprokuratur) at the Supreme Court.',
          claim: 'fact',
          sources: ['at-bvg', 'at-stag'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Under the Minister — for now',
          text: "Unlike Portugal's autonomous prosecution or Italy's judiciary-internal one, the Austrian service sits at the end of a chain of instruction that terminates in the executive. The Public Prosecution Service Act (§2(1)) makes the prosecutors' offices subordinate and bound by instructions to the senior offices, and those and the Procurator General directly subordinate and bound to the Federal Minister of Justice. So the apex of the prosecution is currently a member of the government.",
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A pending reform, described as a draft — not as law',
          text: 'A government consultation draft published in 2026 (the "Federal Act introducing a Bundesstaatsanwaltschaft") states its purpose as depoliticising the top of the chain of instruction by establishing an independent, instruction-free federal prosecution service to replace the Minister at the apex. As of 26 July 2026 it is a consultation draft only — its public-consultation window ran 30 June to 31 August 2026, it requires a two-thirds parliamentary majority, and it is not enacted. Until it is, §2(1) with the Minister at the apex remains the governing law. This is recorded neutrally and by attribution, not presented as current or certain.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The advisory council in the ministerial-instruction process (Weisungsrat) and the written-and-reasoned-instruction rule (StAG §29a) are noted in general terms but were not quoted from a fetched provision in this pass.',
        'The specialised economic-and-corruption prosecution (WKStA) is mentioned in research but not separately verified and is not described here.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Austria',
      summary:
        'The prosecution leads the investigation; the criminal police investigate but must follow the orders of the prosecution and the court.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['at-stpo'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Criminal investigation in Austria is led by the prosecution. Under the Code of Criminal Procedure, "the public prosecutor leads the investigation and decides on its course and termination" (§101(1)). The criminal police (Kriminalpolizei) investigate ex officio or on report, but must follow the orders of the prosecution and the court (§99(1)). So the police carry out the investigative work under the prosecution\'s direction — the same magistrate-directed pattern found across the civil-law systems on this site.',
          claim: 'fact',
          sources: ['at-stpo'],
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page states who leads the investigation and who carries it out. It does not describe investigative techniques, surveillance, forensic methods or evidential thresholds at an operational level, and nothing here would help a person anticipate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The detailed powers exercised during the investigation, and the judicial authorisations required for coercive measures, were not set out beyond the two cited provisions.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Austria',
      summary:
        'A single federal prison service under the Ministry of Justice — and a Council of Europe figure reported honestly, with no capacity available and so no density claimed.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['at-justiz-strafvollzug', 'coe-space-i-2024'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [AT_PRISON_POPULATION],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Imprisonment (Strafvollzug) in Austria is a federal function run by the Federal Ministry of Justice through the prison institutions (Justizanstalten), with a central directorate for the execution of sentences and custodial measures. Because the system is national, a figure for the whole system describes the whole system.',
          claim: 'fact',
          sources: ['at-justiz-strafvollzug'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A figure reported only as far as the source allows',
          text: "The Council of Europe's Annual Penal Statistics (SPACE I 2024) record that on 31 January 2024 Austrian prisons held 9,258 people including those on remand — a rate of 101.1 inmates per 100,000 inhabitants. Unlike most countries in the survey, Austria reported no total capacity figure, so no occupancy level or density is stated here: to invent one, or to imply the system was over or under capacity, would go beyond the source. The count is a single-day snapshot, not an annual average, and SPACE I's levels are not to be compared between countries.",
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The individual prisons and their regimes, the treatment of custodial measures for dangerous offenders, and the inspection of prison conditions have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'SPACE I reported no capacity for Austria; the corrections page therefore makes no density or overcrowding claim of any kind.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Austria',
      summary:
        "The Ombudsman Board (Volksanwaltschaft), a constitutional body that is also Austria's national torture-prevention mechanism.",
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['at-bvg', 'at-volksanwaltschaft'],
      relatedGuides: ['why-justice-systems-need-oversight', 'what-is-justice'],
      blocks: [
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Ombudsman Board (Volksanwaltschaft)',
              description:
                "A constitutional body (Article 148a) to which anyone may complain of alleged maladministration in federal administration. It comprises three Ombudspersons and, under the Optional Protocol to the UN Convention against Torture, also serves as Austria's National Preventive Mechanism, with human-rights commissions that visit places of detention.",
            },
            {
              term: 'Judicial administration',
              description:
                'Austria has no single High Council of the Judiciary of the Southern-European type. Judicial independence rests with individual judges (Article 87), and matters such as staffing are handled by judicial staffing senates (Personalsenate) within the courts, with court administration ultimately under the Federal Ministry of Justice. This is described here rather than asserted from a single dedicated source.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not do',
          text: 'It names the constitutional oversight body and its torture-prevention role. It does not assess how effective oversight is, and a dedicated independent police-complaints authority was not confirmed from a fetched source — complaints run through the security-authority hierarchy and, for criminal conduct, the ordinary prosecution and courts.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The Ombudsman Board's annual complaint volume and the exact amendment history of Article 148a were not relied on.",
        'The absence of a dedicated police-complaints authority is stated as "not confirmed", not as an established fact.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Austria',
      summary:
        'Every source used for the Austria pages, what each supports, how it was accessed, and where its scope ends.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'at-bvg',
        'at-stag',
        'at-stpo',
        'at-ogh',
        'at-justiz-strafvollzug',
        'at-bmi',
        'at-volksanwaltschaft',
        'at-bundesstaatsanwaltschaft-draft',
        'coe-space-i-2024',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Austria pages rest on Austrian primary law and official institutions: the Federal Constitutional Law, the Public Prosecution Service Act and the Code of Criminal Procedure (all from the Federation's official legal-information system, RIS); the Supreme Court, the Federal Ministry of Justice and the Federal Ministry of the Interior; the Ombudsman Board; and the government consultation portal for the pending prosecution reform. The Council of Europe's prison statistics supply the one detention figure. Each was read or retrieved and confirmed on 26 July 2026 and independently re-checked.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'How these sources were accessed',
          text: 'The RIS legal database renders statute text in its raw HTML, so the constitutional articles and the two statutes were read directly from it; four load-bearing passages (B-VG Art. 82(1) and Art. 90a, StAG §2(1), and the Supreme Court\'s "three co-equal courts" statement) were read a second time and matched. There is no single official English translation of the Constitution, so the German text is authoritative. The EU e-Justice Austria page could not be fetched (the portal was restructured); no fact depends on it, because everything is anchored to Austrian primary law and official institutions.',
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/austria-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Austria',
      summary:
        'Inside the federal criminal police office, which serves the Land criminal police offices as a central body — and which says it does a large part of the examination work rather than all of it.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-19',
      reviewedOn: '2026-09-19',
      factsVerifiedOn: '2026-09-19',
      temporalScope: 'current',
      sources: ['at-bk-aufgaben', 'at-bmi-landespolizeidirektionen'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Forensic examination in Austria sits inside the federal criminal police office. The Bundeskriminalamt began operating in 2003 on the basis of "das Bundesgesetz über die Einrichtung und Organisation des Bundeskriminalamts", and it describes itself as a central body that "unterstützt als Zentralstelle in Österreich alle Landeskriminalämter und nachgeordneten Polizeidienststellen durch Assistenzdienste, Supportleistungen und Controlling" — supporting all the Land criminal police offices and subordinate police units.',
          claim: 'fact',
          sources: ['at-bk-aufgaben'],
        },
        {
          kind: 'paragraph',
          text: 'The forensic function is stated in two parts. Identification data — "erkennungsdienstliche Daten wie Fingerabdrücke und DNA" — are recorded at the federal office and compared in national and international databases. And traces recovered from a scene must be examined in laboratories, of which, in the office’s own words, "ein Großteil dieser Untersuchungen erfolgt im Bundeskriminalamt".',
          claim: 'fact',
          sources: ['at-bk-aufgaben'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'A large part is not all, and the page says so',
          text: 'The qualifier does the work here. "Ein Großteil" means a large part of these examinations happens at the federal office — not all of them. Where the rest happens was not established: the Land criminal police offices are named as the bodies the federal office supports, and nothing read says what forensic capability they hold themselves. So this page describes the federal share of Austrian forensic work and does not describe the whole of it.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A central office for nine Länder, not a laboratory for a police force',
          text: 'Beside the others described here, the shape is specific. Canada’s laboratory sits inside the national police and excludes two provinces by their own arrangement; Germany’s institute sits inside the federal police; Italy’s is a territorial hierarchy inside one national force. Austria’s is a central body constituted by its own federal Act whose stated job is to SUPPORT the Land police offices — so the relationship is between levels of policing rather than between a force and its laboratory.',
        },
        {
          kind: 'paragraph',
          text: 'The Landeskriminalämter this page names have a position in the structure, and it is established from the ministry rather than from the federal office that supports them. Each is a specialist department subordinate to the management of a Landespolizeidirektion — listed there beside the Einsatz-, Grenz- und Fremdenpolizeiliche Abteilung, the Landesverkehrsabteilung, the Landesamt Verfassungsschutz, the Sicherheits- und Verwaltungspolizeiliche Abteilung, the Personalabteilung and the Logistikabteilung — and the ministry adds that the Landeskriminalamt, the Landesamt Verfassungsschutz and the Landesverkehrsabteilung "gelten als Dienststellen". There are nine Landespolizeidirektionen, one for each Land. WHAT A LANDESKRIMINALAMT DOES IS A DIFFERENT QUESTION, and the ministry page does not answer it: nothing read says whether any of them performs forensic examination, or of what kind.',
          claim: 'fact',
          sources: ['at-bmi-landespolizeidirektionen'],
        },
      ],
      uncertainty: [
        'Accreditation and quality standards are not established. The page states none, and none is claimed — which is a different thing from there being none.',
        'WHAT FORENSIC CAPABILITY THE LANDESKRIMINALÄMTER HOLD IS STILL NOT ESTABLISHED. Their position is now stated from the ministry — a specialist department of a Landespolizeidirektion, counted as a Dienststelle — and a position is not a function. Nothing read says whether any of them performs forensic examination, or of what kind.',
        'Where the remainder of the examination work is done is not established. The federal office says it does a large part; nothing read says who does the rest.',
        'The internal organisation of the federal office, and which of its departments does forensic work, were not researched.',
        'How a defence obtains an independent forensic examination in Austria was not researched.',
        'Nothing on this page says anything about what a forensic technique can establish. That is a claim about evidence in criminal cases and needs a different kind of source.',
        'The page carries a staffing figure and names the office’s director. Neither is published here.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in Austria',
      summary:
        'Austria has no border body either: its Border Control Act makes border control a task of the Land police directorates and the officers of the public-security service, including surveillance between crossing points. Customs belong to the Customs Office Austria under the finance ministry; residence titles to the Landeshauptmann; asylum and return to a federal office.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'at-grekog',
        'at-bmi-grenzkontrolle',
        'at-bao-zollamt',
        'at-bmf-zollamt',
        'at-zollr-dg',
        'at-bfa-g',
        'at-bfa-aufgaben',
        'at-nag',
        'at-fpg',
        'at-vevo-2022',
        'at-pflanzenschutzgesetz-2018',
        'eu-sbc-2016-399-consolidated',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies exist at the Austrian border, which statute constitutes each, and which function that statute gives it. Every body here is described from the law that governs it, and from its own published account where one could be read, rather than from another body’s account of it. Nothing below describes enforcement practice, detention, asylum procedure, any visa requirement, or how any power is exercised against a person — those are claims of a different kind, needing different evidence, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Austria answers the border question with its police. The Border Control Act names the authority — "Behörde im Sinne dieses Bundesgesetzes ist, sofern nicht anderes bestimmt ist, die Landespolizeidirektion": unless otherwise provided, the Land police directorate — and reserves border control, where it requires direct coercive power, to "Organen des öffentlichen Sicherheitsdienstes und der Landespolizeidirektion (§ 12b)", the officers of the public-security service. The Federal Minister of the Interior may additionally supervise compliance with one part of the Act. No separate border agency appears in any text read.',
          claim: 'fact',
          sources: ['at-grekog'],
        },
        {
          kind: 'paragraph',
          text: 'The same Act covers the ground between crossings in so many words: "Die Grenzkontrolle umfasst auch die Überwachung der Grenzen zwischen den Grenzübergangsstellen" — border control also includes surveillance of the border between crossing points. Its definition of a crossing point covers an internal border in the case of a "Wiedereinführung von Grenzkontrollen" — a reintroduction of border controls — under the Schengen Borders Code.',
          claim: 'fact',
          sources: ['at-grekog', 'eu-sbc-2016-399-consolidated'],
        },
        {
          kind: 'paragraph',
          text: 'And controls are reintroduced now. The Interior Ministry’s page states that "Österreich führt derzeit bis einschließlich 15. März 2027 Kontrollen an den Landgrenzen zu Tschechien, Ungarn und Slowenien sowie an den Land- und Flussgrenzen zur Slowakei durch" — Austria is currently carrying out checks until 15 March 2027 at its land borders with Czechia, Hungary and Slovenia and at its land and river borders with Slovakia.',
          claim: 'fact',
          sources: ['at-bmi-grenzkontrolle'],
        },
        {
          kind: 'paragraph',
          text: 'Goods belong to a finance authority. The Federal Fiscal Code makes the Customs Office Austria competent for enforcing customs law across the whole federal territory, in place of the customs offices that existed until the end of 2020; the Finance Ministry’s own page describes it as a nationwide tax and fiscal-penalty authority. The two administrations meet at the border by statute: under the Customs Law Implementation Act, officers of the public-security service guarding a border that is also a customs border may take general customs-supervision measures, and "sie gelten dabei als Organe des Zollamtes Österreich" — in doing so they count as organs of the Customs Office.',
          claim: 'fact',
          sources: ['at-bao-zollamt', 'at-bmf-zollamt', 'at-zollr-dg'],
        },
        {
          kind: 'paragraph',
          text: 'Who may stay is divided three ways. The Federal Office for Immigration and Asylum exists "als eine dem Bundesminister für Inneres unmittelbar nachgeordnete Behörde mit bundesweiter Zuständigkeit" — directly subordinate to the Interior Minister, with nationwide competence — and enforces the Asylum Act 2005 and three chapters of the Aliens Police Act, including the chapter on removal. Its own page says that border control and the removal process itself are not its responsibility. Settlement and residence titles are decided by "der örtlich zuständige Landeshauptmann", with some titles decided by the federal office instead.',
          claim: 'fact',
          sources: ['at-bfa-g', 'at-bfa-aufgaben', 'at-nag', 'at-fpg'],
        },
        {
          kind: 'paragraph',
          text: 'The police keep the border end of it. The Aliens Police Act gives the Land police directorates "die Besorgung der Fremdenpolizei", empowers the officers of the public-security service to prevent people attempting to enter unlawfully, and has those officers carry out a removal "im Auftrag des Bundesamtes zur Ausreise zu verhalten (Abschiebung)" — on the federal office’s instruction.',
          claim: 'fact',
          sources: ['at-fpg'],
        },
        {
          kind: 'paragraph',
          text: 'Animal and plant health at the border sit with federal offices. The Veterinary Import Ordinance 2022 makes the Federal Office for Consumer Health responsible for veterinary border control through the border veterinarians it appoints, and has it run Austria’s border control posts; the Plant Protection Act 2018 makes the Federal Forest Office and the Federal Office for Food Safety responsible for the provisions on imports from outside the Union.',
          claim: 'fact',
          sources: ['at-vevo-2022', 'at-pflanzenschutzgesetz-2018'],
        },
        {
          kind: 'paragraph',
          text: 'Austria has no sea border, and nothing here supplies one. The borders the Interior Ministry names are land borders and, with Slovakia, river borders; no text read treats a river crossing differently from a land one.',
          claim: 'fact',
          sources: ['at-bmi-grenzkontrolle', 'at-grekog'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Police at the crossings and between them',
          text: 'Every system described here is set side by side in [who guards the border](/comparisons/who-guards-the-border). Austria answers the first question with police officers, under an Act that says in terms that their border control includes the ground between crossings. [Sweden](/countries/sweden/border-and-customs) also puts the border with its police, but shares the sea with a coast guard and has no external land border at all; [Germany](/countries/germany/border-and-customs) puts it with a federal police force rather than with the police directorates of each Land.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'What is not established here',
          text: 'The federal office’s own page states that it reflects the law before 12 June 2026, and is relied on only for what it says the office does not do. Where the Land police directorates sit — their relation to the Interior Ministry — was not read from the Security Police Act. Frontex, and the ministries the veterinary, forest and food-safety offices answer to, were not researched.',
        },
      ],
      uncertainty: [
        'THE FEDERAL OFFICE’S OWN PAGE IS OUT OF DATE BY ITS OWN ACCOUNT: "Die Informationen auf dieser Webseite beziehen sich auf die Rechtslage vor dem 12. Juni 2026". It is cited only for what it says the office does not do.',
        'The consolidated texts are RIS’s current versions as displayed on 10 October 2026. RIS shows the date of reading, not the date of the last amendment.',
        'Where the Land police directorates sit, and their relation to the Interior Ministry, was not read from the Security Police Act and is not described.',
        'Frontex and the European Border and Coast Guard were not researched.',
        'The ministries to which the federal offices for consumer health, forests and food safety answer were not researched.',
        'The Finance Ministry’s page on the Customs Office was last updated on 1 January 2021.',
        'The powers themselves were not researched. These pages establish which body holds which task, not what an officer may do.',
        'Asylum procedure, detention, visa requirements and the carrying out of a removal are not described anywhere on this page.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Austria',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'Austrian institutional history — the 1920 Kelsen constitution, the interwar and post-1945 reconstructions of the judiciary, and the accession to the EU — cannot be written responsibly from general knowledge and requires scholarly and archival sources not consulted here.',
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Austria',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established in this pilot — the 1920/1930 constitution and the 2014 administrative-jurisdiction reform — are a start, but a responsible timeline needs primary sources for each milestone, which were not assembled here.',
    },
  ],
};
