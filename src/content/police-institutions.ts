import type { PoliceInstitution } from './types';

/**
 * NAMED police organisations.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A SEPARATE FAMILY FROM /institutions
 * ---------------------------------------------------------------------------
 * `src/content/institutions.ts` is a taxonomy of KINDS of body — "municipal police",
 * "gendarmerie", "constitutional court". Wave 35 investigated whether a named organisation
 * could live in that model and concluded it could not: a type has no website, no operator
 * and no operating status, and a named organisation is meaningless without all three.
 * Adding those fields to `InstitutionType` would have corrupted a clean taxonomy in order
 * to store something it was not built for. The reasoning is recorded in
 * `docs/research/training-institution-architecture.md`; this file is what it specified.
 *
 * Wave 35 also set the threshold for building the family: twelve or more institutions
 * content-confirmed on official sources across six or more systems. Wave 36 cleared it by a
 * wide margin.
 *
 * ---------------------------------------------------------------------------
 * THE RULES THAT ARE NOT NEGOTIABLE
 * ---------------------------------------------------------------------------
 * 1. **A name is not a function.** "Federal Police" in Germany polices borders, railways
 *    and aviation; in Belgium it is one of two levels of a single integrated service; in
 *    Brazil it is the judicial police of the Union. Nothing in this file infers what a body
 *    does from what it is called — `family` and `level` are set from the source, and the
 *    tests assert that identically-named institutions in different countries do not share a
 *    family by default.
 *
 * 2. **A rename is one entity.** Spain's national force was named "Cuerpo Nacional de
 *    Policía" by Ley Orgánica 2/1986 and is now the Policía Nacional. It appears once, with
 *    the former name as an alias. A directory that double-counts is worse than one that is
 *    incomplete.
 *
 * 3. **A parent is never inferred.** `oversightNote` records who a body answers to only
 *    where a source says so. Where the official page did not say — the BKA's did not name
 *    its ministry, the CHP's did not name its department — the field is absent and the
 *    omission is stated in `uncertainty` rather than filled from general knowledge.
 *
 * 4. **Nothing operational.** Broad responsibilities only. No tactics, no deployment, no
 *    method. The assertion-aware safety guard in the test suite enforces it.
 *
 * 5. **`officialUrl` requires `officialUrlSourceId`.** A domain that looks right is not a
 *    verified official presence, and a social profile is never proof of institutional
 *    status.
 */
