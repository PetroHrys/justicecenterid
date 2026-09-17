import type { PublicationDependency } from './types';
import { requiresDeclaration } from './dependencies';

/**
 * The dependency-graph invariants, as a pure function over an explicit corpus.
 *
 * ---------------------------------------------------------------------------
 * WHY THESE LEFT THE SCRIPT
 * ---------------------------------------------------------------------------
 * These six checks were written inline in `scripts/publication/audit-dependencies.mjs`, where
 * they ran against the real corpus and — the corpus being correct — always returned nothing. A
 * mutation battery made the consequence plain: every one of them could be deleted, and the gate
 * would go on printing a tick. A check that has only ever been run against passing input has not
 * been tested; it has been demonstrated.
 *
 * Taking the corpus as a parameter is what makes them testable. The script assembles the real
 * one; a test assembles a broken one. Neither the script nor this file changes behaviour.
 *
 * Pure in the sense the rest of `src/publication/` is pure: no clock, no filesystem, no network,
 * no environment. Every input arrives as an argument.
 */

/**
 * A content unit the completeness rule may select, described without reference to the shape of
 * whatever collection it came from.
 */
export interface CandidateUnit {
  readonly contentId: string;
  readonly sourceIds: readonly string[];
  readonly isRecruitmentSurface: boolean;
  /**
   * Set for units that must be declared whatever their sources say. Recruitment destinations
   * are the case: a destination is a live application route by definition, so "it happens to
   * cite nothing volatile today" is not a reason to leave it unprotected.
   */
  readonly always?: boolean;
}

export interface DependencyCorpus {
  readonly dependencies: readonly PublicationDependency[];
  /** Every source id that exists at all. */
  readonly sourceIds: ReadonlySet<string>;
  /** The subset an observer is eligible to check. A dependency resting only outside it cannot be protected. */
  readonly observableSourceIds: ReadonlySet<string>;
  readonly publishedRoutes: ReadonlySet<string>;
  readonly candidates: readonly CandidateUnit[];
  readonly index: ReadonlyMap<string, readonly PublicationDependency[]>;
}

/** Every invariant violation in the corpus, in a fixed order. Empty means the graph is sound. */
export function dependencyFindings(corpus: DependencyCorpus): string[] {
  const findings: string[] = [];

  /* 1. Every declared source exists, and no dependency is empty. */
  for (const dependency of corpus.dependencies) {
    for (const id of dependency.sourceIds) {
      if (!corpus.sourceIds.has(id)) {
        findings.push(`${dependency.contentId} depends on unknown source ${id}`);
      }
    }
    if (dependency.sourceIds.length === 0) {
      findings.push(`${dependency.contentId} declares no sources at all`);
    }
  }

  /* 2. No duplicate content ids — a content unit has one policy, not two. */
  const seen = new Set<string>();
  for (const dependency of corpus.dependencies) {
    if (seen.has(dependency.contentId)) {
      findings.push(`${dependency.contentId} is declared twice`);
    }
    seen.add(dependency.contentId);
  }

  /*
   * 3. Every route is published. A dependency on a page that does not exist protects nothing,
   *    and hides the fact that it protects nothing.
   */
  for (const dependency of corpus.dependencies) {
    if (!corpus.publishedRoutes.has(dependency.route)) {
      findings.push(
        `${dependency.contentId} names route ${dependency.route}, which is not published`,
      );
    }
  }

  /* 4. Completeness. The rule selects; the declarations must satisfy it. */
  const declared = new Set(corpus.dependencies.map((d) => d.contentId));
  for (const candidate of corpus.candidates) {
    const needed =
      candidate.always === true ||
      requiresDeclaration({
        sourceIds: candidate.sourceIds,
        isRecruitmentSurface: candidate.isRecruitmentSurface,
      });
    if (needed && !declared.has(candidate.contentId)) {
      findings.push(`${candidate.contentId} requires a declaration and has none`);
    }
  }

  /*
   * 5. A dependency resting ONLY on evidence nothing observes cannot be protected
   *    automatically. No revocation would ever fire for it, so the declaration would be a
   *    promise the system cannot keep — worse than no declaration, because it reads as coverage.
   */
  for (const dependency of corpus.dependencies) {
    const observable = dependency.sourceIds.filter((id) =>
      corpus.observableSourceIds.has(id),
    ).length;
    if (observable === 0) {
      findings.push(
        `${dependency.contentId} rests only on evidence nothing observes — it cannot be protected automatically`,
      );
    }
  }

  /* 6. The index agrees with the declarations. A stale index silently narrows every blast radius. */
  let indexedEdges = 0;
  for (const [, dependants] of corpus.index) indexedEdges += dependants.length;
  const declaredEdges = corpus.dependencies.reduce((n, d) => n + d.sourceIds.length, 0);
  if (indexedEdges !== declaredEdges) {
    findings.push(
      `the index holds ${indexedEdges} edges but the declarations hold ${declaredEdges}`,
    );
  }

  return findings;
}
