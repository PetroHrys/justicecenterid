import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { JURISDICTIONS } from '@/content/jurisdictions';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { REGION_BY_COUNTRY_CODE } from '@/content/countries';

/**
 * Wave 91 — Ukraine, and the route two declines had not looked for.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS ONE WORKED WHEN TWO DID NOT
 * ---------------------------------------------------------------------------
 * Ukraine presented exactly the same symptoms as the two countries declined immediately before it.
 * The Prosecutor General's Office answers 403. The National Police returned 404 to the path tried.
 * The legislation portal renders client-side and says the text "is being formatted".
 *
 * It was published anyway, because what these pages needed was never those pages. Every institution
 * here is described from the Act that constitutes it, and the portal serves every Act through a
 * `/print` route. That is the third national portal in this programme found to have a static route
 * behind a rendered front, and the first where somebody looked before writing the country off.
 *
 * ---------------------------------------------------------------------------
 * WHAT THE GUARDS HOLD
 * ---------------------------------------------------------------------------
 * The statutory facts each page turns on; the admissions that make a statute-only dossier honest;
 * and the two silences that are deliberate — no figure, and nothing about the war.
 */

const ua = () => getDossier('ukraine')!;
const moduleOf = (id: string) => ua().modules.find((m) => m.moduleId === id)!;

const proseOf = (id: string) => {
  const found = moduleOf(id) as unknown as {
    summary?: string;
    uncertainty?: string[];
    blocks: unknown[];
  };
  /*
   * Titles included. A callout's title is the first thing a reader sees and often carries the
   * whole admission — "This page does not list the investigating bodies" is a title, and a guard
   * that walked only `text` could not see it. A helper that misses a rendered surface produces
   * guards that pass while the page says something else.
   */
  const textOf = (b: unknown) => {
    if (!b || typeof b !== 'object') return '';
    const title = 'title' in b ? String((b as { title: unknown }).title) : '';
    const body = 'text' in b ? String((b as { text: unknown }).text) : '';
    return `${title} ${body}`;
  };
  const itemsOf = (b: unknown) =>
    b && typeof b === 'object' && 'items' in b
      ? ((b as { items: Array<{ term: string; description: string }> }).items ?? []).map(
          (i) => `${i.term} ${i.description}`,
        )
      : [];
  return [
    found.summary ?? '',
    ...(found.uncertainty ?? []),
    ...found.blocks.flatMap((b) => [textOf(b), ...itemsOf(b)]),
  ].join(' ');
};

const allProse = () =>
  ua()
    .modules.map((m) => proseOf(m.moduleId))
    .join(' ');

const PUBLISHED = [
  'justice-system',
  'courts',
  'law-enforcement',
  'prosecution',
  'investigations',
  'corrections',
  'sources',
];

