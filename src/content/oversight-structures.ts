import type { OversightStructure } from './types';

/**
 * Who watches the justice system, and how far their reach goes.
 *
 * ---------------------------------------------------------------------------
 * WHY A THIRD COMPARISON, AND WHY THIS ONE
 * ---------------------------------------------------------------------------
 * Comparisons are the most error-prone thing this platform does, and the registry's shape is meant
 * to keep them rare. The first compared policing structures; the second compared prosecution,
 * because "prosecutor" hides five unrelated institutions behind one noun.
 *
 * "Oversight" hides more than either. A French inspection générale is a directorate inside the
 * force it examines. A Danish complaints authority is independent of the police AND of the
 * prosecution. A Brazilian constitutional council can order a judge's removal. A German right of
 * petition is a right held by every person against an administration, with no dedicated body at
 * all. Four institutions, four categories, one English word — and a reader who knows one of them
 * will read the others through it.
 *
 * ---------------------------------------------------------------------------
 * THE FINDING THIS TABLE EXISTS TO SHOW
 * ---------------------------------------------------------------------------
 * `coversWholeState` is the column to read first. Eight oversight modules had been deferred, and
 * seven of the eight deferrals gave the same reason in different words: oversight in that country
 * is not national. Once a quarter of the corpus says that, it stops being a gap in the research and
 * becomes a fact about the subject. A federal inspector general and a national ombudsman are not
 * two answers to one question, and a table that did not ask about reach would present them as if
 * they were.
 *
 * ---------------------------------------------------------------------------
 * WHY SO MANY CELLS ARE EMPTY, AND WHY THAT IS THE POINT
 * ---------------------------------------------------------------------------
 * A cell is filled only where the module's OWN cited sources carry the claim. Several of the early
 * country pilots name their oversight bodies accurately while citing a single constitution for a
 * page that also describes a human-rights commission, an anti-corruption agency and a
 * police-complaints authority — bodies that constitution does not establish, and which those pages
 * state plainly were reached through secondary reading rather than fetched.
 *
 * Those pages are honest about it. But a comparison cell is a claim made in a new place, and
 * restating a secondary-sourced sentence inside a table would launder it into something that looks
 * exactly like the primary-sourced cell next to it. So the cell stays `unknown` and the note says
 * where the page got it. The side effect is the most useful thing here after the scope column: this
 * table doubles as a map of which oversight modules rest on primary sources and which do not.
 *
 * NO SCORE, NO RANK. Nothing here says a system is better overseen than another. The existence of
 * an oversight body is a fact about institutional design; whether oversight works is a different
 * claim needing different evidence, and not one line of this file addresses it.
 */
