import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The scheduled workflow, checked structurally.
 *
 * ---------------------------------------------------------------------------
 * WHY A TEST AND NOT A REVIEW
 * ---------------------------------------------------------------------------
 * This repository had no CI at all before Wave 48, so this file is the first thing in it that
 * runs unattended with access to a token. Every property below is one that a reviewer would
 * check once and never check again, and every one of them is a single careless line away:
 * `permissions: write-all` because something needed it; an unpinned `@v4` because a SHA is
 * ugly; a deploy step because the workflow was already installing dependencies.
 *
 * ---------------------------------------------------------------------------
 * PARSED, NOT GREPPED, WHERE IT MATTERS
 * ---------------------------------------------------------------------------
 * The permissions block is extracted structurally rather than matched as a substring, because
 * a substring guard for `contents: read` passes on a file that ALSO grants `contents: write`
 * further down. The two forms are asserted separately below for exactly that reason.
 */

const DIR = '.github/workflows';

/**
 * Comments removed.
 *
 * Necessary, and learned the hard way: the workflow's own header explains that it does not
 * deploy and that it never passes `--accept`, and the first version of the guards below matched
 * those sentences and reported the file as violating the rules it documents. A guard that fires
 * on a correct file's explanation of its own correctness is a guard that gets deleted.
 *
 * Only full-line comments and trailing comments are stripped; nothing here parses YAML deeply,
 * so a `#` inside a quoted string would be over-stripped. There is none, and the `uses:`
 * version comments are asserted against the RAW text for that reason.
 */
function withoutComments(text: string): string {
  return text
    .split('\n')
    .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
    .join('\n');
}

const workflows = existsSync(DIR)
  ? readdirSync(DIR)
      .filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))
      .map((f) => {
        const raw = readFileSync(join(DIR, f), 'utf8');
        return { name: f, raw, text: withoutComments(raw) };
      })
  : [];

/** The keys directly under `jobs:`. */
function jobNames(text: string): string[] {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (start === -1) return [];
  const names: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break;
    const match = /^ {2}([a-z][a-z0-9_-]*):\s*$/.exec(line);
    if (match) names.push(match[1]!);
  }
  return names;
}

/** The top-level `permissions:` block, as key/value pairs. */
function topLevelPermissions(text: string): Record<string, string> {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^permissions:\s*$/.test(l));
  if (start === -1) return {};
  const out: Record<string, string> = {};
  for (const line of lines.slice(start + 1)) {
    const match = /^\s{2}([a-z-]+):\s*(\S+)\s*$/.exec(line);
    if (!match) break;
    out[match[1]!] = match[2]!;
  }
  return out;
}

describe('the repository has exactly the automation it claims', () => {
  it('has a workflow directory containing only the source monitor', () => {
    expect(workflows.map((w) => w.name)).toEqual(['source-monitor.yml']);
  });
});

