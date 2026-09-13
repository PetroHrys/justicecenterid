import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getGuide } from '@/content/guides';
import { getSource } from '@/content/sources';
import { INSTITUTION_TYPES } from '@/content/institutions';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { ROUTED_HERITAGE_INSTITUTIONS } from '@/content/heritage-institutions';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import type { Block } from '@/content/types';

/**
 * Wave 43: police education, and the second refusal to build a training-institution directory.
 *
 * ---------------------------------------------------------------------------
 * THE RISK IN A WAVE THAT DECLINES ITS OWN BRIEF
 * ---------------------------------------------------------------------------
 * Wave 43 was briefed to publish 50–100 verified training institutions and published none,
 * because three met the standard. A wave that declines has two failure modes of its own:
 *
 *   1. The decision quietly reverses later, and a directory appears with no threshold met.
 *      Guarded: no training-institution route family may exist, and the recorded threshold
 *      must still be in the architecture document.
 *
 *   2. The content it publishes instead over-claims to compensate. The degree-integrity guide
 *      is the whole deliverable, so it carries the weight of the wave — which is precisely
 *      when a "police academy is a university" slips in. Guarded below, hard.
 *
 * ---------------------------------------------------------------------------
 * DEGREE INTEGRITY IS THE SUBSTANCE
 * ---------------------------------------------------------------------------
 * Training institution ≠ degree-awarding institution. College ≠ university. Programme title ≠
 * academic degree. Every degree claim on the new page must be traceable to an institution
 * saying it about itself, and no two qualifications may be called equivalent.
 */

const GUIDE_SLUG = 'does-police-training-lead-to-a-degree';

function guideText(slug: string): string {
  const guide = getGuide(slug);
  if (!guide) return '';
  const blocks: Block[] = [
    ...guide.definition,
    ...guide.whyItExists,
    ...guide.howItWorks,
    ...guide.variation,
    ...guide.rightsAndAccountability,
    ...(guide.furtherReading ?? []),
  ];
  /*
   * A misconception's `claim` is the BELIEF being corrected, not an assertion of the page.
   * Including it made the university guard fail on "A police academy is a university." — a
   * sentence the page exists to refute. Only the `reality` half is asserted.
   */
  return [
    guide.summary,
    ...blocks.map((b) =>
      b.kind === 'paragraph' || b.kind === 'callout'
        ? b.text
        : b.kind === 'list'
          ? b.items.join(' ')
          : b.items.map((i) => `${i.term} ${i.description}`).join(' '),
    ),
    ...guide.misconceptions.map((m) => m.reality),
  ].join('\n');
}

/* ---------------------------------------------------------------------- */
/* The decision not to build stays taken                                   */
/* ---------------------------------------------------------------------- */

describe('Wave 43 — the training-institution family is still not built', () => {
  it('no training-institution route family exists', () => {
    const FORBIDDEN = [
      '/academies',
      '/training-institutions',
      '/police-academies',
      '/colleges',
    ];
    for (const prefix of FORBIDDEN) {
      const routes = PUBLIC_ROUTE_PATHS.filter(
        (p) => p === prefix || p.startsWith(`${prefix}/`),
      );
      expect(routes, `${prefix} exists without the threshold being met`).toEqual([]);
    }
  });

  it('the architecture document still records the threshold that would unblock it', () => {
    const path = 'docs/research/training-institution-architecture.md';
    expect(existsSync(path), 'the architecture decision has been deleted').toBe(true);
    const text = readFileSync(path, 'utf8');
    /*
     * BOTH statements of the threshold, not either. A mutation proof removed the Wave 43
     * restatement and the test passed on the Wave 35 original — an alternation that let half
     * the decision be deleted silently.
     */
    expect(text, 'the Wave 35 threshold').toMatch(
      /12 or more institutions are content-confirmed/i,
    );
    expect(text, 'the Wave 43 restatement').toMatch(/Twelve institutions, six systems/i);
    expect(text).toMatch(/Wave 43 addendum/);
  });

  it('/institutions is still a type taxonomy and has not become a directory', () => {
    for (const type of INSTITUTION_TYPES) {
      for (const field of ['officialUrl', 'operator', 'operatingStatus', 'degreeAwarding']) {
        expect(
          Object.prototype.hasOwnProperty.call(type, field),
          `${type.slug} has grown ${field}`,
        ).toBe(false);
      }
    }
  });

  it('no police institution or heritage entity has quietly become a training institution', () => {
    for (const record of [...ROUTED_POLICE_INSTITUTIONS, ...ROUTED_HERITAGE_INSTITUTIONS]) {
      for (const field of ['degreeAwarding', 'programmes', 'courses', 'tuition', 'intake']) {
        expect(
          Object.prototype.hasOwnProperty.call(record, field),
          `${record.slug} has grown ${field}`,
        ).toBe(false);
      }
    }
  });
});

