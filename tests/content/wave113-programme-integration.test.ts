import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { SOURCES } from '@/content/sources';
import { COMPARISONS } from '@/content/comparisons';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 113 — the seams between eight waves, and the surfaces a reader actually meets.
 *
 * ---------------------------------------------------------------------------
 * WHY CONSOLIDATION IS A WAVE AND NOT A TIDY-UP
 * ---------------------------------------------------------------------------
 * Every wave in this programme was checked against its own subject. None of them was checked
 * against the others, and the defects this platform has learned to expect live exactly there: a
 * page connected in data and not in the rendered output, a bound present on one surface and absent
 * from its pair, a number in a comment that stopped being true three waves ago.
 *
 * Wave 105's consolidation found that retrieval mechanics had become public content. Wave 113's
 * found the same thing again, in four source notes saying documents were read "through the
 * Register's static EPUB route" — three of them pre-existing and one added by Wave 107, which is
 * the more useful half of the finding. A rule written down is not a rule applied.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS FILE ASSERTS, AND WHAT IT DELIBERATELY DOES NOT
 * ---------------------------------------------------------------------------
 * It asserts the things that are true only when the waves are taken together: that the border set
 * and its comparison agree, that the policing comparison is closed in both directions, that no
 * fifth comparison and no new dossier appeared, that the programme added no client JavaScript, and
 * that the record keeps the parts a summary would drop first.
 *
 * It does NOT re-assert each wave's own subject. Those guards exist in their own files and are the
 * right place for them; duplicating them here would make both copies weaker, because a change would
 * then have two places to be forgotten in.
 */

const borderPublished = () =>
  COUNTRY_DOSSIERS.filter((d) =>
    d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
  ).map((d) => d.slug);

const RECORD = 'docs/research/wave-113-programme-record.md';

