import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMPARISONS, PUBLISHED_COMPARISONS, comparisonPath } from '@/content/comparisons';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';
import { BORDER_STRUCTURE_QUESTIONS } from '@/content/types';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 102 — the sixth comparison condition, and the border verdict that follows from it.
 *
 * ---------------------------------------------------------------------------
 * THE HOLE THE FIRST FIVE CONDITIONS LEFT
 * ---------------------------------------------------------------------------
 * They all test whether a comparison would be WRONG. None tests whether its coverage would MISLEAD
 * BY IMPLICATION — and a comparison is exactly the surface where sparse coverage reads as a claim
 * about which cases matter. Wave 96 declined a candidate on that ground, said the ground was not in
 * the gate, and deliberately did not invent a number.
 *
 * ---------------------------------------------------------------------------
 * WHY THE CONDITION IS SEMANTIC AND NOT A ROW COUNT
 * ---------------------------------------------------------------------------
 * A count is arbitrary at the edges, changes meaning as the corpus grows, and — worst — FIRES WHEN
 * A SET SHRINKS, handing an unrelated wave a demand for new rows because one page was withdrawn.
 *
 * What matters is not how many rows a comparison has but whether a reader can tell what it is a
 * comparison OF. A two-row comparison of a declared two-member universe is honest. A forty-row
 * comparison that quietly omits five is not.
 *
 * ---------------------------------------------------------------------------
 * WHAT APPLYING IT RETROSPECTIVELY FOUND
 * ---------------------------------------------------------------------------
 * All three existing comparisons passed on completeness and on naming their absentees. **None of
 * them disclosed its universe to a reader.** That was fixed rather than waived — which is the
 * difference between a rule and a complaint.
 */

const STRUCTURE_SETS: Record<string, { rows: number; moduleId: string }> = {
  'who-polices-what': { rows: POLICING_STRUCTURES.length, moduleId: 'law-enforcement' },
  'who-prosecutes': { rows: PROSECUTION_STRUCTURES.length, moduleId: 'prosecution' },
  'who-watches': { rows: OVERSIGHT_STRUCTURES.length, moduleId: 'oversight' },
  'who-guards-the-border': { rows: BORDER_STRUCTURES.length, moduleId: 'border-and-customs' },
};

const html = (slug: string) => readFileSync(`out/comparisons/${slug}.html`, 'utf8');

