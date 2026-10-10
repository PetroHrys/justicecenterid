import type { BorderStructure } from './types';

/**
 * The fourth comparison: who guards the border.
 *
 * ---------------------------------------------------------------------------
 * WHY A SMALL NUMBER OF ROWS IS NOT THE OBJECTION IT LOOKS LIKE
 * ---------------------------------------------------------------------------
 * Wave 96 declined this candidate when the set was three, on a ground the comparison gate did not
 * state: sparse coverage reads as a claim about which cases matter. That was right, and it said the
 * repair was a sixth condition rather than a number invented to fit.
 *
 * The sixth condition now exists, and it asks for a declared universe covered completely with its
 * limits visible — not for a row count. That is the change that admits this comparison, and it
 * admits it on a principle rather than on arithmetic: **diversity, not count, is what makes a
 * comparison teach something.**
 *
 * These systems differ more per row than the fifty-row policing comparison does. A body corporate,
 * an agency established in a department, a force within a department, a federal police force, and a
 * component of the armed forces — five different legal forms of the principal border body, five
 * different placements of the immigration function, and two of them with a layer of law above.
 * A reader who knows any one of them will get the others wrong.
 *
 * Wave 106 added the Netherlands and deliberately did NOT edit the count into this comment as a
 * number. A comment that names a total has to be corrected every time a row is added, and a
 * comment that is corrected by hand is a comment that will eventually be wrong. The count a reader
 * sees is derived from the rows themselves; what is written down here is what the rows TEACH.
 *
 * ---------------------------------------------------------------------------
 * WHY THESE SEVEN QUESTIONS
 * ---------------------------------------------------------------------------
 * Every one is answerable from what the country modules already publish, which is condition 3.
 * None of them asks what a body DOES — only what exists and where it sits — because these pages
 * establish institutional structure and nothing about enforcement practice.
 *
 * `legalForm` comes first because it is the question a reader does not know they need. "Border
 * agency" invites the picture of a separate organisation, and only one of these is one.
 *
 * The seven questions do not ask everything worth asking, and the Netherlands is where that shows:
 * no column asks whether a single named place is carved out of the national scheme, and Dutch law
 * carves one out. That row says so in its `asymmetryNote` rather than forcing the fact into a
 * column that was not built for it.
 */
