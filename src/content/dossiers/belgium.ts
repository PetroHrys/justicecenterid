import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Belgium dossier — the federal-but-justice-centralised pilot (Batch A).
 *
 * The model question Belgium tests: a federal state (Constitution art. 1) in which the four
 * justice functions are FEDERAL competences, not devolved. It is the inverse of Germany, and it
 * needs no new schema — see docs/research/belgium-model-findings.md.
 *
 * Research date: facts checked against sources on 2026-07-26 and independently re-verified. Two
 * provenance corrections from the verification pass were applied: (1) the official English
 * translation of Constitution art. 147 reads "a Supreme Court for all Belgium" — the institution
 * is the Court of Cassation, so the name is taken from the court's own site, not presented as a
 * verbatim constitutional quote; (2) the direction of criminal investigation is paraphrased from
 * the official sources, not quoted.
 *
 * Source access: the official Federal Police website was unreachable and belgium.be was
 * bot-walled, so the Federal Police's internal directorates are NOT described. The Constitution
 * was read from the House of Representatives' official English PDF; the two-level integrated
 * police from the consolidated Law of 7 December 1998 on Justel; the courts and prosecution from
 * the EU e-Justice Portal and the Court of Cassation's own site.
 */
const BE_PRISON_DENSITY: RestrictedClaim = {
  id: 'be-prison-density-2024',
  category: 'detention-capacity',
  statement:
    'On 31 January 2024, Belgian prisons held 12,041 people including those on remand, against a total capacity of 10,680 places — a prison density of 112.7 inmates per 100 places.',
  claimType: 'fact',
  sources: ['coe-space-i-2024'],
  sourceScope:
    'Council of Europe Annual Penal Statistics SPACE I 2024, Table 3 (total inmates including pre-trial detainees) and Table 16 (total capacity and prison density), reference date 31 January 2024. Data supplied by the national prison administration to the University of Lausanne research team.',
  jurisdiction: 'BE',
  temporalScope: 'current',
  verifiedOn: '2026-07-26',
  metricPeriod: '2024-01-31',
  limitation:
    'A national aggregate for a single, federally administered prison system, at one reference date. A density of 112.7 means the system as a whole held more people than its stated capacity on that day — Belgium is above capacity at the national level. It does not establish the position of any individual prison, nor the position on any other date. SPACE I warns that comparisons of such levels between countries "are always problematic", so this figure supports no comparison with any other country page. It is a single-day snapshot, not an average over the year.',
};

