import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { entityFamiliesForSection } from '@/content/entity-families';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { ROUTED_INSTITUTION_TYPES } from '@/content/institutions';
import { ROUTED_RANK_SYSTEMS } from '@/content/rank-systems';
import { ROUTED_HERITAGE_INSTITUTIONS } from '@/content/heritage-institutions';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { ROUTED_TRAINING_INSTITUTIONS } from '@/content/training-institutions';
import { PUBLISHED_COMPARISONS } from '@/content/comparisons';
import { PUBLIC_ROUTES, PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { SECTION_IDS } from '@/content/types';
import { FOOTER_NAV } from '@/lib/navigation';

/**
 * Wave 40: discovery, and the commercial firewall written before there is anything to firewall.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS WAVE IS DEFENDING
 * ---------------------------------------------------------------------------
 * 1. DISCOVERY DOES NOT SILENTLY REGRESS. Waves 36–39 added 78 entity pages, and an audit of
 *    the exported site found 21 of them reachable only through their own hub. The fix was
 *    derived rather than hand-written, and these guards assert the derivation still holds — so
 *    a family added later that nobody wires up fails here instead of being quietly unreachable.
 *
 * 2. THE FIREWALL HOLDS WHILE IT IS FREE. There is no commercial layer. That is exactly when
 *    the rules are cheap, and the guards below assert the structural facts that make the rules
 *    enforceable: no entity type has a price, a rating, a review or a sponsor field, and no
 *    entity page links to a ticketing, review or affiliate host.
 *
 * 3. NO FACETED CRAWL TRAP. Every entity has exactly one canonical path. Nothing generates a
 *    query-string variant, and a guard asserts the route registry contains none.
 */

const NEW_FAMILY_PREFIXES = [
  '/police-organisations/',
  '/police-ranks/',
  '/police-heritage/',
  '/comparisons/',
  /*
   * Wave 58. A family added to this list on the same commit that created it, deliberately: a
   * discovery guard that does not know about a new route family does not fail, it goes quiet,
   * and the family it cannot see is exactly the one most likely to be orphaned.
   */
  '/police-training-institutions/',
];

/* -------------------------------------------------------------------------- */
/* Discovery                                                                  */
/* -------------------------------------------------------------------------- */

describe('Wave 40 — the new families are discoverable', () => {
  it('an institution TYPE page links to the named organisations that are instances of it', () => {
    /*
     * The page's own scope callout says: "where this platform has researched a specific system,
     * the worked examples below link to it". Until Wave 59 that was false on every one of them —
     * not a single /institutions/... page linked to a named organisation, while the corpus held
     * fifty-seven instances of `national-police` alone.
     *
     * Asserted on the exported HTML rather than on the component, because the promise is made
     * to a reader and only the output can keep it.
     */
    const outDir = 'out';
    if (!existsSync(outDir)) return;
    let checked = 0;
    for (const type of ROUTED_INSTITUTION_TYPES) {
      const instances = ROUTED_POLICE_INSTITUTIONS.filter((i) =>
        (i.relatedInstitutionTypes ?? []).includes(type.slug),
      );
      if (instances.length === 0) continue;
      const file = join(outDir, 'institutions', `${type.slug}.html`);
      if (!existsSync(file)) continue;
      checked += 1;
      const html = readFileSync(file, 'utf8');
      for (const instance of instances) {
        expect(
          html.includes(`href="/police-organisations/${instance.slug}"`),
          `/institutions/${type.slug} does not link to ${instance.slug}, which it has as an instance`,
        ).toBe(true);
      }
    }
    expect(checked, 'no institution type has any named instance').toBeGreaterThan(3);
  });

  it('every entity route family is reachable from its section page', () => {
    /*
     * The direction this suite was missing. It checked that everything OFFERED in the registry
     * is a real route — which catches a stale entry — and said nothing about a real route family
     * that readers are never told about. Wave 58 added /police-training-institutions and every
     * test here stayed green while the section page said nothing about it, which is the Wave 40
     * discovery failure recurring in the place built to prevent it.
     *
     * Checked on the EXPORTED SECTION PAGE rather than on the registry, because the registry is
     * one way of being discoverable and not the only one: /comparisons is linked from the
     * section prose instead, and a registry-shaped assertion would have called that a failure
     * and pushed a correct page into a shape it does not need.
     */
    const sectionFile = join('out', 'law-enforcement.html');
    if (!existsSync(sectionFile)) return;
    const section = readFileSync(sectionFile, 'utf8');
    const hubsWithChildren = NEW_FAMILY_PREFIXES.filter((prefix) =>
      PUBLIC_ROUTES.some((r) => r.path.startsWith(prefix)),
    ).map((prefix) => prefix.replace(/\/$/, ''));
    expect(hubsWithChildren.length, 'no entity families exist at all').toBeGreaterThan(3);
    for (const hub of hubsWithChildren) {
      expect(
        section.includes(`href="${hub}"`),
        `${hub} has pages beneath it but /law-enforcement never links to it`,
      ).toBe(true);
    }
  });

  it('the law-enforcement section offers every entity family, with live counts', () => {
    const families = entityFamiliesForSection('law-enforcement');
    expect(families.length).toBeGreaterThanOrEqual(5);

    /*
     * Validity before quantity. A first draft checked the counts first, so a mutation that
     * pointed a family at a path with no route failed on "expected undefined to be 13" — a
     * true failure for the wrong reason, which is not a proof.
     */
    for (const family of families) {
      expect(
        PUBLIC_ROUTE_PATHS.includes(family.path),
        `${family.path} is offered but is not a route`,
      ).toBe(true);
      expect(family.count, `${family.path} is offered with nothing in it`).toBeGreaterThan(0);
      expect(family.question.trim().endsWith('?')).toBe(true);
    }

    const byPath = new Map(families.map((f) => [f.path, f]));
    expect(byPath.get('/police-organisations')?.count).toBe(ROUTED_POLICE_INSTITUTIONS.length);
    expect(byPath.get('/police-ranks')?.count).toBe(ROUTED_RANK_SYSTEMS.length);
    expect(byPath.get('/police-heritage')?.count).toBe(ROUTED_HERITAGE_INSTITUTIONS.length);
  });

  it('no other section is offered a family it does not own', () => {
    /*
     * An earlier version of this test asserted only that every offered family has a non-zero
     * count — which, with every family non-empty, proved nothing and survived a mutation that
     * removed the filter entirely. The check that has content is that the families belong to
     * the section that owns them, and that no other section acquires them.
     */
    for (const section of SECTION_IDS) {
      const families = entityFamiliesForSection(section);
      if (section === 'law-enforcement') {
        expect(families.length).toBeGreaterThanOrEqual(4);
        continue;
      }
      expect(families, `${section} is offered families it does not own`).toEqual([]);
    }
  });

  it('every hub is reachable from the site footer', () => {
    const hrefs = new Set(FOOTER_NAV.flatMap((group) => group.items.map((i) => i.href)));
    for (const hub of [
      '/police-organisations',
      '/police-ranks',
      '/police-heritage',
      '/comparisons',
    ]) {
      expect(hrefs.has(hub), `${hub} is not in the footer`).toBe(true);
    }
  });

  it('every entity in a country with a dossier is reachable from that dossier', () => {
    /*
     * Asserted against the DATA the country hub renders from. The component filters the three
     * registries by country slug, so this is the fact the rendering depends on: an entity whose
     * country has a dossier is findable from that dossier.
     */
    const dossierSlugs = new Set(
      PUBLIC_ROUTES.filter((r) => r.kind === 'country').map((r) => r.path.split('/')[2]),
    );
    const orphaned: string[] = [];
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      if (i.countrySlug && !dossierSlugs.has(i.countrySlug)) orphaned.push(i.slug);
    }
    for (const r of ROUTED_RANK_SYSTEMS) {
      if (r.countrySlug && !dossierSlugs.has(r.countrySlug)) orphaned.push(r.slug);
    }
    for (const h of ROUTED_HERITAGE_INSTITUTIONS) {
      if (h.countrySlug && !dossierSlugs.has(h.countrySlug)) orphaned.push(h.slug);
    }
    expect(orphaned, 'entities name a country slug with no dossier').toEqual([]);
  });

  it('the entities without a country dossier are an explicit, deliberate list', () => {
    /*
     * A limitation recorded rather than papered over, and it GREW in Wave 42 — which is the
     * guard working. Police Scotland, British Transport Police, the National Crime Agency and
     * The National Archives have no country page because there is no United Kingdom dossier.
     * Hungary, Estonia and Croatia joined them when Wave 42 published a police force in a
     * system this platform has never researched at country level.
     *
     * That is a defensible trade — an accurate institution page in an uncovered system beats
     * no page — but it has to be a DECISION each time rather than a drift, so the list is
     * enumerated and adding to it requires editing this test.
     *
     * Wave 57 grew it again, by eleven. Every one of those systems reached this corpus through
     * a single institutional page that the body publishes about itself, and none of them has
     * been researched at country level. The decision taken, deliberately, is the same one Wave
     * 42 took: a sourced organisation page in an unresearched system is worth more to a reader
     * than nothing, provided it does not pretend the system has been covered. What makes that
     * safe rather than a drift is the policing-structure row each of them now has, in which
     * almost every cell reads `unknown` — the comparison says plainly how little is known.
     *
     * Wave 64 added one more, Botswana, on the same terms and for the same reason: a candidate
     * recovered from a failed access attempt, evidenced by the government's own page quoting the
     * establishing Act, in a system this platform has not researched at country level.
     */
    const withoutDossier = [
      ...ROUTED_POLICE_INSTITUTIONS.filter((i) => !i.countrySlug).map((i) => i.slug),
      ...ROUTED_RANK_SYSTEMS.filter((r) => !r.countrySlug).map((r) => r.slug),
      ...ROUTED_HERITAGE_INSTITUTIONS.filter((h) => !h.countrySlug).map((h) => h.slug),
    ].sort();
    expect(withoutDossier).toEqual([
      'botswana-police-service',
      'british-transport-police',
      'civil-nuclear-constabulary',
      'jamaica-constabulary-force',
      'landespolizei-liechtenstein',
      'national-crime-agency',
      'police-grand-ducale',
      'police-scotland',
      'politia-de-frontiera-romana',
      'politsei-ja-piirivalveamet',
      'ravnateljstvo-policije',
      'rendorseg',
      'royal-bhutan-police',
      'royal-gibraltar-police',
      'royal-papua-new-guinea-constabulary',
      'scotland',
      'the-national-archives-police-records',
      'trinidad-and-tobago-police-service',
      'uganda-police-force',
      'valsts-policija',
      'zambia-police-service',
    ]);
  });
});

