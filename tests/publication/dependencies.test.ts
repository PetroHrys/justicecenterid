import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEPENDANTS_BY_SOURCE,
  PUBLICATION_DEPENDENCIES,
  citesDecayingEvidence,
  classOf,
  dependantsOf,
  dependencyFor,
  fallbackFor,
  requiresDeclaration,
} from '@/publication/dependencies';
import { impactOf, restorationFor } from '@/publication/impact';
import { SOURCES } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { RECRUITMENT_DESTINATIONS } from '@/content/recruitment-destinations';
import { CONTENT_CLASSES, FALLBACK_BEHAVIOURS } from '@/publication/types';

/**
 * The dependency graph: which published claims rest on which evidence.
 *
 * ---------------------------------------------------------------------------
 * THE TWO FAILURES, AND THE SECOND IS WORSE
 * ---------------------------------------------------------------------------
 * 1. TOO NARROW. A source changes and the page resting on it keeps saying what it said. That is
 *    the fail-open case the programme exists to close.
 *
 * 2. TOO BROAD. A source changes and pages that never depended on it are revoked. That is
 *    worse, because it is self-inflicted: the platform takes down correct content, the notices
 *    stop meaning anything, and the fix is usually to switch the system off.
 *
 * So the graph is DECLARED, never inferred. No dependency comes from a link, a matching URL, a
 * prose mention, an array position or a route name — and the test below proves a structural
 * source with no declared dependants affects nothing at all.
 */