describe('Wave 91 — Ukraine is published as a state, on its own statutes', () => {
  it('publishes the seven core modules, each routed', () => {
    for (const id of PUBLISHED) {
      const found = moduleOf(id);
      expect(found.status, `${id} is not published`).toBe('published');
      expect(found.review, `${id} is routed without being fact-checked`).toBe('fact-checked');
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/ukraine/${id}`);
    }
  });

  it('is a country, in Europe, with every justice function its own', () => {
    const jurisdiction = JURISDICTIONS.find((j) => j.id === 'ua');
    expect(jurisdiction, 'the Ukraine jurisdiction record is gone').toBeDefined();
    expect(jurisdiction!.level).toBe('country');
    for (const scope of [
      'legalSystemScope',
      'policingScope',
      'courtScope',
      'prosecutionScope',
      'correctionalScope',
    ] as const) {
      expect(jurisdiction![scope], `${scope} is no longer the state's own`).toBe('own');
    }
    expect(REGION_BY_COUNTRY_CODE.UA, 'Ukraine has no region, so the hub cannot place it').toBe(
      'Europe',
    );
  });

  it('every source was read directly, from the route that works', () => {
    for (const id of ua().modules.flatMap((m) => m.sources)) {
      const source = getSource(id);
      expect(source, `${id} does not exist`).toBeDefined();
      expect(source!.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(
        source!.authoritativeLanguage,
        `${id} does not record its authoritative language`,
      ).toBe('uk');
    }
  });

  it('appears in the prosecution comparison and links forward to it', () => {
    const row = PROSECUTION_STRUCTURES.find((r) => r.countrySlug === 'ukraine');
    expect(
      row,
      'Ukraine publishes a prosecution page and is missing from the comparison',
    ).toBeDefined();
    expect(
      proseOf('prosecution'),
      'the prosecution page does not link to the comparison it appears in',
    ).toContain('/comparisons/who-prosecutes');
  });
});

describe('Wave 91 — the statutory facts each page turns on', () => {
  it('keeps the three levels and the single Supreme Court', () => {
    /*
     * One court at the top of the whole system is not the arrangement everywhere here. Several
     * systems on this platform have separate supreme jurisdictions, and reading one pattern onto
     * the other is the commonest way to get a court system wrong.
     */
    const prose = proseOf('courts');
    expect(prose, 'the three levels are gone').toMatch(
      /місцеві суди; 2\) апеляційні суди; 3\) Верховний Суд/,
    );
    expect(prose, 'the Supreme Court’s own statement of its position is gone').toMatch(
      /найвищий суд у системі судоустрою України/,
    );
  });

  it('keeps all four prosecution functions, not just the charging one', () => {
    /*
     * Two of the four are not prosecution at all — supervision of the bodies that investigate, and
     * supervision of the execution of sentences. A page carrying only the charging function would
     * describe a different institution, and that is the single likeliest way this page could go
     * wrong while every sentence on it stayed true.
     */
    const prose = proseOf('prosecution');
    expect(prose, 'the charging function is gone').toMatch(
      /підтримання державного обвинувачення в суді/,
    );
    expect(prose, 'supervision of investigation is gone').toMatch(
      /нагляд за додержанням законів органами, що провадять/,
    );
    expect(prose, 'supervision of sentence execution is gone').toMatch(
      /при виконанні судових рішень у кримінальних справах/,
    );
    expect(prose, 'the single-system statement is gone').toMatch(/становить єдину систему/);
  });

  it('keeps the police as a central executive body providing a service', () => {
    const prose = proseOf('law-enforcement');
    expect(prose, 'the placement inside the executive is gone').toMatch(
      /центральний орган виконавчої влади/,
    );
    expect(prose, 'the service framing is gone').toMatch(/надання поліцейських послуг/);
  });

  it('keeps what the investigative bureau is defined by', () => {
    /*
     * Its jurisdiction is drawn by WHO committed the offence rather than by what the offence is —
     * judges and law-enforcement employees among them. Leaving those cases with the ordinary police
     * is the arrangement in many systems here; a separate body for them is a deliberate alternative.
     */
    expect(
      proseOf('investigations'),
      'who the bureau is constituted to investigate is gone',
    ).toMatch(/суддями та працівниками правоохоронних органів/);
  });

  it('keeps custody and probation under one authority', () => {
    expect(proseOf('corrections'), 'the single policy authority is gone').toMatch(
      /уповноважені органи з питань пробації/,
    );
  });
});

