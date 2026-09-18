import type { ProsecutionStructure } from './types';

/**
 * Who prosecutes, and where the prosecution service sits.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS THE SECOND COMPARISON AND NOT THE TWENTIETH
 * ---------------------------------------------------------------------------
 * The first comparison, `who-polices-what`, existed alone for a reason: a comparison is the most
 * error-prone thing this platform does, and the registry's shape is meant to make it obvious that
 * comparisons are rare and expensive rather than a template to be filled in per topic.
 *
 * This one earns its place because the word "prosecutor" hides more than almost any other term on
 * the site. Italy's magistrate-prosecutor, Portugal's autonomous service, Austria's chain of
 * instruction ending in a minister, Poland's Prosecutor-General who IS the Minister of Justice,
 * and an elected county attorney in the United States are five different institutions sharing one
 * English noun, and a reader who knows one of them will read the others wrongly.
 *
 * ---------------------------------------------------------------------------
 * WHERE THE ANSWERS COME FROM
 * ---------------------------------------------------------------------------
 * Every cell restates a claim already published in that country's prosecution module, citing the
 * same source that module cites. Nothing here is new research, and nothing here is a new claim:
 * this is the existing, fact-checked corpus in a shape that can be read across.
 *
 * `unknown` appears often, and on purpose. Several dossiers say in terms that they did not
 * research the minister's power to instruct in an individual case, or who directs the
 * investigation. Those are the most contested facts in the whole subject, and filling the cell
 * from the general shape of the system is exactly the invention the whole platform exists not to
 * do. An empty cell is the honest one.
 *
 * NO SCORE, NO RANK, NO 'INDEPENDENCE INDEX'. The three placement questions overlap deliberately
 * so that a system can answer yes to more than one; forcing a single enumerated placement would
 * make Austria \u2014 constitutionally an organ of the judiciary AND bound by instructions
 * terminating in the executive \u2014 into a lie.
 */
