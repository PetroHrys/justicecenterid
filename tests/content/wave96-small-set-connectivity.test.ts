import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';

/**
 * Wave 96 — the set a reader cannot find by browsing.
 *
 * ---------------------------------------------------------------------------
 * THE SAME DEFECT, IN A NEW PLACE, MADE BY THIS PROGRAMME THREE WAVES LATER
 * ---------------------------------------------------------------------------
 * Wave 93 found that seven jurisdictions published a police page and were absent from the policing
 * comparison, and that the same seven were the only ones not linking forward to it — a gap that was
 * self-consistent in both directions, which is why every existing guard agreed with it.
 *
 * Waves 94 and 95 then published two border modules that each linked back to Canada, and Canada —
 * written first, and the richest of the three — linked to neither. So a reader who arrived at the
 * Canadian border page could not discover that two comparable systems were described at all.
 *
 * That is the Wave 93 defect recreated, by the same hand, two waves after writing it down. Adding
 * three links fixes today. The invariant is what stops the fourth one from arriving unconnected.
 *
 * ---------------------------------------------------------------------------
 * WHY A NAMED SET AND NOT A THRESHOLD
 * ---------------------------------------------------------------------------
 * The obvious form is "any module published by fewer than N countries must be fully connected".
 * That is worse, and the reason is worth keeping: such a rule fires when a set SHRINKS. A module
 * published by seven countries sits quietly above the line until one is withdrawn, at which point
 * a wave doing something else entirely is told to write thirty new cross-links. A guard whose
 * demands arrive as a side effect of unrelated work is a guard that gets suppressed.
 *
 * So this is an INCLUSION list — what is checked — rather than the exemption list Wave 69 warned
 * about. It grows by decision. `police-recruitment`, published by seven countries, is the obvious
 * next candidate and is deliberately not added here: nobody has looked at whether those seven pages
 * have anything to say to each other, and connecting pages that do not is just noise.
 */

/** Module kinds whose published set is small enough that a reader cannot find it by browsing. */
const CONNECTED_SETS = ['border-and-customs'] as const;

const publishedIn = (moduleId: string) =>
  COUNTRY_DOSSIERS.filter((d) =>
    d.modules.some((m) => m.moduleId === moduleId && m.status === 'published'),
  ).map((d) => d.slug);

const proseOf = (slug: string, moduleId: string) => {
  const found = getDossier(slug)!.modules.find((m) => m.moduleId === moduleId)!;
  return found.blocks
    .map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');
};

describe('Wave 96 — a small published set stays connected', () => {
  it.each(CONNECTED_SETS)('every %s page reaches every other one', (moduleId) => {
    const slugs = publishedIn(moduleId);
    expect(slugs.length, `${moduleId} is published nowhere`).toBeGreaterThan(1);

    const missing: string[] = [];
    for (const from of slugs) {
      const prose = proseOf(from, moduleId);
      for (const to of slugs) {
        if (to === from) continue;
        if (!prose.includes(`/countries/${to}/${moduleId}`)) missing.push(`${from} → ${to}`);
      }
    }
    expect(
      missing,
      `a reader on one ${moduleId} page cannot reach another that exists: ${missing.join(', ')}`,
    ).toEqual([]);
  });

  it.each(CONNECTED_SETS)('%s links say what the other system does differently', (moduleId) => {
    /*
     * A bare "see also" is not what the connection is for. These pages exist to be compared, and a
     * link that does not say what the comparison yields leaves the reader to open three tabs and
     * work it out. So each page must name a difference beside the link — checked by requiring the
     * linking sentence to carry a contrastive construction rather than just a URL.
     */
    for (const from of publishedIn(moduleId)) {
      const prose = proseOf(from, moduleId);
      const sentences = prose
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.includes(`/countries/`) && s.includes(`/${moduleId}`));
      expect(
        sentences.length,
        `${from}'s ${moduleId} page links to another without a sentence around it`,
      ).toBeGreaterThan(0);
      const contrastive =
        /\b(?:instead|rather than|whereas|where the|the opposite|differently|a third|divides|keeps)\b/i;
      expect(
        sentences.some((s) => contrastive.test(s)),
        `${from}'s ${moduleId} page links to another system without saying what differs`,
      ).toBe(true);
    }
  });

  it('the set is an inclusion list, not an exemption list', () => {
    /*
     * The Wave 69 shape, checked rather than trusted. An exemption list makes a failing guard pass
     * in one line and is easy to reintroduce under pressure; an inclusion list makes a guard apply
     * to more things. If this constant ever acquires a name of the other kind, the distinction has
     * been lost and this test should be the thing that says so.
     */
    const text = String(CONNECTED_SETS.join(' '));
    expect(text, 'the connected set is empty').not.toBe('');
    for (const moduleId of CONNECTED_SETS) {
      expect(
        publishedIn(moduleId).length,
        `${moduleId} is listed as a connected set but is published by fewer than two countries`,
      ).toBeGreaterThan(1);
    }
  });
});
