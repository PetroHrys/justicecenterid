import type { TimelineEntry } from './types';

/**
 * A *selected* set of institutional milestones, not a chronology.
 *
 * Every entry requires at least one source whose URL was individually verified. The list is
 * short because verification, not ambition, sets its length — and because a timeline that
 * grows faster than its sourcing is how invented dates enter a reference site.
 *
 * The current selection is weighted towards European and international instruments. That is
 * a limitation of what we have verified so far, not a claim about where the relevant history
 * lies, and it is stated on the timeline page itself.
 */
export const TIMELINE: readonly TimelineEntry[] = [
  {
    id: 'magna-carta-1215',
    year: 1215,
    displayDate: '1215',
    title: 'Magna Carta agreed in England',
    description:
      'King John agreed the charter later known as Magna Carta, setting out limits on royal authority in response to demands from rebel barons.',
    region: 'England',
    significance:
      'Frequently cited as an early written constraint on a ruler’s power. Its long-term significance comes substantially from how later generations reinterpreted it rather than from what it originally achieved.',
    claimType: 'fact',
    sources: ['tna-magna-carta', 'loc-magna-carta'],
    uncertainty:
      'The 1215 charter was annulled shortly after it was agreed and was reissued in altered forms afterwards. Popular accounts frequently conflate the 1215 text with later versions, and attribute to it protections it did not contain.',
  },
  {
    id: 'magna-carta-1297',
    year: 1297,
    displayDate: '1297',
    title: 'Magna Carta confirmed and entered on the statute roll',
    description:
      'The confirmation of Magna Carta in 1297 is the version that entered the statute book of England. Clauses from this text remain in force in England and Wales.',
    region: 'England',
    significance:
      'Shows that the document with continuing legal effect is the 1297 confirmation rather than the 1215 charter — a distinction routinely lost in general accounts.',
    claimType: 'fact',
    sources: ['magna-carta-1297'],
  },
  {
    id: 'metropolitan-police-act-1829',
    year: 1829,
    displayDate: '1829',
    title: 'Metropolitan Police Act creates a permanent force for London',
    description:
      'The Metropolitan Police Act 1829 established a full-time, centrally organised, publicly funded police force for the Metropolitan area of London.',
    region: 'England',
    significance:
      'A documented example of the shift from part-time community obligation and private arrangement towards permanent salaried policing. It applied to the area it named and did not create the wider pattern it illustrates.',
    claimType: 'fact',
    sources: ['met-police-act-1829'],
    uncertainty:
      'This platform does not describe any force as "the first modern police force". Which institution qualifies depends entirely on the definition used, and the answer is contested between historians.',
  },
  {
    id: 'udhr-1948',
    year: 1948,
    displayDate: '10 December 1948',
    title: 'Universal Declaration of Human Rights adopted',
    description:
      'The United Nations General Assembly adopted the Universal Declaration of Human Rights, which declares equality before the law, the right to an effective remedy, the right to a fair and public hearing by an independent and impartial tribunal, and the presumption of innocence.',
    region: 'International',
    significance:
      'Established a shared vocabulary for justice standards across very different legal systems. A declaration of principle rather than a binding treaty.',
    claimType: 'fact',
    sources: ['udhr'],
  },
  {
    id: 'iccpr-1966',
    year: 1966,
    displayDate: '16 December 1966',
    title: 'International Covenant on Civil and Political Rights adopted',
    description:
      'The United Nations General Assembly adopted the International Covenant on Civil and Political Rights, converting several of the Declaration’s principles into treaty obligations, including the Article 14 fair-trial guarantees.',
    region: 'International',
    significance:
      'Moved fair-trial standards from declared principle to binding obligation for states that ratified it. Registered in the United Nations Treaty Series on 23 March 1976.',
    claimType: 'fact',
    sources: ['iccpr'],
    uncertainty:
      'Two dates circulate for this instrument and are often reported interchangeably. They mark different steps rather than a disagreement between sources: the Covenant was adopted by General Assembly resolution 2200A (XXI) on 16 December 1966 and opened for signature on 19 December 1966, which is the date recorded in the United Nations Treaty Series volume cited here.',
  },
  {
    id: 'rome-statute-1998',
    year: 1998,
    displayDate: '1998',
    title: 'Rome Statute of the International Criminal Court adopted',
    description:
      'The Rome Statute established the International Criminal Court as a permanent court with jurisdiction over defined international crimes, complementary to national jurisdictions rather than superior to them.',
    region: 'International',
    significance:
      'Created a standing international criminal jurisdiction, on the express basis that it acts only where national systems are unwilling or unable to do so.',
    claimType: 'fact',
    sources: ['rome-statute'],
  },
  {
    id: 'mandela-rules-2015',
    year: 2015,
    displayDate: '2015',
    title: 'Nelson Mandela Rules adopted',
    description:
      'The United Nations Standard Minimum Rules for the Treatment of Prisoners were revised and adopted as the Nelson Mandela Rules, setting minimum standards for the treatment of people in detention and providing for regular inspection of prisons by bodies independent of the prison administration.',
    region: 'International',
    significance:
      'The current international reference standard for detention conditions, and the basis on which independent prison inspection is expected rather than optional.',
    claimType: 'fact',
    sources: ['mandela-rules'],
  },
  /* ==================================================================== */
  /* Wave 80 — the corpus already held a timeline, scattered             */
  /* ==================================================================== */
  /*
   * Thirty-five dossiers deferred their `timeline` module, and every deferral said the same
   * thing in its own words. France: "The two dated facts established in this pilot … are not a
   * timeline, and padding them out with dates recalled rather than sourced is the
   * decorative-timeline failure the standards warn against." Germany, Japan and the Netherlands
   * say it about their own two or three dates.
   *
   * Every one of those statements is true, and together they were pointing at the wrong
   * conclusion. Two dates are not a country timeline. But the same two dates, and the eighty
   * others like them sitting in other dossiers, are a corpus timeline — and this platform already
   * had the page for one, carrying seven entries and an admission on its face that the selection
   * "is weighted towards European and international instruments".
   *
   * So nothing here is new research and nothing here is a new claim. Every entry restates a dated
   * fact already published in a country page, citing the same source that page cites, each of them
   * read directly and recorded as content-confirmed. The rule the timeline page states — "Every
   * entry below required a source whose URL we opened and confirmed" — is satisfied by the corpus
   * rather than by a fresh round of fetching.
   *
   * WHAT IS DELIBERATELY NOT HERE. No entry says "first", "modern", "the beginning of" or
   * "paved the way". The existing Metropolitan Police entry carries this platform's standing
   * refusal — "This platform does not describe any force as 'the first modern police force'" —
   * and the same discipline governs every addition. A date on which a statute was enacted is a
   * fact; a date on which an era began is an argument.
   *
   * AND WHAT THE SELECTION IS NOT. It is not a chronology and it is not balanced. Countries with
   * more dated statutes in this corpus contribute more entries, which reflects where the reading
   * has gone rather than where the history is.
   */
  {
    id: 'habeas-corpus-act-1679',
    year: 1679,
    displayDate: '1679',
    title: 'Habeas Corpus Act passed in England',
    description:
      'The Habeas Corpus Act 1679 — "An Act for the better secureing the Liberty of the Subject and for Prevention of Imprisonments beyond the Seas" — set out procedure for testing the lawfulness of a person’s detention before a court.',
    region: 'England',
    significance:
      'A statutory procedure for challenging detention, enacted long before the constitutional documents that later borrowed the idea. It regulated an existing writ rather than inventing the remedy.',
    claimType: 'fact',
    sources: ['uk-habeas-corpus-act-1679'],
    uncertainty:
      'The writ of habeas corpus predates this Act. The statute made its procedure enforceable; it did not create the remedy, and describing it as the origin of the right would misstate what the text does.',
  },
  {
    id: 'us-bill-of-rights-1791',
    year: 1791,
    displayDate: '15 December 1791',
    title: 'The first ten amendments to the United States Constitution take effect',
    description:
      'The Bill of Rights — Amendments I to X — entered into force, including the criminal-procedure guarantees of the Fourth, Fifth, Sixth and Eighth Amendments, and the Tenth Amendment’s reservation to the States of powers not delegated to the United States.',
    region: 'United States',
    significance:
      'The Tenth Amendment is the provision that makes American policing what it is: the reservation of undelegated powers to the States is why there is no national police force and why most criminal law is state law.',
    claimType: 'fact',
    sources: ['us-bill-of-rights', 'us-const-amend-10'],
  },
  {
    id: 'norway-constitution-1814',
    year: 1814,
    displayDate: '1814',
    title: 'Constitution of the Kingdom of Norway adopted',
    description:
      'The Kongeriket Norges Grunnlov was adopted, and remains the constitution in force, amended.',
    region: 'Norway',
    significance:
      'One of the oldest constitutions still operating. Its continuity is a fact about this document; it is not evidence about the continuity of any institution the document describes.',
    claimType: 'fact',
    sources: ['no-constitution'],
  },
  {
    id: 'canada-confederation-1867',
    year: 1867,
    displayDate: '1 July 1867',
    title: 'Constitution Act, 1867 divides legislative authority in Canada',
    description:
      'The Constitution Act, 1867 distributed legislative authority between the federal Parliament and the provinces, including the division that gives Parliament the criminal law and the provinces the administration of justice.',
    region: 'Canada',
    significance:
      'The reason Canadian criminal law is national while the police who enforce it and the courts that try it are largely provincial — a split that has to be understood before any single Canadian institution makes sense.',
    claimType: 'fact',
    sources: ['ca-constitution-1867'],
  },
  {
    id: 'spain-lecrim-1882',
    year: 1882,
    displayDate: '14 September 1882',
    title: 'Spain’s Criminal Procedure Act enacted',
    description:
      'The Ley de Enjuiciamiento Criminal was enacted, and remains the criminal procedure statute in force, extensively amended — including the modern provisions on technological investigative measures.',
    region: 'Spain',
    significance:
      'A nineteenth-century procedural code still carrying twenty-first-century surveillance powers, added by amendment. The age of a code says nothing about the age of the rules inside it.',
    claimType: 'fact',
    sources: ['es-lecrim-medidas-tecnologicas'],
  },
  {
    id: 'australia-federation-1901',
    year: 1901,
    displayDate: '1 January 1901',
    title: 'The Commonwealth of Australia Constitution takes effect',
    description:
      'The Commonwealth of Australia Constitution Act came into operation, establishing a federation in which the States retained the general police power.',
    region: 'Australia',
    significance:
      'Why Australia has state and territory police forces alongside a Commonwealth force with a defined federal remit, rather than one national service.',
    claimType: 'fact',
    sources: ['au-constitution'],
  },
  {
    id: 'mexico-constitution-1917',
    year: 1917,
    displayDate: '5 February 1917',
    title: 'Political Constitution of the United Mexican States promulgated',
    description:
      'The Constitution of 1917 was promulgated and remains in force, as amended — including the 2024 amendment reorganising the judicial power.',
    region: 'Mexico',
    significance:
      'The framework within which every later Mexican reform, including the 2024 judicial reform, has had to be made — by amendment of this text rather than replacement of it.',
    claimType: 'fact',
    sources: ['mx-constitution'],
  },
  {
    id: 'brazil-cpp-1941',
    year: 1941,
    displayDate: '3 October 1941',
    title: 'Brazil’s Code of Criminal Procedure enacted',
    description:
      'Decreto-Lei nº 3.689 enacted the Código de Processo Penal, which remains the criminal procedure code in force, amended.',
    region: 'Brazil',
    significance:
      'A procedure code that predates the 1988 Constitution by nearly five decades and has been read against it ever since. The code and the constitutional guarantees come from different eras of Brazilian government.',
    claimType: 'fact',
    sources: ['br-cpp-1941'],
  },
  {
    id: 'japan-constitution-1946',
    year: 1946,
    displayDate: '3 November 1946',
    title: 'The Constitution of Japan promulgated',
    description:
      'The Constitution of Japan was promulgated, vesting the whole judicial power in a Supreme Court and inferior courts established by law, prohibiting extraordinary tribunals, and providing that no organ of the Executive shall be given final judicial power.',
    region: 'Japan',
    significance:
      'It contains no emergency chapter and no derogation clause, so limitation of its Chapter III rights runs through the "public welfare" qualifier written into individual articles rather than through suspension.',
    claimType: 'fact',
    sources: ['jp-constitution'],
    uncertainty:
      'The English text is a reference translation published by the Ministry of Justice; only the Japanese text has legal effect.',
  },
  {
    id: 'germany-basic-law-1949',
    year: 1949,
    displayDate: '23 May 1949',
    title: 'The Basic Law for the Federal Republic of Germany enacted',
    description:
      'The Grundgesetz was enacted, and is the constitution in force, amended. Article 17 gives every person the right to address written petitions and complaints to the competent authorities and to the representative assembly; Article 45c requires the Bundestag to appoint a petitions committee to handle them.',
    region: 'Germany',
    significance:
      'The federal framework that leaves policing and its oversight to the Länder — which is why there is no federal body with a general mandate to investigate complaints against the police.',
    claimType: 'fact',
    sources: [
      'de-grundgesetz',
      'de-gg-art-17-petitionsrecht',
      'de-gg-art-45c-petitionsausschuss',
    ],
  },
  {
    id: 'india-constitution-1950',
    year: 1950,
    displayDate: '26 January 1950',
    title: 'The Constitution of India comes into effect',
    description:
      'The Constitution of India came into effect. Article 235 vests control of the subordinate judiciary in the High Courts.',
    region: 'India',
    significance:
      'Control of the subordinate judiciary by the High Courts, rather than by a ministry or a national council, is a structural feature that distinguishes Indian judicial governance from the council models common elsewhere.',
    claimType: 'fact',
    sources: ['in-constitution'],
  },
  {
    id: 'france-constitution-1958',
    year: 1958,
    displayDate: '4 October 1958',
    title: 'The Constitution of the Fifth French Republic adopted',
    description:
      'The Constitution of 4 October 1958 was adopted. Article 65 establishes the Conseil supérieur de la magistrature; Article 71-1, added later, establishes the Défenseur des droits.',
    region: 'France',
    significance:
      'Both of the bodies that hold French judges and French security services to account are constitutional rather than statutory, which places them beyond ordinary legislative reorganisation.',
    claimType: 'fact',
    sources: ['fr-constitution-1958'],
  },
  {
    id: 'spain-constitution-1978',
    year: 1978,
    displayDate: '29 December 1978',
    title: 'The Spanish Constitution enters into force',
    description:
      'The Constitución Española of 1978 entered into force, providing for a ley orgánica to regulate the Defensor del Pueblo as "alto comisionado de las Cortes Generales".',
    region: 'Spain',
    significance:
      'It set up the asymmetric distribution of competences that makes Spanish justice institutions differ between autonomous communities — including the police forces and the ombudsmen.',
    claimType: 'fact',
    sources: ['es-constitution'],
  },
  {
    id: 'spain-defensor-1981',
    year: 1981,
    displayDate: '6 April 1981',
    title: 'Spain’s ombudsman given its statute',
    description:
      'Ley Orgánica 3/1981 constituted the Defensor del Pueblo, empowering it to investigate the acts and resolutions of the public administration on its own initiative — and requiring it, under Article 13, to route complaints about the administration of justice to the Ministerio Fiscal or the Consejo General del Poder Judicial.',
    region: 'Spain',
    significance:
      'An ombudsman statute that writes the office’s own limit into itself. The reach over the administration and the express non-reach over the administration of justice arrive in the same Act.',
    claimType: 'fact',
    sources: ['es-lo-3-1981-defensor'],
  },
  {
    id: 'canada-charter-1982',
    year: 1982,
    displayDate: '17 April 1982',
    title: 'The Canadian Charter of Rights and Freedoms comes into force',
    description:
      'The Charter, Part I of the Constitution Act, 1982, came into force, entrenching legal rights including those governing search, detention and trial.',
    region: 'Canada',
    significance:
      'Entrenchment changed what Canadian courts could do with a statute, as distinct from what they could do with an official’s conduct under it.',
    claimType: 'fact',
    sources: ['ca-charter-1982'],
  },
  {
    id: 'spain-lofcs-1986',
    year: 1986,
    displayDate: '13 March 1986',
    title: 'Spain’s security forces given their organic law',
    description:
      'Ley Orgánica 2/1986 on the Fuerzas y Cuerpos de Seguridad set out the framework for the state security forces and for the police of the autonomous communities and local corporations.',
    region: 'Spain',
    significance:
      'One statute governing a national police, a militarised gendarmerie, autonomous-community forces and local police at once — the legal expression of an unusually layered policing arrangement.',
    claimType: 'fact',
    sources: ['es-lofcs'],
  },
  {
    id: 'brazil-constitution-1988',
    year: 1988,
    displayDate: '5 October 1988',
    title: 'The Constitution of the Federative Republic of Brazil promulgated',
    description:
      'The 1988 Constitution was promulgated, establishing the federation of the Union, the States, the Federal District and the Municipalities, and the Ministério Público as a permanent institution essential to the jurisdictional function of the State.',
    region: 'Brazil',
    significance:
      'The constitutional footing of the Ministério Público — separate from both the judiciary and the executive — is what makes Brazilian prosecution unlike the ministry-attached services common elsewhere.',
    claimType: 'fact',
    sources: ['br-cf-1988'],
  },
  {
    id: 'poland-police-act-1990',
    year: 1990,
    displayDate: '6 April 1990',
    title: 'Poland enacts a new Law on the Police',
    description:
      'The Law of 6 April 1990 on the Police was enacted, and remains in force, consolidated.',
    region: 'Poland',
    significance:
      'A policing statute enacted during the constitutional transition, five years before the constitution now in force.',
    claimType: 'fact',
    sources: ['pl-police'],
  },
  {
    id: 'czechia-constitution-1993',
    year: 1993,
    displayDate: '1 January 1993',
    title: 'The Constitution of the Czech Republic and its Charter take effect',
    description:
      'The Constitution (Act No. 1/1993 Coll.) and the Charter of Fundamental Rights and Freedoms took effect on the first day of the Czech Republic’s existence as a separate state.',
    region: 'Czechia',
    significance:
      'A constitution and a separate charter of rights, adopted as two instruments rather than one — the arrangement the Charter’s own constitutional status rests on.',
    claimType: 'fact',
    sources: ['cz-constitution', 'cz-listina'],
  },
  {
    id: 'south-africa-constitution-1996',
    year: 1996,
    displayDate: '1996',
    title: 'The Constitution of the Republic of South Africa adopted',
    description:
      'The 1996 Constitution was adopted, establishing in section 181 the Chapter 9 "state institutions supporting constitutional democracy" — among them the Public Protector and the South African Human Rights Commission — as independent and "subject only to the Constitution and the law".',
    region: 'South Africa',
    significance:
      'Placing the ombudsman and the human-rights commission inside the constitution, in a chapter of their own, is a design choice few of the systems on this platform made.',
    claimType: 'fact',
    sources: ['za-constitution'],
  },
  {
    id: 'switzerland-constitution-1999',
    year: 1999,
    displayDate: '18 April 1999',
    title: 'The Federal Constitution of the Swiss Confederation adopted',
    description:
      'The Federal Constitution of 18 April 1999 was adopted. It makes the Confederation responsible for legislation in criminal law and criminal procedure while leaving the cantons "the organisation of the courts, the administration of justice in criminal cases as well as for the execution of penalties and measures".',
    region: 'Switzerland',
    significance:
      'Criminal law unified and its administration cantonal, stated in one place. It is why a Swiss question about a police officer is answered in a canton and a Swiss question about the offence is answered federally.',
    claimType: 'fact',
    sources: ['ch-constitution'],
  },
  {
    id: 'belgium-integrated-police-1998',
    year: 1998,
    displayDate: '7 December 1998',
    title: 'Belgium reorganises policing into a single integrated service',
    description:
      'The Law of 7 December 1998 organised an integrated police service, structured at two levels — federal and local.',
    region: 'Belgium',
    significance:
      'A single service on two levels is neither a national force nor a set of local forces, and reading it as either loses what the statute did.',
    claimType: 'fact',
    sources: ['be-police-law-1998'],
  },
  {
    id: 'nigeria-constitution-1999',
    year: 1999,
    displayDate: '1999',
    title: 'The Constitution of the Federal Republic of Nigeria takes effect',
    description:
      'The 1999 Constitution took effect. Section 153 and the Third Schedule establish the National Judicial Council, the Police Service Commission and the Nigeria Police Council.',
    region: 'Nigeria',
    significance:
      'A federal state whose judiciary is unified by a single national council — the opposite arrangement to the federal systems where judicial governance is also divided.',
    claimType: 'fact',
    sources: ['ng-constitution'],
  },
  {
    id: 'indonesia-polri-law-2002',
    year: 2002,
    displayDate: '2002',
    title: 'Indonesia gives its national police their own statute',
    description:
      'Law No. 2 of 2002 on the Indonesian National Police set out the police’s position and duties.',
    region: 'Indonesia',
    significance:
      'A statute placing the police outside the armed forces, enacted in the years following the separation of the two.',
    claimType: 'fact',
    sources: ['id-polri-law'],
  },
  {
    id: 'ireland-garda-act-2005',
    year: 2005,
    displayDate: '2005',
    title: 'The Garda Síochána Act reorganises Irish policing oversight',
    description:
      'The Garda Síochána Act 2005 established the statutory framework for An Garda Síochána, including the oversight bodies that operated until 2025.',
    region: 'Ireland',
    significance:
      'The Act whose oversight architecture the Policing, Security and Community Safety Act 2024 replaced, which is why older sources still name bodies that no longer exist.',
    claimType: 'fact',
    sources: ['ie-garda-act-2005'],
  },
  {
    id: 'switzerland-crimpc-2007',
    year: 2007,
    displayDate: '5 October 2007',
    title: 'Switzerland adopts a single national code of criminal procedure',
    description:
      'The Swiss Criminal Procedure Code of 5 October 2007 replaced the separate cantonal codes of criminal procedure with one federal code.',
    region: 'Switzerland',
    significance:
      'Procedure unified while the authorities applying it stayed cantonal. The same country reached opposite answers for the rules and for the institutions.',
    claimType: 'fact',
    sources: ['ch-crimpc'],
  },
  {
    id: 'france-cglpl-2007',
    year: 2007,
    displayDate: '30 October 2007',
    title: 'France creates a controller-general of places of deprivation of liberty',
    description:
      'The law of 30 October 2007 instituted the Contrôleur général des lieux de privation de liberté as an independent authority charged with verifying the conditions in which people deprived of liberty are held and transferred, able to visit at any time.',
    region: 'France',
    significance:
      'A standing right of physical access to police custody, held by a body outside the police — and paired with no power to impose a sanction.',
    claimType: 'fact',
    sources: ['fr-loi-2007-1545-cglpl'],
  },
  {
    id: 'kenya-constitution-2010',
    year: 2010,
    displayDate: '2010',
    title: 'The Constitution of Kenya promulgated',
    description:
      'The 2010 Constitution established, among other bodies, the Article 59 commissions — including the Commission on Administrative Justice as national Ombudsman — the Judicial Service Commission under Articles 171 to 172, and the National Police Service Commission under Article 246.',
    region: 'Kenya',
    significance:
      'Police human-resource decisions were placed with a constitutional commission separate from operational command, a division not present in most systems on this platform.',
    claimType: 'fact',
    sources: ['ke-constitution'],
  },
  {
    id: 'south-africa-ipid-2011',
    year: 2011,
    displayDate: '2011',
    title: 'South Africa establishes an independent police investigative directorate',
    description:
      'The Independent Police Investigative Directorate Act 1 of 2011 established IPID to investigate serious matters involving the police — deaths in custody or resulting from police action, the discharge of official firearms, and torture, assault or corruption by police.',
    region: 'South Africa',
    significance:
      'A body whose jurisdiction is defined by categories of incident rather than by receipt of a complaint, which is a different design from a complaints desk.',
    claimType: 'fact',
    sources: ['za-ipid'],
  },
  {
    id: 'kenya-ipoa-2011',
    year: 2011,
    displayDate: '9 December 2011',
    title: 'Kenya establishes a civilian policing oversight authority',
    description:
      'The Independent Policing Oversight Authority Act established IPOA as a statutory civilian body providing external oversight of the National Police Service.',
    region: 'Kenya',
    significance:
      'Statutory rather than constitutional, unlike the commissions created by the Constitution a year earlier — a difference in footing between bodies often listed together.',
    claimType: 'fact',
    sources: ['ke-ipoa-act-cap86'],
  },
  {
    id: 'czechia-gibs-2011',
    year: 2011,
    displayDate: '6 November 2011',
    title: 'Czechia creates a general inspection of security forces',
    description:
      'Act No. 341/2011 Coll. established the General Inspection of Security Forces to detect and investigate suspected crimes by officers of the Police of the Czech Republic, the Prison Service and the Customs Administration, and to open their criminal prosecutions.',
    region: 'Czechia',
    significance:
      'An investigating body covering three separate uniformed services rather than the police alone.',
    claimType: 'fact',
    sources: ['cz-act-341-2011-consolidated'],
  },
  {
    id: 'poland-prosecution-2016',
    year: 2016,
    displayDate: '28 January 2016',
    title: 'Poland re-merges the offices of Prosecutor-General and Minister of Justice',
    description:
      'The Law of 28 January 2016 on the Prosecutor’s Office was enacted; since that year the office of Prosecutor-General has been held by the Minister of Justice.',
    region: 'Poland',
    significance:
      'One person holding the head of the prosecution service and a cabinet office at once is a structural arrangement rather than an appointment, and the two are commonly confused.',
    claimType: 'fact',
    sources: ['pl-prokuratura'],
  },
  {
    id: 'poland-krs-2017',
    year: 2017,
    displayDate: '8 December 2017',
    title: 'Poland changes how the judicial members of its judicial council are chosen',
    description:
      'A law of 8 December 2017 amended the Law on the National Council of the Judiciary so that the fifteen judicial members are elected by the Sejm, where under the previous law they were elected by assemblies of judges.',
    region: 'Poland',
    significance:
      'Who elects the judicial members of a judicial council is the question on which such a council’s independence is usually argued. This platform records the change and takes no view of it.',
    claimType: 'fact',
    sources: ['pl-krs-2017'],
    uncertainty:
      'The assessment of this and related changes is contested. The Court of Justice of the European Union and the European Commission have each stated positions, recorded on Poland’s pages by dated attribution; this site adds no view of its own.',
  },
  {
    id: 'ireland-pscsa-2024',
    year: 2024,
    displayDate: '2024',
    title: 'Ireland replaces its policing oversight bodies',
    description:
      'The Policing, Security and Community Safety Act 2024, commenced on 2 April 2025, established Fiosrú — the Office of the Police Ombudsman — and the Policing and Community Safety Authority, dissolving the Garda Síochána Ombudsman Commission, the Policing Authority and the Garda Síochána Inspectorate.',
    region: 'Ireland',
    significance:
      'A recent and complete replacement of an oversight architecture. Sources written before April 2025 name bodies that no longer exist, which makes the commencement date load-bearing rather than decorative.',
    claimType: 'fact',
    sources: ['ie-pscsa-2024-act', 'ie-gov-pscsa-2024'],
  },
  {
    id: 'mexico-judicial-reform-2024',
    year: 2024,
    displayDate: '15 September 2024',
    title: 'Mexico amends its constitution on the judicial power',
    description:
      'A decree reforming the Constitution on the Judicial Power was published, replacing the Council of the Federal Judiciary with a Judicial Discipline Tribunal and a separate judicial-administration body under Article 94, and requiring the states to create equivalents under Article 116-III.',
    region: 'Mexico',
    significance:
      'The most recent restructuring of judicial governance recorded on this platform, and a reminder that the arrangements described elsewhere here are current rather than permanent.',
    claimType: 'fact',
    sources: ['mx-dof-judicial-reform-2024'],
    uncertainty:
      'Assessments of this reform differ and are attributed on Mexico’s own pages to the bodies that made them. This entry records the decree and its content, not a view of it.',
  },
];

export const TIMELINE_SORTED: readonly TimelineEntry[] = TIMELINE.toSorted(
  (a, b) => a.year - b.year,
);