describe('Wave 113 — the seams hold', () => {
  it('the border set, its comparison and its routes agree', () => {
    const published = borderPublished().sort();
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

  it('the policing comparison is closed in both directions', () => {
    /*
     * Wave 111 removed the last named absentee. Stated here as membership rather than as a count,
     * because a count would pass while the wrong jurisdiction was in the set.
     */
    const withPolice = PUBLISHED_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'law-enforcement' && m.status === 'published'),
    ).map((d) => d.slug);
    const missing = withPolice.filter(
      (slug) => !POLICING_STRUCTURES.some((r) => r.countrySlug === slug),
    );
    expect(missing, 'a jurisdiction publishes a police page and has no comparison row').toEqual(
      [],
    );
  });

  it('creates no fifth comparison and no new dossier', () => {
    /*
     * Both were out of scope by name. A comparison is the easiest thing to add under pressure and
     * the hardest to withdraw, and the sixth condition applies to every one of them.
     */
    expect(COMPARISONS.length, 'a fifth comparison appeared').toBe(4);
    expect(PUBLISHED_DOSSIERS.length, 'a new dossier appeared').toBe(36);
  });

  it('every comparison still declares and discloses a universe', () => {
    for (const comparison of COMPARISONS.filter((c) => c.status === 'published')) {
      expect(comparison.universe, `${comparison.slug} declares no universe`).toBeDefined();
      const html = readFileSync(`out/comparisons/${comparison.slug}.html`, 'utf8');
      expect(html, `${comparison.slug} does not disclose its coverage`).toContain(
        'What this comparison covers',
      );
    }
  });

  it('every route this programme added is in the public route set', () => {
    for (const path of [
      '/countries/netherlands/border-and-customs',
      '/countries/norway/forensics',
      '/comparisons/who-guards-the-border',
      '/comparisons/who-polices-what',
    ]) {
      expect(PUBLIC_ROUTE_PATHS, `${path} is not routed`).toContain(path);
    }
  });

  it('adds no client JavaScript', () => {
    /*
     * The number that makes every performance claim on this platform checkable. Eight waves of
     * content is not a reason for a page to start executing anything.
     */
    const html = readFileSync('out/countries/netherlands/border-and-customs.html', 'utf8');
    const inline = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
      .map((m) => m[1] ?? '')
      .filter((body) => /addEventListener|document\.querySelector|=>\s*\{/.test(body));
    expect(inline, 'a border page ships behavioural inline script').toEqual([]);
  });
});

describe('Wave 113 — no retrieval mechanics reach a reader', () => {
  it('no source note describes how a document was fetched', () => {
    /*
     * THE WAVE 105 DEFECT, CHECKED RATHER THAN REMEMBERED. Source notes render on public pages, so
     * a sentence about the mechanism by which a file was obtained becomes content. The route
     * belongs in the wave documents; what a reader needs is that the document was read.
     *
     * Access LIMITATIONS are a different thing and stay: "this host refuses an automated request
     * and was never read" tells a reader what the evidence is worth.
     */
    const offenders: string[] = [];
    for (const source of SOURCES) {
      const note = source.note ?? '';
      if (
        /EPUB route|via curl|using curl|by curl|content iframe|CDM predicate|filestore route/i.test(
          note,
        )
      ) {
        offenders.push(source.id);
      }
    }
    expect(
      offenders,
      `source notes describing retrieval mechanics: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('keeps the access limitations that a reader does need', () => {
    /*
     * The other direction, so the guard above cannot be satisfied by deleting honesty. At least one
     * record must still say that a host refused and that nothing was bypassed.
     */
    const notes = SOURCES.map((s) => s.note ?? '').join(' ');
    expect(notes, 'no record states a refusal any more').toMatch(
      /refuses? (?:an )?automated requests?|HTTP 403 to an automated request/i,
    );
    const pages = readFileSync('out/countries/northern-ireland/law-enforcement.html', 'utf8');
    expect(pages, 'the bypass refusal left the reader surface').toMatch(
      /No bot protection was bypassed/,
    );
  });
});

describe('Wave 113 — the programme record keeps its load-bearing parts', () => {
  it('records the defect the programme found in itself', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the scope defect is no longer recorded').toMatch(
      /141 of 243 monitored sources have no evidence scope at all/,
    );
    expect(record, 'the reason the existing guard missed it is gone').toMatch(
      /they omit the scope entirely and get the\s+same behaviour by default/,
    );
    expect(record, 'the pattern across programmes is no longer named').toMatch(
      /the audit was correct about what it measured and silent about what nobody had declared/,
    );
  });

  it('keeps the declines, and the distinction the declines turn on', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the declines section is gone').toMatch(/### Declines/);
    expect(record, 'the unfinished/refused distinction is gone').toMatch(
      /REACHABLE AND UNFINISHED[\s\S]{0,120}NOT\s*\n?EXHAUSTED/,
    );
    expect(record, 'the correction to the Wave 109 record is no longer admitted').toMatch(
      /That was false — the paths tried returned\s*\n?404/,
    );
  });

  it('keeps the guard-defect table and the two rules it produced', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the guard-defect table is gone').toMatch(/\|\s*Wave\s*\|\s*Defect\s*\|/);
    expect(record, 'the alternation rule is gone').toMatch(
      /An alternation whose branches include text pinned by another guard is not a guard/,
    );
    expect(record, 'the self-reading rule is gone').toMatch(
      /A guard that reads its own file is satisfied by its own pattern/,
    );
  });

  it('keeps the zero-JavaScript result, which every performance claim turns on', () => {
    expect(readFileSync(RECORD, 'utf8'), 'the client-JavaScript result is gone').toMatch(
      /client JavaScript[^|]*\|[^|]*663,716[^|]*\|[^|]*663,716/i,
    );
  });

  it('keeps the response categories that look like success', () => {
    const record = readFileSync(RECORD, 'utf8');
    for (const [name, pattern] of [
      ['the stale sitemap', /An index is not\s*\n?\s*evidence that what it indexes exists/],
      ['the ignored query', /Identical length across different inputs/],
      ['the archived copy', /nemusí být aktuální/],
      ['the guessed paths', /returned HTTP 200 with 103 visible characters/],
      ['the empty main', /An empty `<main>`/],
    ] as const) {
      expect(record, `${name} is no longer recorded`).toMatch(pattern);
    }
  });

  it('keeps what is still unestablished, and what should come next', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the open-gaps section is gone').toMatch(
      /## 7\. What is still not established/,
    );
    expect(record, 'the Australian authorisation gap is gone').toMatch(
      /Whether any Australian authorised system has ever been authorised/,
    );
    expect(record, 'the next programme is gone').toMatch(/## 8\. Recommended next programme/);
    expect(record, 'the largest gap is no longer named as the first task').toMatch(
      /\*\*Anchors for the 141\.\*\*/,
    );
  });

  it('keeps the numbers it reported, as the record of a finished programme', () => {
    /*
     * SUPERSEDED DELIBERATELY. This used to recompute the corpus and assert it still matched the
     * numbers in the Wave 113 record — which was right while Wave 113 was the head of the line and
     * became wrong the moment a later programme published anything. A record describes the state at
     * the time it was written; asserting it against live data turns every future wave into a
     * correction of history.
     *
     * What survives is that the record still REPORTS those numbers, so the Wave 113 state remains
     * recoverable, and that the corpus has not gone backwards from it. Waves 114–120 carry the live
     * figures in their own record.
     */
    const record = readFileSync(RECORD, 'utf8');
    for (const n of ['312', '601', '243', '51', '753']) {
      expect(record, `the Wave 113 record no longer reports ${n}`).toContain(n);
    }
    const published = COUNTRY_DOSSIERS.flatMap((d) =>
      d.modules.filter((m) => m.status === 'published'),
    ).length;
    expect(published, 'the corpus fell below the Wave 113 state').toBeGreaterThanOrEqual(312);
    expect(
      SOURCES.length,
      'the source count fell below the Wave 113 state',
    ).toBeGreaterThanOrEqual(601);
    expect(
      POLICING_STRUCTURES.length,
      'the policing comparison lost rows since Wave 113',
    ).toBeGreaterThanOrEqual(51);
    expect(
      BORDER_STRUCTURES.length,
      'the border comparison lost rows since Wave 113',
    ).toBeGreaterThanOrEqual(5);
  });
});

describe('Wave 113 — the Netherlands page reaches a reader intact', () => {
  it('renders the module a reader was promised', () => {
    const html = readFileSync('out/countries/netherlands/border-and-customs.html', 'utf8');
    for (const fragment of [
      'bedoelde grenswachters',
      'haven van Rotterdam',
      'Onze Minister van Financi',
      'who guards the border',
    ]) {
      expect(html, `the rendered page is missing "${fragment}"`).toContain(fragment);
    }
  });

  it('renders the unknown columns as unknown on the comparison', () => {
    const html = readFileSync('out/comparisons/who-guards-the-border.html', 'utf8');
    expect(html, 'the comparison no longer shows the Netherlands').toContain(
      '/countries/netherlands/border-and-customs',
    );
    expect(html, 'the coverage disclosure is gone').toContain('What this comparison covers');
  });

  it('keeps the dossier hub linking to what it publishes', () => {
    const html = readFileSync('out/countries/netherlands.html', 'utf8');
    expect(html, 'the country hub does not link its new border module').toContain(
      '/countries/netherlands/border-and-customs',
    );
    const norway = readFileSync('out/countries/norway.html', 'utf8');
    expect(norway, 'the country hub does not link its new forensics module').toContain(
      '/countries/norway/forensics',
    );
  });
});
