import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { ROUTED_TRAINING_INSTITUTIONS } from '@/content/training-institutions';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { getInstitutionType, ROUTED_INSTITUTION_TYPES } from '@/content/institutions';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';

/**
 * Waves 61-65 - the legal, taxonomy and scope decisions, held to their evidence.
 *
 * Three verdicts in this programme were declines, and a decline is the kind of result that rots
 * quietly: nobody notices when the reason for it is deleted, because nothing on the site
 * changes. These tests are what make each of them a decision that has to be re-argued rather
 * than a paragraph somebody tidies away.
 */

const prose = (path: string) => readFileSync(path, 'utf8').replace(/\s+/g, ' ');

const W62 = 'docs/research/wave-62-statutory-training-evidence.md';
const W63 = 'docs/research/wave-63-border-customs-decision.md';
const W64 = 'docs/research/wave-64-recovery-and-supranational.md';

describe('Wave 62 - current law, not merely law', () => {
  it('the record states the result and does not soften it', () => {
    const text = prose(W62);
    expect(text, 'the 0-of-5 result has been softened').toMatch(
      /Result: 0 of 5 accepted\. All five remain deferred on the operator requirement/,
    );
  });

  it('records the currency of the instrument it read, not just its name', () => {
    /*
     * "A statute is not automatically current merely because an official database hosts it."
     * The Canadian consolidation states the date it is current to, and that date is the reason
     * the finding means anything: the Act as it stands today does not mention the College.
     */
    const text = prose(W62);
    expect(text, 'the currency date of the RCMP Act is gone').toMatch(/current to 2026-07-21/);
    expect(text, 'the finding that the Act is silent is gone').toMatch(
      /No mention of the Canadian Police College anywhere in the Act/i,
    );
  });

  it('records that the unofficial mirror was refused', () => {
    const text = prose(W62);
    expect(text, 'the unofficial-mirror refusal is no longer recorded').toMatch(
      /unofficial mirror, which the brief forbids/i,
    );
  });

  it('no source in the registry is an unofficial legal mirror', () => {
    /*
     * The structural half. The decision record can say the mirror was refused; this asserts it
     * is not in the corpus.
     */
    const MIRRORS = /zakonypreludi|lexology|wikisource|wikipedia|legislationline/i;
    const offenders = SOURCES.filter((s) => MIRRORS.test(s.url ?? '')).map((s) => s.id);
    expect(offenders, 'an unofficial legal mirror entered the source registry').toEqual([]);
  });

  it('the five deferred candidates are still absent from the training family', () => {
    const published = new Set(ROUTED_TRAINING_INSTITUTIONS.map((i) => i.slug));
    for (const slug of [
      'canadian-police-college',
      'estonian-academy-of-security-sciences',
      'akademia-policajneho-zboru',
      'criminalistic-police-university',
      'svp-national-police-academy',
    ]) {
      expect(published.has(slug), `${slug} was published without an operator`).toBe(false);
    }
  });
});

