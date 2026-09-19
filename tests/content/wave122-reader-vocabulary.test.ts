/// <reference types="vite/client" />
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';

/**
 * Wave 122 — the corpus stops addressing readers in its own build vocabulary.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS WRONG
 * ---------------------------------------------------------------------------
 * A wave is an internal unit of work. It has no page, appears nowhere in this site's navigation,
 * and means nothing to a member of the public. A sentence built on one is unreadable exactly
 * where the corpus claims to be explaining itself — and the sentences built on one were, almost
 * without exception, the corpus's SCOPE STATEMENTS: the sentences that say what was not
 * researched. "NOT RESEARCHED this wave" appeared in 123 comparison cells.
 *
 * An earlier guard caught eleven of these and then recorded two carve-outs rather than pretending
 * they were absent: source notes (research provenance, where rewording risks damaging an
 * attribution) and the phrase "this wave" (the corpus's most safety-relevant sentences). Both
 * were honest debts. Both are now paid, and this file is what holds them paid.
 *
 * ---------------------------------------------------------------------------
 * WHY THE EARLIER GUARD COULD NOT HAVE CAUGHT THE REST
 * ---------------------------------------------------------------------------
 * It walked a HAND-MAINTAINED LIST of six registries. Seven others existed — policing structures,
 * police institutions, comparisons, border structures, rank systems among them — and the largest
 * concentration of the defect was in the first of those. A list that must be edited whenever a
 * registry is added is a guard that silently narrows every time the corpus grows.
 *
 * So this one is built from the content directory itself. Every module under `src/content` is
 * imported and every exported array walked, which means a registry added tomorrow is covered the
 * day it is added rather than the day someone remembers this file.
 *
 * ---------------------------------------------------------------------------
 * AND WHY THE DATA WALK IS STILL NOT ENOUGH
 * ---------------------------------------------------------------------------
 * Two of the last references were not in data at all. They were hard-coded in page components —
 * "One comparison, published in Wave 38" and "Wave 63 found them for border and customs
 * authorities" — and no walk of the content registries could ever have seen them. One of them was
 * also storing a count that had stopped being true three comparisons ago.
 *
 * The build scan below is the half that catches those: whatever path the words take to a reader,
 * they end up in the exported output, and that is the surface a reader actually meets.
 */

/*
 * Discovered at load time from the content directory, not from a list kept by hand. `eager` so the
 * modules are real values here rather than promises.
 */
const MODULES = import.meta.glob('../../src/content/**/*.ts', { eager: true }) as Record<
  string,
  Record<string, unknown>
>;

type Found = { where: string; text: string };

const collect = (label: string, value: unknown, out: Found[], depth = 0) => {
  if (depth > 12) return;
  if (typeof value === 'string') out.push({ where: label, text: value });
  else if (Array.isArray(value))
    value.forEach((v, i) => collect(`${label}[${i}]`, v, out, depth + 1));
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) collect(`${label}.${k}`, v, out, depth + 1);
};

