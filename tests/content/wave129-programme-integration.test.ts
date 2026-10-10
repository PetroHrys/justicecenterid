import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import { COUNTRY_DOSSIERS, PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { COMPARISONS } from '@/content/comparisons';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { policyFor } from '@/monitoring/policy';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { INSTITUTION_TYPES } from '@/content/institutions';

/**
 * Wave 129 — the seams between nine waves, and what reaches a reader.
 *
 * ---------------------------------------------------------------------------
 * WHAT CONSOLIDATION IS FOR
 * ---------------------------------------------------------------------------
 * Every wave was checked against its own subject. None was checked against the others, and this
 * platform's recurring defects live exactly there. This programme found several of that shape: a
 * disproved claim that had been copied into four other files, six stored peer-counts each falsified
 * by a later publication, and a guard that stored the very count it existed to forbid.
 *
 * So this file asserts only what is true of the waves TAKEN TOGETHER. Each wave's own subject stays
 * guarded in its own file; duplicating those here would make both copies weaker.
 *
 * ---------------------------------------------------------------------------
 * THE READER SURFACE IS CHECKED AGAINST THE BUILD
 * ---------------------------------------------------------------------------
 * Not against the data. Two of this programme's findings were strings hard-coded in page
 * components, which no walk of the content registries could ever have seen.
 */

const RECORD = 'docs/research/wave-129-programme-record.md';

function walk(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, found);
    else found.push(path);
  }
  return found;
}
const SERVED = walk('out').filter((f) => /\.(html|txt|xml)$/.test(f));

