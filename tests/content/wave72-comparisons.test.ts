import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMPARISONS, PUBLISHED_COMPARISONS, comparisonPath } from '@/content/comparisons';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PROSECUTION_QUESTIONS, PRESENCE_STATES } from '@/content/types';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 72 — the second comparison, and the rules that kept the first one alone.
 *
 * ---------------------------------------------------------------------------
 * WHAT A SECOND COMPARISON PUTS AT RISK
 * ---------------------------------------------------------------------------
 * `/comparisons` spent most of this project's life as a policy page saying that no comparison
 * had been published and setting out what one would have to satisfy. Wave 38 published the
 * first. The danger in publishing the second is not the second — it is that the registry stops
 * being a policy and becomes a template, and the fifth comparison gets added because the
 * component already exists rather than because the corpus establishes it.
 *
 * So these tests hold two different things: that this comparison says only what the corpus
 * already established, and that the bar for adding another has not quietly moved.
 */

describe('Wave 72 — the comparison registry is still a policy, not a template', () => {
  it('publishes exactly the comparisons that have a page written for them', () => {
    /*
     * The lookup in the route is an exhaustive map. A comparison published without a component
     * would build a page that renders nothing, which is the failure mode of the
     * default-plus-special-cases shape this deliberately avoids.
     */
    const route = readFileSync('src/app/comparisons/[slug]/page.tsx', 'utf8');
    for (const comparison of PUBLISHED_COMPARISONS) {
      expect(
        route,
        `${comparison.slug} is published with no component in the lookup`,
      ).toContain(`'${comparison.slug}':`);
      expect(PUBLIC_ROUTE_PATHS).toContain(comparisonPath(comparison));
    }
  });

  it('every comparison is fact-checked, and none is a draft in the open', () => {
    for (const comparison of COMPARISONS) {
      expect(comparison.review, `${comparison.slug} is routed without being fact-checked`).toBe(
        'fact-checked',
      );
    }
  });

  it('no comparison claims a score, a rank or an index', () => {
    /*
     * The single rule the comparisons policy page has always carried. It is asserted on the
     * prose rather than trusted, because "independence index" is exactly the phrase a helpful
     * edit would add to make this page feel more useful.
     */
    const prose = [
      ...COMPARISONS.map((c) => `${c.title} ${c.question} ${c.summary}`),
      readFileSync('src/components/pages/WhoProsecutesPage.tsx', 'utf8').replace(
        /\/\*[\s\S]*?\*\//g,
        ' ',
      ),
    ].join(' ');
    for (const forbidden of [
      /\bindex of\b/i,
      /\branking\b/i,
      /\bscored?\b(?! a)/i,
      /\bbest\b/i,
      /\bworst\b/i,
      /\bstrongest\b/i,
    ]) {
      /* The page may SAY it publishes no such thing; it may not publish one. */
      const offending = prose.match(forbidden);
      if (!offending) continue;
      const context = prose.slice(
        Math.max(0, prose.indexOf(offending[0]) - 60),
        prose.indexOf(offending[0]) + 60,
      );
      expect(
        /no |not |neither |without |never /i.test(context),
        `a comparison uses "${offending[0]}" other than to refuse it: …${context}…`,
      ).toBe(true);
    }
  });
});