describe('Wave 91 — the admissions that make a statute-only dossier honest', () => {
  it('says the pages describe statutes rather than operation', () => {
    /*
     * Checked across the dossier's own surfaces as well as the modules'. The admission is made at
     * the top of the dossier and in the justice-system scope callout, and a guard that read only
     * module prose missed the dossier-level one — which is the first thing a reader sees.
     */
    const dossier = ua();
    const surfaces = [
      ...(dossier.uncertainty ?? []),
      ...(dossier.blocks ?? []).map((b) => ('text' in b ? (b as { text: string }).text : '')),
      allProse(),
    ].join(' ');
    expect(surfaces, 'the statutes-not-operation admission is gone').toMatch(
      /describe what Ukrainian statutes constitute|statutes, not operation|what each body is and what it is for/i,
    );
  });

  it('names both institutions that declined, on the pages that depend on them', () => {
    /*
     * A page resting on a statute because the institution would not answer has to say which, or a
     * reader takes the absence of the institution's own voice for an editorial choice.
     */
    expect(
      proseOf('prosecution'),
      'the prosecution page hides why it rests on statute',
    ).toMatch(/answers HTTP 403/);
    expect(proseOf('law-enforcement'), 'the police page hides why it rests on statute').toMatch(
      /returned 404/,
    );
    expect(allProse(), 'the refusal to bypass is gone').toMatch(
      /No bot protection was bypassed/,
    );
  });

  it('does not claim the investigating bodies it could not read', () => {
    /*
     * Article 38 of the Criminal Procedure Code lists them and the reading was truncated before it.
     * The page names only bodies established from their own constituting statutes and says the list
     * is not established — which is the difference between a gap and an invention.
     */
    const prose = proseOf('investigations');
    expect(prose, 'the page stopped saying it does not list the investigating bodies').toMatch(
      /does not list the investigating bodies/i,
    );
    expect(prose, 'the page stopped saying why the list is unestablished').toMatch(
      /truncated before/i,
    );
    expect(
      getSource('ua-cpc-4651-prosecutor')!.note,
      'the source record stopped recording the truncation',
    ).toMatch(/truncated before Art\. 38/);
  });

  it('publishes no figure anywhere', () => {
    const prose = allProse();
    for (const figure of [
      /\b\d[\d,]*\s*(?:prisoners|people in custody|officers|staff|courts|judges)\b/i,
      /\bprison population\b(?!\s*,\s*capacity)/i,
      /\b\d[\d,]*\s*(?:cases|complaints)\s+(?:were|are)\b/i,
    ]) {
      expect(figure.test(prose), `Ukraine publishes a figure: ${figure}`).toBe(false);
    }
  });

  it('says plainly that it does not cover the war', () => {
    /*
     * The most consequential silence on these pages. A dossier describing Ukrainian institutions as
     * though nothing had happened to them would mislead by omission; one that says it does not
     * cover the subject leaves a reader knowing exactly what they have not been told.
     */
    const prose = allProse();
    expect(prose, 'the statement that the war is not covered is gone').toMatch(
      /effect of the war|during the war/i,
    );
    expect(
      (ua().uncertainty ?? []).join(' '),
      'the dossier-level statement about the war is gone',
    ).toMatch(/not approximated here|needs sources of a kind this platform has not gathered/i);
  });

  it('claims no constitutional footing it did not read', () => {
    /*
     * The Constitution was not read. A page that cited it — or inferred from a statute's reference
     * to it — would be resting on a document nobody opened.
     */
    expect(
      (ua().uncertainty ?? []).join(' '),
      'the admission about the Constitution is gone',
    ).toMatch(/Constitution was not read/i);
    for (const id of ua().modules.flatMap((m) => m.sources)) {
      expect(
        id,
        'a Ukrainian page cites a constitution source that was never read',
      ).not.toMatch(/ua-constitution/);
    }
  });

  it('every deferred module says why, at length', () => {
    for (const found of ua().modules) {
      if (found.status === 'published') continue;
      const reason = (found as { deferredReason?: string }).deferredReason ?? '';
      expect(reason.length, `${found.moduleId} defers without saying why`).toBeGreaterThan(200);
      expect(found.blocks, `${found.moduleId} is deferred but carries blocks`).toEqual([]);
      expect(PUBLIC_ROUTE_PATHS).not.toContain(`/countries/ukraine/${found.moduleId}`);
    }
  });
});
