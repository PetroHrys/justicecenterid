import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * What the monitoring system is allowed to say to a reader.
 *
 * ---------------------------------------------------------------------------
 * THE DECISION, AND WHY IT IS THIS NARROW
 * ---------------------------------------------------------------------------
 * One methodology section explaining that source URLs are re-checked on a schedule, what that
 * does and does not mean, and that the "facts verified" date always refers to a person. No
 * per-source status. No monitoring dates. No badges. No new route.
 *
 * The temptation is a freshness indicator — "last checked: today" — and it is exactly the thing
 * this platform must not build. A monitor-derived date rendered on a page means STALE
 * AUTOMATION CAN MAKE STALE DATA LOOK CURRENT: the scheduled job keeps confirming that a URL
 * answers while the document behind it says something else, and the reader sees a fresh date
 * over a claim nobody has re-read. The only date that can honestly appear is the one a person
 * put there, which is what already appears.
 *
 * So the public surface is a claim about METHOD, not about state, and the guards below hold it
 * to exactly that.
 */

const OUT = 'out';

const walk = (dir: string, out: string[] = []): string[] => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};

const html = () => (existsSync(OUT) ? walk(OUT).filter((f) => f.endsWith('.html')) : []);

/**
 * Source with comments and string literals removed.
 *
 * Needed because these guards search for terms that the files legitimately DISCUSS. The
 * baseline-reader guard matched `src/publication/manifest.ts`, whose doc comment explains why
 * the manifest is kept separate from `data/monitoring/baseline.json` — a guard firing on a
 * file's explanation of the rule it obeys.
 */
function code(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
}

/** The methodology page source with whitespace collapsed, since Prettier wraps prose. */
const methodology = () =>
  readFileSync('src/app/methodology/page.tsx', 'utf8').replace(/\s+/g, ' ');

describe('the public claim is about method, never about state', () => {
  it('the methodology page explains the monitoring', () => {
    const page = methodology();
    expect(page).toMatch(/What happens to a source after it is recorded/);
    expect(page).toMatch(/re-checks the URLs behind our citations on a weekly schedule/);
  });

  it('it states plainly that the process verifies nothing', () => {
    const page = methodology();
    expect(page, 'the denial has been softened or removed').toMatch(
      /does not verify anything, and nothing it observes is published/,
    );
    expect(page).toMatch(/proves nothing about whether the document still says/);
  });

  it('it attaches the verified date to a person, not to a check', () => {
    /*
     * The sentence that does the most work on the page, and it was only asserted in the e2e
     * spec — so a mutation reattributing the date to "the most recent automated check" passed
     * the unit suite completely. That is the exact claim this wave exists to refuse.
     */
    const page = methodology();
    expect(page, 'the verified date is no longer attributed to a person').toMatch(
      /always refers to a person having read it/,
    );
    expect(page, 'the denial of automated attribution has been removed').toMatch(
      /never to an automated check/,
    );
  });

  it('it states that a refusal tells us about our access, not about the document', () => {
    const page = methodology();
    expect(page).toMatch(/decline automated requests/);
    expect(page).toMatch(/never changes how a source is described here/);
  });

  it('makes no self-claim of automatic verification, in the page source', () => {
    /*
     * Asserted on the SOURCE as well as on the exported HTML. The exported-output guards only
     * see the last build, so a mutation to the page that was never rebuilt slipped past them
     * entirely — the guard was reading a stale artefact and reporting it as current.
     */
    const page = methodology();
    const SELF_CLAIM =
      /\b(automatically verified|automatically checked|AI[- ]verified|always up to date|updated in real[- ]time|continuously monitored)\b/i;
    const DENIAL =
      /\b(no|not|never|cannot|does not|doesn|without|nothing|rather than|instead of)\b/i;
    for (const sentence of page.split(/(?<=[.!?])\s+/)) {
      if (DENIAL.test(sentence)) continue;
      expect(sentence, 'the methodology page claims automatic verification').not.toMatch(
        SELF_CLAIM,
      );
    }
  });

  it('it refuses the comprehensiveness claim', () => {
    const page = methodology();
    expect(page).toMatch(/not comprehensive/);
    expect(page, 'a watched source is being presented as more current').toMatch(
      /is not thereby more current than one that is not/,
    );
  });
});

