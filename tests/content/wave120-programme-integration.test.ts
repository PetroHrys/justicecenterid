import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { SOURCES } from '@/content/sources';
import { COMPARISONS } from '@/content/comparisons';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 120 — the seams between seven waves, and what reaches a reader.
 *
 * ---------------------------------------------------------------------------
 * WHAT CONSOLIDATION IS FOR
 * ---------------------------------------------------------------------------
 * Every wave was checked against its own subject. None was checked against the others, and this
 * platform's recurring defects live exactly there — a claim resting on a source that was narrowed
 * away from supporting it, a comparison contradicting the coverage disclosure above it, a count
 * written into prose that stopped being true three waves ago. This programme found one of each.
 *
 * The reader-surface audit found one phrase this programme introduced and two inherited patterns it
 * did not. The inherited ones are RECORDED rather than absorbed, and one of them is a genuine
 * conflict between two existing guards that this programme deliberately did not resolve by
 * weakening either.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS FILE ASSERTS
 * ---------------------------------------------------------------------------
 * Only what is true of the waves TAKEN TOGETHER. Each wave's own subject stays guarded in its own
 * file; duplicating those here would make both copies weaker, because a change would then have two
 * places to be forgotten in.
 */

const RECORD = 'docs/research/wave-120-programme-record.md';

describe('Wave 120 — the seams hold', () => {
  it('the scope migration is reflected in the corpus, not only in the record', () => {
    const monitored = SOURCES.filter((s) => (s as { monitored?: boolean }).monitored);
    const scoped = SOURCES.filter((s) => s.evidenceScope);
    const unscoped = monitored.filter((s) => !s.evidenceScope);
    expect(
      scoped.length,
      'the scoped set fell below what this programme established',
    ).toBeGreaterThanOrEqual(202);
    expect(
      unscoped.length,
      'the unscoped set grew beyond what this programme left',
    ).toBeLessThanOrEqual(43);
  });

  it('every scope names something, and nothing exceeds the audit bound', () => {
    const bad = SOURCES.flatMap((s) => {
      const anchors = s.evidenceScope?.anchors;
      if (!s.evidenceScope) return [];
      if (!anchors || anchors.length === 0) return [`${s.id}: names nothing`];
      return anchors.filter((a) => a.length > 200).map((a) => `${s.id}: ${a.length} chars`);
    });
    expect(bad, bad.join('; ')).toEqual([]);
  });

  it('the border set, its comparison and its routes agree', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    )
      .map((d) => d.slug)
      .sort();
    /*
     * WAVE 142: a superset rather than a snapshot. The exact set is recorded once, in the gate list
     * of wave73-border-gate.test.ts, whose entry condition is written down; here the guard is that
     * no country already through the gate has dropped out, and that rows and routes still agree.
     */
    expect(published, 'a country already through the gate left the border set').toEqual(
      expect.arrayContaining([
        'australia',
        'canada',
        'germany',
        'italy',
        'netherlands',
        'spain',
        'united-states',
      ]),
    );
    expect(BORDER_STRUCTURES.map((r) => r.countrySlug).sort()).toEqual(published);
    for (const slug of published) {
      expect(PUBLIC_ROUTE_PATHS, `${slug} is published without a route`).toContain(
        `/countries/${slug}/border-and-customs`,
      );
    }
  });

  it('no comparison contradicts its own rows', () => {
    /*
     * The defect Wave 119's audit found, asserted here across every comparison rather than only the
     * one it was found in. A jurisdiction that is both a row and a declared absentee makes the
     * coverage disclosure say the opposite of the table it sits above.
     */
    const rowSets: Record<string, Set<string>> = {
      'who-polices-what': new Set(
        POLICING_STRUCTURES.map((r) => r.countrySlug).filter(Boolean) as string[],
      ),
      'who-guards-the-border': new Set(BORDER_STRUCTURES.map((r) => r.countrySlug)),
    };
    for (const comparison of COMPARISONS) {
      const rows = rowSets[comparison.slug];
      if (!rows) continue;
      const both = (comparison.universe.absentees ?? [])
        .map((a) => a.slug)
        .filter((slug) => rows.has(slug));
      expect(
        both,
        `${comparison.slug} declares ${both.join(', ')} absent while showing a row`,
      ).toEqual([]);
    }
  });

  it('no declared universe stores a row count', () => {
    for (const comparison of COMPARISONS) {
      expect(
        /\b(?:one|two|three|four|five|six|fifty|fifty-one|\d{1,3})\s+(?:whose|systems?|rows?|jurisdictions)\b/i.test(
          comparison.universe.declared,
        ),
        `${comparison.slug} stores a row count in its declared universe`,
      ).toBe(false);
    }
  });

  it('creates no fifth comparison and no new dossier', () => {
    expect(COMPARISONS.length, 'a fifth comparison appeared').toBe(4);
    expect(PUBLISHED_DOSSIERS.length, 'a new dossier appeared').toBe(36);
  });

  it('adds no client JavaScript', () => {
    const html = readFileSync('out/countries/spain/border-and-customs.html', 'utf8');
    const behavioural = [
      ...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi),
    ]
      .map((m) => m[1] ?? '')
      .filter((body) => /addEventListener|document\.querySelector|=>\s*\{/.test(body));
    expect(behavioural, 'a new border page ships behavioural inline script').toEqual([]);
  });
});

