import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';
import { OVERSIGHT_QUESTIONS } from '@/content/types';
import { getComparison } from '@/content/comparisons';

/**
 * Wave 78 — oversight, and the assumption the deferrals were making.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS ACTUALLY WRONG WITH THE EIGHT DEFERRALS
 * ---------------------------------------------------------------------------
 * Eight dossiers deferred `oversight`, and seven gave the same reason in different words:
 * oversight in that country is not national, so a page called "Oversight in X" would assert a
 * uniform national model that does not exist.
 *
 * That reasoning was right about the danger and wrong about the remedy. It assumed the module had
 * to be national, which left only two options — a false page, or no page. There is a third, and
 * Wave 75 had already used it for the German forensics institute: publish at the scope the sources
 * cover, and name the scope on the page. Six of the eight are now published on that basis.
 *
 * ---------------------------------------------------------------------------
 * WHICH MAKES SCOPE THE THING THAT HAS TO BE HELD
 * ---------------------------------------------------------------------------
 * Every guard below exists because the failure mode of this wave is not a wrong fact — it is a
 * true fact silently widened. "The Civilian Review and Complaints Commission is established" is
 * true; "Canada has a police complaints commission" is false in a way the first sentence cannot
 * detect. The scope callout is what stands between them, so the scope callout is tested.
 */

const PUBLISHED_THIS_WAVE = [
  'germany',
  'united-states',
  'brazil',
  'canada',
  'spain',
  'switzerland',
];

/*
 * SUPERSEDED, and within one wave of being written. All three were published once the fact each
 * page needed was separated from the route that had failed: Australia from the Federal Register
 * once the right identifiers were used, Japan from the statute portal's data route rather than its
 * rendered pages, Northern Ireland from the Act that creates the ombudsman rather than the
 * ombudsman's own site, which still answers 403.
 *
 * The list is kept, empty, rather than deleted along with the tests below it. Those tests assert
 * the properties a deferral must have — a reason of real length, a recorded refusal to bypass a
 * wall, a named obstacle, and no wave numbers in reader-facing text — and the next module deferred
 * for access should inherit them rather than re-derive them. An empty list makes them vacuous and
 * a guard below asserts the emptiness itself, so the vacuity cannot go unnoticed.
 */
/*
 * Ukraine. The list was emptied when the oversight family closed at 35, and the guard below was
 * written so that a module deferred again would force somebody back here to say why. A country was
 * added, and it arrived without an oversight page.
 *
 * The reason is the same access wall that shaped the rest of that dossier: the two institutions
 * whose own accounts would start an oversight page are the two that declined an automated request.
 * Writing one from the prosecution service's supervisory functions alone would present that service
 * as the whole of Ukrainian oversight, which it is not.
 */
const STILL_DEFERRED: string[] = ['ukraine'];

const oversightOf = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'oversight')!;

const proseOf = (slug: string) => {
  const m = oversightOf(slug) as unknown as {
    summary?: string;
    uncertainty?: string[];
    blocks: unknown[];
  };
  const textOf = (b: unknown) =>
    b && typeof b === 'object' && 'text' in b ? String((b as { text: unknown }).text) : '';
  const itemsOf = (b: unknown) =>
    b && typeof b === 'object' && 'items' in b
      ? ((b as { items: Array<{ term: string; description: string }> }).items ?? []).map(
          (i) => `${i.term} ${i.description}`,
        )
      : [];
  return [
    m.summary ?? '',
    ...(m.uncertainty ?? []),
    ...m.blocks.flatMap((b) => [textOf(b), ...itemsOf(b)]),
  ].join(' ');
};

