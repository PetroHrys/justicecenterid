import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 94 — the United States border, and the wall that was never the only route.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS COUNTRY AND WHY NOW
 * ---------------------------------------------------------------------------
 * `border-and-customs` was deferred in thirty-two dossiers and published in one. The United States
 * deferral gave the reason exactly: the functions "are carried by several distinct agencies whose
 * statutory roles have not been researched", and collapsing them into one description was named as
 * the error the deferral existed to prevent.
 *
 * Wave 73 then failed it on condition 1 of the border gate, in terms worth keeping: "a module
 * written now would describe the American border as CBP describes it". That was true for as long
 * as the only thing read was an agency's about page.
 *
 * What changed is the route, not the agencies. The Government Publishing Office serves the United
 * States Code as static HTML, and the Code states the division that no agency page states.
 *
 * ---------------------------------------------------------------------------
 * THE NEAR MISS THIS WAVE RECORDS AGAINST ITSELF
 * ---------------------------------------------------------------------------
 * The first draft left the maritime dimension unestablished because `uscg.mil` answers HTTP 403.
 * That would have failed condition 4 — a body with a material border role among the unread — and
 * it would have been right to. The Code was already open on the same publisher for the other three
 * agencies. 14 U.S.C. §§ 102 and 522 establish the Coast Guard's role without its own site.
 *
 * Fifth time this programme has recorded the route that failed as though it were the only route to
 * the fact. First time it was caught inside the wave rather than after it.
 */

const us = () => getDossier('united-states')!;
const border = () => us().modules.find((m) => m.moduleId === 'border-and-customs')!;

const surfaces = () => {
  const found = border() as unknown as {
    summary?: string;
    uncertainty?: string[];
    blocks: unknown[];
  };
  const surface = (b: unknown) => {
    if (!b || typeof b !== 'object') return '';
    const title = 'title' in b ? String((b as { title: unknown }).title) : '';
    const text = 'text' in b ? String((b as { text: unknown }).text) : '';
    return `${title} ${text}`;
  };
  return {
    prose: [found.summary ?? '', ...found.blocks.map(surface)].join(' '),
    uncertainty: (found.uncertainty ?? []).join(' '),
    all: [found.summary ?? '', ...(found.uncertainty ?? []), ...found.blocks.map(surface)].join(
      ' ',
    ),
  };
};

const FOUR_BODIES = {
  'us-usc-6-211': 'U.S. Customs and Border Protection',
  'us-usc-6-252': 'U.S. Immigration and Customs Enforcement',
  'us-usc-6-271': 'U.S. Citizenship and Immigration Services',
  'us-usc-14-102': 'United States Coast Guard',
} as const;