export const PROSECUTION_STRUCTURES: readonly ProsecutionStructure[] = [
  {
    countrySlug: 'england-and-wales',
    countryCode: 'GB',
    countryName: 'England and Wales',
    summary:
      'A prosecution service that describes itself as independent of police and government, headed by a Director who by statute acts under the superintendence of the Attorney General.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Crown Prosecution Service prosecutes criminal cases investigated by police and other bodies across England and Wales.',
        sources: ['ew-cps-about'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The service describes itself as a non-ministerial department — a government department led by civil servants — not as part of the courts.',
        sources: ['ew-cps-about'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'Neither answer is honest on its own. The service states that it is “independent of police and the government”, and section 3 of the Prosecution of Offences Act 1985 provides that the Director “shall discharge his functions … under the superintendence of the Attorney General”. Both are recorded; what superintendence entails was not researched.',
        sources: ['ew-cps-about', 'ew-posa-1985-s3'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The independence the service claims is a matter of its own description and its statutory form, not a separate constitutional standing.',
        sources: ['ew-cps-about'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'The police investigate. The service states that it determines charges for complex cases and advises police during investigations, which is neither directing the investigation nor standing apart from it.',
        sources: ['ew-cps-about'],
      },
    },
    asymmetryNote:
      'This row is England and Wales, not the United Kingdom. Scotland and Northern Ireland have their own prosecution arrangements, neither of which is described here or anywhere else on this platform.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'scotland',
    countryCode: 'GB',
    countryName: 'Scotland',
    summary:
      'One service that prosecutes crime, investigates every sudden or unexplained death on behalf of the Lord Advocate, and investigates criminal allegations against on-duty police officers.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Crown Office and Procurator Fiscal Service describes itself as Scotland’s prosecution service.',
        sources: ['sc-copfs-about'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is a prosecution service and death investigation authority, not a court.',
        sources: ['sc-copfs-about'],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The office of the Lord Advocate, and the relationship between the Lord Advocate and the Scottish Government, were not established from anything read.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read establishes a constitutional standing for the service.',
        sources: [],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'Crime is reported to the prosecutor, who processes reported crimes and prepares cases. Two categories are investigated by the service itself rather than reported to it: deaths, on behalf of the Lord Advocate, and criminal allegations against on-duty police officers.',
        sources: ['sc-copfs-about'],
      },
    },
    asymmetryNote:
      'The combination of prosecution, death investigation and police-conduct investigation in one service is unique among the systems compared here. In England and Wales the death-investigation work belongs to coroners, who are part of the judiciary rather than the prosecution.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'northern-ireland',
    countryCode: 'GB',
    countryName: 'Northern Ireland',
    summary:
      'A single principal prosecuting authority led by a Director appointed by the Attorney General for Northern Ireland.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Public Prosecution Service describes itself as the principal prosecuting authority in Northern Ireland.',
        sources: ['ni-pps-about'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is a prosecuting authority, described separately from the courts.',
        sources: ['ni-pps-about'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'Both the Director and the Deputy Director are public appointments made by the Attorney General for Northern Ireland. What that entails beyond appointment was not researched.',
        sources: ['ni-pps-about'],
      },
      constitutionallyAutonomous: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read establishes a constitutional standing for the service.',
        sources: [],
      },
      directsInvestigation: {
        state: 'absent',
        note: 'The service makes prosecution decisions in cases investigated by the police and considers cases investigated by other statutory authorities; it does not describe itself as directing the investigation.',
        sources: ['ni-pps-about'],
      },
    },
    asymmetryNote:
      'This is the thinnest row in the comparison, and for a recorded reason: the police service and the police ombudsman in Northern Ireland both decline automated requests, so less is established here than for any other system.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'france',
    countryCode: 'FR',
    countryName: 'France',
    summary:
      'Prosecutors are magistrates of the same body as judges, organised in a hierarchical parquet, with the Ministry of Justice describing the limits on the instructions they may receive.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The parquet is a single national hierarchy running from the procureur g\u00e9n\u00e9ral at the Cour de cassation down to first-instance procureurs de la R\u00e9publique.',
        sources: ['fr-justice-parquet'],
      },
      insideJudiciary: {
        state: 'present',
        note: 'Prosecutors and judges are both magistrats drawn from the same body; the parquet is the "magistrature debout" within the magistrature.',
        sources: ['fr-justice-parquet'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'The parquet is part of the magistrature and simultaneously subject to the Ministry of Justice on the instructions it may receive; neither "inside the ministry" nor "free of it" states the arrangement.',
        sources: ['fr-justice-parquet', 'fr-cpp-art-12'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The parquet has no separate constitutional standing outside the judicial authority.',
        sources: ['fr-constitution-1958'],
      },
      directsInvestigation: {
        state: 'present',
        note: 'Article 12 of the Code of Criminal Procedure places the judicial police under the direction of the procureur de la R\u00e9publique.',
        sources: ['fr-cpp-art-12'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'germany',
    countryCode: 'DE',
    countryName: 'Germany',
    summary:
      'Prosecution offices are attached to the courts and are overwhelmingly Land institutions, with a statutory right of supervision and direction allocated along the federal structure.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Because the courts are overwhelmingly Land courts, the prosecution offices attached to them are overwhelmingly Land institutions; there is no single national service.',
        sources: ['de-gvg-141', 'de-grundgesetz'],
      },
      insideJudiciary: {
        state: 'different-function',
        note: '\u00a7 141 GVG attaches a prosecution office to every court, which is neither membership of the judiciary nor separation from it.',
        sources: ['de-gvg-141'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: '\u00a7 147 GVG allocates the right of supervision and direction to the Federal Minister of Justice for federal prosecutors and to the Land justice administration for Land prosecutors.',
        sources: ['de-gvg-147'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutional autonomy is claimed; the supervision power is statutory and follows the federal structure.',
        sources: ['de-gvg-147'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'The Federal Minister of Justice\u2019s supervisory power reaches the federal prosecutors and stops there. Supervision of a Land prosecutor is a matter for that Land.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'united-states',
    countryCode: 'US',
    countryName: 'United States',
    summary:
      'Prosecution is split between a federal service of presidentially appointed attorneys and separately organised state and local prosecutors, most of whom are locally elected.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Prosecution is split between the federal system and the states, and within the states between separately organised local offices.',
        sources: ['us-const-amend-10'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'State and local prosecution is organised in the executive branch of state government.',
        sources: ['us-bjs-prosecutors'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'Federal prosecutors are appointed by the President with Senate consent; state and local prosecutors answer to no national ministry at all.',
        sources: ['us-attorneys-28usc541-547', 'us-bjs-prosecutors'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutionally autonomous prosecution body; the Tenth Amendment reservation is what leaves prosecution to the states.',
        sources: ['us-const-amend-10'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'Most chief local prosecutors are locally elected, which is a selection method no other system in this comparison uses.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'ireland',
    countryCode: 'IE',
    countryName: 'Ireland',
    summary:
      'A single independent statutory Director of Public Prosecutions, separate from both the police who investigate and the government that appoints.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'Prosecution is led by the Director of Public Prosecutions, an independent statutory office established under the Prosecution of Offences Act 1974.',
        sources: ['ie-dpp'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The DPP is a statutory office separate from the courts.',
        sources: ['ie-dpp'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'The Director is, in the office\u2019s own words, "independent in the performance of her functions".',
        sources: ['ie-dpp'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The independence is statutory rather than a separate constitutional standing.',
        sources: ['ie-dpp'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'The Gard\u00ed investigate and the DPP decides whether to prosecute; for summary matters the DPP gives general directions and specific direction when asked.',
        sources: ['ie-dpp'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'japan',
    countryCode: 'JP',
    countryName: 'Japan',
    summary:
      'Four tiers of Public Prosecutors\u2019 Offices, with the charging decision and the discretion whether to prosecute belonging to the prosecutor.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Ministry of Justice describes four types of Public Prosecutors\u2019 Office in a single national structure headed by the Supreme Public Prosecutors\u2019 Office.',
        sources: ['jp-moj-prosecutors'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The offices are described by the Ministry of Justice, not as part of the courts.',
        sources: ['jp-moj-prosecutors'],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No separate constitutional standing is described in the sources read.',
        sources: ['jp-moj-prosecutors'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'Under the Code of Criminal Procedure the charging decision and the discretion whether to prosecute belong to the prosecutor; direction of the police investigation was not established.',
        sources: ['jp-code-criminal-procedure'],
      },
    },
    asymmetryNote:
      'The Minister of Justice\u2019s power of general direction is governed by the Public Prosecutor\u2019s Office Act, which is not available in official English and was deliberately not described.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'brazil',
    countryCode: 'BR',
    countryName: 'Brazil',
    summary:
      'A permanent institution on its own constitutional footing, outside the executive and outside the judiciary.',
    answers: {
      singleNationalService: {
        state: 'different-function',
        note: 'The Minist\u00e9rio P\u00fablico is one institution constitutionally, organised into federal and state branches.',
        sources: ['br-cf-1988', 'br-mpu-institucional'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The Constitution places it on its own footing rather than within the judiciary.',
        sources: ['br-cf-1988'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'It is not part of the executive.',
        sources: ['br-cf-1988'],
      },
      constitutionallyAutonomous: {
        state: 'present',
        note: 'Article 127 defines it as a permanent institution essential to the jurisdictional function of the State, on its own constitutional footing.',
        sources: ['br-cf-1988'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'canada',
    countryCode: 'CA',
    countryName: 'Canada',
    summary:
      'Prosecution is split between a federal Director of Public Prosecutions and separately organised provincial Crown services, by offence type and geography.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Prosecution is split between the federal Public Prosecution Service and the provinces.',
        sources: ['ca-dpp-act', 'ca-constitution-1867'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The federal service is headed by a Director of Public Prosecutions under statute, not by the courts.',
        sources: ['ca-dpp-act'],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The federal Director\u2019s office is statutory.',
        sources: ['ca-dpp-act'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'australia',
    countryCode: 'AU',
    countryName: 'Australia',
    summary:
      'Whoever made the law that was broken provides the prosecutor: Commonwealth offences to the CDPP, everything else to the state and territory services.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Because there is no national criminal code, the everyday work is done by the state and territory prosecuting services.',
        sources: ['au-cdpp', 'au-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The CDPP is a Commonwealth prosecuting service, not part of the courts.',
        sources: ['au-cdpp'],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutional autonomy is claimed in the sources read.',
        sources: ['au-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'spain',
    countryCode: 'ES',
    countryName: 'Spain',
    summary:
      'A single national Ministerio Fiscal with a constitutional basis, unaffected by the regional asymmetry that runs through policing and prisons.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Ministerio Fiscal is national and unitary \u2014 the one part of the system that is the same everywhere.',
        sources: ['es-constitution'],
      },
      insideJudiciary: {
        state: 'different-function',
        note: 'It has its constitutional basis in the title on the judiciary without being a court.',
        sources: ['es-constitution'],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'It has a constitutional basis, which is not the same as the separate-branch autonomy Brazil and Mexico give their services.',
        sources: ['es-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'A case in Catalonia investigated by the Mossos d\u2019Esquadra is prosecuted by the same national service as anywhere else, so the asymmetry in policing does not reach prosecution.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'switzerland',
    countryCode: 'CH',
    countryName: 'Switzerland',
    summary:
      'Prosecution is by default a cantonal task, with a narrow federal exception for defined federal matters.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Article 22 of the Criminal Procedure Code provides that the cantonal authorities prosecute and judge federal criminal offences, subject to legal exceptions.',
        sources: ['ch-crimpc'],
      },
      insideJudiciary: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'Federal prosecution is the exception rather than the rule: the Office of the Attorney General prosecutes a defined and narrow set of federal matters.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'netherlands',
    countryCode: 'NL',
    countryName: 'Netherlands',
    summary:
      'The Openbaar Ministerie is part of the judiciary in its own description, and the prosecutor is in charge of the criminal investigation.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Openbaar Ministerie is the national Public Prosecution Service.',
        sources: ['nl-om'],
      },
      insideJudiciary: {
        state: 'present',
        note: 'The service states that "the Public Prosecution Service and the courts together make up the judiciary".',
        sources: ['nl-om'],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No separate constitutional standing is described.',
        sources: ['nl-om'],
      },
      directsInvestigation: {
        state: 'present',
        note: 'The public prosecutor directs the investigation carried out by the police, and the decision whether and what to prosecute rests with the OM.',
        sources: ['nl-ejustice-professions'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'belgium',
    countryCode: 'BE',
    countryName: 'Belgium',
    summary:
      'Constitutionally independent in individual investigations and prosecutions, while the minister retains a power over criminal policy.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The parket / parquet is the national Public Prosecutor\u2019s Office.',
        sources: ['be-ejustice-justice'],
      },
      insideJudiciary: {
        state: 'present',
        note: 'Its members are the "standing judges" \u2014 magistrates of the judicial order.',
        sources: ['be-ejustice-justice'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'Article 151 \u00a71 protects independence in individual investigations and prosecutions while leaving the minister a role in criminal policy.',
        sources: ['be-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The independence is constitutionally granted but within the judicial order rather than as a separate branch.',
        sources: ['be-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'denmark',
    countryCode: 'DK',
    countryName: 'Denmark',
    summary:
      'A national Prosecution Service under the authority of the Ministry of Justice, with the police districts forming its bottom tier.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Prosecution Service (Anklagemyndigheden) is national, with functions set out in Chapter 10 of the Administration of Justice Act.',
        sources: ['dk-ejustice-professions', 'dk-anklagemyndigheden'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is described as under the authority of the Ministry of Justice, not as part of the courts.',
        sources: ['dk-ejustice-professions'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: 'The service is "under the authority of the Ministry of Justice".',
        sources: ['dk-ejustice-professions'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutional autonomy is described.',
        sources: ['dk-ejustice-professions'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'Police Commissioners are responsible for the investigations carried out by the police district and for the activities of the local prosecution.',
        sources: ['dk-anklagemyndigheden'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'norway',
    countryCode: 'NO',
    countryName: 'Norway',
    summary:
      'A three-level Prosecution Authority in which only the King in Council may prescribe general rules, and the Minister of Justice cannot instruct on the assessment of a case.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Prosecution Authority has three levels headed by the Director of Public Prosecutions.',
        sources: ['no-prosecution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is a prosecuting authority distinct from the courts.',
        sources: ['no-prosecution'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'The Minister of Justice cannot instruct the prosecuting authority on the assessment or decision of a case.',
        sources: ['no-prosecution'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The independence is structural \u2014 only the King in Council may prescribe general rules \u2014 rather than a separate constitutional branch.',
        sources: ['no-prosecution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'sweden',
    countryCode: 'SE',
    countryName: 'Sweden',
    summary:
      'An independent Prosecution Authority whose prosecutors lead preliminary investigations, with the Government having no power to intervene in a specific case.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Prosecution Authority is headed by the Prosecutor General.',
        sources: ['se-aklagare'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is a public authority rather than part of the courts.',
        sources: ['se-aklagare'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: '"The Swedish Government has no powers to intervene in a public authority\u2019s decisions in specific cases."',
        sources: ['se-aklagare', 'se-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The protection comes from the general Swedish rule against intervening in an authority\u2019s individual decisions rather than from a prosecution-specific constitutional standing.',
        sources: ['se-constitution'],
      },
      directsInvestigation: {
        state: 'present',
        note: 'In more serious matters the prosecutor leads the preliminary investigation and decides which inquiries the police should make.',
        sources: ['se-aklagare'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'finland',
    countryCode: 'FI',
    countryName: 'Finland',
    summary:
      'A single National Prosecution Authority describing itself as part of the judicial system, with prosecutors autonomous in prosecution decisions.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'Created in its current single-authority form by the Act on the National Prosecution Authority (32/2019).',
        sources: ['fi-prosecution'],
      },
      insideJudiciary: {
        state: 'different-function',
        note: 'The Authority describes itself as "a State authority and part of the judicial system", which is not membership of the courts.',
        sources: ['fi-prosecution'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'The ministry has an administrative role; prosecutors are autonomous in prosecution decisions.',
        sources: ['fi-prosecution', 'fi-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The independence is statutory and self-described rather than a separate constitutional standing.',
        sources: ['fi-prosecution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'italy',
    countryCode: 'IT',
    countryName: 'Italy',
    summary:
      'Prosecutors are magistrates of the same order as judges, which makes their independence a consequence of belonging to the judiciary.',
    answers: {
      singleNationalService: {
        state: 'different-function',
        note: 'Offices are attached to the tribunals, the courts of appeal and the Court of Cassation rather than forming a separate national service.',
        sources: ['it-ejustice-professions'],
      },
      insideJudiciary: {
        state: 'present',
        note: 'Prosecutors are magistrates: they and the judges belong to the same order.',
        sources: ['it-ejustice-professions', 'it-constitution'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'It is independent because it is part of the judiciary, not the executive.',
        sources: ['it-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The autonomy is that of the judiciary as a whole rather than of a separate prosecution body.',
        sources: ['it-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'portugal',
    countryCode: 'PT',
    countryName: 'Portugal',
    summary:
      'An autonomous service that is neither part of the judiciary nor under a ministry \u2014 autonomy running in two directions at once.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Minist\u00e9rio P\u00fablico is a single national service with competence under Article 219.',
        sources: ['pt-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'Unlike the Italian magistrate-prosecutor, it is a separate service.',
        sources: ['pt-constitution'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'It is not under a minister.',
        sources: ['pt-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'present',
        note: 'Article 219 gives it autonomy in the Constitution itself.',
        sources: ['pt-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'austria',
    countryCode: 'AT',
    countryName: 'Austria',
    summary:
      'Constitutionally organs of the ordinary judiciary, and simultaneously at the end of a chain of instruction terminating in the executive.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Staatsanwaltschaft is a national service.',
        sources: ['at-stag'],
      },
      insideJudiciary: {
        state: 'present',
        note: 'Members are constitutionally "organs of the ordinary judiciary" exercising investigation and indictment functions.',
        sources: ['at-bvg'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: '\u00a72(1) of the Public Prosecution Service Act places the service at the end of a chain of instruction terminating in the executive.',
        sources: ['at-stag'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No autonomy from the chain of instruction is claimed.',
        sources: ['at-stag'],
      },
      directsInvestigation: {
        state: 'present',
        note: 'The service exercises investigation and indictment functions under the constitutional provision.',
        sources: ['at-bvg'],
      },
    },
    asymmetryNote:
      'A 2026 government consultation draft proposes a Bundesstaatsanwaltschaft to depoliticise the top of the chain of instruction. It is a draft and changes nothing yet.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'czechia',
    countryCode: 'CZ',
    countryName: 'Czechia',
    summary:
      'Constitutionally placed in executive power and, on the service\u2019s own account, a component of it within the Ministry of Justice.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Public Prosecutor\u2019s Office is a single national system.',
        sources: ['cz-verejnazaloba'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The Constitution places it in executive power.',
        sources: ['cz-constitution'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: 'On the service\u2019s own account it "is conceived as a component of the executive power. It is part of the Ministry of Justice".',
        sources: ['cz-verejnazaloba'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'It has no independent constitutional standing.',
        sources: ['cz-constitution', 'cz-verejnazaloba'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'poland',
    countryCode: 'PL',
    countryName: 'Poland',
    summary:
      'The Prosecutor-General is the supreme organ of the prosecution, and that office is held by the Minister of Justice.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Prokuratura is a hierarchical national service under the Law on the Prosecutor\u2019s Office of 28 January 2016.',
        sources: ['pl-prokuratura'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'Unlike the courts it has no dedicated basis in the 1997 Constitution; its basis is statutory.',
        sources: ['pl-prokuratura'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: '"The office of Prosecutor-General is held by the Minister of Justice" (Article 1 \u00a7 2) \u2014 a personal union of the two offices.',
        sources: ['pl-prokuratura'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'There is no constitutional basis for the service at all.',
        sources: ['pl-prokuratura'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'The European Commission\u2019s 2025 Rule of Law Report records steps toward separating the two offices, but that a law to that end is yet to be adopted.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'greece',
    countryCode: 'GR',
    countryName: 'Greece',
    summary:
      'Prosecution offices belong to the judicial branch, with the Ministry of Justice responsible only for general conditions of service.',
    answers: {
      singleNationalService: {
        state: 'different-function',
        note: 'Offices are headed by the Prosecutor\u2019s Office of Areios Pagos rather than organised as one service.',
        sources: ['gr-ejustice-professions'],
      },
      insideJudiciary: {
        state: 'present',
        note: 'The offices "belong to the \u2018judicial branch\u2019 of government and participate in the administration of justice".',
        sources: ['gr-ejustice-professions', 'gr-constitution'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'The Ministry of Justice is responsible for prosecutors\u2019 general conditions of service \u2014 administrative matters only.',
        sources: ['gr-ejustice-professions'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The independence is that of the judiciary rather than a separate prosecution standing.',
        sources: ['gr-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'new-zealand',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    summary:
      'No single Director of Public Prosecutions: prosecution is superintended by the Crown\u2019s Law Officers, the Attorney-General and the Solicitor-General.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'New Zealand has no single Director of Public Prosecutions.',
        sources: ['nz-crown-law'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'Superintendence lies with the Crown\u2019s Law Officers rather than the courts.',
        sources: ['nz-crown-law'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'The Attorney-General is a Minister and the senior Law Officer; the Solicitor-General is the junior Law Officer and chief executive of the Crown Law Office.',
        sources: ['nz-crown-law'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutionally autonomous prosecution body exists.',
        sources: ['nz-crown-law'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'Where civil-law systems on this site place prosecution inside the judiciary or under a justice ministry, New Zealand splits the work between the Law Officers and others.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'south-korea',
    countryCode: 'KR',
    countryName: 'South Korea',
    summary:
      'An external agency of the Ministry of Justice whose investigative role was reduced in 2020\u20132021 and which is legislated to be abolished in its current form.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Prosecution Service is a single national structure headed by the Prosecutor General.',
        sources: ['kr-spo'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is an external agency of the Ministry of Justice.',
        sources: ['kr-spo'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: 'The Prosecution Service is "an external agency of the Ministry of Justice".',
        sources: ['kr-spo'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutional autonomy is described.',
        sources: ['kr-spo'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'Historically the prosecution directed police investigations; a 2020\u20132021 adjustment moved most criminal investigation to the police.',
        sources: ['kr-koreaherald-prosecution-2025'],
      },
    },
    asymmetryNote:
      'An amendment approved on 30 September 2025 is set to abolish the Supreme Prosecutors\u2019 Office on 1 October 2026. This row describes the arrangement as it stands.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'singapore',
    countryCode: 'SG',
    countryName: 'Singapore',
    summary:
      'One constitutional officer is both the Government\u2019s legal adviser and the Public Prosecutor.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Attorney-General "is the Public Prosecutor and has the control and direction of criminal prosecutions and proceedings".',
        sources: ['sg-cpc', 'sg-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The office is not part of the judiciary.',
        sources: ['sg-agc', 'sg-constitution'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'The office is not a Cabinet minister and is not under a justice ministry; it advises the Government under Article 35(7) while prosecuting under Article 35(8).',
        sources: ['sg-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The role is constitutionally vested but combined with the adviser role in one officer.',
        sources: ['sg-constitution'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'The Public Prosecutor has the control and direction of prosecutions and proceedings; direction of police investigation was not established.',
        sources: ['sg-cpc'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'india',
    countryCode: 'IN',
    countryName: 'India',
    summary:
      'Prosecution follows the State structure: each State has its own Directorate under the State Home Department, and the prosecutor does not direct the police.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Because prosecution tracks the State Home administration, there is no single national prosecution service.',
        sources: ['in-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'Directorates function under the administrative control of the State Home Department.',
        sources: ['in-constitution'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'The control is a State Home Department matter rather than a national justice ministry.',
        sources: ['in-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'No constitutional autonomy is described.',
        sources: ['in-constitution'],
      },
      directsInvestigation: {
        state: 'absent',
        note: 'In the common-law manner the prosecutor does not direct the police investigation.',
        sources: ['in-constitution'],
      },
    },
    asymmetryNote:
      'The Directorate of Prosecution provision is described from reputable secondary sources rather than a primary-fetched statute, and no individual State service was researched.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'indonesia',
    countryCode: 'ID',
    countryName: 'Indonesia',
    summary:
      'A government institution exercising state power in prosecution independently, whose prosecutor is dominus litis over the case.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Kejaksaan Republik Indonesia is headed by the Attorney-General.',
        sources: ['id-kejaksaan-law'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is described in its enabling law as a government institution.',
        sources: ['id-kejaksaan-law'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'It is "a government institution exercising state power in the field of prosecution \u2026 independently, free from" outside influence, which is neither ministerial subordination nor separation.',
        sources: ['id-kejaksaan-law'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The independence is stated in the enabling law rather than the Constitution.',
        sources: ['id-kejaksaan-law'],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'The prosecutor is dominus litis, controlling the direction of the prosecution; in the ordinary model the police investigate.',
        sources: ['id-kejaksaan-law'],
      },
    },
    asymmetryNote:
      'The post-2026 division of investigative authority between police and prosecution is left open pending the operative articles of the new Criminal Procedure Code.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'mexico',
    countryCode: 'MX',
    countryName: 'Mexico',
    summary:
      'A constitutionally autonomous federal prosecution body with its own legal personality, neither judicial nor ministerial.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'The federal Fiscal\u00eda sits alongside individual state fiscal\u00edas.',
        sources: ['mx-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It is neither part of the judiciary nor under a ministry.',
        sources: ['mx-constitution'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'The Constitution organises it as an autonomous public body.',
        sources: ['mx-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'present',
        note: 'Article 102-A organises it "as an autonomous public body, with its own legal personality and assets".',
        sources: ['mx-constitution'],
      },
      directsInvestigation: {
        state: 'present',
        note: 'The constitutional design gives the federal prosecution an investigation-directing role.',
        sources: ['mx-constitution'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'argentina',
    countryCode: 'AR',
    countryName: 'Argentina',
    summary:
      'A constitutionally independent organ with functional autonomy, described in its own dossier as a fourth branch alongside the other three.',
    answers: {
      singleNationalService: {
        state: 'different-function',
        note: 'The federal Ministerio P\u00fablico Fiscal is part of the broader Public Ministry; provincial services are separate.',
        sources: ['ar-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The Constitution defines the Public Ministry as an independent organ.',
        sources: ['ar-constitution'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'It has functional autonomy from the executive.',
        sources: ['ar-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'present',
        note: 'The Constitution defines it as "an independent organ with functional autonomy".',
        sources: ['ar-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'south-africa',
    countryCode: 'ZA',
    countryName: 'South Africa',
    summary:
      'A single national prosecuting authority under section 179, pairing operational independence with the political responsibility of the Justice Minister.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'Section 179 establishes "a single national prosecuting authority".',
        sources: ['za-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The NPA is not part of the judiciary.',
        sources: ['za-constitution'],
      },
      underJusticeMinistry: {
        state: 'different-function',
        note: 'Its design pairs operational independence in prosecutorial decisions with the ultimate political responsibility of the Justice Minister.',
        sources: ['za-constitution', 'za-npa-idac'],
      },
      constitutionallyAutonomous: {
        state: 'different-function',
        note: 'The authority is constitutionally established without being placed outside the three branches.',
        sources: ['za-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'kenya',
    countryCode: 'KE',
    countryName: 'Kenya',
    summary:
      'A constitutionally protected Director of Public Prosecutions who needs no consent to commence proceedings and is not under the direction of any authority.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The ODPP is a national office established by Article 157 of the Constitution.',
        sources: ['ke-constitution', 'ke-odpp'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'The office is separate from the courts and from the Attorney-General.',
        sources: ['ke-constitution'],
      },
      underJusticeMinistry: {
        state: 'absent',
        note: 'The Director "shall not be under the direction or control of any person or authority".',
        sources: ['ke-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'present',
        note: 'The protection is in Article 157 of the Constitution itself.',
        sources: ['ke-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'nigeria',
    countryCode: 'NG',
    countryName: 'Nigeria',
    summary:
      'Prosecution sits inside the executive: the Attorney-General of the Federation is a Minister of the Government and the Chief Law Officer.',
    answers: {
      singleNationalService: {
        state: 'absent',
        note: 'Prosecution is dual, at federal and state level.',
        sources: ['ng-constitution'],
      },
      insideJudiciary: {
        state: 'absent',
        note: 'It sits inside the executive.',
        sources: ['ng-constitution'],
      },
      underJusticeMinistry: {
        state: 'present',
        note: 'The Attorney-General of the Federation is "the Chief Law Officer of the Federation and a Minister of the Government of the Federation" (section 150).',
        sources: ['ng-constitution'],
      },
      constitutionallyAutonomous: {
        state: 'absent',
        note: 'The office is a Cabinet position, which is the opposite of prosecutorial autonomy.',
        sources: ['ng-constitution'],
      },
      directsInvestigation: {
        state: 'unknown',
        note: 'NOT RESEARCHED. The dossier states explicitly that this was not established, and a filled cell here would be an invention.',
        sources: [],
      },
    },
    asymmetryNote:
      'Unlike the constitutionally independent offices elsewhere in this comparison, Nigeria\u2019s prosecutors are Cabinet ministers.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'ukraine',
    countryCode: 'UA',
    countryName: 'Ukraine',
    summary:
      'A single system whose statutory functions run past bringing charges into supervising the bodies that investigate and the execution of sentences.',
    answers: {
      singleNationalService: {
        state: 'present',
        note: 'The Law on the Prosecutor’s Office provides that «Прокуратура України становить єдину систему» — a single system exercising the functions the Constitution establishes.',
        sources: ['ua-prosecution-act-1697'],
      },
      insideJudiciary: {
        state: 'unknown',
        note: 'Not established. The statutes read constitute the service and the courts separately; nothing read places the prosecution inside or outside the judiciary, and the Constitution was not read.',
        sources: [],
      },
      underJusticeMinistry: {
        state: 'unknown',
        note: 'Not researched. How the service relates to any ministry, and how prosecutors are appointed or removed, were not established.',
        sources: [],
      },
      constitutionallyAutonomous: {
        state: 'unknown',
        note: 'Not established. Article 1 refers to functions «встановлені Конституцією України», but the Constitution itself was not read for these pages and no claim about constitutional footing is made from a reference to it.',
        sources: [],
      },
      directsInvestigation: {
        state: 'different-function',
        note: 'Supervision rather than direction, on what was read. Among the service’s four statutory functions is «нагляд за додержанням законів органами, що провадять оперативно-розшукову діяльність, дізнання, досудове слідство» — supervision of the observance of the law by the bodies conducting investigation. Whether that amounts to directing it was not established, and the Code’s article listing those bodies could not be read.',
        sources: ['ua-prosecution-act-1697', 'ua-cpc-4651-prosecutor'],
      },
    },
    asymmetryNote:
      'Two of the four statutory functions are not prosecution at all — supervision of investigation, and supervision of the execution of sentences. A row that recorded only the charging function would describe a different institution.',
    factsVerifiedOn: '2026-09-18',
  },
];

export function getProsecutionStructure(countrySlug: string): ProsecutionStructure | undefined {
  return PROSECUTION_STRUCTURES.find((s) => s.countrySlug === countrySlug);
}