/* ---------------------------------------------------------------------- */
/* Degree integrity                                                        */
/* ---------------------------------------------------------------------- */

describe('Wave 43 — degree claims are traceable and never equivalences', () => {
  it('the guide exists and rests on ten sources across six systems', () => {
    const guide = getGuide(GUIDE_SLUG);
    expect(guide, 'the degree guide must exist').toBeDefined();
    expect(guide!.sources.length).toBeGreaterThanOrEqual(10);
    const jurisdictions = new Set(
      guide!.sources.map((id) => getSource(id)?.jurisdiction).filter(Boolean),
    );
    expect(jurisdictions.size).toBeGreaterThanOrEqual(6);
  });

  it('every source the guide cites was actually read', () => {
    for (const id of getGuide(GUIDE_SLUG)!.sources) {
      const source = getSource(id);
      expect(source, `unresolved source ${id}`).toBeDefined();
      expect(source!.verificationMethod, `${id} was not content-confirmed`).toBe(
        'content-confirmed',
      );
      expect(source!.volatility, `${id} is unclassified`).toBeDefined();
    }
  });

  it('no qualification is asserted to be equivalent to another', () => {
    /*
     * The failure this page is one careless sentence from: a Finnish bachelor, a Norwegian
     * bachelor, a Berlin B.A. and an English Level 6 degree lined up as the same thing. No
     * national qualifications framework was consulted, so no equivalence may be stated.
     */
    const EQUIVALENCE =
      /\b(?:equivalent to|the same (?:degree|qualification|level) as|corresponds to|equates to|comparable to)\b/i;
    const DENIAL = /\b(?:no|not|never|nothing|none|cannot|does not|do not|rather than)\b/i;
    for (const sentence of guideText(GUIDE_SLUG).split(/(?<=[.!?])\s+|\n+/)) {
      if (DENIAL.test(sentence)) continue;
      expect(EQUIVALENCE.test(sentence), `the guide asserts an equivalence: ${sentence}`).toBe(
        false,
      );
    }
  });

  it('no institution is called a university unless it calls itself one', () => {
    /*
     * College ≠ university. Finland's institution IS a university of applied sciences and says
     * so on its own page; nothing else on the guide may be described that way.
     */
    const text = guideText(GUIDE_SLUG);
    const universityClaims = [
      ...text.matchAll(/([A-ZÅÄÖØÆ][\w√°-ÿ' -]{2,40}) is a university/g),
    ];
    for (const match of universityClaims) {
      expect(
        /Police University College|Poliisiammattikorkeakoulu/i.test(match[1] ?? ''),
        `the guide calls ${match[1]} a university`,
      ).toBe(true);
    }
    expect(getSource('fi-polamk-in-brief')!.note).toMatch(/UNIVERSITY OF APPLIED SCIENCES/i);
  });

  it('the England and Wales case is stated as an output, not an entry requirement', () => {
    const text = guideText(GUIDE_SLUG);
    expect(text).toMatch(/OUTPUT of training/);
    expect(text).toMatch(/You don’t need a degree to join the police/);
  });

  it('no tuition fee, acceptance rate or class size appears', () => {
    const FIGURES =
      /\b(?:tuition|acceptance rate|admission rate|class size|\d+\s*%\s*(?:accepted|admitted)|[£$€]\s?\d)/i;
    expect(
      FIGURES.test(guideText(GUIDE_SLUG)),
      'the guide publishes an institutional figure',
    ).toBe(false);
  });

  it('no institution is ranked, rated or recommended', () => {
    const RANKING =
      /\b(?:the best|top \d|leading|world[- ]class|highest[- ]rated|better than|superior to|recommend(?:ed|s)?)\b/i;
    const DENIAL = /\b(?:no|not|never|nothing|none|cannot|does not|do not)\b/i;
    for (const sentence of guideText(GUIDE_SLUG).split(/(?<=[.!?])\s+|\n+/)) {
      if (DENIAL.test(sentence)) continue;
      expect(RANKING.test(sentence), `the guide ranks an institution: ${sentence}`).toBe(false);
    }
  });

  it('no job or salary outcome is promised', () => {
    const PROMISE =
      /\b(?:guaranteed (?:a )?job|job guarantee|you will be (?:hired|employed)|leads to employment|starting salary)\b/i;
    expect(PROMISE.test(guideText(GUIDE_SLUG)), 'the guide promises an outcome').toBe(false);
  });

  it('the guide states its own limits, including the two single-Land cases', () => {
    const guide = getGuide(GUIDE_SLUG)!;
    const limits = (guide.uncertainty ?? []).join(' ');
    expect(limits).toMatch(/German Länder/);
    expect(limits).toMatch(/NOT established|not established/i);
    expect(limits).toMatch(/no two of these are asserted to be equivalent/i);
  });
});

/* ---------------------------------------------------------------------- */
/* Freshness and integrity                                                 */
/* ---------------------------------------------------------------------- */

describe('Wave 43 — education sources are maintainable and intact', () => {
  it('the Finnish sources carry volatility and health', () => {
    for (const id of ['fi-polamk-in-brief', 'fi-polamk-bachelor']) {
      const source = getSource(id);
      expect(source, `${id} missing`).toBeDefined();
      expect(source!.volatility).toBeDefined();
      expect(source!.health).toBe('healthy');
      expect(source!.accessedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('a degree programme is classified procedural, not structural', () => {
    /*
     * What an institution IS changes when a statute changes. What a programme awards changes
     * with a curriculum cycle. Classifying the degree page as structural would give it a
     * three-year window and let a changed curriculum sit unreviewed.
     */
    expect(getSource('fi-polamk-bachelor')!.volatility).toBe('procedural');
    expect(getSource('fi-polamk-in-brief')!.volatility).toBe('structural');
  });

  it('no education source or guide text carries control characters or mojibake', () => {
    const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD]/;
    const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00E2\u0080|\u00C2[\u00A0-\u00BF]/;
    const text = [
      guideText(GUIDE_SLUG),
      getSource('fi-polamk-in-brief')!.note ?? '',
      getSource('fi-polamk-bachelor')!.note ?? '',
    ].join('\n');
    expect(CONTROL.test(text), 'a control character reached the education corpus').toBe(false);
    expect(MOJIBAKE.test(text), 'mojibake reached the education corpus').toBe(false);
  });

  it('international institution names survive intact', () => {
    const text = [
      guideText(GUIDE_SLUG),
      getSource('fi-polamk-in-brief')!.note ?? '',
      getSource('fi-polamk-in-brief')!.publisher,
    ].join('\n');
    expect(text).toMatch(/Poliisiammattikorkeakoulu/);
    expect(text).toMatch(/Politihøgskolen/);
    expect(text).toMatch(/Polizeimeisterin/);
  });

  it('the education commercial map exists, sells nothing, and keeps the two rejections', () => {
    const path = 'docs/research/education-commercial-opportunity-map-wave-43.md';
    expect(existsSync(path)).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/PAID VISIBILITY ≠ EDITORIAL RANKING/);
    expect(text).toMatch(/Sponsored profile enhancement[\s\S]{0,200}Reject/);
    expect(text).toMatch(/Education-provider advertising[\s\S]{0,200}Reject/);
    expect(text).toMatch(/leaked or reconstructed examination questions/i);
  });

  it('internal commercial strategy is never routed', () => {
    for (const path of PUBLIC_ROUTE_PATHS) {
      expect(path.startsWith('/docs'), `${path} exposes internal documents`).toBe(false);
    }
    expect(existsSync('out/docs')).toBe(false);
  });
});
