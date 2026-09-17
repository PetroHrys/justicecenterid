import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { ROUTED_TRAINING_INSTITUTIONS } from '@/content/training-institutions';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { getInstitutionType, ROUTED_INSTITUTION_TYPES } from '@/content/institutions';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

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

  it('no country border-and-customs module was created', () => {
    const modules = PUBLIC_ROUTE_PATHS.filter((p) =>
      /^\/countries\/[^/]+\/(border|customs|immigration)/.test(p),
    );
    expect(modules, 'a country border module appeared below its own gate').toEqual([]);
  });

  it('the decision record keeps both verdicts', () => {
    const text = prose(W63);
    expect(text).toMatch(/`border-and-customs-authority` — \*\*ROUTED\*\*/);
    expect(text).toMatch(/`coast-guard` — \*\*REMAINS HUB-ONLY\*\*/);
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
    const corpus = [
      ...ROUTED_POLICE_INSTITUTIONS.map((i) => `${i.summary} ${i.whatItIs}`),
      ...ROUTED_INSTITUTION_TYPES.map((t) => `${t.summary} ${t.purpose ?? ''}`),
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