export const OVERSIGHT_STRUCTURES: readonly OversightStructure[] = [
  {
    countrySlug: 'france',
    countryCode: 'FR',
    countryName: 'France',
    summary:
      'The bodies inside the police hold the investigative powers and the bodies outside it do not — the reverse of what the word "oversight" leads a reader to expect.',
    answers: {
      externalPoliceComplaints: {
        state: 'different-function',
        note: 'Neither shape fits. The two inspections générales are services of the forces they examine — the IGPN “est un service actif de la direction générale de la police nationale” — and they hold the investigative powers. The Défenseur des droits sits wholly outside and may require explanations, verify on premises, recommend and enjoin, but cannot investigate a crime or impose a sanction.',
        sources: ['fr-decret-2013-784-igpn', 'fr-loi-organique-2011-333'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Défenseur des droits, established by Article 71-1 of the Constitution and described by the organic law of 29 March 2011 as an “autorité administrative indépendante” who “ne reçoit et ne sollicite, dans l’exercice de ses attributions, aucune instruction”. Security deontology is one of five mandates.',
        sources: ['fr-constitution-1958', 'fr-loi-organique-2011-333'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'Article 65 of the Constitution establishes the Conseil supérieur de la magistrature, whose siège formation sits as the disciplinary council for sitting judges and whose parquet formation gives its opinion on disciplinary sanctions concerning prosecutors.',
        sources: ['fr-constitution-1958'],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'The two national forces are covered. The municipal police are not: the state’s own reporting guidance directs reports about a municipal police officer to the mairie of the place concerned.',
        sources: ['fr-igpn-signalement'],
      },
    },
    scopeNote:
      'National forces yes, municipal police no — a gap that follows the shape of French policing rather than a gap in the oversight design.',
    factsVerifiedOn: '2026-08-10',
  },
  {
    countrySlug: 'england-and-wales',
    countryCode: 'GB',
    countryName: 'England and Wales',
    summary:
      'A statutory complaints watchdog for the police, and for judicial independence a statutory duty on ministers rather than a council.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Independent Office for Police Conduct states that it oversees the police complaints system in England and Wales, investigates the most serious matters including deaths following police contact, and sets the standards by which police should handle complaints. It describes itself as independent.',
        sources: ['ew-iopc-about'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. The dossier describes police oversight and judicial independence and makes no claim about a general ombudsman for the administration.',
        sources: [],
      },
      judicialCouncil: {
        state: 'absent',
        note: 'Judicial independence rests on a statutory duty rather than a council: section 3 of the Constitutional Reform Act 2005 places the duty to uphold the continued independence of the judiciary on the Lord Chancellor, other Ministers of the Crown, and all with responsibility for the judiciary or the administration of justice.',
        sources: ['ew-cra-2005-s3'],
      },
      coversWholeState: {
        state: 'absent',
        note: 'England and Wales is one of the three legal systems of the United Kingdom. The bodies here reach neither Scotland nor Northern Ireland, which have their own.',
        sources: ['ew-iopc-about'],
      },
    },
    scopeNote:
      'A legal system rather than a state, and its oversight bodies stop at its boundary.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'scotland',
    countryCode: 'GB',
    countryName: 'Scotland',
    summary:
      'A dedicated commissioner for police complaints, with criminal allegations against officers in different hands entirely.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Police Investigations and Review Commissioner lists among its priorities delivering investigations, delivering Complaint Handling Reviews and audits, and strengthening independent investigation and oversight of complaints. Criminal allegations against on-duty officers are a separate route through COPFS.',
        sources: ['sc-pirc-about', 'sc-copfs-about'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. Nothing in the dossier addresses a general ombudsman for the Scottish administration.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. The Scottish Police Authority established by section 1 of the Police and Fire Reform (Scotland) Act 2012 governs the police service, not the judiciary, and no judicial body was read.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: 'Scotland is one of the three legal systems of the United Kingdom, and these bodies reach no further than it.',
        sources: ['sc-pirc-about'],
      },
    },
    scopeNote:
      'A legal system rather than a state, with its own police service and its own commissioner.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'germany',
    countryCode: 'DE',
    countryName: 'Germany',
    summary:
      'No federal police-complaints body at all: what federal law provides is a right of petition held by every person, a committee that must handle it, and a data-protection supervisor whose competence stops at the courtroom door.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'The federal level establishes none, and the Land arrangements — which are the ones that apply to almost all German policing — were not researched. An absence at one level is not an absence in the country.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'different-function',
        note: 'Not an ombudsman but a right and a committee. Article 17 of the Basic Law gives “Jedermann” the right to address written petitions and complaints to the competent authorities and to the representative assembly; Article 45c requires the Bundestag to appoint a Petitionsausschuss to handle them, and leaves the committee’s investigative powers to a federal law not read here.',
        sources: ['de-gg-art-17-petitionsrecht', 'de-gg-art-45c-petitionsausschuss'],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. The one federal supervisory office read for this dossier states its own non-competence over the judicial activity of the federal courts, which settles that office’s reach and nothing about judicial governance.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: '§ 9 BDSG makes the federal supervisor competent for “die öffentlichen Stellen des Bundes” — federal bodies. Policing and its oversight are matters for the Länder, whose arrangements differ from one to the next and are not described.',
        sources: ['de-bdsg-9-zustaendigkeit'],
      },
    },
    scopeNote:
      'Federal bodies only. In a country whose police are almost entirely the Länder’s, that is a narrow slice of the subject, and the page says so.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'united-states',
    countryCode: 'US',
    countryName: 'United States',
    summary:
      'Two federal offices pointing in opposite directions — one inward at a department, one outward at police forces the federal government does not run — and no national complaints body.',
    answers: {
      externalPoliceComplaints: {
        state: 'absent',
        note: 'There is no national police complaints body. The Inspector General’s reach is stated as “DOJ employees, operations, grantees, and contractors”, and the Special Litigation Section is a civil litigating section rather than a complaints body: it does not act for the individual harmed.',
        sources: ['us-doj-oig-about', 'us-doj-crt-special-litigation'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. Neither office read for this dossier is a general ombudsman and no claim is made about whether one exists.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. Nothing read for this dossier addresses the governance or discipline of the federal or state judiciary.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: 'Both offices are federal. Most American policing is done by state, county and municipal agencies, and the mechanisms that oversee them — review boards, state attorneys general, elected sheriffs and prosecutors — were not researched.',
        sources: ['us-doj-crt-special-litigation'],
      },
    },
    scopeNote:
      'Federal only. The Special Litigation Section reaches state and local agencies, but by civil litigation rather than by oversight jurisdiction.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'ireland',
    countryCode: 'IE',
    countryName: 'Ireland',
    summary:
      'A police ombudsman and an oversight authority, both rebuilt on 2 April 2025, replacing three bodies that older sources still name.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'Since 2 April 2025, complaints from the public about Garda personnel are received and investigated by Fiosrú, the Office of the Police Ombudsman, established under the Policing, Security and Community Safety Act 2024. It replaced the Garda Síochána Ombudsman Commission.',
        sources: ['ie-fiosru', 'ie-gov-pscsa-2024'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. The dossier describes police oversight specifically and makes no claim about a general ombudsman for the administration.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. The dossier names the courts and the Oireachtas as the ordinary mechanisms and says in terms that it does not describe them in detail.',
        sources: [],
      },
      coversWholeState: {
        state: 'present',
        note: 'An Garda Síochána is the national police service, and the bodies described oversee it throughout the State.',
        sources: ['ie-fiosru'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'brazil',
    countryCode: 'BR',
    countryName: 'Brazil',
    summary:
      'Two constitutional councils with disciplinary power — one over the judiciary, one over the Ministério Público — and no national reach over the police at all.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Not researched. The police in Brazil are state institutions and the bodies that examine them — the corregedorias and ouvidorias, and the external control of police activity by the Ministério Público — were not read.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. Neither council read for this dossier is a general ombudsman for the administration.',
        sources: [],
      },
      judicialCouncil: {
        state: 'present',
        note: 'Article 103-B § 4º gives the Conselho Nacional de Justiça competence for “o controle da atuação administrativa e financeira do Poder Judiciário e do cumprimento dos deveres funcionais dos juízes”, including taking over disciplinary proceedings in course and ordering removal, availability or retirement.',
        sources: ['br-cf-1988'],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'National for what it covers and silent on the rest. Both councils reach the judiciary and the Ministério Público throughout Brazil; neither reaches the police, whose oversight is a state matter.',
        sources: ['br-cf-1988', 'br-cnmp-sobre'],
      },
    },
    scopeNote:
      'National by institution rather than by territory: complete for two institutions, absent for a third.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'canada',
    countryCode: 'CA',
    countryName: 'Canada',
    summary:
      'One statutory commission for one police force, with the exclusion of former officers written into the Act rather than left to appointment practice.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'Section 45.29(1) of the RCMP Act establishes the Civilian Review and Complaints Commission; s. 45.29(2) makes a person ineligible if they “[are] a member or former member”; and s. 45.34(1) lets the Commission review specified activities of the Force “on the request of the Minister or on its own initiative”.',
        sources: ['ca-rcmp-act-part-vi-crcc'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. The statute read for this dossier establishes one commission for one force and says nothing about a general ombudsman.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. Nothing read for this dossier addresses the governance or discipline of the Canadian judiciary.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: 'The Commission is for the RCMP. Provinces and municipalities with their own police have their own complaints and special-investigations bodies under provincial law, none of which was researched.',
        sources: ['ca-rcmp-act-part-vi-crcc'],
      },
    },
    scopeNote:
      'One force, not one country — and which side of that line a person falls on depends on where in Canada they are.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'spain',
    countryCode: 'ES',
    countryName: 'Spain',
    summary:
      'A state ombudsman that may investigate the administration on its own initiative, and is required by its own statute to hand on anything about the administration of justice.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Not researched. The internal-affairs arrangements of the national and autonomous police forces were not read, and the ombudsman’s reach over police conduct specifically was not established.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Defensor del Pueblo is the “alto comisionado de las Cortes Generales”, elected “por una mayoría de tres quintos” of both chambers, and may under Article 9 “iniciar y proseguir de oficio o a petición de parte, cualquier investigación” into the acts and resolutions of the public administration, reaching ministers as well as officials.',
        sources: ['es-lo-3-1981-defensor', 'es-defensor-que-es'],
      },
      judicialCouncil: {
        state: 'different-function',
        note: 'The Consejo General del Poder Judicial exists and appears in the sources only as a destination: Article 13 requires the ombudsman to route complaints about the administration of justice to the Ministerio Fiscal or to the Council. Its own composition and powers were not researched.',
        sources: ['es-lo-3-1981-defensor'],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'State-wide over the public administration, and expressly not over the administration of justice — Article 13 sends that elsewhere. Several autonomous communities also have their own ombudsmen, whose statutes were not read.',
        sources: ['es-lo-3-1981-defensor'],
      },
    },
    scopeNote:
      'The limit is inside the institution’s own statute rather than at a territorial boundary.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'switzerland',
    countryCode: 'CH',
    countryName: 'Switzerland',
    summary:
      'A parliament-elected authority over federal prosecution, empowered to instruct generally and expressly barred from instructing in the individual case.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Not researched. Swiss policing is cantonal, there are twenty-six sets of arrangements, and none was read.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. Nothing read for this dossier addresses a federal or cantonal ombudsman.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. The supervisory authority read here is over the federal prosecution service, not over the judiciary.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: 'The Federal Constitution leaves to the cantons “the organisation of the courts, the administration of justice in criminal cases as well as for the execution of penalties and measures”, and the authority read here supervises the federal prosecution service only.',
        sources: ['ch-constitution', 'ch-stbog-23-aufsichtsbehoerde'],
      },
    },
    scopeNote:
      'Criminal law is unified and its administration is not, so federal oversight reaches federal prosecution and stops.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'netherlands',
    countryCode: 'NL',
    countryName: 'Netherlands',
    summary:
      'A constitutionally entrenched ombudsman appointed by parliament, which may also act of its own accord.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not established. The dossier states that it could not confirm a dedicated independent police-complaints authority from an official source, and records that as an absence in the research rather than filling it.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'Article 78a of the Constitution provides that the Nationale ombudsman investigates, on request or of its own accord, the actions of administrative authorities of the State and other administrative authorities, and is appointed by the House of Representatives.',
        sources: ['nl-constitution'],
      },
      judicialCouncil: {
        state: 'different-function',
        note: 'The Raad voor de rechtspraak is part of the judiciary but is not a court and does not adjudicate: it supports the budget, operations and administration of the courts other than the Hoge Raad. It is court administration rather than judicial discipline.',
        sources: ['nl-rechtspraak'],
      },
      coversWholeState: {
        state: 'present',
        note: 'The ombudsman’s constitutional mandate runs to administrative authorities of the State and other administrative authorities, without a territorial carve-out.',
        sources: ['nl-constitution'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'belgium',
    countryCode: 'BE',
    countryName: 'Belgium',
    summary:
      'A constitutional judicial council “for all Belgium”, in two linguistic colleges, created after the crisis of the 1990s.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not established. The dossier records that Belgium has a standing external committee overseeing the police and reporting to Parliament, but could not confirm its mandate from a reachable official source, so it is not described.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Researched and not established. A federal ombudsman is recorded as existing but its mandate was not confirmed from a reachable official source.',
        sources: [],
      },
      judicialCouncil: {
        state: 'present',
        note: 'Article 151 of the Constitution establishes a High Council of Justice “for all Belgium”, composed of a Dutch-speaking and a French-speaking college, which proposes candidates for judicial appointment, handles complaints about the functioning of the courts, and issues advice.',
        sources: ['be-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'The Constitution’s own words for the High Council of Justice are “for all Belgium”, and its two colleges are linguistic rather than territorial divisions of a single body.',
        sources: ['be-constitution'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'denmark',
    countryCode: 'DK',
    countryName: 'Denmark',
    summary:
      'A complaints authority independent of the police and of the prosecution alike — which is what makes it meaningful where the two are integrated.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Independent Police Complaints Authority, operational from 1 January 2012, investigates criminal cases against police and prosecution personnel, handles complaints about police conduct, and investigates deaths and serious injuries during police interventions or in custody. It “is independent of both the police and the prosecution service”.',
        sources: ['dk-police-complaints'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Folketingets Ombudsmand is elected by the Folketing to investigate complaints about the public administration on the statutory basis of the Ombudsman Act — an officer of Parliament rather than of the government.',
        sources: ['dk-ombudsman'],
      },
      judicialCouncil: {
        state: 'different-function',
        note: 'Domstolsstyrelsen, created 1 July 1999, administers the courts and the Minister of Justice has no power of instruction over it. That separates court administration from the ministry running the police and prosecution; it is not a disciplinary council.',
        sources: ['dk-ejustice-justice'],
      },
      coversWholeState: {
        state: 'present',
        note: 'Both the ombudsman and the complaints authority are national bodies with national mandates.',
        sources: ['dk-ombudsman', 'dk-police-complaints'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'norway',
    countryCode: 'NO',
    countryName: 'Norway',
    summary:
      'A separate national bureau that investigates crimes by police and prosecutors, sitting outside the chain that would otherwise be investigating its own.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'Spesialenheten for politisaker is a national investigation and prosecution agency whose purpose is to investigate cases where employees of the police or the prosecuting authority are suspected of criminal offences committed in the course of duty — outside the ordinary police and prosecution chain.',
        sources: ['no-spesialenheten'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'Sivilombudet is appointed by the Storting to safeguard individuals’ rights in their dealings with the public administration and “is an independent body”. It also hosts Norway’s National Preventive Mechanism under the UN torture-prevention protocol, visiting police custody facilities and prisons.',
        sources: ['no-sivilombudet'],
      },
      judicialCouncil: {
        state: 'different-function',
        note: 'Domstoladministrasjonen is the independent agency responsible for the central administration of the courts and does not interfere in judicial decisions — administration rather than discipline.',
        sources: ['no-domstoladm'],
      },
      coversWholeState: {
        state: 'present',
        note: 'Both bodies are national, and the bureau’s remit is defined by the employer of the person investigated rather than by territory.',
        sources: ['no-spesialenheten', 'no-sivilombudet'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'sweden',
    countryCode: 'SE',
    countryName: 'Sweden',
    summary:
      'Two supervisors written into the Constitution, one under Parliament and one under the Government, and an investigation unit that sits inside the police but takes its direction from prosecutors.',
    answers: {
      externalPoliceComplaints: {
        state: 'different-function',
        note: 'Inside the force but not under it. The Department of Special Investigations sits within the Police Authority and investigates complaints and suspected crimes involving police officials, prosecutors, judges and members of Parliament — on the direction of a special prosecution office rather than the police’s ordinary chain.',
        sources: ['se-polisen'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Justitieombudsmannen is appointed by the Riksdag under Chapter 13, Article 6 of the Instrument of Government “to ensure that public authorities and their staff comply with the laws and other statutes governing their actions”, supervises the courts and administrative authorities, and may institute legal proceedings.',
        sources: ['se-jo', 'se-constitution'],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched as such. Both the Justitieombudsmannen and the Justitiekanslern may initiate disciplinary proceedings against justices of the two supreme courts under Chapter 11, Article 8, but no body governing the judiciary was read.',
        sources: [],
      },
      coversWholeState: {
        state: 'present',
        note: 'The constitutional supervision runs to public authorities and their staff generally, with no territorial limit in the provisions read.',
        sources: ['se-constitution'],
      },
    },
    scopeNote:
      'The split that matters in Sweden is between Parliament and Government rather than between levels of territory.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'finland',
    countryCode: 'FI',
    countryName: 'Finland',
    summary:
      'Two constitutional guardians of legality with deliberately overlapping mandates — one attached to the Government, one elected by Parliament.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not established. The dossier states that it did not establish a dedicated standalone police-complaints commission, and that complaints of unlawful police conduct fall within the legality oversight of the two guardians.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Parliamentary Ombudsman is a constitutional office elected by Parliament under Sections 38 and 109, ensuring that the courts, the authorities and civil servants obey the law and fulfil their obligations, monitoring fundamental and human rights, and reporting annually to Parliament.',
        sources: ['fi-constitution'],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. Both guardians may bring or order charges, including against a judge in the circumstances defined by Section 110, but no body governing the judiciary was read.',
        sources: [],
      },
      coversWholeState: {
        state: 'present',
        note: 'Both offices are constitutional and national, and their mandates run to the courts, the authorities and public-task performers without territorial limit.',
        sources: ['fi-constitution'],
      },
    },
    scopeNote:
      'Two supreme overseers of legality rather than one is the distinctive feature, and the overlap is deliberate rather than accidental.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'italy',
    countryCode: 'IT',
    countryName: 'Italy',
    summary:
      'Self-government of the magistracy by a constitutional council that appoints, transfers, promotes and disciplines — and a minister who may initiate discipline but not decide it.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not established. The dossier records that it did not establish a dedicated independent national police-complaints commission, and states that as unconfirmed rather than asserting or denying it.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Researched and not established. The dossier records that it did not establish a single national general ombudsman, and that civic-defender offices exist at regional level.',
        sources: [],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Consiglio Superiore della Magistratura is a constitutional body under Articles 104–105, two-thirds elected by sitting magistrates and one-third by Parliament in joint session, which appoints, assigns, transfers, promotes and takes disciplinary action against magistrates. Under Article 107 the Minister of Justice may only initiate disciplinary action, not decide it.',
        sources: ['it-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'The Council governs the magistracy nationally, and Article 110 gives the Minister the services of justice expressly “without prejudice to the authority of the High Council of the Judiciary”.',
        sources: ['it-constitution'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'portugal',
    countryCode: 'PT',
    countryName: 'Portugal',
    summary:
      'A constitutional ombudsman with recommendations but no decision-making power, councils for each branch of the magistracy, and a named inspectorate over the security forces.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Inspeção-Geral da Administração Interna states its own mission as “auditoria, inspeção e fiscalização de alto nível” over every entity answering to the minister responsible for internal administration, and its work as including “averiguar todas as notícias de violação grave dos direitos fundamentais de cidadãos/ãs, por parte das forças e serviços de segurança”. Its jurisdiction is drawn by ministerial dependency rather than by naming forces.',
        sources: ['pt-igai-missao'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Provedor de Justiça is a constitutional office under Article 23 to which citizens may complain of acts or omissions of the public authorities. It assesses them without decision-making power and issues recommendations, independently of the ordinary remedies.',
        sources: ['pt-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Conselho Superior da Magistratura under Article 217 appoints, places, transfers, promotes and disciplines the judges of the judicial courts, chaired by the President of the Supreme Court of Justice. Separate councils exist for the administrative and tax judges and for the prosecution.',
        sources: ['pt-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'All three are national offices established by the Constitution or under national ministries, with no territorial carve-out in the provisions read.',
        sources: ['pt-constitution'],
      },
    },
    scopeNote:
      'A council per branch rather than one for the whole magistracy — judicial, administrative and tax, and prosecution each have their own.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'austria',
    countryCode: 'AT',
    countryName: 'Austria',
    summary:
      'A constitutional ombudsman board that is also the national torture-prevention mechanism, in a system with no high council of the judiciary.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not established. The dossier records that a dedicated independent police-complaints authority was not confirmed from a fetched source, and that complaints run through the security-authority hierarchy and, for criminal conduct, the ordinary prosecution and courts.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Volksanwaltschaft is a constitutional body under Article 148a to which anyone may complain of alleged maladministration in federal administration. It comprises three Ombudspersons and serves as Austria’s National Preventive Mechanism, with human-rights commissions that visit places of detention.',
        sources: ['at-bvg', 'at-volksanwaltschaft'],
      },
      judicialCouncil: {
        state: 'absent',
        note: 'Austria has no single high council of the judiciary of the Southern-European type. Judicial independence rests with individual judges under Article 87, staffing is handled by Personalsenate within the courts, and court administration is ultimately under the Federal Ministry of Justice.',
        sources: ['at-bvg'],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'The complaint mandate in Article 148a is over FEDERAL administration. Austria is a federal state, and the provision read does not extend the board’s complaint jurisdiction to Land administration.',
        sources: ['at-bvg'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'czechia',
    countryCode: 'CZ',
    countryName: 'Czechia',
    summary:
      'An independent inspection that investigates and prosecutes crimes by security-force officers, alongside an ombudsman — and ministerial court administration with no judicial council.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The General Inspection of Security Forces, governed by Act No. 341/2011, is an independent body that searches for, detects and investigates suspected crimes by officers of the Police of the Czech Republic, the Prison Service and the Customs Administration, and opens their criminal prosecutions.',
        sources: ['cz-gibs'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Veřejný ochránce práv handles complaints against the conduct or inaction of public authorities, conducts inspections of places where persons are deprived of liberty, and acts as the national equality and anti-discrimination body.',
        sources: ['cz-ochrance'],
      },
      judicialCouncil: {
        state: 'absent',
        note: 'Czechia has no national self-governing judicial council. The administration of the courts is exercised by the Ministry of Justice, directly and through court presidents, with only advisory councils inside individual courts.',
        sources: ['cz-ejustice'],
      },
      coversWholeState: {
        state: 'present',
        note: 'Both bodies are national, and the inspection’s remit is defined by the force the officer belongs to rather than by territory.',
        sources: ['cz-gibs', 'cz-ochrance'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'poland',
    countryCode: 'PL',
    countryName: 'Poland',
    summary:
      'A constitutional commissioner accountable only to the Sejm, and a judicial council whose method of choosing its judicial members was changed by statute in 2017.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Not researched. The dossier addresses the ombudsman and the governance of the judiciary and makes no claim about a police-complaints body.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Rzecznik Praw Obywatelskich safeguards the freedoms and rights specified in the Constitution and other normative acts under Article 208, is appointed by the Sejm with the Senate’s consent for a five-year term under Article 209, and is independent of other State organs and accountable only to the Sejm under Article 210.',
        sources: ['pl-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Krajowa Rada Sądownictwa “shall safeguard the independence of courts and judges” under Article 186, with its composition fixed by Article 187 and the manner of choosing the judicial members delegated to statute. Since a 2017 amendment those fifteen judicial members are elected by the Sejm, whereas under the earlier law they were elected by assemblies of judges.',
        sources: ['pl-constitution', 'pl-krs-2017'],
      },
      coversWholeState: {
        state: 'present',
        note: 'Both are national constitutional bodies with no territorial limit in the articles read.',
        sources: ['pl-constitution'],
      },
    },
    scopeNote:
      'The assessment of the judiciary changes is contested; the dossier records the Court of Justice judgment and the Commission report by dated attribution and takes no view, and neither does this row.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'greece',
    countryCode: 'GR',
    countryName: 'Greece',
    summary:
      'A constitutionally entrenched ombudsman that also runs the torture-prevention mechanism, and judicial councils that decide promotions, transfers and discipline.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not established. The dossier records that whether a dedicated independent external police-complaints body exists, separate from the Ombudsman and the police’s internal-affairs division, was not established from a source read.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Συνήγορος του Πολίτη is a constitutionally entrenched independent authority under Article 103§9 that investigates complaints against public authorities, and also operates Greece’s National Preventive Mechanism against ill-treatment.',
        sources: ['gr-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The supreme judicial councils under Article 90 decide promotions and transfers of magistrates, and a Supreme Disciplinary Council under Article 91 exercises discipline over senior magistrates, with disciplinary action initiated by the Minister of Justice.',
        sources: ['gr-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'Both are national constitutional institutions with no territorial limit in the articles read.',
        sources: ['gr-constitution'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'new-zealand',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    summary:
      'A police conduct authority set up by Parliament that states in its own words that it is not part of the Police.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Independent Police Conduct Authority is an independent body set up by Parliament in 1989 to keep watch over the Police. On its own account “we are not part of the NZ Police” and “under law we are fully independent”, and it receives and investigates complaints against the Police.',
        sources: ['nz-ipca'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Described on the page, but from secondary reading. The dossier states that the Ombudsman is an Officer of Parliament and a designated National Preventive Mechanism, and states equally plainly that this rests on secondary reading because the official site was not reachable. A cell is not filled from that.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Described on the page without a cited source. The dossier records that New Zealand has no judicial council of the continental type and that complaints about judicial conduct go to a Judicial Conduct Commissioner and, for serious cases, a Judicial Conduct Panel — but the single source cited for the module does not carry it.',
        sources: [],
      },
      coversWholeState: {
        state: 'present',
        note: 'The New Zealand Police is a single national service and the Authority keeps watch over it as a whole.',
        sources: ['nz-ipca'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'south-korea',
    countryCode: 'KR',
    countryName: 'South Korea',
    summary:
      'A dedicated agency that investigates senior officials including judges, prosecutors and the President — named, like most of this page, from secondary reading.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Named from secondary reading. The dossier names a national human-rights commission and an anti-corruption and civil-rights commission that handle complaints including against the police, and states that they are named from secondary reading rather than a fetched source.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Named from secondary reading. The Anti-Corruption and Civil Rights Commission is recorded as housing the Ombudsman function, on the same basis.',
        sources: [],
      },
      judicialCouncil: {
        state: 'absent',
        note: 'There is no European-style external judicial council. Court administration runs through the National Court Administration, “under the jurisdiction of the Supreme Court”, with authority “delegated by the Chief Justice”.',
        sources: ['kr-fjc-judiciary'],
      },
      coversWholeState: {
        state: 'unknown',
        note: 'Not established. The one fetched source for this module concerns court administration, and the reach of the other bodies named was not read.',
        sources: [],
      },
    },
    scopeNote:
      'Only the court-administration point rests on a fetched source; the dossier says so, and this row does not go beyond it.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'singapore',
    countryCode: 'SG',
    countryName: 'Singapore',
    summary:
      'Defined as much by researched absences as by institutions: no general ombudsman, no national human-rights institution, and no independent police-complaints body.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Researched and not found, which is not the same as unknown and not the same as a sourced absence. The dossier states that there is no dedicated independent police-complaints commission and that complaints run internally within the force and the Ministry of Home Affairs, and through the courts. That is this platform’s finding rather than a cited source’s statement, so the cell is not filled as an absence.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Researched and not found, on the same footing. The dossier records that there is no general public-sector ombudsman and no Paris-Principles national human-rights institution, and states those absences explicitly rather than leaving a blank.',
        sources: [],
      },
      judicialCouncil: {
        state: 'different-function',
        note: 'The Constitution establishes a Judicial Service Commission and a Legal Service Commission for the Legal Service and subordinate-court judicial officers; Supreme Court judges are appointed by the President on the Prime Minister’s advice. That is appointment machinery for part of the judiciary rather than a governing council over it.',
        sources: ['sg-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'Singapore is a city-state and the bodies read are national, so the question of level does not arise as it does in the federal systems here.',
        sources: ['sg-constitution'],
      },
    },
    scopeNote:
      'The only row where the informative answers are absences, and the dossier states them rather than leaving the reader to infer them.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'india',
    countryCode: 'IN',
    countryName: 'India',
    summary:
      'No single national police-complaints body: State authorities were mandated by the Supreme Court in 2006 and implemented unevenly through State police laws.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Described from established record rather than a fetched instrument. The dossier records that there is no single national police-complaints body, that State Police Complaints Authorities were mandated in Prakash Singh v. Union of India (2006), and that implementation through State police laws has been uneven — and says the account rests on established record rather than a primary-fetched judgment.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Described from reputable secondary sources. The National Human Rights Commission is recorded as a statutory body under the Protection of Human Rights Act 1993, with State commissions under the same Act, on that stated basis.',
        sources: [],
      },
      judicialCouncil: {
        state: 'absent',
        note: 'India has no statutory judicial-appointments council: judges of the Supreme Court and the High Courts are appointed through a judge-led collegium, restored after the National Judicial Appointments Commission was struck down in 2015. Control of the subordinate judiciary rests with the High Courts under Article 235.',
        sources: ['in-constitution'],
      },
      coversWholeState: {
        state: 'absent',
        note: 'Police-complaints machinery is at State level and unevenly implemented, so there is no body whose police-complaints reach is the whole Union.',
        sources: ['in-constitution'],
      },
    },
    scopeNote:
      'A federal answer that is uneven by implementation rather than by design — the direction came from the Supreme Court, the execution from each State.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'indonesia',
    countryCode: 'ID',
    countryName: 'Indonesia',
    summary:
      'A police commission that advises the President and receives complaints but is not a complaints tribunal, with internal discipline left inside the force.',
    answers: {
      externalPoliceComplaints: {
        state: 'different-function',
        note: 'Kompolnas, under Presidential Regulation 17/2005, reports to the President, advises on police policy and on the appointment and dismissal of the Chief of Police, and receives public complaints — an advisory oversight body rather than an independent complaints tribunal. Internal police discipline runs through POLRI’s own division.',
        sources: ['id-constitution'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Ombudsman of the Republic of Indonesia, under Law No. 37 of 2008, oversees maladministration in public services by state administrators.',
        sources: ['id-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Komisi Yudisial is a constitutional body under Pasal 24B that proposes candidates for Supreme Court justice and guards the conduct, honour and dignity of judges.',
        sources: ['id-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'The bodies named are national, established by national law or the Constitution, with no territorial carve-out in what was read.',
        sources: ['id-constitution'],
      },
    },
    scopeNote:
      'The contested effect of the 2019 amendment to the anti-corruption commission’s law is recorded in the dossier by attribution; this row takes no view of it.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'mexico',
    countryCode: 'MX',
    countryName: 'Mexico',
    summary:
      'A human-rights commission whose recommendations are public and non-binding, and — since 2024 — a Judicial Discipline Tribunal in place of the former judicial council.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Recorded as having no single national body. The dossier states that there is no dedicated national police-complaints authority and that complaints run through the Public Prosecutor, internal-affairs units, and the national and state human-rights commissions — a description of routes rather than a sourced absence.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'different-function',
        note: 'The Comisión Nacional de los Derechos Humanos under Article 102-B receives complaints of administrative acts or omissions by the authorities, expressly except the federal judiciary, and its recommendations are public but non-binding. Each state also has its own commission.',
        sources: ['mx-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'Since the 2024 reform, discipline of the federal judiciary is exercised by a Judicial Discipline Tribunal and its administration by a separate judicial-administration body under Article 94, replacing the former Council of the Federal Judiciary. The states must create equivalents under Article 116-III.',
        sources: ['mx-constitution'],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'The federal commission is national but excludes the federal judiciary from its complaint jurisdiction, and the states run parallel commissions of their own. Federal and state layers coexist rather than one covering the whole.',
        sources: ['mx-constitution'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'argentina',
    countryCode: 'AR',
    countryName: 'Argentina',
    summary:
      'A constitutionally mandated ombudsman that has stood vacant since 2009 for want of the required congressional supermajority.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Not established. The dossier states that it does not claim a dedicated independent federal police-complaints body, because none was established from a source.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'different-function',
        note: 'The office exists in law and not in fact. The Defensor del Pueblo is a constitutional office within the Legislature under Article 86, appointed and removed by a two-thirds vote of each Chamber — and it has stood vacant since 2009 for lack of that supermajority.',
        sources: ['ar-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Consejo de la Magistratura is the constitutional body under Article 114 that selects federal judges and administers the federal judiciary.',
        sources: ['ar-constitution'],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'The bodies read are federal. The Procuración Penitenciaria protects the rights of persons deprived of liberty “in the federal jurisdiction”, and the Consejo de la Magistratura administers the federal judiciary; the provinces were not researched.',
        sources: ['ar-constitution'],
      },
    },
    scopeNote:
      'The most instructive row in the table for the difference between an institution existing and an institution operating.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'south-africa',
    countryCode: 'ZA',
    countryName: 'South Africa',
    summary:
      'A fuller set than most: constitutional ombudsman and human-rights commission, a judicial service commission, an independent police-investigation directorate, and a judge-led prisons inspectorate.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Independent Police Investigative Directorate, under the IPID Act 1 of 2011, investigates serious matters involving the police — deaths in custody or from police action, the discharge of official firearms, and torture, assault or corruption by police.',
        sources: ['za-ipid'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Public Protector is the national ombudsman, serving a non-renewable seven-year term and investigating improper conduct in state affairs. It is a Chapter 9 “state institution supporting constitutional democracy” under section 181, independent and “subject only to the Constitution and the law”.',
        sources: ['za-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Judicial Service Commission under section 178 handles judicial appointments and complaints, chaired by the Chief Justice and including senior judges, the Justice Minister, legal practitioners and members of Parliament.',
        sources: ['za-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'All are national bodies established by the Constitution or by national statute, with no provincial carve-out in what was read.',
        sources: ['za-constitution', 'za-ipid'],
      },
    },
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'kenya',
    countryCode: 'KE',
    countryName: 'Kenya',
    summary:
      'A cluster of commissions built into the 2010 Constitution, plus a statutory civilian authority providing external oversight of the police.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'The Independent Policing Oversight Authority is a statutory civilian body providing external oversight of the National Police Service, investigating deaths and serious injuries caused by police action and monitoring police conduct. The dossier records that it rests on statute rather than the Constitution and describes it at the level of the body and its function.',
        sources: ['ke-constitution'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Commission on Administrative Justice is the national Ombudsman, with the constitutional function under Article 59(2)(h) to investigate conduct in state affairs that is prejudicial or improper. It is one of the commissions Parliament created out of Article 59.',
        sources: ['ke-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The Judicial Service Commission under Articles 171–172 is responsible for the judiciary — promoting its independence and accountability, recommending judicial appointments and handling the removal process — chaired by the Chief Justice and drawn from the judiciary, the professions and the public.',
        sources: ['ke-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'The National Police Service is a single national service and the commissions read are national constitutional bodies.',
        sources: ['ke-constitution'],
      },
    },
    scopeNote:
      'Police human-resource decisions sit with a separate constitutional commission from operational command, which is a division not present in most rows here.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'nigeria',
    countryCode: 'NG',
    countryName: 'Nigeria',
    summary:
      'Police oversight split between two constitutional bodies with no complaints board between them, and a federal judicial council that makes a two-tier judiciary one.',
    answers: {
      externalPoliceComplaints: {
        state: 'absent',
        note: 'Oversight is split between two constitutional bodies under section 153 and the Third Schedule — the Police Service Commission, which appoints, promotes and disciplines officers other than the Inspector-General, and the Nigeria Police Council, chaired by the President, for policy and general supervision. There is no separate independent police-complaints board.',
        sources: ['ng-constitution'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'The Public Complaints Commission is Nigeria’s statutory ombudsman for administrative complaints against public bodies. The dossier records that its founding statute was not re-fetched and describes it at the level of the body and its function.',
        sources: ['ng-constitution'],
      },
      judicialCouncil: {
        state: 'present',
        note: 'The National Judicial Council under section 153 and the Third Schedule recommends the appointment and removal of, and exercises disciplinary control over, federal and state judicial officers, and controls and disburses judiciary funds under section 81(3), chaired by the Chief Justice of Nigeria.',
        sources: ['ng-constitution'],
      },
      coversWholeState: {
        state: 'present',
        note: 'The National Judicial Council is what makes the state and federal courts one nationally unified judiciary, and the two police bodies are federal constitutional bodies over a single national police.',
        sources: ['ng-constitution'],
      },
    },
    scopeNote:
      'A federal state whose judiciary is unified by one council — the opposite arrangement to the federal rows above it.',
    factsVerifiedOn: '2026-08-02',
  },
  {
    countrySlug: 'australia',
    countryCode: 'AU',
    countryName: 'Australia',
    summary:
      'Two Commonwealth offices whose jurisdictions are drawn along different axes — one bounded by which body is complained of, the other by whose conduct is in question.',
    answers: {
      externalPoliceComplaints: {
        state: 'absent',
        note: 'Neither Commonwealth office is one. The Ombudsman’s subject under s. 5(1) is “action … that relates to a matter of administration” by a Department or prescribed authority; the Commission’s is corrupt conduct. Most Australian policing is done by State and Territory forces that neither reaches.',
        sources: ['au-ombudsman-act-1976-s4-5', 'au-nacc-act-2022'],
      },
      generalOmbudsman: {
        state: 'present',
        note: 'Section 4(1) of the Ombudsman Act 1976 provides for a Commonwealth Ombudsman and up to three deputies. Section 5(1) requires investigation of administrative action complained of, and permits investigation “of his or her own motion” without a complaint.',
        sources: ['au-ombudsman-act-1976-s4-5'],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. Nothing read for this dossier addresses the governance or discipline of the federal or State judiciary.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: 'Both offices are Commonwealth. The Ombudsman’s reach is fixed by the words “a Department, or by a prescribed authority”, and the Commission’s public officials are parliamentarians and staff of Commonwealth agencies. State and Territory bodies were not researched.',
        sources: ['au-ombudsman-act-1976-s4-5', 'au-nacc-act-2022'],
      },
    },
    scopeNote:
      'Commonwealth only, in a federation where the States run the police — so the level that matters most to a reader with a complaint is the level this row does not describe.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'japan',
    countryCode: 'JP',
    countryName: 'Japan',
    summary:
      'Eleven citizens chosen by lot who may override a prosecutor’s decision not to charge, with the resulting prosecution conducted by a lawyer the court appoints.',
    answers: {
      externalPoliceComplaints: {
        state: 'unknown',
        note: 'Not established. The national police organisation describes the public safety commissions as supervising the police, but nothing read establishes a route for a complaint about the conduct of an individual officer.',
        sources: [],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. Administrative complaint routes were named on the page only to mark the boundary and no source was read for them.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. The statute read here governs the review of prosecutorial decisions, not the governance of the judiciary.',
        sources: [],
      },
      coversWholeState: {
        state: 'different-function',
        note: 'National in reach and narrow in subject. Committees sit at the seats of district courts throughout the country under Art. 1, but their business under Art. 2 is confined to reviewing decisions not to prosecute and recommending improvements to prosecutorial administration.',
        sources: ['jp-inquest-act-1948'],
      },
    },
    scopeNote:
      'The one row in this table where the mechanism reviews a decision to do nothing — the decision that in most systems here is reviewable by no one.',
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'northern-ireland',
    countryCode: 'GB',
    countryName: 'Northern Ireland',
    summary:
      'A police ombudsman whose statutory objective names the confidence of officers alongside that of the public, and who must be told about a death whether or not anyone complains.',
    answers: {
      externalPoliceComplaints: {
        state: 'present',
        note: 'Section 51 of the Police (Northern Ireland) Act 1998 provides that “there shall be a Police Ombudsman for Northern Ireland”, a corporation sole, who must secure “the efficiency, effectiveness and independence of the police complaints system” and “the confidence of the public and of members of the police force in that system”.',
        sources: ['ni-police-act-1998-s51'],
      },
      generalOmbudsman: {
        state: 'unknown',
        note: 'Not researched. The office read here is a police ombudsman; nothing establishes a general ombudsman over the Northern Ireland administration.',
        sources: [],
      },
      judicialCouncil: {
        state: 'unknown',
        note: 'Not researched. Nothing read for this dossier addresses the governance or discipline of the judiciary.',
        sources: [],
      },
      coversWholeState: {
        state: 'absent',
        note: 'Northern Ireland is one of the three legal systems of the United Kingdom, and section 51 is shown as extending to Northern Ireland only.',
        sources: ['ni-police-act-1998-s51'],
      },
    },
    scopeNote:
      'The duty to refer under s. 55(2) sits on the Chief Constable rather than on the bereaved, which is what makes the office something other than a complaints desk.',
    factsVerifiedOn: '2026-09-18',
  },
];

const OVERSIGHT_INDEX = new Map(OVERSIGHT_STRUCTURES.map((row) => [row.countrySlug, row]));

export const getOversightStructure = (slug: string): OversightStructure | undefined =>
  OVERSIGHT_INDEX.get(slug);