/* -------------------------------------------------------------------------- */
/* No faceted crawl trap, canonical uniqueness                                */
/* -------------------------------------------------------------------------- */

describe('Wave 40 — SEO and indexability', () => {
  it('no route carries a query string or a fragment', () => {
    for (const path of PUBLIC_ROUTE_PATHS) {
      expect(path.includes('?'), `${path} is a faceted URL`).toBe(false);
      expect(path.includes('#'), `${path} carries a fragment`).toBe(false);
      expect(path.startsWith('/'), `${path} is not root-relative`).toBe(true);
      expect(path === '/' || !path.endsWith('/'), `${path} has a trailing slash`).toBe(true);
    }
  });

  it('every route path is unique', () => {
    expect(new Set(PUBLIC_ROUTE_PATHS).size).toBe(PUBLIC_ROUTE_PATHS.length);
  });

  it('every entity has exactly one path, and no family duplicates another', () => {
    const paths = PUBLIC_ROUTES.filter((r) =>
      NEW_FAMILY_PREFIXES.some((p) => r.path.startsWith(p)),
    );
    expect(new Set(paths.map((p) => p.path)).size).toBe(paths.length);
    expect(paths.length).toBe(
      ROUTED_POLICE_INSTITUTIONS.length +
        ROUTED_RANK_SYSTEMS.length +
        ROUTED_HERITAGE_INSTITUTIONS.length +
        ROUTED_TRAINING_INSTITUTIONS.length +
        PUBLISHED_COMPARISONS.length,
    );
  });

  it('every new-family route has a parent hub and a title', () => {
    for (const route of PUBLIC_ROUTES) {
      if (!NEW_FAMILY_PREFIXES.some((p) => route.path.startsWith(p))) continue;
      expect(route.parent, `${route.path} has no parent`).toBeDefined();
      expect(route.title.trim().length, `${route.path} has no title`).toBeGreaterThan(0);
      expect(PUBLIC_ROUTE_PATHS).toContain(route.parent!);
    }
  });

  it('no two routes in the new families share a title', () => {
    /*
     * A duplicate title across two canonical pages is the SEO symptom of duplicated intent,
     * and it is what the final cleanup looks for.
     */
    const titles = PUBLIC_ROUTES.filter((r) =>
      NEW_FAMILY_PREFIXES.some((p) => r.path.startsWith(p)),
    ).map((r) => r.title.toLowerCase());
    const seen = new Map<string, number>();
    for (const t of titles) seen.set(t, (seen.get(t) ?? 0) + 1);
    const duplicates = [...seen.entries()].filter(([, n]) => n > 1).map(([t]) => t);
    /*
     * Germany and Austria each have a Bundespolizei and a Bundeskriminalamt, and those four
     * pages legitimately share two titles — the whole point of publishing them is that the
     * names collide and the institutions do not. Nothing else may.
     */
    expect(duplicates.sort()).toEqual(['bundeskriminalamt', 'bundespolizei']);
  });
});

