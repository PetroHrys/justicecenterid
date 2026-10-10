import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OBSERVATION_OUTCOMES, MONITORING_EXIT } from '@/monitoring/types';
import { CHANGE_CLASSES } from '@/monitoring/history';
import { LIMITS, monitoringPlan } from '@/monitoring/policy';
import { readsPdf } from '@/monitoring/pdf';
import { SOURCES } from '@/content/sources';

/**
 * The runner, exercised as a command.
 *
 * ---------------------------------------------------------------------------
 * WHY THE DEFAULT EXIT CODE IS ZERO EVEN WHEN SOURCES ARE BROKEN
 * ---------------------------------------------------------------------------
 * Because a scheduled job that goes red when a publisher has a bad night teaches everyone to
 * ignore it, and an ignored monitor is worse than none — it provides the feeling of coverage
 * without the fact of it. A publisher outage is a FINDING, reported as data. A corrupt store or
 * a broken argument is a FAILURE, and only those colour the run.
 *
 * `--fail-on` exists for the caller who genuinely wants the other behaviour, and it is opt-in.
 */

const run = (args: string[]): { status: number; stdout: string } => {
  try {
    const stdout = execFileSync('node', ['scripts/monitoring/run.mjs', ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      /*
       * Well above any honest report. The default megabyte truncated stdout mid-JSON when a
       * mutation made the runner observe the whole registry, so the suite failed on a parse
       * error instead of on the assertion that was supposed to catch it — a test that fails
       * for the wrong reason proves nothing.
       */
      maxBuffer: 64 * 1024 * 1024,
    });
    return { status: 0, stdout };
  } catch (error) {
    const e = error as { status?: number; stdout?: string };
    return { status: e.status ?? -1, stdout: e.stdout ?? '' };
  }
};

const FIXTURES = 'tests/fixtures/monitoring';

describe('the runner never reaches the network unless asked to', () => {
  it('--plan makes no request and says so', () => {
    const { status, stdout } = run(['--plan']);
    expect(status).toBe(MONITORING_EXIT.ok);
    expect(stdout).toMatch(/No request was made\./);
  });

  it('--plan --json reports the eligible split and every stated limitation', () => {
    const { status, stdout } = run(['--plan', '--json']);
    expect(status).toBe(MONITORING_EXIT.ok);
    const plan = JSON.parse(stdout);
    expect(plan.candidates).toBeGreaterThan(50);
    expect(plan.wouldObserve).toBeGreaterThan(50);
    expect(plan.byMode.content).toBeGreaterThan(50);
    for (const limitation of plan.limitations) {
      expect(limitation.limitation, `${limitation.sourceId} is skipped silently`).toBeTruthy();
    }
  });
});