const READER_FACING: Found[] = [];
for (const [path, mod] of Object.entries(MODULES)) {
  const name = path.replace(/^.*\/content\//, '').replace(/\.ts$/, '');
  for (const [exported, value] of Object.entries(mod)) {
    if (typeof value === 'function') continue;
    collect(`${name}:${exported}`, value, READER_FACING);
  }
}

/*
 * The patterns test the CLAIM and not the word. "A wave of reform" is ordinary English and would
 * be fine; "NOT RESEARCHED this wave" is this repository's project management, printed for the
 * public. Matching /wave/ alone would forbid the first along with the second, and a guard that
 * forbids legitimate prose gets weakened the first time someone needs it.
 */
const BUILD_VOCABULARY: readonly [RegExp, string][] = [
  [/\bwave\s+\d/i, 'a numbered wave'],
  [
    /\b(?:this|the|that|each|every|a later|an earlier|the next|the last)\s+waves?\b/i,
    'a wave as a unit of work',
  ],
  [/\b(?:earlier|later|previous|subsequent|following)\s+waves\b/i, 'waves as units of work'],
  /*
   * `\b` after the apostrophe would never match a plural possessive — in "Waves’ findings"
   * the apostrophe and the space are both non-word characters, so there is no boundary
   * between them. A mutation proof found that; the pattern stops at the apostrophe now.
   */
  [/\bwaves?['’]/i, 'a wave possessive'],
  [/\bthe wave brief\b|\bwave brief\b/i, 'a wave brief'],
  [/\bmutation test(?:ing|s)?\b|\badversarial QA\b/i, 'the test process'],
  [/\bthe final gate\b|\bbaseline commit\b|\bmerge gate\b/i, 'the release process'],
];

const offendersIn = (found: Found[]) => {
  const out: string[] = [];
  for (const item of found) {
    for (const [pattern, what] of BUILD_VOCABULARY) {
      if (pattern.test(item.text)) {
        out.push(`${item.where} (${what}): ${item.text.slice(0, 110)}`);
        break;
      }
    }
  }
  return out;
};

describe('Wave 122 — no public data field addresses a reader in build vocabulary', () => {
  it('is not vacuous — it walks the whole content directory, not a list of six registries', () => {
    const registries = new Set(READER_FACING.map((s) => s.where.split(':')[0]));
    expect(READER_FACING.length, 'the walk collected almost nothing').toBeGreaterThan(50_000);
    expect(registries.size, 'the walk reached almost no modules').toBeGreaterThanOrEqual(25);
    /*
     * The six the earlier guard walked, plus the seven it did not. Named explicitly because the
     * whole defect was a list that had silently stopped being complete.
     */
    for (const registry of [
      'guides/courts',
      'history',
      'institutions',
      'professions',
      'glossary',
      'dossiers/germany',
      'sources',
      'policing-structures',
      'police-institutions',
      'comparisons',
      'border-structures',
      'rank-systems',
      'prosecution-structures',
    ]) {
      expect(registries, `${registry} is outside the walk`).toContain(registry);
    }
  });

  it('walks the source notes the earlier guard carved out', () => {
    /*
     * The carve-out was 369 notes of research provenance. It is the single largest reader-facing
     * text field in the corpus, and it was outside every guard until now.
     */
    const noteStrings = READER_FACING.filter((s) =>
      /^sources:SOURCES\[\d+\]\.note$/.test(s.where),
    );
    expect(noteStrings.length, 'source notes are not being walked').toBeGreaterThan(300);
    expect(
      noteStrings.length,
      'the walk sees fewer notes than the corpus has',
    ).toBeGreaterThanOrEqual(SOURCES.filter((s) => s.note).length);
  });

  it('no reader-facing string refers to a wave, a brief, or the release process', () => {
    const offenders = offendersIn(READER_FACING);
    expect(
      offenders,
      `public data in build vocabulary (${offenders.length}): ${offenders.slice(0, 5).join(' | ')}`,
    ).toEqual([]);
  });

  it('ordinary English that happens to contain the word is still allowed', () => {
    /*
     * The guard has to be falsifiable in both directions. If it forbade the WORD rather than the
     * usage, the first legitimate sentence about a wave of reform would force someone to weaken
     * it — and a weakened guard is worse than the one that was never written.
     */
    const legitimate = [
      {
        where: 'test',
        text: 'The reform arrived in a wave of statutes between 1998 and 2004.',
      },
      { where: 'test', text: 'Microwave radiation is outside the scope of this page.' },
    ];
    expect(offendersIn(legitimate), 'the guard forbids ordinary English').toEqual([]);
    const internal = [
      { where: 'test', text: 'NOT RESEARCHED this wave.' },
      { where: 'test', text: 'Re-checked once in Wave 106 with the same result.' },
    ];
    expect(offendersIn(internal).length, 'the guard misses its own subject').toBe(2);
  });
});

describe('Wave 122 — nor does anything a reader actually receives', () => {
  /*
   * The data walk cannot see a string hard-coded in a page component, and two of the last
   * references were exactly that. This scans what is served.
   */
  const walk = (dir: string, found: string[] = []): string[] => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path, found);
      else found.push(path);
    }
    return found;
  };
  const ALL = walk('out');
  const HTML = ALL.filter((f) => f.endsWith('.html'));
  const SERVED = ALL.filter((f) => /\.(html|txt|xml|js)$/.test(f));

  it('is not vacuous — the build exists and is being read', () => {
    expect(HTML.length, 'no pages to scan').toBeGreaterThan(500);
    expect(SERVED.length, 'nothing served to scan').toBeGreaterThan(1000);
  });

  it('no exported page, payload, feed or sitemap carries build vocabulary', () => {
    const offenders: string[] = [];
    for (const file of SERVED) {
      const text = readFileSync(file, 'utf8');
      for (const [pattern, what] of BUILD_VOCABULARY) {
        if (pattern.test(text)) {
          offenders.push(`${file} (${what})`);
          break;
        }
      }
    }
    expect(
      offenders,
      `served files in build vocabulary (${offenders.length}): ${offenders.slice(0, 5).join(' | ')}`,
    ).toEqual([]);
  });
});

describe('Wave 122 — the scope statements kept what they were for', () => {
  /*
   * The half that stops every guard above being satisfied by deletion. "NOT RESEARCHED this wave"
   * became "NOT RESEARCHED" — which is the same promise to a reader, minus a word they could not
   * resolve. If a later edit removes the promise instead of the word, these fail.
   */
  it('the comparison cells still say when a question was not researched', () => {
    const notResearched = READER_FACING.filter(
      (s) => /^policing-structures:/.test(s.where) && /\bNOT RESEARCHED\b/.test(s.text),
    );
    expect(
      notResearched.length,
      'the policing comparison has stopped saying what it did not research',
    ).toBeGreaterThanOrEqual(100);
  });

  it('the guides still bound themselves to the systems actually read', () => {
    const bounded = READER_FACING.filter(
      (s) =>
        /^guides\//.test(s.where) &&
        /\bnot researched\b|\bwas not read\b|\bcould not be read\b/i.test(s.text),
    );
    expect(
      bounded.length,
      'the guides have stopped stating what they did not research',
    ).toBeGreaterThanOrEqual(20);
  });

  it('the institution entries still say which official sites could not be read', () => {
    const notes = READER_FACING.filter(
      (s) =>
        /^police-institutions:/.test(s.where) &&
        /could not be (?:read|sourced)|was not read|refused automated requests|unreachable/i.test(
          s.text,
        ),
    );
    expect(
      notes.length,
      'the institution registry has stopped recording unreadable official sites',
    ).toBeGreaterThanOrEqual(10);
  });

  it('the coverage disclosure still says why each absentee is absent', () => {
    const reasons = READER_FACING.filter(
      (s) => /^comparisons:.*absentees\[\d+\]\.reason$/.test(s.where) && s.text.length > 40,
    );
    expect(reasons.length, 'absentee reasons have been emptied').toBeGreaterThan(0);
    expect(
      reasons.some((r) => /refused|unreachable|server error/i.test(r.text)),
      'no absentee reason records an access failure any more',
    ).toBe(true);
  });
});
