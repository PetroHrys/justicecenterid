import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';

/**
 * Wave 96 — the set a reader cannot find by browsing.
 * Wave 106 — the shape of the connection, once the set stopped being tiny.
 *
 * ---------------------------------------------------------------------------
 * THE ORIGINAL DEFECT, WHICH THIS FILE STILL EXISTS TO PREVENT
 * ---------------------------------------------------------------------------
 * Wave 93 found that seven jurisdictions published a police page and were absent from the policing
 * comparison, and that the same seven were the only ones not linking forward to it — a gap that was
 * self-consistent in both directions, which is why every existing guard agreed with it.
 *
 * Waves 94 and 95 then published two border modules that each linked back to Canada, and Canada —
 * written first, and the richest of the three — linked to neither. So a reader who arrived at the
 * Canadian border page could not discover that two comparable systems were described at all.
 *
 * That is the Wave 93 defect recreated, by the same hand, two waves after writing it down. The
 * invariant is what stops the next one from arriving unconnected.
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
 * about. It grows by decision.
 *
 * ---------------------------------------------------------------------------
 * WAVE 106 — THE CONNECTIVITY MODEL, CHOSEN RATHER THAN INHERITED
 * ---------------------------------------------------------------------------
 * Until Wave 106 this file required ALL-TO-ALL prose links: every published module naming every
 * other. With three modules that is six directed links and reads as generosity. The fifth module
 * made the cost visible — twenty directed links, and every new module editing every page that
 * came before it. The growth is n(n−1), and the work it creates lands on waves doing something
 * else, which is the precise failure mode the paragraph above says makes a guard get suppressed.
 *
 * Three models were considered:
 *
 *   A. ALL-TO-ALL. Every module names every other. n(n−1) links, one-hop reachability.
 *      Rejected: quadratic, and it edits settled pages forever. It also teaches the reader
 *      nothing about the SET — a link to one other country carries no sense of how many exist.
 *
 *   B. HUB-AND-SPOKE THROUGH THE COMPARISON. Every module links to the comparison; the comparison
 *      links to every module. 2n links, any-to-any in two hops. CHOSEN.
 *
 *   C. CHRONOLOGICAL CHAIN. Each new module links only to the previous one. n−1 links, but
 *      reachability is directional and the first page reaches nothing. Rejected as strictly worse
 *      than B at the same order of cost.
 *
 * B is not chosen merely because it is cheaper. The hub is the page whose entire purpose is
 * holding these systems against each other, and — since Wave 102 — it is also the page carrying
 * the coverage disclosure that names who is ABSENT and why. A reader routed through it learns the
 * shape of the universe, including its gaps. Under model A that reader reached one more country
 * and still had no idea whether five existed or fifty. So the cheaper model is also the one that
 * tells the reader more, which is the only reason it is acceptable to adopt it.
 *
 * WHAT MODEL B MUST NOT LOSE, and what the guards below therefore still require:
 *   - Reachability is COMPUTED over the real link graph, not assumed from the model's shape. A
 *     two-hop claim that nobody checks is exactly the self-consistent gap Wave 93 found.
 *   - The hub half is read from the RENDERED page, because a hub that links to four of five
 *     modules breaks every path through it while the data still looks complete.
 *   - A link still has to say what differs. A bare "see also" was never the point.
 *
 * Cross-links between modules remain WELCOME and are no longer REQUIRED. A page that has something
 * specific to say about another system should say it; a page that would only be padding a list
 * should not.
 */