describe('the offline fixture path', () => {
  /*
   * Computed lazily and memoised. Parsing at describe time meant a single malformed report
   * killed the whole file with "0 tests", so the failure was attributed to the suite rather
   * than to the assertion written to catch it — which in a mutation battery reads as a pass.
   */
  let cached: { status: number; stdout: string } | undefined;
  const result = () => (cached ??= run([`--fixtures=${FIXTURES}`, '--all', '--json']));
  const parsed = () => JSON.parse(result().stdout);

  it('completes with exit 0 even though fixtures include broken sources', () => {
    expect(result().status).toBe(MONITORING_EXIT.ok);
  });

  it('emits a single valid JSON document, whatever else it has to say', () => {
    /*
     * `--json --accept` used to print the report and then append a human sentence about what
     * had been accepted — a valid document followed by prose, on the one code path a person
     * would pipe into something.
     */
    expect(() => parsed(), 'the report is not valid JSON').not.toThrow();
    const accepted = run([
      `--fixtures=${FIXTURES}`,
      '--source=ie-garda-educational-requirements',
      '--json',
    ]);
    expect(() => JSON.parse(accepted.stdout)).not.toThrow();
  });

  it('observes exactly the sources it has evidence for, and no others', () => {
    /*
     * The first version of the fixture transport returned a canned connection failure for any
     * source without a fixture, which made `--all` report 195 healthy sources as unreachable.
     * That is an invented outcome. Absence of a fixture is absence of evidence.
     */
    const fixtureIds = readdirSync(FIXTURES)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''));
    const observedIds = parsed()
      .observations.map((o: { sourceId: string }) => o.sourceId)
      .sort();
    expect(observedIds).toEqual([...fixtureIds].sort());
    expect(parsed().withoutFixture).toBeGreaterThan(0);
  });

  it('reaches every observation outcome the vocabulary declares', () => {
    /*
     * The acceptance condition for the wave: a state no fixture can produce is a state nobody
     * has tested. `not-eligible` is reported through the skip list rather than as an
     * observation, so it is checked separately below.
     */
    const reached = new Set<string>(Object.keys(parsed().byOutcome));
    /*
     * Two outcomes can only be produced by a source that reads PDF text, and a fixture cannot
     * invent one: the runner applies the real policy. So they are required exactly when the corpus
     * HAS such a source — which is the moment a state could occur in production and therefore the
     * moment it must be driven offline. Before that, demanding them would demand a fixture that
     * cannot exist; after it, skipping them would leave a live state untested.
     */
    const corpusReadsPdf = monitoringPlan().some(({ policy }) =>
      readsPdf(policy.expectedContentTypes, policy.mode),
    );
    for (const outcome of OBSERVATION_OUTCOMES) {
      if (outcome === 'not-eligible') continue;
      if (
        !corpusReadsPdf &&
        (outcome === 'extraction-failed' || outcome === 'extractor-error')
      ) {
        continue;
      }
      expect(reached, `no fixture produces ${outcome}`).toContain(outcome);
    }
  });

  it('reports ineligible sources rather than observing them', () => {
    expect(parsed().notEligible).toBeGreaterThan(0);
  });

  it('is byte-for-byte reproducible across runs', () => {
    const a = run([`--fixtures=${FIXTURES}`, '--all', '--json', '--as-of=2026-09-17']).stdout;
    const b = run([`--fixtures=${FIXTURES}`, '--all', '--json', '--as-of=2026-09-17']).stdout;
    /* Only the observation instants may differ, and they are the one clock read in the system. */
    const strip = (s: string) => s.replace(/"observedAt": "[^"]+"/g, '"observedAt": "FROZEN"');
    expect(strip(a)).toBe(strip(b));
  });

  it('never claims a content change, because a run has nothing to compare against', () => {
    /*
     * Matched on the OUTCOME field rather than on the substring anywhere in the report.
     *
     * The first version searched the serialized JSON for `content-changed`, and it began failing
     * the day a source record was given `health: 'content-changed'` — an honest note about a page
     * whose descriptive text had been replaced by navigation, and nothing whatever to do with what
     * this run claims. A guard that reads a whole document looking for a word will eventually be
     * broken by that word appearing for an unrelated reason, and the person who hits it will be
     * tempted to reword the innocent field rather than the guard.
     */
    const report = parsed() as {
      observations?: Array<{ outcome?: string; comparison?: string; verified?: unknown }>;
    };
    for (const observation of report.observations ?? []) {
      expect(
        observation.outcome,
        'a run with nothing to compare against claimed a change',
      ).not.toBe('content-changed');
      expect(
        observation.comparison,
        'a run with nothing to compare against reported a comparison',
      ).not.toBe('content-changed');
      expect(observation.verified, 'a run claimed to have verified something').toBeUndefined();
    }
    expect(JSON.stringify(parsed())).not.toMatch(/"verified"/);
  });

  it('survives being piped, rather than truncating the report at the pipe buffer', () => {
    /*
     * A mutation made the runner observe the whole registry and the report came back cut off
     * at exactly 65,536 bytes — invalid JSON, no error, no warning. console.log to a pipe is
     * asynchronous and process.exit() does not drain it; every run during development wrote to
     * a file, where writes are synchronous, so the fault never showed. A CI job piping this
     * into anything would have been reading truncated evidence.
     */
    const { stdout } = run([`--fixtures=${FIXTURES}`, '--all', '--json']);
    expect(stdout.length).toBeGreaterThan(2_000);
    expect(() => JSON.parse(stdout), 'the report was truncated in flight').not.toThrow();
    expect(stdout.trimEnd().endsWith('}')).toBe(true);
  });

  it('stores no response body, anywhere in the report', () => {
    for (const observation of parsed().observations) {
      expect(Object.keys(observation)).not.toContain('body');
      expect(
        JSON.stringify(observation).length,
        `${observation.sourceId} record is large`,
      ).toBeLessThan(1_200);
    }
  });
});

describe('the baseline is read, and never written without being asked', () => {
  it('reports the state of the accepted baseline it compared against', () => {
    /*
     * A mutation replaced the baseline read with an empty one and every test still passed,
     * because nothing asserted the report carried the store's real state. Without it the run
     * would silently compare against nothing and call every source a first observation.
     */
    const { stdout } = run([`--fixtures=${FIXTURES}`, '--all', '--json']);
    const report = JSON.parse(stdout);
    expect(report.baseline, 'the report does not say what it compared against').toBeDefined();
    expect(report.baseline.path).toMatch(/baseline\.json$/);
    expect(report.baseline.exists, 'the committed baseline was not read').toBe(true);
    expect(report.baseline.entries, 'the baseline resolved to zero entries').toBeGreaterThan(
      50,
    );
    expect(report.baseline.schema).toBe(1);
  });

  it('does not accept without --accept, and says so in neither output nor store', () => {
    /*
     * The rule the scheduled workflow depends on. A robot that can accept its own findings can
     * decide a recruitment requirement changed and then decide it did not matter.
     */
    const { stdout } = run([`--fixtures=${FIXTURES}`, '--all']);
    expect(stdout, 'the runner accepted without being asked').not.toMatch(
      /Accepted \d+ observation/,
    );

    const before = readFileSync('data/monitoring/baseline.json', 'utf8');
    run([`--fixtures=${FIXTURES}`, '--all']);
    expect(
      readFileSync('data/monitoring/baseline.json', 'utf8'),
      'a run without --accept modified the committed baseline',
    ).toBe(before);
  });

  it('compares fixture observations against the real committed baseline', () => {
    const { stdout } = run([`--fixtures=${FIXTURES}`, '--all', '--json']);
    const report = JSON.parse(stdout);
    expect(Object.keys(report.byChange).length).toBeGreaterThan(0);
    for (const change of report.changes) {
      /*
       * IMPORTED, not copied. This assertion held its own list of seven class names, so the
       * vocabulary and the check could drift apart — and did: Wave 61 added
       * `availability-confirmed` to fix a live false-positive revocation loop, and this test
       * failed for a class that was entirely correct. A guard with its own copy of the thing it
       * guards tests the copy.
       */
      expect(
        CHANGE_CLASSES as readonly string[],
        `${change.sourceId} produced an undeclared change class`,
      ).toContain(change.class);
    }
  });
});

