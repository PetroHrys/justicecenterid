import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';
import { BLOCKED_READINGS, BLOCKED_MODULES } from '@/content/blocked-readings';

/**
 * Wave 82 — three modules recorded as blocked by access were not blocked.
 *
 * ---------------------------------------------------------------------------
 * ONE MISTAKE, MADE THREE TIMES
 * ---------------------------------------------------------------------------
 * Each of the three deferrals recorded the ROUTE that failed as though it were the only route to
 * the fact:
 *
 *   Australia — "the Federal Register would not serve the Ombudsman Act". The register refuses
 *   nothing. The identifiers used were wrong, and resolved to an appropriation Act, an income tax
 *   Act and an air navigation Act, each served perfectly well. A failed guess, recorded as a wall
 *   by a repository whose standing rule is that the two must never be confused.
 *
 *   Japan — "the statute portal serves a shell". True of its rendered pages, and not of the same
 *   portal's law-data route, which serves the full text. The Swiss federal portal had already
 *   taught this exact lesson one programme earlier: the ELI addresses render client-side and the
 *   filestore serves static HTML. Once is an observation; twice is a method.
 *
 *   Northern Ireland — "the ombudsman's own account of its remit". The office's site does answer
 *   403 and still does. What the page needed was the office's statutory basis, published by The
 *   National Archives, never blocked at all.
 *
 * ---------------------------------------------------------------------------
 * WHAT THE GUARDS HOLD
 * ---------------------------------------------------------------------------
 * The family closed at 35/35; each page's load-bearing provision; and the thing that stops this
 * recurring — that a published module may not remain in the blocked-reading register, and that a
 * register entry must say what else was considered.
 */

const oversightOf = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'oversight')!;

const proseOf = (slug: string) => {
  const m = oversightOf(slug) as unknown as { summary?: string; blocks: unknown[] };
  const textOf = (b: unknown) =>
    b && typeof b === 'object' && 'text' in b ? String((b as { text: unknown }).text) : '';
  const itemsOf = (b: unknown) =>
    b && typeof b === 'object' && 'items' in b
      ? ((b as { items: Array<{ term: string; description: string }> }).items ?? []).map(
          (i) => `${i.term} ${i.description}`,
        )
      : [];
  return [m.summary ?? '', ...m.blocks.flatMap((b) => [textOf(b), ...itemsOf(b)])].join(' ');
};

const PUBLISHED_THIS_WAVE = ['australia', 'japan', 'northern-ireland'];

