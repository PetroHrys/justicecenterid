import { describe, expect, it } from 'vitest';
import { PUBLISHED_FORENSICS } from './wave74-forensics.test';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 100 — forensic organisation, batch five: Austria and Italy.
 *
 * ---------------------------------------------------------------------------
 * WHY THESE TWO, AND WHY THEY ARE NOT THE SAME SHAPE
 * ---------------------------------------------------------------------------
 * Both are inside the police, and a set that recorded only that would be recording almost nothing.
 * They are organised along different axes:
 *
 *   Austria   a federal central body, constituted by its own Act, whose stated job is to SUPPORT
 *             the Land criminal police offices. The relationship is between LEVELS OF POLICING.
 *   Italy     a territorial hierarchy inside a single national force — a central Service directing
 *             interregional, regional and provincial offices.
 *
 * ---------------------------------------------------------------------------
 * THE TWO QUALIFIERS THAT DO THE WORK
 * ---------------------------------------------------------------------------
 * Austria's page says "ein Großteil" of the examinations happen at the federal office — a LARGE
 * PART, not all. Dropping that word converts a bounded claim into a national one, and where the
 * rest is done was not established.
 *
 * Italy is only the second provider in the whole set to publish an accreditation standard. That is
 * worth recording and is dangerous to record carelessly: a laboratory standard says nothing about
 * whether a technique works or whether a result is correct, and this platform makes no claim of
 * that kind about any system.
 */

const BATCH_FIVE = ['austria', 'italy'] as const;

const forensics = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'forensics')!;

const proseOf = (slug: string) => {
  const found = forensics(slug) as unknown as { uncertainty?: string[]; blocks: unknown[] };
  const surface = (b: unknown) => {
    if (!b || typeof b !== 'object') return '';
    const title = 'title' in b ? String((b as { title: unknown }).title) : '';
    const text = 'text' in b ? String((b as { text: unknown }).text) : '';
    return `${title} ${text}`;
  };
  return {
    blocks: found.blocks.map(surface).join(' '),
    uncertainty: (found.uncertainty ?? []).join(' '),
    all: [...(found.uncertainty ?? []), ...found.blocks.map(surface)].join(' '),
  };
};