describe('Wave 102 — condition 6 applies to every comparison, not just the new one', () => {
  it('every published comparison declares a universe', () => {
    for (const comparison of PUBLISHED_COMPARISONS) {
      const universe = comparison.universe;
      expect(universe, `${comparison.slug} declares no universe`).toBeDefined();
      expect(
        universe.declared.length,
        `${comparison.slug} declares a universe too short to mean anything`,
      ).toBeGreaterThan(40);
      expect(
        universe.against.length,
        `${comparison.slug} does not say what to measure its coverage against`,
      ).toBeGreaterThan(40);
    }
  });

  it('every absentee is a real dossier with a reason, not a bare exemption', () => {
    /*
     * An absentee list is the one shape that can quietly become an exemption list — the thing
     * Wave 69 warned about. A reason of real length is what separates "we could not do this
     * honestly" from "we did not want to".
     */
    for (const comparison of PUBLISHED_COMPARISONS) {
      for (const absentee of comparison.universe.absentees) {
        expect(
          getDossier(absentee.slug),
          `${comparison.slug} names ${absentee.slug} as absent, and no such dossier exists`,
        ).toBeDefined();
        expect(
          absentee.reason.length,
          `${comparison.slug} excludes ${absentee.slug} without saying why`,
        ).toBeGreaterThan(80);
      }
    }
  });

  it('every comparison covers its universe completely', () => {
    /*
     * The guarantee the condition exists for: no silent omissions. A jurisdiction that publishes
     * the relevant module is a row or is named. There is no third option.
     */
    for (const comparison of PUBLISHED_COMPARISONS) {
      const set = STRUCTURE_SETS[comparison.slug];
      expect(set, `${comparison.slug} has no structure set`).toBeDefined();
      const eligible = COUNTRY_DOSSIERS.filter((d) =>
        d.modules.some((m) => m.moduleId === set!.moduleId && m.status === 'published'),
      ).map((d) => d.slug);
      const named = new Set(comparison.universe.absentees.map((a) => a.slug));
      const rowSlugs = new Set(
        [
          ...POLICING_STRUCTURES,
          ...PROSECUTION_STRUCTURES,
          ...OVERSIGHT_STRUCTURES,
          ...BORDER_STRUCTURES,
        ].map((r) => (r as { countrySlug?: string }).countrySlug),
      );
      const missing = eligible.filter((slug) => !rowSlugs.has(slug) && !named.has(slug));
      expect(
        missing,
        `${comparison.slug} silently omits a jurisdiction that publishes ${set!.moduleId}`,
      ).toEqual([]);
    }
  });

  it('every comparison shows its coverage to a reader, not just in data', () => {
    /*
     * The half that makes the condition real. A declared universe nobody renders is decorative,
     * and this is checked against the BUILT HTML rather than the component, because a component
     * that is written and not used satisfies nothing.
     */
    for (const comparison of PUBLISHED_COMPARISONS) {
      const page = html(comparison.slug);
      expect(page, `${comparison.slug} does not disclose its coverage`).toContain(
        'What this comparison covers',
      );
      expect(page, `${comparison.slug} does not say what inclusion means`).toMatch(
        /[Ii]nclusion here means published here/,
      );
      /*
       * Robust to markup. The first version matched the exact tag soup Next emitted and would have
       * broken on any styling change, which is a guard that fails for a reason nobody cares about.
       */
      /*
       * React writes `<strong>50<!-- --> systems</strong>`, so the comment markers have to be
       * tolerated. Stripping them before matching is simpler than encoding them in the pattern and
       * survives a change of renderer.
       */
      const text = page.replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, '');
      expect(text, `${comparison.slug} does not state its row count`).toMatch(
        new RegExp(`This page compares\\s*${STRUCTURE_SETS[comparison.slug]!.rows}\\s*systems`),
      );
    }
  });

  it('no comparison implies its rows are representative', () => {
    const prose = PUBLISHED_COMPARISONS.map(
      (c) => `${c.summary} ${c.universe.declared} ${c.universe.against}`,
    ).join(' ');
    /*
     * ASSERTIVE FORMS, not bare words. The first version banned /ranking/ and caught this
     * platform's own disclaimer — "No score, no ranking, and no country compared for quality" —
     * which is the sentence doing the opposite of what the guard is for.
     *
     * The forensics safety guards in Wave 100 were left matching bare words on purpose, because
     * there the cost of writing around them is a sentence and the subject is evidence in criminal
     * cases. Here the banned word appears inside the platform's own refusal, and rewriting good
     * prose to satisfy a crude pattern would make the page worse. The rule is the same either way:
     * match the claim.
     */
    for (const forbidden of [
      /\bis representative of\b/i,
      /\bthe main (?:systems|countries|borders)\b/i,
      /\bthe most important\b/i,
      /\btypical of\b/i,
      /\bthe best\b/i,
      /\ba ranking of\b/i,
      /\branked by\b/i,
    ]) {
      expect(
        forbidden.test(prose),
        `a comparison implies representativeness: ${forbidden}`,
      ).toBe(false);
    }
  });

  it('records the options considered, so the condition is not a number in disguise', () => {
    /*
     * The reasoning is load-bearing. A later wave tempted by "just require ten rows" should meet
     * the argument against it rather than rediscover it.
     */
    const doc = readFileSync('docs/research/wave-86-comparison-gate.md', 'utf8').replace(
      /\s+/g,
      ' ',
    );
    expect(doc, 'the sixth condition is not in the gate record').toMatch(
      /completely covers a declared, defensible universe/i,
    );
    expect(doc, 'the rejected options are no longer recorded').toMatch(
      /Fixed minimum row count/,
    );
    expect(doc, 'the reason a count was rejected is gone').toMatch(/fires when a set SHRINKS/i);
    expect(doc, 'the retrospective application is no longer recorded').toMatch(
      /Applied retrospectively to the three that existed/i,
    );
  });
});