describe('Wave 63 - the border and customs decisions', () => {
  it('border-and-customs-authority is routed and coast-guard is not', () => {
    expect(PUBLIC_ROUTE_PATHS).toContain('/institutions/border-and-customs-authority');
    expect(
      PUBLIC_ROUTE_PATHS,
      'coast-guard was routed; the corpus holds one coast guard and one member is not a page',
    ).not.toContain('/institutions/coast-guard');
  });

  it('the routed type has at least three instances across at least three systems', () => {
    const instances = ROUTED_POLICE_INSTITUTIONS.filter((i) =>
      (i.relatedInstitutionTypes ?? []).includes('border-and-customs-authority'),
    );
    expect(instances.length, 'the type fell below three instances').toBeGreaterThanOrEqual(3);
    expect(
      new Set(instances.map((i) => i.countryCode)).size,
      'the type fell below three systems',
    ).toBeGreaterThanOrEqual(3);
  });

  it('a dedicated border police and a coast guard are NOT instances of it', () => {
    /*
     * The distinctions the page is named for. Romania's border police has no customs function
     * and Argentina's Prefectura works a maritime boundary; both are named on the page as
     * exclusions, and neither may drift into being an instance.
     */
    for (const slug of ['politia-de-frontiera-romana', 'prefectura-naval-argentina']) {
      const record = ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === slug);
      expect(record, `${slug} is missing from the corpus`).toBeDefined();
      expect(
        (record!.relatedInstitutionTypes ?? []).includes('border-and-customs-authority'),
        `${slug} became an instance of the type that exists to exclude it`,
      ).toBe(false);
    }
  });

  it('the type claims no arrest power for any member', () => {
    const type = getInstitutionType('border-and-customs-authority')!;
    expect(type, 'the type is no longer routed').toBeDefined();
    const claims = [
      type.summary,
      type.purpose ?? '',
      type.presenceNote,
      ...type.typicalMandate,
      ...type.distinguishingFeatures,
    ].join(' ');
    expect(
      /\b(?:arrest|detain|powers of arrest)\b/i.test(claims),
      'the type asserts arrest or detention powers that no source establishes',
    ).toBe(false);
    /*
     * And it says so explicitly rather than merely omitting it. The note must be about the
     * power of arrest itself, not a passing mention of "arrest authority" inside a broader
     * caveat: a guard satisfied by any occurrence of the word would survive the deletion of
     * the only sentence that does the work.
     */
    const declaresArrestUnestablished = (type.uncertainty ?? []).some(
      (note) => /powers? of arrest/i.test(note) && /\bnot\b[^.]*\bestablish/i.test(note),
    );
    expect(
      declaresArrestUnestablished,
      'the page no longer states that no arrest power is established',
    ).toBe(true);
  });

  it('the type explains its exclusions rather than only its members', () => {
    const type = getInstitutionType('border-and-customs-authority')!;
    const confusions = type.commonConfusions.join(' ');
    for (const excluded of ['Bundespolizei', 'Frontier', 'Prefectura']) {
      expect(confusions, `the exclusion naming ${excluded} is gone`).toMatch(
        new RegExp(excluded, 'i'),
      );
    }
  });

  it('the only country border module routed is one that passed the gate', () => {
    /*
     * SUPERSEDED DELIBERATELY, and this is the comment the previous version asked for.
     *
     * It used to assert that no country border module was routed at all. It said: "It is
     * deliberately NOT deleted. If the gate list ever gains a country, this test failing is the
     * signal that a Wave 63 decision has been superseded deliberately rather than eroded, and
     * whoever does it has to come here and say so."
     *
     * The gate list has gained a country. Canada. The Wave 63 decision was made when no gate
     * existed and a flat prohibition was the only safe rule; the gate now exists, has four written
     * conditions, and Canada satisfies them on sources this corpus holds — every body at the border
     * stating its own role, with the division that no agency page states taken from section 4 of
     * the Immigration and Refugee Protection Act. The condition-by-condition reasoning is in
     * tests/content/wave73-border-gate.test.ts, where the gate lives.
     *
     * WAVE 94 — and coming here to say so a second time, as this test requires.
     *
     * The list has gained the United States. Wave 73 failed it on condition 1, in terms worth
     * repeating: "a module written now would describe the American border as CBP describes it".
     * That stayed true for exactly as long as the only thing read was an agency's about page.
     *
     * What changed is the route rather than the agencies. The United States Code is served as
     * static HTML by the Government Publishing Office, and it states the division that no agency
     * page states: 6 U.S.C. § 211(c)(8) requires CBP to act "in coordination with U.S. Immigration
     * and Customs Enforcement and United States Citizenship and Immigration Services" in enforcing
     * all immigration laws. Three named agencies, one function, written into the law.
     *
     * Condition 4 nearly caught this wave, and should have. The first draft left the maritime
     * dimension unestablished because uscg.mil answers HTTP 403 — a body with a material border
     * role among the unread, which is exactly what condition 4 forbids. The Code was already open
     * on the same publisher for the other three agencies; 14 U.S.C. §§ 102 and 522 establish the
     * Coast Guard's role without its own site. That is the fifth time this programme has recorded
     * the route that failed as though it were the only route to the fact, and the first time it
     * was caught inside the wave rather than after it.
     *
     * WAVE 95 — a third country, and the third time this comment has been extended on purpose.
     *
     * Australia. Both its agency sites serve client-rendered shells with no page content, so the
     * module is written entirely from statutes: the Australian Border Force Act 2015 and the
     * Biosecurity Act 2015. The Federal Register of Legislation serves an Angular shell at
     * /latest/text and the document itself as static HTML inside the EPUB package — the fourth
     * national portal in this programme found to have a static route behind a rendered front.
     *
     * This wave also changed the gate's own publisher test, and that change deserves the same
     * scrutiny as adding a country. The test counted distinct publishers, which measures the body
     * only while the sources are agency pages. Two Acts from one legislation register are one
     * publisher and two authorities, and the old count would have refused them while accepting two
     * pages from a single department's website — exactly backwards. It now keys on the authority:
     * a statute counts by its own title. The rule is unchanged; the proxy was wrong.
     *
     * WAVE 98 — a fourth country, and the first with a layer of law above the national one.
     *
     * Germany. Four bodies, four constituting texts: the Bundespolizei from the BPolG, the customs
     * administration from the ZollVG and — for the Federal Police border tasks it exercises at
     * listed crossing points — from the BPolZollV, and the Ausländerbehörden from § 71 AufenthG.
     * Above them, Regulation (EU) 2016/399 and Regulation (EU) No 952/2013, resolved in Wave 97
     * through the Publications Office's Cellar metadata and cited BY NUMBER in the German statutes
     * themselves, so condition 2 is established from both directions rather than asserted.
     *
     * France was researched as the alternative candidate and declined on condition 1. Its border
     * police is unreachable (HTTP 403 on interieur.gouv.fr and police-nationale.interieur.gouv.fr)
     * and so is its statute portal (legifrance.gouv.fr answers 403 at its own ROOT, not merely on a
     * guessed path). A French module would have described the border with its principal body taken
     * from somebody else's account, which is the thing condition 3 exists to forbid.
     *
     * WAVE 125 — a seventh country, and the first admitted after being refused twice.
     *
     * Italy. Wave 117 and Wave 120 both declined it on condition 1, both times because the
     * principal body could not be read: the Polizia di Stato assembles its navigation in the
     * browser and exposes no path to the frontier police, so both attempts reached the customs
     * agency and the Guardia di Finanza and stopped. Wave 120 recorded that plainly — "building an
     * Italian border from those two with its principal body missing is what condition 3 forbids".
     *
     * What changed is the route, for the sixth time in this programme and by now unmistakably the
     * pattern: the fact was never behind the agency site. Italy is written entirely from
     * consolidated primary law on the state portal of law in force, each act reached through its
     * own NIR URN. Legge 189/2002 art. 35 establishes the Direzione centrale dell'immigrazione e
     * della polizia delle frontiere inside the Department of Public Security and says what it is
     * for — the principal body, stated by the statute that creates it rather than by a homepage.
     *
     * Condition 4 is where this wave had to be careful, and two limits are recorded rather than
     * closed. No maritime BODY is named anywhere in what was read: art. 12 of the consolidated
     * immigration act gives the power to "an Italian ship in police service" and leaves the manner
     * of naval intervention to a decree of four ministers that was not read. And nothing read
     * names a border control post, so the biosecurity answer allocates a function between two
     * ministries and a devolved health administration without reaching any crossing. Both are in
     * the row, in the module, and in the asymmetry note — not rounded to a yes or a no.
     *
     * What is NOT superseded is the thing the Wave 63 decision was protecting: that a border page
     * must not collapse several authorities into a single "border force". That is now enforced by
     * the gate rather than by an absence, which is a stronger guarantee than this test ever was.
     * Italy is the clearest case for it yet: four bodies, four statutes, and no Italian instrument
     * that joins them.
     */
    const modules = PUBLIC_ROUTE_PATHS.filter((p) =>
      /^\/countries\/[^/]+\/(border|customs|immigration)/.test(p),
    );
    /*
     * WAVE 142 replaced a literal list with the property it stood for. The list had to be edited by
     * hand each time a country passed the gate, which made it a record of the last edit rather than a
     * guard. The property is that nothing is routed except a published module that also carries a
     * comparison row — the row is what the gate list in wave73-border-gate.test.ts vouches for — and
     * that none of the countries already through the gate has quietly dropped out.
     */
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    ).map((d) => `/countries/${d.slug}/border-and-customs`);
    expect(modules.sort(), 'a country border module appeared below its own gate').toEqual(
      published.sort(),
    );
    const rows = new Set(
      BORDER_STRUCTURES.map((r) => `/countries/${r.countrySlug}/border-and-customs`),
    );
    for (const path of modules) {
      expect(rows.has(path), `${path} is routed without a comparison row`).toBe(true);
    }
    expect(modules).toEqual(
      expect.arrayContaining([
        '/countries/australia/border-and-customs',
        '/countries/canada/border-and-customs',
        '/countries/germany/border-and-customs',
        '/countries/italy/border-and-customs',
        '/countries/netherlands/border-and-customs',
        '/countries/spain/border-and-customs',
        '/countries/united-states/border-and-customs',
      ]),
    );
  });

  it('the decision record keeps both verdicts', () => {
    const text = prose(W63);
    expect(text).toMatch(/`border-and-customs-authority` — \*\*ROUTED\*\*/);
    expect(text).toMatch(/`coast-guard` — \*\*REMAINS HUB-ONLY\*\*/);
  });
});