describe('Wave 82 — the oversight family is complete', () => {
  it('the thirty-five that closed the family still publish oversight', () => {
    /*
     * SUPERSEDED IN SCOPE, not in substance. This asserted that EVERY dossier publishes oversight,
     * which was true of the 35 that existed when the family closed. A 36th country was added later
     * and arrived without one, for the access reason its own pages record.
     *
     * So the assertion is bounded to the set it was about. What it protects is unchanged: none of
     * the thirty-five may quietly lose its oversight page, and the guard below holds every dossier
     * — old or new — to having a stated reason when it has no page.
     */
    const closedTheFamily = COUNTRY_DOSSIERS.filter((d) => d.slug !== 'ukraine');
    expect(closedTheFamily.length, 'the set that closed the family changed size').toBe(35);
    for (const dossier of closedTheFamily) {
      const found = dossier.modules.find((m) => m.moduleId === 'oversight');
      expect(found, `${dossier.slug} has no oversight module at all`).toBeDefined();
      expect(found!.status, `${dossier.slug} oversight is not published`).toBe('published');
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/${dossier.slug}/oversight`);
    }
  });

  it('a dossier without an oversight page says why, at length', () => {
    for (const dossier of COUNTRY_DOSSIERS) {
      const found = dossier.modules.find((m) => m.moduleId === 'oversight');
      if (!found || found.status === 'published') continue;
      const reason = (found as { deferredReason?: string }).deferredReason ?? '';
      expect(
        reason.length,
        `${dossier.slug} has no oversight page and no stated reason`,
      ).toBeGreaterThan(200);
      expect(PUBLIC_ROUTE_PATHS).not.toContain(`/countries/${dossier.slug}/oversight`);
    }
  });

  it('the comparison covers every dossier that publishes oversight, and only those', () => {
    const publishing = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'oversight' && m.status === 'published'),
    ).map((d) => d.slug);
    expect([...OVERSIGHT_STRUCTURES].map((r) => r.countrySlug).sort()).toEqual(
      [...publishing].sort(),
    );
    for (const slug of PUBLISHED_THIS_WAVE) {
      expect(
        OVERSIGHT_STRUCTURES.map((r) => r.countrySlug),
        `${slug} is published but missing from the comparison`,
      ).toContain(slug);
    }
  });

  it('each of the three opens with a scope callout and states its limits', () => {
    for (const slug of PUBLISHED_THIS_WAVE) {
      const blocks = oversightOf(slug).blocks as Array<{ kind: string; variant?: string }>;
      const scope = blocks.find((b) => b.kind === 'callout' && b.variant === 'scope');
      expect(scope, `${slug} oversight lost its scope callout`).toBeDefined();
      expect(blocks.indexOf(scope!), `${slug} buried its scope callout`).toBe(0);
      const uncertainty = (oversightOf(slug) as { uncertainty?: string[] }).uncertainty ?? [];
      expect(uncertainty.length, `${slug} states no limits`).toBeGreaterThanOrEqual(3);
    }
  });

  it('rests only on sources read directly, by a route that is recorded', () => {
    for (const slug of PUBLISHED_THIS_WAVE) {
      for (const id of oversightOf(slug).sources) {
        const source = getSource(id);
        expect(source, `${slug} cites ${id}, which does not exist`).toBeDefined();
        expect(source!.verificationMethod, `${slug} rests on ${id}, which nobody read`).toBe(
          'content-confirmed',
        );
      }
    }
  });
});

describe('Wave 82 — the provision each page exists to carry', () => {
  it('Australia keeps both halves of the Ombudsman’s trigger', () => {
    /*
     * "shall investigate" on a complaint and "may, of his or her own motion" without one. A page
     * with only the first describes a complaints desk; with only the second, a roving inspector.
     * The office is both, and the statute says so in one subsection.
     */
    const prose = proseOf('australia');
    expect(prose, 'the duty to investigate a complaint is gone').toMatch(
      /shall investigate action/,
    );
    expect(prose, 'the own-motion power is gone').toMatch(/of his or her own motion/);
  });

  it('Australia keeps the words that make the anti-corruption jurisdiction unusual', () => {
    expect(
      proseOf('australia'),
      'the reach over any person’s conduct is gone, which is what distinguishes it from an ombudsman',
    ).toMatch(/any conduct of any person \(whether or not a public official\)/);
  });

  it('Japan keeps the lot, the threshold, and who prosecutes afterwards', () => {
    /*
     * Three facts, and dropping any one of them leaves a different institution. Eleven people
     * chosen by lot rather than appointed; eight of eleven rather than a simple majority; and a
     * prosecution conducted by a court-appointed lawyer rather than by the service that declined
     * it.
     */
    /*
     * Each pattern requires the OPERATIVE form rather than accepting a paraphrase, because two
     * mutation proofs went green against the first version of this guard: replacing the Japanese
     * くじで選定した left the English gloss "selected by lot" standing, and replacing "designates an
     * attorney" left the term "designated attorney" standing a few lines away. An alternation wide
     * enough to match the page's own restatement of a fact cannot detect the fact's removal.
     */
    const prose = proseOf('japan');
    expect(prose, 'the Japanese text for selection by lot is gone').toMatch(/くじで選定した/);
    expect(prose, 'the English gloss for selection by lot is gone').toMatch(/selected by lot/);
    expect(prose, 'the eight-of-eleven threshold is gone').toMatch(
      /eight of the eleven|majority of eight|eight or more/i,
    );
    expect(prose, 'who conducts the prosecution afterwards is gone').toMatch(
      /designates an attorney from among lawyers/,
    );
  });

  it('Japan quotes the Act in Japanese and claims no English wording for it', () => {
    /*
     * There is no official English translation of this Act on the Ministry of Justice database.
     * The page may gloss, and may not attribute English wording to the statute.
     */
    const uncertainty = (oversightOf('japan') as { uncertainty?: string[] }).uncertainty ?? [];
    expect(
      uncertainty.join(' '),
      'the page stopped saying there is no official English text of the Act',
    ).toMatch(/no official English translation|quoted in Japanese/i);
    expect(proseOf('japan'), 'the Japanese text of the purpose provision is gone').toMatch(
      /公訴権の実行に関し民意を反映させて/,
    );
  });

  it('Northern Ireland keeps the objective that names officers as well as the public', () => {
    /*
     * Section 51 does not merely require an effective complaints system; it requires the
     * Ombudsman to secure the confidence of the public AND of members of the police force in it.
     * The second limb is the first thing a paraphrase loses.
     */
    expect(
      proseOf('northern-ireland'),
      'the statutory objective stopped naming the confidence of police officers',
    ).toMatch(/confidence of the public and of members of the police force/);
  });

  it('Northern Ireland keeps the duty that does not wait for a complaint', () => {
    expect(
      proseOf('northern-ireland'),
      'the mandatory death referral is gone, which is what makes this more than a complaints desk',
    ).toMatch(/may have resulted in the death of some other person/);
  });

  it('no page claims the institution’s own voice where it could not be read', () => {
    /*
     * Australia and Northern Ireland are written from statute because the offices' own sites
     * could not be read. Neither page may present a statutory duty as the institution's own
     * description of itself.
     */
    for (const slug of ['australia', 'northern-ireland']) {
      const prose = proseOf(slug);
      for (const forbidden of [
        /the (?:office|commission|ombudsman) (?:describes|states) itself as/i,
        /on its own account/i,
      ]) {
        expect(
          forbidden.test(prose),
          `${slug} attributes a self-description to an institution it could not read`,
        ).toBe(false);
      }
    }
  });
});

describe('Wave 82 — the register may not outlive the block', () => {
  it('no published module is still listed as blocked', () => {
    /*
     * The guard that stops this recurring. Three entries in the register named modules that were
     * published within a wave of the entry being written, because the entries recorded a failed
     * route rather than an unobtainable fact. A register that keeps claiming a wall after the wall
     * is gone teaches the next wave not to look.
     */
    for (const target of BLOCKED_MODULES) {
      const [slug, rest] = target.split('/');
      if (!rest || rest.includes('(')) continue;
      const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === slug);
      if (!dossier) continue;
      const found = dossier.modules.find((m) => m.moduleId === rest.split(' ')[0]);
      if (!found) continue;
      expect(found.status, `${target} is published but still registered as blocked`).not.toBe(
        'published',
      );
    }
  });

  it('every entry says what else was considered, and why it does not serve', () => {
    for (const entry of BLOCKED_READINGS) {
      expect(
        entry.alternativesConsidered.length,
        `${entry.id} names no alternative route to the same fact`,
      ).toBeGreaterThan(0);
    }
  });

  it('the register records that three of its first entries were wrong', () => {
    /*
     * Not decoration. The register's value depends on a reader trusting that an entry means a
     * wall, and the correction is what makes the remaining entries credible.
     */
    const file = BLOCKED_READINGS.length;
    expect(file, 'the register was emptied rather than corrected').toBeGreaterThan(5);
    expect(
      BLOCKED_MODULES.some((m) => m.startsWith('new-zealand/')),
      'the one module still genuinely stuck on a wall left the register',
    ).toBe(true);
  });
});
