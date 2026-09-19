import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 95 — the Australian border, written entirely from statutes.
 *
 * ---------------------------------------------------------------------------
 * A BORDER WHOSE AGENCIES PUBLISH NOTHING
 * ---------------------------------------------------------------------------
 * abf.gov.au and homeaffairs.gov.au each answer an automated request with over a megabyte of HTML
 * containing about fifteen hundred characters of visible text — navigation, a language picker, an
 * acknowledgement of country, and an empty "Page Content" slot. A client-rendered site rather than
 * a refusal, and the same shape Wave 90 declined China on.
 *
 * The difference is that here the statutes were reachable, and the fourth national portal in this
 * programme turned out to have a static document route behind a rendered front. The Federal
 * Register of Legislation serves an Angular shell at `/latest/text` and the document itself as
 * static HTML inside the EPUB package. That joins the Swiss fedlex filestore, the Japanese e-Gov
 * lawdata API and the Ukrainian zakon.rada /print route.
 *
 * ---------------------------------------------------------------------------
 * WHAT THE STATUTES SHOW THAT MAKES THIS WORTH PUBLISHING
 * ---------------------------------------------------------------------------
 * Two facts, and the second is the sharpest contrast this platform holds on the subject.
 *
 * "There is an Australian Border Force WITHIN the Department." Not a body corporate like Canada's
 * agency, not an agency established in a department like the United States'. A force inside the
 * department, with two authorities directing the same workers.
 *
 * And biosecurity is the exact mirror of Canada. Canada's border agency administers the
 * agricultural and food-safety statutes by its own Act; Australia's Biosecurity Act runs entirely
 * through the Agriculture and Health portfolios, and neither the Force nor Home Affairs appears in
 * it. Same question, opposite answers, both in writing.
 */

const au = () => getDossier('australia')!;
const border = () => au().modules.find((m) => m.moduleId === 'border-and-customs')!;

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

