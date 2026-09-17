import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { PUBLICATION_DEPENDENCIES } from '@/publication/dependencies';

/**
 * The detector, put in front of a failure.
 *
 * ---------------------------------------------------------------------------
 * A CHECK NOBODY HAS SEEN FAIL IS A CHECK NOBODY HAS TESTED
 * ---------------------------------------------------------------------------
 * `audit-publication.mjs` is the gate that decides whether an exported build is safe to commit,
 * and until this file existed it had only ever been run against a healthy build, where it
 * correctly exited 0. That means every branch inside it — the FAIL-OPEN finding, the suppression
 * rule, the missing-route finding, the internal-term leak list — could be deleted without a
 * single test changing colour. The gate would have gone on reporting success at the exact moment
 * it stopped being able to report anything else.
 *
 * So these tests synthesise an exported site and hand the auditor output it must reject.
 *
 * The trick that makes it cheap: `PUBLICATION_BUILD_INSTANT` is set years past every lease
 * boundary, so every declared dependant resolves to a state that is not presentable. No Next
 * build is needed — only HTML files at the declared routes, which is exactly the surface the
 * auditor reads.
 */

const AUDIT = 'scripts/publication/audit-publication.mjs';
/* Well past MAX_LEASE_DAYS from any acceptance in the committed baseline. */
const LONG_EXPIRED = '2032-01-01T00:00:00.000Z';
/* One of the three sentences the notice component can emit. */
const NOTICE = 'Not being presented as current';

const workspace = mkdtempSync(join(tmpdir(), 'jcid-audit-'));
afterAll(() => rmSync(workspace, { recursive: true, force: true }));

let sequence = 0;

/**
 * Write a synthetic export in which every declared route exists, and return its directory.
 * `body(contentId)` supplies the contents of each page's `<main>`.
 */
function exportSite(body: (contentId: string) => string): string {
  const dir = join(workspace, `out-${(sequence += 1)}`);
  for (const dependency of PUBLICATION_DEPENDENCIES) {
    const file = join(dir, `${dependency.route === '/' ? '/index' : dependency.route}.html`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `<html><body><main>${body(dependency.contentId)}</main></body></html>`);
  }
  return dir;
}

function audit(dir: string, instant: string): { status: number; output: string } {
  try {
    const output = execFileSync('node', [AUDIT, `--out=${dir}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, PUBLICATION_BUILD_INSTANT: instant },
    });
    return { status: 0, output };
  } catch (error) {
    const e = error as { status?: number; stdout?: string; stderr?: string };
    return { status: e.status ?? -1, output: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
}

describe('the auditor rejects an export that has gone silently stale', () => {
  it('reports FAIL-OPEN when an expired claim carries no notice', () => {
    const { status, output } = audit(
      exportSite(() => '<p>Applications are open.</p>'),
      LONG_EXPIRED,
    );
    expect(status, 'the auditor accepted an export with no notices on expired claims').toBe(1);
    expect(output, 'the auditor found nothing to say').toMatch(/FAIL-OPEN/);
  });

  it('names every affected page rather than stopping at the first', () => {
    /*
     * A gate that reports one finding and exits tells an operator to fix one page. The blast
     * radius of an expired structural source is the whole declared set.
     */
    const { output } = audit(
      exportSite(() => '<p>Applications are open.</p>'),
      LONG_EXPIRED,
    );
    const reported = (output.match(/FAIL-OPEN/g) ?? []).length;
    expect(reported, 'the auditor reported fewer pages than it checked').toBeGreaterThan(5);
  });

  it('accepts the same export once every page carries its notice', () => {
    /*
     * The other half of the proof. Without it, an auditor that simply always failed would pass
     * the test above, and a gate that always fails is a gate that gets switched off.
     */
    const { status, output } = audit(
      exportSite(() => `<p>${NOTICE}.</p>`),
      LONG_EXPIRED,
    );
    expect(output, 'the auditor still reports a fail-open page').not.toMatch(/FAIL-OPEN/);
    expect(status, 'the auditor rejects a correctly noticed export').toBe(0);
  });
});

describe('the auditor rejects an export that leaks the monitor', () => {
  for (const term of ['normalizerVersion', 'fingerprintPrefix', 'awaiting-review']) {
    it(`reports a page that prints "${term}"`, () => {
      const { status, output } = audit(
        exportSite(() => `<p>${NOTICE}. Debug: ${term}.</p>`),
        LONG_EXPIRED,
      );
      expect(status, `the auditor accepted a page leaking ${term}`).toBe(1);
      expect(output).toMatch(new RegExp(`leaks the internal term "${term}"`));
    });
  }
});

describe('the auditor rejects an export with a declared page missing', () => {
  it('reports a declared route that was never exported', () => {
    const dir = exportSite(() => `<p>${NOTICE}.</p>`);
    const dropped = PUBLICATION_DEPENDENCIES[0]!;
    rmSync(join(dir, `${dropped.route}.html`));
    const { status, output } = audit(dir, LONG_EXPIRED);
    expect(status, 'a declared page can vanish from the export unnoticed').toBe(1);
    expect(output).toMatch(/not in the output/);
  });

  it('is silent about output it was never given, rather than inventing findings', () => {
    /*
     * An absent directory is a build that has not happened, not a build that is unsafe. Treating
     * the two the same would make the gate meaningless in exactly the case it matters.
     */
    const { status } = audit(join(workspace, 'never-built'), LONG_EXPIRED);
    expect(status, 'an unbuilt directory is reported as a safety failure').toBe(0);
  });
});
