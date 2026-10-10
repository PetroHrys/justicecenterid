import { describe, expect, it } from 'vitest';
import { PUBLISHED_FORENSICS } from './wave74-forensics.test';
import { readFileSync } from 'node:fs';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 109 — the sixth European forensics batch: eight researched, one published.
 *
 * ---------------------------------------------------------------------------
 * ONE OF EIGHT IS THE BATCH WORKING, NOT THE BATCH FAILING
 * ---------------------------------------------------------------------------
 * The publication range for a batch is a planning range and not a quota, and this is the wave that
 * tests whether that is true in practice. Seven candidates produced nothing, and each has a reason
 * recorded that a later wave can act on — which is a different artefact from seven silences.
 *
 * Norway earns its page because Kripos states its own position and names the national forensic
 * laboratory as one of its own departments. That is a FOURTH arrangement in this set: not an
 * institute beside the police (Netherlands, Germany), not a central body supporting other bodies
 * (Austria), not a territorial hierarchy inside one force (Italy), but a department of a national
 * unit that also holds prosecuting authority.
 *
 * ---------------------------------------------------------------------------
 * THE NORMALIZER FINDING, WHICH THE GUARD GOT RIGHT
 * ---------------------------------------------------------------------------
 * Both Norwegian pages have an EMPTY `<main>` element, with the real content rendered into
 * sibling regions. A `document`-mode evidence scope narrows to `<main>`, so it found nothing and
 * the observation came back `evidence-scope-missing` rather than quietly succeeding.
 *
 * That is the Wave 92 invariant doing exactly what it exists for: a scope that verifies nothing
 * must not report success. The source records use `body` mode, which is the honest description of
 * where their evidence actually lives, and the guards below pin that so a later edit back to
 * `document` fails loudly instead of silently watching an empty region.
 */

const forensicsOf = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'forensics')!;

const proseOf = (slug: string) =>
  forensicsOf(slug)
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

const uncertaintyOf = (slug: string) => (forensicsOf(slug).uncertainty ?? []).join(' ');

const CANDIDATES = [
  'belgium',
  'denmark',
  'finland',
  'norway',
  'switzerland',
  'france',
  'greece',
  'czechia',
] as const;

describe('Wave 109 — Norway, and only Norway, was published', () => {
  it('publishes Norway and leaves the other seven candidates deferred with reasons', () => {
    for (const slug of CANDIDATES) {
      const found = forensicsOf(slug);
      /*
       * WAVE 144 published Finland and Belgium in a recorded batch; a candidate in the batch
       * registry must be published, and every other must still be deferred with a reason.
       */
      if (slug === 'norway' || (PUBLISHED_FORENSICS as readonly string[]).includes(slug)) {
        expect(found.status, `${slug} forensics is not published`).toBe('published');
        continue;
      }
      expect(found.status, `${slug} forensics was published without being in the batch`).toBe(
        'draft',
      );
      expect(
        (found.deferredReason ?? '').length,
        `${slug} is deferred without a stated reason`,
      ).toBeGreaterThan(40);
    }
  });

  it('records why the seven produced nothing, so a later wave knows whether to retry', () => {
    /*
     * The declines are evidence and belong in the record. Recording "not researched" for a
     * candidate that was researched and refused would make the next wave repeat the work.
     */
    const record = readFileSync('tests/content/wave74-forensics.test.ts', 'utf8');
    expect(record, 'the batch-six reasoning is gone').toMatch(/Batch six/);
    for (const [country, pattern] of [
      ['belgium', /BELGIUM: the forensic institute refuses an automated request/],
      ['greece', /GREECE: as above/],
      [
        'finland',
        /FINLAND: reachable, and its official English site index contains no forensic page/,
      ],
      ['czechia', /CZECHIA:[\s\S]{0,160}archived copy/],
      ['the guessed-path trap', /returned HTTP 200 while serving an empty shell/],
      ['denmark and switzerland', /NOT EXHAUSTED/],
      ['france', /FRANCE: refused on the same ground/],
    ] as const) {
      expect(record, `the reason for ${country} is no longer recorded`).toMatch(pattern);
    }
  });

  it('says why Norway is a different arrangement from the four already published', () => {
    expect(
      readFileSync('tests/content/wave74-forensics.test.ts', 'utf8'),
      'the reason Norway earns a page is no longer stated',
    ).toMatch(/DEPARTMENT of a national police unit rather than an institute/);
  });
});

