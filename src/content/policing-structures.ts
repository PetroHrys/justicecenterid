import type { PolicingStructure } from './types';

/**
 * Who polices what — the platform's first published comparison.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A COMPARISON AND NOT THIRTY-TWO MORE PAGES
 * ---------------------------------------------------------------------------
 * Every published country dossier already carries a `law-enforcement` module answering "who
 * polices this country". A second per-country page would duplicate it, and the Wave 38 brief
 * forbids exactly that: where an existing module owns the intent, expand it rather than
 * building a rival.
 *
 * What no country page can do is show one country against another. `/comparisons` has said
 * since it was written that no comparison had been published and set out the standard one
 * would have to meet. This is the first that meets it.
 *
 * ---------------------------------------------------------------------------
 * THE RULES THAT MAKE IT DEFENSIBLE
 * ---------------------------------------------------------------------------
 * 1. **`unknown` is an answer, and there are many of them.** A full table is a guessed table.
 *    Every non-`unknown` cell carries at least one source, enforced by test.
 *
 * 2. **Function, not name.** "Is there a gendarmerie?" asks whether a force with military
 *    status does police work. The Dutch Koninklijke Marechaussee answers yes and is not called
 *    a gendarmerie; a body called a gendarmerie in some other country might answer no.
 *
 * 3. **No score, no rank, no count.** There is no "decentralisation index" here and no field
 *    that could hold one. Comparing structures is useful; scoring them is a different product,
 *    and one this platform has no methodology for.
 *
 * 4. **Asymmetry survives.** `asymmetryNote` exists because the failure mode of any table is
 *    that the interesting exception gets rounded away to make the column tidy.
 */
