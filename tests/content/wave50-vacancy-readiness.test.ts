import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RECRUITMENT_DESTINATIONS } from '@/content/recruitment-destinations';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 50: the vacancy decision, re-run and encoded.
 *
 * ---------------------------------------------------------------------------
 * WHY A DEFERRAL NEEDS MORE GUARDING THAN A REFUSAL
 * ---------------------------------------------------------------------------
 * Wave 44 declined and said condition 10 was unmeetable by this architecture. That sentence did
 * a lot of work: an impossibility is hard to argue with. Wave 50 found the impossibility had
 * been half removed — a scheduled observer now exists — and the verdict softened to DEFERRED.
 *
 * A deferral is a weaker fence. "Not yet" invites someone to decide the wait is over, and the
 * three conditions that actually block a pilot are the three nobody controls: publishers do not
 * state openings, statuses, or closing conditions. So the guards below hold the OUTCOME rather
 * than the wording — zero vacancies, zero JobPosting, a model that cannot express an opening —
 * and they hold the reversal conditions in the document so that lifting them is an argument
 * somebody has to make in writing.
 */

const DECISION = 'docs/research/wave-50-vacancy-reassessment.md';
const WAVE_44 = 'docs/research/wave-44-vacancy-decision.md';
const OUT = 'out';

/**
 * The decision document with whitespace collapsed.
 *
 * Prose assertions must read it this way, because Prettier wraps markdown at eighty columns and
 * a phrase that fits on one line today spans two after the next edit. The line-anchored
 * assertions — the verdict, the condition table — deliberately read the RAW text instead.
 */
const decisionProse = () => readFileSync(DECISION, 'utf8').replace(/\s+/g, ' ');

const walk = (dir: string, out: string[] = []): string[] => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};

describe('Wave 50 — the outcome, which is what matters', () => {
  it('publishes no vacancy, because the model still cannot express one', () => {
    const FORBIDDEN = [
      'status',
      'openingDate',
      'closingDate',
      'closesOn',
      'opensOn',
      'deadline',
      'vacancyCount',
      'salary',
      'isOpen',
      'applications',
    ];
    for (const destination of RECRUITMENT_DESTINATIONS) {
      for (const field of FORBIDDEN) {
        expect(
          Object.prototype.hasOwnProperty.call(destination, field),
          `${destination.id} has grown ${field} — a pilot began without the gate being passed`,
        ).toBe(false);
      }
    }
  });

  it('declares no vacancy entity anywhere in the content layer', () => {
    for (const file of ['src/content/vacancies.ts', 'src/content/jobs.ts']) {
      expect(existsSync(file), `${file} exists`).toBe(false);
    }
    const types = readFileSync('src/content/types.ts', 'utf8');
    for (const word of ['VacancyRecord', 'JobRecord', 'VACANCY_STATUSES', 'JobPosting']) {
      expect(types.includes(word), `types.ts declares ${word}`).toBe(false);
    }
  });

  it('creates no vacancy route family', () => {
    for (const forbidden of ['/jobs', '/vacancies', '/apply', '/openings', '/careers']) {
      expect(
        PUBLIC_ROUTE_PATHS.filter((p) => p === forbidden || p.startsWith(`${forbidden}/`)),
        `${forbidden} exists`,
      ).toEqual([]);
    }
  });

  it.skipIf(!existsSync(OUT))('emits no JobPosting, parsed structurally', () => {
    const types = new Set<string>();
    for (const file of walk(OUT).filter((f) => f.endsWith('.html'))) {
      for (const match of readFileSync(file, 'utf8').matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      )) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(match[1]!.replace(/&quot;/g, '"'));
        } catch {
          continue;
        }
        const collect = (node: unknown): void => {
          if (Array.isArray(node)) node.forEach(collect);
          else if (node && typeof node === 'object') {
            const value = (node as Record<string, unknown>)['@type'];
            if (typeof value === 'string') types.add(value);
            if (Array.isArray(value)) value.forEach((v) => types.add(String(v)));
            Object.values(node as Record<string, unknown>).forEach(collect);
          }
        };
        collect(parsed);
      }
    }
    expect(types.size, 'no structured data was parsed at all').toBeGreaterThan(0);
    for (const forbidden of ['JobPosting', 'Occupation', 'EmployerAggregateRating']) {
      expect(types, `the output declares ${forbidden}`).not.toContain(forbidden);
    }
  });
});

