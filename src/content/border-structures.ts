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
        note: 'The Canada Border Services Agency Act provides that "The Canada Border Services Agency is established as a body corporate" — a separate legal person, which none of the other three is.',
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
        sources: ['de-bpolg-1-2-6'],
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
        note: '§ 6 BPolG: beyond the German territorial sea the federal police take the measures Germany may take under international law, "unbeschadet der Zuständigkeit anderer Behörden oder der Streitkräfte".',
        sources: ['de-bpolg-1-2-6'],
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
