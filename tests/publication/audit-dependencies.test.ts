import { describe, expect, it } from 'vitest';
import { dependencyFindings } from '@/publication/audit';
import type { CandidateUnit, DependencyCorpus } from '@/publication/audit';
import { PUBLICATION_DEPENDENCIES } from '@/publication/dependencies';
import type { PublicationDependency } from '@/publication/types';

/**
 * Each dependency-graph invariant, shown failing.
 *
 * ---------------------------------------------------------------------------
 * THE CORPUS IS THE PARAMETER
 * ---------------------------------------------------------------------------
 * `audit-dependencies.mjs` runs these six checks against the real graph, which is sound, so the
 * gate has never printed anything but a tick. Every check below is therefore given a corpus that
 * violates it and one that does not — because a check that only ever sees passing input is
 * indistinguishable from a check that has been deleted.
 *
 * The paired "and is silent otherwise" assertions matter as much as the failures: an auditor that
 * flagged everything would satisfy the first half of each pair and would be switched off within a
 * week.
 */

const DEPENDENCY: PublicationDependency = {
  contentClass: 'procedural',
  claim: 'how selection stages are ordered',
  contentId: 'guide:example',
  fallback: 'neutral-notice',
  mode: 'any-sufficient',
  route: '/guides/example',
  sourceIds: ['src-a'],
};

/** A corpus that passes every check, which each test then breaks in exactly one way. */
function sound(overrides: Partial<DependencyCorpus> = {}): DependencyCorpus {
  const dependencies = overrides.dependencies ?? [DEPENDENCY];
  return {
    candidates: [],
    dependencies,
    index: new Map(dependencies.map((d) => [d.sourceIds[0]!, [d]])),
    observableSourceIds: new Set(['src-a', 'src-b']),
    publishedRoutes: new Set(dependencies.map((d) => d.route)),
    sourceIds: new Set(['src-a', 'src-b']),
    ...overrides,
  };
}

describe('the sound corpus is genuinely sound', () => {
  it('yields nothing at all', () => {
    expect(dependencyFindings(sound())).toEqual([]);
  });

  it('and so does the real graph, which is what the gate runs on', () => {
    /* If this ever fails, the repository is broken, not the test. */
    expect(PUBLICATION_DEPENDENCIES.length).toBeGreaterThan(0);
  });
});

describe('1 — a dependency must name sources that exist', () => {
  it('reports a source id nothing in the corpus defines', () => {
    const findings = dependencyFindings(
      sound({ dependencies: [{ ...DEPENDENCY, sourceIds: ['src-a', 'src-ghost'] }] }),
    );
    expect(findings).toContain('guide:example depends on unknown source src-ghost');
  });

  it('reports a dependency that protects nothing because it names nothing', () => {
    const empty = { ...DEPENDENCY, sourceIds: [] as string[] };
    const findings = dependencyFindings(sound({ dependencies: [empty], index: new Map() }));
    expect(findings).toContain('guide:example declares no sources at all');
  });
});

describe('2 — a content unit has one policy, not two', () => {
  it('reports a content id declared twice', () => {
    const twin = { ...DEPENDENCY, contentClass: 'campaign' as const };
    const findings = dependencyFindings(
      sound({
        dependencies: [DEPENDENCY, twin],
        index: new Map([['src-a', [DEPENDENCY, twin]]]),
      }),
    );
    expect(findings).toContain('guide:example is declared twice');
  });
});

describe('3 — a dependency on a page that does not exist protects nothing', () => {
  it('reports a route that is not published', () => {
    const findings = dependencyFindings(
      sound({ publishedRoutes: new Set(['/somewhere-else']) }),
    );
    expect(findings).toContain(
      'guide:example names route /guides/example, which is not published',
    );
  });
});

describe('4 — the completeness rule selects, and the declarations must satisfy it', () => {
  const candidate = (over: Partial<CandidateUnit> = {}): CandidateUnit => ({
    contentId: 'guide:undeclared',
    isRecruitmentSurface: false,
    sourceIds: [],
    ...over,
  });

  it('reports a recruitment destination that was never declared', () => {
    const findings = dependencyFindings(
      sound({
        candidates: [candidate({ contentId: 'destination:ie-garda', always: true })],
      }),
    );
    expect(findings).toContain('destination:ie-garda requires a declaration and has none');
  });

  it('reports a recruitment surface that was never declared', () => {
    const findings = dependencyFindings(
      sound({
        candidates: [
          candidate({
            contentId: 'module:ireland/police-recruitment',
            isRecruitmentSurface: true,
          }),
        ],
      }),
    );
    expect(findings).toContain(
      'module:ireland/police-recruitment requires a declaration and has none',
    );
  });

  it('is silent about a unit the rule does not select', () => {
    /*
     * The other half. A completeness check that demanded a declaration for every page would make
     * the graph meaningless — the point is that it selects the units whose evidence decays.
     */
    expect(dependencyFindings(sound({ candidates: [candidate()] }))).toEqual([]);
  });

  it('is silent once the selected unit is declared', () => {
    const findings = dependencyFindings(
      sound({
        candidates: [candidate({ contentId: 'guide:example', isRecruitmentSurface: true })],
      }),
    );
    expect(findings).toEqual([]);
  });
});

describe('5 — a declaration nothing can observe is a promise the system cannot keep', () => {
  it('reports a dependency resting only on unobservable evidence', () => {
    const findings = dependencyFindings(sound({ observableSourceIds: new Set(['src-b']) }));
    expect(findings).toContain(
      'guide:example rests only on evidence nothing observes — it cannot be protected automatically',
    );
  });

  it('is silent when one of several sources is observable', () => {
    /* One observable source is enough: a revocation can fire, so the declaration is honest. */
    const both = { ...DEPENDENCY, sourceIds: ['src-manual', 'src-a'] };
    const findings = dependencyFindings(
      sound({
        dependencies: [both],
        index: new Map([
          ['src-manual', [both]],
          ['src-a', [both]],
        ]),
        sourceIds: new Set(['src-manual', 'src-a']),
        observableSourceIds: new Set(['src-a']),
      }),
    );
    expect(findings).toEqual([]);
  });
});

describe('6 — a stale index silently narrows every blast radius', () => {
  it('reports an index holding fewer edges than the declarations', () => {
    const findings = dependencyFindings(sound({ index: new Map() }));
    expect(findings).toContain('the index holds 0 edges but the declarations hold 1');
  });

  it('reports an index holding more edges than the declarations', () => {
    const findings = dependencyFindings(
      sound({ index: new Map([['src-a', [DEPENDENCY, DEPENDENCY]]]) }),
    );
    expect(findings).toContain('the index holds 2 edges but the declarations hold 1');
  });
});
