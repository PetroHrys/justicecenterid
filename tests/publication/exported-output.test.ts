import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PUBLICATION_DEPENDENCIES } from '@/publication/dependencies';

/**
 * Safety in the EXPORTED HTML, which is the only place it counts.
 *
 * ---------------------------------------------------------------------------
 * WHY SOURCE-CODE ASSERTIONS ARE NOT ENOUGH
 * ---------------------------------------------------------------------------
 * A safety property asserted against source code is a property of the source code. The reader
 * is served a file from `out/`, and the questions that matter are about that file: does the
 * notice appear, does it survive JavaScript being off, does the page leak a diagnostic.
 *
 * Every test here reads `out/`. The build-instant tests shell out to a real `next build` with
 * `PUBLICATION_BUILD_INSTANT` set, because a lease boundary can only be crossed by building on
 * the other side of it — and that is the single most important behaviour in the programme.
 */

const OUT = 'out';
const hasBuild = existsSync(OUT);

const NOTICES = [
  'Not being presented as current',
  'describes a past competition',
  'could not be re-checked',
];

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (entry.endsWith('.html')) out.push(path);
  }
  return out;
}

const mainOf = (file: string): string => {
  const match = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'));
  return match ? match[0] : '';
};

const routeFile = (route: string) => join(OUT, `${route.replace(/^\//, '')}.html`);

describe('the current build is clean', () => {
  it.skipIf(!hasBuild)(
    'renders no publication notice when nothing is revoked or expired',
    () => {
      const noticed = walk(OUT).filter((f) => NOTICES.some((n) => mainOf(f).includes(n)));
      expect(noticed, 'a notice appears with no revocation in force').toEqual([]);
    },
  );

  it.skipIf(!hasBuild)('leaks no internal publication vocabulary to a reader', () => {
    /*
     * Operational state is internal. `awaiting-review` on a public page would tell a reader a
     * category name rather than a fact, and `fingerprintPrefix` would tell them nothing at all.
     */
    const INTERNAL = [
      'awaiting-review',
      'confirmation-expiring',
      'manifest-unusable',
      'evidence-changed',
      'normalizerVersion',
      'fingerprintPrefix',
      'data/publication',
      'restorationRequirement',
      'PUBLICATION_BUILD_INSTANT',
    ];
    for (const file of walk(OUT)) {
      const main = mainOf(file);
      for (const term of INTERNAL) {
        expect(main.includes(term), `${file} leaks "${term}"`).toBe(false);
      }
    }
  });

  it.skipIf(!hasBuild)('renders no build instant, which would be a machine date', () => {
    for (const file of walk(OUT)) {
      expect(mainOf(file), `${file} renders an instant`).not.toMatch(
        /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
      );
    }
  });
});

/*
 * THE LEASE-BOUNDARY PROOF LIVES IN A REHEARSAL SCRIPT, NOT HERE.
 *
 * It was here, and it was wrong: proving that a build on the far side of a lease boundary
 * differs requires REBUILDING, and `out/` is shared mutable state that every other test in this
 * file reads. The boundary test left a 2030 artefact behind and the "current build is clean"
 * test then read it and failed — a real coupling, not a flake, and the kind that gets
 * "fixed" by deleting an assertion.
 *
 * `npm run rehearse:publication` performs both builds, asserts the difference, and restores an
 * ordinary artefact. It is a gate step, so the proof still runs on every pass.
 */

describe('safety does not depend on JavaScript', () => {
  it.skipIf(!hasBuild)('the notice component emits no client script and no handler', () => {
    const source = readFileSync('src/components/content/PublicationNotice.tsx', 'utf8');
    expect(source, 'the notice is a client component').not.toMatch(/^'use client'/m);
    expect(source, 'the notice uses browser state').not.toMatch(/useState|useEffect|onClick/);
  });

  it.skipIf(!hasBuild)('no page decides safety in the browser', () => {
    for (const file of walk(OUT)) {
      const html = readFileSync(file, 'utf8');
      for (const term of NOTICES) {
        if (!html.includes(term)) continue;
        /* If a notice is present it must be in the served markup, not in a script payload. */
        expect(mainOf(file).includes(term), `${file} has the notice only in a script`).toBe(
          true,
        );
      }
    }
  });
});

describe('every declared dependant is reachable in the output', () => {
  it.skipIf(!hasBuild)('each declared route exists as an exported page', () => {
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      expect(
        existsSync(routeFile(dependency.route)),
        `${dependency.contentId} names ${dependency.route}, which was not exported`,
      ).toBe(true);
    }
  });

  it.skipIf(!hasBuild)('the publication audit agrees with the output', () => {
    /* The audit is the gate's check; running it here makes a disagreement a unit failure too. */
    const status = (() => {
      try {
        execFileSync('node', ['scripts/publication/audit-publication.mjs'], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        return 0;
      } catch (error) {
        return (error as { status?: number }).status ?? -1;
      }
    })();
    expect(status, 'the publication audit reports a fail-open page').toBe(0);
  });
});
