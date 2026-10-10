import { existsSync, readFileSync } from 'node:fs';
import { SOURCES } from '@/content/sources';
import { PUBLICATION_DEPENDENCIES } from '@/publication/dependencies';
import { resolveAll } from '@/publication/resolve';
import type { ResolvedContent } from '@/publication/resolve';
import { postureFor, verifyManifest } from '@/publication/manifest';
import type { ManifestVerdict } from '@/publication/manifest';
import type { AcceptedEvidence } from '@/publication/types';

/**
 * The build's outer boundary: the one place that reads a clock and a file.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS NOT IN src/publication
 * ---------------------------------------------------------------------------
 * Everything under `src/publication` is pure, and a guard asserts it — no clock, no disk, no
 * environment. That purity is what lets the safety rules be asserted at exact instants, and it
 * would be worth nothing if the module that pages actually call did the impure work inside the
 * same boundary.
 *
 * So the impurity is concentrated here, in two lines, and passed inward:
 *
 *   - the build instant, from `PUBLICATION_BUILD_INSTANT` if set, else the clock;
 *   - the revocation manifest, from disk if it exists.
 *
 * `PUBLICATION_BUILD_INSTANT` is the deterministic injection point. A test or a rehearsal sets
 * it and gets a build whose safety state is exactly reproducible; production leaves it unset
 * and gets the clock. Nothing else in the codebase reads either.
 *
 * ---------------------------------------------------------------------------
 * READ ONCE, AT MODULE SCOPE
 * ---------------------------------------------------------------------------
 * Next.js renders many pages in one process. Reading the clock per page would let a long build
 * straddle a lease boundary and emit two pages that disagree about whether the same claim is
 * current. One instant per build is the only coherent answer.
 */

export const MANIFEST_PATH = 'data/publication/revocations.json';

/** The instant this build is reasoning about. Read once. */
export const BUILD_INSTANT: string = (() => {
  const injected = process.env.PUBLICATION_BUILD_INSTANT;
  if (injected && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(injected)) {
    return injected;
  }
  return new Date().toISOString();
})();

export const BUILD_DATE = BUILD_INSTANT.slice(0, 10);

/**
 * Evidence an editor accepted, read from the committed monitoring baseline.
 *
 * The baseline is the human-approved artefact; the manifest is the machine-generated one. A
 * lease can only ever begin from this file, which is the filesystem-level half of the asymmetry
 * — the monitor cannot write here.
 */
function acceptedEvidence(): Map<string, AcceptedEvidence> {
  const out = new Map<string, AcceptedEvidence>();
  const path = 'data/monitoring/baseline.json';
  if (!existsSync(path)) return out;

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    /* A corrupt baseline yields NO accepted evidence, so every declared dependant falls back to
       `unknown` and nothing is presentable. Failing towards silence is correct here. */
    return out;
  }
  const entries = (parsed as { entries?: Record<string, unknown> }).entries;
  if (!entries || typeof entries !== 'object') return out;

  const volatility = new Map(SOURCES.map((source) => [source.id, source.volatility]));
  for (const [sourceId, value] of Object.entries(entries)) {
    const entry = value as {
      fingerprint?: string;
      normalizerVersion?: string;
      currencyDigest?: string;
      acceptedOn?: string;
      outcome?: string;
    };
    if (!entry.acceptedOn) continue;
    out.set(sourceId, {
      sourceId,
      fingerprint: entry.fingerprint,
      normalizerVersion: entry.normalizerVersion,
      currencyDigest: entry.currencyDigest,
      acceptedOn: entry.acceptedOn,
      volatility: volatility.get(sourceId) ?? 'campaign',
    });
  }
  return out;
}

/** Read and verify the revocation manifest, if one exists. */
export function manifestVerdict(): ManifestVerdict & { present: boolean } {
  if (!existsSync(MANIFEST_PATH)) {
    /*
     * ABSENT IS NOT INVALID. Tier 2 simply has nothing to say, and the leases below still run.
     * Treating absence as total revocation would put a caution on every declared dependant on
     * every clean checkout — self-harm dressed as caution, and the notices would stop meaning
     * anything within a week. See docs/publication/fail-closed-definition.md §5.
     */
    return { present: false, usable: true, problems: [], entries: [] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    return {
      present: true,
      usable: false,
      problems: [{ problem: 'unparseable', detail: 'not valid JSON' }],
      entries: [],
    };
  }

  const known = {
    sourceIds: new Set(SOURCES.map((s) => s.id)),
    contentIds: new Set(PUBLICATION_DEPENDENCIES.map((d) => d.contentId)),
  };
  return { present: true, ...verifyManifest(parsed, BUILD_INSTANT, known) };
}

/**
 * The resolved safe state of every declared dependency, for this build.
 *
 * Computed once and shared, so every page in a build agrees.
 */
export const PUBLICATION_STATE: ReadonlyMap<string, ResolvedContent> = (() => {
  const verdict = manifestVerdict();
  return resolveAll({
    accepted: acceptedEvidence(),
    revocations: verdict.entries,
    posture: postureFor(verdict),
    asOf: BUILD_DATE,
  });
})();

/** The state of one content unit, or undefined when it declares no dependency. */
export function publicationStateOf(contentId: string): ResolvedContent | undefined {
  return PUBLICATION_STATE.get(contentId);
}

/**
 * Whether a content unit may be presented as a current claim.
 *
 * Defaults to TRUE for content that declares no dependency, which is most of the corpus — a
 * page about the separation of powers is not leased and must not be gated behind one. Content
 * that DOES declare a dependency defaults to whatever the resolution says, and resolution
 * defaults to not presentable.
 */
export function mayPresent(contentId: string): boolean {
  const state = PUBLICATION_STATE.get(contentId);
  return state ? state.presentable : true;
}