export const POLICING_STRUCTURES: readonly PolicingStructure[] = [
  {
    countrySlug: 'czechia',
    countryCode: 'CZ',
    countryName: 'Czechia',
    summary:
      'One national police force. The fourteen regional directorates share boundaries with the self-governing regions and are internal units of the national force, not police run by the regions.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Police of the Czech Republic is a single national force under the Ministry of the Interior.',
        sources: ['cz-police'],
      },
      federalForce: {
        state: 'absent',
        note: 'Czechia is a unitary state and the national force is the only police corps of general jurisdiction.',
        sources: ['cz-police'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The fourteen Krajská ředitelství policie are internal territorial units of the national force, not regionally governed police.',
        sources: ['cz-police'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['policie-ceske-republiky'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'germany',
    countryCode: 'DE',
    countryName: 'Germany',
    summary:
      'No single national police force. Sixteen Land forces do the general policing, and the federal Bundespolizei has a defined remit it cannot extend over them.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'Everyday policing is carried out by sixteen Land forces which the federal police neither commands nor directs.',
        sources: ['de-bundespolizei-home'],
      },
      federalForce: {
        state: 'present',
        note: 'The Bundespolizei has a defined federal remit — borders, railways, aviation security — and the Basic Law provides for federal border-police authorities and central police offices, including a Federal Criminal Police Office.',
        sources: ['de-bundespolizei-home', 'de-grundgesetz', 'de-bka-home'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Sixteen Länder each run their own force under their own police law, recruiting separately.',
        sources: ['de-bundespolizei-home', 'de-polizei-berlin-dienststellen'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Berlin is a city-state, so its Land force is also the police of a single city. That is not the arrangement in the territorial Länder, and nothing established for Berlin carries to any of the other fifteen.',
    institutionSlugs: [
      'bundespolizei-deutschland',
      'bundeskriminalamt',
      'polizei-berlin',
      'bayerische-polizei',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'austria',
    countryCode: 'AT',
    countryName: 'Austria',
    summary:
      'A federal republic with a single national police force. The nine Landespolizeidirektionen are federal authorities, so Austria has no Land police in the German sense.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Bundespolizei is the general police force for the whole country, within the federal Ministry of the Interior.',
        sources: ['at-bmi-bundespolizei', 'at-bmi'],
      },
      federalForce: {
        state: 'different-function',
        note: 'The force is named Bundespolizei, but it is the national police rather than a federal force operating alongside separately governed sub-national ones. The shared word with Germany is misleading.',
        sources: ['at-bmi-bundespolizei'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The nine Landespolizeidirektionen are federal authorities under the interior ministry, not forces belonging to the Länder. The ministry states that the police is attached for executive service to the security authorities it leads, “in erster Linie den neun Landespolizeidirektionen”.',
        sources: ['at-bmi-bundespolizei'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['bundespolizei-osterreich', 'bundeskriminalamt-osterreich'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'switzerland',
    countryCode: 'CH',
    countryName: 'Switzerland',
    summary:
      'The clearest case of the negative. fedpol states outright that Switzerland has no national police force and that it is not a superordinate authority over the cantonal forces.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'In fedpol’s own words, "Switzerland does not have a national police force".',
        sources: ['ch-fedpol'],
      },
      federalForce: {
        state: 'present',
        note: 'fedpol exists at federal level with limited functions — federal-jurisdiction investigations, security duties, national coordination — and "is not a superordinate authority, but works alongside these police forces".',
        sources: ['ch-fedpol'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Each canton is responsible for policing its own territory and has its own police law.',
        sources: ['ch-fedpol'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Twenty-six cantons means twenty-six police laws. Nothing established about one canton carries to another, and no cantonal force was researched.',
    institutionSlugs: ['fedpol'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'spain',
    countryCode: 'ES',
    countryName: 'Spain',
    summary:
      'Three tiers by statute: the state security forces, the police of the autonomous communities, and the local police. A claim true of one tier is not true of the others.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Two state security forces — the civil Policía Nacional and the military-status Guardia Civil — under Ley Orgánica 2/1986.',
        sources: ['es-lofcs', 'es-policia-nacional-home'],
      },
      federalForce: {
        state: 'absent',
        note: 'Spain is not a federation; the three tiers are established by organic law rather than by a federal division of powers.',
        sources: ['es-lofcs'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Autonomous communities whose statutes so provide create their own forces. The Ertzaintza belongs to the Basque Government, not to the Spanish state administration.',
        sources: ['es-lofcs', 'es-ertzaintza-home'],
      },
      municipalForces: {
        state: 'present',
        note: 'Local police form the third tier under the same organic law.',
        sources: ['es-lofcs'],
      },
      gendarmerie: {
        state: 'present',
        note: 'The Guardia Civil is an armed institute of military nature with a dual dependence on the Interior and Defence ministries.',
        sources: ['es-guardia-civil-naturaleza-militar', 'es-lofcs'],
      },
    },
    asymmetryNote:
      'Not every autonomous community has its own force. The tier exists where a community’s statute provides for it, which is why "Spain has regional police" is true of the country and false of most of its territory.',
    institutionSlugs: ['policia-nacional-espana', 'guardia-civil', 'ertzaintza'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'france',
    countryCode: 'FR',
    countryName: 'France',
    summary:
      'Two national forces — one civil, one an armed force — bound by a single regulatory code of ethics, with a municipal tier added by law rather than substituting for them.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Police nationale and the Gendarmerie nationale are both national forces, subject to common ethical rules and to rules particular to each.',
        sources: ['fr-csi-r434-1'],
      },
      federalForce: {
        state: 'absent',
        note: 'France is a unitary state; neither national force is federal.',
        sources: ['fr-csi-r434-1'],
      },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: {
        state: 'present',
        note: 'Municipal police agents act under the mayor’s authority for prevention and surveillance of public order — expressly without prejudice to the general competence of the national police, so the tier is an addition rather than a local substitute.',
        sources: ['fr-csi-l511-1'],
      },
      gendarmerie: {
        state: 'present',
        note: 'Article L3211-3 of the Code de la défense: "la gendarmerie nationale est une force armée instituée pour veiller à l’exécution des lois".',
        sources: ['fr-code-defense-l3211-3'],
      },
    },
    asymmetryNote:
      'How territory is divided between the Police nationale and the Gendarmerie nationale was NOT established. Nothing here says which force polices which part of France.',
    institutionSlugs: ['police-nationale-france', 'gendarmerie-nationale-france'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'italy',
    countryCode: 'IT',
    countryName: 'Italy',
    summary:
      'Several national police forces, coordinated from the interior ministry rather than merged into one: the Polizia di Stato, the Arma dei Carabinieri and the Guardia di Finanza.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Law 121/1981 art. 16 lists the forces of public security: the Polizia di Stato, the Arma dei Carabinieri "quale forza armata in servizio permanente di pubblica sicurezza", and the Corpo della guardia di finanza.',
        sources: ['it-legge-121-1981', 'it-interno-pubblica-sicurezza'],
      },
      federalForce: {
        state: 'absent',
        note: 'Italy is a unitary state; the several national forces are coordinated centrally by the Department of Public Security.',
        sources: ['it-interno-pubblica-sicurezza'],
      },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: {
        state: 'present',
        note: 'The Arma dei Carabinieri is an armed force in permanent public-security service, depending on the Defence Minister as a military service and on the Interior Minister as a police force.',
        sources: ['it-carabinieri-compiti-funzioni-dipendenze', 'it-legge-121-1981'],
      },
    },
    institutionSlugs: ['polizia-di-stato', 'arma-dei-carabinieri', 'guardia-di-finanza'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'portugal',
    countryCode: 'PT',
    countryName: 'Portugal',
    summary:
      'Three general-competence criminal-police bodies named by statute, one of them a military-status force, with the gravest offences reserved to the Polícia Judiciária.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Law 49/2008 art. 3(1) names the Polícia Judiciária, the Guarda Nacional Republicana and the Polícia de Segurança Pública as the bodies of general competence in criminal investigation.',
        sources: ['pt-loic'],
      },
      federalForce: {
        state: 'absent',
        note: 'Portugal is a unitary state.',
        sources: ['pt-loic'],
      },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: {
        state: 'present',
        note: 'The GNR is "uma força de segurança de natureza militar, constituída por militares organizados num corpo especial de tropas".',
        sources: ['pt-gnr-missao'],
      },
    },
    institutionSlugs: [
      'guarda-nacional-republicana',
      'policia-de-seguranca-publica',
      'policia-judiciaria',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'netherlands',
    countryCode: 'NL',
    countryName: 'Netherlands',
    summary:
      'One national force of ten regional units, plus a component of the armed forces that also carries police tasks.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'One national police force headed by one Commissioner, comprising ten Regional Units, the Central Unit and the Police Services Centre.',
        sources: ['nl-gov-police'],
      },
      federalForce: {
        state: 'absent',
        note: 'The Netherlands is a unitary state.',
        sources: ['nl-gov-police'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The ten Regional Units are parts of the one national force, not police services belonging to regions.',
        sources: ['nl-gov-police'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: {
        state: 'present',
        note: 'The Koninklijke Marechaussee is a component of the armed forces under the Ministry of Defence and separately carries police tasks — the gendarmerie pattern under a different name.',
        sources: ['nl-marechaussee-defensie'],
      },
    },
    institutionSlugs: ['politie-nederland', 'koninklijke-marechaussee', 'fiod'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'belgium',
    countryCode: 'BE',
    countryName: 'Belgium',
    summary:
      'One integrated police service structured on two levels — federal and local — which together provide the police function. Neither "national force" nor "local forces" describes it.',
    answers: {
      nationalForce: {
        state: 'different-function',
        note: 'The Law of 7 December 1998 created a single INTEGRATED service "structurés à deux niveaux : le niveau fédéral et le niveau local, lesquels assurent ensemble la fonction de police intégrée". That is neither one national force nor a set of independent local ones.',
        sources: ['be-police-law-1998'],
      },
      federalForce: {
        state: 'present',
        note: 'The federal level is one of the two levels of the integrated service. The same law merged the former gendarmerie into it.',
        sources: ['be-police-law-1998'],
      },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: {
        state: 'present',
        note: 'The local level consists of separately constituted police zones, and is a level of the integrated service rather than a separate tier of government policing.',
        sources: ['be-police-law-1998'],
      },
      gendarmerie: {
        state: 'historical',
        note: 'The 1998 law modified the earlier law on the gendarmerie, merging the former force into the integrated service. Belgium no longer has a separate gendarmerie.',
        sources: ['be-police-law-1998'],
      },
    },
    institutionSlugs: [
      'police-federale-belgique',
      'comite-permanent-de-controle-des-services-de-police',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'poland',
    countryCode: 'PL',
    countryName: 'Poland',
    summary:
      'A single uniformed, armed national formation under the Minister of Internal Affairs, with voivodeship and county commands that are its own territorial units.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Law of 6 April 1990 establishes the Police as a single uniformed and armed formation, with the Chief Commissioner subordinate to the Minister of Internal Affairs.',
        sources: ['pl-police'],
      },
      federalForce: {
        state: 'absent',
        note: 'Poland is a unitary state.',
        sources: ['pl-police'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The voivodeship and county commands are internal territorial units of the one national Police.',
        sources: ['pl-police'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['policja'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'ireland',
    countryCode: 'IE',
    countryName: 'Ireland',
    summary:
      'A single unitary national force that is also the state security service, with no regional or municipal tier alongside it.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'An Garda Síochána is the national police and security service, governed by the Garda Síochána Act 2005 with the statutory function of providing policing and security services to the State.',
        sources: ['ie-garda-act-2005', 'ie-garda-about-us'],
      },
      federalForce: {
        state: 'absent',
        note: 'Ireland is a unitary state.',
        sources: ['ie-garda-act-2005'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The regions, divisions and districts are the internal command structure of the one force.',
        sources: ['ie-garda-organisational-structure'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['an-garda-siochana'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'northern-ireland',
    countryCode: 'GB-NIR',
    countryName: 'Northern Ireland',
    summary:
      'One body of constables for Northern Ireland, constituted by statute as the continuation of the force that preceded it — and a separate body corporate created in the same Act to hold its Chief Constable to account.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Section 1(1) of the Police (Northern Ireland) Act 2000 continues "the body of constables known as the Royal Ulster Constabulary" in being as the Police Service of Northern Ireland, and section 3(1) makes the Policing Board responsible for securing the maintenance of "the police in Northern Ireland" — one body, named in the singular, for the whole jurisdiction.',
        sources: ['ni-police-act-2000-s1', 'ni-police-act-2000-s3'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'This row rests on primary law alone, and that is not the usual basis here. The service\u2019s own site refuses automated requests, so nothing it says about itself appears in this row or on the country page, and no bot protection was bypassed. The statute also does something no other row in this comparison records: it gives one body two names, a full statutory name that incorporates the former force\u2019s name and a shorter one "for operational purposes". No column asks that, and the country page carries it instead.',
    institutionSlugs: [],
    factsVerifiedOn: '2026-09-19',
  },
  {
    countrySlug: 'scotland',
    countryCode: 'GB-SCT',
    countryName: 'Scotland',
    summary:
      'One service for the whole of Scotland since 2013, in a United Kingdom where England and Wales are policed by dozens of separate territorial forces.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Police Scotland was established on 1 April 2013 and polices the whole of Scotland.',
        sources: ['uk-police-scotland-about'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Two of the bodies listed here are not Scottish forces, and this row is drawn around a territory they do not belong to. British Transport Police polices the railway estate, and the Civil Nuclear Constabulary civil nuclear sites and the material they hold; both are constituted under Acts whose relevant jurisdiction provisions extend to England, Wales and Scotland alike (Railways and Transport Safety Act 2003 s.31; Energy Act 2004 s.56). They appear here because they operate in Scotland, not because Scotland is their system — each page states its own cross-system scope.',
    institutionSlugs: [
      'police-scotland',
      'british-transport-police',
      'civil-nuclear-constabulary',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'norway',
    countryCode: 'NO',
    countryName: 'Norway',
    summary:
      'One national service of twelve police districts, with national functions carried out by special agencies rather than by separate forces.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The service comprises the Police Directorate, twelve police districts and a set of national special agencies.',
        sources: ['no-politiet-organisasjonen'],
      },
      federalForce: {
        state: 'absent',
        note: 'Norway is a unitary state.',
        sources: ['no-politiet-organisasjonen'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The twelve districts are units of the national service.',
        sources: ['no-politiet-organisasjonen'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['politiet-norge'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'sweden',
    countryCode: 'SE',
    countryName: 'Sweden',
    summary:
      'A single national police authority organised into seven regions, twenty-five police districts and ninety-five local police districts — all of them internal.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Swedish Police Authority is one authority comprising seven police regions, twenty-five police districts and ninety-five local police districts.',
        sources: ['se-polisen'],
      },
      federalForce: {
        state: 'absent',
        note: 'Sweden is a unitary state.',
        sources: ['se-polisen'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The regions and districts are subdivisions of the one authority.',
        sources: ['se-polisen'],
      },
      municipalForces: {
        state: 'absent',
        note: 'The ninety-five "local police districts" are the authority’s own lowest tier, not police belonging to municipalities.',
        sources: ['se-polisen'],
      },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['polismyndigheten'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'denmark',
    countryCode: 'DK',
    countryName: 'Denmark',
    summary:
      'Twelve geographical police districts, plus the Faroe Islands and Greenland as districts of their own, plus a nationwide investigative unit that counts as the fifteenth.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Danish police are organised as a single service of fifteen police districts.',
        sources: ['dk-politi'],
      },
      federalForce: {
        state: 'absent',
        note: 'Denmark is a unitary state.',
        sources: ['dk-politi'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The districts are geographical units of the one service.',
        sources: ['dk-politi'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'The Faroe Islands and Greenland are self-governing and are each policed as a Danish police district rather than by forces of their own — the kind of arrangement a tidy table would lose.',
    institutionSlugs: ['dansk-politi', 'national-enhed-for-saerlig-kriminalitet'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'finland',
    countryCode: 'FI',
    countryName: 'Finland',
    summary:
      'One police service directed on two levels — a ministry that guides and legislates, and a National Police Board that directs operations — with the security intelligence service inside the police structure.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Ministry of the Interior guides and directs the police service; the National Police Board directs operational activity, with eleven local police departments on the mainland beneath it.',
        sources: ['fi-intermin-police'],
      },
      federalForce: {
        state: 'absent',
        note: 'Finland is a unitary state.',
        sources: ['fi-intermin-police'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The local police departments are agencies of the national service.',
        sources: ['fi-intermin-police'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['poliisihallitus', 'keskusrikospoliisi', 'suojelupoliisi'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'united-states',
    countryCode: 'US',
    countryName: 'United States',
    summary:
      'No national police force and roughly 17,500 separately governed state and local agencies, about two thirds of them municipal police departments.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'Federal investigative authority is tied to offences against the United States. No federal agency polices the country generally, and the Marshals Service assists state and local agencies rather than commanding them.',
        sources: ['us-fbi-28usc533', 'us-usmarshals-duties'],
      },
      federalForce: {
        state: 'present',
        note: 'Federal law-enforcement agencies exist with remits defined by federal offences and by the federal courts.',
        sources: ['us-usmarshals-duties', 'us-fbi-28usc533'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Primary state agencies, sheriffs’ offices, tribal and special-jurisdiction agencies make up about a third of the 17,541 general-purpose agencies counted in 2018.',
        sources: ['us-bjs-csllea-2018'],
      },
      municipalForces: {
        state: 'present',
        note: 'About 67 per cent of the 17,541 general-purpose agencies were local (municipal) police departments.',
        sources: ['us-bjs-csllea-2018', 'us-nypd-about'],
      },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Thousands of separately governed agencies means nothing established about one carries to another. The New York City Police Department is the largest municipal department in the country and is therefore the least representative of them.',
    institutionSlugs: [
      'united-states-marshals-service',
      'new-york-city-police-department',
      'california-highway-patrol',
      'us-customs-and-border-protection',
      'united-states-secret-service',
      'united-states-capitol-police',
      'united-states-postal-inspection-service',
      'united-states-park-police',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'canada',
    countryCode: 'CA',
    countryName: 'Canada',
    summary:
      'A federal force that also delivers provincial and municipal policing under contract — to eight provinces, not ten, because Ontario and Quebec run their own.',
    answers: {
      nationalForce: {
        state: 'different-function',
        note: 'The RCMP Act constitutes "a police force for Canada", but it is federal and delivers provincial and municipal policing under contract rather than by right.',
        sources: ['ca-rcmp-act', 'ca-rcmp-contract'],
      },
      federalForce: {
        state: 'present',
        note: 'The RCMP is the federal force; the Commissioner has control and management of it under the direction of the Minister.',
        sources: ['ca-rcmp-act'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Ontario and Quebec run their own provincial police services; the RCMP contracts to the other eight provinces and three territories, and directly to some 150 municipalities.',
        sources: ['ca-rcmp-contract', 'ca-sq'],
      },
      municipalForces: {
        state: 'unknown',
        note: 'Whether and where municipalities also run forces of their own was NOT RESEARCHED. What the RCMP contracts to them is recorded in the row above, where it is answered rather than left open.',
        sources: [],
      },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Contract policing is a SERVICE arrangement, not a transfer of ownership: the Force stays federal and maintains national standards while delivering provincial and municipal policing. A table cell saying "provincial police: yes" would hide that.',
    institutionSlugs: [
      'royal-canadian-mounted-police',
      'surete-du-quebec',
      'ontario-provincial-police',
      'canada-border-services-agency',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'australia',
    countryCode: 'AU',
    countryName: 'Australia',
    summary:
      'State and territory forces do the general policing, with a Commonwealth force that also delivers community policing to one territory under an arrangement.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'The Australian Federal Police is the Commonwealth force; general policing belongs to the states and territories.',
        sources: ['au-afp-act', 'au-victoria-police-about'],
      },
      federalForce: {
        state: 'present',
        note: 'The Australian Federal Police Act 1979 constitutes the AFP as the Commonwealth police.',
        sources: ['au-afp-act'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Victoria and the Northern Territory each run their own force.',
        sources: ['au-victoria-police-about', 'au-nt-police'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Two territories, two different answers. The Northern Territory runs its own force; the Australian Capital Territory does not, and its community policing is delivered by the AFP on the ACT Government’s behalf. Being a territory does not decide it.',
    institutionSlugs: [
      'australian-federal-police',
      'victoria-police',
      'northern-territory-police-force',
      'tasmania-police',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'new-zealand',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    summary:
      'A single national force of twelve districts whose Commissioner must act independently of ministers on investigations and prosecutions.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'New Zealand Police is one national force; s 16 of the Policing Act 2008 makes the Commissioner responsible to the Minister for management while requiring independence on investigation and prosecution.',
        sources: ['nz-policing-act', 'nz-police-structure'],
      },
      federalForce: {
        state: 'absent',
        note: 'New Zealand is a unitary state.',
        sources: ['nz-policing-act'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The twelve districts are units of the national force.',
        sources: ['nz-police-structure'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['new-zealand-police', 'new-zealand-customs-service'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'japan',
    countryCode: 'JP',
    countryName: 'Japan',
    summary:
      'National coordination, standards and supervision — carried out by the prefectures. The central organisation controls and supervises on matters of national concern; it does not police.',
    answers: {
      nationalForce: {
        state: 'different-function',
        note: 'The National Public Safety Commission and the National Police Agency constitute the national police organisation, empowered "to control and supervise prefectural police forces on matters of national concern". Operational policing is carried out by the prefectures.',
        sources: ['jp-npa-police-of-japan-2020'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'present',
        note: 'Each prefecture has the authority to carry out police duties; the Tokyo Metropolitan Police Department is the prefectural police of Tokyo.',
        sources: ['jp-npa-police-of-japan-2020'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: [
      'national-police-agency-japan',
      'national-public-safety-commission-japan',
      'tokyo-metropolitan-police-department',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'singapore',
    countryCode: 'SG',
    countryName: 'Singapore',
    summary: 'One national force under the Ministry of Home Affairs, with no tier beneath it.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Singapore Police Force is "a uniformed organisation under the purview of the Ministry of Home Affairs".',
        sources: ['sg-spf'],
      },
      federalForce: {
        state: 'absent',
        note: 'Singapore is a unitary city-state.',
        sources: ['sg-spf'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'There is no state police.',
        sources: ['sg-spf'],
      },
      municipalForces: {
        state: 'absent',
        note: 'There is no municipal police.',
        sources: ['sg-spf'],
      },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['singapore-police-force'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'indonesia',
    countryCode: 'ID',
    countryName: 'Indonesia',
    summary:
      'A single national force that reports directly to the President rather than to a ministry.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Law No. 2 of 2002 art. 8(1): the Indonesian National Police is under the President, and the Kapolri is responsible to the President.',
        sources: ['id-polri-law'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['polri', 'badan-narkotika-nasional'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'india',
    countryCode: 'IN',
    countryName: 'India',
    summary:
      'Police is an exclusive State subject under the Constitution’s Seventh Schedule. The states police India, not the Union.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'List II (State List) Entry 2 is "Police (including railway and village police)" — an exclusive state subject under Article 246.',
        sources: ['in-constitution'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'present',
        note: 'Police and public order are exclusive State subjects, so each state legislates for and runs its own police.',
        sources: ['in-constitution'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'brazil',
    countryCode: 'BR',
    countryName: 'Brazil',
    summary:
      'A federal tier with the Union’s judicial-police function held exclusively, and a highway force dedicated to the federal roads.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'The Polícia Federal holds the Union’s judicial-police function exclusively; it is not a general national police.',
        sources: ['br-pf-competencias'],
      },
      federalForce: {
        state: 'present',
        note: 'The Polícia Federal and the Polícia Rodoviária Federal are Union bodies under Article 144 of the Constitution.',
        sources: ['br-pf-competencias', 'br-prf-competencias'],
      },
      subNationalForces: {
        state: 'unknown',
        note: 'The federal sources are explicit that they do not cover the state forces, and no state-force source was verified. NOT ESTABLISHED here.',
        sources: [],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['policia-federal-brasil', 'policia-rodoviaria-federal'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'argentina',
    countryCode: 'AR',
    countryName: 'Argentina',
    summary:
      'Four federal security forces under one national ministry, with each province additionally running its own police under the reserved-powers rule.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'The federal tier is four forces rather than one, and the provinces police their own territory.',
        sources: ['ar-forces'],
      },
      federalForce: {
        state: 'present',
        note: 'The Policía Federal Argentina, the Gendarmería Nacional, the Prefectura Naval and the Policía de Seguridad Aeroportuaria all sit under the national Ministry of Security.',
        sources: ['ar-forces'],
      },
      subNationalForces: {
        state: 'present',
        note: 'Each province has its own police force under the reserved-powers rule.',
        sources: ['ar-forces'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: {
        state: 'present',
        note: 'The Gendarmería Nacional is one of the four federal security forces. Its specific competences and its military or civil status were NOT established.',
        sources: ['ar-forces'],
      },
    },
    institutionSlugs: [
      'policia-federal-argentina',
      'gendarmeria-nacional-argentina',
      'prefectura-naval-argentina',
      'policia-de-seguridad-aeroportuaria',
    ],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'south-africa',
    countryCode: 'ZA',
    countryName: 'South Africa',
    summary:
      'A national police service whose Commissioner answers directly to the Minister of Police, with national policing policy set under section 206 of the Constitution.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The National Police Commissioner answers directly to the Minister of Police, who determines national policing policy under section 206.',
        sources: ['za-gov-police-portfolio'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'unknown',
        note: 'The provincial commissioner structure is NOT established by the source read.',
        sources: [],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['south-african-police-service'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'kenya',
    countryCode: 'KE',
    countryName: 'Kenya',
    summary:
      'One National Police Service containing three bodies — the Kenya Police Service, the Administration Police Service and the Directorate of Criminal Investigations.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The National Police Service Act constitutes a single service containing the three named bodies, with an Internal Affairs Unit insulated by statute from their command.',
        sources: ['ke-nps-act-cap84-iau'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'unknown',
        note: 'Whether Kenyan counties may run police forces of their own is NOT ESTABLISHED. The constitutional source in the registry does not cover the allocation of policing.',
        sources: [],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['national-police-service-kenya'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countrySlug: 'nigeria',
    countryCode: 'NG',
    countryName: 'Nigeria',
    summary:
      'A federation of thirty-six states with one police force, because the Constitution forbids any other: "no other police force shall be established for the Federation or any part thereof".',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Section 214(1) of the Constitution: "there shall be a police force for Nigeria".',
        sources: ['ng-constitution'],
      },
      federalForce: {
        state: 'different-function',
        note: 'Nigeria is a federation, but policing is on the Exclusive Legislative List and the single force is the Federation’s — there is no federal force operating alongside state ones.',
        sources: ['ng-constitution'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'The Constitution states it in terms: "no other police force shall be established for the Federation or any part thereof".',
        sources: ['ng-constitution'],
      },
      municipalForces: {
        state: 'absent',
        note: 'The same constitutional provision forecloses any other force for any part of the Federation.',
        sources: ['ng-constitution'],
      },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'The constitutional text verified carries amendments through 2011. Later statutory change to the force’s governing Act is not established here.',
    institutionSlugs: ['nigeria-police-force'],
    factsVerifiedOn: '2026-09-13',
  },
  /* ==================================================================== */
  /* Wave 42 — systems added with their first published institution        */
  /* ==================================================================== */
  /*
   * Three rows added because Wave 42 published a police force in each, and an institution
   * page with no country page to sit beside it is the discovery failure Wave 40 measured.
   *
   * These rows are STRICTER than the Wave 38 rows above. Several of those assert "X is a
   * unitary state" from a national-police source, which is true but is not what the source
   * establishes. These three mark anything the source does not say as `unknown`, which is the
   * standard the rest of the comparison should be brought to rather than relaxed from.
   */
  {
    countryCode: 'HU',
    countryName: 'Hungary',
    summary:
      'One state armed law-enforcement body, organised as a national headquarters with county and capital commands beneath it, and with border control written into its statutory task.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Rendőrség is an "állami, fegyveres rendvédelmi szerv" whose basic task covers crime, public order and the order of the state border.',
        sources: ['hu-rendorseg-feladata'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'absent',
        note: 'The county and capital police headquarters are commands of the one national body, not forces belonging to the counties.',
        sources: ['hu-rendorseg-szervezete'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Separate bodies exist for particular tasks — a Készenléti Rendőrség, an airport police directorate, a training centre and two international centres. The force names them without describing them, so what any of them does is NOT established here.',
    institutionSlugs: ['rendorseg'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countryCode: 'EE',
    countryName: 'Estonia',
    summary:
      'One board that polices, guards the border, runs rescue at sea and issues identity documents — functions that sit in three or four separate institutions everywhere else in this comparison.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Police and Border Guard Board states its own remit as law and order, investigating and preventing crimes and misdemeanours, guarding the border, rescue at sea, residence status and identity documents.',
        sources: ['ee-politsei-piirivalveamet'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'The interesting fact about Estonia does not fit any of the five columns. Border enforcement and maritime rescue are inside the police board rather than in separate bodies, which is a structural choice the questions asked here cannot express — and saying so is better than answering a question that was not asked.',
    institutionSlugs: ['politsei-ja-piirivalveamet'],
    factsVerifiedOn: '2026-09-13',
  },
  {
    countryCode: 'HR',
    countryName: 'Croatia',
    summary:
      'A police directorate inside the interior ministry, operating through regional police administrations that belong to it.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Ravnateljstvo policije sits within the Ministarstvo unutarnjih poslova, is headed by a Director General, and operates through regional police administrations.',
        sources: ['hr-ravnateljstvo-policije'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'absent',
        note: 'The policijske uprave are administrations of the Directorate rather than forces belonging to regions.',
        sources: ['hr-ravnateljstvo-policije'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    institutionSlugs: ['ravnateljstvo-policije'],
    factsVerifiedOn: '2026-09-13',
  },

  /* ==================================================================== */
  /* Wave 57 — systems reached by institution coverage                    */
  /* ==================================================================== */
  /*
   * Eleven rows, added because Wave 57 published an institution in each of these systems and
   * a system with an institution and no comparison row has no cross-family home — the Wave 40
   * discovery failure, which this file exists to prevent recurring.
   *
   * Almost every cell below is `unknown`, and that is the honest state of it. These rows were
   * built from ONE institutional page each, and one force describing itself establishes that
   * the force exists and what it says it does. It does not establish what else exists beside
   * it. Filling `municipalForces` for Luxembourg from general knowledge would make the
   * comparison look complete and make it worthless.
   */
  {
    countryCode: 'LU',
    countryName: 'Luxembourg',
    summary:
      'One national police service presenting itself as responsible for internal security across the Grand Duchy. Nothing else about the structure was established this wave.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The force states that it is a national service charged with ensuring internal security for the country.',
        sources: ['lu-police-about'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Whether any municipal or regional force exists beside the Police Grand-Ducale is NOT established here: the page read describes the national service and does not say what else exists.',
    institutionSlugs: ['police-grand-ducale'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'LV',
    countryName: 'Latvia',
    summary:
      'One national police force stating its own responsibility for public order and for the internal security of the state. The rest of the structure was not researched this wave.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Valsts policija states that it ensures public order and takes responsibility for the internal security of the state.',
        sources: ['lv-valsts-policija-mission'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Latvia also maintains municipal police in some local governments; that arrangement was NOT researched and is not answered above.',
    institutionSlugs: ['valsts-policija'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'LI',
    countryName: 'Liechtenstein',
    summary:
      'A single national force publishing a task list that runs from criminal investigation to disaster assistance. In a state of this size the whole of policing is one body with named internal units.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Landespolizei publishes a task list covering public safety and order, criminal investigation, traffic supervision, prevention, missing persons and disaster assistance.',
        sources: ['li-landespolizei-organisation'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'absent',
        note: 'The units the force names — Polizeikommando, Sicherheits- und Verkehrspolizei and the others — are internal divisions of the one force, not forces belonging to a subdivision.',
        sources: ['li-landespolizei-organisation'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Liechtenstein has no subnational tier of government of the kind that would maintain a separate force, but that was not the question researched: what the source establishes is that the named units are internal to the one body.',
    institutionSlugs: ['landespolizei-liechtenstein'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'GI',
    countryName: 'Gibraltar',
    summary:
      'A single territorial force for Gibraltar, operational since 1830 and granted the Royal prefix in 1992. Gibraltar is a British Overseas Territory with its own force rather than a district of a United Kingdom force.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Royal Gibraltar Police states that it became operational in 1830 and that the Royal prefix was conferred in 1992; it names the Gibraltar Police Authority in its own organisational account.',
        sources: ['gi-royal-gibraltar-police-organisation'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'The relationship between the Royal Gibraltar Police and United Kingdom policing bodies is NOT established here.',
    institutionSlugs: ['royal-gibraltar-police'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'RO',
    countryName: 'Romania',
    summary:
      'A border force constituted as a specialised state institution for the crossing of the state border, listed here because it is the part of the Romanian structure this wave established. The general police force was not researched this wave.',
    answers: {
      nationalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Romania also maintains the Poliția Română as a general police force; it was NOT researched this wave and no claim is made about how the two relate.',
    institutionSlugs: ['politia-de-frontiera-romana'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'PG',
    countryName: 'Papua New Guinea',
    summary:
      'One national constabulary, formed by the 1942 amalgamation of the separate forces of Papua and New Guinea, with its primary functions written into the Constitution.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Royal Papua New Guinea Constabulary describes itself as the national police force, subject under the Constitution to the control of the National Executive Government through a minister.',
        sources: ['pg-rpngc-about'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Provincial arrangements within Papua New Guinea were NOT researched. The constabulary describes itself as national without saying what else exists.',
    institutionSlugs: ['royal-papua-new-guinea-constabulary'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'UG',
    countryName: 'Uganda',
    summary:
      'One national police force describing itself as constitutionally mandated, with an account of its own passage from colonial constabulary to national institution.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Uganda Police Force describes itself as constitutionally mandated under the 1995 Constitution, with the tasks of protecting life and property, preserving law and order, preventing and detecting crime, and maintaining internal security.',
        sources: ['ug-police-history'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Whether any local or specialised force exists beside the Uganda Police Force was NOT researched this wave.',
    institutionSlugs: ['uganda-police-force'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'ZM',
    countryName: 'Zambia',
    summary:
      'One national police service whose establishment, functions and chain of command the service itself sets out from the Constitution and the Zambia Police Act.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Zambia Police Service states that its establishment and functions are governed by the Constitution and the Zambia Police Act, Chapter 107, and that the Inspector-General has overall command subject to the direction of the President.',
        sources: ['zm-police-about'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'The service publishes a divisional structure by province. Those divisions are commands of the one service as the source presents them, but whether any separate local force exists was NOT researched.',
    institutionSlugs: ['zambia-police-service'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'BT',
    countryName: 'Bhutan',
    summary:
      'One national police force publishing a mission of maintaining law and order, preventing crime and protecting life and property. The statutory basis was not established this wave.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Royal Bhutan Police publishes a mission of maintaining law and order, prevention of crime and protection of life and property.',
        sources: ['bt-royal-bhutan-police-home'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'No governing statute is stated on the site read, and no subnational or municipal arrangement was researched.',
    institutionSlugs: ['royal-bhutan-police'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'JM',
    countryName: 'Jamaica',
    summary:
      'One national constabulary stating a commitment to protecting lives and property, preventing crime, and strengthening public confidence.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Jamaica Constabulary Force states a commitment to protecting lives and property, preventing crime and strengthening public confidence through partnership with communities.',
        sources: ['jm-jcf-home'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'No governing statute was read, and no local or parish-level arrangement was researched.',
    institutionSlugs: ['jamaica-constabulary-force'],
    factsVerifiedOn: '2026-09-17',
  },
  {
    countryCode: 'TT',
    countryName: 'Trinidad and Tobago',
    summary:
      'One national police service covering both islands of the state, publishing a vision and mission built around partnership with citizens.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Trinidad and Tobago Police Service publishes a mission of providing, in partnership with citizens, for safe and secure communities through professional policing.',
        sources: ['tt-ttps-about'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'Whether Tobago has any separate policing arrangement within the service was NOT researched this wave.',
    institutionSlugs: ['trinidad-and-tobago-police-service'],
    factsVerifiedOn: '2026-09-17',
  },

  /* ==================================================================== */
  /* Wave 64 — the system reached by candidate recovery                   */
  /* ==================================================================== */
  {
    countryCode: 'BW',
    countryName: 'Botswana',
    summary:
      'One national police service established by Act of Parliament, whose statutory mandate the government quotes rather than summarises. Nothing else about the structure was established.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Botswana Police Service is established under Section 6 of the Police Act, Cap. 21:01 and is, in the words the government quotes from that Act, employed throughout Botswana.',
        sources: ['bw-police-gov'],
      },
      federalForce: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      subNationalForces: {
        state: 'absent',
        note: 'The divisions the government lists — Southern, Northern, North West, South Central and North Central — are commands of the one service, not forces belonging to a subdivision.',
        sources: ['bw-police-gov'],
      },
      municipalForces: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
      gendarmerie: { state: 'unknown', note: 'NOT RESEARCHED this wave.', sources: [] },
    },
    asymmetryNote:
      'The page lists an International Law Enforcement Agency among the service’s own departments. What that department does was NOT established, and it is not described here.',
    institutionSlugs: ['botswana-police-service'],
    factsVerifiedOn: '2026-09-17',
  },
  /* ====================================================================== */
  /* Wave 93 — the jurisdictions that published a police page and no row     */
  /* ====================================================================== */
  /*
   * Seven dossiers published a law-enforcement module and were absent from this comparison, and
   * the same seven were the only ones whose pages did not link forward to it. The gap was
   * self-consistent in both directions, which is why nothing caught it: the comparison did not
   * claim them, and they did not claim the comparison.
   *
   * Four are added here. Every cell restates a claim already published on that jurisdiction's own
   * pages and cites a source those pages already cite; no new research was done and no new source
   * was added. Scotland, which had a row but no slug tying it to its dossier, is connected above.
   *
   * Two are deliberately still absent and the gate now records why: Northern Ireland, whose page
   * establishes a general duty of constables and nothing about force structure, so that all five
   * cells would read "unknown"; and South Korea, whose structural claims were withdrawn in this
   * same wave for resting on a constitution that does not support them.
   */
  {
    countrySlug: 'england-and-wales',
    /*
     * The platform's own identifier, matching the `gb-ew` id this legal system already carries in
     * JURISDICTIONS. England and Wales spans two ISO 3166-2 subdivisions (GB-ENG, GB-WLS) and has
     * no ISO code of its own, because ISO enumerates territories and this is a legal system. There
     * is deliberately no GB-ENG or GB-WLS row: neither England nor Wales is a system on its own.
     */
    countryCode: 'GB-EW',
    countryName: 'England and Wales',
    summary:
      'Policing divided by statute into police areas, each with its own force and — outside London — its own directly elected commissioner. Dozens of separate forces, and no national police service.',
    answers: {
      nationalForce: {
        state: 'absent',
        note: 'Section 1 of the Police Act 1996 provides that "England and Wales shall be divided into police areas". Policing is territorial and plural by statute; no force of general jurisdiction covers the whole legal system.',
        sources: ['ew-police-act-1996-s1'],
      },
      federalForce: {
        state: 'absent',
        note: 'The police areas are constituted directly by Act of Parliament rather than by any intermediate tier of government, and England and Wales is a single legal system rather than a federation.',
        sources: ['ew-police-act-1996-s1'],
      },
      subNationalForces: {
        state: 'present',
        note: 'The areas listed in Schedule 1 to the Police Act 1996, together with the metropolitan police district and the City of London police area, are each policed separately. Section 1 of the Police Reform and Social Responsibility Act 2011 provides that "there is to be a police and crime commissioner for each police area listed in Schedule 1 to the Police Act 1996 (police areas outside London)", each a corporation sole.',
        sources: ['ew-police-act-1996-s1', 'ew-pcc-act-2011-s1'],
      },
      municipalForces: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave. The London arrangements — the metropolitan police district and the City of London police area — were not researched, and the City of London is the one force here whose area corresponds to a municipal authority.',
        sources: [],
      },
      gendarmerie: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave.',
        sources: [],
      },
    },
    asymmetryNote:
      'The number of forces is not stated, here or on the country page: Schedule 1 was never fetched, and a count taken from anywhere else would not be a reading of the statute. Three bodies that also police in England and Wales — British Transport Police, the Civil Nuclear Constabulary and the National Crime Agency — are not territorial forces and are described on their own pages.',
    institutionSlugs: [],
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'greece',
    countryCode: 'GR',
    countryName: 'Greece',
    summary:
      'A single national force under the Ministry of Citizen Protection, with no regional or municipal police of general competence — stated from a foreign-government report, because the Greek official sites refuse automated requests.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Hellenic Police (Ελληνική Αστυνομία) is a single national force, placed under the Ministry of Citizen Protection. The ministerial attribution comes from the U.S. State Department\u2019s 2022 country report, not from a Greek government source: the Hellenic Police and the ministry both returned HTTP 403 to every fetch method tried.',
        sources: ['gr-state-dept-2022'],
      },
      federalForce: {
        state: 'absent',
        note: 'Policing is national. Greece is not a federation and no federal tier exists beside the national force.',
        sources: ['gr-state-dept-2022'],
      },
      subNationalForces: {
        state: 'absent',
        note: 'There are no separate regional police forces of general competence.',
        sources: ['gr-state-dept-2022'],
      },
      municipalForces: {
        state: 'absent',
        note: 'There are no separate municipal police forces of general competence.',
        sources: ['gr-state-dept-2022'],
      },
      gendarmerie: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave. Maritime enforcement is separate — the Coast Guard reports to the Ministry of Shipping — but whether any force here is constituted as a gendarmerie was not established.',
        sources: [],
      },
    },
    asymmetryNote:
      'This is the only row in the comparison whose cells rest on a foreign government\u2019s report about the country rather than on anything the country publishes. It is used because the Greek official sites refused every automated request and no bot protection was bypassed; the publisher is named so a reader can weigh it accordingly.',
    institutionSlugs: [],
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'mexico',
    countryCode: 'MX',
    countryName: 'Mexico',
    summary:
      'Public security as a shared constitutional function of three tiers at once — a federal force, thirty-two state forces and municipal police — with the investigation itself directed by the prosecutor.',
    answers: {
      nationalForce: {
        state: 'different-function',
        note: 'Article 21 makes public security a shared function "of the Federation, the states and the municipalities". There is no single force of general jurisdiction over the whole territory; the federal force is one of three constitutional tiers rather than a national police.',
        sources: ['mx-constitution'],
      },
      federalForce: {
        state: 'present',
        note: 'The Guardia Nacional is the principal federal force, created in 2019 and placed under the Secretariat of National Defence by a constitutional reform published in the official gazette in September 2024.',
        sources: ['mx-constitution'],
      },
      subNationalForces: {
        state: 'present',
        note: 'The thirty-two states each have their own police, holding public security as a constitutional function of their own rather than by delegation from the Federation.',
        sources: ['mx-constitution'],
      },
      municipalForces: {
        state: 'present',
        note: 'The municipalities hold public security as a constitutional function and have their own police. Mexico is one of the few systems in this comparison where the municipal tier is constitutional rather than a local arrangement.',
        sources: ['mx-constitution'],
      },
      gendarmerie: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave. The Guardia Nacional sits under the defence secretariat, which is the placement a gendarmerie usually has, but whether it is constituted as one was not established.',
        sources: [],
      },
    },
    asymmetryNote:
      'The five questions ask who polices, and in Mexico that is not the whole of the arrangement. Article 21 gives the investigation of crimes to the Public Prosecutor (Ministerio Público) with the police acting under its command — so a reader comparing this row with a common-law row is comparing police forces that answer to different masters during an investigation.',
    institutionSlugs: [],
    factsVerifiedOn: '2026-09-18',
  },
  {
    countrySlug: 'ukraine',
    countryCode: 'UA',
    countryName: 'Ukraine',
    summary:
      'A single national police service constituted as a central executive body, with its whole statutory task framed as the provision of policing services.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'The Law on the National Police constitutes the police as «центральний орган виконавчої влади» — a central executive body serving society by securing the protection of human rights and freedoms. Its tasks are framed as «надання поліцейських послуг»: the provision of policing services in named spheres.',
        sources: ['ua-police-act-580'],
      },
      federalForce: {
        state: 'absent',
        note: 'Ukraine is a unitary state and the police are constituted as an organ of central government rather than of any constituent unit.',
        sources: ['ua-police-act-580'],
      },
      subNationalForces: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave. How the force is organised territorially was not established: the National Police site returned 404 to the path tried, and the constituting Act was read for what the body is rather than for how it is arranged.',
        sources: [],
      },
      municipalForces: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave.',
        sources: [],
      },
      gendarmerie: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave.',
        sources: [],
      },
    },
    asymmetryNote:
      'Every cell here comes from the Act that constitutes the force, because the service’s own account of itself could not be obtained. A statute states what a body is for; it cannot describe what the body does, and the operation of Ukrainian policing during the war is not covered anywhere on this platform.',
    institutionSlugs: [],
    factsVerifiedOn: '2026-09-18',
  },
  /*
   * Wave 101. South Korea was a NAMED ABSENTEE from Wave 93, because that wave withdrew the
   * structural claims this row would have restated — they rested on a constitution that does not
   * mention the police agency. The organic law has since been located and read, so the row rests on
   * a source the dossier itself publishes, which is what the comparison gate requires.
   *
   * `subNationalForces` is 'different-function' rather than 'present', and that is the whole
   * carefulness of this row. The Act creates City/Do police AGENCIES "taking partial charge of
   * police duties in regional areas", and separately a COMMITTEE on City/Do autonomous police. A
   * committee that deliberates is not a force that polices, and 'present' would have said it was.
   */
  {
    countrySlug: 'south-korea',
    countryCode: 'KR',
    countryName: 'South Korea',
    summary:
      'One national police agency under a minister, with a commission inside that ministry, regional police agencies for each City and Do, and a committee structure for autonomous policing rather than separate local forces.',
    answers: {
      nationalForce: {
        state: 'present',
        note: 'Article 12 of the Act on the Organization and Operation of National Police and Autonomous Police provides that the "National Police Agency shall be established under the control of the Minister … to administer affairs concerning public security". Article 7 establishes a Korean National Police Commission in the Ministry, of seven members including one chairperson.',
        sources: ['kr-police-organisation-act'],
      },
      federalForce: {
        state: 'absent',
        note: 'South Korea is a unitary state — Article 3 of the Constitution gives the territory as the Korean peninsula and its adjacent islands, with no constituent units holding powers of their own — and the police agency is constituted by national statute under a national minister.',
        sources: ['kr-constitution', 'kr-police-organisation-act'],
      },
      subNationalForces: {
        state: 'different-function',
        note: 'Each Special Metropolitan City, Metropolitan City, Do and Special Self-Governing Province "shall have a City/Do police agency, and police stations shall be established under the authority of the commissioner of the City/Do police agency" (Art. 13, headed "Agencies taking partial charge of police duties in regional areas"). These are regional agencies of the police. Autonomous policing appears in the Act as a COMMITTEE on City/Do Autonomous Police, in its own chapter — not as a separate body of constables. Whether the arrangement amounts to more than administrative decentralisation is not established by the provisions read.',
        sources: ['kr-police-organisation-act'],
      },
      municipalForces: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave.',
        sources: [],
      },
      gendarmerie: {
        state: 'unknown',
        note: 'NOT RESEARCHED this wave.',
        sources: [],
      },
    },
    asymmetryNote:
      'Every cell here rests on an English translation whose publisher states that translations "are for reference only, and are neither official nor legally effective"; the Korean text governs. The cells describe what the Act constitutes, not how any body operates. The commencement date of the wholly amending Act of 22 December 2020 was not established, so nothing in this row dates the arrangement to a particular year.',
    institutionSlugs: [],
    factsVerifiedOn: '2026-09-19',
  },
];

export function getPolicingStructure(countryCode: string): PolicingStructure | undefined {
  return POLICING_STRUCTURES.find((s) => s.countryCode === countryCode);
}

export function policingStructuresByCountry(): PolicingStructure[] {
  return [...POLICING_STRUCTURES].sort((a, b) =>
    a.countryName.localeCompare(b.countryName, 'en'),
  );
}