describe('Wave 102 — the border comparison, published under all six', () => {
  it('is routed and registered', () => {
    const comparison = COMPARISONS.find((c) => c.slug === 'who-guards-the-border');
    expect(comparison, 'the border comparison is gone').toBeDefined();
    expect(comparison!.review).toBe('fact-checked');
    expect(PUBLIC_ROUTE_PATHS).toContain(comparisonPath(comparison!));
  });

  it('includes every published border module and invents no row', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    )
      .map((d) => d.slug)
      .sort();
    expect(BORDER_STRUCTURES.map((r) => r.countrySlug).sort()).toEqual(published);
  });

  it('every cell cites a source the country module already cites', () => {
    /*
     * Condition 3, which is what keeps a comparison from becoming a research programme wearing a
     * table's clothes. A cell may restate; it may not discover.
     */
    for (const row of BORDER_STRUCTURES) {
      const borderModule = getDossier(row.countrySlug)!.modules.find(
        (m) => m.moduleId === 'border-and-customs',
      )!;
      const cited = new Set(borderModule.sources);
      for (const question of BORDER_STRUCTURE_QUESTIONS) {
        const answer = row.answers[question];
        for (const id of answer.sources) {
          expect(
            cited.has(id),
            `${row.countrySlug}/${question} cites ${id}, which its border page does not`,
          ).toBe(true);
          expect(getSource(id), `${id} does not exist`).toBeDefined();
        }
        if (answer.state !== 'unknown') {
          expect(
            answer.sources.length,
            `${row.countrySlug}/${question} answers ${answer.state} and cites nothing`,
          ).toBeGreaterThan(0);
        } else {
          expect(
            answer.note,
            `${row.countrySlug}/${question} is unknown and does not say so`,
          ).toMatch(/NOT RESEARCHED/i);
        }
      }
    }
  });

  it('keeps the four legal forms distinct, which is why it was worth publishing', () => {
    /*
     * The diversity that justifies four rows. If every row gave the same answer to the first
     * question, the comparison would be a list.
     */
    /*
     * Per row, and in the ASSERTIVE form. A mutation flattened Canada's "established as a body
     * corporate" into "the national border agency" and this held, because Australia's note says
     * "NOT a body corporate" — one row's denial vouching for another row's assertion, which is the
     * cross-row version of a failure this programme keeps finding within a single page.
     */
    const noteFor = (slug: string) =>
      BORDER_STRUCTURES.find((r) => r.countrySlug === slug)!.answers.legalForm.note;
    expect(noteFor('canada'), 'the body-corporate form is gone').toMatch(
      /established as a body corporate/i,
    );
    const forms = BORDER_STRUCTURES.map((r) => r.answers.legalForm.note);
    expect(
      forms.some((n) => /established in the Department/i.test(n)),
      'the agency-in-a-department form is gone',
    ).toBe(true);
    expect(
      forms.some((n) => /within the Department/i.test(n)),
      'the force-within-a-department form is gone',
    ).toBe(true);
    expect(
      forms.some((n) => /Polizei des Bundes|federal POLICE FORCE/i.test(n)),
      'the federal-police form is gone',
    ).toBe(true);
  });

  it('scores, ranks and grades nothing', () => {
    const prose = BORDER_STRUCTURES.flatMap((r) => [
      r.summary,
      ...BORDER_STRUCTURE_QUESTIONS.map((q) => r.answers[q].note),
    ]).join(' ');
    /*
     * WAVE 143: the boundaries are letter-aware. JavaScript's \b treats a non-ASCII letter as a word
     * break, so the Swedish rows' "bestämmelser" and "består" matched /\bbest\b/ — a grading word
     * found inside a statute's vocabulary. The guard is for English grading words, and with Unicode
     * letter lookarounds it still catches every one of them; the paired check below proves it does.
     */
    const word = (w: string) => new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'iu');
    const FORBIDDEN = ['score', 'ranking', 'index', 'best', 'strongest'].map(word);
    for (const forbidden of FORBIDDEN) {
      expect(forbidden.test(prose), `the border comparison grades a system: ${forbidden}`).toBe(
        false,
      );
    }
    expect(
      word('best').test('the best arrangement'),
      'the guard no longer catches "best"',
    ).toBe(true);
    expect(word('best').test('bestämmelser'), 'the guard fires inside a Swedish word').toBe(
      false,
    );
  });

  it('describes no enforcement practice', () => {
    const prose = BORDER_STRUCTURES.flatMap((r) =>
      BORDER_STRUCTURE_QUESTIONS.map((q) => r.answers[q].note),
    ).join(' ');
    for (const forbidden of [
      /officers (?:may|will|can) (?:search|detain|arrest|stop)/i,
      /you (?:must|should|will need)/i,
      /how to (?:cross|declare|apply)/i,
    ]) {
      expect(
        forbidden.test(prose),
        `the border comparison describes practice: ${forbidden}`,
      ).toBe(false);
    }
  });

  it('is reachable from every country module it includes', () => {
    /*
     * The Wave 93 defect, guarded before it happens rather than after. A comparison that claims
     * four countries while none of the four claims it back is a gap every consistency check agrees
     * with.
     */
    for (const row of BORDER_STRUCTURES) {
      const borderModule = getDossier(row.countrySlug)!.modules.find(
        (m) => m.moduleId === 'border-and-customs',
      )!;
      const prose = borderModule.blocks
        .map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      expect(
        prose.includes('/comparisons/who-guards-the-border'),
        `${row.countrySlug} does not reach the comparison it appears in`,
      ).toBe(true);
    }
  });
});