describe('Wave 95 — the module is published and rests on two Acts', () => {
  it('is published, fact-checked, safety-cleared and routed', () => {
    const found = border();
    expect(found.status).toBe('published');
    expect(found.review, 'the border module is routed without being fact-checked').toBe(
      'fact-checked',
    );
    expect(found.safetyReview, 'a border module is published without safety review').toBe(
      'cleared',
    );
    expect(PUBLIC_ROUTE_PATHS).toContain('/countries/australia/border-and-customs');
  });

  it('cites both Acts, each read directly through the static route', () => {
    for (const id of ['au-abf-act-2015', 'au-biosecurity-act-2015']) {
      expect(border().sources, `${id} is no longer cited`).toContain(id);
      const source = getSource(id)!;
      expect(source.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(source.type, `${id} is no longer recorded as legislation`).toBe('legislation');
      expect(source.jurisdiction).toBe('AU');
      /*
       * The static route, asserted rather than described. If a later edit points these at the
       * Angular shell at /latest/text, the record would name a URL that serves a table of contents
       * and no provisions — and every quotation on the page would be unverifiable from its own
       * citation.
       */
      expect(source.url, `${id} no longer points at the static document`).toMatch(
        /\/text\/original\/epub\/OEBPS\//,
      );
    }
  });

  it('describes the border from two authorities, not one', () => {
    /*
     * Condition 3 of the border gate. Both Acts come from the same legislation register, so the
     * distinctness that matters is the Act rather than the host — which is the correction Wave 95
     * made to the gate's own test.
     */
    const titles = new Set(border().sources.map((id) => getSource(id)!.title));
    expect(titles.size, 'the Australian border rests on a single authority').toBeGreaterThan(1);
  });
});

describe('Wave 95 — the two facts the statutes establish', () => {
  it('keeps the Force inside the Department, in the words of the Act', () => {
    /*
     * The preposition IS the finding. A reader from a body-corporate system reads "border agency"
     * and imagines a separate legal person; the Act says the opposite in seven words, and
     * paraphrasing it would lose exactly the thing worth publishing.
     */
    expect(surfaces().prose, 'the establishing sentence is gone').toMatch(
      /There is an Australian Border Force within the Department/,
    );
  });

  it('keeps the three statutes whose powers the one Force exercises', () => {
    /*
     * Customs, migration and maritime in one body's hands. The United States divides immigration
     * across three agencies and gives the sea to a separate service; Canada gives the ground
     * between the ports to its federal police. This is a third arrangement, not a variant.
     */
    const prose = surfaces().prose;
    expect(prose, 'the powers clause is gone').toMatch(
      /Customs Act 1901, the Migration Act 1958, the Maritime Powers Act 2013/,
    );
  });

  it('keeps both lines of direction over the same workers', () => {
    const prose = surfaces().prose;
    expect(prose, 'the Commissioner’s control of operations is gone').toMatch(
      /the control of the operations of the Australian Border Force/,
    );
    expect(prose, 'the Secretary’s line of direction is gone').toMatch(
      /Secretary may give directions/i,
    );
  });

  it('keeps biosecurity outside the border portfolio, and says who is absent', () => {
    /*
     * The mirror of Canada, and the reason this module is worth more than the sum of its facts.
     * A guard that only checked "Agriculture" would pass a page that mentioned the department and
     * never said the Force has no part in the scheme — which is the half a reader needs.
     */
    const prose = surfaces().prose;
    expect(prose, 'the statutory definition is gone').toMatch(
      /Agriculture Department" as "the Department administered by the Agriculture Minister/,
    );
    expect(prose, 'the page stopped saying who is absent from the scheme').toMatch(
      /Neither the Border Force nor the Home Affairs portfolio appears/,
    );
  });

  it('reaches Canada and states the opposition in both directions', () => {
    const prose = surfaces().prose;
    expect(prose, 'the link to Canada is gone').toContain(
      '/countries/canada/border-and-customs',
    );
    expect(prose, 'the Canadian half of the contrast is gone').toMatch(
      /program legislation the Agency administers/,
    );
    expect(prose, 'the page stopped calling both arrangements choices').toMatch(
      /both are choices/i,
    );
  });

  it('states the union dimension rather than omitting it', () => {
    expect(surfaces().prose, 'the union dimension is no longer stated').toMatch(
      /in no customs union/i,
    );
  });
});

describe('Wave 95 — what the page refuses to claim', () => {
  it('names the empty shells rather than quietly resting on statutes', () => {
    /*
     * A module written from statutes because the agencies publish nothing must say so, or a reader
     * takes the absence of the agencies' own voices for an editorial preference for primary law.
     */
    const { uncertainty } = surfaces();
    expect(uncertainty, 'the shell finding is gone').toMatch(/abf\.gov\.au/);
    expect(uncertainty, 'the shell finding no longer names the department site').toMatch(
      /homeaffairs\.gov\.au/,
    );
    expect(uncertainty, 'the refusal to bypass is gone').toMatch(
      /no bot protection was bypassed/i,
    );
  });

  it('still refuses to say what the three Acts’ powers are, now that they have been read', () => {
    /*
     * SUPERSEDED DELIBERATELY, and this is the note the previous version earned.
     *
     * It used to assert that the page said the Customs Act 1901, the Migration Act 1958 and the
     * Maritime Powers Act 2013 "were NOT read". They have since been read — for WHO may exercise
     * powers under them, which is a different question from what the powers are.
     *
     * So the admission changed shape rather than disappearing, and the half that matters is the
     * half that survives: the page still does not say what any power IS. Deleting this test when
     * the Acts were read would have removed the only guard standing between "we have read the
     * statute" and "we may therefore describe enforcement", which is the step this platform does
     * not take.
     */
    const { uncertainty } = surfaces();
    expect(uncertainty, 'the page stopped saying the powers are unestablished').toMatch(
      /what the powers under those three acts are is still not established/i,
    );
    expect(
      uncertainty,
      'the page stopped distinguishing reading an Act from describing its powers',
    ).toMatch(/read for who may exercise powers under it, not for what the powers do/i);
  });

  it('establishes the portfolios and not the officeholders', () => {
    /*
     * Sections 540 and 544 fix who the two Directors are, and they fall outside the part of the
     * document that was fetched. The difference between "the Agriculture portfolio administers
     * this" and "the Agriculture Secretary is the Director of Biosecurity" is the difference
     * between what was read and what would have been convenient.
     */
    const { uncertainty } = surfaces();
    expect(uncertainty, 'the limitation on the Directors is gone').toMatch(
      /Director of Biosecurity/,
    );
    expect(
      uncertainty,
      'the page stopped distinguishing portfolios from officeholders',
    ).toMatch(/the portfolios, not the officeholders/i);
    expect(
      getSource('au-biosecurity-act-2015')!.note,
      'the source record stopped recording which sections were unread',
    ).toMatch(/ss\. 540 and 544/);
  });

  it('claims no operational or enforcement practice', () => {
    const { all } = surfaces();
    expect(all, 'the refusal to describe enforcement practice is gone').toMatch(
      /Nothing on this page describes enforcement practice/i,
    );
    expect(all, 'the refusal is no longer stated as permanent').toMatch(
      /deliberate and permanent/i,
    );
  });

  it('publishes no figure', () => {
    const { all } = surfaces();
    for (const figure of [
      /\b\d[\d,]*\s*(?:officers|staff|employees|personnel|arrivals|travellers)\b/i,
      /\b\d[\d,]*\s*(?:ports|airports|seaports)\b/i,
    ]) {
      expect(figure.test(all), `the Australian border page publishes a figure: ${figure}`).toBe(
        false,
      );
    }
  });
});