describe('Wave 50 — the decision is recorded with its evidence', () => {
  it('states the verdict in terms', () => {
    expect(existsSync(DECISION), 'the reassessment has been deleted').toBe(true);
    const text = readFileSync(DECISION, 'utf8');
    expect(text, 'the verdict is no longer stated').toMatch(
      /^\*\*DEFERRED WITH EXPLICIT EVIDENCE GAP\.\*\*$/m,
    );
    expect(text, 'the vacancy count is no longer stated as zero').toMatch(
      /Vacancies published: \*\*0\*\*/,
    );
  });

  it('records why the verdict is not the same word Wave 44 used', () => {
    /*
     * The one substantive change. Repeating "unmeetable" would now be inaccurate, and softening
     * to "deferred" without saying why would look like drift rather than a finding.
     */
    expect(readFileSync(DECISION, 'utf8')).toMatch(/NOT MET, NO LONGER UNMEETABLE/);
    expect(decisionProse(), 'the reason the architectural objection changed is gone').toMatch(
      /architectural objection that grounded the refusal has been half removed/,
    );
  });

  it('keeps all ten conditions assessed, not summarised away', () => {
    const text = readFileSync(DECISION, 'utf8');
    for (let n = 1; n <= 10; n += 1) {
      expect(
        new RegExp(`^\\| (?:\\*\\*)?${n}(?:\\*\\*)? +\\|`, 'm').test(text),
        `gate condition ${n} is no longer assessed`,
      ).toBe(true);
    }
  });

  it('keeps the nine architectural requirements assessed', () => {
    const text = readFileSync(DECISION, 'utf8');
    for (const requirement of [
      'Identify a specific vacancy',
      'Identify the employer',
      'Identify an application destination',
      'Establish an opening or publication state',
      'Establish or safely derive a closing condition',
      'Cease presenting as open after expiry',
      'Handle removed, extended, cancelled, altered',
      'Retain an evidence trail',
      'Avoid treating general recruitment pages as vacancies',
    ]) {
      expect(text.includes(requirement), `${requirement} is no longer assessed`).toBe(true);
    }
  });

  it('records the evidence that decides it, with its date', () => {
    const prose = decisionProse();
    expect(prose, 'the evidence date is gone').toMatch(/gathered 2026-09-17/);
    expect(prose, 'the JobPosting finding is gone').toMatch(
      /Destinations carrying `JobPosting` structured data \| \*\*0 of 12\*\*/,
    );
    expect(prose, 'the closing-date finding is gone').toMatch(
      /explicit application closing date \| \*\*0 of 12\*\*/,
    );
    expect(prose, 'the reason an intake date is not a closing date has been removed').toMatch(
      /is a START date, not a closing date/,
    );
  });

  it('names what would reverse it, specifically enough to check', () => {
    const prose = decisionProse();
    expect(prose).toMatch(/What would reverse this/);
    expect(prose).toMatch(/A publisher that states a closing condition/);
    expect(prose).toMatch(/An automatic build that fails closed/);
    expect(prose, 'the threshold for a pilot is no longer stated').toMatch(
      /becomes arguable when 1, 2 and 3 hold for at least two systems/,
    );
  });

  it('does not contradict the Wave 44 record it re-runs', () => {
    /*
     * Wave 44 stays on disk and stays accurate as a record of what was true then. This wave
     * supersedes its VERDICT, not its reasoning, and the test asserts both documents still say
     * what they said.
     */
    expect(existsSync(WAVE_44), 'the Wave 44 decision has been deleted').toBe(true);
    expect(readFileSync(WAVE_44, 'utf8')).toMatch(/^# LIVE VACANCY PILOT DECLINED$/m);
    expect(decisionProse(), 'the relationship to Wave 44 is unstated').toMatch(
      /re-runs that decision against the monitoring system/,
    );
  });
});

describe('Wave 50 — alerts stay three different products, and stay unbuilt', () => {
  it('records the reassessment of each separately', () => {
    const prose = decisionProse();
    expect(prose).toMatch(/A content-change feed/);
    expect(prose).toMatch(/Editorial alerts/);
    expect(prose).toMatch(/User-facing vacancy alerts/);
  });

  it('records that the content-change feed became possible and was still not built', () => {
    const prose = decisionProse();
    expect(prose).toMatch(/now possible, and still not built/);
    expect(prose, 'the editorial reason has been removed').toMatch(
      /detects that text differs, not that a fact changed/,
    );
  });

  it('collects no email address and creates no account', () => {
    expect(decisionProse()).toMatch(/No email address is collected, no account exists/);

    /* And structurally: nothing rendered asks a reader for anything. */
    const pages = walk('src/app').filter((f) => f.endsWith('.tsx'));
    for (const file of pages) {
      const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ');
      for (const element of ['<form', '<input', '<textarea']) {
        expect(source.includes(element), `${file} collects input`).toBe(false);
      }
    }
  });
});