describe('Wave 64 - a recovered record carries its evidence with it', () => {
  const botswana = () =>
    ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === 'botswana-police-service')!;

  it('cites the Act with the provision, not merely the Act', () => {
    /*
     * "The Police Act" is a name; "Section 6 of the Police Act, Cap. 21:01" is a citation a
     * reader can check. The record rests entirely on the government quoting that provision,
     * so the provision is the part that cannot be dropped.
     */
    const record = botswana();
    expect(record.whatItIs, 'the record cites an Act without the provision').toMatch(
      /Section \d+ of the Police Act, Cap\. 21:01/,
    );
  });

  it('never states what the Act provides as if the Act had been read', () => {
    /*
     * The Act itself was not fetched. Every sentence about it is a report of the government's
     * citation of it, and the difference has to survive editing: "as the Police Act provides"
     * claims a reading that never happened.
     */
    const record = botswana();
    const fields = [
      record.summary,
      record.whatItIs,
      record.jurisdictionNote ?? '',
      record.oversightNote ?? '',
      ...(record.uncertainty ?? []),
    ];
    for (const field of fields) {
      if (!/Police Act/i.test(field)) continue;
      expect(
        /government|quote|cite|citation|not fetched|statutory (?:mandate|basis|wording)/i.test(
          field,
        ),
        'the record states what the Police Act provides as if the Act had been read',
      ).toBe(true);
    }
    expect(
      (record.uncertainty ?? []).join(' '),
      'the record no longer admits the Act itself was not fetched',
    ).toMatch(/Police Act, Cap\. 21:01 was not fetched/i);
  });

  it('keeps the scope and the limits on the source it was recovered from', () => {
    const source = getSource('bw-police-gov')!;
    expect(source.note, 'the source note lost the scope that bounds it').toMatch(
      /^SCOPE: the Botswana Police Service only\./,
    );
    expect(
      source.note,
      'the source note no longer records that the Act itself was not fetched',
    ).toMatch(/The Police Act itself was NOT fetched/);
  });

  it('names the department it found without saying what the department does', () => {
    /*
     * The government's page lists an "International Law Enforcement Agency" among the
     * service's departments, and nothing more. The name invites exactly the over-reading this
     * programme declined elsewhere - a reader maps it onto INTERPOL-style cooperation and the
     * platform has said something it cannot support. The row names it and stops, and the
     * sentence that makes it stop is the one under guard.
     */
    const row = POLICING_STRUCTURES.find((r) => r.countryCode === 'BW')!;
    expect(row, 'the Botswana comparison row is gone').toBeDefined();
    expect(
      row.asymmetryNote ?? '',
      'the row describes a department whose work was not established',
    ).toMatch(/What that department does was NOT established/);
  });

  it('every official destination agrees with the source cited for it', () => {
    /*
     * `officialUrlSourceId` is the claim that a named source is where this destination came
     * from. If the two point at different hosts the citation is decorative, and a record can
     * be pointed anywhere while still looking sourced.
     */
    const host = (url: string) => new URL(url).host.replace(/^www\./, '');
    for (const institution of ROUTED_POLICE_INSTITUTIONS) {
      if (!institution.officialUrl || !institution.officialUrlSourceId) continue;
      const source = getSource(institution.officialUrlSourceId);
      expect(source, `${institution.slug} cites a source that does not exist`).toBeDefined();
      expect(
        source!.url,
        `${institution.slug} cites a source with no address of its own`,
      ).toBeDefined();
      const a = host(institution.officialUrl);
      const b = host(source!.url!);
      /*
       * Same site, not the same string: a body may publish at `web.example.gov` while the
       * page that evidences it sits at `example.gov`. What this refuses is a destination on
       * an unrelated host wearing a citation that points somewhere else entirely.
       */
      expect(
        a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`),
        `${institution.slug}: the official destination (${a}) does not agree with the source cited for it (${b})`,
      ).toBe(true);
    }
  });
});

describe('Wave 64 - the retry was bounded, and the record says how', () => {
  /*
   * Part A is a research method, and a method that is not written down is not a method. The
   * record is the only place the boundaries live: which candidates were deliberately NOT
   * retried, what was never done to reach one, and whether every candidate retried is
   * accounted for in the result. Each of these deleted itself silently under mutation.
   */

  it('records that bot-walled candidates were excluded rather than retried', () => {
    const text = prose(W64);
    expect(
      text,
      'the record no longer records that bot-walled candidates were excluded from the retry',
    ).toMatch(/Every candidate that returned HTTP 403 in Wave 57 was excluded/);
    expect(text, 'the reason a 403 is not a transient failure is gone').toMatch(
      /A bot wall is a refusal, not a transient failure/,
    );
  });

  it('denies each forbidden research method by name', () => {
    const text = prose(W64);
    for (const denial of [
      /No bot protection was bypassed/,
      /no proxy rotated/,
      /no browser spoofed/,
      /no CAPTCHA solved/,
      /no archived third-party copy used as current proof/,
    ]) {
      expect(text, `the record no longer denies the forbidden methods: ${denial}`).toMatch(
        denial,
      );
    }
    expect(text, 'the record no longer bounds the paths that were tried').toMatch(
      /No guessed deep paths/,
    );
  });

  it('accounts for every retried candidate, and retries no more than the register holds', () => {
    /*
     * Arithmetic is the cheapest honesty check there is. If the classifications do not sum to
     * the number retried, some candidates went unreported - and the one direction that matters
     * is the one where failures quietly disappear.
     */
    const text = prose(W64);
    const counts = /register holds (\d+) declined candidates\. (\d+) were retried/.exec(text);
    expect(
      counts,
      'the record no longer states how many were retried, out of how many',
    ).not.toBe(null);
    const register = Number(counts![1]);
    const retried = Number(counts![2]);
    expect(
      retried,
      'the record retried more candidates than the register holds',
    ).toBeLessThanOrEqual(register);

    const rows = [...text.matchAll(/\| ([A-Za-z*][^|]*?) +\| +\*{0,2}(\d+)\*{0,2} +\|/g)];
    const sum = rows.reduce((n, r) => n + Number(r[2]), 0);
    expect(rows.length, 'the classification table is gone').toBeGreaterThanOrEqual(5);
    expect(
      sum,
      `the classification table does not account for every retried candidate: ${sum} of ${retried}`,
    ).toBe(retried);
  });

  it('keeps the finding that the selection heuristic was wrong', () => {
    /*
     * The uncomfortable half of the result. "Likely transient" was a guess, it was wrong for
     * almost every candidate it picked, and deleting that leaves a wave that looks like it
     * merely had bad luck.
     */
    const text = prose(W64);
    expect(text, 'the record no longer reports that the selection heuristic failed').toMatch(
      /The expectation was wrong, and that is the finding/,
    );
    expect(text, 'the reason the heuristic failed is gone').toMatch(
      /They were never transient; they are unreachable from here/,
    );
  });
});

describe('Wave 64 - the decline is argued, not asserted', () => {
  it('applies both scope-gate criteria to the candidates', () => {
    const text = prose(W64);
    expect(text, 'the record no longer applies the scope gate criteria').toMatch(
      /Gate criterion 1 asks for \*\*three bodies that fit one coherent, accurately named family/,
    );
    expect(text, 'the second gate criterion is gone').toMatch(
      /Gate criterion 2 asks whether existing families can represent them/,
    );
  });

  it('says why each existing family fails rather than that none fits', () => {
    /*
     * "No existing family fits" is a conclusion. The three sentences that earn it name a
     * family each and say what is false about it, and those are what a later wave would have
     * to answer to reverse the decision.
     */
    const text = prose(W64);
    for (const family of [
      'criminal-investigation-agency',
      'police-governance-body',
      'border-or-coast-enforcement',
    ]) {
      expect(
        text,
        `the record no longer says why each existing family fails: ${family}`,
      ).toMatch(new RegExp(`\`${family}\` is wrong for|\`${family}\`\\s*holds`));
    }
  });

  it('keeps the record of which model changes were refused, and why', () => {
    const text = prose(W64);
    expect(text, 'the record no longer records which model changes were refused').toMatch(
      /### The model changes that were refused/,
    );
    expect(text, 'the record no longer forbids a nullable escape hatch').toMatch(
      /A nullable escape hatch added for two famous candidates is forbidden/,
    );
    expect(text, 'the record no longer refuses an exception for a famous institution').toMatch(
      /No famous institution gets an exception/,
    );
    expect(text, 'the record no longer says what the country code is load-bearing for').toMatch(
      /load-bearing for \d+ institutions, \d+ comparison rows and every country page/,
    );
  });

  it('states what would reverse the verdict', () => {
    /*
     * A decline with no stated route back is a prohibition. This one is a deferral, and the
     * difference is a sentence describing the corpus-wide concept that would change it.
     */
    const text = prose(W64);
    expect(text, 'the record no longer states what would change the verdict').toMatch(
      /### What would change the verdict/,
    );
    expect(text, 'the condition that would change the verdict is now unspecific').toMatch(
      /concept designed for the \*\*whole\*\* corpus rather than for these candidates/,
    );
  });
});