describe('Wave 129 — the seams hold', () => {
  it('the scope migration is in the corpus, not only in the record', () => {
    const monitored = SOURCES.filter((s) => (s as { monitored?: boolean }).monitored);
    const scoped = monitored.filter((s) => s.evidenceScope);
    expect(
      scoped.length,
      'the scoped set fell below what this programme established',
    ).toBeGreaterThanOrEqual(228);
    expect(
      monitored.length - scoped.length,
      'the unscoped set grew beyond what this programme left',
    ).toBeLessThanOrEqual(23);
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
  });

  it('no comparison declares a jurisdiction absent while showing its row', () => {
    const rowSets: Record<string, Set<string>> = {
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

  it('creates no fifth comparison, no new dossier and no new dependency', () => {
    expect(COMPARISONS.length, 'a fifth comparison appeared').toBe(4);
    expect(PUBLISHED_DOSSIERS.length, 'a new dossier appeared').toBe(36);
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    expect(
      Object.keys(pkg.dependencies ?? {}).length,
      'a runtime dependency was added without a written decision',
    ).toBeLessThanOrEqual(3);
  });

  it('adds no client JavaScript and no CSS', () => {
    /*
     * Asserted on the built bytes rather than on a promise. These are the Wave 120 figures, and the
     * point of holding them exactly is that a single rendered component would move them.
     */
    const total = (ext: string) =>
      walk('out/_next')
        .filter((f) => f.endsWith(ext))
        .reduce((sum, f) => sum + statSync(f).size, 0);
    /*
     * MOVED BY WAVE 136, by 1,387 bytes of JavaScript and nothing else. The ecosystem drawer
     * imports the registry into the shared, immutably cached chunk — a measured, documented
     * choice (docs/architecture/ecosystem-banner.md §3) — so three new registry records and the
     * enriched Fax and Twin Phone destinations ship there. The /interesting-tools page itself
     * adds no client JavaScript and, by reusing existing utility classes, no CSS: it stays at
     * the Wave 120 figure. Any other growth still fails here.
     */
    /*
     * MOVED AGAIN BY WAVE 139, for two stated reasons and nothing else. CSS +122 bytes: the shared
     * mobile reflow fix (an explicit single grid column, `wrap-anywhere` on the wordmark, and
     * flex items allowed to shrink), measured in docs/research/wave-139-mobile-reflow.md.
     * JavaScript +76 bytes: the current-site registry record now carries its content-confirmed
     * title, in the same shared chunk as the rest of the registry.
     */
    expect(total('.js'), 'client JavaScript grew').toBe(665_179);
    expect(total('.css'), 'CSS grew').toBe(30_649);
  });
});

describe('Wave 129 — no mechanics and no internals reach a reader', () => {
  const FORBIDDEN: readonly [RegExp, string][] = [
    [/\bwave\s+\d/i, 'a numbered wave'],
    [/\bthis wave\b/i, 'the build vocabulary'],
    [/evidenceScopeReason|scopeIdentity/, 'monitoring metadata'],
    [/empty-default-region|evidence-outside-default-region/, 'a scope-reason kind'],
    [
      /browse-by-issue|via curl|using curl|by curl|EPUB route|content iframe|CDM predicate|viewstate/i,
      'inherited retrieval mechanics',
    ],
    [
      /NIR URN|caricaArticolo|__VIEWSTATE|cookie jar|session cookie|akomaNtoso|normalizeScoped/i,
      "this programme's retrieval mechanics",
    ],
  ];

  it('is not vacuous — the build exists and is being read', () => {
    expect(SERVED.length, 'nothing served to scan').toBeGreaterThan(1000);
  });

  it('nothing served carries internals, mechanics or build vocabulary', () => {
    const offenders: string[] = [];
    for (const file of SERVED) {
      const text = readFileSync(file, 'utf8');
      for (const [pattern, what] of FORBIDDEN) {
        if (pattern.test(text)) {
          offenders.push(`${file} (${what})`);
          break;
        }
      }
    }
    expect(
      offenders,
      `served files carrying internals: ${offenders.slice(0, 5).join(' | ')}`,
    ).toEqual([]);
  });

  it('no source note this programme wrote records how a document was fetched', () => {
    /*
     * The audit's own finding. One note said a gazette text "was reached through the gazette's own
     * ELI permalink" — true, and of no use to a reader. Two PRE-EXISTING notes still name an ELI
     * permalink and stay, because they warn that Fedlex ELI permalinks serve a JavaScript shell
     * containing no legal text: a trap a reader following the citation needs, which is a different
     * thing from how a document was fetched.
     */
    const written = [
      'it-tui-286-1998-frontiere',
      'it-legge-189-2002-art35',
      'it-dlgs-300-1999-dogane',
      'it-dlgs-68-2001-gdf',
      'it-dlgs-27-2021-controlli',
      'hr-zakon-o-policiji-izmjene-2019',
      'au-afp-act',
    ];
    const pattern =
      /NIR URN|uri-res|caricaArticolo|__VIEWSTATE|cookie jar|session cookie|ELI permalink|akomaNtoso|normalizeScoped|\bcurl\b/i;
    const offenders = SOURCES.filter(
      (s) => written.includes(s.id) && pattern.test(s.note ?? ''),
    ).map((s) => s.id);
    expect(offenders, `notes recording retrieval mechanics: ${offenders.join(', ')}`).toEqual(
      [],
    );
  });

  it('keeps the access limitations a reader does need', () => {
    /*
     * The other direction, so none of the above can be satisfied by deleting honesty. Records must
     * still be able to say a host refused, that a page is assembled in the browser, and that an
     * official permalink serves a shell.
     */
    const notes = SOURCES.map((s) => s.note ?? '').join(' ');
    expect(notes, 'no record states a refusal any more').toMatch(
      /refuses? (?:an )?automated requests?|HTTP 403 to an automated request|answers HTTP 403/i,
    );
    expect(notes, 'no record warns that a permalink serves a shell').toMatch(
      /serving (?:a|only a) JavaScript (?:application )?shell/i,
    );
    expect(notes, 'no record says a page is assembled in the browser').toMatch(
      /assembled in the browser/i,
    );
  });
});

describe('Wave 129 — the disproved claims stay disproved', () => {
  it('the PDF justification is the measured one, everywhere it appears', () => {
    /*
     * The measured reason was "no PDF reader" until Wave 130 approved one and Wave 131 built it.
     * What remains true, and is asserted, is that an anchor-less PDF names nothing. Since Wave 132
     * every monitored PDF declares a scope, so the reason is read from a record with it removed.
     */
    const { evidenceScope: _scope, ...unscoped } = SOURCES.find(
      (s) => s.id === 'ng-constitution',
    )!;
    const limitation = policyFor(unscoped).limitation ?? '';
    expect(limitation, 'the policy no longer gives the measured reason').toMatch(
      /no declared evidence scope/,
    );
    expect(limitation, 'the disproved claim is back in the policy').not.toMatch(
      /generation timestamp/,
    );
  });

  it('no border module stores a count of its peers', () => {
    const offenders: string[] = [];
    for (const row of BORDER_STRUCTURES) {
      const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === row.countrySlug)!;
      const found = dossier.modules.find((m) => m.moduleId === 'border-and-customs');
      if (!found || found.status !== 'published') continue;
      const prose = found.blocks
        .map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      if (
        /\b(?:all|the|none of the)\s+(?:two|three|four|five|six|seven|eight|\d+)\s+systems\b/i.test(
          prose,
        ) ||
        /\bthe first of the (?:two|three|four|five|six|seven|\d+)\b/i.test(prose)
      ) {
        offenders.push(dossier.slug);
      }
    }
    expect(offenders, `border modules storing a peer count: ${offenders.join(', ')}`).toEqual(
      [],
    );
  });
});

describe('Wave 129 — the route matrix asserts what the corpus actually publishes', () => {
  /*
   * Found by running `verify:production` against a local preview of the build, which is the only
   * way to run it without a deployment. It had been asserting that
   * /institutions/border-and-customs-authority must return 404 — while the corpus routes that page
   * deliberately, because the record is `fact-checked` and cites five border and customs sources.
   *
   * The stated reason for the must-404 entry, that the source registry held no border or customs
   * source, had simply stopped being true. Nothing caught it because that matrix reaches a live
   * origin and nothing in the deterministic gate runs it.
   *
   * This guard puts the agreement between the two lists inside the gate, so the next one is caught
   * without a server.
   */
  const matrix = () => readFileSync('scripts/route-matrix.mjs', 'utf8');

  it('no registered route is also asserted to return 404', () => {
    const text = matrix();
    const start = text.indexOf('const MUST_404 = [');
    expect(start, 'the must-404 list is gone from the route matrix').toBeGreaterThan(0);
    const listed = [...text.slice(start).matchAll(/^\s*'(\/[^']*)',/gm)].map((m) => m[1]!);
    expect(listed.length, 'the must-404 list is empty').toBeGreaterThan(20);
    const registered = new Set(PUBLIC_ROUTE_PATHS as readonly string[]);
    const contradictions = listed.filter((path) => registered.has(path));
    expect(
      contradictions,
      `routes the corpus publishes while the matrix asserts they must 404: ${contradictions.join(', ')}`,
    ).toEqual([]);
  });

  it('the coast-guard entry stays, because its reason is still true', () => {
    /*
     * The other direction. Emptying the list would satisfy the guard above and delete the check
     * that catches an SPA fallback turning every 404 into a soft 200.
     */
    expect(matrix(), 'the coast-guard must-404 entry is gone').toContain(
      "'/institutions/coast-guard',",
    );
    const coastGuard = INSTITUTION_TYPES.find((i) => i.slug === 'coast-guard');
    expect(
      (coastGuard as { review?: string } | undefined)?.review,
      'coast-guard is no longer hub-only, so its must-404 entry is now the stale one',
    ).toBe('editorial-review');
  });
});

describe('Wave 129 — the programme record carries its load-bearing parts', () => {
  const record = () => readFileSync(RECORD, 'utf8');

  it('states the measured result, including the two that did not move', () => {
    const text = record();
    expect(text, 'the unscoped result is gone').toMatch(
      /\|\s*43\s*\|\s*\*\*23\*\*\s*\|\s*\*\*−20\*\*\s*\|/,
    );
    expect(text, 'the residual result is gone').toMatch(
      /Content residuals\s*\|\s*29\s*\|\s*\*\*9\*\*/,
    );
    expect(text, 'the zero-JavaScript result is gone').toMatch(
      /\*\*Client JavaScript\*\*[^|]*\|[^|]*663,716 B[^|]*\|[^|]*\*\*663,716 B\*\*[^|]*\|\s*\*\*0\*\*/,
    );
  });

  it('lists every correction to already-published content', () => {
    const text = record();
    expect(text, 'the corrections section is gone').toMatch(
      /## 3\. Corrections to already-published content/,
    );
    for (const correction of [
      /13,144 → \*\*13,161\*\*/,
      /156 → \*\*52 notes \/ 80 occurrences\*\*/,
      /\*\*8 notes on 13 distinct pages\*\*/,
      /naming a PDF as the worked example of byte-instability/,
      /\*\*already wrong\s*\n?\s*before this programme touched them\*\*/,
      /a guard that stored the count it existed to forbid/i,
      /which is the _enacted_ wording/,
      /One comparison, published in Wave 38/,
      /answers HTTP 403, and that was recorded only in an\s*\n?\s*internal list/,
      /\*\*A stale must-404 assertion\.\*\*/,
    ]) {
      expect(text, `a correction is no longer recorded: ${correction}`).toMatch(correction);
    }
  });

  it('records the defects in this programme’s own work, not only what it fixed', () => {
    const text = record();
    expect(text, 'the self-defect table is gone').toMatch(
      /## 4\. Defects found in this programme's own work/,
    );
    expect(text, 'the reason for the table is no longer stated').toMatch(
      /a programme that reports only what it fixed is not reporting/,
    );
    for (const defect of [
      /`\\b` after an apostrophe has no boundary to match/,
      /mutated two files it was not backing up/,
      /did not forbid percentages/,
      /an ad-hoc research harness reported a reachable source as unreachable/i,
    ]) {
      expect(text, `a self-defect is no longer recorded: ${defect}`).toMatch(defect);
    }
  });

  it('reports the reader-surface audit against the build, with its own finding', () => {
    const text = record();
    expect(text, 'the audit section is gone').toMatch(/## 5\. The reader-surface audit/);
    expect(text, 'the audit no longer says what it ran against').toMatch(
      /Run against the \*\*built output\*\*, not against the data/,
    );
    expect(text, 'the audit no longer reports its own finding').toMatch(
      /pure retrieval mechanics with no evidential value to a reader/,
    );
    expect(text, 'the two notes kept are no longer justified').toMatch(
      /a trap\s*\n?a reader following the citation needs to know about/,
    );
  });

  it('states what is still not established, and what to do next', () => {
    const text = record();
    expect(text, 'the open-gaps section is gone').toMatch(
      /## 6\. What is still not established/,
    );
    expect(text, 'the record no longer distrusts its own remainder').toMatch(
      /reason to distrust the remaining nine rather than to trust them/,
    );
    expect(text, 'the next programme is gone').toMatch(/## 7\. Recommended next programme/);
    expect(text, 'the PDF-reader recommendation is gone').toMatch(
      /A written security and maintenance decision on a PDF text extractor/,
    );
  });

  it('states the constraints it kept', () => {
    const text = record();
    expect(text, 'the constraints section is gone').toMatch(
      /## 8\. What this programme did not do/,
    );
    expect(text, 'the no-merge constraint is no longer stated').toMatch(
      /No PR\. No merge\. No deploy\./,
    );
    expect(text, 'the access constraint is no longer stated').toMatch(
      /no proxy\s*\n?rotated, no access control evaded, no CAPTCHA solved/,
    );
  });
});