export const POLICE_INSTITUTIONS: readonly PoliceInstitution[] = [
  /* ==================================================================== */
  /* Europe                                                               */
  /* ==================================================================== */
  {
    slug: 'policie-ceske-republiky',
    officialName: 'Policie České republiky',
    englishName: 'Police of the Czech Republic',
    countryCode: 'CZ',
    countryName: 'Czechia',
    countrySlug: 'czechia',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Czechia’s single national police force, under the Ministry of the Interior, with fourteen regional directorates that are internal units of the one force rather than separately governed police.',
    whatItIs:
      'The Police of the Czech Republic is one force for the whole country. Its own account of its structure is the Police Presidium (Policejní prezidium), nationwide central units (celostátní útvary), and fourteen Regional Police Directorates (Krajská ředitelství policie). The regional tier matters for what it is not: a regional directorate is a territorial subdivision of the national force, not a police service belonging to a region, and a reader who assumes otherwise will read Czech policing as decentralised when it is not.',
    jurisdictionNote:
      'The whole territory of Czechia. There is no state, provincial or regional police force alongside it.',
    responsibilities: [
      'General policing and public order across the country',
      'Criminal investigation, through the central units and the regional directorates',
      'Traffic policing and enforcement',
      'The emergency line 158, and searches for missing persons',
    ],
    oversightNote:
      'The force sits under the Ministry of the Interior (Ministerstvo vnitra ČR). Its governing statute is Act No. 273/2008 Coll. on the Police of the Czech Republic, stated from the force’s own references rather than from the statutory text.',
    officialUrl: 'https://policie.gov.cz/',
    officialUrlSourceId: 'cz-police',
    relatedInstitutionTypes: ['national-police'],
    relatedProfessions: ['patrol-officer'],
    uncertainty: [
      'The primary statutory text of Act No. 273/2008 Coll. was not fetched; the act number rests on the force’s own citation of it.',
    ],
    sources: ['cz-police'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'bundespolizei-deutschland',
    officialName: 'Bundespolizei',
    englishName: 'Federal Police',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    level: 'federal',
    family: 'federal-police',
    status: 'active',
    summary:
      'Germany’s federal police, within the Federal Ministry of the Interior, responsible for borders, railways and civil aviation security — not for general policing, which belongs to the Länder.',
    whatItIs:
      'The Bundespolizei is a federal force with a defined remit rather than a national police service. It states its own tasks as averting danger connected with border crossing, securing trains and railway installations, protecting civil aviation, and pursuing criminal offences and regulatory breaches within those fields. Everyday policing in Germany is carried out by sixteen Land forces that the Bundespolizei does not command and cannot direct — which is why calling it "the German police" misdescribes the system. Austria also has a force named Bundespolizei, and it is a different kind of body: there it is the general national police for the whole country.',
    jurisdictionNote:
      'Federal, and defined by subject matter rather than by territory: borders, the railway estate, and civil aviation security across Germany.',
    responsibilities: [
      'Border policing',
      'Policing of trains and railway installations',
      'Civil aviation security',
      'Investigation of offences and regulatory breaches within those fields',
    ],
    oversightNote:
      'Within the Bundesministerium des Innern (Federal Ministry of the Interior).',
    officialUrl: 'https://www.bundespolizei.de/',
    officialUrlSourceId: 'de-bundespolizei-home',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['bundeskriminalamt', 'polizei-berlin'],
    sources: ['de-bundespolizei-home'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'bundeskriminalamt',
    officialName: 'Bundeskriminalamt',
    englishName: 'Federal Criminal Police Office',
    acronym: 'BKA',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    level: 'federal',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'Germany’s federal criminal police office: a central investigative and coordinating body that takes on investigations at the direction of the Federal Prosecutor General.',
    whatItIs:
      'The Bundeskriminalamt describes itself as acting on a statutory mandate (gesetzlicher Auftrag) and as taking on investigations on behalf of the Generalbundesanwalt. It is a criminal-investigation agency rather than a patrol force: it has no general policing role and does not supervise the Landeskriminalämter, the criminal-investigation offices of the sixteen Länder. Austria has an office of the same name; the two are separate institutions in separate states, and the shared name says nothing about shared powers.',
    jurisdictionNote:
      'Federal. Its investigative work arises from the fields assigned to it and from instruction by the Federal Prosecutor General, not from a territory of its own.',
    responsibilities: [
      'Central criminal investigation in the fields assigned to it',
      'Investigations undertaken at the direction of the Federal Prosecutor General',
      'Forensic and analytical support to other police bodies',
      'International police cooperation',
    ],
    officialUrl: 'https://www.bka.de/',
    officialUrlSourceId: 'de-bka-home',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['bundespolizei-deutschland'],
    uncertainty: [
      'The BKA’s own site did not state which ministry supervises it, so no supervising ministry is asserted here.',
    ],
    sources: ['de-bka-home'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'polizei-berlin',
    officialName: 'Polizei Berlin',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'The police force of the Land of Berlin — one of sixteen Land forces that carry out general policing in Germany, each under its own Land government and police law.',
    whatItIs:
      'Polizei Berlin is the police of a German city-state, which makes it simultaneously a Land force and the police of a single city. Its territorial Direktionen each carry responsibility for between 530,000 and 850,000 people. It is included here as one worked instance of the Land tier: what it does is not evidence of what the other fifteen forces do, because each recruits, trains and organises separately under its own law.',
    jurisdictionNote: 'The Land of Berlin.',
    responsibilities: [
      'General policing across the Land of Berlin, organised through territorial directorates',
    ],
    officialUrl: 'https://www.berlin.de/polizei/',
    officialUrlSourceId: 'de-polizei-berlin-dienststellen',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['bundespolizei-deutschland'],
    uncertainty: [
      'Nothing on this page establishes the arrangements in the other fifteen Länder, each of which runs its own force under its own police law.',
    ],
    sources: ['de-polizei-berlin-dienststellen', 'de-berlin-polizei-ausbildung'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'police-nationale-france',
    officialName: 'Police nationale',
    countryCode: 'FR',
    countryName: 'France',
    countrySlug: 'france',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'One of France’s two national forces. It is a civil force, bound with the Gendarmerie nationale by a single regulatory code of ethics.',
    whatItIs:
      'France runs two national forces rather than one. Article R434-1 of the Code de la sécurité intérieure provides that its chapter "constitue le code de déontologie de la police nationale et de la gendarmerie nationale pour l’exécution de leurs missions de sécurité intérieure", and article R434-2 that the two are subject to common ethical rules and to rules particular to each. The Police nationale is the civil force of that pair; the Gendarmerie is an armed force. Where judicial-police work is concerned, article 12 of the Code de procédure pénale places it under the direction of the procureur de la République, whichever force carries it out.',
    jurisdictionNote:
      'National, in the sense of belonging to the state rather than to a locality. The division of territory between the Police nationale and the Gendarmerie nationale is NOT established here.',
    responsibilities: [
      'Internal-security missions, under the shared code of ethics',
      'Judicial-police work, under the direction of the procureur de la République',
    ],
    relatedInstitutionTypes: ['national-police', 'municipal-police'],
    relatedInstitutions: ['gendarmerie-nationale-france'],
    uncertainty: [
      'No official Police nationale page could be read: interieur.gouv.fr and police-nationale.interieur.gouv.fr both refuse automated requests, as Légifrance does. No official URL is published for that reason.',
      'The territorial allocation of work between the Police nationale and the Gendarmerie nationale is not established by the sources cited, and nothing is claimed about it.',
      'Article 12 of the Code de procédure pénale is current law carrying a scheduled repeal, with effect from 1 January 2029.',
    ],
    sources: ['fr-csi-r434-1', 'fr-cpp-art-12'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'gendarmerie-nationale-france',
    officialName: 'Gendarmerie nationale',
    countryCode: 'FR',
    countryName: 'France',
    countrySlug: 'france',
    level: 'national',
    family: 'gendarmerie',
    status: 'active',
    summary:
      'France’s armed force instituted to see to the execution of the laws — a gendarmerie, and the other half of the pair of national forces bound by one code of ethics.',
    whatItIs:
      'Article L3211-3 of the Code de la défense states that "la gendarmerie nationale est une force armée instituée pour veiller à l’exécution des lois", and that its military missions are executed throughout the national territory. That legal character — an armed force doing police work — is what distinguishes a gendarmerie from a civil police force, and it is the model several other countries follow under different names. The same regulatory code of ethics binds it and the Police nationale, with rules particular to each.',
    jurisdictionNote:
      'National territory. The article establishes the force’s legal character and the reach of its military missions; it does not establish how policing territory is divided with the Police nationale.',
    responsibilities: [
      'Seeing to the execution of the laws, as an armed force',
      'Military missions throughout the national territory',
      'Internal-security missions, under the shared code of ethics',
    ],
    relatedInstitutionTypes: ['gendarmerie'],
    relatedInstitutions: ['police-nationale-france', 'guardia-civil', 'arma-dei-carabinieri'],
    uncertainty: [
      'No official Gendarmerie page could be read: gendarmerie.interieur.gouv.fr refuses automated requests. No official URL is published for that reason.',
      'Nothing is claimed here about equipment, tactics or deployment; the cited article supports none of it.',
    ],
    sources: ['fr-code-defense-l3211-3', 'fr-csi-r434-1'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-nacional-espana',
    officialName: 'Policía Nacional',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Spain’s civil national police force, under the Minister of the Interior — one of two state security forces in a system that also has autonomous-community and local police.',
    whatItIs:
      'Ley Orgánica 2/1986 names it at article 9(a) as "El Cuerpo Nacional de Policía, que es un Instituto Armado de naturaleza civil, dependiente del Ministro del Interior". The force is now styled Policía Nacional; the earlier statutory name is an alias for the same body, not a second organisation. Spain’s three tiers matter for reading anything about Spanish policing: the state security forces, the police of the autonomous communities, and the local police are separately constituted, and a claim true of one tier is not true of the others.',
    jurisdictionNote:
      'A state security force, operating within the framework that also provides for autonomous-community and local police. The internal division of territory with the Guardia Civil is not established here.',
    responsibilities: [
      'Policing as one of the two state security forces',
      'National identity documents and passports',
      'Immigration formalities',
      'Receiving reports of offences from the public',
    ],
    oversightNote:
      'Dependent on the Minister of the Interior, under Ley Orgánica 2/1986 art. 9(a).',
    formerNames: ['Cuerpo Nacional de Policía'],
    officialUrl: 'https://www.policia.es/',
    officialUrlSourceId: 'es-policia-nacional-home',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['guardia-civil', 'ertzaintza'],
    uncertainty: [
      'The date and instrument of the change of style from Cuerpo Nacional de Policía to Policía Nacional were not verified from a primary source and are not asserted.',
      'No acronym is published. The familiar CNP abbreviates the former statutory name, and carrying it as the current acronym would assert something no source supports.',
    ],
    sources: ['es-lofcs', 'es-policia-nacional-home'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'guardia-civil',
    officialName: 'Guardia Civil',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    level: 'national',
    family: 'gendarmerie',
    status: 'active',
    summary:
      'Spain’s armed institute of military nature, with a traditional dual dependence on the Ministries of the Interior and of Defence.',
    whatItIs:
      'Ley Orgánica 2/1986 names the Guardia Civil at article 9(b) as an "Instituto Armado de naturaleza militar", alongside the civil Policía Nacional. The Corps states the consequence itself: "el Instituto responde a su tradicional doble dependencia de los Ministerios de Defensa e Interior". That dual dependence is the defining structural fact about it, and it is what places the Guardia Civil in the gendarmerie family rather than the national-police family, notwithstanding that most of its work is civil police work.',
    jurisdictionNote:
      'A state security force. Its areas of work relative to the Policía Nacional are not established by the sources cited here.',
    responsibilities: [
      'Policing as one of the two state security forces, with a military organisation',
    ],
    oversightNote:
      'Dual dependence on the Ministry of the Interior and the Ministry of Defence, stated by the Corps itself.',
    officialUrl: 'https://www.guardiacivil.es/',
    officialUrlSourceId: 'es-guardia-civil-naturaleza-militar',
    relatedInstitutionTypes: ['gendarmerie'],
    relatedInstitutions: [
      'policia-nacional-espana',
      'gendarmerie-nationale-france',
      'arma-dei-carabinieri',
      'guarda-nacional-republicana',
    ],
    sources: ['es-lofcs', 'es-guardia-civil-naturaleza-militar'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'ertzaintza',
    officialName: 'Ertzaintza',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    level: 'regional',
    family: 'regional-police',
    status: 'active',
    summary:
      'The police of the Basque Autonomous Community, within the Basque Government’s Security Department — an instance of Spain’s second policing tier.',
    whatItIs:
      'The Ertzaintza is not a branch of a Spanish national force. It belongs to the Eusko Jaurlaritza, the Basque Government, and sits within its Segurtasun Saila (Security Department). Ley Orgánica 2/1986 provides the framework within which an autonomous community whose statute so provides creates its own force; the Ertzaintza is one of the communities that did. A reader who treats Spanish policing as two-tier will misread both this force and the system around it.',
    jurisdictionNote: 'The Basque Autonomous Community.',
    responsibilities: [
      'Policing of the Basque Autonomous Community, as the force of that community’s government',
    ],
    oversightNote:
      'Within the Segurtasun Saila (Security Department) of the Eusko Jaurlaritza, the Basque Government.',
    officialUrl: 'https://www.ertzaintza.euskadi.eus/',
    officialUrlSourceId: 'es-ertzaintza-home',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['policia-nacional-espana', 'guardia-civil'],
    uncertainty: [
      'The Ertzaintza’s specific competences relative to the state security forces are not established by the sources cited.',
      'The Mossos d’Esquadra, the equivalent force in Catalonia, could not be sourced and has no page here.',
    ],
    sources: ['es-ertzaintza-home', 'es-lofcs'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'polizia-di-stato',
    officialName: 'Polizia di Stato',
    englishName: 'State Police',
    countryCode: 'IT',
    countryName: 'Italy',
    countrySlug: 'italy',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Italy’s civil national police force, directed by the Department of Public Security within the Ministry of the Interior — one of several national police forces, not the only one.',
    whatItIs:
      'The Polizia di Stato is administered by the Dipartimento della Pubblica Sicurezza, headed by a prefect holding the functions of Capo della Polizia and director-general of public security, and organised into central directorates and offices of equal rank under Law No. 121 of 1981. Article 16 of that law lists the police forces alongside the Polizia di Stato: the Arma dei Carabinieri and the Corpo della guardia di finanza. Italy therefore has several national police forces coordinated from the interior ministry rather than one.',
    jurisdictionNote:
      'National. The Department of Public Security holds the technical-operational coordination of the police forces and the direction and administration of the Polizia di Stato.',
    responsibilities: [
      'General policing as a national civil force',
      'Judicial-police functions, carried out under the direction of the judicial authority',
    ],
    oversightNote:
      'Under the Dipartimento della Pubblica Sicurezza of the Ministry of the Interior, headed by the Capo della Polizia.',
    officialUrl: 'https://www.poliziadistato.it/',
    officialUrlSourceId: 'it-poliziadistato-organizzazione',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['arma-dei-carabinieri', 'guardia-di-finanza'],
    sources: [
      'it-poliziadistato-organizzazione',
      'it-interno-pubblica-sicurezza',
      'it-legge-121-1981',
    ],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'arma-dei-carabinieri',
    officialName: 'Arma dei Carabinieri',
    countryCode: 'IT',
    countryName: 'Italy',
    countrySlug: 'italy',
    level: 'national',
    family: 'gendarmerie',
    status: 'active',
    summary:
      'An armed force of the Italian state in permanent public-security service: a gendarmerie answering to the Minister of Defence as a military service and to the Minister of the Interior as a police force.',
    whatItIs:
      'Legislative Decree 66/2010 gives the Arma a dual status — "Forza armata" and a police force "in servizio permanente di pubblica sicurezza" — and Law 121/1981 lists it among Italy’s police forces in exactly those terms. The dual dependence follows: as an armed force it depends on the Minister of Defence through the Chief of the Defence Staff, and functionally on the Minister of the Interior for public order and security. Several specialised commands additionally depend functionally on other ministers for the protection of particular public interests.',
    jurisdictionNote:
      'National, with a territorial organisation. Its own account names territorial control, public-order services and the protection of collective interests.',
    responsibilities: [
      'Territorial control and public-order services',
      'Judicial-police functions, under the authority of the judiciary',
      'Defence of the state and international peace and security operations',
      'Civil-protection duties during public emergencies',
      'Protection of collective interests through specialised commands',
    ],
    oversightNote:
      'As an armed force, on the Minister of Defence through the Chief of the Defence Staff; functionally, as a police force, on the Minister of the Interior.',
    officialUrl: 'https://www.carabinieri.it/',
    officialUrlSourceId: 'it-carabinieri-compiti-funzioni-dipendenze',
    relatedInstitutionTypes: ['gendarmerie'],
    relatedInstitutions: [
      'polizia-di-stato',
      'guardia-di-finanza',
      'gendarmerie-nationale-france',
      'guardia-civil',
    ],
    sources: ['it-carabinieri-compiti-funzioni-dipendenze', 'it-legge-121-1981'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'guardia-di-finanza',
    officialName: 'Corpo della guardia di finanza',
    countryCode: 'IT',
    countryName: 'Italy',
    countrySlug: 'italy',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'One of the police forces listed by Italy’s Law 121/1981, alongside the Polizia di Stato and the Carabinieri.',
    whatItIs:
      'Article 16 of Law No. 121 of 1 April 1981 lists the Corpo della guardia di finanza among the forces of public security. It is published here on that basis and no further: the Corps’ own site could not be read, so its mandate, its ministry and its powers are not described. The entry exists because omitting a force that Italian law names as one of the police forces would misrepresent the Italian system as having two.',
    jurisdictionNote:
      'National. Its specific remit is not established by the source cited and is not described here.',
    responsibilities: ['Named by Law 121/1981 as one of Italy’s forces of public security'],
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['polizia-di-stato', 'arma-dei-carabinieri'],
    uncertainty: [
      'The Corps’ own official site could not be read. Its mandate, its supervising ministry and its powers are not established here, and no official URL is published.',
    ],
    sources: ['it-legge-121-1981'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'politie-nederland',
    officialName: 'Politie',
    englishName: 'Netherlands Police',
    countryCode: 'NL',
    countryName: 'Netherlands',
    countrySlug: 'netherlands',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'One national police force for the Netherlands, headed by one Commissioner, comprising ten Regional Units, the Central Unit and the Police Services Centre.',
    whatItIs:
      'The Dutch police is a single national force. The regional tier is internal: the ten Regional Units are parts of the one force, not police services belonging to regions. The Minister of Justice and Security carries full ministerial accountability for the proper functioning of the police. The statutory basis is the Politiewet 2012.',
    jurisdictionNote:
      'The whole of the Netherlands, through ten Regional Units and a Central Unit.',
    responsibilities: [
      'General policing across the country through the Regional Units',
      'Nationally organised policing functions through the Central Unit',
    ],
    oversightNote:
      'The Minister of Justice and Security has full ministerial accountability for the proper functioning of the police.',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['koninklijke-marechaussee'],
    uncertainty: [
      'The exact article text of the Politiewet 2012 was not read: the official consolidated-legislation site was unreachable. The statute is named, not quoted.',
      'politie.nl could not be read, so no official URL is published from a verified page.',
    ],
    sources: ['nl-gov-police'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'koninklijke-marechaussee',
    officialName: 'Koninklijke Marechaussee',
    englishName: 'Royal Netherlands Marechaussee',
    countryCode: 'NL',
    countryName: 'Netherlands',
    countrySlug: 'netherlands',
    level: 'national',
    family: 'gendarmerie',
    status: 'active',
    summary:
      'A component of the Dutch armed forces under the Ministry of Defence that also carries police tasks — the gendarmerie-type body alongside the civil national police.',
    whatItIs:
      'The Ministry of Defence describes the Koninklijke Marechaussee as a krijgsmachtdeel van Defensie, a component of the armed forces, and separates its military tasks from its police tasks to the extent of maintaining a distinct site for the latter. That combination — a military service carrying police duties, existing alongside a civil national police force — is the gendarmerie pattern, and it is why the Netherlands cannot be described as having only one police organisation.',
    jurisdictionNote:
      'National, as a component of the armed forces. The specific police tasks are not enumerated by the source cited.',
    responsibilities: [
      'Military tasks as a component of the Netherlands armed forces',
      'Police tasks, which the Ministry of Defence records as existing without enumerating them on the page read',
    ],
    oversightNote: 'Under the Ministry of Defence (Ministerie van Defensie).',
    relatedInstitutionTypes: ['gendarmerie'],
    relatedInstitutions: ['politie-nederland', 'gendarmerie-nationale-france'],
    uncertainty: [
      'The Marechaussee’s police tasks are not enumerated here. The Ministry page read records that they exist and directs readers elsewhere for them; nothing further is asserted.',
    ],
    sources: ['nl-marechaussee-defensie'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'police-federale-belgique',
    officialName: 'Police Fédérale / Federale Politie',
    englishName: 'Belgian Federal Police',
    countryCode: 'BE',
    countryName: 'Belgium',
    countrySlug: 'belgium',
    level: 'federal',
    family: 'federal-police',
    status: 'active',
    summary:
      'The federal level of Belgium’s integrated police service — one of two levels which, in the words of the statute, together provide the integrated police function.',
    whatItIs:
      'The Law of 7 December 1998 organised Belgian policing into a single integrated service "structurés à deux niveaux : le niveau fédéral et le niveau local, lesquels assurent ensemble la fonction de police intégrée". The Federal Police is that first level. The word "federal" here means something different from what it means in Germany or Brazil: the two Belgian levels are components of one integrated service rather than separate forces, and the same law abolished the former gendarmerie by merging it into that service.',
    jurisdictionNote:
      'The federal level of the integrated service, across Belgium. The local level consists of separately constituted police zones and is not a single institution.',
    responsibilities: [
      'The federal level of the integrated police function established by the Law of 7 December 1998',
    ],
    relatedInstitutionTypes: ['national-police', 'municipal-police'],
    uncertainty: [
      'The internal directorates of the Federal Police were not verified: its own website refused automated requests, and no official URL is published for that reason.',
      'Belgium’s local police zones are separately constituted bodies and are not published here as a single institution.',
    ],
    sources: ['be-police-law-1998'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policja',
    officialName: 'Policja',
    englishName: 'Polish Police',
    countryCode: 'PL',
    countryName: 'Poland',
    countrySlug: 'poland',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'A single uniformed, armed national formation established by the Law of 6 April 1990, headed by the Chief Commissioner of Police and subordinate to the Minister of Internal Affairs.',
    whatItIs:
      'Article 1(1) of the Law on the Police establishes the Policja as a uniformed and armed formation serving to protect the safety of people and to maintain public order. Article 5(1) makes the Komendant Główny Policji the central organ of state administration in those matters, subordinate to the Minister of Internal Affairs. The voivodeship and county commands beneath him are internal territorial units of the one national force, not regionally governed police.',
    jurisdictionNote:
      'The whole of Poland, through voivodeship and county commands that are internal units of the national force.',
    responsibilities: [
      'Protecting the safety of people and maintaining public order, as the statute states it',
      'Policing across the country through the territorial commands',
    ],
    oversightNote:
      'The Chief Commissioner of Police (Komendant Główny Policji) is the central organ of state administration in these matters, subordinate to the Minister of Internal Affairs.',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'policja.pl was not read; the entry rests on the consolidated statute, and no official URL is published from a verified page.',
    ],
    sources: ['pl-police'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'bundespolizei-osterreich',
    officialName: 'Bundespolizei',
    englishName: 'Austrian Federal Police',
    countryCode: 'AT',
    countryName: 'Austria',
    countrySlug: 'austria',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Austria’s single national police force within the Federal Ministry of the Interior. Its nine Landespolizeidirektionen are federal authorities, not police forces belonging to the Länder.',
    whatItIs:
      'Austria and Germany share a word and not a system. The Austrian Bundespolizei is the general police force for the whole country; the nine Landespolizeidirektionen through which it operates are federal authorities under the interior ministry, so Austria has no Land police in the German sense. Reading the two federal republics as structurally alike on the strength of the shared name is the single most common error about Austrian policing.',
    jurisdictionNote:
      'The whole of Austria, through nine Landespolizeidirektionen that are federal authorities.',
    responsibilities: [
      'General policing across Austria, through the nine territorial directorates',
    ],
    oversightNote:
      'Within the Bundesministerium für Inneres (Federal Ministry of the Interior).',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['bundeskriminalamt-osterreich', 'bundespolizei-deutschland'],
    uncertainty: [
      'polizei.gv.at was not read; the entry rests on the interior ministry’s portal, and no official URL is published from a verified page.',
    ],
    sources: ['at-bmi-bundespolizei'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'bundeskriminalamt-osterreich',
    officialName: 'Bundeskriminalamt',
    englishName: 'Austrian Federal Criminal Police Office',
    countryCode: 'AT',
    countryName: 'Austria',
    countrySlug: 'austria',
    level: 'national',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'Austria’s federal criminal police office, within the Federal Ministry of the Interior — a different body from the German office of the same name.',
    whatItIs:
      'Austria and Germany each have a Bundeskriminalamt. They are separate institutions in separate states, and the shared name says nothing about shared structure or shared powers. The Austrian office sits within the Federal Ministry of the Interior alongside the Bundespolizei, the state-protection and intelligence directorate, and the special unit Cobra.',
    jurisdictionNote:
      'Federal, within Austria. Its specific competences are not established by the source cited.',
    responsibilities: [
      'Central criminal-police functions within the federal interior ministry',
    ],
    oversightNote: 'Within the Bundesministerium für Inneres.',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['bundespolizei-osterreich', 'bundeskriminalamt'],
    uncertainty: [
      'The office’s specific competences are not established by the interior ministry portal, and none are described here.',
    ],
    sources: ['at-bmi-bundeskriminalamt'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'fedpol',
    officialName: 'fedpol',
    englishName: 'Federal Office of Police',
    countryCode: 'CH',
    countryName: 'Switzerland',
    countrySlug: 'switzerland',
    level: 'federal',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'Switzerland’s federal police office. It is expressly not a national police force, and expressly not superior to the cantonal forces that do the policing.',
    whatItIs:
      'fedpol states the position in its own words: "Switzerland does not have a national police force", each canton is responsible for policing its own territory under its own police law, and fedpol "is not a superordinate authority, but works alongside these police forces". Its functions are limited and federal — investigations in federal jurisdiction, security duties, and national coordination. Switzerland is the clearest case in this registry of a federal body that would be badly misread as a national police service.',
    jurisdictionNote:
      'Federal, and limited. Policing is primarily cantonal; fedpol does not command the cantonal forces.',
    responsibilities: [
      'Investigations within federal jurisdiction',
      'Security duties at federal level',
      'National coordination alongside — not above — the cantonal police forces',
    ],
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'No cantonal police force is published here: no cantonal source was verified, and the cantons are twenty-six separate systems.',
    ],
    sources: ['ch-fedpol'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'an-garda-siochana',
    officialName: 'An Garda Síochána',
    countryCode: 'IE',
    countryName: 'Ireland',
    countrySlug: 'ireland',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Ireland’s national police and security service, governed by the Garda Síochána Act 2005, with the statutory function of providing policing and security services to the State.',
    whatItIs:
      'An Garda Síochána is a single unitary national force, and its Irish-language name is the official designation rather than a translation of an English one. Its statutory function is to provide both policing and security services to the State — the two matter, because policing and state security sit in one organisation here where several other countries separate them. The Civic Guard was formed in 1922 and renamed An Garda Síochána in 1923.',
    jurisdictionNote: 'The State. There is no regional or municipal police force alongside it.',
    responsibilities: [
      'Providing policing services to the State, as the 2005 Act states the function',
      'Providing security services to the State',
    ],
    officialUrl: 'https://www.garda.ie/',
    officialUrlSourceId: 'ie-garda-about-us',
    relatedInstitutionTypes: ['national-police'],
    relatedProfessions: ['patrol-officer'],
    sources: ['ie-garda-act-2005', 'ie-garda-about-us'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'politiet-norge',
    officialName: 'Politiet',
    englishName: 'Norwegian Police Service',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Norway’s national police service: the Police Directorate, twelve police districts, and a set of national special agencies (særorganer).',
    whatItIs:
      'The service’s own organisation page names Politidirektoratet, twelve police districts — Agder, Finnmark, Innlandet, Møre og Romsdal, Nordland, Oslo, Sør-Vest, Sør-Øst, Troms, Trøndelag, Vest and Øst — and særorganer including Kripos, Nasjonalt ID-senter, Politiets fellestjenester, Politiets IT-enhet, Politihøgskolen, Utrykningspolitiet and Økokrim. The page lists those units without describing what each does, so this entry names them and stops there.',
    jurisdictionNote: 'The whole of Norway, through twelve police districts.',
    responsibilities: [
      'Policing across Norway through twelve police districts',
      'National functions carried out through the særorganer named on the service’s own organisation page',
    ],
    officialUrl: 'https://www.politiet.no/',
    officialUrlSourceId: 'no-politiet-organisasjonen',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'What each særorgan does is not established by the page read, and no function is asserted for Kripos, Økokrim, Utrykningspolitiet or any other unit.',
      'The position of the Police Security Service (PST) is not established by that page and is not described here.',
    ],
    sources: ['no-politiet-organisasjonen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'polismyndigheten',
    officialName: 'Polismyndigheten',
    englishName: 'Swedish Police Authority',
    countryCode: 'SE',
    countryName: 'Sweden',
    countrySlug: 'sweden',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'A single national police authority for Sweden, organised into seven police regions, twenty-five police districts and ninety-five local police districts.',
    whatItIs:
      'The Swedish police are one authority, not a federation of regional ones: the regions and districts are internal subdivisions. Alongside the Office of the National Police Commissioner sits a Department of Special Investigations, which investigates complaints against police officials, prosecutors, judges and members of Parliament on the direction of the Special Prosecution Office — a body inside the authority whose independence comes from who directs it rather than from where it sits.',
    jurisdictionNote:
      'The whole of Sweden, through seven police regions and the districts beneath them.',
    responsibilities: [
      'Policing across Sweden through the regions and districts',
      'Investigation of complaints against police officials and certain other officers, through the Department of Special Investigations, on the direction of the Special Prosecution Office',
    ],
    officialUrl: 'https://polisen.se/',
    officialUrlSourceId: 'se-polisen',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The 2015 merger of twenty-one regional authorities into one is well attested but was not primary-sourced, so the date is not asserted here.',
    ],
    sources: ['se-polisen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'dansk-politi',
    officialName: 'Rigspolitiet',
    englishName: 'Danish National Police',
    countryCode: 'DK',
    countryName: 'Denmark',
    countrySlug: 'denmark',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Denmark’s police, organised into twelve geographical districts, with the Faroe Islands and Greenland each forming a district of their own.',
    whatItIs:
      'The Danish police are organised territorially into twelve geographical police districts. The Faroe Islands Police and the Greenland Police each constitute a police district, which is a structural fact about the Danish realm rather than a detail: two self-governing territories are policed within the Danish district system rather than by forces of their own.',
    jurisdictionNote:
      'Denmark, plus the Faroe Islands and Greenland, each of which forms a police district.',
    responsibilities: ['Policing through twelve geographical police districts'],
    officialUrl: 'https://politi.dk/',
    officialUrlSourceId: 'dk-politi',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['national-enhed-for-saerlig-kriminalitet'],
    uncertainty: [
      'The sentence naming the National Commissioner as head of Rigspolitiet under the Ministry of Justice was not on the page read, so no leadership or ministry is asserted here.',
    ],
    sources: ['dk-politi'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'national-enhed-for-saerlig-kriminalitet',
    officialName: 'National enhed for Særlig Kriminalitet',
    englishName: 'Special Crime Unit',
    countryCode: 'DK',
    countryName: 'Denmark',
    countrySlug: 'denmark',
    level: 'national',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'A nationwide investigative unit established in 2022 which, in the Danish police’s own description, forms the fifteenth police district.',
    whatItIs:
      'The Danish police describe the Special Crime Unit as "the 15th police district" — a unit that occupies a place in the district structure without having a territory. It is a useful corrective to the assumption that a police district must be a place: Denmark chose to give a national investigative body the same constitutional position in the organisation as a geographical district.',
    jurisdictionNote: 'Nationwide, by subject matter rather than by territory.',
    responsibilities: ['Nationwide investigation, as the unit within the district structure'],
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['dansk-politi'],
    uncertainty: [
      'The unit’s specific subject-matter remit is not established by the source cited and is not described here.',
    ],
    sources: ['dk-politi'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'poliisihallitus',
    officialName: 'Poliisihallitus',
    englishName: 'National Police Board',
    countryCode: 'FI',
    countryName: 'Finland',
    countrySlug: 'finland',
    level: 'national',
    family: 'police-governance-body',
    status: 'active',
    summary:
      'The body that guides and directs operational police activity in Finland — a governance and command body rather than a police force in its own right.',
    whatItIs:
      'Finnish policing is directed on two levels that a reader should not collapse. The Ministry of the Interior guides and directs the police service and prepares the legislation; the National Police Board guides and directs operational police activity. Beneath the Board sit the local police departments, the National Bureau of Investigation, the Police University College and the Finnish Security Intelligence Service. The Board is a governance body: treating it as "the Finnish police" would misdescribe both it and the departments that do the policing.',
    jurisdictionNote: 'Finland. The Board directs; it does not itself patrol a territory.',
    responsibilities: ['Guiding and directing operational police activity in Finland'],
    oversightNote:
      'The Ministry of the Interior guides and directs the police service and prepares the related legislation — a different ministry from the one responsible for the courts, prosecution and prisons.',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['keskusrikospoliisi', 'suojelupoliisi'],
    uncertainty: [
      'The number of local police departments is stated by the ministry as eleven on the mainland; nothing further about their internal arrangements is established here.',
    ],
    sources: ['fi-intermin-police'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'keskusrikospoliisi',
    officialName: 'Keskusrikospoliisi',
    englishName: 'National Bureau of Investigation',
    countryCode: 'FI',
    countryName: 'Finland',
    countrySlug: 'finland',
    level: 'national',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'Finland’s national criminal-investigation police unit, one of the police agencies the interior ministry lists beneath the National Police Board.',
    whatItIs:
      'The Ministry of the Interior names the Keskusrikospoliisi among the Finnish police agencies, alongside the local police departments, the Police University College and the Security Intelligence Service. It is published here on that basis: a national unit distinct from the local departments, within the same police service.',
    jurisdictionNote: 'National, within the Finnish police service.',
    responsibilities: ['A national police agency within the Finnish police service'],
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['poliisihallitus'],
    uncertainty: [
      'The Bureau’s specific remit is not established by the ministry page cited, and no investigative competence is described here.',
    ],
    sources: ['fi-intermin-police'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'suojelupoliisi',
    officialName: 'Suojelupoliisi',
    englishName: 'Finnish Security Intelligence Service',
    countryCode: 'FI',
    countryName: 'Finland',
    countrySlug: 'finland',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'One of the police agencies the Finnish interior ministry lists — a security-intelligence service inside the police structure rather than outside it.',
    whatItIs:
      'Finland places its security intelligence service among the police agencies rather than in a separate civilian intelligence apparatus. That placement is the fact worth knowing: countries differ sharply on whether security intelligence is a police function, and Finland’s answer is legible from the ministry’s own list.',
    jurisdictionNote: 'National, within the Finnish police service.',
    responsibilities: ['A national police agency within the Finnish police service'],
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['poliisihallitus'],
    uncertainty: [
      'The service’s powers, remit and oversight are not established by the ministry page cited, and none are described here.',
    ],
    sources: ['fi-intermin-police'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'guarda-nacional-republicana',
    officialName: 'Guarda Nacional Republicana',
    acronym: 'GNR',
    countryCode: 'PT',
    countryName: 'Portugal',
    countrySlug: 'portugal',
    level: 'national',
    family: 'gendarmerie',
    status: 'active',
    summary:
      'A Portuguese security force of military nature, made up of military personnel organised in a special corps of troops, and one of the three general-competence criminal-police bodies.',
    whatItIs:
      'The Guard describes itself as "uma força de segurança de natureza militar, constituída por militares organizados num corpo especial de tropas", with the mission to "assegurar a legalidade democrática, garantir a segurança interna e os direitos dos cidadãos, bem como colaborar na execução da política de defesa nacional". Law 49/2008 names it, with the Polícia Judiciária and the Polícia de Segurança Pública, as one of Portugal’s three general-competence criminal-police bodies.',
    jurisdictionNote:
      'The whole national territory and at sea, with areas of responsibility relative to the other security forces fixed by ministerial instrument.',
    responsibilities: [
      'Securing democratic legality, internal security and the rights of citizens',
      'Collaborating in the execution of national defence policy',
      'Criminal investigation as a general-competence criminal-police body, under the direction of the competent judicial authority',
    ],
    oversightNote:
      'On the government member responsible for internal administration; operationally, in defence and emergency situations, on the Chief of the General Staff of the Armed Forces.',
    officialUrl: 'https://www.gnr.pt/',
    officialUrlSourceId: 'pt-gnr-missao',
    relatedInstitutionTypes: ['gendarmerie'],
    relatedInstitutions: [
      'policia-de-seguranca-publica',
      'policia-judiciaria',
      'guardia-civil',
      'gendarmerie-nationale-france',
    ],
    sources: ['pt-gnr-missao', 'pt-loic'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-de-seguranca-publica',
    officialName: 'Polícia de Segurança Pública',
    acronym: 'PSP',
    countryCode: 'PT',
    countryName: 'Portugal',
    countrySlug: 'portugal',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'One of the three general-competence criminal-police bodies named by Portugal’s Law on the Organisation of Criminal Investigation.',
    whatItIs:
      'Article 3(1) of Law 49/2008 names the Polícia de Segurança Pública alongside the Polícia Judiciária and the Guarda Nacional Republicana as the bodies of general competence in criminal investigation. Article 2 places all of them under the direction and functional dependence of the competent judicial authority at each stage of the process. The force’s own site could not be read, so this entry goes no further than the statute does.',
    jurisdictionNote:
      'National, as a general-competence criminal-police body. Its territorial relationship to the GNR is not established here.',
    responsibilities: [
      'Criminal investigation as a body of general competence, under the direction and functional dependence of the competent judicial authority',
    ],
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['guarda-nacional-republicana', 'policia-judiciaria'],
    uncertainty: [
      'psp.pt was unreachable from this network. The force’s structure, its supervising ministry and its non-investigative functions are not established here, and no official URL is published.',
    ],
    sources: ['pt-loic'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-judiciaria',
    officialName: 'Polícia Judiciária',
    acronym: 'PJ',
    countryCode: 'PT',
    countryName: 'Portugal',
    countrySlug: 'portugal',
    level: 'national',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'Portugal’s criminal-investigation police, to which Law 49/2008 reserves the most serious offences.',
    whatItIs:
      'The Polícia Judiciária is one of the three general-competence criminal-police bodies, and article 7(2) of Law 49/2008 reserves the most serious crimes to it. Reservation is the structural point: Portugal does not leave the allocation of grave cases among its police bodies to practice or negotiation but fixes it in the statute that organises criminal investigation.',
    jurisdictionNote:
      'National, with the offences reserved to it by article 7(2) of Law 49/2008.',
    responsibilities: [
      'Criminal investigation as a body of general competence',
      'Investigation of the offences the statute reserves to it',
    ],
    relatedInstitutionTypes: ['national-police'],
    officialUrl: 'https://www.policiajudiciaria.pt/',
    officialUrlSourceId: 'pt-policia-judiciaria-missao',
    relatedInstitutions: ['policia-de-seguranca-publica', 'guarda-nacional-republicana'],
    uncertainty: [
      'The list of reserved offences is not reproduced here, and the body’s supervising ministry is not established by the sources cited — the force’s own mission page does not name it either.',
    ],
    sources: ['pt-loic', 'pt-policia-judiciaria-missao'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'police-scotland',
    officialName: 'Police Scotland',
    countryCode: 'GB-SCT',
    countryName: 'Scotland',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'The police service of Scotland, established on 1 April 2013, covering some 28,168 square miles — about a third of the United Kingdom’s landmass.',
    whatItIs:
      'Police Scotland polices the whole of Scotland as a single service, in a United Kingdom where England and Wales are policed by dozens of separate territorial forces. The Scottish Police Authority was established at the same time. The service’s own about page does not name the enabling statute, and none is asserted here.',
    jurisdictionNote:
      'The whole of Scotland — "some 28,168 square miles, covering a third of the United Kingdom’s landmass", in the service’s own words.',
    responsibilities: ['Policing the whole of Scotland as a single service'],
    officialUrl: 'https://www.scotland.police.uk/',
    officialUrlSourceId: 'uk-police-scotland-about',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['british-transport-police', 'national-crime-agency'],
    uncertainty: [
      'The statute establishing Police Scotland is not named on the page read and is not asserted here.',
      'The Police Service of Northern Ireland could not be sourced: psni.police.uk refuses automated requests.',
    ],
    sources: ['uk-police-scotland-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'british-transport-police',
    officialName: 'British Transport Police',
    acronym: 'BTP',
    countryCode: 'GB',
    countryName: 'United Kingdom',
    level: 'special-jurisdiction',
    family: 'transport-police',
    status: 'active',
    systemScope: {
      kind: 'estate',
      bodyType: 'police-force',
      systems: ['england-and-wales', 'scotland'],
      definedBy:
        'The railway: track, network, stations, light maintenance depots, other land used for railway purposes, and other land in which a person providing railway services holds a freehold or leasehold interest.',
      statutoryBasis: 'Railways and Transport Safety Act 2003, section 31 (Jurisdiction)',
      statutoryExtent: 'England, Wales and Scotland (E+W+S)',
      systemNotes: [
        {
          system: 'all',
          note: 'Section 31(1)(g) gives a constable of the force the powers and privileges of a constable “throughout Great Britain for a purpose connected to a railway or to anything occurring on or in relation to a railway”. The Great Britain reach is FOR RAILWAY PURPOSES; it does not make the force territorial anywhere.',
          sources: ['uk-rtsa-2003-s31'],
        },
        {
          system: 'scotland',
          note: 'Scotland is one of the three jurisdictions the section extends to, alongside England and Wales. The force is not a Scottish body, and it is not confined to Scotland.',
          sources: ['uk-rtsa-2003-s31'],
        },
        {
          system: 'northern-ireland',
          note: 'NOT ESTABLISHED, and deliberately not claimed: section 31 is shown as extending to England, Wales and Scotland only. Nothing read here establishes any Northern Ireland jurisdiction, and the railway there is policed under arrangements this platform has not researched.',
          sources: ['uk-rtsa-2003-s31'],
        },
      ],
      sources: ['uk-rtsa-2003-s31', 'uk-btp-what-makes-us-different'],
    },
    summary:
      'A police force defined by an estate rather than a territory: the railway across England, Wales and Scotland, under the Department for Transport rather than the Home Office.',
    whatItIs:
      'BTP describes itself as "the only police force in the country with a national footprint, operating across England, Wales and Scotland", policing "over 10,000 miles of railway track and more than 3,000 stations, platforms and transport hubs" together with light rail and tram networks. It is "uniquely positioned under the Department for Transport rather than the Home Office", and funded primarily by the rail industry rather than from the public purse. It is the clearest illustration in this registry that a police force need not be defined by a place.',
    jurisdictionNote:
      'The railway estate across England, Wales and Scotland, together with light rail and tram networks — an estate, not a territory.',
    responsibilities: ['Policing the railway estate across England, Wales and Scotland'],
    oversightNote: 'Under the Department for Transport rather than the Home Office.',
    officialUrl: 'https://www.btp.police.uk/',
    officialUrlSourceId: 'uk-btp-what-makes-us-different',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['police-scotland', 'national-crime-agency'],
    uncertainty: [
      'Nothing is established here about BTP’s powers, its relationship to territorial forces in any particular incident, or its staffing.',
    ],
    sources: ['uk-btp-what-makes-us-different', 'uk-rtsa-2003-s31'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'national-crime-agency',
    officialName: 'National Crime Agency',
    acronym: 'NCA',
    countryCode: 'GB',
    countryName: 'United Kingdom',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    systemScope: {
      kind: 'subject-matter',
      bodyType: 'crime-agency',
      systems: ['england-and-wales', 'scotland', 'northern-ireland'],
      definedBy:
        'Organised crime and serious crime, as a subject matter. The Agency has a crime-reduction function and a criminal intelligence function; it has no territorial policing role and is not a police force.',
      statutoryBasis: 'Crime and Courts Act 2013, sections 1, 5 and 10',
      statutoryExtent: 'The United Kingdom (U.K.)',
      systemNotes: [
        {
          system: 'all',
          note: 'Police powers are not held by the Agency as a force. Section 10 lets the Director General DESIGNATE an individual NCA officer as having the powers and privileges of a constable, or those of a Revenue and Customs officer, general customs official or immigration officer, and only where satisfied the officer is capable, adequately trained and otherwise suitable.',
          sources: ['uk-cca-2013-s10'],
        },
        {
          system: 'england-and-wales',
          note: 'The one system in which the Director General may DIRECT rather than request: section 5 allows a direction to the chief officer of an England and Wales police force, to the Chief Constable of the British Transport Police, and to the Director of the Serious Fraud Office.',
          sources: ['uk-cca-2013-s5'],
        },
        {
          system: 'scotland',
          note: 'A United Kingdom remit is not a uniform set of powers. Section 1 expressly excludes from the crime-reduction function “the function of the NCA itself instituting criminal proceedings in Scotland”, and the direction power in section 5 does not reach Police Scotland — only a request may be made.',
          sources: ['uk-cca-2013-s1', 'uk-cca-2013-s5'],
        },
        {
          system: 'northern-ireland',
          note: 'The Agency operates here, and not on the same terms: the direction power in section 5 does not reach the Police Service of Northern Ireland, and the annual plan requires the consent of the Department of Justice in Northern Ireland as it relates to activities there. The detail of those arrangements was NOT researched beyond the sections read.',
          sources: ['uk-cca-2013-s5'],
        },
      ],
      sources: ['uk-cca-2013-s1', 'uk-cca-2013-s5', 'uk-cca-2013-s10', 'uk-nca-who-we-are'],
    },
    summary:
      'A United Kingdom law-enforcement agency against serious and organised crime. It is not a territorial police force, and does not present itself as one.',
    whatItIs:
      'The NCA states that it leads "the UK’s fight to cut serious and organised crime", and that its purpose is "Protecting the public from serious and organised crime" by "targeting and pursuing those criminals who pose the greatest risk to the UK". The threat areas it names include drug trafficking, cybercrime, child sexual abuse and exploitation, modern slavery and human trafficking, money laundering and illicit finance, fraud, illegal firearms, border vulnerabilities and organised immigration crime. It is a national agency alongside territorial police forces, not above them.',
    jurisdictionNote:
      'The United Kingdom, by subject matter. It has no territorial policing role.',
    responsibilities: [
      'Leading the response to serious and organised crime across the threat areas it names',
    ],
    officialUrl: 'https://www.nationalcrimeagency.gov.uk/',
    officialUrlSourceId: 'uk-nca-who-we-are',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['police-scotland', 'british-transport-police'],
    uncertainty: [
      'The Agency’s statutory basis is not stated on the page read and is not asserted here.',
    ],
    sources: ['uk-nca-who-we-are', 'uk-cca-2013-s1', 'uk-cca-2013-s5', 'uk-cca-2013-s10'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  /* ==================================================================== */
  /* The Americas                                                         */
  /* ==================================================================== */
  {
    slug: 'united-states-marshals-service',
    officialName: 'United States Marshals Service',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'federal',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'The enforcement arm of the United States federal courts — a federal agency defined by its relationship to the judiciary rather than by a territory.',
    whatItIs:
      'The Marshals Service protects the federal judiciary, apprehends federal fugitives with the broadest arrest authority among federal law-enforcement agencies, houses and transports federal prisoners, manages seized assets, and operates the Witness Security Program. Where fugitives are concerned it ASSISTS state and local agencies rather than commanding them — which is the general shape of United States federal law enforcement, and the reason no federal agency can be described as being in charge of American policing.',
    jurisdictionNote:
      'Federal. Its work follows the federal courts and federal offences, not a territory of its own.',
    responsibilities: [
      'Protecting the federal judiciary',
      'Apprehending federal fugitives',
      'Housing and transporting federal prisoners',
      'Managing seized assets',
      'Operating the Witness Security Program',
    ],
    officialUrl: 'https://www.usmarshals.gov/',
    officialUrlSourceId: 'us-usmarshals-duties',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['new-york-city-police-department', 'california-highway-patrol'],
    uncertainty: [
      'The Federal Bureau of Investigation has no page in this registry: fbi.gov refused automated requests, and 28 U.S.C. section 533 does not itself name the Bureau.',
    ],
    sources: ['us-usmarshals-duties'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'new-york-city-police-department',
    officialName: 'New York City Police Department',
    acronym: 'NYPD',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'municipal',
    family: 'municipal-police',
    status: 'active',
    summary:
      'A municipal police department — by its own account the largest and one of the oldest in the United States — policing a city of 8.5 million people.',
    whatItIs:
      'The NYPD is one of roughly 17,500 general-purpose state and local law-enforcement agencies in the United States, about two-thirds of which are municipal police departments. Its scale makes it unrepresentative rather than typical: it is published here as a worked instance of the municipal tier, and nothing about it establishes anything about the thousands of separately governed American agencies. It is organised into 78 patrol precincts, 12 transit districts and nine police service areas.',
    jurisdictionNote: 'The City of New York.',
    responsibilities: [
      'Public safety and law enforcement across the City of New York',
      'Traffic management',
      'Counterterrorism',
      'Emergency response',
    ],
    officialUrl: 'https://www.nyc.gov/site/nypd/index.page',
    officialUrlSourceId: 'us-nypd-about',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['california-highway-patrol', 'united-states-marshals-service'],
    uncertainty: [
      'The Department’s staffing figures are its own approximations and are not republished here as current.',
    ],
    sources: ['us-nypd-about', 'us-bjs-csllea-2018'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'california-highway-patrol',
    officialName: 'California Highway Patrol',
    acronym: 'CHP',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'A state agency established in 1929 to provide uniform traffic law enforcement throughout California — a state force with a defined remit, not a state-wide general police.',
    whatItIs:
      'The CHP was established "to provide uniform traffic law enforcement throughout the state", and its remit runs statewide. That combination — state level, narrow subject matter — is common in the United States and is routinely misread: a primary state agency is not a state equivalent of a national police force, and does not supersede the municipal and county agencies operating in the same places.',
    jurisdictionNote: 'The State of California, for the purposes of its remit.',
    responsibilities: [
      'Uniform traffic law enforcement throughout California',
      'Assistance to allied agencies',
    ],
    officialUrl: 'https://www.chp.ca.gov/',
    officialUrlSourceId: 'us-chp-about',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['new-york-city-police-department', 'united-states-marshals-service'],
    uncertainty: [
      'The state department the CHP sits within is not named on the page read and is not asserted here.',
    ],
    sources: ['us-chp-about', 'us-bjs-csllea-2018'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'royal-canadian-mounted-police',
    officialName: 'Royal Canadian Mounted Police',
    acronym: 'RCMP',
    countryCode: 'CA',
    countryName: 'Canada',
    countrySlug: 'canada',
    level: 'federal',
    family: 'federal-police',
    status: 'active',
    summary:
      'Canada’s federal police force, which also delivers provincial and municipal policing under contract to eight provinces, three territories and some 150 municipalities.',
    whatItIs:
      'Section 3 of the Royal Canadian Mounted Police Act provides that "there shall continue to be a police force for Canada", and section 5 that the Commissioner, under the direction of the Minister, has the control and management of the Force. Section 20(1) is what makes the RCMP unusual: the Minister may arrange with a province for the use of the Force in that province. Contract policing is a SERVICE arrangement, not a transfer of ownership — the Force stays federal and maintains national standards while delivering provincial and municipal policing.',
    jurisdictionNote:
      'Federal, plus contract policing in eight provinces (Ontario and Quebec run their own provincial services), three territories and some 150 municipalities. Current agreements expire on 31 March 2032.',
    responsibilities: [
      'Federal policing across Canada',
      'Provincial and territorial policing under contract',
      'Municipal policing under direct contract with some 150 municipalities',
      'Maintaining national standards and policies across contract policing jurisdictions',
    ],
    oversightNote:
      'The Commissioner has the control and management of the Force under the direction of the Minister.',
    officialUrl: 'https://rcmp.ca/',
    officialUrlSourceId: 'ca-rcmp-contract',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['surete-du-quebec'],
    sources: ['ca-rcmp-act', 'ca-rcmp-contract'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'surete-du-quebec',
    officialName: 'Sûreté du Québec',
    countryCode: 'CA',
    countryName: 'Canada',
    countrySlug: 'canada',
    level: 'provincial',
    family: 'provincial-police',
    status: 'active',
    summary:
      'Quebec’s own provincial police service — one of the two provinces that do not contract policing from the RCMP.',
    whatItIs:
      'The Sûreté du Québec is the reason the RCMP cannot be described as policing Canada: Quebec and Ontario run provincial services of their own, and the contract arrangement covers the other eight provinces. The force has no official English name, and none is given here.',
    jurisdictionNote: 'The province of Quebec.',
    responsibilities: ['Provincial policing in Quebec'],
    officialUrl: 'https://www.sq.gouv.qc.ca/',
    officialUrlSourceId: 'ca-sq',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['royal-canadian-mounted-police'],
    uncertainty: [
      'This entry establishes the force’s name and its existence as Quebec’s provincial service. Its structure, its ministry and its competences are not established by the source cited.',
      'The Ontario Provincial Police could not be sourced: the pages read carried navigation only.',
    ],
    sources: ['ca-sq', 'ca-rcmp-contract'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-federal-brasil',
    officialName: 'Polícia Federal',
    acronym: 'PF',
    countryCode: 'BR',
    countryName: 'Brazil',
    countrySlug: 'brazil',
    level: 'federal',
    family: 'federal-police',
    status: 'active',
    summary:
      'The judicial police of the Union in Brazil, exercising that function exclusively, together with maritime, airport and border policing.',
    whatItIs:
      'The Polícia Federal exercises "com exclusividade, as funções de polícia judiciária da União", carries out "polícia marítima, aeroportuária e de fronteiras", and works to suppress illicit drug trafficking, contraband and customs evasion — reproducing Article 144 paragraph 1 of the Constitution. Brazil’s state forces are separately constituted under the same article, and nothing about the PF establishes anything about them.',
    jurisdictionNote:
      'Federal: the Union’s judicial-police function, borders, ports and airports. Not the state forces.',
    responsibilities: [
      'The judicial-police function of the Union, exercised exclusively',
      'Maritime, airport and border policing',
      'Suppression of illicit drug trafficking, contraband and customs evasion',
    ],
    officialUrl: 'https://www.gov.br/pf/pt-br',
    officialUrlSourceId: 'br-pf-competencias',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['policia-rodoviaria-federal'],
    sources: ['br-pf-competencias'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-rodoviaria-federal',
    officialName: 'Polícia Rodoviária Federal',
    acronym: 'PRF',
    countryCode: 'BR',
    countryName: 'Brazil',
    countrySlug: 'brazil',
    level: 'federal',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'A Union body dedicated to ostensive patrol of the federal highways, under Article 144 paragraph 2 of the Brazilian Constitution.',
    whatItIs:
      'The PRF is constitutionally dedicated to "o patrulhamento ostensivo das rodovias federais" and also enforces the Brazilian traffic code. It illustrates a pattern this registry records in several countries: a national force whose jurisdiction is an estate — here a road network — rather than a territory.',
    jurisdictionNote: 'The federal highways of Brazil.',
    responsibilities: [
      'Ostensive patrol of the federal highways',
      'Enforcement of the Código de Trânsito Brasileiro',
    ],
    officialUrl: 'https://www.gov.br/prf/pt-br',
    officialUrlSourceId: 'br-prf-competencias',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['policia-federal-brasil', 'british-transport-police'],
    sources: ['br-prf-competencias'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-federal-argentina',
    officialName: 'Policía Federal Argentina',
    acronym: 'PFA',
    countryCode: 'AR',
    countryName: 'Argentina',
    countrySlug: 'argentina',
    level: 'federal',
    family: 'federal-police',
    status: 'active',
    summary:
      'One of Argentina’s four national security forces under the Ministry of National Security, alongside provincial police forces it does not command.',
    whatItIs:
      'Argentina runs four federal security forces — the PFA, the Gendarmería Nacional, the Prefectura Naval and the Policía de Seguridad Aeroportuaria — all under the national Ministry of National Security. Each province additionally has its own police force under the reserved-powers rule, so the federal tier is one layer of a larger system rather than the whole of it.',
    jurisdictionNote:
      'Federal, under the national Ministry of National Security. The provincial forces are separate.',
    responsibilities: ['Federal policing as one of the four national security forces'],
    oversightNote:
      'Under the national Ministry of National Security (Ministerio de Seguridad Nacional).',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: [
      'gendarmeria-nacional-argentina',
      'prefectura-naval-argentina',
      'policia-de-seguridad-aeroportuaria',
    ],
    uncertainty: [
      'The specific competences of each Argentine federal force are not established by the source cited, and none are described here.',
    ],
    sources: ['ar-forces', 'ar-dnu-58-2025'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'gendarmeria-nacional-argentina',
    officialName: 'Gendarmería Nacional Argentina',
    acronym: 'GNA',
    countryCode: 'AR',
    countryName: 'Argentina',
    countrySlug: 'argentina',
    level: 'federal',
    family: 'gendarmerie',
    status: 'active',
    summary:
      'One of Argentina’s four federal security forces under the national Ministry of National Security, and the country’s gendarmerie-type body.',
    whatItIs:
      'The Gendarmería Nacional is named by the Government of Argentina as one of the four federal security forces under the Ministry of National Security. It is placed in the gendarmerie family on the strength of that designation; its specific competences are not established by the source and are not described here.',
    jurisdictionNote: 'Federal, under the national Ministry of National Security.',
    responsibilities: ['Federal policing as one of the four national security forces'],
    oversightNote: 'Under the national Ministry of National Security.',
    relatedInstitutionTypes: ['gendarmerie'],
    relatedInstitutions: ['policia-federal-argentina', 'guardia-civil'],
    uncertainty: [
      'The force’s specific competences and its military or civil status are not established by the source cited.',
    ],
    sources: ['ar-forces', 'ar-dnu-58-2025'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'prefectura-naval-argentina',
    officialName: 'Prefectura Naval Argentina',
    acronym: 'PNA',
    countryCode: 'AR',
    countryName: 'Argentina',
    countrySlug: 'argentina',
    level: 'federal',
    family: 'border-or-coast-enforcement',
    status: 'active',
    summary:
      'One of Argentina’s four federal security forces under the national Ministry of National Security.',
    whatItIs:
      'The Prefectura Naval is named by the Government of Argentina as one of the four federal security forces under the Ministry of National Security. It is published here on that basis; no maritime competence is asserted beyond what the name records, because the source establishes the placement and not the mandate.',
    jurisdictionNote: 'Federal, under the national Ministry of National Security.',
    responsibilities: ['Federal policing as one of the four national security forces'],
    oversightNote: 'Under the national Ministry of National Security.',
    relatedInstitutions: ['policia-federal-argentina'],
    uncertainty: [
      'The force’s maritime mandate and powers are not established by the source cited and are not described here.',
    ],
    sources: ['ar-forces', 'ar-dnu-58-2025'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'policia-de-seguridad-aeroportuaria',
    officialName: 'Policía de Seguridad Aeroportuaria',
    acronym: 'PSA',
    countryCode: 'AR',
    countryName: 'Argentina',
    countrySlug: 'argentina',
    level: 'federal',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'One of Argentina’s four federal security forces under the national Ministry of National Security.',
    whatItIs:
      'The Policía de Seguridad Aeroportuaria is named by the Government of Argentina as one of the four federal security forces under the Ministry of National Security. It is published here on that basis; its airport mandate is not established by the source and is not described.',
    jurisdictionNote: 'Federal, under the national Ministry of National Security.',
    responsibilities: ['Federal policing as one of the four national security forces'],
    oversightNote: 'Under the national Ministry of National Security.',
    relatedInstitutions: ['policia-federal-argentina'],
    uncertainty: [
      'The force’s airport-security mandate and powers are not established by the source cited and are not described here.',
    ],
    sources: ['ar-forces', 'ar-dnu-58-2025'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-13',
  },
  /* ==================================================================== */
  /* Asia and the Pacific                                                 */
  /* ==================================================================== */
  {
    slug: 'national-police-agency-japan',
    officialName: 'National Police Agency',
    acronym: 'NPA',
    countryCode: 'JP',
    countryName: 'Japan',
    countrySlug: 'japan',
    level: 'national',
    family: 'police-governance-body',
    status: 'active',
    summary:
      'Japan’s central police organisation. It draws up policy, coordinates and supervises on matters of national concern — it does not command a national operational police force, because there is none.',
    whatItIs:
      'The Police Act empowers the national government to establish a central police organisation "to control and supervise prefectural police forces on matters of national concern". The NPA draws up basic policies and regulations, coordinates police administration on those matters and sets general standards; each prefecture has the authority to carry out police duties. The distinction is the whole of Japanese policing: national coordination, standards and supervision, with operational policing carried out by the prefectures.',
    jurisdictionNote:
      'National, for coordination, standards and supervision. Operational policing belongs to the prefectures.',
    responsibilities: [
      'Drawing up basic policies and regulations',
      'Coordinating police administration on matters of national concern',
      'Setting general standards',
      'Supervising prefectural police forces on matters of national concern, through the Regional Police Bureaus subordinate to it',
    ],
    oversightNote:
      'Supervised by the National Public Safety Commission. The Prime Minister is not empowered to exercise direct command or control over the Commission.',
    officialUrl: 'https://www.npa.go.jp/',
    officialUrlSourceId: 'jp-npa-police-of-japan-2020',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: [
      'national-public-safety-commission-japan',
      'tokyo-metropolitan-police-department',
    ],
    sources: ['jp-npa-police-of-japan-2020'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'national-public-safety-commission-japan',
    officialName: 'National Public Safety Commission',
    acronym: 'NPSC',
    countryCode: 'JP',
    countryName: 'Japan',
    countrySlug: 'japan',
    level: 'national',
    family: 'police-governance-body',
    status: 'active',
    summary:
      'The commission that supervises Japan’s National Police Agency, and over which the Prime Minister is not empowered to exercise direct command or control.',
    whatItIs:
      'The NPSC and the NPA together constitute the national police organisation, with the Commission supervising the Agency. The insulation is explicit: the Prime Minister is not empowered to exercise direct command or control over the Commission. A police governance body of this kind does no policing, and describing it as a police force would misdescribe both it and the Agency beneath it.',
    jurisdictionNote: 'National, as a supervisory commission.',
    responsibilities: ['Supervising the National Police Agency'],
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['national-police-agency-japan'],
    sources: ['jp-npa-police-of-japan-2020'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'tokyo-metropolitan-police-department',
    officialName: 'Tokyo Metropolitan Police Department',
    countryCode: 'JP',
    countryName: 'Japan',
    countrySlug: 'japan',
    level: 'regional',
    family: 'regional-police',
    status: 'active',
    summary:
      'The prefectural police of Tokyo — one of the forces that actually carry out policing in Japan, not a branch of the National Police Agency.',
    whatItIs:
      'Despite the name, the Tokyo Metropolitan Police Department is the prefectural police of Tokyo. Japanese policing is carried out by prefectural forces under the coordination and supervision of the National Police Agency, and the TMPD is the largest of them. Police boxes (Koban) and residential police boxes (Chuzaisho) are subordinate units of police stations within such a force.',
    jurisdictionNote: 'The Tokyo prefecture.',
    responsibilities: ['Carrying out police duties in the Tokyo prefecture'],
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['national-police-agency-japan'],
    uncertainty: [
      'No official TMPD page was read, so no official URL is published. The entry rests on the National Police Agency’s own English overview.',
    ],
    sources: ['jp-npa-police-of-japan-2020'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'singapore-police-force',
    officialName: 'Singapore Police Force',
    acronym: 'SPF',
    countryCode: 'SG',
    countryName: 'Singapore',
    countrySlug: 'singapore',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'A single national police force under the Ministry of Home Affairs, in a city-state with no state or municipal police.',
    whatItIs:
      'The Force describes itself as "a uniformed organisation under the purview of the Ministry of Home Affairs". Singapore has one police organisation and no subordinate tier, which makes it one of the simplest systems in this registry and a useful contrast to the federations.',
    jurisdictionNote: 'Singapore. There is no state or municipal police alongside it.',
    responsibilities: ['Policing Singapore as the single national force'],
    oversightNote: 'Under the purview of the Ministry of Home Affairs.',
    officialUrl: 'https://www.police.gov.sg/',
    officialUrlSourceId: 'sg-spf',
    relatedInstitutionTypes: ['national-police'],
    sources: ['sg-spf'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'polri',
    officialName: 'Kepolisian Negara Republik Indonesia',
    englishName: 'Indonesian National Police',
    acronym: 'POLRI',
    countryCode: 'ID',
    countryName: 'Indonesia',
    countrySlug: 'indonesia',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'A single national police force which, uniquely among the systems in this registry, reports directly to the President rather than to a ministry.',
    whatItIs:
      'Article 8(1) of Law No. 2 of 2002 provides that "Kepolisian Negara Republik Indonesia berada di bawah Presiden" — POLRI is under the President — and article 8(2) that the Chief of Police, the Kapolri, is responsible to the President. Every other national force in this registry answers to a minister or a commission. Indonesia does not, and that is a structural fact about accountability rather than a matter of protocol.',
    jurisdictionNote: 'The whole of Indonesia.',
    responsibilities: ['Policing Indonesia as the single national force'],
    oversightNote:
      'Under the President; the Kapolri is responsible to the President, not to a ministry.',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'polri.go.id was not read. The entry rests on the statute, and no official URL is published from a verified page.',
    ],
    sources: ['id-polri-law'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'new-zealand-police',
    officialName: 'New Zealand Police',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    countrySlug: 'new-zealand',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'A single national police force of twelve districts, whose Commissioner must act independently of ministers on investigations and prosecutions.',
    whatItIs:
      'Section 16(1) of the Policing Act 2008 makes the Commissioner responsible to the Minister for the functions, general conduct and management of the Police and for giving effect to lawful ministerial directions. Section 16(2) then requires the Commissioner to "act independently of" any Minister on the maintenance of order, the enforcement of the law, "the investigation and prosecution of offences", and decisions about individual employees. That express statutory split is one of the clearest statements of operational independence in this registry.',
    jurisdictionNote:
      'New Zealand, through twelve districts — nine in the North Island and three in the South.',
    responsibilities: [
      'Policing across twelve districts',
      'Crime prevention, road safety and victim support',
      'Investigation and prosecution of offences, on which the Commissioner acts independently of ministers',
    ],
    oversightNote:
      'The Commissioner is responsible to the Minister for the general conduct and management of the Police, and must act independently of any Minister on investigations, prosecutions and the enforcement of the law.',
    officialUrl: 'https://www.police.govt.nz/',
    officialUrlSourceId: 'nz-police-about-us',
    relatedInstitutionTypes: ['national-police'],
    relatedProfessions: ['patrol-officer'],
    sources: ['nz-policing-act', 'nz-police-structure', 'nz-police-about-us'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'australian-federal-police',
    officialName: 'Australian Federal Police',
    acronym: 'AFP',
    countryCode: 'AU',
    countryName: 'Australia',
    countrySlug: 'australia',
    level: 'federal',
    family: 'federal-police',
    status: 'active',
    summary:
      'The Commonwealth police force, which also delivers community policing to the Australian Capital Territory on the ACT Government’s behalf.',
    whatItIs:
      'Section 8(1)(a) of the Australian Federal Police Act 1979 makes the provision of police services in relation to the Australian Capital Territory a function of the AFP, subject to section 8(1A), under which the Commonwealth Minister and the ACT may arrange for that provision. ACT Policing is, in the AFP’s own words, "the community policing arm of the AFP", providing services to the Territory "on behalf of the ACT Government". The ACT therefore runs no police force of its own — the contrast with the Northern Territory, which does.',
    jurisdictionNote:
      'Commonwealth. Additionally the Australian Capital Territory, under an arrangement rather than by ownership.',
    responsibilities: [
      'Commonwealth policing',
      'Community policing in the Australian Capital Territory, on behalf of the ACT Government',
    ],
    officialUrl: 'https://www.afp.gov.au/',
    officialUrlSourceId: 'au-afp-actpolicing',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['victoria-police', 'northern-territory-police-force'],
    sources: ['au-afp-act', 'au-afp-actpolicing'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'victoria-police',
    officialName: 'Victoria Police',
    countryCode: 'AU',
    countryName: 'Australia',
    countrySlug: 'australia',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'The police force of the Australian state of Victoria — one of the state forces that carry out general policing in Australia.',
    whatItIs:
      'Australian policing is primarily a state and territory matter, and Victoria Police is one of the forces that carry it out. The force organises its work through functional groups including a Crime Group, Forensic Services, a Licensing and Regulation Division, Professional Standards and Public Safety. It is published here as one worked instance of the Australian state tier.',
    jurisdictionNote: 'The state of Victoria.',
    responsibilities: ['General policing across the state of Victoria'],
    officialUrl: 'https://www.police.vic.gov.au/',
    officialUrlSourceId: 'au-victoria-police-about',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['australian-federal-police', 'northern-territory-police-force'],
    uncertainty: ['No statutory citation appears on the page read, and none is asserted here.'],
    sources: ['au-victoria-police-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'northern-territory-police-force',
    officialName: 'Northern Territory Police Force',
    countryCode: 'AU',
    countryName: 'Australia',
    countrySlug: 'australia',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'The Northern Territory’s own police force — the contrast with the Australian Capital Territory, whose policing the Commonwealth AFP delivers.',
    whatItIs:
      'Two Australian territories, two different answers. The Northern Territory runs its own police force; the Australian Capital Territory does not, and has its community policing delivered by the AFP under an arrangement. Being a territory rather than a state does not determine whether you have a police force of your own.',
    jurisdictionNote: 'The Northern Territory.',
    responsibilities: ['Policing the Northern Territory as its own force'],
    officialUrl: 'https://pfes.nt.gov.au/police',
    officialUrlSourceId: 'au-nt-police',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['australian-federal-police', 'victoria-police'],
    sources: ['au-nt-police', 'au-afp-actpolicing'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  /* ==================================================================== */
  /* Africa                                                               */
  /* ==================================================================== */
  {
    slug: 'south-african-police-service',
    officialName: 'South African Police Service',
    countryCode: 'ZA',
    countryName: 'South Africa',
    countrySlug: 'south-africa',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'South Africa’s police service, whose National Commissioner answers directly to the Minister of Police, with national policing policy determined under section 206 of the Constitution.',
    whatItIs:
      'The Department of Police is responsible for law-enforcement services and for the policy determination, direction and execution of its mandate. Section 206 of the Constitution of 1996 is the basis on which the Minister of Police determines national policing policy, and the National Police Commissioner answers directly to that Minister.',
    jurisdictionNote:
      'National. The provincial commissioner structure is not established by the source cited and is not described here.',
    responsibilities: [
      'Law-enforcement services, as the Department of Police’s stated mandate',
    ],
    oversightNote:
      'The National Police Commissioner answers directly to the Minister of Police, who determines national policing policy under section 206 of the Constitution.',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'saps.gov.za could not be read — the host presented a certificate the fetcher could not verify — so no official URL is published.',
      'Section 205 of the Constitution and the provincial commissioner structure are not established by the page read.',
    ],
    sources: ['za-gov-police-portfolio'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'national-police-service-kenya',
    officialName: 'National Police Service',
    countryCode: 'KE',
    countryName: 'Kenya',
    countrySlug: 'kenya',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Kenya’s national police service, constituted by the National Police Service Act and comprising the Kenya Police Service, the Administration Police Service and the Directorate of Criminal Investigations.',
    whatItIs:
      'The National Police Service Act establishes an Internal Affairs Unit within the Service, headed by an assistant Inspector-General reporting directly to the Inspector-General, and provides that the Unit "shall not be subject to the control, direction or command of the Kenya Police, Administration Police or the Directorate". That provision names the three components of the Service, and shows the Service as a single structure containing them rather than as three separate forces.',
    jurisdictionNote:
      'Kenya, as a single national service containing the three component bodies the Act names.',
    responsibilities: [
      'National policing through the Kenya Police Service, the Administration Police Service and the Directorate of Criminal Investigations',
      'Receiving and investigating complaints against the police, through the Internal Affairs Unit',
    ],
    oversightNote:
      'The Internal Affairs Unit reports through an assistant Inspector-General directly to the Inspector-General, and is insulated by statute from the command of the three component services.',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'nationalpolice.go.ke was unreachable from this network, so no official URL is published.',
      'The respective functions of the Kenya Police Service, the Administration Police Service and the Directorate of Criminal Investigations are not established by the section cited, and none are described here.',
      'Whether Kenyan counties may run police forces of their own is NOT established here. The constitutional source in the registry does not cover the allocation of policing, and an earlier draft of this page claimed it from that source.',
    ],
    sources: ['ke-nps-act-cap84-iau'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'nigeria-police-force',
    officialName: 'Nigeria Police Force',
    countryCode: 'NG',
    countryName: 'Nigeria',
    countrySlug: 'nigeria',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'The single police force the Nigerian Constitution provides for — and which it provides shall be the only one, for the Federation or any part of it.',
    whatItIs:
      'Section 214(1) of the Constitution of the Federal Republic of Nigeria provides that "there shall be a police force for Nigeria … no other police force shall be established for the Federation or any part thereof". Nigeria is a federation with thirty-six states and, by that provision, one police force: having states does not imply having state police, and Nigeria is the clearest constitutional statement of that anywhere in this registry.',
    jurisdictionNote:
      'The whole Federation. The Constitution forbids any other police force for the Federation or any part of it.',
    responsibilities: ['Policing the Federation as the single constitutionally provided force'],
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'npf.gov.ng refused automated requests, so no official URL is published and no organisational detail is described.',
      'The constitutional text verified carries amendments through 2011; later statutory change to the force’s governing Act is not established here.',
    ],
    sources: ['ng-constitution'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  /* ==================================================================== */
  /* Wave 42 — additions                                                  */
  /* ==================================================================== */
  /*
   * Nine institutions, three of them in systems this platform had never covered. The
   * inclusion logic is recorded in docs/research/wave-42-institution-scale-findings.md and
   * comes down to one rule: an addition has to teach something the corpus did not already
   * know. Sixteen German Land forces would have been sixteen near-identical pages; one
   * Norwegian traffic service and one Estonian board that also runs sea rescue are two
   * arrangements nothing else here demonstrates.
   */
  {
    slug: 'mossos-desquadra',
    officialName: 'Policia de la Generalitat - Mossos d’Esquadra',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    level: 'regional',
    family: 'regional-police',
    status: 'active',
    summary:
      'The police of Catalonia, belonging to the Generalitat rather than to the Spanish state administration — the second instance of Spain’s autonomous-community tier published here.',
    whatItIs:
      'The Mossos d’Esquadra are the police force of the Generalitat de Catalunya. Like the Ertzaintza in the Basque Country, they exist because Ley Orgánica 2/1986 lets an autonomous community whose statute so provides create its own force — and like the Ertzaintza they answer to that community’s government, not to the Ministry of the Interior. Two communities, two forces, and most of Spain with neither: the tier exists where a statute put it.',
    jurisdictionNote: 'Catalonia.',
    responsibilities: [
      'Policing Catalonia as the force of the Generalitat',
      'In the force’s own words, working "per a la comunitat, oferint un servei de qualitat, basat en la proximitat i la responsabilitat, la professionalitat i l’eficiència"',
    ],
    oversightNote: 'Within the Generalitat de Catalunya.',
    officialUrl: 'https://mossos.gencat.cat/',
    officialUrlSourceId: 'es-mossos-desquadra',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: ['ertzaintza', 'policia-nacional-espana', 'guardia-civil'],
    uncertainty: [
      'The division of competences between the Mossos and the state security forces is NOT established by the sources cited.',
    ],
    sources: ['es-mossos-desquadra', 'es-lofcs'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'rendorseg',
    officialName: 'Rendőrség',
    englishName: 'Hungarian Police',
    countryCode: 'HU',
    countryName: 'Hungary',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'A state armed law-enforcement body, organised as a national headquarters with county and capital commands beneath it, and with border control and counter-terrorism written into its statutory task.',
    whatItIs:
      'The Rendőrség describes itself as an "állami, fegyveres rendvédelmi szerv" — a state armed law-enforcement body. It is organised as the Országos Rendőr-főkapitányság at the centre, county and capital police headquarters beneath it, then captaincies and branch offices. Separate bodies exist for particular tasks, among them the Készenléti Rendőrség, the Repülőtéri Rendőr Igazgatóság and the Rendőrségi Oktatási és Kiképző Központ; the force names them without describing what each does, so neither does this page.',
    jurisdictionNote:
      'Hungary, through county and capital police headquarters that are commands of the one national body.',
    responsibilities: [
      'Preventing and detecting crime',
      'Protecting public safety, public order and the order of the state border',
      'Border traffic control and counter-terrorism, named in the statute alongside its constitutional duties',
    ],
    officialUrl: 'https://www.police.hu/',
    officialUrlSourceId: 'hu-rendorseg-feladata',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The supervising ministry is NOT established by the pages read, and none is asserted.',
      'What the Készenléti Rendőrség, the Repülőtéri Rendőr Igazgatóság and the other named bodies do is NOT established. The force lists them without describing them.',
      'Hungary has no country dossier on this platform, so nothing here rests on wider research into the Hungarian system.',
    ],
    sources: ['hu-rendorseg-feladata', 'hu-rendorseg-szervezete'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'kripos',
    officialName: 'Kripos',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    level: 'national',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'Norway’s national unit against organised and other serious crime, established in 1959 and given prosecutorial authority in 2005.',
    whatItIs:
      'Kripos is "den nasjonale enhet for bekjempelse av organisert og annen alvorlig kriminalitet". Two dates on its own page tell the institutional story: founded in 1959 as an investigative unit, and given prosecutorial authority only in 2005. A body that investigates and a body that may charge are different things, and Kripos was the first for forty-six years before it became both.',
    jurisdictionNote: 'National, under the Police Directorate.',
    responsibilities: [
      'Combating organised and other serious crime, as the national unit for it',
    ],
    oversightNote: 'Under Politidirektoratet.',
    officialUrl: 'https://www.politiet.no/om-politiet/organisasjonen/sarorganene/kripos/',
    officialUrlSourceId: 'no-kripos',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['politiet-norge', 'okokrim', 'utrykningspolitiet'],
    uncertainty: [
      'The staffing figure the page gives is the unit’s own and is not republished here.',
      'What prosecutorial authority means in practice for Kripos — which decisions it may take and which remain with the riksadvokaten — is NOT established.',
    ],
    sources: ['no-kripos', 'no-politiet-organisasjonen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'okokrim',
    officialName: 'Økokrim',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    level: 'national',
    family: 'criminal-investigation-agency',
    status: 'active',
    summary:
      'One body that both investigates and prosecutes economic and environmental crime — a combination most systems in this registry keep apart.',
    whatItIs:
      'Økokrim is "den sentrale enhet for etterforsking og påtale av økonomisk kriminalitet og miljøkriminalitet". The word "påtale" is what makes it unusual: this is a single unit holding both the investigative and the prosecuting function for its fields, and it takes the most significant and precedent-setting cases itself. Across this registry, investigation and prosecution are normally separate institutions with the second directing the first.',
    jurisdictionNote: 'National, for economic crime and environmental crime.',
    responsibilities: [
      'Investigating economic crime and environmental crime',
      'Prosecuting in those fields, as the central unit for them',
      'Taking the most significant and precedent-setting cases itself',
    ],
    officialUrl: 'https://www.politiet.no/om-politiet/organisasjonen/sarorganene/okokrim/',
    officialUrlSourceId: 'no-okokrim',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['politiet-norge', 'kripos'],
    uncertainty: [
      'How Økokrim’s prosecuting role relates to the ordinary prosecuting authority is NOT established by the page read.',
    ],
    sources: ['no-okokrim', 'no-politiet-organisasjonen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'utrykningspolitiet',
    officialName: 'Utrykningspolitiet',
    acronym: 'UP',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'The body holding the main responsibility for the Norwegian police traffic service, and the police’s specialist authority on traffic-safety methods and equipment.',
    whatItIs:
      '"Utrykningspolitiet (UP) har hovedansvaret for politiets trafikktjeneste." Its work is described as traffic-safety effort, crime-fighting on the roads, and assistance and preparedness. It is also the police’s specialist body for developing the methods and equipment used in traffic-safety work — a national unit defined by a subject rather than by a territory.',
    jurisdictionNote: 'National, by subject: the police traffic service.',
    responsibilities: [
      'Main responsibility for the police traffic service',
      'Traffic-safety work, crime-fighting on the roads, and assistance and preparedness',
      'Developing methods and equipment used in traffic-safety work',
    ],
    officialUrl:
      'https://www.politiet.no/om-politiet/organisasjonen/sarorganene/utrykningspolitiet/',
    officialUrlSourceId: 'no-utrykningspolitiet',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['politiet-norge', 'california-highway-patrol'],
    uncertainty: [
      'Nothing here describes how traffic enforcement is carried out, where, or with what. The page supports the unit’s remit and not its method.',
    ],
    sources: ['no-utrykningspolitiet', 'no-politiet-organisasjonen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'nasjonalt-id-senter',
    officialName: 'Nasjonalt ID-senter',
    englishName: 'National ID Centre',
    countryCode: 'NO',
    countryName: 'Norway',
    countrySlug: 'norway',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'An expert body on foreign nationals’ identity and identity documents — part of the police organisation without being an operational police unit.',
    whatItIs:
      'Nasjonalt ID-senter is "et ekspertorgan som arbeider med utlendingers identitet og ID-dokumenter". Its stated purpose is to raise the quality, competence, information exchange and methodological development of identity work. It sits among the Norwegian police’s special agencies and does no policing, which is worth noticing: a police organisation can contain expert bodies whose output is advice rather than enforcement.',
    jurisdictionNote:
      'National, by subject: the identity and identity documents of foreign nationals.',
    responsibilities: [
      'Expert work on the identity and identity documents of foreign nationals',
      'Raising quality, competence, information exchange and method development in identity work',
    ],
    officialUrl:
      'https://www.politiet.no/om-politiet/organisasjonen/sarorganene/nasjonalt-id-senter/',
    officialUrlSourceId: 'no-nasjonalt-id-senter',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['politiet-norge'],
    uncertainty: [
      'Whom the centre advises, and whether its assessments bind any decision, is NOT established.',
    ],
    sources: ['no-nasjonalt-id-senter', 'no-politiet-organisasjonen'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'new-york-state-police',
    officialName: 'New York State Police',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'A primary state agency with a general remit — roadways, crime, emergencies — which it exercises alongside, not above, the municipal and county agencies in the same state.',
    whatItIs:
      'The New York State Police states that it "works to ensure the safety of the state’s roadways, prevent and investigate crime, prepare for and respond to emergencies and disasters and provide support to other law enforcement agencies". The last clause is the structural one. A state agency in the United States supports other agencies; it does not command them, and its existence does not make the municipal departments in that state subordinate to it. Set against the California Highway Patrol, whose remit is traffic enforcement, it also shows that "state police" is not one job description.',
    jurisdictionNote: 'The State of New York.',
    responsibilities: [
      'Safety of the state’s roadways',
      'Preventing and investigating crime',
      'Preparing for and responding to emergencies and disasters',
      'Supporting other law-enforcement agencies',
    ],
    officialUrl: 'https://troopers.ny.gov/',
    officialUrlSourceId: 'us-ny-state-police',
    relatedInstitutionTypes: ['municipal-police'],
    relatedInstitutions: [
      'california-highway-patrol',
      'new-york-city-police-department',
      'united-states-marshals-service',
    ],
    uncertainty: [
      'The state department the agency sits within is not named on the page read and is not asserted.',
      'Its relationship to the New York City Police Department in any particular matter is NOT established.',
    ],
    sources: ['us-ny-state-police', 'us-bjs-csllea-2018'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'politsei-ja-piirivalveamet',
    officialName: 'Politsei ja Piirivalveamet',
    englishName: 'Police and Border Guard Board',
    countryCode: 'EE',
    countryName: 'Estonia',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'One board that polices, guards the border, runs rescue at sea and issues identity documents — a combination no other institution in this registry holds.',
    whatItIs:
      'The Estonian Police and Border Guard Board states its own remit as "preserving law and order, investigating and preventing crimes and misdemeanours, guarding the border, rescue at sea, determining the grounds and status for people staying in Estonia, and issuing identity documents". Elsewhere in this registry those functions sit in three or four separate institutions — a national police, a border force, a coastguard, an identity agency. Estonia put them in one, and that is the fact worth carrying away.',
    jurisdictionNote:
      'Estonia, across policing, borders, maritime rescue and identity documents.',
    responsibilities: [
      'Preserving law and order',
      'Investigating and preventing crimes and misdemeanours',
      'Guarding the border',
      'Rescue at sea',
      'Determining the grounds and status for people staying in Estonia',
      'Issuing identity documents',
    ],
    officialUrl: 'https://www.politsei.ee/',
    officialUrlSourceId: 'ee-politsei-piirivalveamet',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['nasjonalt-id-senter'],
    uncertainty: [
      'The supervising ministry is NOT established by the page read.',
      'Staffing and volunteer figures the Board publishes are its own and are not republished here.',
      'Estonia has no country dossier on this platform.',
    ],
    sources: ['ee-politsei-piirivalveamet'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'ravnateljstvo-policije',
    officialName: 'Ravnateljstvo policije',
    englishName: 'Police Directorate, Croatia',
    countryCode: 'HR',
    countryName: 'Croatia',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'The Croatian police directorate within the interior ministry, one of three hierarchical levels the Police Act establishes, directing the regional police administrations below it.',
    whatItIs:
      'The Zakon o policiji as enacted organises the Croatian police in three hierarchical levels — "Ravnateljstvo policije, policijske uprave, policijske postaje" — and article 9 describes the Ravnateljstvo as an administrative organisation "u sastavu Ministarstva", within the Ministarstvo unutarnjih poslova. Its work, and the work of the police, is directed by the "glavni ravnatelj policije", who answers to the minister; a policijska uprava is headed by a načelnik answering to the glavni ravnatelj and the minister. Article 9 gives the Ravnateljstvo the coordination, direction and supervision of the policijske uprave. THE TEXT READ IS THE ACT AS ENACTED IN 2011, not a consolidated one, and whether these articles were later amended was not established; nothing here is offered as the current consolidated wording. The internal structure below these three levels is left by article 8 to a Government regulation that was not read.',
    jurisdictionNote: 'Croatia, through regional police administrations.',
    responsibilities: [
      'Coordinating, directing and supervising the work of the policijske uprave under article 9 of the Police Act as enacted',
    ],
    oversightNote: 'Within the Ministarstvo unutarnjih poslova.',
    officialUrl: 'https://policija.gov.hr/',
    officialUrlSourceId: 'hr-ravnateljstvo-policije',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The Act read is the text as enacted in 2011. The gazette page carries no consolidation marker and no list of later amending Acts, and whether these articles were amended after that date WAS NOT ESTABLISHED. Nothing here is presented as the current consolidated wording.',
      'The internal structure of the police below the three statutory levels is not established. Article 8 leaves it to a Government regulation on the internal organisation of the Ministry, which was not read.',
      'A Police Academy and a forensic centre were previously described as units of the Directorate. The Act read does not name them, and the body’s own site served navigation rather than a statement, so neither is asserted here.',
      'Croatia has no country dossier on this platform.',
    ],
    sources: [
      'hr-ravnateljstvo-policije',
      'hr-zakon-o-policiji-2011',
      'hr-zakon-o-policiji-izmjene-2019',
    ],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },

  /* ==================================================================== */
  /* Wave 57 — police institution scale II                                */
  /* ==================================================================== */
  /*
   * Twenty-five institutions, eleven of them in systems this platform had never covered.
   *
   * The selection rule is unchanged and it is not a quota: every record here rests on a page
   * the institution publishes about ITSELF, fetched and read. One hundred and ten candidates
   * were probed to produce these twenty-five. The commonest reason for rejection was not a
   * missing institution but an HTTP 403 to an automated request — and a 403 is not permission
   * to infer what a page says. The second commonest was a site that publishes news and
   * services but no account of what the body is. Both are recorded, candidate by candidate,
   * in docs/research/wave-57-institution-candidates.md.
   *
   * Two supranational bodies — INTERPOL and Frontex — were content-confirmed and are NOT
   * here. Publishing them would need a new policing LEVEL and a new FAMILY for two records,
   * and the rule in this file is that a family needs three evidenced members before it earns
   * its place. That is the shape of change this file exists to refuse. (A country code was NOT
   * the obstacle for Frontex: ISO 3166-1 reserves `EU`, which Wave 58 uses for CEPOL. It is an
   * obstacle for INTERPOL, which has no code at all.) The evidence is preserved so a later
   * wave can reverse the decision cheaply.
   */
  {
    slug: 'us-customs-and-border-protection',
    officialName: 'U.S. Customs and Border Protection',
    acronym: 'CBP',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'federal',
    family: 'border-or-coast-enforcement',
    status: 'active',
    summary:
      'The United States federal agency responsible for the country’s borders and ports of entry, within the Department of Homeland Security, combining customs, immigration inspection and border security in one body.',
    whatItIs:
      'CBP describes itself as the largest federal law enforcement agency within the Department of Homeland Security, and as protecting the United States by preventing terrorists and their weapons from entering while facilitating lawful trade and travel. The combination is the point: in many systems customs, immigration control and border policing sit in separate agencies, and here they sit in one. A reader who maps CBP onto a European border police will miss the customs and revenue half of what it does, and a reader who maps it onto a customs service will miss the immigration half.',
    jurisdictionNote:
      'The borders of the United States and its ports of entry, by subject matter rather than by a bounded territory.',
    responsibilities: [
      'Inspection and control at ports of entry',
      'Border security between ports of entry',
      'Customs enforcement on goods entering the country',
      'Immigration inspection of travellers seeking admission',
    ],
    oversightNote:
      'CBP states its own placement within the Department of Homeland Security. The page read does not name the statute that created it, and none is claimed here.',
    officialUrl: 'https://www.cbp.gov/',
    officialUrlSourceId: 'us-cbp-about',
    relatedInstitutionTypes: ['border-and-customs-authority'],
    uncertainty: [
      'The Homeland Security Act 2002, under which CBP was formed, was not fetched. Nothing here rests on it.',
    ],
    sources: ['us-cbp-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'united-states-secret-service',
    officialName: 'United States Secret Service',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'federal',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'A United States federal law-enforcement agency with two joined mandates: protecting designated people and events, and investigating crimes against the financial system.',
    whatItIs:
      'The Secret Service describes its mission as integrated rather than dual — protection and investigations pursued together rather than as two agencies sharing a name. It states that it protects its protectees, key locations and events of national significance, and separately that it protects the integrity of the currency and investigates crimes against the United States financial system. The pairing is unusual enough that it is worth stating plainly: the protective role most readers know is, by the agency’s own account, one half of a body whose other half is financial crime.',
    jurisdictionNote:
      'The United States, defined by subject matter — designated protectees, events of national significance, the currency, and the financial system — rather than by territory.',
    responsibilities: [
      'Protection of designated people, locations and events',
      'Investigation of financial crime against the United States financial system',
      'Protection of the integrity of the currency',
    ],
    oversightNote:
      'The agency cites 18 U.S.C. 3056 as the source of its law-enforcement authority. The statutory text was not read.',
    officialUrl: 'https://www.secretservice.gov/',
    officialUrlSourceId: 'us-secret-service-about',
    relatedProfessions: ['detective'],
    uncertainty: [
      'The agency’s parent department is not stated on the page read, and is not published here.',
    ],
    sources: ['us-secret-service-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'united-states-capitol-police',
    officialName: 'United States Capitol Police',
    acronym: 'USCP',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'special-jurisdiction',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'The police force for the United States Capitol and its grounds, answerable to the presiding officers of the House and Senate rather than to the executive branch.',
    whatItIs:
      'The USCP is a legislative-branch police force, which is what distinguishes it from every other federal agency in this corpus. It dates its founding to an Act of 2 May 1828, and states that with that Act Congress brought the policing of the Capitol under the direction of the presiding officers of the House and Senate. A police force whose chain of accountability runs to a legislature rather than to a ministry is a genuinely different constitutional arrangement, and it is the reason this force is listed separately rather than folded into federal law enforcement.',
    jurisdictionNote:
      'The United States Capitol, Capitol Square and the Capitol complex, as extended by the police regulations the 1828 Act applied to them.',
    responsibilities: [
      'Policing of the Capitol complex',
      'Protection of Members of Congress and the legislative process',
      'Security screening and event policing on Capitol Hill',
    ],
    oversightNote:
      'The department states that Congress placed its direction with the presiding officers of the House and Senate. It names an Office of the Inspector General.',
    officialUrl: 'https://www.uscp.gov/',
    officialUrlSourceId: 'us-capitol-police-mission',
    uncertainty: [
      'The 1828 Act text was not fetched; the founding date rests on the department’s own account of it.',
    ],
    sources: ['us-capitol-police-mission'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'united-states-postal-inspection-service',
    officialName: 'United States Postal Inspection Service',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'federal',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'The law-enforcement arm of the United States Postal Service, investigating crime that involves the mail.',
    whatItIs:
      'The Inspection Service states its mission as supporting and protecting the Postal Service, its employees, infrastructure and customers; enforcing the laws that defend the mail system from illegal or dangerous use; and ensuring public trust in the mail. What makes it worth listing is the shape of its jurisdiction: it is defined by a medium rather than by a territory or a category of offence, so the same body investigates fraud, theft, and the movement of prohibited items, joined only by the fact that the mail was used.',
    jurisdictionNote:
      'The United States postal system — its employees, facilities and the mail itself — rather than a bounded territory.',
    responsibilities: [
      'Investigation of crime involving the mail',
      'Protection of postal employees and facilities',
      'Enforcement of the federal laws protecting the mail system',
    ],
    oversightNote:
      'The service states that it is the law-enforcement arm of the United States Postal Service. The page read does not name a statute, and none is claimed.',
    officialUrl: 'https://www.uspis.gov/',
    officialUrlSourceId: 'us-postal-inspection-about',
    relatedProfessions: ['detective'],
    uncertainty: [
      'The page states a count of federal laws enforced; it is not published, because a count that changes with legislation is a claim about the present.',
    ],
    sources: ['us-postal-inspection-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'united-states-park-police',
    officialName: 'United States Park Police',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    level: 'special-jurisdiction',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'A police force operating as a unit of the National Park Service, with jurisdiction in federal parks and a permanent presence in three metropolitan areas.',
    whatItIs:
      'The National Park Service describes the Park Police as functioning as a unit of the Service with jurisdiction in all federal parks, and states that its officers are located in the Washington DC, New York City and San Francisco metropolitan areas and investigate and detain persons suspected of offences against the United States. It is a useful counterexample to the assumption that a police force must be organised around a place: this one is organised around an estate, and the estate is discontinuous.',
    jurisdictionNote:
      'Federal parks, with officers stationed in the Washington DC, New York City and San Francisco metropolitan areas.',
    responsibilities: [
      'Policing of federal park land',
      'Investigation of offences against the United States within that jurisdiction',
      'Policing of events held in the national parks',
    ],
    oversightNote: 'The force is stated to function as a unit of the National Park Service.',
    officialUrl: 'https://www.nps.gov/subjects/uspp/index.htm',
    officialUrlSourceId: 'us-park-police-about',
    uncertainty: [
      'Whether the force’s jurisdiction extends beyond park land is not stated on the page read, and is not published here.',
    ],
    sources: ['us-park-police-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'civil-nuclear-constabulary',
    officialName: 'Civil Nuclear Constabulary',
    acronym: 'CNC',
    countryCode: 'GB',
    countryName: 'United Kingdom',
    level: 'special-jurisdiction',
    family: 'specialist-national-service',
    status: 'active',
    systemScope: {
      kind: 'site',
      bodyType: 'specialist-constabulary',
      systems: ['england-and-wales', 'scotland'],
      definedBy:
        'Relevant nuclear sites and the nuclear material they hold: every place comprised in such a site, everywhere within 5 kilometres of one, trans-shipment sites, and any other place where it is expedient to be in order to safeguard nuclear material in transit.',
      statutoryBasis: 'Energy Act 2004, section 56 (Jurisdiction of Constabulary)',
      statutoryExtent: 'England, Wales and Scotland (E+W+S)',
      systemNotes: [
        {
          system: 'all',
          note: 'The jurisdiction is drawn around sites and material rather than around a place. Section 56 gives a member the powers and privileges of a constable at a relevant nuclear site and “everywhere within 5 kilometres of such a place”, at trans-shipment sites, and wherever it appears expedient in order to safeguard nuclear material in transit — including in order to pursue or detain someone reasonably believed to have interfered with material the Constabulary is safeguarding.',
          sources: ['uk-energy-act-2004-s56'],
        },
        {
          system: 'northern-ireland',
          note: 'NOT ESTABLISHED. Section 56 is shown as extending to England, Wales and Scotland only, and the constabulary’s own page does not state a Northern Ireland role. Nothing here claims one.',
          sources: ['uk-energy-act-2004-s56', 'uk-cnc-about'],
        },
      ],
      sources: ['uk-energy-act-2004-s56', 'uk-cnc-about'],
    },
    summary:
      'An armed United Kingdom police force whose jurisdiction is an estate rather than a place: civil nuclear sites, nuclear material in transit, and other critical national infrastructure.',
    whatItIs:
      'The CNC states that it protects civil nuclear sites and nuclear materials in England and Scotland, and that it also polices and protects other, non-nuclear critical national infrastructure. Two things distinguish it inside the British system. Its officers are routinely armed, which ordinary Home Office forces are not. And it is governed by the Civil Nuclear Police Authority rather than by a police and crime commissioner or by the Scottish Police Authority, so a force operating across two legal systems answers to neither of their normal governance routes.',
    jurisdictionNote:
      'Civil nuclear sites and nuclear materials in England and Scotland, whether on site or in transit, together with other critical national infrastructure the force states it protects.',
    responsibilities: [
      'Armed protective security at civil nuclear sites',
      'Protection of nuclear material in transit',
      'Protection of other critical national infrastructure',
      'Counter-terrorism within that remit',
    ],
    oversightNote:
      'Governed by the Civil Nuclear Police Authority, which the constabulary names itself.',
    officialUrl: 'https://www.gov.uk/government/organisations/civil-nuclear-constabulary',
    officialUrlSourceId: 'uk-cnc-about',
    relatedInstitutions: ['british-transport-police'],
    uncertainty: [
      'The Energy Act 2004, under which the force is constituted, was not fetched. The constabulary’s relationship to Northern Ireland is not stated on the page read and is not published.',
    ],
    sources: ['uk-cnc-about', 'uk-energy-act-2004-s56'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'ontario-provincial-police',
    officialName: 'Ontario Provincial Police',
    acronym: 'OPP',
    countryCode: 'CA',
    countryName: 'Canada',
    countrySlug: 'canada',
    level: 'provincial',
    family: 'provincial-police',
    status: 'active',
    summary:
      'The provincial police service of Ontario, a division of the province’s Ministry of the Solicitor General.',
    whatItIs:
      'The OPP states its mission as serving the province by protecting its citizens, upholding the law and preserving public safety, and describes itself as a division of the Ministry of the Solicitor General. Canada’s policing is layered in a way that a single national force does not capture: the RCMP polices federally and under contract in much of the country, while Ontario and Quebec each maintain their own provincial service. The OPP is the Ontario half of that arrangement, and its existence is why "the Canadian police" is not a meaningful phrase.',
    jurisdictionNote: 'The province of Ontario.',
    responsibilities: [
      'Provincial policing across Ontario',
      'Criminal investigation and organised crime',
      'Traffic safety and highway policing',
      'Emergency call handling through provincial communications centres',
    ],
    oversightNote:
      'A division of the Ontario Ministry of the Solicitor General. The Commissioner is stated to be the highest-ranking member of the force.',
    officialUrl: 'https://www.opp.ca/',
    officialUrlSourceId: 'ca-opp-who-we-are',
    relatedInstitutionTypes: ['provincial-police'],
    relatedProfessions: ['patrol-officer'],
    relatedInstitutions: ['royal-canadian-mounted-police', 'surete-du-quebec'],
    uncertainty: [
      'The Police Services Act under which the force operates was not fetched, and no statutory claim rests on this record.',
      'How policing is divided between the OPP and Ontario’s municipal services is not stated on the page read, and is not described here.',
    ],
    sources: ['ca-opp-who-we-are'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'canada-border-services-agency',
    officialName: 'Canada Border Services Agency',
    acronym: 'CBSA',
    countryCode: 'CA',
    countryName: 'Canada',
    countrySlug: 'canada',
    level: 'federal',
    family: 'border-or-coast-enforcement',
    status: 'active',
    summary:
      'The Canadian federal agency responsible for border services, combining customs enforcement with decisions on who may enter or remain in the country.',
    whatItIs:
      'The agency states that it stops illegal drugs, guns and other prohibited goods at the border, and that it ensures people who are not allowed in Canada cannot enter or stay. It sits beside the RCMP rather than inside it: border enforcement in Canada is a separate agency from federal policing, which is the distinction a reader coming from a system where one force does both will miss.',
    jurisdictionNote:
      'The Canadian border and its ports of entry, by subject matter rather than by a bounded territory.',
    responsibilities: [
      'Customs enforcement at the border',
      'Interception of prohibited goods',
      'Determination of admissibility of travellers',
      'Enforcement of removal where a person is not admissible',
    ],
    oversightNote:
      'The agency publishes through the Government of Canada. The page read does not name its minister, and none is claimed here.',
    officialUrl: 'https://www.canada.ca/en/border-services-agency.html',
    officialUrlSourceId: 'ca-cbsa-about',
    relatedInstitutionTypes: ['border-and-customs-authority'],
    relatedInstitutions: ['royal-canadian-mounted-police'],
    uncertainty: [
      'The agency’s French official name was not read from the page cited and is not published.',
    ],
    sources: ['ca-cbsa-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'tasmania-police',
    officialName: 'Tasmania Police',
    countryCode: 'AU',
    countryName: 'Australia',
    countrySlug: 'australia',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'The police service of the Australian state of Tasmania, and one operational arm of a department that also contains the state’s fire and emergency services.',
    whatItIs:
      'Tasmania Police describes itself as an operational arm of the Department of Police, Fire and Emergency Management, alongside the State Emergency Service, Forensic Science Service Tasmania and the Tasmania Fire Service. That grouping is the interesting part. In most systems in this corpus a police service is its own department; here it is one arm of a combined public-safety department, and the forensic service sits beside the police rather than inside them. It states a structure of eight commands: three geographic districts and five specialist support commands.',
    jurisdictionNote: 'The state of Tasmania.',
    responsibilities: [
      'General policing across Tasmania',
      'Criminal investigation and intelligence',
      'Professional standards',
      'Counter-terrorism and special response',
    ],
    oversightNote:
      'Part of the Department of Police, Fire and Emergency Management. The page read does not name a minister, and none is claimed.',
    officialUrl: 'https://www.police.tas.gov.au/',
    officialUrlSourceId: 'au-tasmania-police-about',
    relatedInstitutionTypes: ['state-police'],
    relatedProfessions: ['patrol-officer', 'forensic-scientist'],
    relatedInstitutions: [
      'australian-federal-police',
      'victoria-police',
      'northern-territory-police-force',
    ],
    sources: ['au-tasmania-police-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'royal-papua-new-guinea-constabulary',
    officialName: 'Royal Papua New Guinea Constabulary',
    countryCode: 'PG',
    countryName: 'Papua New Guinea',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'The national police force of Papua New Guinea, formed by the 1942 amalgamation of the separate forces of Papua and New Guinea and given its functions by the country’s Constitution.',
    whatItIs:
      'The constabulary describes itself as the national police force of Papua New Guinea and as the result of the 1942 amalgamation of the former separate police forces of Papua and New Guinea. It states that under the Constitution it is subject to the control of the National Executive Government through a minister, and that the Constitution gives its primary functions as preserving peace and good order in the country and maintaining and enforcing the law in an impartial and objective manner. A constitution that writes impartiality into the definition of the police function, rather than leaving it to a code of ethics, is worth noticing.',
    jurisdictionNote: 'The whole territory of Papua New Guinea.',
    responsibilities: [
      'Preserving peace and good order',
      'Maintaining and enforcing the law',
      'General policing across the country',
    ],
    oversightNote:
      'Subject under the Constitution to the control of the National Executive Government through a minister, as the constabulary states.',
    officialUrl: 'https://rpngc.gov.pg/',
    officialUrlSourceId: 'pg-rpngc-about',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The Constitution of the Independent State of Papua New Guinea was not fetched; the constitutional wording rests on the constabulary’s own quotation of it.',
    ],
    sources: ['pg-rpngc-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'police-grand-ducale',
    officialName: 'Police Grand-Ducale',
    countryCode: 'LU',
    countryName: 'Luxembourg',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Luxembourg’s single national police service, responsible for internal security across the whole country.',
    whatItIs:
      'The force states that it is a national service charged with ensuring internal security, that it watches over and contributes to the protection of individual freedoms and rights, and that it acts through preventive, proactive, dissuasive and repressive action. The force presents itself as a single national service rather than as one tier among several, and publishes one emergency number for the police across the territory. Whether any municipal or regional force exists beside it is NOT stated on the page read and is not claimed here.',
    jurisdictionNote: 'The whole territory of the Grand Duchy of Luxembourg.',
    responsibilities: [
      'General policing across the country',
      'Protection of individual freedoms and rights',
      'Preventive and proactive policing',
      'Criminal enforcement',
    ],
    oversightNote:
      'The page read describes the force as a national service but does not name its supervising ministry, and none is claimed here.',
    officialUrl: 'https://police.public.lu/',
    officialUrlSourceId: 'lu-police-about',
    relatedInstitutionTypes: ['national-police'],
    relatedProfessions: ['patrol-officer'],
    uncertainty: [
      'The law on the organisation of the Police Grand-Ducale was not fetched. The number of stations and regions stated on the page is an arrangement that changes and is not published.',
    ],
    sources: ['lu-police-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'valsts-policija',
    officialName: 'Valsts policija',
    englishName: 'State Police',
    countryCode: 'LV',
    countryName: 'Latvia',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Latvia’s national police force, which states its own responsibility for public order and for the internal security of the state.',
    whatItIs:
      'The force states its mission as protecting the interests of the person, society and state in cooperation with people and organisations, observing the principles of legality and neutrality. It states separately that it ensures public order and takes responsibility for the internal security of the state. Neutrality appears as a named guiding principle rather than as an aspiration, alongside security, legality and continuity — a set of four the force publishes as its leading principles.',
    jurisdictionNote: 'The whole territory of Latvia.',
    responsibilities: [
      'General policing and public order',
      'Criminal investigation',
      'Responsibility for internal security of the state',
    ],
    oversightNote:
      'The page read does not name the force’s supervising ministry, and none is claimed here.',
    officialUrl: 'https://www.vp.gov.lv/',
    officialUrlSourceId: 'lv-valsts-policija-mission',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['politsei-ja-piirivalveamet'],
    uncertainty: [
      'The Law on Police was not fetched, and no statutory claim rests on this record.',
    ],
    sources: ['lv-valsts-policija-mission'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'landespolizei-liechtenstein',
    officialName: 'Landespolizei',
    englishName: 'National Police',
    countryCode: 'LI',
    countryName: 'Liechtenstein',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Liechtenstein’s single police force, whose published task list runs from criminal investigation and traffic supervision to searching for missing persons and helping in disasters.',
    whatItIs:
      'The Landespolizei states that its tasks include ensuring public safety and order, conducting investigations under the Code of Criminal Procedure, supervising traffic on public roads, supporting accident and crime prevention, searching for missing persons, and providing help in accidents and disasters. It publishes an internal division into a Polizeikommando carrying central functions and a Sicherheits- und Verkehrspolizei carrying patrol and traffic work. In a state of Liechtenstein’s size the whole of policing is one force with named internal units, which makes the published task list unusually complete.',
    jurisdictionNote: 'The whole territory of the Principality of Liechtenstein.',
    responsibilities: [
      'Public safety and order',
      'Criminal investigation under the Code of Criminal Procedure',
      'Traffic supervision on public roads',
      'Accident and crime prevention',
      'Searching for missing persons',
      'Assistance in accidents and disasters',
    ],
    oversightNote:
      'The page read does not name the force’s supervising ministry, and none is claimed here.',
    officialUrl: 'https://www.landespolizei.li/',
    officialUrlSourceId: 'li-landespolizei-organisation',
    relatedInstitutionTypes: ['national-police'],
    relatedProfessions: ['patrol-officer'],
    uncertainty: [
      'The Liechtenstein Police Act was not fetched; the task list rests on the force’s own statement of it.',
    ],
    sources: ['li-landespolizei-organisation'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'royal-gibraltar-police',
    officialName: 'Royal Gibraltar Police',
    countryCode: 'GI',
    countryName: 'Gibraltar',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'The police force of Gibraltar, operational since 1830 under the name Gibraltar Police and granted the prefix “Royal” in 1992.',
    whatItIs:
      'The force states that it became operational in 1830 as the Gibraltar Police, and that the prefix "Royal" was conferred on 12 June 1992. It names the Gibraltar Police Authority in its own account of its organisation. Gibraltar is a British Overseas Territory with its own force rather than a district of a United Kingdom force, which is the distinction that puts it in this corpus as a separate system rather than as a UK entry.',
    jurisdictionNote: 'The territory of Gibraltar.',
    responsibilities: [
      'General policing across Gibraltar',
      'Criminal investigation',
      'Victim support',
      'Road traffic enforcement',
    ],
    oversightNote:
      'The force names the Gibraltar Police Authority in its own organisational account.',
    officialUrl: 'https://www.police.gi/',
    officialUrlSourceId: 'gi-royal-gibraltar-police-organisation',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The Gibraltar Police Act was not fetched. The force publishes superlative claims about its age relative to other forces; those are not published here.',
    ],
    sources: ['gi-royal-gibraltar-police-organisation'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'fiod',
    officialName: 'Fiscale Inlichtingen- en Opsporingsdienst',
    englishName: 'Fiscal Intelligence and Investigation Service',
    acronym: 'FIOD',
    countryCode: 'NL',
    countryName: 'Netherlands',
    countrySlug: 'netherlands',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'The criminal investigation service of the Dutch Ministry of Finance, investigating fraud rather than carrying out general policing.',
    whatItIs:
      'The FIOD states plainly that it is the investigation service of the Ministry of Finance, and that it opens investigations from fraud signals in order to gather evidence and bring suspects before a court. It matters for reading the Dutch system correctly: criminal investigation in the Netherlands is not carried out solely by the Politie. A specialist service attached to a finance ministry, with its own investigators, sits alongside the national police and works on a defined class of offence.',
    jurisdictionNote:
      'The Netherlands, defined by subject matter — fiscal, financial and economic crime and fraud — rather than by territory.',
    responsibilities: [
      'Criminal investigation of fraud',
      'Investigation of fiscal and financial offences',
      'Gathering evidence for prosecution',
    ],
    oversightNote: 'The service states that it belongs to the Ministry of Finance.',
    officialUrl: 'https://www.fiod.nl/',
    officialUrlSourceId: 'nl-fiod-what',
    relatedProfessions: ['detective'],
    relatedInstitutions: ['politie-nederland', 'koninklijke-marechaussee'],
    uncertainty: [
      'The service’s relationship to the Public Prosecution Service is not stated on the page read and is not published here.',
    ],
    sources: ['nl-fiod-what'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'bayerische-polizei',
    officialName: 'Bayerische Polizei',
    englishName: 'Bavarian Police',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    level: 'state',
    family: 'state-police',
    status: 'active',
    summary:
      'The police force of the German state of Bavaria — one of the sixteen Land forces that carry out everyday policing in Germany.',
    whatItIs:
      'The force states that the Bavarian State Ministry of the Interior is its supreme service authority, that it is structured into Polizeipräsidien, Polizeiinspektionen and in part Polizeistationen, and that it carries out both criminal prosecution and the averting of danger. Its presence in this corpus is the point the Bundespolizei entry already makes from the other side: general policing in Germany belongs to the Länder, and the Bundespolizei neither commands nor directs them. Bavaria is one of sixteen such forces, not a regional branch of a national one.',
    jurisdictionNote: 'The Free State of Bavaria.',
    responsibilities: [
      'General policing across Bavaria',
      'Criminal prosecution (Strafverfolgung)',
      'Averting of danger (Gefahrenabwehr)',
      'Traffic policing',
    ],
    oversightNote:
      'The Bavarian State Ministry of the Interior is named by the force as its supreme service authority (Oberste Dienstbehörde).',
    officialUrl: 'https://www.polizei.bayern.de/',
    officialUrlSourceId: 'de-bayerische-polizei-about',
    relatedInstitutionTypes: ['state-police'],
    relatedProfessions: ['patrol-officer'],
    relatedInstitutions: ['bundespolizei-deutschland', 'bundeskriminalamt', 'polizei-berlin'],
    uncertainty: [
      'The Bavarian Police Tasks Act (PAG) was not fetched, and no statutory claim rests on this record.',
    ],
    sources: ['de-bayerische-polizei-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'badan-narkotika-nasional',
    officialName: 'Badan Narkotika Nasional',
    englishName: 'National Narcotics Agency',
    acronym: 'BNN',
    countryCode: 'ID',
    countryName: 'Indonesia',
    countrySlug: 'indonesia',
    level: 'national',
    family: 'specialist-national-service',
    status: 'active',
    summary:
      'Indonesia’s national narcotics agency, led by a head who reports directly to the President and operating under the 2009 narcotics law.',
    whatItIs:
      'BNN states that it is led by a head responsible directly to the President, and that its legal basis is Law No. 35 of 2009 on Narcotics. The reporting line is what makes it worth listing beside Polri rather than inside it: a specialist agency answering to the head of state rather than through the national police is a different constitutional arrangement from a drugs squad. The agency also publishes an account of predecessor bodies from 1971 onwards, which is history rather than a statement about its present form.',
    jurisdictionNote:
      'Indonesia, defined by subject matter — narcotics — rather than by territory.',
    responsibilities: [
      'Prevention of narcotics misuse',
      'Enforcement against narcotics offences',
      'Community empowerment programmes',
      'Rehabilitation programmes',
    ],
    oversightNote: 'The agency states that its head is responsible directly to the President.',
    officialUrl: 'https://bnn.go.id/',
    officialUrlSourceId: 'id-bnn-profil',
    relatedInstitutions: ['polri'],
    uncertainty: [
      'Law No. 35 of 2009 was not fetched; the reference rests on the agency’s own citation of it.',
    ],
    sources: ['id-bnn-profil'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'uganda-police-force',
    officialName: 'Uganda Police Force',
    countryCode: 'UG',
    countryName: 'Uganda',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Uganda’s national police force, constitutionally mandated under the 1995 Constitution and tracing its formation to the Uganda Armed Constabulary of 1899.',
    whatItIs:
      'The force describes itself as constitutionally mandated under the 1995 Constitution, with the tasks of protecting life and property, preserving law and order, preventing and detecting crime, and maintaining internal security. It publishes its own account of its origins: formation as the Uganda Armed Constabulary in 1899, reorganisation as the Uganda Protectorate Police in 1906, and a passage from colonial instrument to national institution. A force that publishes that account of itself is describing a change in what it is for, not only in what it is called.',
    jurisdictionNote: 'The whole territory of Uganda.',
    responsibilities: [
      'Protecting life and property',
      'Preserving law and order',
      'Preventing and detecting crime',
      'Maintaining internal security',
    ],
    oversightNote:
      'The force states its constitutional mandate under the 1995 Constitution. The page read does not name a supervising ministry, and none is claimed.',
    officialUrl: 'https://upf.go.ug/',
    officialUrlSourceId: 'ug-police-history',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['national-police-service-kenya'],
    uncertainty: [
      'The 1995 Constitution of Uganda was not fetched; the constitutional description rests on the force’s own account of it.',
    ],
    sources: ['ug-police-history'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'zambia-police-service',
    officialName: 'Zambia Police Service',
    acronym: 'ZPS',
    countryCode: 'ZM',
    countryName: 'Zambia',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Zambia’s national police service, established under the Constitution and the Zambia Police Act, with command vested in an Inspector-General subject to the direction of the President.',
    whatItIs:
      'The service states that its establishment and functions are governed by the Constitution of Zambia and by the Zambia Police Act, Chapter 107 of the Laws of Zambia, and that the Inspector-General of Police, subject to the direction of the President, has overall command and control. It publishes the statutory sections it relies on rather than describing itself in general terms, which is unusual among the forces in this corpus and makes the chain of command legible without inference.',
    jurisdictionNote: 'The whole territory of Zambia.',
    responsibilities: [
      'General policing across Zambia',
      'Criminal investigation',
      'Maintenance of law and order',
    ],
    oversightNote:
      'Command is vested in the Inspector-General of Police, subject to the direction of the President, as the service states from the Zambia Police Act.',
    officialUrl: 'https://zambiapolice.gov.zm/',
    officialUrlSourceId: 'zm-police-about',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['south-african-police-service'],
    uncertainty: [
      'Neither the Constitution of Zambia nor Chapter 107 was fetched; both references rest on the service’s own citation of them.',
    ],
    sources: ['zm-police-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'royal-bhutan-police',
    officialName: 'Royal Bhutan Police',
    acronym: 'RBP',
    countryCode: 'BT',
    countryName: 'Bhutan',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Bhutan’s national police force, which publishes its mission as maintaining law and order, preventing crime and protecting life and property.',
    whatItIs:
      'The force publishes a vision of making Bhutan a safe place to live and work, and a mission of maintaining law and order, preventing crime, and protecting life and property. It also publishes a code of conduct that restricts political campaigning, participation in strikes or demonstrations, and proselytising on duty — a set of restrictions stated by the force about itself rather than inferred from general practice.',
    jurisdictionNote: 'The whole territory of Bhutan.',
    responsibilities: [
      'Maintaining law and order',
      'Prevention of crime',
      'Protection of life and property',
    ],
    officialUrl: 'https://rbp.gov.bt/',
    officialUrlSourceId: 'bt-royal-bhutan-police-home',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The force’s governing statute is not stated on the site read, and none is claimed here. No supervising ministry is named.',
    ],
    sources: ['bt-royal-bhutan-police-home'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'jamaica-constabulary-force',
    officialName: 'Jamaica Constabulary Force',
    acronym: 'JCF',
    countryCode: 'JM',
    countryName: 'Jamaica',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Jamaica’s national police force, which states a commitment to protecting lives and property, preventing crime and strengthening public confidence.',
    whatItIs:
      'The force publishes a statement of commitment to protecting lives and property, preventing crime, and strengthening public confidence through professional service, innovation and meaningful partnerships with the communities it serves. Public confidence appearing in a force’s own statement of purpose, beside crime prevention rather than after it, is the part worth recording: it is a claim about the relationship rather than about output.',
    jurisdictionNote: 'The whole territory of Jamaica.',
    responsibilities: [
      'General policing across Jamaica',
      'Prevention of crime',
      'Criminal investigation',
    ],
    officialUrl: 'https://jcf.gov.jm/',
    officialUrlSourceId: 'jm-jcf-home',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The Constabulary Force Act was not fetched, and no statutory claim rests on this record. No supervising ministry is named on the page read.',
    ],
    sources: ['jm-jcf-home'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'new-zealand-customs-service',
    officialName: 'New Zealand Customs Service',
    englishName: 'Te Mana Ārai o Aotearoa',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    countrySlug: 'new-zealand',
    level: 'national',
    family: 'border-or-coast-enforcement',
    status: 'active',
    summary:
      'New Zealand’s border service, responsible for customs enforcement and Crown revenue at the border, and separate from New Zealand Police.',
    whatItIs:
      'The service states that it provides border services that protect New Zealand and advance its economy, that it promotes international trade and collects Crown revenue, and that it enforces the law by identifying and seizing prohibited imports and exports. It publishes its Māori name, Te Mana Ārai o Aotearoa, with its own translation as "the authority that screens and protects New Zealand". It is listed separately from New Zealand Police because it is a separate body: border enforcement here is not a police function.',
    jurisdictionNote:
      'The New Zealand border and its ports of entry, by subject matter rather than by a bounded territory.',
    responsibilities: [
      'Customs enforcement at the border',
      'Collection of Crown revenue at the border',
      'Identification and seizure of prohibited imports and exports',
      'Facilitation of lawful trade and travel',
    ],
    oversightNote:
      'The page read does not name the service’s minister, and none is claimed here.',
    officialUrl: 'https://www.customs.govt.nz/',
    officialUrlSourceId: 'nz-customs-about',
    relatedInstitutionTypes: ['border-and-customs-authority'],
    relatedInstitutions: ['new-zealand-police'],
    uncertainty: [
      'The Customs and Excise Act was not fetched, and no statutory claim rests on this record.',
    ],
    sources: ['nz-customs-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'comite-permanent-de-controle-des-services-de-police',
    officialName: 'Comité permanent de contrôle des services de police',
    englishName: 'Standing Police Monitoring Committee',
    countryCode: 'BE',
    countryName: 'Belgium',
    countrySlug: 'belgium',
    level: 'national',
    family: 'police-governance-body',
    status: 'active',
    summary:
      'Belgium’s external oversight body for the police services — a body that supervises policing without being a police force.',
    whatItIs:
      'The committee describes itself as the external oversight body for the police services, and publishes its name in Dutch, French, German and English. It belongs in this corpus for the same reason Japan’s National Public Safety Commission and Finland’s National Police Board do: some of the most consequential institutions in a policing system do not police. Treating an oversight body as a police force, or leaving it out because it is not one, both misdescribe how the system is actually governed.',
    jurisdictionNote:
      'The Belgian police services, federal and local, as the subject of its oversight rather than a territory it polices.',
    responsibilities: [
      'External oversight of the police services',
      'Handling of complaints about police services',
      'Investigation of the functioning of the police services',
    ],
    oversightNote:
      'The page read does not state the committee’s governing statute or the body it reports to, and neither is claimed here.',
    officialUrl: 'https://comitep.be/',
    officialUrlSourceId: 'be-comite-p-home',
    relatedInstitutionTypes: ['independent-police-complaints-body'],
    relatedInstitutions: ['police-federale-belgique'],
    uncertainty: [
      'The law establishing the committee was not fetched. Its reporting relationship to the federal Parliament is not stated on the page read and is not published here.',
    ],
    sources: ['be-comite-p-home'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'politia-de-frontiera-romana',
    officialName: 'Poliția de Frontieră Română',
    englishName: 'Romanian Border Police',
    countryCode: 'RO',
    countryName: 'Romania',
    level: 'national',
    family: 'border-or-coast-enforcement',
    status: 'active',
    summary:
      'Romania’s specialised state institution for the surveillance and control of crossings of the state border.',
    whatItIs:
      'The institution states that it is the specialised institution of the state which deals with the surveillance and control of the crossing of the state border. The page describes a body defined by a function — the border and its crossings — rather than by a territory, which is why it is listed separately from the Romanian Police rather than as a part of it.',
    jurisdictionNote:
      'The Romanian state border and its crossing points, including the maritime border through its coastal component.',
    responsibilities: [
      'Surveillance of the state border',
      'Control at border crossing points',
      'Enforcement against cross-border offences',
    ],
    oversightNote:
      'The page read does not name the institution’s supervising ministry, and none is claimed here.',
    officialUrl: 'https://www.politiadefrontiera.ro/',
    officialUrlSourceId: 'ro-politia-de-frontiera-atributii',
    uncertainty: [
      'The page read on 10 October 2026 names no ordinance under which the institution is organised, and its legal basis was not read; an earlier reading had recorded a citation of Government Emergency Ordinance 104/2001 that the page no longer carries.',
    ],
    sources: ['ro-politia-de-frontiera-atributii'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-10-10',
    factsVerifiedOn: '2026-09-17',
  },
  {
    slug: 'trinidad-and-tobago-police-service',
    officialName: 'Trinidad and Tobago Police Service',
    acronym: 'TTPS',
    countryCode: 'TT',
    countryName: 'Trinidad and Tobago',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'The national police service of Trinidad and Tobago, covering both islands of the state.',
    whatItIs:
      'The service publishes a vision of making every place in Trinidad and Tobago safe, and a mission of providing, in partnership with citizens, for safe and secure communities through professional policing, focused leadership and consistent, high quality service. Partnership with citizens appearing inside the mission rather than beside it is the part worth recording, because it states what the service says it is for rather than what it says it does.',
    jurisdictionNote:
      'The whole territory of the Republic of Trinidad and Tobago, covering both islands.',
    responsibilities: [
      'General policing across both islands',
      'Criminal investigation',
      'Regulation of public marches and meetings under the permits it issues',
    ],
    officialUrl: 'https://ttps.gov.tt/',
    officialUrlSourceId: 'tt-ttps-about',
    relatedInstitutionTypes: ['national-police'],
    uncertainty: [
      'The Police Service Act was not fetched, and no statutory claim rests on this record. No supervising ministry is named on the page read.',
    ],
    sources: ['tt-ttps-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },

  /* ==================================================================== */
  /* Wave 64 — candidate recovery                                         */
  /* ==================================================================== */
  /*
   * One institution, from sixty-four retries of candidates that failed in Wave 57. The retry
   * set excluded every HTTP 403: a bot wall is a refusal, not a transient failure, and retrying
   * one is hammering it.
   *
   * What recovered was not what was expected. The failures that looked transient — twenty-five
   * connection errors and timeouts — almost all failed again, which says they were never
   * transient. The one that worked was a path that had moved: the service's own host did not
   * answer, and the government portal carries a page about it that quotes the establishing Act.
   */
  {
    slug: 'botswana-police-service',
    officialName: 'Botswana Police Service',
    acronym: 'BPS',
    countryCode: 'BW',
    countryName: 'Botswana',
    level: 'national',
    family: 'national-police',
    status: 'active',
    summary:
      'Botswana’s national police service, established by Act of Parliament, with a statutory mandate the government quotes in full rather than summarises.',
    whatItIs:
      'The Government of Botswana states that the service is established by an Act of Parliament under Section 6 of the Police Act, Cap. 21:01, and then quotes what that Act requires of it: to be employed throughout Botswana to protect life and property, prevent and detect crime, repress internal disturbances, maintain security and public tranquility, apprehend offenders, bring offenders to justice, enforce the written laws with which it is directly charged, and generally maintain peace. Publishing the statutory wording rather than a paraphrase is unusual among the bodies in this corpus, and it is why this record can state the mandate in the terms the law uses.',
    jurisdictionNote:
      'The whole territory of Botswana, which is the extent the quoted statutory mandate names.',
    responsibilities: [
      'Protecting life and property',
      'Preventing and detecting crime',
      'Maintaining security and public order',
      'Apprehending offenders and bringing them to justice',
      'Enforcing the written laws with which the service is directly charged',
    ],
    oversightNote:
      'The page read does not name a supervising ministry, and none is claimed here. The statutory basis it does name is Section 6 of the Police Act, Cap. 21:01.',
    officialUrl: 'https://www.gov.bw/ministries/botswana-police-service',
    officialUrlSourceId: 'bw-police-gov',
    relatedInstitutionTypes: ['national-police'],
    relatedInstitutions: ['south-african-police-service', 'zambia-police-service'],
    uncertainty: [
      'The Police Act, Cap. 21:01 was not fetched. The section number and the quoted wording rest on the government’s own citation of them.',
      'The service publishes no website of its own that could be verified — the only presence the government page offers is a social profile, which this platform does not treat as an official destination.',
    ],
    sources: ['bw-police-gov'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-17',
    factsVerifiedOn: '2026-09-17',
  },
];

export const PUBLISHED_POLICE_INSTITUTIONS: readonly PoliceInstitution[] =
  POLICE_INSTITUTIONS.filter((institution) => institution.contentStatus === 'published');

/**
 * The records that become canonical pages at /police-organisations/{slug}.
 *
 * `fact-checked` is the claim a canonical page makes on the reader's behalf, and a named
 * institution additionally has to be CURRENT to be presented as one. A `historical`,
 * `renamed`, `merged` or `replaced` record therefore never reaches this list through this
 * predicate alone — those states get their own presentation when the first such record
 * exists, and until then a body whose status is unresolved simply does not get a page.
 */
export const ROUTED_POLICE_INSTITUTIONS: readonly PoliceInstitution[] =
  PUBLISHED_POLICE_INSTITUTIONS.filter(
    (institution) => institution.review === 'fact-checked' && institution.status === 'active',
  );

export function getPoliceInstitution(slug: string): PoliceInstitution | undefined {
  return ROUTED_POLICE_INSTITUTIONS.find((institution) => institution.slug === slug);
}

/** Canonical path for a routed police institution. */
export function policeInstitutionPath(institution: PoliceInstitution): string {
  return `/police-organisations/${institution.slug}`;
}

/** The systems represented, in the order a reader meets them on the hub. */
export function policeInstitutionsByCountry(): {
  countryCode: string;
  countryName: string;
  countrySlug?: string;
  institutions: PoliceInstitution[];
}[] {
  const groups = new Map<string, PoliceInstitution[]>();
  for (const institution of ROUTED_POLICE_INSTITUTIONS) {
    const existing = groups.get(institution.countryCode);
    if (existing) existing.push(institution);
    else groups.set(institution.countryCode, [institution]);
  }

  return [...groups.entries()]
    .map(([countryCode, institutions]) => ({
      countryCode,
      countryName: institutions[0]!.countryName,
      countrySlug: institutions[0]!.countrySlug,
      institutions,
    }))
    .sort((a, b) => a.countryName.localeCompare(b.countryName, 'en'));
}
