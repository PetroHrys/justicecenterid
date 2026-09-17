import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEVERITIES, URGENCIES, assess, buildQueue, queueSummary } from '@/monitoring/queue';
import type { QueueInput } from '@/monitoring/queue';
import type { Observation } from '@/monitoring/types';
import type { ChangeAssessment } from '@/monitoring/history';
import type { SourceRecord } from '@/content/types';
import { SOURCES } from '@/content/sources';

/**
 * The review queue: what a person should look at, why, and in what order.
 *
 * ---------------------------------------------------------------------------
 * THE TWO WAYS A QUEUE STOPS BEING READ
 * ---------------------------------------------------------------------------
 * 1. IT CONFLATES URGENCY WITH SEVERITY. A campaign source three weeks past its window is
 *    urgent and nothing is wrong with it; a structural source returning 404 is severe and could
 *    wait a month. Sorted together by one number they produce an order nobody can defend.
 * 2. IT LISTS THE SAME PROBLEM REPEATEDLY. A source that is 404, overdue and blocked at once is
 *    ONE problem to a person, and listing it three times turns forty real items into a hundred
 *    and twenty nobody finishes.
 *
 * Both are asserted below, and so is the third thing that matters: every entry says what to do.
 */

const AS_OF = '2026-09-17';

const source = (over: Partial<SourceRecord> = {}): SourceRecord => ({
  id: 'src-a',
  type: 'government',
  title: 't',
  publisher: 'p',
  url: 'https://example.gov/doc',
  volatility: 'structural',
  verifiedOn: '2026-09-17',
  ...over,
});

const observation = (over: Partial<Observation> = {}): Observation => ({
  sourceId: 'src-a',
  requestedUrl: 'https://example.gov/doc',
  observedAt: '2026-09-17T09:00:00.000Z',
  outcome: 'content-observed',
  ...over,
});

const change = (over: Partial<ChangeAssessment> = {}): ChangeAssessment => ({
  sourceId: 'src-a',
  class: 'unchanged',
  reason: 'the normalized content is identical',
  comparability: 'comparable',
  ...over,
});

describe('what reaches the queue, and how urgently', () => {
  it('a 404 is broken and wanted now', () => {
    const entry = assess(
      { source: source(), observation: observation({ outcome: 'not-found', status: 404 }) },
      AS_OF,
    )!;
    expect(entry.severity).toBe('broken');
    expect(entry.urgency).toBe('now');
    expect(entry.reason).toMatch(/404/);
    expect(entry.action).toMatch(/content-confirm/);
  });

  it('an unsafe redirect is broken and wanted now, with a warning not to treat it as routine', () => {
    const entry = assess(
      {
        source: source(),
        observation: observation({
          outcome: 'rejected-unsafe-url',
          diagnostic: 'link-local-or-metadata',
        }),
      },
      AS_OF,
    )!;
    expect(entry.severity).toBe('broken');
    expect(entry.action).toMatch(/not a routine fix/);
  });

  it('an unreachable host is broken but only wanted soon', () => {
    const entry = assess(
      { source: source(), observation: observation({ outcome: 'unreachable', status: 503 }) },
      AS_OF,
    )!;
    expect(entry.severity).toBe('broken');
    expect(entry.urgency).toBe('soon');
    expect(entry.action, 'a single outage must not read as an emergency').toMatch(
      /One run is usually nothing/,
    );
  });

  it('a content difference is changed, and the action says it is not a conclusion', () => {
    const entry = assess(
      {
        source: source(),
        observation: observation(),
        change: change({ class: 'content-differs', reason: 'the normalized text differs' }),
      },
      AS_OF,
    )!;
    expect(entry.severity).toBe('changed');
    expect(entry.action).toMatch(/Read the page against the source note/);
  });

  it('a blocked observation is the LEAST severe thing in the queue', () => {
    /*
     * It says something about our access and nothing about the document. It is in the queue at
     * all only so a host blocking us every week becomes visible as a standing limitation.
     */
    const entry = assess(
      {
        source: source(),
        observation: observation({ outcome: 'access-blocked', status: 403 }),
      },
      AS_OF,
    )!;
    expect(entry.severity).toBe('blocked');
    expect(entry.urgency).toBe('scheduled');
    expect(entry.reason).toMatch(/says nothing about the document/);
  });

  it('an overdue source reaches the queue even when nothing was observed', () => {
    const entry = assess({ source: source({ verifiedOn: '2020-01-01' }) }, AS_OF)!;
    expect(entry.urgency).toBe('now');
    expect(entry.reason).toMatch(/days old/);
    expect(entry.action).toMatch(/An observation is not a verification/);
  });

  it('an unclassified source is surfaced, because it is in no schedule at all', () => {
    const entry = assess({ source: source({ volatility: undefined }) }, AS_OF)!;
    expect(entry.reason).toMatch(/no volatility classification/);
    expect(entry.action).toMatch(/Classify it/);
  });

  it('a healthy, fresh, unchanged source is NOT in the queue', () => {
    expect(
      assess({ source: source(), observation: observation(), change: change() }, AS_OF),
    ).toBeUndefined();
  });
});