export const BELGIUM: CountryDossier = {
  countryCode: 'BE',
  slug: 'belgium',
  name: 'Belgium',
  officialName: 'the Kingdom of Belgium',
  independentBodyNoun: 'a Belgian government body',
  summary:
    'Belgium is a federal state, but — unlike Germany or the United States — its justice functions are federal, not devolved: one Court of Cassation, one Constitutional Court and one High Council of Justice "for all Belgium", a federal prosecution service, federal prisons, and a federal-plus-local integrated police. Its institutions carry Dutch, French and German names.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-10-10',
  reviewedOn: '2026-07-26',
  factsVerifiedOn: '2026-07-26',
  jurisdictionIds: ['be'],
  sources: ['be-constitution', 'be-ejustice-justice'],
  uncertainty: [
    "The Federal Police's own portal refused an automated request (HTTP 403 on 2026-10-10). Its directorates are described only where the royal decree organising it was read, on the border and forensics pages.",
    'Youth-justice competence has partly moved to the Communities under successive state reforms; the current allocation was not researched.',
    'The dedicated police-oversight committee and the federal ombudsman are named in general terms but were not confirmed from a primary source. Institutional history was not researched.',
  ],
  blocks: [
    {
      kind: 'paragraph',
      text: 'Belgium is a federal state with a civil-law legal tradition. Article 1 of the Constitution declares it "a federal State composed of Communities and Regions". But the point that matters most for justice is what the federalism does NOT touch: the courts, the prosecution service, the police and the prisons are all federal matters, not powers of the Communities or Regions.',
      claim: 'fact',
      sources: ['be-constitution'],
    },
    {
      kind: 'callout',
      variant: 'analysis',
      title: 'Federal — but the inverse of Germany',
      text: 'It is tempting to assume that a federal state runs its justice system the way Germany does, with the constituent units administering the courts and prosecution. Belgium is the opposite. Its Constitution establishes single national bodies "for all Belgium" — one Constitutional Court (Article 142), one Court of Cassation (Article 147), one High Council of Justice and a single prosecution service (Article 151). The Communities and Regions hold large competences (education, culture, the economy), but the administration of justice stays federal. In our jurisdiction model this shows up cleanly: where Germany\'s federal record shares the justice functions with its Länder, Belgium\'s holds them all itself.',
    },
    {
      kind: 'callout',
      variant: 'note',
      title: 'Three languages, three top courts',
      text: "Belgian institutions carry names in Dutch, French and (for the German-speaking Community) German, and these pages give the Dutch and French names alongside the English. Belgium also has three courts at the top, not one: the Court of Cassation (Hof van Cassatie / Cour de cassation) heads the ordinary judiciary; the Constitutional Court (Grondwettelijk Hof / Cour constitutionnelle) reviews legislation against the Constitution; and the Council of State (Raad van State / Conseil d'État) is the supreme administrative court. The courts module keeps them distinct.",
    },
    {
      kind: 'paragraph',
      text: "The integrated police (Law of 7 December 1998) provide policing at a federal and a local level together; the Public Prosecutor's Office (Openbaar Ministerie / Ministère public) prosecutes and, with the investigating judge, directs criminal investigations; the ordinary courts run from the justices of the peace up to the Court of Cassation; and the federal prison system enforces sentences. Each is national; none is a Community or Region body.",
      claim: 'fact',
      sources: ['be-police-law-1998', 'be-ejustice-justice'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Belgium',
      summary:
        'A federal state whose justice functions are federal — the inverse of Germany. The constitutional basis for single national justice institutions "for all Belgium".',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['be-constitution', 'be-ejustice-justice'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Belgium is a constitutional monarchy and a federal state with a civil-law tradition. Under Article 40 of the Constitution, "judiciary power is exercised by the courts" and court decisions "are executed in the name of the King". The Constitution is the supreme framework; ordinary law is codified and consolidated on the official Moniteur belge / Belgisch Staatsblad.',
          claim: 'fact',
          sources: ['be-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Federal state, federal justice',
          text: 'The defining fact is that Belgium\'s federalism does not divide the administration of justice. The Constitution creates single institutions "for all Belgium": a Constitutional Court (Article 142), a Court of Cassation (Article 147), and — under Article 151 — a High Council of Justice and an independent prosecution service. The Communities and Regions have no courts, no prosecution service, no police force and no prisons of their own for the ordinary criminal-justice system. This is why, in comparative terms, Belgium reads like a unitary justice system inside a federal state — the inverse of Germany, where the Länder administer the courts and prosecution.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A note on translation, and the "Supreme Court"',
          text: 'The official English translation of the Constitution renders Article 147 as "There is a Supreme Court for all Belgium. This Court has no competence over the substance of the case." The institution it names is the Court of Cassation (Hof van Cassatie / Cour de cassation), which reviews the legality of judgments rather than re-deciding the facts — so "Supreme Court" here is a translation of "Cour de cassation", not a differently-named body. These pages use the institution\'s own name, the Court of Cassation, and flag the translation where it matters.',
        },
      ],
      uncertainty: [
        "The constitutional articles are read from the House of Representatives' official English translation; the authoritative texts are Dutch, French and German.",
        'The precise enumerated-versus-residual competence mechanics of the state-reform legislation were not researched; the federal character of the justice functions rests on the "for all Belgium" articles.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Belgium',
      summary:
        'One integrated police service on two levels — federal and local — created by the Law of 7 December 1998 out of the former gendarmerie, municipal and judicial police.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['be-police-law-1998'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Belgium has one integrated police service, structured on two levels. The Law of 7 December 1998 — its official title is "Law organising an integrated police service, structured on two levels" — provides that the police are "structured on two levels: the federal level and the local level, which together provide the integrated police function". The Federal Police operate nationally; the Local Police are organised in police zones covering the municipalities.',
          claim: 'fact',
          sources: ['be-police-law-1998'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'One integrated service, from three former forces',
          text: 'Before 2001 Belgium had three separate police forces — the gendarmerie (a national force with military status), the municipal police, and the judicial police attached to the prosecutors\' offices. The 1998 law merged them into a single integrated service on the federal and local levels, which took effect on 1 January 2001. It is "integrated" precisely because the federal and local levels are designed to work as one function rather than as competing forces.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: "This page describes the legal structure of the integrated police. It does not describe the Federal Police's internal directorates — its own website was unreachable during research — and it does not describe deployment, tactics, surveillance or operational procedure, and it will not.",
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Police Fédérale / Federale Politie](/police-organisations/police-federale-belgique), [Comité P](/police-organisations/comite-permanent-de-controle-des-services-de-police). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The internal organisation of the Federal Police (its directorates) was not verified, because the force's official website was unreachable.",
        'The number and boundaries of the local police zones were not researched.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Belgium',
      summary:
        'The ordinary hierarchy from the justices of the peace to the Court of Cassation, plus the two separate top courts: the Constitutional Court and the Council of State.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'be-ejustice-justice',
        'be-ejustice-specialised',
        'be-cassation',
        'be-constitution',
      ],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The ordinary courts run from the justices of the peace and police courts, through the courts of first instance in the twelve judicial districts, to five courts of appeal (Brussels, Liège, Mons, Ghent and Antwerp), and finally the Court of Cassation (Hof van Cassatie / Cour de cassation) at the apex. Under Article 147 of the Constitution there is one such court "for all Belgium", and it "has no competence over the substance of the case".',
          claim: 'fact',
          sources: ['be-ejustice-justice', 'be-cassation'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Cassation reviews the law, not the facts',
          text: 'The Court of Cassation is not a third instance. In its own words it "is not a third degree jurisdiction", "does not judge the dispute for a third time", and "analyses the legality of the rulings and does not know of the facts of the case". It checks whether the lower courts applied the law correctly; if they did not, it quashes and sends the case back. This is the civil-law model of a supreme court, and it is why the official English "Supreme Court" for Article 147 can mislead a common-law reader.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Constitutional Court (Grondwettelijk Hof / Cour constitutionnelle)',
              description:
                'A separate court of twelve judges that "examines conformity of acts, decrees and ordinances with the Constitution" and "oversees proper division of powers between the federated entities". It may annul and suspend legislation — the constitutional-review function that the Netherlands, by contrast, does not give any court.',
            },
            {
              term: "Council of State (Raad van State / Conseil d'État)",
              description:
                'The supreme administrative court, "both an advisory and a judicial institution": it may annul and suspend administrative acts and acts as a court of cassation for the inferior administrative courts. Administrative law does not funnel into the ordinary Court of Cassation.',
            },
            {
              term: 'One judiciary, three languages',
              description:
                'The courts operate in Dutch, French and German according to the linguistic area, and the Constitutional Court is composed equally of Dutch-speaking and French-speaking judges — a structural reflection of the federal state within a unitary judiciary.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The detailed jurisdiction of each court, the labour and business courts, the assize courts for the most serious crimes, and the routes of appeal have not been researched from the primary Judicial Code and are not described.',
        },
      ],
      uncertainty: [
        'The count of five courts of appeal and twelve judicial districts is taken from the EU e-Justice Portal; the underlying Judicial Code was not read in full.',
        "The assize courts (cour d'assises / hof van assisen) for serious crimes are noted as existing but not described.",
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Belgium',
      summary:
        "The Public Prosecutor's Office (the parquet / parket) — constitutionally independent in individual cases, yet subject to the minister's power to order prosecutions and set criminal policy.",
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['be-constitution', 'be-ejustice-justice'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prosecution in Belgium is conducted by the Public Prosecutor\'s Office (Openbaar Ministerie / Ministère public), known as the parket / parquet. Its members are the "standing judges" (staande magistratuur / magistrature debout) — magistrates who bring prosecutions — as distinct from the "sitting judges" (zittende magistratuur / magistrature assise) who adjudicate. The prosecution service is part of the magistracy, not the police.',
          claim: 'fact',
          sources: ['be-ejustice-justice'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Independent in the case, but not from criminal policy',
          text: 'Belgium sits between the Irish and Dutch arrangements. Article 151 §1 of the Constitution provides that "the public prosecutor is independent in conducting individual investigations and prosecutions" — so it is constitutionally protected from interference in the individual case. But the same article preserves "the right of the competent minister to order prosecutions and to enact binding directives of criminal policy". So the Belgian prosecutor is independent in deciding the individual case, yet the Minister of Justice may direct that a prosecution be brought and may set the general policy the prosecution follows. That is a different balance from the independent Irish DPP and from the minister-led Dutch OM alike.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page does not settle',
          text: "This page states the constitutional position of the prosecution as the sources describe it. It does not research how the minister's power to order prosecutions or to set criminal policy is used in practice, nor the internal hierarchy of the prosecutors' offices.",
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        "The organisation of the prosecutors' offices (the federal prosecutor, the prosecutors general at the courts of appeal, the King's prosecutors) was not researched in detail.",
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Belgium',
      summary:
        'How the magistracy directs investigation: the public prosecutor leads the ordinary enquiry, and an investigating judge conducts the judicial investigation for more intrusive measures; the police carry it out.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['be-ejustice-justice', 'be-constitution'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: "Criminal investigation in Belgium is directed by the magistracy, not the police. In the ordinary investigation (the information / opsporingsonderzoek) the public prosecutor directs the enquiry; where more intrusive coercive measures are needed, an investigating judge (juge d'instruction / onderzoeksrechter) is appointed to conduct a judicial investigation (the instruction / gerechtelijk onderzoek). The police carry out the investigative acts under that direction.",
          claim: 'fact',
          sources: ['be-ejustice-justice'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The investigating judge',
          text: 'The investigating judge is a distinctively civil-law figure with no clean common-law equivalent: a member of the judiciary who directs the gathering of evidence, both for and against the suspect, and who authorises the most intrusive measures. This page describes that two-track structure — prosecutor-led ordinary investigation, judge-led judicial investigation — as the official sources present it; it is our framing of why the allocation matters, grounded in those sources.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who directs the investigation and who carries it out. It does not describe investigative techniques, surveillance or forensic methods, or evidential thresholds at an operational level, and nothing here would help a person anticipate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The precise powers of the investigating judge and the judicial controls on coercive measures were not researched from the primary Code of Criminal Procedure.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Belgium',
      summary:
        'Prisons are a federal responsibility — and a properly scoped Council of Europe figure showing the system above capacity at the start of 2024.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['be-constitution', 'coe-space-i-2024'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [BE_PRISON_DENSITY],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prisons and the enforcement of custodial sentences in Belgium are a federal responsibility, run by the federal justice administration rather than by the Communities or Regions. Because the system is federal and national, a figure for the whole system describes the whole system, with none of the sub-national aggregation that qualifies a German or United States prison figure.',
          claim: 'fact',
          sources: ['be-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Prison numbers, stated with their limits',
          text: "The Council of Europe's Annual Penal Statistics (SPACE I 2024) record that on 31 January 2024 Belgian prisons held 12,041 people, including those on remand, against a total capacity of 10,680 places — a prison density of 112.7 inmates per 100 places. That density above 100 means the system as a whole held more people than its stated capacity on that day. Three qualifications travel with the figure: it is a single-day snapshot, not an annual average; a national density does not establish the position of any individual prison; and SPACE I warns that its levels are not to be compared between countries, so this supports no comparison with the other country pages.",
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: "The federal prison administration's internal structure (its Directorate-General of Penitentiary Institutions was not confirmed from a reachable official page), the individual prisons, non-custodial sanctions, and the inspection of prison conditions have not been researched for this pilot and are not described.",
        },
      ],
      uncertainty: [
        'The specific federal directorate that runs the prisons was not confirmed from a reachable official page; only the federal character of the prison system is stated as sourced.',
        'Youth detention, which involves Community competences, and non-custodial sanctions were not researched.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Belgium',
      summary:
        'The High Council of Justice — a constitutional body "for all Belgium" — with an honest note on the police-oversight and ombudsman bodies this pilot could not confirm from primary sources.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: ['be-constitution'],
      relatedGuides: ['why-justice-systems-need-oversight', 'what-is-justice'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Belgium has a constitutional judicial council. Article 151 of the Constitution establishes a High Council of Justice (Hoge Raad voor de Justitie / Conseil supérieur de la Justice) "for all Belgium", composed of a Dutch-speaking and a French-speaking college. It provides external oversight of the judiciary — proposing candidates for judicial appointment, handling complaints about the functioning of the courts, and issuing advice — and it was created in the constitutional revision that followed the crisis of the 1990s.',
          claim: 'fact',
          sources: ['be-constitution'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Independence guaranteed, appointments constrained',
          text: 'Article 151 does two things at once: it guarantees that judges are independent in their jurisdictional functions and that the prosecutor is independent in individual cases, and it channels judicial appointments through the High Council of Justice, so that appointment to the bench does not rest on political patronage alone. The King appoints judges and the officers of the Court of Cassation under conditions set by law.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'An honest gap',
          text: 'Belgium has a standing external committee that oversees the police and reports to Parliament, and a federal ombudsman, but this pilot did not confirm their mandates from reachable official sources, so they are not described here beyond this note. Their absence from the page is a limit of our research, stated rather than filled.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The police-oversight committee (Comité P / Comité permanent de contrôle des services de police) and the federal ombudsman are named in general terms but were not confirmed from a primary official source.',
        'The powers and findings of the High Council of Justice were not researched in detail; only its constitutional basis and composition are stated.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Belgium',
      summary:
        'Every source used for the Belgium pages, what each supports, how it was accessed, and where its scope ends.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      reviewedOn: '2026-07-26',
      factsVerifiedOn: '2026-07-26',
      temporalScope: 'current',
      sources: [
        'be-constitution',
        'be-cassation',
        'be-police-law-1998',
        'be-ejustice-justice',
        'be-ejustice-specialised',
        'coe-space-i-2024',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: "The Belgium pages rest on six sources: the House of Representatives' official English translation of the Constitution, the Court of Cassation's own site, the consolidated Law of 7 December 1998 on the integrated police (from the official Justel database), two European e-Justice Portal pages (the ordinary courts and prosecution, and the specialised courts), and the Council of Europe's prison statistics. Each was read or retrieved and confirmed on 26 July 2026, and independently re-checked in an adversarial verification pass.",
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'How these sources were accessed, and what could not be reached',
          text: "The Constitution was read in the House of Representatives' official English translation; the 1998 police law from the official Justel database; the Court of Cassation and e-Justice pages read directly. Two official sites could not be reached: the Federal Police's own website (unreachable) and the belgium.be portal (which refused automated requests). Because of that, the Federal Police's internal directorates and the federal prison directorate are not asserted, and the police-oversight and ombudsman bodies are named only in general terms. The source register records the access path for each source.",
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/belgium-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Belgium',
      summary:
        'Belgium places its forensic institute under justice rather than the police: a State scientific establishment attached to the Ministry of Justice, working at the request of the judicial authorities — beside the federal judicial police’s own technical and scientific police, with a central laboratory and five regional ones.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'be-ar-1971-incc',
        'be-justice-incc',
        'be-police-law-1998',
        'be-ar-2006-police-federale',
        'be-incc-qualite',
        'be-belac-241-test',
        'be-code-instruction-criminelle',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies perform forensic examination and forensic medicine in Belgium, and where they sit. Nothing here describes a technique, says what any examination can or cannot show, or bears on whether a court may use a result. Those are claims about evidence in criminal cases, they need a different kind of source, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'The Institut national de criminalistique et de criminologie is a State scientific establishment, not part of the police. The royal decree of 5 November 1971 provides that "Il est créé un établissement scientifique de l\'Etat" under that name and that "L\'Institut est rattaché au Ministère de la Justice". The justice ministry describes it as a federal scientific establishment with separate management, directly under the Minister of Justice.',
          claim: 'fact',
          sources: ['be-ar-1971-incc', 'be-justice-incc'],
        },
        {
          kind: 'paragraph',
          text: 'Its missions are set by the same decree, and they begin with the judiciary: "d\'analyser, à la demande des autorités judiciaires compétentes, les données matérielles rassemblées à l\'occasion de la constatation des infractions" — to analyse, at the request of the competent judicial authorities, the material evidence gathered when offences are established. The decree also has it act "en tant que laboratoire de référence dans le domaine de la criminalistique" and, on terms the King sets, "d\'exercer les fonctions de laboratoire central de police technique et scientifique". The justice ministry adds that it creates and maintains forensic databases and takes part in the scientific coordination of the federal police’s technical and scientific laboratories.',
          claim: 'fact',
          sources: ['be-ar-1971-incc', 'be-justice-incc'],
        },
        {
          kind: 'paragraph',
          text: 'The police have forensic laboratories of their own, and the law places them beside the institute rather than over it. The 1998 law organising the integrated police gives the federal judicial police "la police technique et scientifique, sans préjudice des attributions de l\'Institut National de Criminalistique et de Criminologie". The royal decree of 14 November 2006 assigns "les missions de police technique et scientifique" to the federal judicial police, with a central directorate whose laboratory must be accredited for fingerprint work, and laboratories in the judicial directorates "d\'Anvers, de Bruxelles, de Charleroi, de Flandre Orientale et de Liège" that must be accredited for DNA-profile and fingerprint work. That is a legal requirement; whether each laboratory meets it was not established.',
          claim: 'fact',
          sources: ['be-police-law-1998', 'be-ar-2006-police-federale'],
        },
        {
          kind: 'paragraph',
          text: 'On the institute’s accreditation, what can be said is what its own documents state. Its page says that ISO/IEC 17025:2017 "s’applique à la majorité des activités de laboratoire", and it publishes certificate 241-TEST from the Belgian accreditation body, under EN ISO/IEC 17025:2017, whose stated period of validity runs from 16 December 2021 to 28 September 2026. That date had passed when this page was researched, and whether the accreditation was renewed was not established.',
          claim: 'fact',
          sources: ['be-incc-qualite', 'be-belac-241-test'],
        },
        {
          kind: 'paragraph',
          text: 'Forensic medicine is set out in the Code of Criminal Procedure rather than in either body’s texts. In a violent death, or one whose cause is unknown and suspicious, the public prosecutor "se fera assister d\'un ou de deux" doctors, "qui feront leur rapport sur les causes de la mort et sur l\'état du cadavre". No forensic-medicine institute is named in what was read.',
          claim: 'fact',
          sources: ['be-code-instruction-criminelle'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'An institute under justice, laboratories in the police',
          text: 'Belgium holds both shapes at once: a scientific institute attached to the justice ministry and working for the judicial authorities, and laboratories inside the federal judicial police whose function is exercised without prejudice to the institute’s. [Finland](/countries/finland/forensics) keeps its national laboratory inside the police instead; [the Netherlands](/countries/netherlands/forensics) places its forensic institute outside the police altogether.',
        },
      ],
      uncertainty: [
        'ACCREDITATION IS NOT CLAIMED AS CURRENT. The certificate the institute publishes states a validity ending on 28 September 2026, before this page was researched; whether it was renewed was not established, and the accreditation body’s own register assembles its list in the browser and could not be read.',
        'The federal police laboratories are required by decree to be accredited for named activities. Whether each is accredited was not established, and nothing here says it is.',
        'The federal police’s own site answered HTTP 403 to an automated request, so its laboratories are described from the decree that organises them rather than from their own account.',
        'How work is divided between the institute and the police laboratories in practice was not researched.',
        'Which doctors perform forensic examinations, and under what organisation, was not researched beyond the Code’s provision.',
        'How a defendant obtains an independent forensic examination in Belgium was not researched.',
        'Nothing on this page says anything about what a forensic technique can establish, how well it works, or whether a court may use a result.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in Belgium',
      summary:
        'Belgium has no border agency: border control is a mission of the federal level of its single integrated police, which also holds the sea. Customs is an administration of the finance ministry; refusal of entry, residence and removal are decided for the interior minister, refugee status by a commissioner general, and animal and food controls at the border by the food-safety agency.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-10-10',
      factsVerifiedOn: '2026-10-10',
      temporalScope: 'current',
      sources: [
        'be-police-law-1998',
        'be-ar-2006-police-federale',
        'be-loi-fonction-police-1992',
        'be-lgda-1977',
        'be-finances-douanes-missions',
        'be-loi-etrangers-1980',
        'be-dofi-about',
        'be-dofi-refusal-entry',
        'be-afsca-pays-tiers',
        'eu-sbc-2016-399-consolidated',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies exist at the Belgian border, which statute or decree constitutes each, and which function it gives them. Every body here is described from the law that governs it, and from its own published account where one could be read, rather than from another body’s account of it. Nothing below describes enforcement practice, detention, asylum procedure, any visa requirement, or how any power is exercised against a person — those are claims of a different kind, needing different evidence, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Belgium does not have a border agency. Its police is one integrated service on two levels — "Les services de police sont organisés et structurés à deux niveaux : le niveau fédéral et le niveau local, lesquels assurent ensemble la fonction de police intégrée." — and border control is a mission of the federal level. The royal decree of 14 November 2006 gives the federal police\'s directorate-general of administrative police "les missions de police administrative spécialisées et l\'appui à ces missions en matière de contrôle aux frontières", alongside traffic, railway, navigation and aviation policing. For those administrative-police missions, "la police fédérale est placée sous l\'autorité du ministre de l\'Intérieur".',
          claim: 'fact',
          sources: ['be-police-law-1998', 'be-ar-2006-police-federale'],
        },
        {
          kind: 'paragraph',
          text: 'The same police holds the sea. The Police Function Act provides that "(La police fédérale) est chargée d\'exercer les missions de police maritime et de police de la navigation", and the 2006 decree constitutes a navigation police "qui se compose de services centraux et déconcentrés". At sea, the federal police\'s administrative-police missions run "dans la mer territoriale belge, la zone économique exclusive et sur le plateau continental, sous l\'autorité du gouverneur de la province de Flandre occidentale" — under the governor of a province rather than a minister.',
          claim: 'fact',
          sources: [
            'be-loi-fonction-police-1992',
            'be-ar-2006-police-federale',
            'be-police-law-1998',
          ],
        },
        {
          kind: 'paragraph',
          text: 'Goods belong to an administration of the finance ministry. The General Law on Customs and Excise defines "administration ou douane" as the Administration générale des douanes et accises, or the Federal Public Service Finances "auquel elle appartient". The administration describes its own missions as financing the Union and Belgium "en percevant les droits d\'accise, les droits de douane et la T.V.A. (à l\'importation)", and protecting them from unfair and illegal trade.',
          claim: 'fact',
          sources: ['be-lgda-1977', 'be-finances-douanes-missions'],
        },
        {
          kind: 'paragraph',
          text: 'Who may enter and stay is decided for the interior ministry. Under the Act of 15 December 1980, a refusal of entry is a decision of the minister or a delegate — "La décision est prise par le ministre ou, sauf dans le cas visé à l\'alinéa 1er, 6°, par son délégué." — and an order to leave the territory is given the same way; refugee status is for the Commissioner General for Refugees and Stateless Persons. The Immigration Office describes itself as "the largest directorate-general within the Federal Public Service Home Affairs", says "the IO is responsible for the application of the Law of 15 December 1980", and that "It combats illegal immigration and ensures the return or forced removal of illegal residents".',
          claim: 'fact',
          sources: ['be-loi-etrangers-1980', 'be-dofi-about'],
        },
        {
          kind: 'paragraph',
          text: 'The border keeps a part of that decision, and the statute names it by function rather than by body: "Les autorités chargées du contrôle aux frontières peuvent prendre la décision elles-mêmes dans les cas visés à l\'alinéa 1er, 1° ou 2°" — the border-control authorities may refuse entry themselves in two of the cases the article lists. The Police Function Act, separately, charges the police services with enforcing the rules on the entry, stay, establishment and removal of foreigners.',
          claim: 'fact',
          sources: ['be-loi-etrangers-1980', 'be-loi-fonction-police-1992'],
        },
        {
          kind: 'paragraph',
          text: 'Animal and food controls at the border belong to the food-safety agency, which says so of itself: regulated animals and goods entering the Union "doivent obligatoirement être soumis à des contrôles officiels dans un poste de contrôle frontalier (PCF)", and "En Belgique, l’autorité compétente est l’AFSCA."',
          claim: 'fact',
          sources: ['be-afsca-pays-tiers'],
        },
        {
          kind: 'paragraph',
          text: 'The Union layer is written into the Belgian statute and into the Immigration Office’s own account. The 1980 Act refers to the "Code frontières Schengen", and the Office gives the legal basis of a refusal of entry as "Article 14 of the Schengen Borders Code" together with "Chapter II of the Belgian Immigration law of 15.12.1980".',
          claim: 'fact',
          sources: [
            'be-loi-etrangers-1980',
            'be-dofi-refusal-entry',
            'eu-sbc-2016-399-consolidated',
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A border held by the federal level of one police',
          text: 'Every system described here is set side by side in [who guards the border](/comparisons/who-guards-the-border). Belgium answers the first question with the federal level of a single integrated police, whose border mission sits beside its traffic, railway, navigation and aviation policing — and which holds the sea under a provincial governor. [Austria](/countries/austria/border-and-customs) also puts its border with the police, but in an Act that says in terms its border control covers the ground between crossings; [Germany](/countries/germany/border-and-customs) puts it with a federal police force rather than with one level of an integrated service.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'What is not established here',
          text: 'Who holds the land border between crossing points was not established: the decree states the federal police’s border-control mission in general terms, and nothing read draws that line. The federal police’s own portal answered HTTP 403 to an automated request, so the police are described from the laws and the decree that organise them, not from their own account. The coast guard’s legal basis, Frontex and any controls at internal borders were not researched.',
        },
      ],
      uncertainty: [
        'WHO HOLDS THE LAND BORDER BETWEEN CROSSING POINTS IS NOT ESTABLISHED. The decree states a border-control mission in general terms, and nothing read allocates the ground between crossings to any body.',
        'The federal police’s own portal answered HTTP 403 to an automated request on 2026-10-10. Nothing here says the federal police lacks any function: it is described from the laws and decree that constitute it, which is a narrower thing than its own account.',
        'The border-control authorities the Aliens Act names by function are not identified by body in anything read, and no body is assigned to them here.',
        'The coast guard’s legal basis and composition were not researched.',
        'Frontex, and whether controls are in force at any internal border, were not researched.',
        'Plant-health control at the border was not established from the responsible authority’s own source.',
        'The powers themselves were not researched. These pages establish which body holds which task, not what an officer may do.',
        'Asylum procedure, detention, visa requirements and removal are not described anywhere on this page.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Belgium',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'Belgian institutional history — the 1831 Constitution, the successive state reforms that built the federal structure, the abolition of the gendarmerie and the 1998 police reform, and the post-Dutroux creation of the High Council of Justice — cannot be written responsibly from general knowledge and requires scholarly and archival sources not consulted here.',
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Belgium',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-26',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires each milestone to carry its own verified source and date. The dated facts established in this pilot — the Law of 7 December 1998 on the integrated police (operational 1 January 2001) — are a start, but a responsible timeline needs primary sources for each milestone, which were not assembled here.',
    },
  ],
};
