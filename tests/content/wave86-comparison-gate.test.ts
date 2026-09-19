import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { PUBLISHED_COMPARISONS } from '@/content/comparisons';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';
import {
  PROSECUTION_QUESTIONS,
  POLICING_STRUCTURE_QUESTIONS,
  OVERSIGHT_QUESTIONS,
} from '@/content/types';
import { getGuide } from '@/content/guides';

/**
 * Wave 86 — the fourth comparison, declined; and the rule the first three did not share.
 *
 * ---------------------------------------------------------------------------
 * THE CANDIDATE WAS GOOD AND STILL FAILED
 * ---------------------------------------------------------------------------
 * "Judge" hides the English jury, the German Schöffengericht, the Japanese Saiban-in panel, the
 * Austrian Laienrichter and the Irish Special Criminal Court, which tries serious offences with no
 * lay participation at all. As a candidate for "one English word covering institutions that are
 * not the same thing", it is as strong as anything on this platform.
 *
 * It fails on evidence rather than on interest. The corpus holds the primary sources — the Juries
 * Act, the Gerichtsverfassungsgesetz, the Saiban-in Act — and NONE of them is cited by the
 * `courts` module of the country it concerns. Every cell would have to be sourced from outside the
 * country pages, which is exactly what the rule exists to prevent. And the subject is already
 * published as a guide.
 *
 * ---------------------------------------------------------------------------
 * AND THE AUDIT FOUND THE RULE WAS NEVER UNIFORM
 * ---------------------------------------------------------------------------
 * Two of the three published comparisons cite only sources the country's own dossier cites. The
 * first cites 23 sources that no dossier does — and all 23 are cited by this platform's
 * police-institution pages, which for a comparison about policing structure is coherent and
 * arguably better. The rule was invented for the second comparison and never applied backwards,
 * and nothing said so. It is now stated as practised, and checked.
 */

const RECORD = 'docs/research/wave-86-comparison-gate.md';
const doc = () => readFileSync(RECORD, 'utf8');

/** Every source id cited by a country's own published pages: its dossier, and its police bodies. */
const publishedSourcesFor = (slug?: string) => {
  if (!slug) return null;
  const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === slug);
  if (!dossier) return null;
  const ids = new Set(dossier.modules.flatMap((m) => m.sources));
  for (const institution of POLICE_INSTITUTIONS) {
    if ((institution as { countrySlug?: string }).countrySlug !== slug) continue;
    for (const id of (institution as { sources?: string[] }).sources ?? []) ids.add(id);
  }
  return ids;
};

describe('Wave 86 — every comparison cell restates something the country already publishes', () => {
  it('who-prosecutes and who-watches cite only what the dossier cites', () => {
    /*
     * The strict form of the rule, held where it has always been true. These two were built on it
     * deliberately: a cell is a claim made in a new place, and if it could cite anything in the
     * registry it would be new research wearing a table's clothes.
     */
    for (const [label, rows, questions, moduleId] of [
      ['who-prosecutes', PROSECUTION_STRUCTURES, PROSECUTION_QUESTIONS, 'prosecution'],
      ['who-watches', OVERSIGHT_STRUCTURES, OVERSIGHT_QUESTIONS, 'oversight'],
    ] as const) {
      for (const row of rows) {
        const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === row.countrySlug);
        const cited = new Set(
          dossier?.modules.find((m) => m.moduleId === moduleId)?.sources ?? [],
        );
        for (const question of questions) {
          for (const id of (row.answers as Record<string, { sources: string[] }>)[question]!
            .sources) {
            expect(
              cited.has(id),
              `${label}: ${row.countrySlug}/${question} cites ${id}, which its own ${moduleId} module does not`,
            ).toBe(true);
          }
        }
      }
    }
  });

  it('who-polices-what cites only what that country publishes somewhere', () => {
    /*
     * The looser form, and the one the first comparison actually follows. Its 23 outside-cells all
     * come from the police-institution pages — a force's own page being the authority on what that
     * force is. That is coherent; what was not coherent was that nothing said so while the registry
     * described a stricter rule.
     *
     * The set is DOSSIER plus POLICE INSTITUTIONS and nothing else. A future comparison cannot
     * widen it to "anything in the registry" without this failing.
     */
    /*
     * One named exception, and it is named rather than absorbed. `ie-garda-organisational-structure`
     * is cited by the rank-systems registry and by nothing else this country publishes. Widening
     * the rule to include a third entity family would have made it "anything in the registry",
     * which is the rule this test exists to prevent. So the exception is a list of one, visible,
     * and it can shrink: citing that source on Ireland's police-institution page would close it.
     */
    const KNOWN_EXCEPTIONS = new Set([
      'ireland/subNationalForces/ie-garda-organisational-structure',
    ]);
    const outside: string[] = [];
    for (const row of POLICING_STRUCTURES) {
      const published = publishedSourcesFor(row.countrySlug);
      if (!published) continue;
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        for (const id of row.answers[question].sources) {
          if (published.has(id)) continue;
          outside.push(`${row.countrySlug}/${question}/${id}`);
        }
      }
    }
    for (const cell of outside) {
      expect(
        KNOWN_EXCEPTIONS.has(cell),
        `who-polices-what: ${cell} cites a source that country publishes nowhere, and is not a recorded exception`,
      ).toBe(true);
    }
    expect(outside.length, 'the recorded exceptions grew').toBeLessThanOrEqual(
      KNOWN_EXCEPTIONS.size,
    );
  });

  it('the untraceable rows can shrink and cannot grow', () => {
    /*
     * `PolicingStructure.countrySlug` is optional, where the later two types require it. Some rows
     * legitimately describe systems with no country page; the rest are simply unauditable, which
     * is a quieter problem than being wrong and outlives more edits.
     *
     * Wave 93 took this from sixteen to fifteen. Scotland's row had carried no slug since it was
     * written, so the one jurisdiction here with a full dossier of its own was unreachable from the
     * comparison and the comparison was unreachable from it. The remaining fifteen are the
     * intended case: states this platform compares without describing.
     */
    const untraceable = POLICING_STRUCTURES.filter((r) => !r.countrySlug);
    expect(
      untraceable.length,
      'the number of comparison rows that cannot be traced to a country page has grown',
    ).toBeLessThanOrEqual(15);
  });

  it('no comparison scores or ranks anything', () => {
    const prose = [
      ...PROSECUTION_STRUCTURES.map((r) => r.summary),
      ...OVERSIGHT_STRUCTURES.map((r) => r.summary),
      ...POLICING_STRUCTURES.map((r) => r.summary),
    ].join(' ');
    for (const forbidden of [/\bscore\b/i, /\branking\b/i, /\bindex\b/i, /\bbest\b/i]) {
      expect(forbidden.test(prose), `a comparison grades a system: ${forbidden}`).toBe(false);
    }
  });
});