describe('ordering', () => {
  it('puts broken before changed before blocked', () => {
    const inputs: QueueInput[] = [
      {
        source: source({ id: 'c' }),
        observation: observation({ sourceId: 'c', outcome: 'access-blocked' }),
      },
      {
        source: source({ id: 'b' }),
        observation: observation({ sourceId: 'b' }),
        change: change({ sourceId: 'b', class: 'content-differs' }),
      },
      {
        source: source({ id: 'a' }),
        observation: observation({ sourceId: 'a', outcome: 'not-found' }),
      },
    ];
    expect(buildQueue(inputs, AS_OF).map((e) => e.sourceId)).toEqual(['a', 'b', 'c']);
  });

  it('sorts by severity FIRST, even when urgency disagrees', () => {
    /*
     * The case that distinguishes the two orderings. An unreachable source is `broken` but only
     * wanted `soon`; an overdue source is severity `none` and wanted `now`. Severity leads, so
     * the broken one comes first — and a mutation that dropped the severity comparison passed
     * every earlier test, because in those the two orderings happened to agree.
     */
    const inputs: QueueInput[] = [
      { source: source({ id: 'stale', verifiedOn: '2015-01-01' }) },
      {
        source: source({ id: 'broken' }),
        observation: observation({ sourceId: 'broken', outcome: 'unreachable' }),
      },
    ];
    const queue = buildQueue(inputs, AS_OF);
    expect(queue.map((e) => e.sourceId)).toEqual(['broken', 'stale']);
    expect(queue[0]!.urgency, 'the first entry is the less urgent one').toBe('soon');
    expect(queue[1]!.urgency).toBe('now');
  });

  it('breaks ties by source id, so two runs order identically', () => {
    const inputs: QueueInput[] = ['z', 'm', 'a'].map((id) => ({
      source: source({ id }),
      observation: observation({ sourceId: id, outcome: 'not-found' }),
    }));
    expect(buildQueue(inputs, AS_OF).map((e) => e.sourceId)).toEqual(['a', 'm', 'z']);
  });

  it('places a source past half its window as due, not overdue', () => {
    /*
     * The `due` band had no test at all: a mutation removed the whole branch and the suite
     * stayed green, because every other case used a date far enough out to be overdue. A band
     * nothing exercises is a band that will quietly stop working.
     */
    const halfway = assess({ source: source({ verifiedOn: '2024-09-17' }) }, AS_OF)!;
    expect(halfway.reviewTier).toBe('due');
    expect(halfway.severity).toBe('none');
    expect(halfway.urgency).toBe('soon');
    expect(halfway.action).toMatch(/before the window closes/);
  });

  it('is deterministic for a supplied as-of date', () => {
    const inputs: QueueInput[] = [{ source: source({ verifiedOn: '2020-01-01' }) }];
    expect(buildQueue(inputs, AS_OF)).toEqual(buildQueue(inputs, AS_OF));
  });

  it('gives a different answer for a different as-of date, which is the point of the parameter', () => {
    const inputs: QueueInput[] = [{ source: source({ verifiedOn: '2026-09-17' }) }];
    expect(buildQueue(inputs, '2026-09-18')).toHaveLength(0);
    expect(buildQueue(inputs, '2030-09-18')).toHaveLength(1);
  });
});

describe('one entry per source', () => {
  it('a source that is broken AND overdue AND blocked appears once, at its worst', () => {
    const inputs: QueueInput[] = [
      {
        source: source({ verifiedOn: '2015-01-01' }),
        observation: observation({ outcome: 'not-found', status: 404 }),
        change: change({ class: 'inconclusive' }),
      },
      {
        source: source({ verifiedOn: '2015-01-01' }),
        observation: observation({ outcome: 'access-blocked', status: 403 }),
      },
    ];
    const queue = buildQueue(inputs, AS_OF);
    expect(queue).toHaveLength(1);
    expect(queue[0]!.severity).toBe('broken');
  });

  it('summarises by severity', () => {
    const queue = buildQueue(
      [
        {
          source: source({ id: 'a' }),
          observation: observation({ sourceId: 'a', outcome: 'not-found' }),
        },
        {
          source: source({ id: 'b' }),
          observation: observation({ sourceId: 'b', outcome: 'access-blocked' }),
        },
      ],
      AS_OF,
    );
    expect(queueSummary(queue)).toEqual({ broken: 1, changed: 0, blocked: 1, none: 0 });
  });
});