/* -------------------------------------------------------------------------- */
/* The commercial firewall                                                    */
/* -------------------------------------------------------------------------- */

describe('Wave 40 — the commercial firewall, while it is still free', () => {
  const COMMERCIAL_FIELDS = [
    'price',
    'currency',
    'rating',
    'ratingValue',
    'aggregateRating',
    'reviewCount',
    'sponsor',
    'sponsored',
    'affiliateUrl',
    'affiliateLink',
    'isPromoted',
    'promotedUntil',
    'tier',
    'plan',
  ];

  const RECORDS: { family: string; records: readonly object[] }[] = [
    { family: 'police-organisations', records: ROUTED_POLICE_INSTITUTIONS },
    { family: 'police-ranks', records: ROUTED_RANK_SYSTEMS },
    { family: 'police-heritage', records: ROUTED_HERITAGE_INSTITUTIONS },
    { family: 'policing-structures', records: POLICING_STRUCTURES },
    { family: 'comparisons', records: PUBLISHED_COMPARISONS },
  ];

  it.each(RECORDS.map((r) => [r.family, r.records] as const))(
    '%s carries no price, rating, review or sponsor field',
    (family, records) => {
      for (const record of records) {
        for (const field of COMMERCIAL_FIELDS) {
          expect(
            Object.prototype.hasOwnProperty.call(record, field),
            `${family} has grown ${field}`,
          ).toBe(false);
        }
      }
    },
  );

  it('no entity links to a ticketing, review or affiliate host', () => {
    const FORBIDDEN_HOSTS =
      /tickets?\.|booking\.|eventbrite|tripadvisor|getyourguide|viator|amazon\.|amzn\.|\/shop\b|affiliate/i;
    const urls = [
      ...ROUTED_POLICE_INSTITUTIONS.map((i) => i.officialUrl),
      ...ROUTED_HERITAGE_INSTITUTIONS.map((h) => h.officialUrl),
    ].filter((u): u is string => Boolean(u));
    for (const url of urls) {
      expect(FORBIDDEN_HOSTS.test(url), `${url} is a commercial host`).toBe(false);
    }
  });

  it('the firewall document exists and states the principle it turns on', () => {
    /*
     * A rule with no written form is a rule that will be rediscovered after it is broken. The
     * document is internal, and this asserts it is still there and still says the thing.
     */
    const path = 'docs/product/editorial-commercial-firewall.md';
    expect(existsSync(path), 'the firewall document has been deleted').toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/PAID VISIBILITY ≠ EDITORIAL RANKING/);
    expect(text).toMatch(/Editorial entity pages remain canonical/);
    expect(text).toMatch(/TRUST FIRST\. TRAFFIC SECOND\. COMMERCIALISATION THIRD\./);
  });

  it('docs are never routed or exported', () => {
    /*
     * The whole firewall rests on the internal documents staying internal. Asserted rather
     * than assumed.
     */
    for (const path of PUBLIC_ROUTE_PATHS) {
      expect(path.startsWith('/docs'), `${path} exposes the docs directory`).toBe(false);
    }
    if (!existsSync('out')) return;
    expect(existsSync(join('out', 'docs'))).toBe(false);
  });
});

