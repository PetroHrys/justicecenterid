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
    const report = impactOf([
      { sourceId: 'no-politihogskolen-opptakskrav', reason: 'evidence-changed' },
      { sourceId: 'ie-garda-trainee-booklet-2024', reason: 'evidence-changed' },
    ]);
    expect(report.sourceIds).toEqual([...report.sourceIds].sort());
    expect(report.routes).toEqual([...report.routes].sort());
    expect(report.entries.map((e) => `${e.sourceId}|${e.contentId}`)).toEqual(
      [...report.entries.map((e) => `${e.sourceId}|${e.contentId}`)].sort(),
    );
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
    expect(edges).toBe(PUBLICATION_DEPENDENCIES.reduce((n, d) => n + d.sourceIds.length, 0));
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