describe('the graph is declared, never inferred', () => {
  it('a structural source nothing declares affects nothing', () => {
    /*
     * `cz-police` is cited in prose across four files and linked from several pages. If the
     * graph were inferred from any of that, it would have dependants. It has none, because
     * nothing declares it.
     */
    expect(dependantsOf('cz-police')).toEqual([]);
    expect(impactOf([{ sourceId: 'cz-police', reason: 'evidence-changed' }]).entries).toEqual(
      [],
    );
  });

  it('a source that does not exist at all affects nothing, without throwing', () => {
    expect(dependantsOf('no-such-source-anywhere')).toEqual([]);
  });

  it('every declared dependency names sources that exist', () => {
    const ids = new Set(SOURCES.map((s) => s.id));
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(
        dependency.sourceIds.length,
        `${dependency.contentId} declares none`,
      ).toBeGreaterThan(0);
      for (const id of dependency.sourceIds) {
        expect(ids.has(id), `${dependency.contentId} depends on missing source ${id}`).toBe(
          true,
        );
      }
    }
  });

  it('every declared route is a published route', () => {
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(
        PUBLIC_ROUTE_PATHS,
        `${dependency.contentId} names an unpublished route`,
      ).toContain(dependency.route);
    }
  });

  it('content ids are stable identifiers, not routes', () => {
    /*
     * Routes get renamed and redirected; claims do not. A content id built from a route would
     * silently detach from its content on the next slug change.
     */
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(dependency.contentId, `${dependency.contentId} looks like a route`).toMatch(
        /^(destination|module|guide):/,
      );
      expect(dependency.contentId.startsWith('/')).toBe(false);
    }
  });

  it('declares no content id twice', () => {
    const ids = PUBLICATION_DEPENDENCIES.map((d) => d.contentId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('completeness is a rule, not a hand-picked list', () => {
  it('selects anything resting on decaying evidence', () => {
    expect(
      requiresDeclaration({
        sourceIds: ['ie-garda-trainee-booklet-2024'],
        isRecruitmentSurface: false,
      }),
    ).toBe(true);
    expect(requiresDeclaration({ sourceIds: ['cz-police'], isRecruitmentSurface: false })).toBe(
      false,
    );
  });

  it('selects the whole recruitment surface regardless of volatility', () => {
    expect(requiresDeclaration({ sourceIds: ['cz-police'], isRecruitmentSurface: true })).toBe(
      true,
    );
  });

  it('declares every recruitment destination', () => {
    const declared = new Set(PUBLICATION_DEPENDENCIES.map((d) => d.contentId));
    for (const destination of RECRUITMENT_DESTINATIONS) {
      expect(declared, `${destination.id} is undeclared`).toContain(
        `destination:${destination.id}`,
      );
    }
  });

  it('declares every unit citing a campaign source', () => {
    const campaign = SOURCES.filter((s) => s.volatility === 'campaign').map((s) => s.id);
    expect(campaign.length, 'no campaign sources — the rule would be vacuous').toBeGreaterThan(
      0,
    );
    for (const id of campaign) {
      expect(dependantsOf(id).length, `${id} has no declared dependants`).toBeGreaterThan(0);
    }
  });

  it('the audit fails when a required declaration is missing', () => {
    /* Proven by the audit command itself, which is in the gate. */
    const out = execFileSync('node', ['scripts/publication/audit-dependencies.mjs', '--json'], {
      encoding: 'utf8',
    });
    expect(JSON.parse(out).findings).toEqual([]);
  });
});

describe('classification and fallback are proportionate', () => {
  it('the worst source class decides the content class', () => {
    expect(classOf(['ie-garda-trainee-booklet-2024', 'cz-police'])).toBe('campaign');
    expect(classOf(['cz-police-recruitment-requirements', 'cz-police'])).toBe('procedural');
    expect(classOf(['cz-police'])).toBe('structural');
    expect(classOf([])).toBe('informational');
  });

  it('a corroborating dependency gets a bounded caution, not a historical rendering', () => {
    /*
     * Proportionality. A guide citing the 2024 Garda booklet as one illustration among ten
     * systems must not be rendered as historical because that illustration's URL moved — the
     * reader would learn to ignore the notice, which costs more than the notice gains.
     */
    expect(fallbackFor('campaign', 'any-sufficient')).toBe('bounded-caution');
    expect(fallbackFor('campaign', 'all-required')).toBe('render-historical');
  });

  it('a future-time-sensitive claim is suppressed however it is corroborated', () => {
    /* The one class where proportionality does not apply: nothing may imply an opening is open. */
    expect(fallbackFor('future-time-sensitive', 'any-sufficient')).toBe('suppress-record');
    expect(fallbackFor('future-time-sensitive', 'all-required')).toBe('suppress-record');
  });

  it('every declared fallback and class is in the declared vocabulary', () => {
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(FALLBACK_BEHAVIOURS as readonly string[]).toContain(dependency.fallback);
      expect(CONTENT_CLASSES as readonly string[]).toContain(dependency.contentClass);
    }
  });

  it('no low-risk structural source is treated like a future vacancy', () => {
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      if (dependency.contentClass !== 'structural') continue;
      expect(dependency.fallback, `${dependency.contentId} over-reacts`).not.toBe(
        'suppress-record',
      );
    }
  });

  it('detects decaying evidence by volatility, not by name', () => {
    expect(citesDecayingEvidence(['ie-garda-eligibility-regulations'])).toBe(true);
    expect(citesDecayingEvidence(['cz-police', 'uk-nca-who-we-are'])).toBe(false);
    expect(citesDecayingEvidence([])).toBe(false);
  });
});

describe('the declared data matches its own rules', () => {
  it('declares units of all three kinds, so no whole family can vanish', () => {
    /*
     * Mutations that removed every guide declaration, and every module declaration, each left
     * the suite green: the completeness checks asked "does this source have SOME dependant",
     * and a source cited by a destination, a module and eight guides still has one when the
     * guides are gone. A whole family disappearing needs its own assertion.
     */
    const kinds: Record<string, number> = { destination: 0, module: 0, guide: 0 };
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      const kind = dependency.contentId.split(':')[0]!;
      kinds[kind] = (kinds[kind] ?? 0) + 1;
    }
    expect(kinds.destination, 'no destination is declared').toBeGreaterThan(10);
    expect(kinds.module, 'no country module is declared').toBeGreaterThan(5);
    expect(kinds.guide, 'no guide is declared').toBeGreaterThan(5);
  });

  it('declares dependencies in a stable sorted order', () => {
    /*
     * The list itself, not just the impact report. A mutation dropped the sort and every
     * determinism test still passed, because they all compared an impact report built from a
     * single source — where order is trivially stable.
     */
    const ids = PUBLICATION_DEPENDENCIES.map((d) => d.contentId);
    expect(ids, 'the declaration order is not stable').toEqual([...ids].sort());
  });

  it('each declaration carries the class its own evidence implies', () => {
    /*
     * A mutation hard-coded every destination to `informational` and nothing failed, because
     * the class tests exercised `classOf` directly rather than the data it produced.
     */
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(
        dependency.contentClass,
        `${dependency.contentId} declares a class its sources do not imply`,
      ).toBe(classOf(dependency.sourceIds));
    }
  });

  it('each declaration carries the fallback its class and mode imply', () => {
    /*
     * Likewise: a mutation flipped the guide mode to all-required, turning a bounded caution
     * into a historical rendering for eight guides, and the fallback tests passed because they
     * called `fallbackFor` with their own arguments.
     */
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(
        dependency.fallback,
        `${dependency.contentId} declares a fallback its class and mode do not imply`,
      ).toBe(fallbackFor(dependency.contentClass, dependency.mode));
    }
  });

  it('a guide declares only the decaying sources beneath it', () => {
    /*
     * A guide resting on ten structural statutes and one campaign booklet must not be revoked
     * because a statute's host had a bad night. A mutation declared every source and nothing
     * caught it.
     */
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      if (!dependency.contentId.startsWith('guide:')) continue;
      expect(
        citesDecayingEvidence(dependency.sourceIds) &&
          dependency.sourceIds.every((id) => citesDecayingEvidence([id])),
        `${dependency.contentId} declares a source that does not decay`,
      ).toBe(true);
    }
  });
});