describe('Wave 94 — the module is published, routed and sourced per body', () => {
  it('is published, fact-checked and safety-cleared', () => {
    const found = border();
    expect(found.status).toBe('published');
    expect(found.review, 'the border module is routed without being fact-checked').toBe(
      'fact-checked',
    );
    expect(found.safetyReview, 'a border module is published without safety review').toBe(
      'cleared',
    );
    expect(PUBLIC_ROUTE_PATHS).toContain('/countries/united-states/border-and-customs');
  });

  it('every body at the border is read from its own primary source', () => {
    /*
     * Condition 1 of the gate, and the one the first attempt failed. Four bodies, four sources of
     * their own — not one agency's account of the whole border.
     */
    for (const id of Object.keys(FOUR_BODIES)) {
      expect(border().sources, `${id} is no longer cited by the module`).toContain(id);
      const source = getSource(id);
      expect(source, `${id} does not exist`).toBeDefined();
      expect(source!.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(source!.jurisdiction).toBe('US');
    }
  });

  it('describes the whole border from more than one publisher', () => {
    /*
     * Condition 3. The specific error the module exists to prevent is collapsing several
     * authorities into one "border force", and the commonest route to it is taking one agency's
     * account of the whole thing.
     */
    const publishers = new Set(border().sources.map((id) => getSource(id)!.publisher));
    expect(
      publishers.size,
      'the United States border is described from fewer than two publishers',
    ).toBeGreaterThan(1);
  });

  it('every sourced paragraph cites something', () => {
    for (const block of border().blocks) {
      if (block.kind === 'callout') continue;
      expect(
        ((block as { sources?: string[] }).sources ?? []).length,
        `a ${block.kind} block on the US border page cites nothing`,
      ).toBeGreaterThan(0);
    }
  });
});

describe('Wave 94 — the facts the statutes establish and no agency page states', () => {
  it('keeps the three-way split of the immigration function, as the statute names it', () => {
    /*
     * § 211(c)(8). This is the sentence that converted a failed gate condition into a passed one:
     * the division between the three immigration agencies is written into the law rather than
     * inferred from an organisation chart, so describing it is reading rather than reconstruction.
     */
    const prose = surfaces().prose;
    expect(prose, 'the statutory coordination clause is gone').toMatch(
      /in coordination with U\.S\. Immigration and Customs Enforcement and United States Citizenship and Immigration Services/,
    );
  });

  it('keeps the Border Patrol inside CBP, and the line that defines it', () => {
    /*
     * The structural point a reader from a two-agency system will otherwise get wrong. The ports
     * of entry and the ground between them are not two organisations here; they are one agency
     * with an internal boundary, and the boundary is statutory.
     */
    const prose = surfaces().prose;
    expect(prose, 'the establishment of the Border Patrol inside CBP is gone').toMatch(
      /There is established in U\.S\. Customs and Border Protection the U\.S\. Border Patrol/,
    );
    expect(prose, 'the port-of-entry line is gone').toMatch(
      /at a place other than a designated port of entry/,
    );
  });

  it('keeps the divergence between the codified names and the operating names', () => {
    /*
     * Two of the three Homeland Security bodies are established under names neither uses. A reader
     * searching the Code for the agency they have heard of will not find the sentence creating it,
     * and that is worth saying rather than quietly using the modern name throughout.
     */
    const prose = surfaces().prose;
    expect(prose, 'the codified name of ICE is gone').toMatch(/Bureau of Border Security/);
    expect(prose, 'the codified name of USCIS is gone').toMatch(
      /Bureau of Citizenship and Immigration Services/,
    );
  });

  it('keeps the agency clause that resolves the maritime question', () => {
    /*
     * § 522(b)(1) is the whole reason the Coast Guard can be described here without describing any
     * operation: at sea it enforces whichever department's law it is, AS THAT DEPARTMENT'S AGENT,
     * rather than holding a border mandate of its own.
     */
    const prose = surfaces().prose;
    expect(prose, 'the Coast Guard’s place-defined duty is gone').toMatch(
      /enforce or assist in the enforcement of all applicable Federal laws/,
    );
    expect(prose, 'the agency clause is gone').toMatch(
      /deemed to be acting as agents of the particular executive department/,
    );
  });

  it('states the union dimension rather than omitting it', () => {
    /*
     * Condition 2. A border module that does not say whether the state's border is partly somebody
     * else's to administer describes a border that may not exist.
     */
    expect(surfaces().prose, 'the union dimension is no longer stated').toMatch(
      /no customs union|is in no customs union/i,
    );
  });
});

describe('Wave 94 — what the page refuses to say, and says it refuses', () => {
  it('names the Coast Guard’s own site as unread rather than omitting the refusal', () => {
    /*
     * Condition 4 in its surviving half. The body's ROLE is established from its statute; what the
     * service says about ITSELF is still unread, and those are different things. A page that
     * quietly used the statute and never mentioned the 403 would leave a reader believing the
     * service had been consulted.
     */
    const { uncertainty } = surfaces();
    expect(uncertainty, 'the Coast Guard reading limitation is gone').toMatch(/uscg\.mil/);
    expect(uncertainty, 'the refusal to bypass is gone').toMatch(
      /no bot protection was bypassed/i,
    );
  });

  it('publishes no staffing figure from either agency page', () => {
    /*
     * Both agency pages carry headcounts. A workforce number is a claim about the present that
     * decays without notice, and neither page carries a dated series behind it.
     */
    const all = surfaces().all;
    for (const figure of [
      /\b\d{1,3},\d{3}\s*(?:employees|personnel|officers|agents)\b/i,
      /more than \d[\d,]*\s*(?:employees|personnel|law enforcement)/i,
      /\b\d[\d,]*\s*offices\b/i,
    ]) {
      expect(figure.test(all), `the US border page publishes a figure: ${figure}`).toBe(false);
    }
    expect(all, 'the page stopped saying why no figure appears').toMatch(
      /staffing figures|workforce number/i,
    );
  });

  it('claims no operational or enforcement practice', () => {
    /*
     * The permanent refusal, not a gap awaiting research. This is a safety-sensitive subject and a
     * page that drifted from "which body exists" into "what it does to people" would be the thing
     * the deferral was protecting against.
     */
    const { all } = surfaces();
    expect(all, 'the refusal to describe enforcement practice is gone').toMatch(
      /Nothing here describes enforcement practice/i,
    );
    expect(all, 'the refusal is no longer stated as permanent').toMatch(
      /deliberate and permanent/i,
    );
  });

  it('does not claim the § 252 reporting line is current', () => {
    /*
     * The Code states a chain of command as enacted in 2002. Reading that as a present-tense
     * organisation chart is precisely the kind of inference a statute cannot carry.
     */
    const { all } = surfaces();
    expect(all, 'the caveat on the reporting line is gone').toMatch(
      /not researched|was not established/i,
    );
    /*
     * The half that does the work, not the half that is easy to keep. A mutation replaced "is
     * evidence of what was enacted, NOT PROOF OF A CURRENT ORGANISATION CHART" with "the Code
     * states the current structure of the department" — the exact inference this caveat exists to
     * forbid — and an alternation matching /as enacted/ survived on a phrase elsewhere. The
     * distinction is the negative clause; a guard that accepts the positive one alone is matching
     * a word rather than a claim.
     */
    expect(all, 'the page stopped refusing to read the Code as a current org chart').toMatch(
      /not proof of a current organisation chart/i,
    );
  });

  it('says the state and local dimension was not researched', () => {
    /*
     * Named because Wave 73 named it. In a system where most policing is state and local, leaving
     * it unmentioned would be a substantial absence presented as a complete description.
     */
    expect(surfaces().uncertainty, 'the state and local absence is no longer named').toMatch(
      /[Ss]tate and local/,
    );
  });
});

describe('Wave 94 — the contrast that makes the module worth publishing', () => {
  it('reaches Canada, and states the difference in both directions', () => {
    /*
     * Two published border modules is the first point at which this subject can be compared at
     * all, and the comparison is the useful part: both countries split the border, and they split
     * it along different axes.
     */
    const prose = surfaces().prose;
    expect(prose, 'the link to Canada is gone').toContain(
      '/countries/canada/border-and-customs',
    );
    expect(prose, 'the structural contrast is gone').toMatch(
      /single agency at the ports of entry|into a single agency at the ports of entry/i,
    );
    expect(prose, 'the shared finding is gone').toMatch(
      /Neither country has a single body that both guards the border and decides who may stay/,
    );
  });
});
