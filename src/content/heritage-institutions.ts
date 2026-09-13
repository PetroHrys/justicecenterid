import type { HeritageInstitution } from './types';

/**
 * Police museums, archives and collections — real institutions, verified on their own pages.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS SEPARATE FROM /police-organisations
 * ---------------------------------------------------------------------------
 * A police museum is not a police force. It has a different operator (sometimes not the police
 * at all), a different relationship to the public, and a different failure mode: an institution
 * page that is wrong about a force misdescribes an institution, while a museum page that is
 * wrong sends someone to a closed building.
 *
 * ---------------------------------------------------------------------------
 * THE THREE RULES
 * ---------------------------------------------------------------------------
 * 1. **No fake museums.** Every entry was confirmed on the institution's own page or on an
 *    official government page about it, on 2026-09-13. Several plausible candidates were
 *    dropped because the only evidence was a search snippet.
 *
 * 2. **No visitor information.** No opening hours, no admission prices, no "must-see", no
 *    ticket link of any kind. Those change without notice and this platform has no freshness
 *    architecture that could keep them true — and the moment a heritage page carries a ticket
 *    link it has stopped being editorial. `accessNote` states only what an official page says
 *    about access, and it carries the date it was read.
 *
 * 3. **No image.** Not one. The Guardia Civil's photographic centre holds more than 200,000
 *    historical photographs and publishes no statement of reuse rights, which makes it a
 *    perfect illustration of the rule rather than an exception to it: a magnificent archive
 *    that this platform may describe and may not reproduce.
 *
 * ---------------------------------------------------------------------------
 * THE FINDING THAT SURPRISED THE RESEARCH
 * ---------------------------------------------------------------------------
 * Who runs a police museum has three different answers in thirteen institutions. The RCMP
 * Heritage Centre is, in the Government of Canada's words, "a non-profit organization, not
 * owned, operated, or funded by the RCMP". Denmark's Politimuseet was transferred TO the
 * national police in 2013. Finland's is part of a police university college. `operatorKind`
 * exists because that difference is invisible from the name and matters to anyone asking whose
 * account of a police force's history they are reading.
 */