describe('every entry is actionable', () => {
  it('names a severity and an urgency from the declared vocabularies', () => {
    const queue = buildQueue(
      SOURCES.slice(0, 200).map((s) => ({ source: s })),
      '2030-01-01',
    );
    expect(queue.length).toBeGreaterThan(0);
    for (const entry of queue) {
      expect(SEVERITIES as readonly string[]).toContain(entry.severity);
      expect(URGENCIES as readonly string[]).toContain(entry.urgency);
    }
  });

  it('gives a reason and an action a person can follow without opening three files', () => {
    const queue = buildQueue(
      SOURCES.slice(0, 200).map((s) => ({ source: s })),
      '2030-01-01',
    );
    for (const entry of queue) {
      expect(entry.reason.length, `${entry.sourceId} has no usable reason`).toBeGreaterThan(20);
      expect(entry.action.length, `${entry.sourceId} has no usable action`).toBeGreaterThan(20);
      expect(entry.action, `${entry.sourceId} gives a score instead of an action`).not.toMatch(
        /^\d/,
      );
    }
  });

  it('declares every severity and urgency it can actually produce', () => {
    /*
     * A value nothing can produce is a value someone will eventually assign by hand. A
     * mutation added `stale` to the vocabulary and nothing failed, because the guards only
     * checked that produced values were declared — not that declared values were produced.
     */
    const produced = new Set<string>();
    const inputs: QueueInput[] = [
      {
        source: source({ id: 'a' }),
        observation: observation({ sourceId: 'a', outcome: 'not-found' }),
      },
      {
        source: source({ id: 'b' }),
        observation: observation({ sourceId: 'b' }),
        change: change({ sourceId: 'b', class: 'content-differs' }),
      },
      {
        source: source({ id: 'c' }),
        observation: observation({ sourceId: 'c', outcome: 'access-blocked' }),
      },
      { source: source({ id: 'd', verifiedOn: '2015-01-01' }) },
    ];
    for (const entry of buildQueue(inputs, AS_OF)) {
      produced.add(entry.severity);
      produced.add(entry.urgency);
    }
    produced.add(assess({ source: source({ verifiedOn: '2024-09-17' }) }, AS_OF)!.urgency);
    for (const severity of SEVERITIES) {
      if (severity === 'none') continue; /* produced by the stale branch, asserted above */
      expect(
        produced,
        `the severity "${severity}" is declared but nothing produces it`,
      ).toContain(severity);
    }
    for (const urgency of URGENCIES) {
      if (urgency === 'none') continue; /* reserved; no branch emits it today */
      expect(
        produced,
        `the urgency "${urgency}" is declared but nothing produces it`,
      ).toContain(urgency);
    }
  });

  it('exposes no numeric score anywhere', () => {
    /*
     * A score invites tuning until the queue looks comfortable, and afterwards nobody can say
     * what a 7.2 meant. Named bands are either right or arguable, and the argument is about
     * the rule.
     */
    const entry = assess(
      { source: source(), observation: observation({ outcome: 'not-found' }) },
      AS_OF,
    )!;
    for (const key of Object.keys(entry)) {
      expect(['score', 'priority', 'weight', 'rank'], `${key} is a score`).not.toContain(key);
    }
    /*
     * Also asserted on the TYPE. A key-based check is blind to an optional field: a mutation
     * added `score?: number` to the interface and nothing failed, because an optional field
     * that is never set produces no runtime key. The declaration is the thing that invites the
     * next author to set it.
     */
    const declaration = readFileSync('src/monitoring/queue.ts', 'utf8');
    const shape = /export interface QueueEntry \{[\s\S]*?\n\}/.exec(declaration);
    expect(shape, 'the QueueEntry declaration has moved').not.toBeNull();
    expect(shape![0], 'QueueEntry declares a numeric score').not.toMatch(
      /\b(score|priority|weight|rank)\??:\s*number/,
    );
  });
});

describe('the queue is not published', () => {
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path, out);
      else out.push(path);
    }
    return out;
  };

  it('no page component imports the monitoring layer', () => {
    /*
     * Operational state must not reach a reader. Severities, diagnostics, fingerprints and
     * queue entries are internal; a reader gets the methodology, and the date a person read a
     * source.
     */
    for (const file of walk('src/app').concat(walk('src/components'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      expect(
        readFileSync(file, 'utf8'),
        `${file} imports the monitoring layer into a rendered page`,
      ).not.toMatch(/from ['"]@\/monitoring|from ['"]\.\.?\/.*monitoring/);
    }
  });
});