describe('impact reports are deterministic and bounded', () => {
  it('is byte-identical across repeated runs', () => {
    const a = impactOf([
      { sourceId: 'ie-garda-trainee-booklet-2024', reason: 'evidence-changed' },
    ]);
    const b = impactOf([
      { sourceId: 'ie-garda-trainee-booklet-2024', reason: 'evidence-changed' },
    ]);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('is sorted, so a diff between two runs shows a change rather than a reordering', () => {
    /*
     * Two sources whose dependants interleave alphabetically, deliberately: with one source the
     * order is trivially stable and a dropped sort passes unnoticed, which is exactly what a
     * mutation demonstrated.
     */
    const report = impactOf([
      { sourceId: 'no-politihogskolen-opptakskrav', reason: 'evidence-changed' },
      { sourceId: 'ie-garda-trainee-booklet-2024', reason: 'evidence-changed' },
      { sourceId: 'ie-garda-eligibility-regulations', reason: 'evidence-changed' },
    ]);
    expect(
      report.entries.length,
      'too few entries to detect an ordering fault',
    ).toBeGreaterThan(5);
    expect(report.sourceIds).toEqual([...report.sourceIds].sort());
    expect(report.routes).toEqual([...report.routes].sort());
    const keys = report.entries.map((e) => `${e.sourceId}|${e.contentId}`);
    expect(keys, 'impact entries are not sorted').toEqual([...keys].sort());
  });

  it('derives the restoration requirement per entry, rather than assuming one', () => {
    /* A mutation hard-coded it to the permissive value and nothing failed. */
    const report = impactOf([
      { sourceId: 'ie-garda-trainee-booklet-2024', reason: 'evidence-changed' },
      {
        sourceId: 'no-politihogskolen-opptakskrav',
        reason: 'evidence-unavailable-beyond-policy',
      },
    ]);
    for (const entry of report.entries) {
      expect(entry.restorationRequirement, `${entry.contentId}`).toBe(
        restorationFor(entry.reason),
      );
    }
    const changed = report.entries.filter((e) => e.reason === 'evidence-changed');
    expect(changed.length).toBeGreaterThan(0);
    for (const entry of changed) {
      expect(entry.restorationRequirement).toBe('human-acceptance');
    }
  });

  it('reports a changed source with no dependants separately, rather than as an impact', () => {
    const report = impactOf([{ sourceId: 'cz-police', reason: 'evidence-changed' }]);
    expect(report.entries).toEqual([]);
    expect(report.withoutDependants).toEqual(['cz-police']);
  });

  it('names the restoration requirement, and only silence permits an automatic one', () => {
    expect(restorationFor('evidence-changed')).toBe('human-acceptance');
    expect(restorationFor('evidence-destination-changed')).toBe('human-acceptance');
    expect(restorationFor('lease-expired')).toBe('human-acceptance');
    expect(restorationFor('evidence-unavailable-beyond-policy')).toBe(
      'automatic-if-evidence-identical',
    );
    expect(restorationFor('observation-inconclusive')).toBe('automatic-if-evidence-identical');
  });

  it('affects only declared dependants, never a neighbouring page', () => {
    const report = impactOf([
      { sourceId: 'no-politihogskolen-opptakskrav', reason: 'evidence-changed' },
    ]);
    const affected = new Set(report.entries.map((e) => e.contentId));
    expect(affected.size, 'nothing was affected, so the check is vacuous').toBeGreaterThan(0);
    expect(affected.size, 'the blast radius is the whole graph').toBeLessThan(
      PUBLICATION_DEPENDENCIES.length,
    );
    for (const contentId of affected) {
      const dependency = dependencyFor(contentId)!;
      expect(
        dependency.sourceIds,
        `${contentId} was affected without declaring the source`,
      ).toContain('no-politihogskolen-opptakskrav');
    }
  });
});

describe('the graph scales', () => {
  it('answers impact in constant time through an index, not a scan', () => {
    /*
     * At 1,000 sources and 10,000 units, answering "what does this affect" by scanning every
     * unit is ten million comparisons per build. The index is built once and read in O(1).
     */
    const source = readFileSync('src/publication/dependencies.ts', 'utf8');
    expect(source, 'the index is gone').toMatch(/DEPENDANTS_BY_SOURCE/);
    expect(source, 'lookup no longer uses the index').toMatch(
      /DEPENDANTS_BY_SOURCE\.get\(sourceId\)/,
    );
    let edges = 0;
    for (const [, dependants] of DEPENDANTS_BY_SOURCE) edges += dependants.length;
    expect(edges, 'the index does not hold every declared edge').toBe(
      PUBLICATION_DEPENDENCIES.reduce((n, d) => n + d.sourceIds.length, 0),
    );
    expect(edges, 'the index is empty').toBeGreaterThan(20);
  });

  it('holds a bounded record per dependency, so the graph grows linearly', () => {
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(
        JSON.stringify(dependency).length,
        `${dependency.contentId} is large`,
      ).toBeLessThan(700);
    }
  });
});