describe('least privilege', () => {
  it('declares a top-level permissions block', () => {
    for (const { name, text } of workflows) {
      expect(/^permissions:\s*$/m.test(text), `${name} declares no permissions block`).toBe(
        true,
      );
    }
  });

  it('grants read access to contents and nothing else at all', () => {
    for (const { name, text } of workflows) {
      const permissions = topLevelPermissions(text);
      expect(permissions, `${name} grants more than contents`).toEqual({ contents: 'read' });
    }
  });

  it('grants no write permission anywhere in the file', () => {
    /*
     * Separate from the block check on purpose: a JOB may re-declare permissions, and a
     * job-level `permissions: contents: write` would sail past a guard that only read the top
     * of the file.
     */
    for (const { name, text } of workflows) {
      expect(text, `${name} grants a write permission`).not.toMatch(
        /^\s*(contents|packages|pull-requests|issues|id-token|actions|deployments|pages|security-events|statuses|checks):\s*write\s*$/m,
      );
      expect(text, `${name} grants write-all`).not.toMatch(/permissions:\s*write-all/);
    }
  });

  it('uses no secret', () => {
    for (const { name, text } of workflows) {
      /* GITHUB_TOKEN is provided implicitly; referencing any secret is what must not happen. */
      expect(text, `${name} references a secret`).not.toMatch(/\$\{\{\s*secrets\./);
      expect(text, `${name} defines an env secret`).not.toMatch(
        /^\s*env:\s*$[\s\S]{0,400}TOKEN/m,
      );
    }
  });
});

describe('supply chain', () => {
  it('pins every third-party action to a 40-character commit SHA', () => {
    /*
     * A tag is mutable. `@v4` is whatever the action's owner last pointed it at, and this job
     * checks out the repository — so an owner compromise would be a repository compromise.
     */
    for (const { name, text } of workflows) {
      const uses = [...text.matchAll(/^\s*uses:\s*(\S+)/gm)].map((m) => m[1]!);
      expect(uses.length, `${name} uses no actions at all`).toBeGreaterThan(0);
      for (const ref of uses) {
        expect(ref, `${name} uses an unpinned action: ${ref}`).toMatch(/@[0-9a-f]{40}$/);
      }
    }
  });

  it('records which version each SHA corresponds to', () => {
    /* A bare SHA is unreviewable. The trailing comment is what makes an upgrade legible. */
    for (const { name, raw } of workflows) {
      for (const line of raw.split('\n')) {
        if (!/^\s*uses:/.test(line)) continue;
        expect(line, `${name} pins a SHA with no version comment: ${line.trim()}`).toMatch(
          /#\s*v?\d+\.\d+/,
        );
      }
    }
  });

  it('uses only first-party actions from the actions organisation', () => {
    for (const { name, text } of workflows) {
      for (const match of text.matchAll(/^\s*uses:\s*([^@\s]+)@/gm)) {
        expect(match[1]!, `${name} uses a third-party action: ${match[1]}`).toMatch(
          /^actions\//,
        );
      }
    }
  });
});

describe('the workflow cannot publish anything', () => {
  it('runs no deployment, no publish and no release step', () => {
    const FORBIDDEN = [
      /netlify/i,
      /vercel/i,
      /\bnpm\s+publish\b/,
      /gh-pages/i,
      /peaceiris\/actions-gh-pages/i,
      /\bdeploy\b/i,
      /aws\s+s3/i,
      /cloudflare/i,
      /\bdns\b/i,
    ];
    for (const { name, text } of workflows) {
      for (const pattern of FORBIDDEN) {
        expect(pattern.test(text), `${name} matches ${pattern}`).toBe(false);
      }
    }
  });

  it('never builds or exports the site', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} builds the site`).not.toMatch(/npm run build|next build/);
    }
  });

  it('never advances the baseline — accepting is a person’s action', () => {
    /*
     * The rule the whole persistence design rests on. A workflow that could pass --accept
     * could accept its own findings.
     */
    for (const { name, text } of workflows) {
      expect(text, `${name} passes --accept`).not.toMatch(/--accept/);
      expect(text, `${name} commits`).not.toMatch(/git (commit|push|add)/);
    }
  });
});

describe('the workflow is bounded', () => {
  it('declares a timeout on every job', () => {
    for (const { name, text } of workflows) {
      /*
       * Jobs are the keys under `jobs:`, not every two-space key in the file. The first form
       * counted `schedule:` and `inputs:` as jobs and demanded a timeout for each of them.
       */
      const jobs = jobNames(text);
      const timeouts = [...text.matchAll(/^\s*timeout-minutes:\s*(\d+)/gm)];
      expect(jobs.length, `${name} declares no jobs`).toBeGreaterThan(0);
      expect(
        timeouts.length,
        `${name} has ${jobs.length} job(s) — ${jobs.join(', ')} — and ${timeouts.length} timeout(s)`,
      ).toBe(jobs.length);
      for (const timeout of timeouts) {
        expect(Number(timeout[1]), `${name} allows ${timeout[1]} minutes`).toBeLessThanOrEqual(
          30,
        );
      }
    }
  });

  it('serialises runs, so no publisher sees a doubled request rate', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} declares no concurrency group`).toMatch(/^concurrency:\s*$/m);
      expect(text, `${name} cancels a run in progress`).toMatch(/cancel-in-progress:\s*false/);
    }
  });

  it('bounds artifact retention', () => {
    for (const { name, text } of workflows) {
      if (!/upload-artifact/.test(text)) continue;
      const retention = /retention-days:\s*(\d+)/.exec(text);
      expect(retention, `${name} uploads an artifact with unbounded retention`).not.toBeNull();
      expect(Number(retention![1]), `${name} keeps artifacts too long`).toBeLessThanOrEqual(90);
    }
  });

  it('runs no matrix, so the job count cannot fan out', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} declares a matrix`).not.toMatch(/^\s*strategy:\s*$/m);
    }
  });
});

describe('the trigger surface', () => {
  it('runs on a schedule and on manual dispatch, and on nothing else', () => {
    for (const { name, text } of workflows) {
      const triggers = [...text.matchAll(/^ {2}([a-z_]+):\s*$/gm)]
        .map((m) => m[1]!)
        .filter((t) =>
          [
            'schedule',
            'workflow_dispatch',
            'push',
            'pull_request',
            'pull_request_target',
            'issue_comment',
            'workflow_run',
          ].includes(t),
        );
      expect([...new Set(triggers)].sort(), `${name} triggers`).toEqual([
        'schedule',
        'workflow_dispatch',
      ]);
    }
  });

  it('never runs on pull_request_target, which would expose privileged context', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} uses pull_request_target`).not.toMatch(/pull_request_target/);
    }
  });

  it('runs weekly rather than daily, because the shortest freshness window is sixty days', () => {
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    const cron = /cron:\s*'([^']+)'/.exec(monitor.text);
    expect(cron, 'no schedule').not.toBeNull();
    const [, , , , weekday] = cron![1]!.split(' ');
    expect(weekday, 'the schedule is not weekly').not.toBe('*');
  });

  it('offers a bounded manual run and a dry run', () => {
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    expect(monitor.text).toMatch(/workflow_dispatch:/);
    expect(monitor.text).toMatch(/inputs:/);
    expect(monitor.text, 'no way to select specific sources').toMatch(/sources:/);
    expect(monitor.text, 'no dry run').toMatch(/dry_run:/);
  });
});

describe('the workflow verifies itself before trusting the internet', () => {
  it('runs the offline audits before the live observation', () => {
    /*
     * If the state machine is broken, a live run produces findings that are artefacts of our
     * own code — and reporting those as facts about publishers is worse than reporting nothing.
     */
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    const offline = monitor.text.indexOf('audit:monitoring');
    const live = monitor.text.indexOf('--json > monitoring-report.json');
    expect(offline, 'the offline audit is not run').toBeGreaterThan(-1);
    expect(live, 'the live observation is not run').toBeGreaterThan(-1);
    expect(offline, 'the live run happens before the offline audit').toBeLessThan(live);
  });

  it('installs with npm ci, so the run is reproducible', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} does not use npm ci`).toMatch(/npm ci/);
      expect(text, `${name} uses npm install`).not.toMatch(/npm install/);
    }
  });
});
