import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 99 — the three Australian Acts, read; and the category error they prevent.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAVE 95 LEFT
 * ---------------------------------------------------------------------------
 * The Australian border page named the Customs Act 1901, the Migration Act 1958 and the Maritime
 * Powers Act 2013 as the source of the Border Force's powers, and said plainly that none had been
 * read. That was the largest named gap on the page.
 *
 * ---------------------------------------------------------------------------
 * WHAT READING THEM ACTUALLY SHOWED
 * ---------------------------------------------------------------------------
 * Not what a reader would guess. **None of the three defines its actor as a member of the
 * Australian Border Force.**
 *
 *   Maritime Powers Act s. 104(1)   Defence members · officers of Customs · AFP members ·
 *                                   ministerial appointees
 *   Customs Act s. 4(1)             the Secretary · the ABF Commissioner (named expressly) ·
 *                                   an APS employee in the Department · authorised persons
 *   Migration Act s. 5(1)           an officer of the Department · a Customs Act officer ·
 *                                   an AFP protective service officer
 *
 * The Force's own Act says its Commissioner and its public servants are able to exercise powers
 * under these laws. The laws draw departmental and office-based categories. The sets overlap and
 * are not the same, and a page that treated them as synonyms would be asserting something no
 * statute says.
 *
 * ---------------------------------------------------------------------------
 * THE LINE THAT MUST NOT MOVE
 * ---------------------------------------------------------------------------
 * Reading a statute establishes who may act. It does not establish what the power is, whether a
 * particular person is authorised, or what happens in practice. Every guard below exists to keep
 * those four apart.
 */

const ACTS = [
  'au-customs-act-1901-officer',
  'au-migration-act-1958-officer',
  'au-maritime-powers-act-2013-s104',
] as const;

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

