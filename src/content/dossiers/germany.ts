import type { CountryDossier, RestrictedClaim } from '../types';

/**
 * The Germany dossier — the federal pilot.
 *
 * Research date: every institutional fact below was checked against its cited source on
 * 2026-07-24, recorded as `factsVerifiedOn`. Not a build date.
 *
 * Translation discipline: the Basic Law is cited from the English translation published on
 * Gesetze im Internet, which states it reflects amendments up to 22 March 2025 and is offered
 * under conditions of use. The GVG and StPO provisions are cited from the AUTHORITATIVE GERMAN
 * text, because the official English translations of those codes truncate before the relevant
 * sections and, in any case, the German text governs.
 *
 * Structural discipline: this dossier does not reuse the France page shape. France is unitary,
 * so a single national description is accurate there. Germany is not, so every module states
 * the federal/Land split explicitly and refuses national-uniformity claims the sources do not
 * support.
 */

/**
 * The pilot's real restricted claim.
 *
 * Chosen deliberately: prison occupancy is one of the most frequently asserted and most
 * frequently mis-sourced figures in this field, and it is exactly the kind of number that
 * normally appears as "German prisons are overcrowded" with no reference date, no counting
 * definition and no acknowledgement that sixteen separate Land administrations are being
 * summed.
 *
 * Note what is NOT done here: no count is converted into a rate. Both the rate (71.2 per
 * 100,000) and the density (82.2 per 100 places) are computed and published by the source
 * itself. Deriving either independently would require a denominator and methodology this
 * platform has not established.
 */
const GERMANY_PRISON_OCCUPANCY: RestrictedClaim = {
  id: 'de-prison-occupancy-2024',
  category: 'detention-capacity',
  statement:
    'On 31 January 2024, penal institutions in Germany held 59,413 inmates including pre-trial detainees, against a reported total capacity of 72,258 places — a prison density of 82.2 inmates per 100 places.',
  claimType: 'fact',
  sources: ['coe-space-i-2024'],
  sourceScope:
    'Council of Europe Annual Penal Statistics SPACE I 2024, Table 3 (total inmates and prison population rate) and Table 16 (total capacity and prison density), reference date 31 January 2024. Figures are supplied by the national prison administration to the University of Lausanne research team through a questionnaire agreed by the Council for Penological Co-operation.',
  jurisdiction: 'DE',
  temporalScope: 'current',
  verifiedOn: '2026-07-24',
  metricPeriod: '2024-01-31',
  limitation:
    'A national aggregate. Prisons in Germany are administered by the Länder, so this figure sums sixteen separately administered systems and describes none of them individually; it must not be read as a statement about any particular Land. SPACE I publishes an "adjusted" alternative of 55,916 inmates (rate 67.0) that excludes certain categories, so the headline count is definition-dependent. The report states that its aim is comparable data but that "any comparisons of the levels (in rates, ratios and percentages) shown by the countries according to different indicators are always problematic", so this figure supports no comparison with France or any other country. A density below 100 does not establish that no individual institution is above capacity.',
};