describe('a run that cannot finish says so, rather than being killed', () => {
  it('reports coverage explicitly, so a partial run cannot read as a complete one', () => {
    /*
     * Found by a scale analysis rather than a failure. At a hundred sources a run takes ninety
     * seconds; at a thousand the worst case is sixty-three minutes, past the workflow timeout —
     * and being killed produces NO report, which looks like an infrastructure fault rather than
     * the coverage shortfall it is.
     *
     * "102 observed" out of 102 requested and "102 observed" out of 400 are different claims,
     * and only one of them means everything is fine.
     */
    const { stdout } = run([`--fixtures=${FIXTURES}`, '--all', '--json']);
    const report = JSON.parse(stdout);
    expect(report.coverage, 'the report does not state its coverage').toBeDefined();
    expect(report.coverage.requested).toBeGreaterThan(0);
    expect(report.coverage.observed).toBe(report.coverage.requested);
    expect(report.coverage.complete).toBe(true);
    expect(report.coverage.abandonedForTime).toBe(0);
    expect(report.coverage.deadlineSeconds).toBeGreaterThan(0);
  });

  it('rejects a deadline outside its bounds rather than accepting an unbounded run', () => {
    expect(run(['--deadline-seconds=1']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--deadline-seconds=99999']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--deadline-seconds=notanumber']).status).toBe(MONITORING_EXIT.usage);
  });

  it('the declared deadline fits inside the scheduled workflow timeout', () => {
    /*
     * The two numbers have to be read together or the deadline is decorative: a run that stops
     * itself at 600s is only useful if the workflow allows more than 600s plus install and
     * audit time.
     */
    const workflow = readFileSync('.github/workflows/source-monitor.yml', 'utf8');
    const timeout = Number(/timeout-minutes:\s*(\d+)/.exec(workflow)![1]);
    expect(LIMITS.runDeadlineSeconds).toBeLessThan(timeout * 60);
    expect(
      timeout * 60 - LIMITS.runDeadlineSeconds,
      'no room left for npm ci and the offline audits',
    ).toBeGreaterThanOrEqual(300);
  });
});

describe('exit codes are documented and enforced', () => {
  it('exits 1 only when the caller opts into failing on findings', () => {
    expect(run([`--fixtures=${FIXTURES}`, '--all']).status).toBe(MONITORING_EXIT.ok);
    expect(run([`--fixtures=${FIXTURES}`, '--all', '--fail-on=attention']).status).toBe(
      MONITORING_EXIT.findings,
    );
  });

  it('exits 2 on a bad argument rather than guessing', () => {
    expect(run(['--as-of=yesterday']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--source=no-such-source-id']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--fixtures=/definitely/not/here']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--limit=0']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--limit=99999']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--concurrency=100']).status).toBe(MONITORING_EXIT.usage);
    expect(run(['--fail-on=sometimes']).status).toBe(MONITORING_EXIT.usage);
  });

  it('declares the code vocabulary it uses', () => {
    expect(MONITORING_EXIT).toEqual({
      ok: 0,
      findings: 1,
      usage: 2,
      corruptState: 3,
      internal: 4,
    });
  });
});

describe('fixtures are honest about the corpus', () => {
  it('every fixture names a source that really exists', () => {
    for (const file of readdirSync(FIXTURES).filter((f) => f.endsWith('.json'))) {
      const fixture = JSON.parse(readFileSync(`${FIXTURES}/${file}`, 'utf8'));
      expect(
        SOURCES.some((s) => s.id === fixture.sourceId),
        `${file} names a source that is not in the registry`,
      ).toBe(true);
    }
  });

  it('the fixture directory documents why it exists', () => {
    expect(existsSync(`${FIXTURES}/README.md`)).toBe(true);
    expect(readFileSync(`${FIXTURES}/README.md`, 'utf8')).toMatch(/no network at all/i);
  });
});