/** Module kinds whose published set is small enough that a reader cannot find it by browsing. */
const CONNECTED_SETS = [
  { moduleId: 'border-and-customs', hub: '/comparisons/who-guards-the-border' },
] as const;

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
  it.each(CONNECTED_SETS)('every $moduleId page reaches its hub', ({ moduleId, hub }) => {
    const slugs = publishedIn(moduleId);
    expect(slugs.length, `${moduleId} is published nowhere`).toBeGreaterThan(1);
    for (const slug of slugs) {
      expect(
        proseOf(slug, moduleId),
        `${slug}'s ${moduleId} page does not reach ${hub}, so nothing downstream of it is reachable`,
      ).toContain(hub);
    }
  });

  it.each(CONNECTED_SETS)(
    'the $moduleId hub reaches every page, as rendered',
    ({ moduleId, hub }) => {
      /*
       * Read from the built page rather than from the comparison record. The hub's rows are derived
       * at render time, and a row that exists in data but is not emitted as a link is a broken path
       * that no data-level check can see.
       */
      const html = readFileSync(`out${hub}.html`, 'utf8');
      for (const slug of publishedIn(moduleId)) {
        expect(html, `the ${moduleId} hub does not link to ${slug} as rendered`).toContain(
          `/countries/${slug}/${moduleId}`,
        );
      }
    },
  );

  it.each(CONNECTED_SETS)(
    'every $moduleId page can actually reach every other',
    ({ moduleId, hub }) => {
      /*
       * The property model B is chosen FOR, computed rather than assumed. Edges come from both
       * halves — module prose, and the rendered hub — so this fails if either half regresses, and it
       * keeps passing if a future wave adds direct links back on top.
       */
      const slugs = publishedIn(moduleId);
      const pageOf = (slug: string) => `/countries/${slug}/${moduleId}`;
      const hubHtml = readFileSync(`out${hub}.html`, 'utf8');

      const edges = new Map<string, string[]>();
      for (const slug of slugs) {
        const prose = proseOf(slug, moduleId);
        const out = slugs.filter((o) => o !== slug && prose.includes(pageOf(o))).map(pageOf);
        if (prose.includes(hub)) out.push(hub);
        edges.set(pageOf(slug), out);
      }
      edges.set(hub, slugs.filter((s) => hubHtml.includes(pageOf(s))).map(pageOf));

      const unreachable: string[] = [];
      for (const from of slugs) {
        const seen = new Set([pageOf(from)]);
        const queue = [pageOf(from)];
        while (queue.length > 0) {
          for (const next of edges.get(queue.shift()!) ?? []) {
            if (seen.has(next)) continue;
            seen.add(next);
            queue.push(next);
          }
        }
        for (const to of slugs) {
          if (to !== from && !seen.has(pageOf(to))) unreachable.push(`${from} → ${to}`);
        }
      }
      expect(
        unreachable,
        `a reader on one ${moduleId} page cannot reach another that exists: ${unreachable.join(', ')}`,
      ).toEqual([]);
    },
  );

  it.each(CONNECTED_SETS)(
    '$moduleId links say what the other system does differently',
    ({ moduleId }) => {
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
          .filter((s) => s.includes(`/countries/`) || s.includes(`/comparisons/`));
        expect(
          sentences.length,
          `${from}'s ${moduleId} page links onward without a sentence around it`,
        ).toBeGreaterThan(0);
        const contrastive =
          /\b(?:instead|rather than|whereas|where the|the opposite|differently|a third|a fourth|a fifth|divides|keeps|puts)\b/i;
        expect(
          sentences.some((s) => contrastive.test(s)),
          `${from}'s ${moduleId} page links onward without saying what differs`,
        ).toBe(true);
      }
    },
  );

  it('the set is an inclusion list, not an exemption list', () => {
    /*
     * The Wave 69 shape, checked rather than trusted. An exemption list makes a failing guard pass
     * in one line and is easy to reintroduce under pressure; an inclusion list makes a guard apply
     * to more things. If this constant ever acquires a name of the other kind, the distinction has
     * been lost and this test should be the thing that says so.
     */
    expect(CONNECTED_SETS.length, 'the connected set is empty').toBeGreaterThan(0);
    for (const { moduleId } of CONNECTED_SETS) {
      expect(
        publishedIn(moduleId).length,
        `${moduleId} is listed as a connected set but is published by fewer than two countries`,
      ).toBeGreaterThan(1);
    }
  });

  it('the chosen connectivity model is recorded, with what it rejected', () => {
    /*
     * The model is a decision, and a decision that lives only in the shape of the code is one the
     * next wave will reverse by accident. This asserts the reasoning is still written down — both
     * the chosen model and the two that were not, because "why not all-to-all" is the question a
     * future reader will actually have.
     */
    const self = readFileSync('tests/content/wave96-small-set-connectivity.test.ts', 'utf8');
    expect(self, 'the all-to-all model is no longer described').toMatch(/A\. ALL-TO-ALL/);
    expect(self, 'the chosen model is no longer marked as chosen').toMatch(
      /B\. HUB-AND-SPOKE[\s\S]{0,400}CHOSEN/,
    );
    expect(self, 'the rejected chain model is no longer described').toMatch(
      /C\. CHRONOLOGICAL CHAIN/,
    );
    expect(self, 'the quadratic cost that forced the change is no longer stated').toMatch(
      /n\(n−1\)/,
    );
  });
});