/* -------------------------------------------------------------------------- */
/* Cross-family connectivity, measured against the exported site              */
/* -------------------------------------------------------------------------- */

describe('Wave 40 — cross-family connectivity in the exported site', () => {
  /*
   * Measured against `out/` where it exists, and skipped where it does not, so the suite runs
   * both before and after a build. The check that matters is CROSS-FAMILY: a self-contained
   * cluster linking to itself is not discovery, which is why the hub link is excluded.
   */
  const OUT = 'out';
  const hasBuild = existsSync(OUT);

  function crawl(): Map<string, Set<string>> {
    const files: string[] = [];
    (function walk(dir: string) {
      for (const entry of readdirSync(dir)) {
        const p = join(dir, entry);
        if (statSync(p).isDirectory()) walk(p);
        else if (entry.endsWith('.html')) files.push(p);
      }
    })(OUT);

    const inbound = new Map<string, Set<string>>();
    for (const file of files) {
      const from =
        '/' +
        file
          .replace(/^out\//, '')
          .replace(/\.html$/, '')
          .replace(/\/index$/, '');
      const html = readFileSync(file, 'utf8');
      for (const match of html.matchAll(/href="(\/[^"#?]*)"/g)) {
        const to = match[1]!;
        if (!inbound.has(to)) inbound.set(to, new Set());
        inbound.get(to)!.add(from);
      }
    }
    return inbound;
  }

  it.runIf(hasBuild)('no entity page is reachable only through its own hub', () => {
    const inbound = crawl();
    const thin: string[] = [];
    for (const [path, froms] of inbound) {
      const prefix = NEW_FAMILY_PREFIXES.find((p) => path.startsWith(p));
      if (!prefix) continue;
      /*
       * The hub is INSIDE the family and does not count, which this guard used to get wrong.
       * `prefix` ends in a slash, so a link from the hub itself — `/police-organisations`,
       * no trailing slash — did not match it and was counted as cross-family. The test was
       * named "at least two inbound links from outside its own family" while accepting "the
       * hub, plus one".
       *
       * THE BAR IS UNCHANGED. Requiring two-including-the-hub and requiring one-excluding-it
       * are the same requirement; only the description was wrong. It is fixed in the
       * direction of accuracy rather than strictness, because a guard whose name overstates
       * what it checks is worse than a weaker guard that says so: the next person to read it
       * believes the corpus is better connected than it is, and Wave 40 exists because
       * exactly that belief turned out to be false.
       */
      const hub = prefix.replace(/\/$/, '');
      const cross = [...froms].filter((f) => f !== hub && !f.startsWith(prefix));
      if (cross.length < 1) thin.push(`${path} (${cross.length}: ${cross.join(', ')})`);
    }
    expect(thin, 'entity pages reachable only through their own hub').toEqual([]);
  });

  it.runIf(hasBuild)('no entity page is an orphan', () => {
    const inbound = crawl();
    const orphans = PUBLIC_ROUTES.filter(
      (r) => NEW_FAMILY_PREFIXES.some((p) => r.path.startsWith(p)) && !inbound.has(r.path),
    ).map((r) => r.path);
    expect(orphans).toEqual([]);
  });

  it.runIf(hasBuild)('no exported page carries an image', () => {
    /*
     * The programme-wide image rule, checked at the artefact rather than in the data. Not one
     * licensed image exists in the corpus, and the four new families would be the easiest
     * place for an unlicensed one to arrive.
     */
    const offenders: string[] = [];
    (function walk(dir: string) {
      for (const entry of readdirSync(dir)) {
        const p = join(dir, entry);
        if (statSync(p).isDirectory()) walk(p);
        else if (entry.endsWith('.html')) {
          const path = '/' + p.replace(/^out\//, '').replace(/\.html$/, '');
          if (!NEW_FAMILY_PREFIXES.some((prefix) => path.startsWith(prefix))) continue;
          const html = readFileSync(p, 'utf8');
          const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
          if (/<img\b|<picture\b/.test(main)) offenders.push(path);
        }
      }
    })(OUT);
    expect(offenders, 'an image reached an entity page').toEqual([]);
  });
});