export const GERMANY: CountryDossier = {
  countryCode: 'DE',
  slug: 'germany',
  name: 'Germany',
  officialName: 'Federal Republic of Germany (Bundesrepublik Deutschland)',
  summary:
    'Germany is a federal state in which most policing, court administration, prosecution and prison administration are matters for the sixteen Länder, while legislative competence over criminal law and court organisation sits largely with the federation.',
  status: 'published',
  review: 'fact-checked',
  safetyReview: 'cleared',
  updatedOn: '2026-07-24',
  reviewedOn: '2026-07-24',
  factsVerifiedOn: '2026-07-24',
  jurisdictionIds: ['de', 'de-by', 'de-be', 'de-nw'],
  sources: ['de-grundgesetz'],
  uncertainty: [
    'Only three Länder are modelled, as samples chosen to test the model: Bavaria, Berlin and North Rhine-Westphalia. Nothing here describes the other thirteen, and no sample should be read as representative of them.',
    'No Land-specific institutional detail has been researched. Where a page describes a Land function, it describes who holds it constitutionally, not how any particular Land organises it.',
  ],
  blocks: [
    {
      kind: 'paragraph',
      text: 'Germany is a federal state. Article 20(1) of the Basic Law describes the Federal Republic as "a democratic and social federal state", and that federal structure is not a detail of administration — it determines who polices, who prosecutes, who runs the courts and who runs the prisons.',
      claim: 'fact',
      sources: ['de-grundgesetz'],
    },
    {
      kind: 'callout',
      variant: 'scope',
      title: 'The single most important thing to understand first',
      text: 'Germany has no national police force in the sense that phrase usually carries. Ordinary policing is a matter for each of the sixteen Länder, each with its own police. Federal police bodies exist, but with defined competences rather than general nationwide jurisdiction — and they do not supervise Land police. Any sentence beginning "the German police…" is almost certainly wrong.',
    },
    {
      kind: 'paragraph',
      text: 'Two articles of the Basic Law set the default. Article 30 provides that "the exercise of state powers and the discharge of state functions is a matter for the Länder" except as otherwise provided or permitted. Article 83 adds that "the Länder shall execute federal laws in their own right insofar as this Basic Law does not otherwise provide or permit".',
      claim: 'fact',
      sources: ['de-grundgesetz'],
    },
    {
      kind: 'callout',
      variant: 'note',
      title: 'Who legislates and who administers are different questions',
      text: 'This is the distinction that makes German federalism confusing from outside, and it is worth holding onto. Article 74(1) no. 1 places criminal law and court organisation and procedure under concurrent legislative power — largely exercised by the federation. Article 83 then has the Länder execute that law themselves. So a German criminal court applies federal law in a court the Land administers. Federal statute, Land administration, in the same case.',
    },
    {
      kind: 'paragraph',
      text: 'Article 74(1) no. 1 also contains an exception worth noticing: concurrent legislative power covers "civil law, criminal law, court organisation and procedure (except for the law on pre-trial detention)". The parenthesis is not a technicality — it is a competence carved back out to the Länder inside the very provision that gives it to the federation.',
      claim: 'fact',
      sources: ['de-grundgesetz'],
    },
    {
      kind: 'paragraph',
      text: 'Courts follow the same divided pattern. Article 92 vests judicial power "in the Federal Constitutional Court, in the federal courts provided for in this Basic Law, and in the courts of the Länder" — three categories in one sentence, not one hierarchy.',
      claim: 'fact',
      sources: ['de-grundgesetz'],
    },
    {
      kind: 'callout',
      variant: 'uncertainty',
      title: 'What this dossier does not tell you',
      text: 'It describes the constitutional allocation of functions. It does not describe how any individual Land organises its police, courts, prosecution service or prisons, because that has not been researched. Three Länder are modelled as samples to test whether the model can represent variation at all — Bavaria, Berlin and North Rhine-Westphalia — and even for those, no organisational detail is asserted.',
    },
    {
      kind: 'paragraph',
      text: 'The Länder are also not interchangeable with one another. Berlin is a city-state: a Land that is simultaneously a single municipality, so statements about how municipalities relate to Land authorities mean something different there. North Rhine-Westphalia maintains an intermediate administrative tier that the city-states do not have at all. A description that fits one Land may be structurally inapplicable to another.',
      claim: 'analysis',
      sources: ['de-grundgesetz'],
    },
  ],
  modules: [
    /* -------------------------------------------------------------------- */
    /* PUBLISHED                                                            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'justice-system',
      title: 'The justice system of Germany',
      summary:
        'How federalism divides the German justice system: who legislates, who administers, and why those are not the same question.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['de-grundgesetz'],
      relatedGuides: ['what-is-justice', 'what-is-the-rule-of-law', 'what-do-courts-do'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The German justice system is not a single vertical chain. It is a division of labour between the federation and the Länder that runs along two independent axes: who may legislate, and who administers.',
          claim: 'analysis',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Legislative competence',
              description:
                'Article 70(1) provides that "the Länder shall have the right to legislate insofar as this Basic Law does not confer legislative power on the Federation", and Article 70(2) divides that authority into exclusive and concurrent powers. Criminal law and court organisation and procedure fall under concurrent legislative power by Article 74(1) no. 1 — except the law on pre-trial detention.',
            },
            {
              term: 'Administrative execution',
              description:
                'Article 83 provides that the Länder execute federal laws in their own right unless the Basic Law provides otherwise. Courts, prosecution offices and prisons are therefore run by the Länder even where the law being applied is federal.',
            },
            {
              term: 'Residual competence',
              description:
                'Article 30 makes the Länder the default holder of state powers and functions, except as otherwise provided or permitted by the Basic Law. Federal competences are the carve-outs, not the baseline.',
            },
          ],
        },
        {
          kind: 'paragraph',
          text: 'Judicial independence is stated in Article 97: "Judges shall be independent and subject only to the law." The same article provides that permanently appointed full-time judges may not, without their consent, be dismissed, suspended, transferred, retired or put on leave.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Why "administration of justice" is a live question here',
          text: 'Because the Länder administer the courts while the federation largely writes the law they apply, the boundary between administering a court system and influencing it matters more visibly in Germany than in a unitary state. This paragraph is our framing; the constitutional provisions above are what the sources establish.',
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'The five branches of jurisdiction — ordinary, administrative, labour, social and fiscal — are named in Article 95(1) through their federal supreme courts and are set out on the courts page. How each branch is structured below federal level, and how the Land constitutional courts relate to the Federal Constitutional Court, have not been researched.',
        },
      ],
      uncertainty: [
        'The internal structure of each branch of jurisdiction below federal level has not been researched.',
        'The relationship between Land constitutional courts and the Federal Constitutional Court has not been researched and is not described.',
      ],
    },
    {
      moduleId: 'courts',
      title: 'Courts in Germany',
      summary:
        'The three categories of German court named in the Basic Law, the five federal supreme courts, and why the Federal Constitutional Court is not the top of an appeal ladder.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['de-grundgesetz'],
      relatedGuides: ['what-do-courts-do', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Article 92 of the Basic Law vests judicial power "in the Federal Constitutional Court, in the federal courts provided for in this Basic Law, and in the courts of the Länder". Those are three distinct categories, and treating them as one hierarchy is the commonest structural error made about German courts.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'paragraph',
          text: 'Article 95(1) names five federal supreme courts, each at the head of a separate branch of jurisdiction: the Federal Court of Justice (Bundesgerichtshof, BGH), the Federal Administrative Court, the Federal Labour Court, the Federal Social Court and the Federal Finance Court.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Bundesverfassungsgericht is not "the German supreme court"',
          text: 'The Federal Constitutional Court (Bundesverfassungsgericht, BVerfG) is named separately from the federal courts in Article 92 and is not listed among the five supreme courts in Article 95(1). It exercises constitutional jurisdiction. The Federal Court of Justice (BGH) heads the ordinary branch, which includes criminal cases. Collapsing the two — or calling either one "the German supreme court" — misdescribes the system.',
        },
        {
          kind: 'paragraph',
          text: 'Article 96 permits the federation to establish further federal courts: a Federal Patent Court, and military courts for defence matters whose members administering military penal law must be judges.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Land courts, and what is not stated here',
          text: 'The courts that hear most cases are courts of the Länder, administered by the Länder. The familiar tiers — Amtsgericht, Landgericht, Oberlandesgericht — sit within that Land-administered structure. Their competences, the thresholds allocating cases between them, and the routes of appeal have NOT been researched from the Courts Constitution Act for this pilot, so they are named here only as the Land-level tiers and are not described.',
        },
        {
          kind: 'paragraph',
          text: 'The practical consequence of Article 83 is worth restating in the courts context: a Land court applying federal criminal law is administered by the Land, not by the federation whose statute it applies. Court administration and adjudicative hierarchy are separate things in Germany, and a diagram showing one will not show the other.',
          claim: 'analysis',
          sources: ['de-grundgesetz'],
        },
      ],
      uncertainty: [
        'The competences of the Amtsgerichte, Landgerichte and Oberlandesgerichte, and the thresholds allocating cases between them, have not been researched from the Courts Constitution Act.',
        'Land constitutional courts exist but have not been researched.',
      ],
    },
    {
      moduleId: 'law-enforcement',
      title: 'Law enforcement in Germany',
      summary:
        'Why Germany has no national police force in the usual sense: Land police, the defined competences of federal bodies, and why the familiar foreign analogies fail.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['de-grundgesetz'],
      relatedGuides: [
        'why-societies-need-law-enforcement',
        'police-and-law-enforcement-difference',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Policing in Germany is primarily a Land matter. That follows from Article 30 of the Basic Law, under which the exercise of state powers is a matter for the Länder except as otherwise provided, combined with the absence of any general federal police competence in the Basic Law.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'paragraph',
          text: 'Federal police bodies exist, but they are constitutional carve-outs with defined subject matter rather than a national force with general jurisdiction. Article 73(1) no. 10 gives the federation exclusive legislative power over cooperation between the federation and the Länder in criminal police work and over the establishment of a Federal Criminal Police Office. Article 87(1) permits a federal law to establish Federal Border Police authorities and central offices for police information and communications and for the criminal police.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Why the usual foreign analogies mislead',
          text: 'The Bundeskriminalamt (BKA, Federal Criminal Police Office) is often introduced to English-speaking readers as "Germany’s FBI". The shorthand fails in a specific and important way: the constitutional basis in Article 73(1) no. 10 is framed around COOPERATION between the federation and the Länder in criminal police work and the establishment of a central office. That is a different constitutional idea from a federal investigative agency with broad primary jurisdiction. Similarly, calling the Bundespolizei (BPOL, Federal Police) "Germany’s national police" imports a generality the Basic Law does not grant it — Article 87(1) speaks of Federal Border Police authorities and central offices. Neither body supervises Land police.',
        },
        {
          kind: 'paragraph',
          text: 'Cooperation between levels is itself constitutionally provided rather than assumed. Article 35 states that "all federal and Land authorities shall render legal and administrative assistance to one another". Mutual assistance is not the same as a chain of command, and no source read for this pilot establishes any federal power of direction over Land police.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Local public-order authorities',
          text: 'Municipalities and local administrative bodies hold public-order responsibilities in Germany, but their powers derive from Land law and vary between Länder — and in a city-state such as Berlin the municipal level IS the Land level. There is no single nationwide municipal-police model to describe, and this pilot does not describe one, because the relevant Land legislation has not been researched.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes constitutional allocation and institutional status. It does not describe deployment, patrol practice, surveillance capability, tactics, border procedure, facility arrangements or investigative countermeasures, and it will not.',
        },
        {
          kind: 'paragraph',
          text: 'The named organisations in this system have pages of their own: [Bundespolizei](/police-organisations/bundespolizei-deutschland), [Bundeskriminalamt](/police-organisations/bundeskriminalamt), [Polizei Berlin](/police-organisations/polizei-berlin), [Bayerische Polizei](/police-organisations/bayerische-polizei). How this system compares with others on the five structural questions is set out in [who polices what](/comparisons/who-polices-what). The body that trains them has a page of its own: [Deutsche Hochschule der Polizei](/police-training-institutions/deutsche-hochschule-der-polizei).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The statutory competences of the Bundeskriminalamt and the Bundespolizei have not been researched from the BKA-Gesetz or the Bundespolizeigesetz. Only their constitutional basis is stated.',
        'No Land police organisation has been researched. Nothing here describes how any Land structures its police.',
        'Customs enforcement functions have not been researched and are not described.',
      ],
    },
    {
      moduleId: 'prosecution',
      title: 'Prosecution in Germany',
      summary:
        'How the Staatsanwaltschaft is organised across federal and Land levels, and what § 147 of the Courts Constitution Act actually says about supervision and direction.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['de-gvg-141', 'de-gvg-147', 'de-grundgesetz'],
      relatedGuides: ['what-does-a-prosecutor-do', 'why-justice-systems-need-oversight'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'German prosecution is organised around the courts. § 141 of the Courts Constitution Act (Gerichtsverfassungsgesetz, GVG) states the arrangement in a single sentence: "Bei jedem Gericht soll eine Staatsanwaltschaft bestehen" — a public prosecution office shall exist at every court.',
          claim: 'fact',
          sources: ['de-gvg-141'],
        },
        {
          kind: 'paragraph',
          text: 'Because the courts are overwhelmingly Land courts, the prosecution offices attached to them are overwhelmingly Land institutions. There is no single national prosecution service in Germany. The Generalbundesanwalt (GBA, Federal Prosecutor General) sits at federal level with defined competences; the great majority of criminal prosecution is conducted by Land prosecution offices.',
          claim: 'analysis',
          sources: ['de-gvg-141', 'de-grundgesetz'],
        },
        {
          kind: 'paragraph',
          text: '§ 147 GVG allocates the right of supervision and direction (das Recht der Aufsicht und Leitung) explicitly, and the allocation follows the federal structure exactly. It belongs to: the Federal Minister of Justice regarding the Generalbundesanwalt and the Bundesanwälte; the Landesjustizverwaltung — the Land justice administration — regarding all prosecution officials of that Land; and the senior official of the prosecution office at the Oberlandesgerichte and Landgerichte regarding all prosecution officials in their district.',
          claim: 'fact',
          sources: ['de-gvg-147'],
        },
        {
          kind: 'callout',
          variant: 'disputed',
          title: 'What that provision does and does not settle',
          text: '§ 147 GVG establishes that a formal power of supervision and direction exists and identifies who holds it. It does not establish how, or how often, that power is exercised, and it does not by itself answer whether German prosecutors are sufficiently insulated from executive influence — a question that is genuinely contested in German legal debate and has been examined by European courts and bodies. This page states the provision and records the dispute. It does not resolve it, and no page on this platform should describe German prosecutors as either wholly independent of government, or as taking ministerial instruction in individual cases, without a source that establishes the specific proposition.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A federal point that is easy to miss',
          text: 'Read § 147 alongside the federal structure and something becomes clear: the Federal Minister of Justice’s supervisory power reaches the federal prosecutors and stops there. Supervision of a Land prosecutor is a matter for that Land’s justice administration. There is no single ministry supervising prosecution across Germany.',
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on five structural questions about the prosecution service is set out in [who prosecutes, and where they sit](/comparisons/who-prosecutes).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The competences of the Generalbundesanwalt have not been researched from the relevant provisions and are not enumerated here.',
        '§§ 142 and 146 GVG, which concern the allocation of prosecution offices to court levels and compliance with official instructions, were not retrieved for this pilot and are not cited.',
        'Findings of European courts or bodies on prosecutorial independence in Germany are referred to as existing but are not summarised, because they have not been read in the original.',
      ],
    },
    {
      moduleId: 'investigations',
      title: 'Criminal investigations in Germany',
      summary:
        'Who investigates crime in Germany: the prosecution’s statutory duty to establish the facts, the police’s own first-access duty, and the objectivity obligation that binds both.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['de-stpo-160', 'de-stpo-163'],
      relatedGuides: ['what-is-a-criminal-investigation', 'what-is-due-process'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Responsibility for a German criminal investigation rests with the prosecution. § 160(1) of the Code of Criminal Procedure (Strafprozessordnung, StPO) provides that as soon as the Staatsanwaltschaft learns of a suspected offence, whether by report or otherwise, it must investigate the facts in order to decide whether to bring a public charge.',
          claim: 'fact',
          sources: ['de-stpo-160'],
        },
        {
          kind: 'paragraph',
          text: 'That duty is expressly two-sided. § 160(2) StPO requires the prosecution to investigate not only incriminating circumstances but exculpatory ones as well, and to secure evidence. The obligation to look for what exonerates is written into the same provision that requires the investigation.',
          claim: 'fact',
          sources: ['de-stpo-160'],
        },
        {
          kind: 'paragraph',
          text: 'The police are not merely instructed. § 163(1) StPO imposes a duty of their own: the authorities and officials of the police service must investigate offences and take all measures that permit no delay, in order to prevent the matter being obscured. In practice the great bulk of investigative work is done by Land police under this provision, while the prosecution carries the legal responsibility for the investigation and the charging decision.',
          claim: 'fact',
          sources: ['de-stpo-163'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Federal structure inside a federal statute',
          text: 'The StPO is federal law, and it applies throughout Germany. The police who carry out § 163 duties are, in the ordinary case, Land police answerable within their own Land. This is the pattern the hub describes: a federal statute administered by Land institutions, with no federal supervisory chain over the officers applying it.',
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page does not describe',
          text: 'This page describes who holds legal responsibility for investigating and the safeguards written into that responsibility. It does not describe investigative technique, surveillance capability, evidential thresholds at an operational level, or anything that would help a person anticipate, frustrate or evade an investigation.',
        },
      ],
      uncertainty: [
        'The role of the Ermittlungsrichter and the categories of measure requiring judicial authorisation have not been researched from the StPO and are not described.',
        'The division of investigative work between Land police, the Bundeskriminalamt and the Bundespolizei has not been established from statute.',
      ],
    },
    {
      moduleId: 'corrections',
      title: 'Corrections in Germany',
      summary:
        'Why German prisons are sixteen systems rather than one, what that means for any national figure, and a properly scoped statistic on prison occupancy.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: ['de-grundgesetz', 'coe-space-i-2024', 'de-destatis-strafvollzug-2024'],
      relatedGuides: ['what-is-justice', 'why-justice-systems-need-oversight'],
      restrictedClaims: [GERMANY_PRISON_OCCUPANCY],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Prisons in Germany are administered by the Länder. That follows the general rule of Article 83 of the Basic Law, under which the Länder execute federal laws in their own right, and it has a consequence that shapes every number you will read about German imprisonment: there is no single national prison system to measure.',
          claim: 'fact',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'A statistic assembled from sixteen systems',
          text: 'The Federal Statistical Office is explicit about this. Of its prison statistics it states: "Die Daten der Strafvollzugsstatistik werden von den Statistischen Ämtern der Länder übermittelt" — the data are transmitted by the statistical offices of the Länder. A German national prison figure is an aggregation of Land systems, not a measurement of one system, and anything derived from it inherits that.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Prison occupancy, stated with its limits',
          text: 'On 31 January 2024, penal institutions in Germany held 59,413 inmates including pre-trial detainees, against a reported total capacity of 72,258 places — a prison density of 82.2 inmates per 100 places (Council of Europe Annual Penal Statistics, SPACE I 2024, Tables 3 and 16). Four qualifications travel with that figure and none is optional. It is a national aggregate of sixteen separately administered systems and describes none of them individually. SPACE I also publishes an adjusted alternative of 55,916 inmates, excluding certain categories, so the headline count depends on the counting definition. The report warns that comparisons of such levels between countries "are always problematic", so this supports no comparison with France or anywhere else. And a national density below 100 does not establish that no individual institution is above its capacity.',
        },
        {
          kind: 'paragraph',
          text: 'Because prison administration is a Land function, conditions, regimes and organisation may differ between Länder. This pilot has not researched any Land prison administration, so it describes none — and a reader should treat a national figure as a starting point for a Land-level question, not an answer to it.',
          claim: 'analysis',
          sources: ['de-grundgesetz'],
        },
        {
          kind: 'callout',
          variant: 'scope',
          title: 'Not covered here',
          text: 'Non-custodial sanctions, probation and community supervision, rehabilitation and reintegration programmes, prison inspection and complaint mechanisms, and the legislative history of prison law have not been researched for this pilot and are not described.',
        },
      ],
      uncertainty: [
        'No Land prison administration has been researched. No claim is made about conditions, regimes or organisation in any Land.',
        'Probation and community supervision structures have not been researched.',
        'Prison oversight and inspection mechanisms have not been researched.',
        'The legislative competence position for prison law is recorded as unknown in the jurisdiction model rather than asserted, because the relevant provisions have not been read.',
      ],
    },
    {
      moduleId: 'sources',
      title: 'Sources for Germany',
      summary:
        'Every source used for the Germany pages, what each supports, how it was verified, and the translation status of each legal text.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      reviewedOn: '2026-07-24',
      factsVerifiedOn: '2026-07-24',
      temporalScope: 'current',
      sources: [
        'de-grundgesetz',
        'de-gvg-141',
        'de-gvg-147',
        'de-stpo-160',
        'de-stpo-163',
        'coe-space-i-2024',
        'de-destatis-strafvollzug-2024',
      ],
      blocks: [
        {
          kind: 'paragraph',
          text: 'The Germany pages rest on seven sources: the Basic Law, four code provisions, one intergovernmental statistical report and one national statistical publication. Each was read directly and confirmed to contain what it is cited for, on 24 July 2026.',
          claim: 'fact',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Translations are not the law',
          text: 'The Basic Law is cited here from the English translation published on Gesetze im Internet, produced by named academics with the Bundestag Language Service and stated to reflect amendments up to 22 March 2025. The GVG and StPO provisions are cited from the authoritative GERMAN text, because the official English translations of those codes were not retrievable as far as the sections needed. In every case the German text is legally authoritative and a translation may lag later amendments — which is why the translation status is recorded on each source record rather than assumed.',
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'A limit on the statistical sources',
          text: 'The Destatis prison-statistics landing page carries no headline total, so no number is taken from it; it is cited for its reference date and for its explicit statement that the data are transmitted by the Länder statistical offices. The one published figure on these pages comes from SPACE I 2024, with its reference date, its adjusted alternative and its own comparability warning all recorded alongside it.',
        },
        {
          kind: 'paragraph',
          text: 'The full register, with the precise scope and stated limitations of every source, is published in the repository at docs/research/germany-source-register.md.',
          claim: 'fact',
        },
      ],
    },

    /* -------------------------------------------------------------------- */
    /* DEFERRED — no route, no sitemap entry, no navigation link            */
    /* -------------------------------------------------------------------- */
    {
      moduleId: 'forensics',
      title: 'Forensic science in Germany',
      summary:
        'The federal forensic institute sits inside the federal police and publishes the accreditation standards it works to — an arrangement the other published forensic pages on this site do not share.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: ['de-bka-kriminaltechnik'],
      blocks: [
        {
          kind: 'paragraph',
          text: 'Forensic work at federal level in Germany is done by the Kriminaltechnische Institut (KT), which is part of the Bundeskriminalamt. The institute states that its guiding principle is the competent handling of forensic questions at the state of forensic science and making optimal use of its resources.',
          claim: 'fact',
          sources: ['de-bka-kriminaltechnik'],
        },
        {
          kind: 'paragraph',
          text: 'It publishes the standards it is accredited to: DIN EN ISO/IEC 17025 as a testing laboratory and DIN EN ISO/IEC 17020 as an inspection body. That is the first accreditation statement carried by any forensic page on this site, and it is worth noting precisely because the other published pages say in terms that accreditation was not established for their systems.',
          claim: 'fact',
          sources: ['de-bka-kriminaltechnik'],
        },
        {
          kind: 'paragraph',
          text: 'The institute names its working areas as crime-scene work, an identification commission (IDKO), firearms and toolmarks, explosives and arson offences, biometrics, materials analysis, information and communications technology, and documents and identity systems.',
          claim: 'fact',
          sources: ['de-bka-kriminaltechnik'],
        },
        {
          kind: 'paragraph',
          text: 'Germany is the counter-case to every other forensic page published here. The Netherlands, Ireland, Portugal, Singapore and New Zealand all place forensic science outside the police — in a justice-ministry agency, an associated office, a State Laboratory, a health authority and a Crown research institute respectively. The German federal institute is inside the federal police force itself.',
          claim: 'analysis',
          sources: ['de-bka-kriminaltechnik'],
        },
        {
          kind: 'callout',
          variant: 'uncertainty',
          title: 'This is the federal institute, and Germany is federal',
          text: 'Policing in Germany is overwhelmingly a Land matter, and the Länder have forensic institutes of their own which do most of the casework. Nothing read here establishes what those are, how they relate to the federal institute, or whether they work to the same standards. A reader should not take this page as a description of German forensic science as a whole.',
        },
      ],
      uncertainty: [
        'The Land forensic institutes, which do most German casework, were not researched and are not described. This page is about the federal institute only.',
        'Whether the Land institutes hold the same accreditation, or any, was not established.',
        'How forensic evidence is commissioned, and how a defence obtains an independent examination, were not researched.',
        'Nothing here establishes what any technique can or cannot show.',
      ],
    },
    {
      moduleId: 'border-and-customs',
      title: 'Borders, customs and immigration in Germany',
      summary:
        'A federal police force holding border protection except where a Land agrees to do it, a customs administration exercising the same federal police tasks at listed crossing points, immigration administration left with the Länder — and above all of it a Union layer the German statutes name themselves.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-09-19',
      factsVerifiedOn: '2026-09-19',
      temporalScope: 'current',
      sources: [
        'de-bpolg-1',
        'de-bpolg-1-2-6',
        'de-bpolg-6',
        'de-zollvg-1',
        'de-bpolzollv-1',
        'de-aufenthg-71',
        'eu-sbc-2016-399-consolidated',
        'eu-sbc-2016-399-oj',
        'eu-ucc-952-2013-consolidated',
        'eu-ucc-952-2013-oj',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page describes, and what it will not',
          text: 'Which bodies exist, what statute constitutes each, and which function that statute gives it. Every body here is described from the law that governs it rather than from another body’s account of it. Nothing below describes enforcement practice, detention, asylum decisions, visa requirements, or how any power is exercised against a person — those are claims of a different kind, needing different evidence, and this platform does not make them.',
        },
        {
          kind: 'paragraph',
          text: 'Two layers govern the German border at once, and the German statutes name the Union layer themselves rather than leaving a reader to infer it. At Union level, [Regulation (EU) 2016/399](/countries/germany/sources) — the Schengen Borders Code — "provides for the absence of border control of persons crossing the internal borders between the Member States of the Union" and "lays down rules governing border control of persons crossing the external borders". Article 22 puts it plainly: "Internal borders may be crossed at any point without a border check on persons, irrespective of their nationality, being carried out." Article 23 adds that this does not affect the exercise of police or other public powers.',
          claim: 'fact',
          sources: ['eu-sbc-2016-399-consolidated'],
        },
        {
          kind: 'paragraph',
          text: 'The Union layer decides what is checked and leaves who checks it to national law. A "border guard" under Article 2(14) is "any public official assigned, in accordance with national law, to a border crossing point … who carries out, in accordance with this Regulation and national law, border control tasks". Article 15 requires Member States to "deploy appropriate staff and resources in sufficient numbers to carry out border control at the external borders", and Article 16(1) requires that control to be carried out by border guards. Goods are a separate regime: the Union Customs Code applies "uniformly throughout the customs territory of the Union", and its customs authorities are "the customs administrations of the Member States".',
          claim: 'fact',
          sources: ['eu-sbc-2016-399-consolidated', 'eu-ucc-952-2013-consolidated'],
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Two Union regimes, two different maps — and a list that has not caught up',
          text: 'Schengen governs checks on PERSONS and the customs union governs GOODS, and the two are not the same territory or the same set of participants. Article 4 of the Union Customs Code enumerates the customs territory Member State by Member State. Some entries carry an express exclusion: the Faroe Islands and Greenland from Denmark, “the Island of Heligoland and the territory of Büsingen” from Germany, Ceuta and Melilla from Spain, Livigno from Italy, and the French overseas countries and territories from France. OTHER ENTRIES ARE BOUNDED RATHER THAN EXCEPTED — the Netherlands appears as “the territory of the Kingdom of the Netherlands in Europe”, which includes a part rather than excluding one. The consolidated list also still enumerates the United Kingdom, the Channel Islands and the Isle of Man, which is a property of a consolidation that states of itself that it has no legal effect. A reader who takes this list for the current map of either regime will be wrong in more than one way. Which states apply the Schengen acquis, and how these maps differ in detail, is not established on this page.',
        },
        {
          kind: 'paragraph',
          text: 'At national level the border police function is federal, and the statute immediately qualifies it. The Bundespolizei "wird in bundeseigener Verwaltung geführt" and is "eine Polizei des Bundes im Geschäftsbereich des Bundesministeriums des Innern" (§ 1(1) BPolG). Section 2(1) gives it border-police protection of federal territory — "soweit nicht ein Land im Einvernehmen mit dem Bund Aufgaben des grenzpolizeilichen Einzeldienstes mit eigenen Kräften wahrnimmt": except where a Land, by agreement with the Federation, does that work with its own forces. Which Länder have such an agreement was not researched and is not claimed here.',
          claim: 'fact',
          sources: ['de-bpolg-1', 'de-bpolg-1-2-6'],
        },
        {
          kind: 'paragraph',
          text: 'What "Grenzschutz" covers is listed rather than left general. Section 2(2) gives police surveillance of the borders; police control of cross-border traffic, including checking border-crossing documents and entitlement to cross, border search, and averting dangers; and averting dangers to the security of the border in the border area to a depth of 30 kilometres inland and 50 kilometres from the seaward boundary. Beyond the German territorial sea, § 6 has the Bundespolizei take the measures Germany is entitled to take under international law — "Unbeschadet der Zuständigkeit anderer Behörden oder der Streitkräfte": without prejudice to other authorities or the armed forces.',
          claim: 'fact',
          sources: ['de-bpolg-1-2-6', 'de-bpolg-6'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title:
            'The customs administration exercises federal police tasks, and neither website has to say so',
          text: 'This is the arrangement a reader would not find by reading either agency. A regulation — the BPolZollV — provides that "unbeschadet der Aufgaben der Bundespolizei" the customs administration is given the tasks of police surveillance of the borders, police control of cross-border traffic at the crossing points listed in an annex and outside them, and the removal of disturbances and averting of dangers to border security — each cross-referenced to the subsection of § 2(2) BPolG that creates it. So the same statutory border-police tasks are exercised by two federal administrations, and the word "unbeschadet" means the Federal Police does not lose them. The annex was not read, so which crossing points are listed is not established here.',
        },
        {
          kind: 'paragraph',
          text: 'Goods are the customs administration’s own subject, and its statute ties itself to the Union instrument. Section 1(1) ZollVG subjects traffic in goods across the border of the customs territory of the European Union to customs supervision, securing "die Erhebung der Einfuhr- und Ausfuhrabgaben sowie die Einhaltung des Zollrechts" — and defines the Union Customs Code by name as "die Verordnung (EU) Nr. 952/2013 … in der jeweils geltenden Fassung". The national and Union layers are joined by the German text itself, not by inference here.',
          claim: 'fact',
          sources: ['de-zollvg-1', 'eu-ucc-952-2013-consolidated'],
        },
        {
          kind: 'paragraph',
          text: 'Immigration administration sits somewhere else again, and it is not federal. Under § 71(1) AufenthG, "für aufenthalts- und passrechtliche Maßnahmen und Entscheidungen nach diesem Gesetz … sind die Ausländerbehörden zuständig", with each Land government determining which authority is competent and each Land designating a central body for carrying out removals. Section 71(3) gives the authorities charged with police control of cross-border traffic competence for refusal of entry and turning back at the border, and for removals at the border in listed circumstances — and identifies an internal border by citing "Artikel 2 Nummer 1 der Verordnung (EU) 2016/399". Administering who may stay is therefore a Land function; acting at the border is the border authorities’.',
          claim: 'fact',
          sources: ['de-aufenthg-71', 'eu-sbc-2016-399-consolidated'],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'A fourth way to divide a border',
          text: 'Every system described here is set side by side in [who guards the border](/comparisons/who-guards-the-border), where Germany is the only one with a supranational layer above it. The systems described here before it each drew one line. [Canada](/countries/canada/border-and-customs) divides by organisation — one agency at the ports of entry, the federal police between them. The [United States](/countries/united-states/border-and-customs) draws that same line inside one agency and splits the immigration function across three. [Australia](/countries/australia/border-and-customs) puts one force inside a department holding customs, migration and maritime powers together, and keeps biosecurity out entirely. Germany divides by STATUTORY TASK rather than by organisation: the same border-police tasks, created once in § 2(2) BPolG, are exercised by two federal administrations at once, while the question of who may remain is not a federal question at all. And it is the first described here with a supranational layer above it that its own statutes cite by number.',
        },
      ],
      uncertainty: [
        'Which Länder perform border-police duties with their own forces under § 2(1) BPolG was not researched. The statute provides for the arrangement; nothing read establishes who uses it, and no Land is named on this page.',
        'The annex to the BPolZollV listing the crossing points where customs exercises Federal Police tasks was NOT read. Which crossing points those are is not established.',
        'The powers themselves were not researched. These pages establish which body holds which task, not what a border guard or customs officer may do, and nothing here should be read as describing a power.',
        'The Bundesamt für Migration und Flüchtlinge is not described. Section 71 AufenthG does not make it competent for the measures set out above, and its own functions were not researched.',
        'Asylum procedure is not described anywhere on this page, and neither is detention, refusal at the border in any individual case, or any visa requirement.',
        'Which states apply the Schengen acquis, and the precise differences between the Schengen area and the Union customs territory, were not established. Both maps are named as different; neither is drawn here.',
        'The Union texts relied on for current wording are the consolidated versions, which state of themselves that they are "meant purely as a documentation tool" with "no legal effect". The authentic instruments are the Official Journal versions, which are cited beside them and carry no later amendment.',
        'Land police forces, the Zollkriminalamt, and any maritime body other than the Bundespolizei were not researched, and their roles at the border are not established here.',
        'No figure of any kind appears on this page. Staffing, crossing counts and traffic volumes were not established and are not published.',
      ],
    },
    {
      moduleId: 'oversight',
      title: 'Oversight and accountability in Germany',
      summary:
        'What the federal level provides — a right of petition held by every person, the Bundestag committee that must handle it, and a data-protection supervisor whose competence stops at the courtroom door. Police complaints in Germany are a Land matter and are not described here.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'not-required',
      updatedOn: '2026-09-18',
      reviewedOn: '2026-09-18',
      factsVerifiedOn: '2026-09-18',
      temporalScope: 'current',
      sources: [
        'de-gg-art-17-petitionsrecht',
        'de-gg-art-45c-petitionsausschuss',
        'de-bdsg-9-zustaendigkeit',
        'de-bdsg-10-unabhaengigkeit',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'This page describes the federal level, and Germany’s police are not federal',
          text: 'Policing in Germany is overwhelmingly a matter for the Länder, and so are the arrangements for complaining about it. Those arrangements differ from one Land to the next and none of them was read for this page. What is described here is what federal law establishes for federal bodies. A reader who takes this page for an account of how to complain about a police officer in Germany will be reading the wrong page.',
        },
        {
          kind: 'paragraph',
          text: 'The German federal level does not provide what a reader arriving from a centralised system expects to find: there is no single federal body here with a general mandate to investigate complaints against the police. What federal law provides instead is narrower and more precisely drawn — a constitutional right to complain, a parliamentary committee that must deal with what that right sends it, and a supervisory office with one subject-matter and a stated boundary.',
          claim: 'analysis',
          sources: ['de-gg-art-17-petitionsrecht', 'de-gg-art-45c-petitionsausschuss'],
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Artikel 17 GG — the right of petition',
              description:
                'The Basic Law provides: “Jedermann hat das Recht, sich einzeln oder in Gemeinschaft mit anderen schriftlich mit Bitten oder Beschwerden an die zuständigen Stellen und an die Volksvertretung zu wenden.” Two words in that sentence do the work. It is “Jedermann” — every person, not every citizen, so the right does not turn on nationality. And it runs in two directions at once: to the competent authorities, and to the representative assembly. A complaint about an administration can therefore be addressed to parliament rather than only to the administration complained of.',
            },
            {
              term: 'Artikel 45c GG — the Petitionsausschuss',
              description:
                'The Basic Law continues: “Der Bundestag bestellt einen Petitionsausschuß, dem die Behandlung der nach Artikel 17 an den Bundestag gerichteten Bitten und Beschwerden obliegt”, and then: “Die Befugnisse des Ausschusses zur Überprüfung von Beschwerden regelt ein Bundesgesetz.” The committee is constitutionally required and its handling duty is constitutionally imposed. Its investigative POWERS are not in the Basic Law at all; they are left to ordinary federal legislation, which was not read for this page. So this page states that the committee exists and must handle what reaches it, and states nothing about what it can compel.',
            },
            {
              term: 'Die oder der Bundesbeauftragte für den Datenschutz — the federal data-protection supervisor',
              description:
                '§ 9 BDSG makes this office “zuständig für die Aufsicht über die öffentlichen Stellen des Bundes, auch soweit sie als öffentlich-rechtliche Unternehmen am Wettbewerb teilnehmen”. § 10 BDSG states that it acts “völlig unabhängig”, is subject to “weder direkter noch indirekter Beeinflussung von außen”, and neither seeks nor accepts instructions — while remaining subject to audit by the Bundesrechnungshof “soweit hierdurch ihre oder seine Unabhängigkeit nicht beeinträchtigt wird”. One subject-matter, federal bodies only, independence stated absolutely and then qualified in exactly one named respect.',
            },
          ],
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'The most useful sentence on this page is a negative one',
          text: '§ 9 BDSG does not stop at saying what the supervisor supervises. It adds that the office “ist nicht zuständig für die Aufsicht über die von den Bundesgerichten im Rahmen ihrer justiziellen Tätigkeit vorgenommenen Verarbeitungen” — it is not competent over what the federal courts do in their judicial capacity. A page that listed this office among the bodies watching the German justice system, and omitted that sentence, would describe an institution that does not exist. Supervisory competence that stops at the courtroom door is a different arrangement from one that does not, and the difference is deliberate.',
        },
        {
          kind: 'paragraph',
          text: 'Independence is worth reading carefully here rather than accepting as a label. § 10 BDSG does not say the office is independent and leave it there. It states the independence in absolute terms, forbids indirect influence as well as direct, forbids the office from even seeking instructions — and then names the single exception, financial audit, with its own internal limit attached. That is an arrangement somebody drafted, and the shape of the exception tells a reader more about the independence than the adjective does.',
          claim: 'analysis',
          sources: ['de-bdsg-10-unabhaengigkeit'],
        },
        {
          kind: 'paragraph',
          text: 'How this system compares with others on four structural questions about oversight — including how far each arrangement actually reaches — is set out in [who watches the justice system, and how far they reach](/comparisons/who-watches).',
          claim: 'fact',
        },
      ],
      uncertainty: [
        'The Land-level arrangements were not researched. Police complaints in Germany are handled at Land level, the arrangements differ between Länder, and none of them is described here. Nothing on this page should be read as telling anyone how to complain about a police officer.',
        'The powers of the Petitionsausschuss were not established. Article 45c leaves them to a federal law, that law was not read, and so this page says the committee must handle petitions without saying what it may compel.',
        'The Land data-protection supervisors were not researched. § 9 BDSG covers federal bodies; the equivalent offices for the Länder rest on other statutes that were not read.',
        'Parliamentary committees of inquiry, judicial review of administrative acts, and the disciplinary law applying to federal officials were not researched and are not described.',
      ],
    },
    {
      moduleId: 'police-recruitment',
      title: 'Police recruitment in Germany',
      summary:
        'There is no German police recruitment. Each Land recruits separately, with its own entry tracks and its own requirements, and the federal police recruits separately again.',
      status: 'published',
      review: 'fact-checked',
      safetyReview: 'cleared',
      updatedOn: '2026-10-10',
      reviewedOn: '2026-09-06',
      factsVerifiedOn: '2026-09-06',
      temporalScope: 'current',
      sources: [
        'de-berlin-polizei-ausbildung',
        'de-berlin-polizei-studium',
        'de-bayern-polizei-ausbildung',
      ],
      relatedGuides: [
        'who-recruits-police-officers',
        'police-training-and-police-education',
        'do-police-officers-need-a-degree',
        'when-a-recruitment-requirement-is-campaign-specific',
      ],
      blocks: [
        {
          kind: 'callout',
          variant: 'scope',
          title: 'What this page covers, and what it deliberately does not claim',
          text: 'This page is about the STRUCTURE of German police recruitment, not about German requirements — because there are none at national level. Two Länder were researched, Berlin and Bavaria, and they appear here as labelled examples of separate recruiters. Nothing here describes the other fourteen Länder or the Bundespolizei. Verified on 6 September 2026.',
        },
        {
          kind: 'paragraph',
          text: 'Asking what the German police entry requirements are presupposes a single recruiter. There is not one. Policing is organised at Land level, each Land police force recruits on its own terms, and the Bundespolizei recruits separately again. A requirement established for one Land is evidence about that Land.',
          claim: 'analysis',
        },
        {
          kind: 'paragraph',
          text: 'The [United States](/countries/united-states/police-recruitment) reaches the same answer from a different direction. Germany has no national recruiter because policing is organised at Land level with the federal police recruiting separately again; the United States has none because policing is carried out by a large number of separate employers at municipal, county, state and federal level. In both, asking for the national requirements asks for something that does not exist.',
        },
        {
          kind: 'callout',
          variant: 'analysis',
          title: 'Which makes one habit especially misleading',
          text: 'Because Berlin publishes recruitment material in an accessible form, Berlin\u2019s rules are easy to find and easy to repeat as though they were national. They are not. This page names the Land beside every fact for exactly that reason.',
        },
        {
          kind: 'definitionList',
          items: [
            {
              term: 'Berlin — two tracks, entered at different education levels',
              description:
                'The mittlerer Dienst is a Vorbereitungsdienst of "2 ½ Jahre", entered on the erweiterte Berufsbildungsreife, or on the Berufsbildungsreife together with a completed two-year vocational training and two years of work, and leading to appointment as Polizeimeisterin or Polizeimeister. The gehobener Dienst is a course of study: "Das Studium dauert 3 Jahre und ist in 15 abgeschlossene Module gegliedert", requiring "mindestens die Fachhochschulreife/das Abitur oder einen als gleichwertig anerkannten Bildungsstand" — the Fachhochschulreife, the Abitur or a recognised equivalent — and awarding a Bachelor of Arts.',
            },
            {
              term: 'Bavaria — a different structure with different names',
              description:
                'Bavaria organises entry by Qualifikationsebene. The 2. Qualifikationsebene Ausbildung is described as "2,5 Jahre", divided into five sections of six months. The Bavarian page consulted does not state the school qualification required, and none is claimed here.',
            },
            {
              term: 'What the two examples establish together',
              description:
                'Not a German rule, but the absence of one: two Länder use different vocabulary, different structures and separate recruitment. The comparison is the finding.',
            },
          ],
        },
        {
          kind: 'paragraph',
          text: 'One point does carry across both examples: entry at the higher track is a course of study, and it is the study that awards a degree. Neither example requires a degree to enter — Berlin requires a school-leaving qualification for the gehobener Dienst and awards the Bachelor of Arts on completion.',
          claim: 'fact',
          sources: ['de-berlin-polizei-studium'],
        },
        {
          kind: 'callout',
          variant: 'safety',
          title: 'What this page will not tell you',
          text: 'It states no age, nationality, medical or fitness requirement for any Land, because none was researched. It cannot tell any individual whether they are eligible anywhere in Germany.',
        },
        {
          kind: 'callout',
          variant: 'note',
          title: 'Where the current requirements live',
          text: 'With the police of the individual Land, or with the Bundespolizei, each of which publishes its own recruitment material. There is no single national source to point to, and that is the substance of this page. This platform is not affiliated with any German police force and does not accept applications.',
        },
      ],
      uncertainty: [
        'Fourteen of the sixteen Länder were NOT RESEARCHED, and neither was the Bundespolizei. Nothing here describes them.',
        'Age, nationality, residency, medical, fitness and vetting requirements were NOT RESEARCHED for any Land, including Berlin and Bavaria.',
        'The Bavarian source does not state a required school qualification, so none is stated here.',
        'Whether the Länder coordinate any minimum standard between them was NOT ESTABLISHED.',
      ],
    },
    {
      moduleId: 'history',
      title: 'Institutional history of Germany',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'German institutional history spans the German Empire, the Weimar Republic, the National Socialist dictatorship, the Federal Republic, the German Democratic Republic and reunified Germany. Each requires archival and scholarly sources that have not been consulted, and claims of institutional continuity across those ruptures require evidence rather than inference. This is the module where writing from general knowledge would do the most damage, so it is the module most clearly deferred.',
    },
    {
      moduleId: 'timeline',
      title: 'Institutional timeline for Germany',
      summary: 'Not yet researched.',
      status: 'draft',
      review: 'unreviewed',
      safetyReview: 'not-required',
      updatedOn: '2026-07-24',
      temporalScope: 'mixed',
      sources: [],
      blocks: [],
      deferredReason:
        'A timeline requires every milestone to carry its own verified source and a jurisdiction. The dated facts established in this pilot — the Basic Law of 23 May 1949 and the amendment date of the translation used — are not a timeline, and filling the gap with recalled dates across six constitutional orders is precisely the decorative-timeline failure the standards warn against.',
    },
  ],
};