describe('Wave 86 — the gate, and the candidate it turned away', () => {
  it('the gate exists and has five conditions', () => {
    const text = doc();
    expect(text, 'the comparison gate is gone').toMatch(/## 1\. The gate/);
    for (const condition of [
      /One English word covers institutions that are not the same thing/,
      /corpus already establishes the differences from primary sources/,
      /restates a claim already published on that country.s own pages/,
      /not already published as a guide/,
      /No score, no rank, no index/,
    ]) {
      expect(text, `a gate condition is gone: ${condition}`).toMatch(condition);
    }
  });

  it('records the candidate and the specific condition it failed on', () => {
    /*
     * A gate nobody has attempted is only a ban. This one was attempted against the strongest
     * candidate available, and the decisive reason is recorded rather than summarised as "not
     * ready".
     */
    const text = doc();
    expect(text, 'the candidate is no longer named').toMatch(/who decides guilt/i);
    expect(text, 'the decisive failure is no longer identified').toMatch(
      /Condition 3, which is the decisive one/,
    );
    expect(text, 'the result is gone').toMatch(/one candidate assessed; zero added/);
  });

  it('the candidate really is already a published guide, as the record claims', () => {
    /*
     * Condition 4, checked against the data rather than taken from the document. If the guide were
     * ever withdrawn, the decline's reasoning would change and this should say so.
     */
    const guide = getGuide('lay-participation-in-judging');
    expect(guide, 'the guide the decline relies on is gone').toBeDefined();
    expect((guide as { status?: string }).status, 'the guide is no longer published').toBe(
      'published',
    );
  });

  it('the registry holds four, and each says why it earned a place', () => {
    /*
     * SUPERSEDED DELIBERATELY. This asserted three, and the number was the point: a comparison is
     * the most error-prone thing this platform does, so the registry growing had to be a decision
     * somebody came here to make rather than a file that quietly got longer.
     *
     * Wave 102 made it. "Who guards the border" was declined in Wave 96 on a ground the gate did
     * not state — sparse coverage reading as a claim about which cases matter — and that wave
     * deliberately did not invent a number to fix it. The sixth condition is the fix: a declared
     * universe, covered completely, with its limits visible where the reader meets them. The
     * candidate satisfies all six, and it is admitted on a principle rather than on arithmetic:
     * diversity, not count, is what makes a comparison teach something. Four legal forms of border
     * body across four rows is more structural difference per row than the fifty-row policing
     * comparison carries.
     */
    expect(PUBLISHED_COMPARISONS.length, 'a fifth comparison was published').toBe(4);
    for (const comparison of PUBLISHED_COMPARISONS) {
      expect(comparison.summary.length, `${comparison.slug} has no summary`).toBeGreaterThan(
        80,
      );
      expect(comparison.review, `${comparison.slug} is published unreviewed`).toBe(
        'fact-checked',
      );
    }
  });

  it('records that the three follow two citation rules, and which', () => {
    const text = doc();
    expect(text, 'the divergence between the comparisons is no longer recorded').toMatch(
      /follow two rules|the three published comparisons follow two/i,
    );
    expect(text, 'the explanation for the 23 outside-cells is gone').toMatch(
      /all 23 are cited\s+by this platform.s police-institution pages/,
    );
    expect(text, 'the reason for not tightening the first comparison is gone').toMatch(
      /worse work, done to satisfy a\s+rule written after the fact/,
    );
  });
});