describe('Wave 64 - supranational bodies stay out, and stay out for the stated reason', () => {
  it('none of the three is published as an institution', () => {
    const slugs = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.slug));
    for (const slug of ['interpol', 'europol', 'frontex']) {
      expect(slugs.has(slug), `${slug} was published`).toBe(false);
    }
  });

  it('no institution carries a country code that is not a real jurisdiction', () => {
    /*
     * The model change that was refused. `EU` is exceptionally reserved by ISO 3166-1 and the
     * training registry uses it for CEPOL; INTERPOL has no code at all, and inventing one — or
     * adding a nullable escape hatch so two famous candidates fit — is how a corpus starts
     * meaning something different for three records than for the other ninety-one.
     */
    const FICTIONAL = /^(?:INT|XX|ZZ|WORLD|GLOBAL|SUPRA|IO)$/i;
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      expect(i.countryCode, `${i.slug} carries an invented country code`).not.toMatch(
        FICTIONAL,
      );
      expect(i.countryCode.length, `${i.slug} has a malformed country code`).toBeGreaterThan(1);
    }
  });

  it('no family was added for the supranational candidates', () => {
    /*
     * The rule is about ADDING a family, not about keeping one: an existing family may be small
     * because the corpus is small, and `transport-police` has had one member since Wave 36.
     * What the rule forbids is inventing a home for two or three famous bodies.
     *
     * So this asserts the family vocabulary is exactly what the merged baseline had. Anything
     * plausibly supranational would have needed a new name, and adding one has to fail here.
     */
    const families = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.family));
    expect([...families].sort()).toEqual([
      'border-or-coast-enforcement',
      'criminal-investigation-agency',
      'federal-police',
      'gendarmerie',
      'municipal-police',
      'national-police',
      'police-governance-body',
      'provincial-police',
      'regional-police',
      'specialist-national-service',
      'state-police',
      'transport-police',
    ]);
    for (const invented of [
      'supranational-police',
      'international-police',
      'supranational-agency',
      'international-organisation',
      'eu-agency',
    ]) {
      expect(families.has(invented as never), `${invented} was invented as a family`).toBe(
        false,
      );
    }
  });

  it('the decision record states the blocker is taxonomy, not evidence', () => {
    const text = prose(W64);
    expect(text).toMatch(/DECLINED — FAMILY NOT COHERENT/);
    expect(
      text,
      'the record no longer distinguishes a taxonomy blocker from an evidence one',
    ).toMatch(/blocker is \*\*taxonomy and family coherence, not evidence/);
  });

  it('the record keeps the primary-law finding that separates Europol from Frontex', () => {
    /*
     * The single fact that decides the verdict: one regulation forbids coercive measures, the
     * other grants executive powers. Delete it and the decline reads as squeamishness.
     */
    const text = prose(W64);
    expect(text, 'the Europol coercive-measures provision is gone').toMatch(
      /Europol shall not apply coercive measures in carrying out its tasks/,
    );
    expect(text, 'the Frontex executive-powers provision is gone').toMatch(
      /with executive powers, where applicable/,
    );
    expect(text, 'the Member State responsibility clause is gone').toMatch(
      /Member States retain the primary responsibility for the management of their external borders/,
    );
  });

  it('no published record calls any of them a police force', () => {
    /*
     * Every prose field, not the two a reader of this test would think of first: the claim
     * escaped through `jurisdictionNote` under mutation, and a guard that reads a summary
     * while the page renders six other paragraphs is guarding the summary.
     */
    const corpus = [
      ...ROUTED_POLICE_INSTITUTIONS.map((i) =>
        [
          i.summary,
          i.whatItIs,
          i.jurisdictionNote ?? '',
          i.oversightNote ?? '',
          ...(i.responsibilities ?? []),
          ...(i.uncertainty ?? []),
        ].join(' '),
      ),
      ...ROUTED_INSTITUTION_TYPES.map((t) =>
        [
          t.summary,
          t.purpose ?? '',
          t.presenceNote ?? '',
          ...(t.typicalMandate ?? []),
          ...(t.distinguishingFeatures ?? []),
          ...(t.commonConfusions ?? []),
        ].join(' '),
      ),
    ].join(' ');
    for (const claim of [
      /INTERPOL is (?:an |the )?international police force/i,
      /Europol is (?:an |the )?EU police force/i,
      /Frontex is (?:an |the )?(?:EU |European )?police force/i,
    ]) {
      expect(claim.test(corpus), `the corpus asserts ${claim}`).toBe(false);
    }
  });
});