describe('Wave 109 — the Norwegian module says what the pages say', () => {
  it('states the unit’s position and its prosecuting authority', () => {
    const prose = proseOf('norway');
    expect(prose, 'the unit’s own description is gone').toContain(
      'den nasjonale enhet for bekjempelse av organisert og annen alvorlig kriminalitet',
    );
    expect(prose, 'the prosecuting-authority date is gone').toContain(
      'fikk påtalemyndighet i 2005',
    );
    expect(prose, 'the subordination to the directorate is gone').toContain(
      'underlagt Politidirektoratet',
    );
  });

  it('establishes the laboratory as a department, bound to the page that lists departments', () => {
    /*
     * Two different pages carry two different facts, and the departmental listing is the one that
     * settles "institute or department". Binding it to the wrong source would be one surface
     * vouching for another.
     */
    const text = proseOf('norway');
    expect(text, 'the departmental name is gone').toContain(
      'Nasjonalt kriminalteknisk laboratorium (NKL)',
    );
    expect(text, 'the page no longer says it is a department inside the unit').toMatch(
      /DEPARTMENT INSIDE the national criminal investigation unit/,
    );
    const source = getSource('no-kripos-hovedarbeidsomrader')!;
    expect(source.note!, 'the source no longer supports the departmental finding').toMatch(
      /NATIONAL FORENSIC LABORATORY IS A DEPARTMENT OF THE UNIT/,
    );
  });

  it('does not publish the staffing figure or the leadership it read', () => {
    /*
     * The same rule already applied to the Austrian federal office. Both are on the page; neither
     * is a structural fact this platform needs, and a staffing number goes stale silently.
     */
    const prose = proseOf('norway');
    expect(prose, 'a staffing figure reached the page').not.toMatch(/750|ansatte/);
    expect(uncertaintyOf('norway'), 'the page no longer says what it withheld').toMatch(
      /staffing figure and names its leadership\. Neither is published here/,
    );
  });

  it('declines forensic medicine rather than assuming it', () => {
    /*
     * The specific gap a reader would otherwise fill in themselves. "National forensic laboratory"
     * does not mean medico-legal work, and neither page read mentions it.
     */
    expect(proseOf('norway'), 'the page no longer separates medico-legal work').toMatch(
      /a medico-legal service is a different thing from a police forensic laboratory/,
    );
    expect(uncertaintyOf('norway'), 'the forensic-medicine limit is gone').toMatch(
      /FORENSIC MEDICINE IS NOT DESCRIBED/,
    );
  });

  it('claims nothing about technique or about evidence in a case', () => {
    const all = `${proseOf('norway')} ${uncertaintyOf('norway')}`;
    expect(all, 'the technique boundary is gone').toMatch(
      /what a forensic technique can establish/i,
    );
    const lower = all.toLowerCase();
    for (const claim of [
      'is reliable',
      'can prove',
      'state-of-the-art',
      'world-class',
      'accurate',
    ]) {
      expect(lower, `the page has started evaluating forensic work: "${claim}"`).not.toContain(
        claim,
      );
    }
  });
});

describe('Wave 109 — the evidence scope describes where the evidence actually is', () => {
  it.each(['no-kripos-om-oss', 'no-kripos-hovedarbeidsomrader'])(
    '%s scopes to the body, because its main element is empty',
    (id) => {
      /*
       * Not a preference. Both pages render their content outside `<main>`, so a document-mode
       * scope watches an empty region — and the Wave 92 invariant means such a scope reports
       * having verified nothing rather than reporting success. `body` is the true description.
       */
      const source = getSource(id)!;
      expect(
        source.evidenceScope?.mode,
        `${id} scopes to a region its evidence is not in`,
      ).toBe('body');
      expect(
        (source.evidenceScope?.anchors ?? []).length,
        `${id} declares a scope with no anchors, which verifies nothing`,
      ).toBeGreaterThan(0);
    },
  );

  it.each(['no-kripos-om-oss', 'no-kripos-hovedarbeidsomrader'])(
    '%s was read rather than probed',
    (id) => {
      const source = getSource(id)!;
      expect(source.verificationMethod, `${id} was not read`).toBe('content-confirmed');
      expect(source.retrievalRoute, `${id} does not record how it was retrieved`).toBe(
        'automated',
      );
    },
  );

  it('the module cites both pages, and each carries a different fact', () => {
    const cited = forensicsOf('norway').sources;
    expect(cited).toContain('no-kripos-om-oss');
    expect(cited).toContain('no-kripos-hovedarbeidsomrader');
    expect(
      getSource('no-kripos-om-oss')!.note!,
      'the position source has started carrying the departmental finding too',
    ).toMatch(/Establishes nothing about the unit’s internal departments/);
  });
});

describe('Wave 109 — the forensics set grew by exactly one', () => {
  it('the published set is the five batches plus Norway', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'forensics' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(published, 'norway is missing from the published forensics set').toContain('norway');
    /*
     * WAVE 151 published Czechia (batch eight) and WAVE 154 Denmark (batch nine), each in its own
     * recorded batch, so both left this list.
     */
    for (const slug of ['switzerland', 'france', 'greece']) {
      expect(published, `${slug} entered the set without a batch`).not.toContain(slug);
    }
    expect([...published].sort(), 'the published set is not the batch registry').toEqual(
      [...PUBLISHED_FORENSICS].sort(),
    );
  });
});