export const BORDER_STRUCTURES: readonly BorderStructure[] = [
  {
    countrySlug: 'canada',
    countryCode: 'CA',
    countryName: 'Canada',
    summary:
      'One agency at the ports of entry doing customs, immigration examination and food safety together, the federal police between them, and the line drawn by which minister is responsible.',
    answers: {
      legalForm: {
        state: 'present',
        note: 'The Canada Border Services Agency Act provides that "The Canada Border Services Agency is established as a body corporate" — a separate legal person, which no other principal border body in this comparison has been shown to be.',
        sources: ['ca-cbsa-act-s3-s5'],
      },
      customsBody: {
        state: 'present',
        note: 'The same Agency. Its Act defines "program legislation" to include the Customs Act, so customs is administered by the body at the ports of entry rather than by a separate administration.',
        sources: ['ca-cbsa-act-s3-s5'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Split between ministers rather than between the border and the interior: section 4 of the Immigration and Refugee Protection Act allocates responsibility between the Minister of Citizenship and Immigration and the minister responsible for the Agency.',
        sources: ['ca-irpa-s4'],
      },
      betweenPorts: {
        state: 'different-function',
        note: 'A different organisation entirely. The federal police hold the ground between the ports of entry, so the ports/between-ports line is a line between two bodies.',
        sources: ['ca-rcmp-border-integrity'],
      },
      maritime: {
        state: 'different-function',
        note: 'Resolved from two directions: the federal police claim the maritime domain expressly, and the coast guard’s own page claims no enforcement role.',
        sources: ['ca-rcmp-border-integrity', 'ca-coast-guard-about'],
      },
      biosecurity: {
        state: 'present',
        note: 'Inside the border agency. The definition of "program legislation" in its own Act includes the agricultural and food-safety statutes, so the body that checks a passport also checks what is being carried.',
        sources: ['ca-cbsa-act-s3-s5'],
      },
      unionDimension: {
        state: 'absent',
        note: 'Canada is in no customs union, travel area or shared external-border regime of the kind that would make part of its border another authority’s to administer. The bilateral arrangements with the United States were not researched.',
        sources: ['ca-cbsa-act-s3-s5'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'united-states',
    countryCode: 'US',
    countryName: 'United States',
    summary:
      'One agency covering the ports, the ground between them and the air and sea approaches — and the immigration function divided across three agencies by the statute itself.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: '6 U.S.C. § 211(a): "There is established in the Department an agency to be known as U.S. Customs and Border Protection." An agency established IN a department, not a body corporate.',
        sources: ['us-usc-6-211'],
      },
      customsBody: {
        state: 'present',
        note: 'The same agency. Its statutory duties include directing the commercial operations of CBP and "the enforcement of the customs and trade laws of the United States".',
        sources: ['us-usc-6-211'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Divided three ways by statute. Section 211(c)(8) directs CBP to act "in coordination with U.S. Immigration and Customs Enforcement and United States Citizenship and Immigration Services" in enforcing and administering all immigration laws.',
        sources: ['us-usc-6-211', 'us-usc-6-252', 'us-usc-6-271'],
      },
      betweenPorts: {
        state: 'present',
        note: 'Inside the same agency. § 211(e)(1) establishes the U.S. Border Patrol in CBP, with primary responsibility for interdiction "at a place other than a designated port of entry" — so the line is internal to one organisation.',
        sources: ['us-usc-6-211'],
      },
      maritime: {
        state: 'different-function',
        note: 'Two arrangements at once. Air and Marine Operations is established inside CBP (§ 211(f)); and the Coast Guard, enforcing a federal law at sea, is "deemed to be acting as agents of the particular executive department … charged with the administration of the particular law" (14 U.S.C. § 522(b)(1)).',
        sources: ['us-usc-6-211', 'us-usc-14-522'],
      },
      biosecurity: {
        state: 'present',
        note: 'CBP is required by § 211(c)(11) to enforce and administer the laws relating to agricultural import and entry inspection.',
        sources: ['us-usc-6-211'],
      },
      unionDimension: {
        state: 'absent',
        note: 'The United States is in no customs union, common travel area or shared external-border regime. Its bilateral arrangements with Canada and Mexico were not researched.',
        sources: ['us-usc-6-211'],
      },
    },
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'australia',
    countryCode: 'AU',
    countryName: 'Australia',
    summary:
      'A force inside a department rather than beside it, holding customs, migration and maritime powers together — and biosecurity kept entirely outside it, in two other portfolios.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'The simplified outline of the Australian Border Force Act 2015 opens: "There is an Australian Border Force within the Department." Not a body corporate and not an agency established in a department, but a force inside the department itself.',
        sources: ['au-abf-act-2015'],
      },
      customsBody: {
        state: 'present',
        note: 'The same force exercises the powers. Its Act records that the Commissioner and the public servants in the Force "are able to exercise powers under the Customs Act 1901".',
        sources: ['au-abf-act-2015'],
      },
      immigrationAdministration: {
        state: 'present',
        note: 'The same force again: the Act names the Migration Act 1958 in the same clause as the Customs Act. The Migration Act’s own category of "officer" is departmental rather than Force-based.',
        sources: ['au-abf-act-2015', 'au-migration-act-1958-officer'],
      },
      betweenPorts: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read allocates responsibility between ports of entry and the territory between them, and Australia’s geography makes the question a different one from a land border.',
        sources: [],
      },
      maritime: {
        state: 'present',
        note: 'Held by the same force in principle — the Act names the Maritime Powers Act 2013 among the laws it may exercise powers under. But a "maritime officer" under s. 104(1) of that Act is a Defence member, an officer of Customs, an AFP member or a ministerial appointee; the Force is not itself on the list.',
        sources: ['au-abf-act-2015', 'au-maritime-powers-act-2013-s104'],
      },
      biosecurity: {
        state: 'absent',
        note: 'The mirror of Canada. The Biosecurity Act 2015 runs through the Agriculture and Health portfolios — neither the Border Force nor Home Affairs appears in its scheme.',
        sources: ['au-biosecurity-act-2015'],
      },
      unionDimension: {
        state: 'absent',
        note: 'Australia is in no customs union, common travel area or shared external-border regime. The trans-Tasman arrangement was not researched.',
        sources: ['au-abf-act-2015'],
      },
    },
    factsVerifiedOn: '2026-09-19',
  },
  {
    countrySlug: 'spain',
    countryCode: 'ES',
    countryName: 'Spain',
    summary:
      'Two State security forces with different legal natures, dividing the border between the question who may cross and the places where crossing happens — and two Spanish cities outside the Union customs territory.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'Two forces, not one, and two legal natures. Article 9 of the Ley Orgánica 2/1986 makes the Cuerpo Nacional de Policía "un Instituto Armado de naturaleza civil" and the Guardia Civil "un Instituto Armado de naturaleza militar", both answering to the Interior Minister for these functions.',
        sources: ['es-lofcs'],
      },
      customsBody: {
        state: 'different-function',
        note: 'A policing function over goods rather than a named administration. Article 12(B)(b) gives the Guardia Civil "el resguardo fiscal del Estado y las actuaciones encaminadas a evitar y perseguir el contrabando". Which body administers customs was not established.',
        sources: ['es-lofcs'],
      },
      immigrationAdministration: {
        state: 'present',
        note: 'Inside the civil police. Article 12(A) gives the Cuerpo Nacional de Policía "el control de entrada y salida del territorio nacional de españoles y extranjeros" and the functions under the legislation on "extranjería, refugio y asilo, extradición, expulsión, emigración e inmigración".',
        sources: ['es-lofcs'],
      },
      betweenPorts: {
        state: 'different-function',
        note: 'The line is between two forces and it is drawn by subject rather than by geography: the civil police control who crosses, while article 12(B)(d) gives the Guardia Civil "la custodia de vías de comunicación terrestre, costas, fronteras, puertos, aeropuertos" — the places themselves.',
        sources: ['es-lofcs'],
      },
      maritime: {
        state: 'different-function',
        note: 'Only as far as the coast. Article 12(B)(d) gives the Guardia Civil custody of the coasts; what happens in the territorial sea or beyond was not established, and no maritime body is named.',
        sources: ['es-lofcs'],
      },
      biosecurity: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read allocates sanitary or phytosanitary control at the Spanish border.',
        sources: [],
      },
      unionDimension: {
        state: 'present',
        note: 'Present, and through a different instrument from the German and Dutch links. The Ley Orgánica 4/2000 cites the "Convenio de aplicación del Acuerdo de Schengen de 14 de junio de 1990" by name and date, not Regulation (EU) 2016/399. And the Union Customs Code enumerates "the territory of the Kingdom of Spain, EXCEPT CEUTA AND MELILLA".',
        sources: [
          'es-lo-4-2000-extranjeria',
          'eu-ucc-952-2013-consolidated',
          'eu-sbc-2016-399-consolidated',
        ],
      },
    },
    asymmetryNote:
      'Two Spanish cities are outside the Union customs territory by the Code\u2019s own words, and no column asks about a territorial carve-out. What follows from the exclusion for goods, for persons, or for either city\u2019s administration is not established, and the country page says so rather than letting the row imply an answer. The autonomous-community forces are also outside this row: the Ertzaintza and the Mossos d\u2019Esquadra exist and are described elsewhere, and whether either has any border function was not established.',
    factsVerifiedOn: '2026-09-19',
  },
  {
    countrySlug: 'germany',
    countryCode: 'DE',
    countryName: 'Germany',
    summary:
      'The same statutory border-police tasks exercised by two federal administrations at once, immigration administration left with the Länder, and a Union layer the German statutes cite by number.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: '§ 1(1) BPolG: the Bundespolizei "wird in bundeseigener Verwaltung geführt" and is "eine Polizei des Bundes im Geschäftsbereich des Bundesministeriums des Innern" — a federal POLICE FORCE in a ministry’s portfolio, not a border agency.',
        sources: ['de-bpolg-1'],
      },
      customsBody: {
        state: 'different-function',
        note: 'A separate administration that also holds border-police tasks. § 1 BPolZollV transfers to the customs administration, "unbeschadet der Aufgaben der Bundespolizei", the very tasks § 2(2) BPolG gives the federal police — so both hold them.',
        sources: ['de-zollvg-1', 'de-bpolzollv-1'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Not federal at all. § 71(1) AufenthG gives residence and passport measures to the Ausländerbehörden, with each Land determining which authority is competent and designating a central body for removals.',
        sources: ['de-aufenthg-71'],
      },
      betweenPorts: {
        state: 'different-function',
        note: '§ 2(2) BPolG gives the federal police police surveillance of the borders and the border area to 30 km inland and 50 km from the seaward boundary — but § 2(1) reserves the case where a Land does border-police work with its own forces by agreement. Which Länder do so was not researched.',
        sources: ['de-bpolg-1-2-6'],
      },
      maritime: {
        state: 'present',
        note: '§ 6 BPolG: beyond the German territorial sea the federal police take the measures Germany may take under international law, "Unbeschadet der Zuständigkeit anderer Behörden oder der Streitkräfte".',
        sources: ['de-bpolg-6'],
      },
      biosecurity: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read allocates sanitary or phytosanitary control at the German border.',
        sources: [],
      },
      unionDimension: {
        state: 'present',
        note: 'The only one of the four with a layer of law above the national one, and its own statutes cite it by number: § 71(3)(1a) AufenthG identifies an internal border "im Sinne des Artikels 2 Nummer 1 der Verordnung (EU) 2016/399", and § 1(1) ZollVG defines the Union Customs Code as "die Verordnung (EU) Nr. 952/2013".',
        sources: [
          'de-aufenthg-71',
          'de-zollvg-1',
          'eu-sbc-2016-399-consolidated',
          'eu-ucc-952-2013-consolidated',
        ],
      },
    },
    factsVerifiedOn: '2026-09-19',
  },
  {
    countrySlug: 'netherlands',
    countryCode: 'NL',
    countryName: 'Netherlands',
    summary:
      'A military body under the Defence Minister holding the border task, one named seaport lifted out of that scheme by statute and given to the national police, customs defined as officials of the Finance Minister \u2014 and a statute that declares its own officials to be the Union instrument\u2019s border guards.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'A component of the armed forces carrying police tasks. Article 4(1) Politiewet 2012 lays police tasks on the Koninklijke Marechaussee "die onder het beheer van Onze Minister van Defensie staat" \u2014 a military body managed by the Defence Minister, which none of the other four is.',
        sources: ['nl-politiewet-2012-3-4', 'nl-marechaussee-defensie'],
      },
      customsBody: {
        state: 'different-function',
        note: 'A function rather than an organisation, and a third ministry. Article 1:3 Algemene douanewet defines "douaneautoriteiten \u2026 de inspecteur of ontvanger" \u2014 officials designated by regulation of the Minister of Finance.',
        sources: ['nl-douanewet-1-2-1-3'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Separated from border control by a different and wider list of officials. Article 47(1) Vreemdelingenwet 2000 charges supervision of compliance with the rules on aliens to police officials, Marechaussee officials and ministerial designees, where article 46 charges border control to a narrower set. The crossing points are designated by the Minister of Asylum and Migration.',
        sources: ['nl-vreemdelingenwet-2000-46-47', 'nl-politiewet-2012-3-4'],
      },
      betweenPorts: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Dutch law divides these functions by task \u2014 border control under article 46, supervision of aliens under article 47 \u2014 rather than by drawing a line between crossing points and the ground between them, and nothing read draws that line.',
        sources: [],
      },
      maritime: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read allocates coastguard or maritime enforcement functions for the European Netherlands. The customs Act reaches the territorial sea, but that states where an Act applies rather than who patrols.',
        sources: [],
      },
      biosecurity: {
        state: 'unknown',
        note: 'NOT RESEARCHED. Nothing read allocates sanitary or phytosanitary control at the Dutch border.',
        sources: [],
      },
      unionDimension: {
        state: 'present',
        note: 'The tightest of the five. Article 46(3) Vreemdelingenwet 2000 declares the designated officials to be "de in artikel 2, onder 14, van de Schengengrenscode bedoelde grenswachters", and article 1:3(a) Algemene douanewet defines the Union Customs Code as "Verordening (EU) nr. 952/2013". The Dutch text places its own officials inside the Union definition rather than only citing it.',
        sources: [
          'nl-vreemdelingenwet-2000-46-47',
          'nl-douanewet-1-2-1-3',
          'eu-sbc-2016-399-consolidated',
          'eu-ucc-952-2013-consolidated',
        ],
      },
    },
    asymmetryNote:
      'Three of the seven questions are unknown here, and that is a statement about what this platform has read rather than about the Netherlands. The two that the Dutch arrangement answers in a way the frame did not anticipate are customsBody \u2014 where the answer is a designated official rather than a body \u2014 and the statutory carve-out of a single named seaport, which no column asks about at all.',
    factsVerifiedOn: '2026-09-19',
  },
  {
    countrySlug: 'italy',
    countryCode: 'IT',
    countryName: 'Italy',
    summary:
      'No single body at the border and no statute that gathers them: a border-police directorate inside the public-security department, a public-law customs agency, a financial-police corps holding the frontier duties, and a sea where the statute empowers ships in police service rather than a named coast guard.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'Four different legal natures, and the statutes that create them do not refer to one another. The border-police authority is a DIRECTORATE inside a ministerial department: legge 189/2002 art. 35(1) establishes the Direzione centrale dell’immigrazione e della polizia delle frontiere "presso il Dipartimento della pubblica sicurezza del Ministero dell’interno", headed by a prefetto. The customs body is a PUBLIC-LAW LEGAL PERSON: d.lgs. 300/1999 art. 61(1) gives the fiscal agencies "personalità giuridica di diritto pubblico" with their own regulatory, organisational and financial autonomy. The Guardia di finanza is a CORPS with statutory functions of its own. Nothing read establishes a single border agency, and no statute read here purports to create one.',
        sources: ['it-legge-189-2002-art35', 'it-dlgs-300-1999-dogane', 'it-dlgs-68-2001-gdf'],
      },
      customsBody: {
        state: 'different-function',
        note: 'A named agency, separate from any police force. D.lgs. 300/1999 art. 63(1) makes the Agenzia delle dogane e dei monopoli competent for the administration, collection and litigation of customs duties and of internal taxation on international trade, "operando in stretto collegamento con gli organi dell’Unione europea", and transfers to it the functions formerly of the finance ministry’s customs department "incluse quelle esercitate in base ai trattati dell’Unione europea". Its legal form is the public-law personality of art. 61(1), not a police status.',
        sources: ['it-dlgs-300-1999-dogane'],
      },
      immigrationAdministration: {
        state: 'present',
        note: 'Inside the police department, and named as such. Legge 189/2002 art. 35(1) gives the Direzione centrale dell’immigrazione e della polizia delle frontiere the tasks of "impulso e di coordinamento delle attività di polizia di frontiera e di contrasto dell’immigrazione clandestina, nonché delle attività demandate alle autorità di pubblica sicurezza in materia di ingresso e soggiorno degli stranieri" — border policing and the entry-and-stay functions in one directorate. Above it, d.lgs. 286/1998 art. 11(1-bis) puts "il coordinamento unificato dei controlli sulla frontiera marittima e terrestre italiana" with the Minister of the Interior.',
        sources: ['it-legge-189-2002-art35', 'it-tui-286-1998-frontiere'],
      },
      betweenPorts: {
        state: 'different-function',
        note: 'Allocated to territorial coordination rather than to a force. D.lgs. 286/1998 art. 11(3) makes the prefects of the land-border provinces, and the prefects of the capitals of the maritime-frontier regions, promote the measures needed to coordinate border controls and "la vigilanza marittima e terrestre" — hearing the questori and "i dirigenti delle zone di polizia di frontiera" as well as the maritime and military authorities. The statute therefore names a coordinating OFFICE-HOLDER for the ground between crossings and confirms that border-police zones exist, while giving no force a general surveillance mandate of the kind other systems in this comparison state. WHAT ANY FORCE DOES between crossings was not established.',
        sources: ['it-tui-286-1998-frontiere'],
      },
      maritime: {
        state: 'different-function',
        note: 'A power given to ships rather than to a service. D.lgs. 286/1998 art. 12(9-bis) lets "la nave italiana in servizio di polizia" stop, inspect and seize a vessel reasonably believed to be carrying migrants unlawfully, in the territorial sea or the contiguous zone; art. 12(9-ter) allows navy ships to assist; art. 12(9-quater) extends the powers beyond territorial waters. Art. 12(9-quinquies) leaves the manner of naval intervention to an interministerial decree of FOUR ministers — Interior, Defence, Economy and Finance, and Infrastructure and Transport. NO MARITIME BODY IS NAMED in what was read, and that interministerial decree was not read.',
        sources: ['it-tui-286-1998-frontiere'],
      },
      biosecurity: {
        state: 'different-function',
        note: 'Split between two ministries and a devolved health administration. D.lgs. 27/2021 art. 2(1) designates the Ministero della salute, the regions, the autonomous provinces and the local health authorities as the competent authorities under art. 4 of Regulation (EU) 2017/625 for food and food safety, feed, animal health, animal by-products, animal welfare and plant protection products; art. 2(3) gives the agriculture ministry "misure di protezione contro gli organismi nocivi per le piante"; art. 2(5) makes the health ministry the single authority coordinating with the Commission. WHAT HAPPENS AT A CROSSING is a different question and is NOT ESTABLISHED: nothing read names a border control post or says which office is present at any frontier.',
        sources: ['it-dlgs-27-2021-controlli'],
      },
      unionDimension: {
        state: 'present',
        note: 'Cited inside the Italian statutes themselves, on both sides of the border. For persons, d.lgs. 286/1998 art. 11(1-bis) has the Interior Minister promote coordination with the European authorities competent for immigration control "ai sensi dell’Accordo di Schengen, ratificato ai sensi della legge 30 settembre 1993, n. 388". For goods, d.lgs. 300/1999 art. 63(1) has the customs agency operate in close connection with the organs of the European Union and hold functions exercised "in base ai trattati dell’Unione europea", while d.lgs. 68/2001 art. 2(2)(b) charges the Guardia di finanza with violations concerning "diritti doganali, di confine e altre risorse proprie nonché uscite del bilancio dell’Unione europea".',
        sources: [
          'it-tui-286-1998-frontiere',
          'it-dlgs-300-1999-dogane',
          'it-dlgs-68-2001-gdf',
          'eu-sbc-2016-399-consolidated',
          'eu-ucc-952-2013-consolidated',
        ],
      },
    },
    asymmetryNote:
      'Two columns fit Italy worse than they fit the others, and in opposite directions. "Maritime" asks which body holds the sea, and the Italian statute answers with a CAPACITY — a ship in police service — leaving which service crews it to an interministerial decree this platform has not read. "Between ports" asks which force watches the ground between crossings, and the statute answers with a PREFECT coordinating others. Neither is an absence; both are allocations this comparison has no column shaped for.',
    factsVerifiedOn: '2026-09-20',
  },
  {
    countrySlug: 'poland',
    countryCode: 'PL',
    countryName: 'Poland',
    summary:
      'A uniformed, armed formation constituted by its own Act guards the state border on land and at sea under the interior minister, and its commanders also decide returns; customs sit with a fiscal administration under the finance minister, residence with the voivodes.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'A FORMATION constituted for the border by its own statute. Border Guard Act art. 1(1): the Straż Graniczna is "jednolitą, umundurowaną i uzbrojoną formacją przeznaczoną do ochrony granicy państwowej"; art. 3(1): its Commander-in-Chief "jest centralnym organem administracji rządowej podległym ministrowi właściwemu do spraw wewnętrznych". Whether it has legal personality of its own was not established.',
        sources: ['pl-straz-graniczna-act'],
      },
      customsBody: {
        state: 'different-function',
        note: 'A separate fiscal administration under a different minister. The Act on the Krajowa Administracja Skarbowa — the tax and customs administration — creates within it the Służba Celno-Skarbowa, "jednolitą i umundurowaną formacją", gives it "realizacja polityki celnej wynikającej z członkostwa w unii celnej Unii Europejskiej", and makes its Head subordinate to "ministrowi właściwemu do spraw finansów publicznych". The one overlap the statutes name: the Border Guard Act includes detecting certain fiscal offences among the border formation’s tasks.',
        sources: ['pl-kas-act', 'pl-kas-sluzba-celno-skarbowa', 'pl-straz-graniczna-act'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Elsewhere, at two levels — and with a return power left at the border. A temporary residence permit is granted or refused by "wojewoda właściwy ze względu na miejsce pobytu cudzoziemca, w drodze decyzji" — as a rule; since 27 April 2026 two kinds of permit go instead to the voivode competent for a host entity’s seat or for where a separated family member lives; the Head of the Office for Foreigners is the central body for entry, stay and refugee status, supervised by the interior minister. But a decision obliging a foreigner to return is issued by "komendant oddziału Straży Granicznej lub komendant placówki Straży Granicznej".',
        sources: [
          'pl-cudzoziemcy-act',
          'pl-cudzoziemcy-zmiana-2025-1794',
          'pl-mp-2026-370',
          'pl-udsc-zadania',
        ],
      },
      betweenPorts: {
        state: 'present',
        note: 'The same formation. The Act’s first task is protecting the state border "na lądzie i morzu", and the Border Guard’s own page says that its posts serve at the crossings and patrol the border line — 1,640 kilometres of which are external borders.',
        sources: ['pl-straz-graniczna-act', 'pl-strazgraniczna-etr'],
      },
      maritime: {
        state: 'present',
        note: 'The same formation. The Act gives it protection of the border at sea and "nadzór nad eksploatacją polskich obszarów morskich oraz przestrzeganiem przez statki przepisów obowiązujących na tych obszarach"; its own page says its Maritime Unit has two squadrons of vessels that patrol the Polish sea. Any role of the armed forces at sea was NOT RESEARCHED.',
        sources: ['pl-straz-graniczna-act', 'pl-strazgraniczna-etr'],
      },
      biosecurity: {
        state: 'different-function',
        note: 'An inspection under the agriculture minister. The Veterinary Inspection Act makes the border veterinary officer the authority competent for official controls of animals and goods at a border control post, and the Chief Veterinary Officer "podlega ministrowi właściwemu do spraw rolnictwa". Plant-health and sanitary control at the border were NOT RESEARCHED.',
        sources: ['pl-inspekcja-weterynaryjna-act'],
      },
      unionDimension: {
        state: 'present',
        note: 'Written into the Polish statutes. The Border Guard Act: "Straż Graniczna realizuje zadania wynikające z przepisów prawa Unii Europejskiej"; the Act on Foreigners refers to Regulation (EU) 2016/399 as the "kodeksem granicznym Schengen"; the Border Guard’s own page distinguishes the internal borders with Schengen states from the external ones.',
        sources: [
          'pl-straz-graniczna-act',
          'pl-cudzoziemcy-act',
          'pl-strazgraniczna-etr',
          'eu-sbc-2016-399-consolidated',
        ],
      },
    },
    factsVerifiedOn: '2026-10-10',
  },
  {
    countrySlug: 'finland',
    countryCode: 'FI',
    countryName: 'Finland',
    summary:
      'One authority of the central administration under the interior ministry holds the land border, the sea and the lead role at the crossings, and does customs control where Customs is not present; Customs and the Immigration Service are separate authorities.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'An AUTHORITY of the state’s central administration. Act 577/2005 s 3: the Rajavartiolaitos is "sisäministeriön johdon ja valvonnan alaisena toimiva valtion keskushallintoon kuuluva viranomainen", headed within the Ministry of the Interior by its own Chief. Its border troops can be attached to the Defence Forces when national defence is intensified (s 2), but the Act does not describe the authority itself as military, and nothing here does.',
        sources: ['fi-rajavartiolaitoksen-hallinto-577-2005'],
      },
      customsBody: {
        state: 'different-function',
        note: 'A separate authority under a different ministry, with an overlap written into both statutes. Act 960/2012 s 1: "valtiovarainministeriön alainen Tulli"; the Customs Act s 3 makes Customs the customs authority under Union law. The Border Guard Act s 24: the Border Guard "suorittaa Tullin ohella tullivalvontaa" — carries out customs control alongside Customs — at the borders and at crossings where Customs has not organised it.',
        sources: [
          'fi-tullin-hallinto-960-2012',
          'fi-tullilaki-304-2016',
          'fi-rajavartiolaki-578-2005',
        ],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'A separate authority in the interior ministry’s branch: under the Aliens Act s 67 the Immigration Service "myöntää ja peruuttaa oleskeluluvan" — grants and revokes residence permits. At the crossing itself, "Rajatarkastusviranomainen tai poliisi päättää pääsyn epäämisestä": the border-check authority or the police decides on refusal of entry.',
        sources: ['fi-maahanmuuttovirasto-156-1995', 'fi-ulkomaalaislaki-301-2004'],
      },
      betweenPorts: {
        state: 'present',
        note: 'The same authority, as far as the statutes read say. The Border Guard Act s 17 makes it "johtava rajavalvontaviranomainen" — the lead border-control authority — and its border guard districts are its regional authorities (Act 577/2005 s 4). No provision read names the ground between crossing points in those words.',
        sources: ['fi-rajavartiolaki-578-2005', 'fi-rajavartiolaitoksen-hallinto-577-2005'],
      },
      maritime: {
        state: 'present',
        note: 'The same authority: Finland has no separate coast guard. The coast guard districts are units of the Rajavartiolaitos and, with their commanders, its regional authorities (Act 577/2005 ss 3–4), and the Border Guard Act s 4 extends where it operates to the sea area and the exclusive economic zone.',
        sources: ['fi-rajavartiolaitoksen-hallinto-577-2005', 'fi-rajavartiolaki-578-2005'],
      },
      biosecurity: {
        state: 'different-function',
        note: 'The Food Authority, in the agriculture ministry’s branch ("Virasto on maa- ja metsätalousministeriön hallinnonalalla"). Its own pages: veterinary border control of live animals at two posts, Helsinki-Vantaa airport and the Vaalimaa crossing, and plant-health checks at permitted border control posts by a plant inspector of the Food Authority or of an ELY Centre.',
        sources: [
          'fi-ruokavirasto-371-2018',
          'fi-ruokavirasto-rajatarkastus-elaimet',
          'fi-ruokavirasto-kasvituotteet',
        ],
      },
      unionDimension: {
        state: 'present',
        note: 'Written into the Finnish statute. The Border Guard Act takes the meaning of its border terms from the Schengen Borders Code, "(EU) 2016/399", and makes the Border Guard responsible for cooperation with the European Border and Coast Guard Agency ("Euroopan raja- ja merivartioviraston kanssa").',
        sources: ['fi-rajavartiolaki-578-2005', 'eu-sbc-2016-399-consolidated'],
      },
    },
    asymmetryNote:
      'The columns fit Finland unusually well, and that is itself the finding: land, sea and the lead role at the crossings are one authority, so three answers point at the same body. Where the frame strains is customs, which is a separate authority that the border body nonetheless stands in for at crossings where Customs is not present.',
    factsVerifiedOn: '2026-10-10',
  },
  {
    countrySlug: 'sweden',
    countryCode: 'SE',
    countryName: 'Sweden',
    summary:
      'No border body: the Aliens Act makes the Police Authority responsible for checks on persons and obliges Customs and the Coast Guard to help; Sweden’s external border is air and sea only, and residence is the Migration Agency’s.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'NO border body: the task is a police one. Aliens Act ch. 9 s 1: "Polismyndigheten ansvarar för kontroll av personer enligt kodexen om Schengengränserna". Police work in Sweden is carried out by "Polismyndigheten och Säkerhetspolisen" (Police Act s 1), and the border is the Police Authority’s.',
        sources: ['se-utlanningslag-2005-716', 'se-polislag-1984-387'],
      },
      customsBody: {
        state: 'different-function',
        note: 'Customs, a separate authority, with a statutory duty toward the police: "Tullverket och Kustbevakningen är skyldiga att hjälpa Polismyndigheten vid en sådan kontroll". Its own task is goods: "Tullverket ska övervaka och kontrollera trafiken till och från Sverige så att bestämmelser om in- och utförsel av varor följs".',
        sources: ['se-utlanningslag-2005-716', 'se-tullverket-instruktion-2016-1332'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'The Migration Agency: "Beslut om uppehållstillstånd meddelas av Migrationsverket", and it is the administrative authority for residence and work permits, visas, protection and return. The police keep their own refusals of entry: "Polismyndigheten ska verkställa 1. sina beslut om avvisning".',
        sources: ['se-utlanningslag-2005-716', 'se-migrationsverket-instruktion-2019-502'],
      },
      betweenPorts: {
        state: 'absent',
        note: 'No external land border to hold. The national border management strategy, published by the Police Authority: "Sveriges yttre gräns består av luft- och sjögränser", and Sweden’s land border is not part of the Schengen area’s external land border. At the internal land border a 2023 Act lets "en polisman eller en kustbevakningstjänsteman" make internal checks on foreigners in border-near areas — something narrower than guarding a frontier.',
        sources: ['se-ibm-strategy-2024-2027', 'se-gransnara-omraden-2023-474'],
      },
      maritime: {
        state: 'different-function',
        note: 'The Coast Guard, inside the police’s control work rather than beside it: "Kustbevakningen ska medverka i Polismyndighetens kontrollverksamhet genom att utöva kontroll av sjötrafiken". Its own page agrees that "I Sverige har Polismyndigheten det huvudsakliga ansvaret för gränskontrollen", and calls itself "en civil statlig myndighet under Försvarsdepartementet".',
        sources: [
          'se-utlanningslag-2005-716',
          'se-kustbevakningen-gransovervakning',
          'se-kustbevakningen-om',
        ],
      },
      biosecurity: {
        state: 'different-function',
        note: 'Two further authorities, each describing its own role: at a Board of Agriculture border control post "en officiell veterinär" checks consignments against Union law, and the Food Agency carries out import control of food of animal origin "vid Livsmedelsverkets sex gränskontrollstationer". Plant-health control at the border was NOT RESEARCHED from the responsible authority’s own source.',
        sources: ['se-jordbruksverket-granskontroll', 'se-livsmedelsverket-granskontroll'],
      },
      unionDimension: {
        state: 'present',
        note: 'At two levels of Swedish law. The Aliens Act ties the police’s task to the Schengen Borders Code, and an ordinance names "Polismyndigheten, Kustbevakningen, Tullverket, Kriminalvården och Migrationsverket" as Sweden’s part of the European Border and Coast Guard, with "Polismyndigheten ska vara samordnande myndighet".',
        sources: [
          'se-utlanningslag-2005-716',
          'se-ebcg-forordning-2022-1058',
          'eu-sbc-2016-399-consolidated',
        ],
      },
    },
    asymmetryNote:
      '"Between ports" assumes an external land frontier, and Sweden has none: its external border is air and sea. The answer records that absence rather than reading the internal-border checks of the 2023 Act as a frontier guard.',
    factsVerifiedOn: '2026-10-10',
  },
  {
    countrySlug: 'austria',
    countryCode: 'AT',
    countryName: 'Austria',
    summary:
      'No border body: border control, including surveillance between crossing points, is a task of the Land police directorates and the officers of the public-security service; customs, residence titles, asylum and animal and plant health each sit elsewhere, and there is no sea.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'NO border body: a police task. Border Control Act s 8(1): "Behörde im Sinne dieses Bundesgesetzes ist, sofern nicht anderes bestimmt ist, die Landespolizeidirektion"; s 12(1) reserves border control to "Organen des öffentlichen Sicherheitsdienstes und der Landespolizeidirektion (§ 12b)" where it needs direct coercive power.',
        sources: ['at-grekog'],
      },
      customsBody: {
        state: 'different-function',
        note: 'The Customs Office Austria, a finance authority: "Der Wirkungsbereich des Zollamtes Österreich erstreckt sich auf das gesamte Bundesgebiet". The two meet by statute: police officers guarding a border that is also a customs border may take general customs-supervision measures, and "sie gelten dabei als Organe des Zollamtes Österreich".',
        sources: ['at-bao-zollamt', 'at-bmf-zollamt', 'at-zollr-dg'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Divided three ways. The Federal Office for Immigration and Asylum, "eine dem Bundesminister für Inneres unmittelbar nachgeordnete Behörde mit bundesweiter Zuständigkeit", enforces the asylum law and the Aliens Police Act’s chapter on removal; residence titles go to "der örtlich zuständige Landeshauptmann"; and the police carry out a removal "im Auftrag des Bundesamtes zur Ausreise zu verhalten (Abschiebung)".',
        sources: ['at-bfa-g', 'at-nag', 'at-fpg'],
      },
      betweenPorts: {
        state: 'present',
        note: 'The same authority, in the Act’s own words: "Die Grenzkontrolle umfasst auch die Überwachung der Grenzen zwischen den Grenzübergangsstellen" — border control includes surveillance between crossing points.',
        sources: ['at-grekog'],
      },
      maritime: {
        state: 'absent',
        note: 'Austria has no sea border. The borders the Interior Ministry names are land borders and, with Slovakia, "Land- und Flussgrenzen"; no text read treats a river crossing differently, and no maritime equivalent is supplied.',
        sources: ['at-bmi-grenzkontrolle', 'at-grekog'],
      },
      biosecurity: {
        state: 'different-function',
        note: 'Federal offices: veterinary border control is performed "vom Bundesamt für Verbrauchergesundheit durch Grenztierärztinnen und Grenztierärzte", which also runs the border control posts; plant-health controls on imports from outside the Union belong to the Federal Forest Office and the Federal Office for Food Safety.',
        sources: ['at-vevo-2022', 'at-pflanzenschutzgesetz-2018'],
      },
      unionDimension: {
        state: 'present',
        note: 'Written into the Act and in force now: a crossing point is defined to include an internal border in the case of a "Wiedereinführung von Grenzkontrollen" under the Schengen Borders Code, and the Interior Ministry states that "Österreich führt derzeit bis einschließlich 15. März 2027 Kontrollen an den Landgrenzen zu Tschechien" and its other neighbours named there.',
        sources: ['at-grekog', 'at-bmi-grenzkontrolle', 'eu-sbc-2016-399-consolidated'],
      },
    },
    asymmetryNote:
      '"Maritime" has no Austrian answer, and the row says so rather than offering a river as a nearest equivalent. "Between ports" fits unusually literally: the Act itself says border control includes the ground between crossing points.',
    factsVerifiedOn: '2026-10-10',
  },
  {
    countrySlug: 'belgium',
    countryCode: 'BE',
    countryName: 'Belgium',
    summary:
      'No border agency: border control is a mission of the federal level of a single integrated police, which also holds the sea under a provincial governor; customs is a finance-ministry administration, entry and removal are decided for the interior minister, and animal and food controls belong to the food-safety agency.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'NO border agency: a mission of one level of an integrated police. The police are "structurés à deux niveaux : le niveau fédéral et le niveau local" (Act of 7 December 1998, art. 3), and the federal police\'s directorate-general of administrative police holds "les missions de police administrative spécialisées et l\'appui à ces missions en matière de contrôle aux frontières" (royal decree of 14 November 2006). For those missions "la police fédérale est placée sous l\'autorité du ministre de l\'Intérieur".',
        sources: ['be-police-law-1998', 'be-ar-2006-police-federale'],
      },
      customsBody: {
        state: 'different-function',
        note: 'An administration of the finance ministry: "administration ou douane" is the Administration générale des douanes et accises, or the Federal Public Service Finances "auquel elle appartient" (General Law on Customs and Excise, art. 1).',
        sources: ['be-lgda-1977', 'be-finances-douanes-missions'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Decided for the interior minister, with a part left at the border. Refusal of entry: "La décision est prise par le ministre ou, sauf dans le cas visé à l\'alinéa 1er, 6°, par son délégué." — but "Les autorités chargées du contrôle aux frontières peuvent prendre la décision elles-mêmes dans les cas visés à l\'alinéa 1er, 1° ou 2°". Refugee status: "Le Commissaire général aux réfugiés et aux apatrides est compétent". The Immigration Office says "the IO is responsible for the application of the Law of 15 December 1980".',
        sources: ['be-loi-etrangers-1980', 'be-dofi-about'],
      },
      betweenPorts: {
        state: 'unknown',
        note: 'NOT RESEARCHED to a conclusion. The decree states the federal police’s border-control mission in general terms, and nothing read allocates the land border between crossing points to any body.',
        sources: [],
      },
      maritime: {
        state: 'present',
        note: 'The same police: "(La police fédérale) est chargée d\'exercer les missions de police maritime et de police de la navigation" (Police Function Act, art. 16bis), through a navigation police "qui se compose de services centraux et déconcentrés"; at sea its administrative-police missions run "sous l\'autorité du gouverneur de la province de Flandre occidentale".',
        sources: [
          'be-loi-fonction-police-1992',
          'be-ar-2006-police-federale',
          'be-police-law-1998',
        ],
      },
      biosecurity: {
        state: 'different-function',
        note: 'The food-safety agency, in its own words: regulated animals and goods "doivent obligatoirement être soumis à des contrôles officiels dans un poste de contrôle frontalier (PCF)", and "En Belgique, l’autorité compétente est l’AFSCA." Plant-health control was NOT RESEARCHED from the responsible authority’s own source.',
        sources: ['be-afsca-pays-tiers'],
      },
      unionDimension: {
        state: 'present',
        note: 'In the statute and in the Immigration Office’s own account: the 1980 Act refers to the "Code frontières Schengen", and the Office gives the legal basis of a refusal of entry as "Article 14 of the Schengen Borders Code" with "Chapter II of the Belgian Immigration law of 15.12.1980".',
        sources: [
          'be-loi-etrangers-1980',
          'be-dofi-refusal-entry',
          'eu-sbc-2016-399-consolidated',
        ],
      },
    },
    asymmetryNote:
      '"Maritime" fits unusually literally, and in an unexpected place: the federal police hold the sea, but under a provincial governor rather than a minister for their administrative-police missions there. "Between ports" is left unanswered because nothing read draws the line the column asks about.',
    factsVerifiedOn: '2026-10-10',
  },
  {
    countrySlug: 'czechia',
    countryCode: 'CZ',
    countryName: 'Czechia',
    summary:
      'No border body and no external land border: the police protect the external border, which is crossed only at international airports, and give border checks to the alien police service; customs sit with an armed customs administration under the finance ministry, residence and protection with the interior ministry, and animal and plant health with agriculture bodies.',
    answers: {
      legalForm: {
        state: 'different-function',
        note: 'NO border body: a police task. "Ochranu vnějších hranic zajišťuje policie", and the police are a "jednotný ozbrojený bezpečnostní sbor"; within them the Directorate of the Alien Police Service "provádí hraniční kontrolu".',
        sources: [
          'cz-ochrana-hranic-191-2016',
          'cz-policie-273-2008',
          'cz-pobyt-cizincu-326-1999',
        ],
      },
      customsBody: {
        state: 'different-function',
        note: 'A separate armed administration under the finance ministry: the Customs Administration "je soustavou správních orgánů a ozbrojeným bezpečnostním sborem", and "Generální ředitelství cel je podřízeno Ministerstvu financí".',
        sources: ['cz-celni-sprava-17-2012', 'cz-celnisprava-o-nas'],
      },
      immigrationAdministration: {
        state: 'different-function',
        note: 'Residence and protection with the Ministry of the Interior, which decides residence permits and international protection and "vykonává dozor nad policií při výkonu státní správy"; refusal of entry and expulsion with the alien police, whose directorate "rozhoduje o správním vyhoštění cizinců".',
        sources: ['cz-pobyt-cizincu-326-1999', 'cz-azyl-325-1999'],
      },
      betweenPorts: {
        state: 'absent',
        note: 'No external land border to hold. A border crossing point is a "prostor na mezinárodním letišti", and the customs administration says Czechia has, "s výjimkou mezinárodních letišť pouze vnitřní hranice (sousedí pouze se státy EU)". If internal-border protection is reintroduced for a time, "Ochranu vnitřních hranic zajišťuje policie" — an internal check, not a frontier guard.',
        sources: ['cz-ochrana-hranic-191-2016', 'cz-celnisprava-o-nas'],
      },
      maritime: {
        state: 'absent',
        note: 'Czechia has no sea border: its external-border crossing points are its international airports, and no maritime equivalent is supplied.',
        sources: ['cz-ochrana-hranic-191-2016', 'cz-celnisprava-o-nas'],
      },
      biosecurity: {
        state: 'different-function',
        note: 'Agriculture bodies: animals and animal products enter only through a "pohraniční veterinární stanice", designated by the State Veterinary Administration under the agriculture ministry and checked by the regional veterinary administration that includes it; plant-health import control belongs to the agriculture testing institute.',
        sources: ['cz-veterinarni-166-1999', 'cz-rostlinolekarska-326-2004'],
      },
      unionDimension: {
        state: 'present',
        note: 'Written into the Act: a member state is one that applies the Schengen Borders Code in full, and the government may "dočasně znovu zavést ochranu vnitřních hranic". Whether it has done so on any day was not established.',
        sources: ['cz-ochrana-hranic-191-2016', 'eu-sbc-2016-399-consolidated'],
      },
    },
    asymmetryNote:
      '"Between ports" and "maritime" have no Czech answer of the usual kind: the external border is crossed only at international airports. The row records that absence rather than reading the internal-border provisions as a frontier guard.',
    factsVerifiedOn: '2026-10-10',
  },
];

export function getBorderStructure(countrySlug: string): BorderStructure | undefined {
  return BORDER_STRUCTURES.find((s) => s.countrySlug === countrySlug);
}

/** Alphabetical by country name. Order carries no meaning and must not imply one. */
export function borderStructuresByCountry(): BorderStructure[] {
  return [...BORDER_STRUCTURES].sort((a, b) =>
    a.countryName.localeCompare(b.countryName, 'en'),
  );
}