describe('Waves 61-65 - a country code and a country name agree, corpus-wide', () => {
  /*
   * A cheap integrity rule that nothing was enforcing. `countryCode` and `countryName` are two
   * statements of the same fact, and there is no check that they agree — a record can say `NO`
   * and "Denmark" and every other guard passes, because each field is individually valid and
   * the threshold that counts systems only cares how many there are.
   *
   * Checked ACROSS both registries rather than within each, because the failure that matters is
   * one registry drifting from the other: a training institution filed under a code that means
   * something else in the institution registry would put it on the wrong system's page.
   */
  const pairs = [
    ...ROUTED_POLICE_INSTITUTIONS.map((i) => [i.countryCode, i.countryName, i.slug] as const),
    ...ROUTED_TRAINING_INSTITUTIONS.map((i) => [i.countryCode, i.countryName, i.slug] as const),
  ];

  it('covers both registries, so the rule is not vacuous', () => {
    expect(pairs.length).toBeGreaterThan(90);
  });

  it('one code never means two systems', () => {
    const byCode = new Map<string, Set<string>>();
    for (const [code, name] of pairs) {
      byCode.set(code, (byCode.get(code) ?? new Set()).add(name));
    }
    const conflicting = [...byCode.entries()]
      .filter(([, names]) => names.size > 1)
      .map(([code, names]) => `${code} -> ${[...names].join(' / ')}`);
    expect(conflicting, 'a country code names more than one system').toEqual([]);
  });

  it('one system never has two codes', () => {
    const byName = new Map<string, Set<string>>();
    for (const [code, name] of pairs) {
      byName.set(name, (byName.get(name) ?? new Set()).add(code));
    }
    const conflicting = [...byName.entries()]
      .filter(([, codes]) => codes.size > 1)
      .map(([name, codes]) => `${name} -> ${[...codes].join(' / ')}`);
    expect(conflicting, 'a system is filed under more than one country code').toEqual([]);
  });
});

describe('Waves 61-65 - every source added is official and content-confirmed', () => {
  it('the source added by candidate recovery is content-confirmed on an official host', () => {
    const source = getSource('bw-police-gov');
    expect(source, 'the Botswana source is gone').toBeDefined();
    expect(source!.verificationMethod).toBe('content-confirmed');
    expect(new URL(source!.url!).hostname).toMatch(/\.gov\.bw$/);
  });

  it('the recovered institution does not publish a social profile as its official destination', () => {
    const record = ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === 'botswana-police-service');
    expect(record, 'the Botswana institution is gone').toBeDefined();
    expect(record!.officialUrl, 'a social profile became the official destination').not.toMatch(
      /facebook|twitter|x\.com|instagram|linkedin|youtube/i,
    );
    expect(
      (record!.uncertainty ?? []).join(' '),
      'the record no longer says why it has no site of its own',
    ).toMatch(/social profile/i);
  });
});