describe('Wave 78 — six published, and each says how far it reaches', () => {
  it('publishes all six, routed and fact-checked', () => {
    for (const slug of PUBLISHED_THIS_WAVE) {
      const m = oversightOf(slug);
      expect(m.status, `${slug} oversight is no longer published`).toBe('published');
      expect(m.review, `${slug} oversight is routed without being fact-checked`).toBe(
        'fact-checked',
      );
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/${slug}/oversight`);
    }
  });

  it('every one of them opens with a scope callout that names what it excludes', () => {
    /*
     * The single guard this wave most needs. These six pages describe a federal office, a
     * commission for one force, or a state-level ombudsman — and each would read as a national
     * account of its country if the scope callout went missing in an edit that tidied the top of
     * a page.
     */
    for (const slug of PUBLISHED_THIS_WAVE) {
      const blocks = oversightOf(slug).blocks as Array<{ kind: string; variant?: string }>;
      const scope = blocks.find((b) => b.kind === 'callout' && b.variant === 'scope');
      expect(scope, `${slug} oversight lost its scope callout`).toBeDefined();
      expect(blocks.indexOf(scope!), `${slug} buried its scope callout below the page`).toBe(0);
    }
  });

  it('each names the level it does not describe, in its own terms', () => {
    const MUST_MENTION: Record<string, RegExp> = {
      germany: /Länder/,
      'united-states': /state, county and municipal|state and local/i,
      brazil: /state institutions|state matter/i,
      canada: /provincial law|provinces/i,
      spain: /autonomous communities/i,
      switzerland: /canton/i,
    };
    for (const [slug, pattern] of Object.entries(MUST_MENTION)) {
      expect(proseOf(slug), `${slug} stopped naming the level it does not cover`).toMatch(
        pattern,
      );
    }
  });

  it('each states what it could not read, rather than leaving the hole silent', () => {
    for (const slug of PUBLISHED_THIS_WAVE) {
      const uncertainty = (oversightOf(slug) as { uncertainty?: string[] }).uncertainty ?? [];
      expect(
        uncertainty.length,
        `${slug} oversight publishes a partial account and states no limits`,
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('rests only on sources that were read directly', () => {
    for (const slug of PUBLISHED_THIS_WAVE) {
      const m = oversightOf(slug);
      expect(m.sources.length, `${slug} oversight cites nothing`).toBeGreaterThan(0);
      for (const id of m.sources) {
        const source = getSource(id);
        expect(source, `${slug} oversight cites ${id}, which does not exist`).toBeDefined();
        expect(
          source!.verificationMethod,
          `${slug} oversight rests on ${id}, which nobody read`,
        ).toBe('content-confirmed');
      }
    }
  });
});

describe('Wave 78 — the facts each page exists to carry', () => {
  it('Germany keeps the supervisor’s non-competence over the federal courts', () => {
    /*
     * The most valuable sentence on the German page, and a negative one. An office that supervises
     * federal bodies but not what the federal courts do judicially is a different institution from
     * one that supervises both, and a page that dropped the second half would describe the wrong
     * institution while every word left on it stayed true.
     */
    expect(proseOf('germany'), 'the courtroom-door limit is gone').toMatch(
      /nicht zuständig für die Aufsicht über die von den Bundesgerichten/,
    );
    expect(
      getSource('de-bdsg-9-zustaendigkeit')!.evidenceScope?.anchors ?? [],
      'the limit is asserted but no longer watched',
    ).toContain('nicht zuständig für die Aufsicht über die von den Bundesgerichten');
  });

  it('Canada keeps the statutory exclusion of FORMER officers', () => {
    /*
     * "Former" is the word doing the work. Excluding serving officers would be unremarkable;
     * excluding those who once served is what makes civilian composition a legislated requirement
     * rather than an appointment practice that can change quietly.
     */
    expect(proseOf('canada'), 'the exclusion of former members is gone').toMatch(
      /is a member or former member/,
    );
    expect(
      getSource('ca-rcmp-act-part-vi-crcc')!.evidenceScope?.anchors ?? [],
      'the eligibility bar is asserted but no longer watched',
    ).toContain('is a member or former member');
  });

  it('Switzerland keeps the bar on instructions in the individual case', () => {
    /*
     * A supervisory power without this exclusion is a power to run the prosecution service. The
     * whole Swiss page turns on the second half of Art. 29, and the first half alone would invert
     * its meaning.
     */
    const prose = proseOf('switzerland');
    expect(prose, 'the general-instruction power is gone').toMatch(/generelle Weisungen/);
    expect(prose, 'the individual-case exclusion is gone').toMatch(
      /Ausgeschlossen sind Weisungen im Einzelfall/,
    );
  });

  it('Spain keeps Article 13, which is the ombudsman’s own limit', () => {
    expect(proseOf('spain'), 'the routing of justice complaints is gone').toMatch(
      /Administración de Justicia/,
    );
  });

  it('the United States says in terms that there is no national complaints body', () => {
    expect(
      proseOf('united-states'),
      'the page stopped saying the United States has no national police complaints body',
    ).toMatch(/Neither is a national police complaints body|United States does not have one/i);
  });

  it('no page publishes a caseload, outcome or effectiveness figure', () => {
    /*
     * The standing rule for this section, restated because oversight is the subject where a
     * number is most tempting and least supportable. Every one of these pages says in its own
     * uncertainty list that it makes no claim about how often a body acts or with what effect.
     */
    for (const slug of PUBLISHED_THIS_WAVE) {
      const prose = proseOf(slug);
      for (const forbidden of [
        /\b\d[\d,]*\s*(?:complaints|investigations|cases)\s+(?:were|are|received|handled)/i,
        /\bsubstantiation rate\b/i,
        /\bpublic confidence\b.*\b\d/i,
      ]) {
        expect(
          forbidden.test(prose),
          `${slug} oversight publishes a figure: ${forbidden}`,
        ).toBe(false);
      }
    }
  });
});

describe('Wave 78 — the three still deferred, and why', () => {
  it('each defers with a reason that says what was attempted', () => {
    for (const slug of STILL_DEFERRED) {
      const m = oversightOf(slug) as { status: string; deferredReason?: string };
      expect(m.status, `${slug} oversight was published`).not.toBe('published');
      const reason = m.deferredReason ?? '';
      expect(reason.length, `${slug} defers oversight without saying why`).toBeGreaterThan(200);
      expect(reason, `${slug} no longer records the refusal to bypass a wall`).toMatch(
        /No bot protection was bypassed/i,
      );
      expect(PUBLIC_ROUTE_PATHS).not.toContain(`/countries/${slug}/oversight`);
    }
  });

  it('every oversight module is published, so the list above is empty on purpose', () => {
    /*
     * The guard that keeps the vacuity honest. The tests in this block iterate STILL_DEFERRED,
     * which is now empty, so they assert nothing — and that is correct rather than broken, because
     * the family is complete. If a module is ever deferred again the list gains a member, those
     * tests start biting, and this one fails to say the situation changed.
     */
    const deferred = COUNTRY_DOSSIERS.filter((d) => {
      const found = d.modules.find((m) => m.moduleId === 'oversight');
      return found && found.status !== 'published';
    }).map((d) => d.slug);
    expect(
      deferred,
      'an oversight module is deferred again and STILL_DEFERRED was not updated to match',
    ).toEqual(STILL_DEFERRED);
    /*
     * The second assertion used to require the list to be empty, which was the right thing to say
     * while the family was closed across every dossier that existed. It stopped being the right
     * thing when a country was added — so what is held now is the pairing: whatever is deferred is
     * exactly what STILL_DEFERRED names, and anything deferred carries a stated reason.
     */
    for (const slug of deferred) {
      const found = getDossier(slug)!.modules.find((m) => m.moduleId === 'oversight')!;
      const reason = (found as { deferredReason?: string }).deferredReason ?? '';
      expect(reason.length, `${slug} defers oversight without saying why`).toBeGreaterThan(200);
    }
  });

  it('the pages built from statute say the institution’s own site could not be read', () => {
    /*
     * What replaced the deferral guards. Northern Ireland is written entirely from the Act because
     * the ombudsman's site answers 403, and Australia from two statutes because neither office's
     * site could be read. A page resting on statute alone, for that reason, has to say so — or a
     * reader takes the absence of the institution's own voice for an editorial choice.
     */
    for (const slug of ['northern-ireland', 'australia']) {
      const uncertainty = (oversightOf(slug) as { uncertainty?: string[] }).uncertainty ?? [];
      expect(
        uncertainty.join(' '),
        `${slug} oversight rests on statute and no longer says the institution could not be read`,
        /*
         * The pattern allows the negation to sit anywhere in the sentence. The first version
         * required the literal "could not be", and Australia's page says "Neither office's own
         * account of itself could be obtained" — correct English, carrying the negation in
         * "Neither", and invisible to a guard that expected the negative next to the verb.
         */
      ).toMatch(
        /could not be (?:obtained|read)|[Nn]either[^.]*could be obtained|answers HTTP 403/,
      );
      expect(
        uncertainty.join(' '),
        `${slug} oversight no longer records the refusal to bypass a wall`,
      ).toMatch(/No bot protection was bypassed/i);
    }
  });

  it('no reader-facing deferral text refers to a numbered wave', () => {
    /*
     * `deferredReason` is rendered. This platform's build vocabulary is not the reader's, and a
     * sentence beginning "Wave 78 attempted" tells a reader nothing and dates the page.
     */
    for (const slug of STILL_DEFERRED) {
      const reason = (oversightOf(slug) as { deferredReason?: string }).deferredReason ?? '';
      expect(/\bwave\s*\d+/i.test(reason), `${slug} names a wave in reader-facing text`).toBe(
        false,
      );
    }
  });
});

describe('Wave 78 — the third comparison, and the rule that keeps it honest', () => {
  it('is published, routed, and covers every published oversight module', () => {
    expect(getComparison('who-watches'), 'the comparison is unpublished').toBeDefined();
    expect(PUBLIC_ROUTE_PATHS).toContain('/comparisons/who-watches');

    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'oversight' && m.status === 'published'),
    ).map((d) => d.slug);
    expect([...OVERSIGHT_STRUCTURES].map((r) => r.countrySlug).sort()).toEqual(
      [...published].sort(),
    );
  });

  it('every filled cell cites a source that the country’s own oversight page cites', () => {
    /*
     * THE rule of this comparison, and the one that makes it cheap enough to be safe. A cell is a
     * claim made in a new place. If it could cite any source in the registry it would be new
     * research wearing a table's clothes; if it could cite none it would be assertion. It may
     * restate what the module already published, on the module's own evidence, and nothing else.
     */
    for (const row of OVERSIGHT_STRUCTURES) {
      const moduleSources = oversightOf(row.countrySlug).sources;
      for (const question of OVERSIGHT_QUESTIONS) {
        const answer = row.answers[question];
        for (const id of answer.sources) {
          expect(
            getSource(id),
            `${row.countrySlug}/${question} cites missing ${id}`,
          ).toBeDefined();
          expect(
            moduleSources,
            `${row.countrySlug}/${question} cites ${id}, which its own oversight page does not`,
          ).toContain(id);
        }
      }
    }
  });

  it('no state but `unknown` is left unsourced, and `unknown` is never sourced', () => {
    for (const row of OVERSIGHT_STRUCTURES) {
      for (const question of OVERSIGHT_QUESTIONS) {
        const answer = row.answers[question];
        expect(
          answer.note.length,
          `${row.countrySlug}/${question} has a bare state`,
        ).toBeGreaterThan(20);
        if (answer.state === 'unknown') {
          expect(
            answer.sources,
            `${row.countrySlug}/${question} is unknown yet cites sources`,
          ).toEqual([]);
        } else {
          expect(
            answer.sources.length,
            `${row.countrySlug}/${question} asserts ${answer.state} with no source`,
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  it('keeps enough empty cells to show it was not filled in by guesswork', () => {
    /*
     * Not a target, a floor. Several oversight pages name their bodies from secondary reading and
     * say so; the comparison leaves those cells empty rather than laundering them. If this count
     * ever collapsed it would mean cells were being filled from the general shape of a system,
     * which is the invention the whole platform exists not to commit.
     */
    const unknown = OVERSIGHT_STRUCTURES.reduce(
      (n, r) => n + OVERSIGHT_QUESTIONS.filter((q) => r.answers[q].state === 'unknown').length,
      0,
    );
    expect(
      unknown,
      'the comparison suddenly knows far more than the corpus does',
    ).toBeGreaterThan(20);
  });

  it('scores nothing and ranks nothing', () => {
    const prose = OVERSIGHT_STRUCTURES.flatMap((r) => [
      r.summary,
      r.scopeNote ?? '',
      ...OVERSIGHT_QUESTIONS.map((q) => r.answers[q].note),
    ]).join(' ');
    for (const forbidden of [
      /\bscore\b/i,
      /\branking\b/i,
      /\bindex\b/i,
      /\bstronger oversight\b/i,
      /\bbetter (?:overseen|accountability)\b/i,
    ]) {
      expect(forbidden.test(prose), `the comparison grades a system: ${forbidden}`).toBe(false);
    }
  });

  it('is reachable from every country page it describes', () => {
    /*
     * A comparison linked only from the comparisons hub is a comparison nobody arrives at. The
     * reader who benefits is the one already on a country's oversight page.
     */
    for (const row of OVERSIGHT_STRUCTURES) {
      const blocks = oversightOf(row.countrySlug).blocks as Array<{ text?: string }>;
      expect(
        blocks.some((b) => (b.text ?? '').includes('/comparisons/who-watches')),
        `${row.countrySlug} oversight does not link the comparison`,
      ).toBe(true);
    }
  });
});