describe('Wave 100 — batch five is published on the providers’ own evidence', () => {
  it('publishes both, routed, fact-checked and safety-cleared', () => {
    for (const slug of BATCH_FIVE) {
      const found = forensics(slug);
      expect(found.status, `${slug} forensics is not published`).toBe('published');
      expect(found.review, `${slug} forensics is routed without being fact-checked`).toBe(
        'fact-checked',
      );
      expect(found.safetyReview, `${slug} forensics is published without safety review`).toBe(
        'cleared',
      );
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/${slug}/forensics`);
    }
  });

  it('rests on the provider’s own source, read directly', () => {
    for (const [slug, id] of [
      ['austria', 'at-bk-aufgaben'],
      ['italy', 'it-polizia-scientifica'],
    ] as const) {
      expect(forensics(slug).sources, `${slug} no longer cites ${id}`).toContain(id);
      const source = getSource(id)!;
      expect(source.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(source.jurisdiction, `${id} has the wrong jurisdiction`).toBe(
        slug === 'austria' ? 'AT' : 'IT',
      );
    }
  });

  it('states each provider’s institutional placement in its own words', () => {
    /*
     * The condition that decided both. A provider that serves only news, navigation or a list of
     * laboratories without saying what it IS gets declined; both of these say it.
     */
    expect(proseOf('austria').blocks, 'the Austrian placement is gone').toMatch(
      /unterstützt als Zentralstelle/,
    );
    expect(proseOf('austria').blocks, 'the Austrian legal basis is gone').toMatch(
      /Bundesgesetz über die Einrichtung und Organisation des Bundeskriminalamts/,
    );
    expect(proseOf('italy').blocks, 'the Italian placement is gone').toMatch(
      /struttura specializzata della Polizia di Stato/,
    );
  });
});

describe('Wave 100 — the qualifiers that bound each claim', () => {
  it('keeps "ein Großteil", and says what it does not cover', () => {
    /*
     * The single most load-bearing word on the Austrian page. Without it the sentence reads as
     * "the federal office does Austria's forensic examination", which the source does not support.
     */
    const { blocks, uncertainty } = proseOf('austria');
    expect(blocks, 'the bounding quotation is gone').toMatch(
      /ein Großteil dieser Untersuchungen erfolgt im Bundeskriminalamt/,
    );
    expect(blocks, 'the page stopped explaining that a large part is not all').toMatch(
      /large part[^.]{0,60}not all/i,
    );
    expect(
      uncertainty,
      'the page stopped saying where the remainder is done is unknown',
    ).toMatch(/remainder[^.]{0,80}not established|who does the rest/i);
  });

  it('does not claim the federal office does all Austrian forensic work', () => {
    const all = proseOf('austria').all;
    for (const forbidden of [
      /all forensic examination in Austria/i,
      /Austria['’]s forensic (?:work|examination) is done at the federal office/i,
      /the (?:only|sole) forensic provider/i,
    ]) {
      expect(forbidden.test(all), `Austria overclaims: ${forbidden}`).toBe(false);
    }
  });

  it('keeps Italy bounded to one of Italy’s police forces', () => {
    /*
     * Italy has more than one force with general competence. This is the same discipline as
     * Canada's Ontario and Quebec exclusion: the page names what it is NOT describing.
     */
    const { uncertainty } = proseOf('italy');
    /*
     * The callout TITLE, not an alternation. A mutation replaced "One of Italy's police forces,
     * not all of them" with "Forensic science in Italy" and this guard held, because the other
     * half of the alternation — "part of the Polizia di Stato" — survives in the body. The title
     * is what a reader meets first and is the half that bounds the page.
     */
    const titles = (forensics('italy') as unknown as { blocks: unknown[] }).blocks
      .filter((b) => (b as { kind?: string }).kind === 'callout')
      .map((b) => String((b as { title?: string }).title ?? ''))
      .join(' | ');
    expect(titles, 'the scope callout stopped saying this is one force').toMatch(
      /not all of them/i,
    );
    expect(uncertainty, 'the Carabinieri are no longer named as unresearched').toMatch(
      /Carabinieri/,
    );
  });

  it('keeps the Italian territorial structure rather than flattening it', () => {
    expect(proseOf('italy').blocks, 'the territorial hierarchy is gone').toMatch(
      /Gabinetti interregionali e regionali/,
    );
    expect(proseOf('italy').blocks, 'the central service is gone').toMatch(
      /Servizio Polizia Scientifica/,
    );
  });
});

describe('Wave 100 — accreditation recorded, and bounded', () => {
  it('states the standards Italy publishes', () => {
    const blocks = proseOf('italy').blocks;
    /*
     * The QUOTATION, not the mention. A mutation replaced the quoted Italian with "operates to
     * international standards" and this held, because the sentence explaining what the standards
     * do not mean still names them. A page may not keep the caveat while losing the fact.
     */
    expect(blocks, 'the quoted accreditation sentence is gone').toMatch(
      /sistema di gestione certificato ISO 9001/,
    );
    expect(blocks, 'the quoted laboratory accreditation is gone').toMatch(
      /laboratori sono accreditati secondo la norma ISO\/IEC 17025/,
    );
  });

  it('says what an accreditation standard does not mean', () => {
    /*
     * The half that keeps this safe. A standard is a fact about an institution; a reader who takes
     * it for a warranty about evidence has been misled by a true sentence.
     */
    const blocks = proseOf('italy').blocks;
    expect(blocks, 'the page stopped saying what the standard is not about').toMatch(
      /whether a particular technique works/i,
    );
    expect(blocks, 'the page stopped separating institution from evidence').toMatch(
      /fact about an institution rather than about evidence/i,
    );
  });

  it('records the accreditation scope as unestablished', () => {
    expect(
      proseOf('italy').uncertainty,
      'the page claims an accreditation scope it did not establish',
    ).toMatch(/scope of the ISO\/IEC 17025 accreditation[^.]{0,80}not established/i);
  });

  it('Austria states no accreditation and says so', () => {
    /*
     * Absence of a statement is not a statement of absence. The page must say the source is silent
     * rather than imply the institution is unaccredited.
     */
    const { uncertainty } = proseOf('austria');
    expect(uncertainty, 'the accreditation silence is no longer recorded').toMatch(
      /Accreditation and quality standards are not established/i,
    );
    expect(uncertainty, 'the page stopped distinguishing silence from absence').toMatch(
      /different thing from there being none/i,
    );
  });
});

describe('Wave 100 — nothing about technique, and nothing borrowed', () => {
  it('makes no claim about what any technique can do', () => {
    for (const slug of BATCH_FIVE) {
      const all = proseOf(slug).all;
      for (const forbidden of [
        /\baccurate\b/i,
        /\bconclusive/i,
        /\bproves\b/i,
        /\berror rate\b/i,
        /scientifically proven/i,
        /\badmissible\b/i,
      ]) {
        expect(
          forbidden.test(all),
          `${slug} claims something about technique: ${forbidden}`,
        ).toBe(false);
      }
    }
  });

  it('does not reproduce the provider’s promotional wording', () => {
    /*
     * The Italian page describes itself as having reached "livelli di eccellenza" with
     * "tecnologie all'avanguardia". A self-description of excellence is not an institutional fact,
     * and repeating it would let a provider's marketing become this platform's assertion.
     */
    const all = proseOf('italy').all;
    for (const forbidden of [
      /livelli di eccellenza/i,
      /all['’]avanguardia/i,
      /state of the art/i,
      /\bexcellence\b/i,
      /cutting[- ]edge/i,
    ]) {
      expect(forbidden.test(all), `Italy reproduces promotional wording: ${forbidden}`).toBe(
        false,
      );
    }
    expect(all, 'the page stopped recording that it refused the promotional wording').toMatch(
      /promotional terms|no claim of excellence/i,
    );
  });

  it('publishes no staffing figure and names no official', () => {
    for (const slug of BATCH_FIVE) {
      const all = proseOf(slug).all;
      expect(
        /\b\d[\d,.]{2,}\s*(?:\w+\s+)?(?:Mitarbeiter|employees|staff|officers|personale)\b/i.test(
          all,
        ),
        `${slug} publishes a staffing figure`,
      ).toBe(false);
      expect(
        /\b(?:General|Direktor|Director|Dott\.|Mag\.)\s+[A-ZÄÖÜ][a-zäöüß]+\s+[A-ZÄÖÜ]/.test(
          all,
        ),
        `${slug} names an individual official`,
      ).toBe(false);
    }
    expect(proseOf('austria').uncertainty, 'the refusal to publish the figure is gone').toMatch(
      /staffing figure and names the office['’]s director\. Neither is published/i,
    );
  });

  it('keeps each source note bounded, not just each page', () => {
    /*
     * Two mutations walked straight through this. The Italian note's "it is NOT a claim that any
     * technique is reliable" and the Austrian note's "ein Großteil is a large part, NOT all" were
     * both deletable without a single test failing — the pages were guarded and the records that
     * justify them were not. A source note is where the next wave looks to decide what a source
     * can carry, so an unbounded note is a licence to overclaim later.
     */
    expect(
      getSource('it-polizia-scientifica')!.note,
      'the Italian record stopped separating a standard from a claim about technique',
    ).toMatch(/NOT a claim that any technique/i);
    expect(
      getSource('at-bk-aufgaben')!.note,
      'the Austrian record stopped bounding "ein Großteil"',
    ).toMatch(/a large part, NOT all/i);
    expect(
      getSource('at-bk-aufgaben')!.note,
      'the Austrian record stopped recording that no accreditation is stated',
    ).toMatch(/NO ACCREDITATION IS STATED/i);
  });

  it('describes no provider from another provider’s page', () => {
    for (const slug of BATCH_FIVE) {
      for (const id of forensics(slug).sources) {
        expect(getSource(id)!.jurisdiction, `${slug} cites a source from elsewhere`).toBe(
          slug === 'austria' ? 'AT' : 'IT',
        );
      }
    }
  });

  it('leaves every other European candidate deferred with a reason', () => {
    /*
     * Wave 98 published a European border module, so the conditional fallback that would have
     * researched more forensics candidates was NOT triggered. Nothing else moved, and the guard
     * says so rather than leaving it to the commit message.
     */
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'forensics' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(published, 'batch five grew beyond Austria and Italy').toEqual(
      expect.arrayContaining([...BATCH_FIVE]),
    );
    /*
     * WAVE 144: compared with the batch registry in wave74-forensics.test.ts rather than with a
     * number. A module published without a batch still fails; a batch that is recorded does not have
     * to edit every file that once counted the set.
     */
    expect([...published].sort(), 'a forensics module was published without a batch').toEqual(
      [...PUBLISHED_FORENSICS].sort(),
    );
  });
});