export const HERITAGE_INSTITUTIONS: readonly HeritageInstitution[] = [
  {
    slug: 'muzeum-policie-ceske-republiky',
    officialName: 'Muzeum Policie České republiky',
    englishName: 'Museum of the Police of the Czech Republic',
    countryCode: 'CZ',
    countryName: 'Czechia',
    countrySlug: 'czechia',
    kind: 'museum',
    operatorKind: 'government-body',
    operator:
      'Ministerstvo vnitra ČR (the interior ministry has overseen the building since 1960)',
    summary:
      'A museum of the security forces of the Czech lands, opened to the public in April 1991 in a Prague complex founded by Charles IV in 1350.',
    whatItPreserves:
      'The permanent exhibition documents the history, development and activity of the security forces — "historii, vývoj a činnost bezpečnostních sborů" — across former Czechoslovakia and the Czech Republic, including criminology and notable criminal cases, the traffic and aviation services, the border and foreign police, and the former state-security apparatus.',
    scopeNote:
      'Security forces on the territory of the state, with material reaching back to the late eighteenth century. The decision to establish the museum was taken in 1990; the exhibition opened on 12 April 1991.',
    location: 'Prague',
    relatedInstitutions: ['policie-ceske-republiky'],
    officialUrl: 'https://www.muzeumpolicie.cz/',
    officialUrlSourceId: 'cz-muzeum-policie-historie',
    uncertainty: [
      'Opening hours and admission are published by the museum and are deliberately not reproduced here.',
      'How the museum treats the former state-security apparatus — a politically weighty question in Czechia — was NOT established beyond the fact that the exhibition covers it.',
    ],
    sources: ['cz-muzeum-policie-historie'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'garda-museum-dublin-castle',
    officialName: 'The Garda Museum',
    countryCode: 'IE',
    countryName: 'Ireland',
    countrySlug: 'ireland',
    kind: 'museum',
    operatorKind: 'police-service',
    operator: 'An Garda Síochána',
    summary:
      'The museum and archives of An Garda Síochána, in the Treasury Building at Dublin Castle — and, as at September 2026, closed to the public.',
    whatItPreserves:
      'An exhibition on the history of An Garda Síochána and on policing in Ireland before 1922, with photographs, documents and a police library. The archives hold material supporting police-related research; formal records are kept separately at the Garda National Repository under statutory record-management requirements.',
    scopeNote:
      'Irish policing across the nineteenth and twentieth centuries, including the forces that preceded the Garda Síochána. The museum sits in the building where the transfer of Dublin Castle took place in 1922.',
    location: 'Dublin',
    accessNote:
      'As stated by the force and read on 2026-09-13: the museum closed to the public on 15 June 2026 for the six-month duration of Ireland’s EU Presidency, and the force states "We look forward to welcoming visitors back to The Garda Museum in January 2027". Access should be checked with the museum rather than assumed from this page.',
    relatedInstitutions: ['an-garda-siochana'],
    officialUrl:
      'https://www.garda.ie/en/about-us/our-history/the-garda-museum-at-dublin-castle/',
    officialUrlSourceId: 'ie-garda-museum-dublin-castle',
    uncertainty: [
      'The closure is time-bound and was read on one date. Nothing here establishes that the museum has reopened, or that it has not.',
      'The relationship between the museum’s archives and the Garda National Repository is stated only at the level the source gives it.',
    ],
    sources: ['ie-garda-museum-dublin-castle'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'new-zealand-police-museum',
    officialName: 'New Zealand Police Museum',
    countryCode: 'NZ',
    countryName: 'New Zealand',
    countrySlug: 'new-zealand',
    kind: 'museum',
    operatorKind: 'police-service',
    operator: 'New Zealand Police',
    summary:
      'A museum on the campus of the Royal New Zealand Police College, whose collection dates from 1908 — older than most of the forces whose museums appear here.',
    whatItPreserves:
      'The museum "houses and exhibits a large collection of New Zealand Police cultural property and criminal cases".',
    scopeNote:
      'New Zealand policing, with a collection established in 1908. That date makes the collection itself a historical object: it was assembled while much of what it holds was current equipment.',
    location: 'Porirua',
    relatedInstitutions: ['new-zealand-police'],
    officialUrl: 'https://www.police.govt.nz/about-us/history-museum/museum',
    officialUrlSourceId: 'nz-police-museum-about',
    uncertainty: [
      'Opening hours and admission arrangements are published by the museum and are deliberately not reproduced here.',
      'The claim, widely repeated elsewhere, that the collection was modelled on a Scotland Yard collection was NOT verified from an official source and is not made here.',
    ],
    sources: ['nz-police-museum-about'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'national-law-enforcement-museum',
    officialName: 'National Law Enforcement Museum',
    countryCode: 'US',
    countryName: 'United States',
    countrySlug: 'united-states',
    kind: 'museum',
    operatorKind: 'independent-non-profit',
    operator: 'National Law Enforcement Officers Memorial Fund',
    summary:
      'A museum of American law enforcement operated by a memorial fund rather than by any police agency, holding more than 25,000 objects spanning over 300 years.',
    whatItPreserves:
      'By its own account, "more than 25,000 objects which span over 300 years of American law enforcement history" — photographs, letters, handwritten blotters, uniforms, handcuffs and radios among them. The collection is "available to borrow for exhibitions at qualifying institutions" and "accessible for research and study by appointment".',
    scopeNote:
      'American law enforcement broadly, across roughly three centuries. In a country with around 17,500 separately governed agencies, a single national museum is necessarily a selection rather than a survey.',
    location: 'Washington, D.C.',
    relatedInstitutions: ['united-states-marshals-service', 'new-york-city-police-department'],
    officialUrl: 'https://nleomf.org/museum/',
    officialUrlSourceId: 'us-nleomf-museum-collections',
    uncertainty: [
      'The object count and the 300-year span are the museum’s own figures and were not independently verified.',
      'How the collection was selected, and whose law enforcement it represents, is not established by the source read.',
    ],
    sources: ['us-nleomf-museum-collections', 'us-bjs-csllea-2018'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'polizeihistorische-sammlung-berlin',
    officialName: 'Polizeihistorische Sammlung',
    englishName: 'Police History Collection, Berlin',
    countryCode: 'DE',
    countryName: 'Germany',
    countrySlug: 'germany',
    kind: 'collection',
    operatorKind: 'police-service',
    operator: 'Polizei Berlin, at the Polizeiakademie',
    summary:
      'A publicly accessible collection inside the Berlin police academy — a museum in function, a Sammlung in name, and archival as well as exhibitional in what it holds.',
    whatItPreserves:
      'Uniforms, weapons and working tools of the police alongside material from criminal cases, covering "den polizeilichen Arbeitsalltag in Vergangenheit und Gegenwart". It also maintains archival documents, a reference library and photographs.',
    scopeNote:
      'The policing of Berlin. Because Berlin is a city-state, the collection is simultaneously that of a city force and of a German Land force.',
    location: 'Berlin',
    accessNote:
      'The collection describes itself as "öffentlich zugänglich für Jung und Alt" — publicly accessible to young and old — with visits possible alone or in guided groups. Read on 2026-09-13; no hours are reproduced here.',
    relatedInstitutions: ['polizei-berlin'],
    officialUrl: 'https://www.berlin.de/polizei/verschiedenes/polizeihistorische-sammlung/',
    officialUrlSourceId: 'de-polizeihistorische-sammlung-berlin',
    uncertainty: [
      'Nothing here establishes what the other fifteen Länder hold or whether they hold anything comparable.',
      'How the collection treats the Berlin police of the National Socialist period and of divided Berlin was NOT established.',
    ],
    sources: ['de-polizeihistorische-sammlung-berlin'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'victoria-police-museum',
    officialName: 'Victoria Police Museum',
    countryCode: 'AU',
    countryName: 'Australia',
    countrySlug: 'australia',
    kind: 'museum',
    operatorKind: 'police-service',
    operator: 'Victoria Police',
    summary:
      'The museum of an Australian state force, holding more than 300 objects including what it describes as Australia’s largest collection of Kelly Gang armour.',
    whatItPreserves:
      '"300+ historical police objects, including: Australia’s largest collection of Kelly Gang armour", together with police uniforms, equipment, forensic evidence and technology.',
    scopeNote:
      'Policing in the state of Victoria. It holds nothing about the Commonwealth AFP or about any other Australian state.',
    location: 'Docklands, Melbourne',
    accessNote:
      'The force states "Entry is free." Read on 2026-09-13; no hours are reproduced here.',
    relatedInstitutions: ['victoria-police'],
    officialUrl: 'https://www.police.vic.gov.au/victoria-police-museum',
    officialUrlSourceId: 'au-victoria-police-museum',
    uncertainty: [
      'The claim that the Kelly Gang armour collection is Australia’s largest is the museum’s own and was not independently verified.',
      'How the museum presents the Kelly Gang — a contested subject in Australian public history — is not established by the source read.',
    ],
    sources: ['au-victoria-police-museum'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'rcmp-heritage-centre',
    officialName: 'RCMP Heritage Centre',
    countryCode: 'CA',
    countryName: 'Canada',
    countrySlug: 'canada',
    kind: 'museum',
    operatorKind: 'independent-non-profit',
    operator:
      'An independent non-profit organisation — in the Government of Canada’s words, "not owned, operated, or funded by the RCMP"',
    summary:
      'The heritage centre of Canada’s federal police, on the grounds of the RCMP Academy in Regina — and independent of the force whose history it holds.',
    whatItPreserves:
      'The collection of the former RCMP regimental museum, on the grounds of the Academy where the Force trains. The Government describes the Centre’s vision as "a place of discovery, exploration, reflection, and reconciliation".',
    scopeNote:
      'The history of the Royal Canadian Mounted Police. As part of a transition to national-museum status announced in March 2025, the Government states that "the museum will work to better reflect the full breadth of the RCMP’s history, including its complex relationship with Indigenous Peoples and its evolving role in reconciliation efforts".',
    location: 'Regina, Saskatchewan',
    relatedInstitutions: ['royal-canadian-mounted-police'],
    uncertainty: [
      'The transition to a national museum is a stated intention as at March 2025. Nothing here establishes that it has been completed.',
      'No official URL is published: the Centre’s own site was not read, and the entry rests on a Government of Canada release about it.',
      'The Centre’s visitor and student figures are its own, quoted in the release, and are not republished here as current.',
    ],
    sources: ['ca-rcmp-heritage-centre-national-museum'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'politimuseet',
    officialName: 'Politimuseet',
    englishName: 'The Police Museum, Denmark',
    countryCode: 'DK',
    countryName: 'Denmark',
    countrySlug: 'denmark',
    kind: 'museum',
    operatorKind: 'police-service',
    operator: 'Rigspolitiet (the Danish National Police), since 2013',
    summary:
      'A collection begun in 1904 in two damp cellar rooms of the Copenhagen courthouse, which became a state museum of the national police in 2013.',
    whatItPreserves:
      'Danish police history, in a converted police station of 1883. The museum states its own origin: in 1904 politiinspektør Henrik Madsen made "to fugtige kælderrum i Domhuset" available for a criminal collection.',
    scopeNote:
      'Danish policing. The institution reopened as Politihistorisk Museum in 1993 in the former Station 6 on Fælledvej, filled the whole building in 1998, and in 2013 an extraordinary general assembly transferred it to Rigspolitiet, making it "et egentligt etatsmuseum".',
    location: 'Nørrebro, Copenhagen',
    relatedInstitutions: ['dansk-politi'],
    officialUrl: 'https://politi.dk/om-politiet/politimuseet',
    officialUrlSourceId: 'dk-politimuseet-historie',
    uncertainty: [
      'Opening hours and admission are published by the museum and are deliberately not reproduced here.',
      'What changed in practice when the museum became a state museum in 2013 is NOT established beyond the transfer itself.',
    ],
    sources: ['dk-politimuseet-historie'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'museo-de-la-guardia-civil',
    officialName: 'Museo de la Guardia Civil',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    kind: 'museum',
    operatorKind: 'police-service',
    operator: 'Dirección General de la Guardia Civil',
    summary:
      'The museum of Spain’s military-status security force, at its own headquarters in Madrid, inaugurated in October 1982.',
    whatItPreserves:
      'In the Corps’ own words, it is "una institución sin ánimo de lucro, permanente y al servicio de la sociedad, que investiga, colecciona, conserva, interpreta y exhibe el patrimonio material e inmaterial" of the Guardia Civil.',
    scopeNote:
      'The Guardia Civil from its creation to the present. It holds nothing about the Policía Nacional or the autonomous-community forces, which are separately constituted.',
    location: 'Madrid',
    relatedInstitutions: ['guardia-civil'],
    officialUrl: 'https://web.guardiacivil.es/es/institucional/conocenos/museoguacivil/',
    officialUrlSourceId: 'es-museo-guardia-civil',
    uncertainty: [
      'The size and composition of the collection were NOT established from the page read.',
      'How the museum presents the Corps’ role in the twentieth century is not established by the source.',
    ],
    sources: ['es-museo-guardia-civil'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'centro-de-fotografia-historica-guardia-civil',
    officialName: 'Centro de Fotografía Histórica de la Guardia Civil',
    countryCode: 'ES',
    countryName: 'Spain',
    countrySlug: 'spain',
    kind: 'photographic-archive',
    operatorKind: 'police-service',
    operator: 'Dirección General de la Guardia Civil',
    summary:
      'More than 200,000 historical photographs, the oldest from 1857 — and not one of them reproducible here, because the archive publishes no statement of reuse rights.',
    whatItPreserves:
      'A documentary and graphic collection assembled from publications, public records, Guardia Civil units, private collections and members of the public. Sixteen thousand images have been digitised. The oldest the centre holds dates from 1857.',
    scopeNote:
      'The Guardia Civil in photographs, from 1857. The centre states its purpose as building "un fondo documental y gráfico de la Guardia Civil, para ponerlo a disposición de investigadores y del público en general".',
    location: 'Burgos',
    accessNote:
      'The centre states that the collection is for researchers and the general public. Read on 2026-09-13. Availability for VIEWING is not a licence for REUSE, and the page states nothing about reuse.',
    relatedInstitutions: ['guardia-civil'],
    officialUrl:
      'https://web.guardiacivil.es/es/institucional/conocenos/museoguacivil/centro_fotografia_historica/',
    officialUrlSourceId: 'es-centro-fotografia-historica-guardia-civil',
    uncertainty: [
      'NO REUSE RIGHTS ARE STATED anywhere on the page read. Nothing from this holding is reproduced on this platform, and nothing may be until a licence is established.',
      'The provenance of individual images — a collection assembled partly from private donations — is not established for any of them.',
    ],
    sources: ['es-centro-fotografia-historica-guardia-civil'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'polismuseet',
    officialName: 'Polismuseet',
    englishName: 'The Police Museum, Sweden',
    countryCode: 'SE',
    countryName: 'Sweden',
    countrySlug: 'sweden',
    kind: 'museum',
    operatorKind: 'police-service',
    operator: 'Polismyndigheten — the museum states "Vi är en del av polisen"',
    summary:
      'A museum that began as a study collection for police officers, which is why so much of what it holds came out of old investigations rather than out of a curator’s choice.',
    whatItPreserves:
      'More than 10,000 objects and around 6,000 photographs, divided between material from criminal investigations — "förfalskning av pengar och konst, stöld, bedrägeri, mord och andra våldsbrott" — and police equipment. Some objects are several hundred years old.',
    scopeNote:
      'Swedish policing and criminal history. Its mandate is to "förvalta polisens kulturarv genom att utveckla, vårda och tillgängliggöra Polismuseets samlingar", and it states that it conveys knowledge of police work especially to children and young people.',
    location: 'Stockholm',
    relatedInstitutions: ['polismyndigheten'],
    officialUrl: 'https://polismuseet.se/',
    officialUrlSourceId: 'se-polismuseet-om',
    uncertainty: [
      'What the museum does about the privacy and dignity of people whose cases produced the investigative material is NOT established.',
      'Opening hours and admission are published by the museum and are deliberately not reproduced here.',
    ],
    sources: ['se-polismuseet-om', 'se-polismuseet-samlingar'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'poliisimuseo',
    officialName: 'Poliisimuseo',
    englishName: 'Police Museum, Finland',
    countryCode: 'FI',
    countryName: 'Finland',
    countrySlug: 'finland',
    kind: 'museum',
    operatorKind: 'training-institution',
    operator: 'The Police University College of Finland',
    summary:
      'A police museum that belongs to a police university college rather than to a police force — and the largest photographic holding in this registry, at 142,000 images.',
    whatItPreserves:
      'Approximately 24,000 objects, 142,000 photographs, 4,000 films or multimedia presentations and 2,500 books.',
    scopeNote:
      'Finnish policing. The museum was established in 2004 and opened in its own facilities in 2008, in the College’s premises in the Hervanta district of Tampere.',
    location: 'Tampere',
    accessNote:
      'The museum states that it is "open to the public without an admission fee". Read on 2026-09-13.',
    relatedInstitutions: ['poliisihallitus'],
    officialUrl: 'https://poliisimuseo.fi/',
    officialUrlSourceId: 'fi-poliisimuseo-in-brief',
    uncertainty: [
      'Nothing here establishes whether any of the 142,000 photographs may be reproduced. No reuse statement was read.',
      'How belonging to a training institution shapes what the museum collects or how it interprets is NOT established.',
    ],
    sources: ['fi-poliisimuseo-in-brief'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
  {
    slug: 'the-national-archives-police-records',
    officialName: 'The National Archives',
    countryCode: 'GB',
    countryName: 'United Kingdom',
    kind: 'archive',
    operatorKind: 'government-body',
    operator: 'The National Archives (United Kingdom)',
    summary:
      'The national archive of the United Kingdom — which holds police records for four forces only, and says so plainly. Records of local forces are not public records at all.',
    whatItPreserves:
      'Police records for the Metropolitan Police, the Royal Irish Constabulary, the Palestine Police and the transport police. For the transport police it holds administrative records but not records of its investigation of crime.',
    scopeNote:
      'The most useful thing this archive publishes about police records is what it does NOT hold: "Surviving records of local police forces are not public records and are held either by local archives or the respective police force itself." A researcher who assumes a national archive holds the national police record will look in the wrong place for almost every British force.',
    location: 'Kew, London',
    relatedInstitutions: ['british-transport-police'],
    officialUrl:
      'https://www.nationalarchives.gov.uk/help-with-your-research/research-guides/police/',
    officialUrlSourceId: 'tna-police-records',
    uncertainty: [
      'Which local archive holds which force’s records is NOT established here, and the answer differs force by force.',
      'The archive notes that not all police staff records have survived; how much has been lost is not established.',
    ],
    sources: ['tna-police-records'],
    contentStatus: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
];

export const PUBLISHED_HERITAGE_INSTITUTIONS: readonly HeritageInstitution[] =
  HERITAGE_INSTITUTIONS.filter((h) => h.contentStatus === 'published');

export const ROUTED_HERITAGE_INSTITUTIONS: readonly HeritageInstitution[] =
  PUBLISHED_HERITAGE_INSTITUTIONS.filter((h) => h.review === 'fact-checked');

export function getHeritageInstitution(slug: string): HeritageInstitution | undefined {
  return ROUTED_HERITAGE_INSTITUTIONS.find((h) => h.slug === slug);
}

export function heritageInstitutionPath(institution: HeritageInstitution): string {
  return `/police-heritage/${institution.slug}`;
}

/** Grouped by what kind of body keeps the material — the finding worth surfacing on the hub. */
export function heritageInstitutionsByOperator(): {
  operatorKind: HeritageInstitution['operatorKind'];
  institutions: HeritageInstitution[];
}[] {
  const order: HeritageInstitution['operatorKind'][] = [
    'police-service',
    'government-body',
    'training-institution',
    'independent-non-profit',
    'status-not-established',
  ];
  return order
    .map((operatorKind) => ({
      operatorKind,
      institutions: ROUTED_HERITAGE_INSTITUTIONS.filter((h) => h.operatorKind === operatorKind),
    }))
    .filter((group) => group.institutions.length > 0);
}