describe('Wave 72 — who prosecutes', () => {
  it('covers every dossier that publishes a prosecution page, and only those', () => {
    const withProsecution = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'prosecution' && m.status === 'published'),
    ).map((d) => d.slug);
    expect([...PROSECUTION_STRUCTURES].map((s) => s.countrySlug).sort()).toEqual(
      [...withProsecution].sort(),
    );
  });

  it('every cell is a declared state with a note', () => {
    for (const structure of PROSECUTION_STRUCTURES) {
      for (const question of PROSECUTION_QUESTIONS) {
        const answer = structure.answers[question];
        expect(
          PRESENCE_STATES as readonly string[],
          `${structure.countrySlug}/${question} uses an undeclared state`,
        ).toContain(answer.state);
        expect(
          answer.note.trim().length,
          `${structure.countrySlug}/${question} has a state with no note`,
        ).toBeGreaterThan(20);
      }
    }
  });

  it('every answer but `unknown` cites a source that exists and was read', () => {
    /*
     * The rule that makes this comparison a restatement rather than new research. If a cell
     * cited nothing, it would be an assertion this platform had never made anywhere else.
     */
    for (const structure of PROSECUTION_STRUCTURES) {
      for (const question of PROSECUTION_QUESTIONS) {
        const answer = structure.answers[question];
        if (answer.state === 'unknown') {
          expect(
            answer.sources,
            `${structure.countrySlug}/${question} is unknown but cites sources anyway`,
          ).toEqual([]);
          continue;
        }
        expect(
          answer.sources.length,
          `${structure.countrySlug}/${question} answers ${answer.state} citing nothing`,
        ).toBeGreaterThan(0);
        for (const id of answer.sources) {
          expect(
            getSource(id),
            `${structure.countrySlug}/${question} cites ${id}, which does not exist`,
          ).toBeDefined();
        }
      }
    }
  });

  it('every cited source is one the country’s own prosecution page already cites', () => {
    /*
     * THE LOAD-BEARING RULE OF THIS WHOLE WAVE.
     *
     * A comparison assembled from sources the underlying pages do not use is new research
     * pretending to be a summary — and it would be research done in a table cell, which is the
     * least reviewable place on the site. Every source here must already appear on that
     * country's prosecution page, at module level or on one of its blocks.
     */
    for (const structure of PROSECUTION_STRUCTURES) {
      const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === structure.countrySlug)!;
      const prosecutionModule = dossier.modules.find((m) => m.moduleId === 'prosecution')!;
      const allowed = new Set([
        ...prosecutionModule.sources,
        ...prosecutionModule.blocks.flatMap((b) => (b as { sources?: string[] }).sources ?? []),
      ]);
      for (const question of PROSECUTION_QUESTIONS) {
        for (const id of structure.answers[question].sources) {
          expect(
            allowed.has(id),
            `${structure.countrySlug}/${question} cites ${id}, which its own prosecution page does not`,
          ).toBe(true);
        }
      }
    }
  });

  it('leaves the contested questions visibly unanswered', () => {
    /*
     * Not a target, a floor. Several dossiers state in terms that they did not research the
     * minister's power to instruct or who directs the investigation. A version of this file
     * with every cell filled would mean somebody had inferred them from the shape of the
     * system, which is the invention the platform exists not to commit.
     */
    const unknown = PROSECUTION_STRUCTURES.reduce(
      (n, s) =>
        n + PROSECUTION_QUESTIONS.filter((q) => s.answers[q].state === 'unknown').length,
      0,
    );
    expect(unknown, 'every cell is filled, which no corpus this size supports').toBeGreaterThan(
      15,
    );
  });

  it('keeps the three placement questions overlapping rather than exclusive', () => {
    /*
     * Austria is the worked example: constitutionally an organ of the ordinary judiciary AND at
     * the end of a chain of instruction terminating in the executive. A model that forced one
     * placement would have to call one of those false.
     */
    const austria = PROSECUTION_STRUCTURES.find((s) => s.countrySlug === 'austria')!;
    expect(austria.answers.insideJudiciary.state).toBe('present');
    expect(austria.answers.underJusticeMinistry.state).toBe('present');
  });

  it('every system links back to the page the claims come from', () => {
    for (const structure of PROSECUTION_STRUCTURES) {
      expect(
        PUBLIC_ROUTE_PATHS,
        `${structure.countrySlug} has no prosecution page to link to`,
      ).toContain(`/countries/${structure.countrySlug}/prosecution`);
    }
  });

  it('every prosecution page links forward to the comparison', () => {
    /*
     * Both directions, or the comparison is reachable only from its own hub — which is what the
     * cross-family connectivity guard caught when this page was first published.
     */
    for (const dossier of COUNTRY_DOSSIERS) {
      const prosecutionModule = dossier.modules.find(
        (m) => m.moduleId === 'prosecution' && m.status === 'published',
      );
      if (!prosecutionModule) continue;
      const text = prosecutionModule.blocks
        .map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join('\n');
      expect(
        text.includes('/comparisons/who-prosecutes'),
        `${dossier.slug} does not link to the comparison it appears in`,
      ).toBe(true);
    }
  });
});