describe('Wave 99 — each Act read through a traceable official route', () => {
  it('cites all three, each content-confirmed', () => {
    for (const id of ACTS) {
      expect(border().sources, `${id} is no longer cited`).toContain(id);
      const source = getSource(id)!;
      expect(source.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(source.jurisdiction).toBe('AU');
      expect(source.type).toBe('legislation');
    }
  });

  it('points at the static document, not the rendered shell', () => {
    /*
     * `/latest/text` serves an Angular shell: a table of contents and no provisions. A record
     * pointing there would name a URL that cannot support the quotation beside it.
     */
    for (const id of ACTS) {
      const url = getSource(id)!.url ?? '';
      expect(url, `${id} no longer points at the static EPUB document`).toMatch(
        /\/text\/original\/epub\/OEBPS\//,
      );
      expect(url, `${id} points at the rendered shell`).not.toMatch(/\/latest\/text/);
    }
  });

  it('records the compilation it was read from, not just "latest"', () => {
    /*
     * `/latest` is a moving target. A citation that says "the latest compilation" is a citation to
     * a different document next month, and the quotation beside it silently stops being checkable.
     */
    for (const id of ACTS) {
      const title = getSource(id)!.title;
      expect(title, `${id} does not name its compilation`).toMatch(/compilation C\d{4}C\d{5}/);
      expect(title, `${id} does not date its compilation`).toMatch(/\d{1,2} \w+ \d{4}/);
      /* And the dated path in the URL agrees with a dated compilation rather than with /latest/. */
      expect(getSource(id)!.url ?? '', `${id} uses an undated path`).toMatch(
        /\/\d{4}-\d{2}-\d{2}\/\d{4}-\d{2}-\d{2}\//,
      );
    }
  });
});

describe('Wave 99 — the statutory actors, kept distinct', () => {
  it('keeps the maritime officer list exactly as the Act draws it', () => {
    /*
     * The list is the finding. Dropping any limb — especially the Defence and AFP ones — would turn
     * a shared category into a Border Force one, which is the error this wave exists to prevent.
     */
    const prose = surfaces().prose;
    expect(prose, 'the maritime officer list is gone').toMatch(
      /Each of the following is a maritime officer/,
    );
    for (const [label, pattern] of [
      ['the Defence limb', /member of the Australian Defence Force/],
      ['the Customs limb', /officer of Customs \(within the meaning of the Customs Act 1901\)/],
      ['the AFP limb', /member or special member of the Australian Federal Police/],
      ['the ministerial limb', /appointed as a maritime officer by the Minister/],
    ] as const) {
      expect(prose, `${label} is gone from the maritime officer list`).toMatch(pattern);
    }
  });

  it('says plainly that the Border Force is not on that list', () => {
    /*
     * The half a reader needs. Quoting the list without saying what is absent leaves them to
     * notice it, and most will not.
     */
    expect(surfaces().prose, 'the page stopped saying the Force is not on the list').toMatch(
      /The Border Force is not on that list/i,
    );
    expect(surfaces().prose, 'the page stopped saying how the connection runs').toMatch(
      /connection runs through limb \(b\)/i,
    );
  });

  it('keeps the Customs Act category departmental rather than Force-based', () => {
    const prose = surfaces().prose;
    expect(prose, 'the ABF Commissioner limb is gone').toMatch(
      /Australian Border Force Commissioner/,
    );
    expect(prose, 'the departmental limb is gone').toMatch(/APS employee in the Department/);
    expect(
      getSource('au-customs-act-1901-officer')!.note,
      'the record stopped saying the category is not co-extensive with the Force',
    ).toMatch(/not co-extensive with it/i);
  });

  it('keeps the Migration Act category and its ministerial exclusions', () => {
    const prose = surfaces().prose;
    expect(prose, 'the Migration Act category is gone').toMatch(
      /officer of the Department, a person who is an officer for the purposes of the Customs Act, or an AFP protective service officer/i,
    );
    expect(prose, 'the ministerial exclusion power is gone').toMatch(
      /Minister able to exclude named people/i,
    );
  });

  it('never equates the statutory terms with membership of the Force', () => {
    /*
     * The brief's caution, guarded as a forbidden sentence rather than trusted to authorial care.
     */
    const all = surfaces().all;
    for (const forbidden of [
      /every (?:member|officer) of the (?:Australian )?Border Force (?:may|can|holds)/i,
      /Border Force (?:members|officers) are (?:maritime officers|officers of Customs)/i,
      /"?officer of Customs"? means a member of the/i,
      /all Border Force personnel/i,
    ]) {
      expect(
        forbidden.test(all),
        `the page equates the Force with a statutory term: ${forbidden}`,
      ).toBe(false);
    }
    expect(all, 'the page stopped saying the sets are not the same').toMatch(
      /overlap and are not the same/i,
    );
  });

  it('keeps the limits on what an appointment carries', () => {
    /*
     * Section 104(2)-(3): an appointment may be for one specified law and "may limit the exercise
     * of powers". Without it, "is a maritime officer" reads as "holds every maritime power".
     */
    expect(surfaces().prose, 'the appointment limits are gone').toMatch(
      /may limit the exercise of powers by the person as a maritime officer/,
    );
  });

  it('keeps the clearance-by-system finding', () => {
    /*
     * "clearance authority means: (a) a clearance officer; or (b) an authorised system." An
     * institutional fact about who — or what — performs immigration clearance, stated by statute
     * and by no agency page.
     *
     * WAVE 107 ANSWERED TWO OF THE THREE QUESTIONS this guard used to require the page to decline.
     * The Act does say what an authorised system is and who authorises one, so requiring the page
     * to say those were "not researched" would now require it to be wrong. The third question —
     * how such a system operates — is still declined, and the bound that replaced the old phrase
     * is the one that actually protects a reader: the Act creates a POWER, and a power is not
     * evidence that anything exists. That bound is asserted here and in wave107, so this file
     * keeps its own reason for existing.
     */
    const prose = surfaces().prose;
    expect(prose, 'the authorised-system limb is gone').toMatch(/an authorised system/);
    expect(prose, 'the page stopped bounding what it knows about that system').toMatch(
      /does NOT establish that any system has been authorised/,
    );
  });
});

describe('Wave 99 — reading a statute is not describing a power', () => {
  it('still refuses to say what any power is', () => {
    const { uncertainty } = surfaces();
    expect(uncertainty, 'the page stopped saying the powers are unestablished').toMatch(
      /what the powers under those three acts are is still not established/i,
    );
  });

  it('does not claim any individual is authorised', () => {
    /*
     * Paragraphs (d) and (f) of the Customs Act definition, and s. 104(1)(d) of the Maritime
     * Powers Act, all turn on an authorisation or appointment that no statute settles. Saying who
     * holds one would be an assertion about a person.
     */
    expect(surfaces().uncertainty, 'the caveat on individual authorisation is gone').toMatch(
      /matter of individual authorisation that no statute settles/i,
    );
  });

  it('introduces no operational advice and no figure', () => {
    const all = surfaces().all;
    for (const forbidden of [
      /you (?:must|should|will need|may be)/i,
      /how to (?:cross|declare|clear|apply)/i,
      /officers (?:usually|typically|often|will)/i,
      /*
       * One intervening word allowed. A mutation published "3,400 vessel interceptions" and a
       * pattern requiring the noun immediately after the digits did not see it — the number was
       * followed by "vessel" and the counted noun came next. Figures are written that way far more
       * often than not.
       */
      /\b\d[\d,]{2,}\s*(?:\w+\s+)?(?:officers?|vessels?|interceptions?|clearances?|arrivals?|staff)\b/i,
    ]) {
      expect(forbidden.test(all), `Wave 99 introduced ${forbidden}`).toBe(false);
    }
  });

  it('keeps the source notes bounded to who, not what', () => {
    for (const id of ACTS) {
      const note = getSource(id)!.note ?? '';
      expect(note, `${id} stopped bounding its scope`).toMatch(/Establishes nothing about/);
      expect(
        /this (?:Act|section) (?:allows|permits) officers to (?:search|detain|arrest)/i.test(
          note,
        ),
        `${id} drifted into describing a power`,
      ).toBe(false);
    }
  });

  it('keeps the warning that "officer" is defined more than once', () => {
    /*
     * The Migration Act defines "officer" separately for Environment Protection and Biodiversity
     * Conservation Act purposes, and a search for the word finds that one first. It is recorded
     * because the next person reading this Act will hit it too.
     */
    expect(
      getSource('au-migration-act-1958-officer')!.note,
      'the caution about the other "officer" definition is gone',
    ).toMatch(/Environment Protection and Biodiversity Conservation Act/);
  });
});