describe('Wave 120 — no mechanics this programme introduced reach a reader', () => {
  it('no source note describes how a document was fetched', () => {
    const offenders = SOURCES.filter((s) =>
      /browse-by-issue|via curl|using curl|by curl|EPUB route|content iframe|CDM predicate|viewstate/i.test(
        s.note ?? '',
      ),
    ).map((s) => s.id);
    expect(
      offenders,
      `source notes describing retrieval mechanics: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('no deferral reason names an internal wave number', () => {
    /*
     * Deferral reasons render on country pages. A guard caught two drafts of this programme's own
     * text opening with a wave number, and this keeps that closed for the module kind where it
     * happened.
     */
    const offenders: string[] = [];
    for (const dossier of COUNTRY_DOSSIERS) {
      for (const found of dossier.modules) {
        if (/\bwave\s+\d/i.test(found.deferredReason ?? '')) {
          offenders.push(`${dossier.slug}/${found.moduleId}`);
        }
      }
    }
    expect(offenders, `deferral reasons naming a wave: ${offenders.join(', ')}`).toEqual([]);
  });

  it('keeps the access limitations a reader does need', () => {
    /*
     * The other direction, so the guard above cannot be satisfied by deleting honesty. Records must
     * still be able to say that a host refused and that nothing was bypassed.
     */
    const notes = SOURCES.map((s) => s.note ?? '').join(' ');
    expect(notes, 'no record states a refusal any more').toMatch(
      /refuses? (?:an )?automated requests?|HTTP 403 to an automated request/i,
    );
  });
});

describe('Wave 120 — the programme record keeps its load-bearing parts', () => {
  it('states the migration result and the two kinds of residual', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the migration result is gone').toMatch(/141 → 43/);
    expect(record, 'the availability-only rationale is gone').toMatch(
      /observation-surface audit\s*\n?REFUSES an evidence scope/,
    );
    expect(record, 'the residual ids are gone').toMatch(/`be-comite-p-home`/);
    expect(record, 'the ledger states are gone').toMatch(/\|\s*PENDING\s*\|\s*\*\*0\*\*\s*\|/);
  });

  it('records what the re-read found, not only what was fixed', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the central finding of the re-read is gone').toMatch(
      /\*\*49 of 141 quoted text their cited page does not carry\.\*\*/,
    );
    expect(record, 'the rejected anchors are no longer listed').toMatch(
      /rotating public-perception-survey banner carrying a date/,
    );
    expect(record, 'the reason a zero was refused is gone').toMatch(
      /A zero was reachable and would have been a lie/,
    );
  });

  it('keeps the integrity check against the base commit', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the integrity result is gone').toMatch(
      /107 pre-existing scopes at the base commit\. \*\*None removed\. None losing an anchor\.\*\*/,
    );
    expect(record, 'the regression this programme caused is no longer admitted').toMatch(
      /collapsed 51 existing\s*\n?multi-anchor arrays/,
    );
  });

  it('keeps every research outcome, including the declines', () => {
    const record = readFileSync(RECORD, 'utf8');
    for (const [name, pattern] of [
      ['Spain', /### Spain — PUBLISHED/],
      ['Italy', /### Italy — DECLINED \(reachable, unfinished\)/],
      ['Denmark', /### Denmark — DECLINED \(navigation exhausted\)/],
      ['Switzerland', /### Switzerland — DECLINED \(two reasons, one of them not access\)/],
      ['Croatia', /### Croatia — ESTABLISHED, bounded/],
    ] as const) {
      expect(record, `the ${name} outcome is no longer recorded`).toMatch(pattern);
    }
    expect(record, 'the Danish no-refusal finding is gone').toMatch(
      /\*\*No refusal was met\.\*\*/,
    );
  });

  it('keeps the guard-defect table and the corrections', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the guard-defect table is gone').toMatch(/\|\s*Wave\s*\|\s*Defect\s*\|/);
    expect(record, 'the corrections section is gone').toMatch(
      /## 4\. Corrections to already-published content/,
    );
    expect(record, 'the narrowed-source defect is no longer recorded').toMatch(
      /A claim resting on a source narrowed away from supporting it/,
    );
  });

  it('records the two reader-surface findings it did not fix, and why', () => {
    /*
     * The honest half of an audit. One of them is a real conflict between two existing guards, and
     * the record has to say that this programme chose not to weaken either.
     */
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the <main> conflict is no longer recorded').toMatch(
      /The two rules conflict/,
    );
    expect(record, 'the refusal to weaken a guard is no longer stated').toMatch(
      /did not weaken an existing guard to satisfy its own scanner/,
    );
    expect(record, 'the inherited wave references are no longer recorded').toMatch(
      /\*\*52 source notes carry a numbered wave reference, 80 occurrences in total\*\*/,
    );
    /*
     * The correction itself has to survive, not only the corrected figure. Three numbers in that
     * record were measured wrongly — the test count, the wave-reference count and the `<main>`
     * count — and the next programme inherits them as a baseline. A record that quietly showed
     * the right number would leave a reader unable to tell a correction from test growth.
     */
    expect(record, 'the correction notice is gone').toMatch(
      /Corrected after publication.*\n?.*13,161/s,
    );
    expect(record, 'the reason 156 was wrong is no longer stated').toMatch(
      /INCLUDING ITS CODE COMMENTS/,
    );
    expect(record, 'the record no longer states this programme added none').toMatch(
      /\*\*This programme added none\.\*\*/,
    );
  });

  it('keeps the zero-JavaScript result and the next programme', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the client-JavaScript result is gone').toMatch(
      /Client JavaScript[^|]*\|[^|]*663,716[^|]*\|[^|]*663,716/i,
    );
    expect(record, 'the next programme is gone').toMatch(/## 8\. Recommended next programme/);
    expect(record, 'the open gaps are gone').toMatch(/## 7\. What is still not established/);
  });
});