describe('no monitoring state reaches a reader', () => {
  it('no route was created for monitoring', () => {
    for (const forbidden of ['/status', '/monitoring', '/freshness', '/health', '/uptime']) {
      expect(
        PUBLIC_ROUTE_PATHS.filter((p) => p === forbidden || p.startsWith(`${forbidden}/`)),
        `${forbidden} exists`,
      ).toEqual([]);
    }
  });

  it.skipIf(!existsSync(OUT))('no exported page contains an observation outcome', () => {
    /*
     * The internal vocabulary is operational data. `access-blocked` on a public page would tell
     * a reader that we could not reach a source, which reads as a statement about the source
     * and is not one.
     */
    const VOCABULARY = [
      'content-observed',
      'availability-observed',
      'access-blocked',
      'rate-limited',
      'malformed-response',
      'rejected-unsafe-url',
      'not-comparable',
      'first-observation',
      'content-differs',
      'destination-changed',
      'normalizerVersion',
    ];

    /*
     * `fingerprint` was in the list above and had to come out of it, which is worth explaining
     * because the fix is not a weakening.
     *
     * It is monitoring vocabulary here — a content fingerprint is how an observation is compared —
     * and it is ALSO the name of a forensic discipline. A guard banning the bare word survived
     * until forensic pages were published for forces whose own services are called fingerprint
     * identification and fingerprint examination. At that point the word is the subject matter, and
     * banning it would have meant paraphrasing what an institution calls its own work in order to
     * satisfy a test about something else.
     *
     * So the monitoring sense is banned and the forensic sense is not. The monitoring sense never
     * appears alone: it travels with the machinery around it.
     */
    const MONITORING_FINGERPRINT = [
      /fingerprint["']?\s*[:=]/i,
      /\bfingerprints?\b[^.]{0,40}\b(?:baseline|normaliz|observation|sha-?256|hash)\b/i,
      /\b(?:baseline|normaliz|observation|sha-?256|hash)\b[^.]{0,40}\bfingerprints?\b/i,
    ];

    for (const file of html()) {
      const text = readFileSync(file, 'utf8');
      for (const word of VOCABULARY) {
        expect(text.includes(word), `${file} leaks the monitoring term "${word}"`).toBe(false);
      }
      for (const pattern of MONITORING_FINGERPRINT) {
        expect(
          pattern.test(text),
          `${file} uses "fingerprint" in its monitoring sense, which is operational data`,
        ).toBe(false);
      }
    }
  });

  it.skipIf(!existsSync(OUT))(
    'no exported page carries an internal diagnostic or a path',
    () => {
      for (const file of html()) {
        const text = readFileSync(file, 'utf8');
        expect(text, `${file} leaks a repository path`).not.toMatch(/scripts\/monitoring\//);
        expect(text, `${file} leaks the baseline`).not.toMatch(/data\/monitoring\//);
        expect(text, `${file} leaks a stack frame`).not.toMatch(/at Object\.<anonymous>/);
      }
    },
  );

  it.skipIf(!existsSync(OUT))('no page claims to be live, real-time, or AI-verified', () => {
    /*
     * The vocabulary that would make a static page look like a feed. FreshnessNote already says
     * the opposite — "a static reference page, not a live feed" — so the guard is assertion
     * aware, and only an ASSERTED claim fails it.
     */
    const DENIAL =
      /\b(no|not|never|cannot|does not|doesn’t|without|nothing|rather than|instead of)\b/i;
    /*
     * SELF-CLAIMS ONLY. The first form banned "real-time", and an investigations guide
     * legitimately discusses the real-time collection of traffic data — a term of art from the
     * Budapest Convention. A guard that cannot tell the platform's claim about itself from its
     * subject matter will eventually be answered by deleting a true sentence from a page.
     *
     * Every phrase below is one that can only be a statement about this site's own content.
     */
    const FABRICATION =
      /\b(automatically verified|automatically checked|AI[- ]verified|always up to date|updated in real[- ]time|real[- ]time updates|monitored continuously|continuously monitored|updated (?:daily|hourly|continuously))\b/i;
    for (const file of html()) {
      const main = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'));
      if (!main) continue;
      const text = main[0].replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'");
      for (const sentence of text.split(/(?<=[.!?])\s+/)) {
        if (DENIAL.test(sentence)) continue;
        expect(sentence, `${file} asserts a live claim`).not.toMatch(FABRICATION);
      }
    }
  });

  it.skipIf(!existsSync(OUT))('no page renders a date the monitor produced', () => {
    /*
     * The single most dangerous thing this wave could have shipped. A monitor-derived "last
     * checked" date means stale automation can make stale data look current: the job keeps
     * confirming a URL answers while the document behind it changed, and the reader sees a
     * fresh date over a claim nobody re-read.
     *
     * Observation instants are ISO date-times with milliseconds. Nothing in the corpus uses
     * that format, so its appearance would mean an observation reached a page.
     */
    for (const file of html()) {
      const main = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'));
      if (!main) continue;
      expect(main[0], `${file} renders an observation instant`).not.toMatch(
        /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/,
      );
      expect(main[0], `${file} renders an automated check label`).not.toMatch(
        /last (?:checked|scanned|crawled|polled) (?:today|automatically|by)/i,
      );
    }
  });
});

describe('the build stays independent of the network and of the monitor', () => {
  it('no page or component imports the monitoring layer', () => {
    for (const file of walk('src/app').concat(walk('src/components'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      expect(readFileSync(file, 'utf8'), `${file} imports monitoring`).not.toMatch(
        /@\/monitoring|monitoring\/(policy|observe|history|queue|normalize)/,
      );
    }
  });

  it('only the publication build shell reads the committed baseline', () => {
    /*
     * WAVE 53 AMENDMENT, and a deliberate reversal of half of this rule.
     *
     * Wave 49 forbade any read of the baseline from `src/`, reasoning that a page reading it
     * would encode operational state and that a rebuild after a monitoring run would change
     * published pages without an editor deciding anything.
     *
     * The first half still holds and is enforced below and by the leak guards. The second half
     * was the thing Wave 53 was commissioned to change: `src/lib/publication.ts` reads the
     * baseline to derive EVIDENCE LEASES, and a rebuild after an editor's acceptance changing
     * published pages is the entire point — an acceptance IS an editor deciding.
     *
     * What it reads is the editorial half of the record: `acceptedOn`, and the fingerprint only
     * to compare against, never to render. It reads no outcome, no diagnostic, no status and no
     * observation instant, and the guard below holds it to exactly one file.
     */
    const readers = walk('src')
      .filter((f) => /\.(ts|tsx)$/.test(f))
      .filter((f) => /baseline\.json/.test(code(readFileSync(f, 'utf8'))));
    expect(readers, 'a file other than the publication build shell reads the baseline').toEqual(
      ['src/lib/publication.ts'],
    );
  });

  it('the build shell reads only the editorial fields, never an observation', () => {
    const shell = code(readFileSync('src/lib/publication.ts', 'utf8'));
    /* The editorial half: when an editor accepted, and what they accepted. */
    expect(shell).toMatch(/acceptedOn/);
    /* The operational half must not be read at all — it is not the build's business. */
    for (const operational of ['observedAt', 'diagnostic', 'unobservedRuns', 'history']) {
      expect(shell.includes(operational), `the build shell reads ${operational}`).toBe(false);
    }
  });

  it('no build script performs a network request', () => {
    const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts as Record<
      string,
      string
    >;
    /*
     * The build was pinned to the exact string `next build`, which kept it offline by leaving
     * it no room to do anything at all. Wave 60 added a post-build step that stamps the export
     * with a hash of its own inputs, so the rule is now stated rather than implied: the build
     * begins with `next build`, and every further step is a named local script that this test
     * has read and found to make no network call.
     *
     * Amended, not relaxed. The equality check could not tell an offline step from an online
     * one — it only forbade both. This distinguishes them, and fails on an unknown step.
     */
    const steps = scripts.build!.split('&&').map((s) => s.trim());
    expect(steps[0], 'the build no longer starts with next build').toBe('next build');
    const ALLOWED_POST_BUILD: Record<string, string> = {
      'node scripts/build-stamp.mjs': 'scripts/build-stamp.mjs',
    };
    for (const step of steps.slice(1)) {
      const file = ALLOWED_POST_BUILD[step];
      expect(file, `the build runs an unvetted step: ${step}`).toBeDefined();
      const source = readFileSync(file!, 'utf8');
      for (const networked of ['fetch(', 'http://', 'https://', 'node:http', 'undici']) {
        expect(
          source.includes(networked),
          `${file} reaches the network through ${networked}`,
        ).toBe(false);
      }
    }
    expect(scripts.validate, 'the gate would reach the network').not.toMatch(
      /monitor(?!:plan)/,
    );
    expect(scripts['audit:monitoring'], 'the offline audit must stay offline').toMatch(
      /--fixtures=/,
    );
  });
});
