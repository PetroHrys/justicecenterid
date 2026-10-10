import { describe, expect, it } from 'vitest';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { ROUTED_HERITAGE_INSTITUTIONS } from '@/content/heritage-institutions';
import { ROUTED_RANK_SYSTEMS } from '@/content/rank-systems';
import { POLICING_STRUCTURES, getPolicingStructure } from '@/content/policing-structures';
import { getSource } from '@/content/sources';
import { reviewPriority } from '@/content/freshness';
import { POLICING_STRUCTURE_QUESTIONS } from '@/content/types';

/**
 * Wave 42: institution scale, under the Wave 41 freshness architecture.
 *
 * ---------------------------------------------------------------------------
 * WHAT CHANGED, AND WHAT THE NEW RISK IS
 * ---------------------------------------------------------------------------
 * Wave 36 built the institution family and its guards; those still run and are not repeated
 * here. What Wave 42 adds is SCALE plus MAINTAINABILITY, and the risks are different:
 *
 *   1. An entity layer that grows faster than it can be re-verified. Every source behind every
 *      institution, rank system and heritage entity must now carry a volatility class, so the
 *      review queue covers the whole entity graph rather than recruitment alone.
 *
 *   2. Scale outrunning source quality. A new institution in a system this platform has never
 *      researched at country level is defensible — an accurate page beats no page — but it has
 *      to be a decision, not a drift. Wave 40's explicit list of dossier-less entities is where
 *      that decision is recorded, and it is checked there.
 *
 *   3. Local facts leaking upward. Adding a Catalan force, a Norwegian traffic unit and a US
 *      state agency multiplies the chances that a subnational fact gets stated as a national
 *      one.
 */

const ALL_ENTITY_SOURCES = [
  ...ROUTED_POLICE_INSTITUTIONS.flatMap((i) => i.sources.map((id) => [i.slug, id] as const)),
  ...ROUTED_RANK_SYSTEMS.flatMap((r) => r.sources.map((id) => [r.slug, id] as const)),
  ...ROUTED_HERITAGE_INSTITUTIONS.flatMap((h) => h.sources.map((id) => [h.slug, id] as const)),
];

/*
 * Frozen as-of dates, so every tier assertion below is the same in 2026 and in 2036.
 *
 * MOVED by Wave 46, from 2026-09-13, and the move is the deliberate edit this kind of snapshot
 * is supposed to require. The source monitor found ch-fedpol and cz-police returning 404; both
 * were re-read and re-verified on 2026-09-17, which is AFTER the frozen date this file used —
 * so the "no future verification date" assertion below started reporting a real repair as a
 * data defect. The rule is unchanged; the snapshot moves with the corpus.
 */
/*
 * The instant the corpus is assessed at. Moved with the programme, deliberately, in the same
 * edit as `LAST_WORKING_DATE` in wave41-recruitment-freshness.test.ts — the two are the same
 * fact seen from two places, and letting them drift apart is how a source verified today starts
 * reading as "verified in the future".
 */
/*
 * ADVANCED IN WAVE 104. A queue closure re-read several entity sources and advanced their
 * verification dates; a source verified after the frozen as-of reads as "verification date is in
 * the future", which is a defect in the snapshot rather than in the data. The two-year horizon
 * moves with it so the "due at two years" assertion keeps measuring the same interval.
 */
/* Advanced to 2026-09-20 by Wave 125, which verified five Italian statutes that day. */
/*
 * Advanced to 2026-10-10 by Wave 146, which verified the Argentine decree renaming the security
 * ministry that day and cited it from four institution pages. Same date as LAST_WORKING_DATE.
 */
const AS_OF = { programme: '2026-10-10', twoYears: '2028-10-10' } as const;

describe('Wave 42 — the entity graph is maintainable', () => {
  it('every source behind every entity is classified for volatility', () => {
    const unclassified = ALL_ENTITY_SOURCES.filter(([, id]) => !getSource(id)?.volatility);
    expect(
      unclassified.map(([owner, id]) => `${owner} -> ${id}`),
      'entity sources with no volatility class cannot enter the review queue',
    ).toEqual([]);
  });

  it('institution facts are classified structural, not campaign', () => {
    /*
     * A campaign window is 60 days. Classifying who a police force is as campaign-volatile
     * would put the whole institution layer permanently overdue and train everyone to ignore
     * the queue — the exact failure the determinism rule exists to prevent, arrived at from
     * the other direction.
     */
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      for (const id of i.sources) {
        expect(
          getSource(id)!.volatility,
          `${i.slug} cites ${id} as campaign-volatile`,
        ).not.toBe('campaign');
      }
    }
  });

  it('the whole entity graph is in the queue and none of it is a data defect', () => {
    /*
     * Frozen as-of date. This asserts that every entity source produces a REAL tier rather
     * than falling through to `unclassified`, and that none carries a future or missing date.
     */
    for (const [owner, id] of ALL_ENTITY_SOURCES) {
      const assessment = reviewPriority(getSource(id)!, AS_OF.programme);
      expect(assessment.tier, `${owner} -> ${id}`).not.toBe('unclassified');
      expect(assessment.reason, `${owner} -> ${id}`).not.toMatch(/no verification date/);
      expect(assessment.reason, `${owner} -> ${id}`).not.toMatch(/in the future/);
    }
  });

  it('a structural source is still scheduled two years on, and a campaign source is not', () => {
    const structural = getSource('ee-politsei-piirivalveamet')!;
    expect(reviewPriority(structural, AS_OF.programme).tier).toBe('scheduled');
    expect(reviewPriority(structural, AS_OF.twoYears).tier).toBe('due');

    const campaign = getSource('ie-garda-eligibility-regulations')!;
    expect(reviewPriority(campaign, AS_OF.twoYears).tier).toBe('overdue');
  });
});

describe('Wave 42 — scale did not outrun source quality', () => {
  it('the corpus grew and stayed diverse', () => {
    expect(ROUTED_POLICE_INSTITUTIONS.length).toBeGreaterThanOrEqual(65);
    const systems = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.countryCode));
    expect(systems.size).toBeGreaterThanOrEqual(33);
    const families = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.family));
    expect(families.size).toBeGreaterThanOrEqual(11);
  });

  it('every institution added in Wave 42 rests on a source read this programme', () => {
    const WAVE_42 = [
      'mossos-desquadra',
      'rendorseg',
      'kripos',
      'okokrim',
      'utrykningspolitiet',
      'nasjonalt-id-senter',
      'new-york-state-police',
      'politsei-ja-piirivalveamet',
      'ravnateljstvo-policije',
    ];
    for (const slug of WAVE_42) {
      const institution = ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === slug);
      expect(institution, `${slug} is missing`).toBeDefined();
      expect(institution!.factsVerifiedOn).toBe('2026-09-13');
      /*
       * AT LEAST AS RECENT AS, not exactly on the day.
       *
       * This compared `accessedOn` to the exact date of the Wave 42 programme, and broke the first
       * time a later wave RE-READ one of these sources — Wave 104 read `hr-ravnateljstvo-policije`
       * during a queue closure and advanced its date. A guard that fails because evidence got
       * fresher is testing the wrong thing.
       *
       * The intent was that each institution cites something somebody actually read when the page
       * was written, and that survives: a date on or after the programme's is still a reading, and
       * an older one still fails.
       */
      const fresh = institution!.sources.filter(
        (id) => (getSource(id)?.accessedOn ?? '') >= '2026-09-13',
      );
      expect(fresh.length, `${slug} cites nothing read this programme`).toBeGreaterThan(0);
    }
  });

  it('every new institution in an uncovered system says the system is uncovered', () => {
    /*
     * Hungary, Estonia and Croatia have institution pages and no country dossier. Each page
     * has to say so, because a reader who finds a Hungarian police page on a platform full of
     * country dossiers will reasonably assume one exists.
     */
    for (const slug of ['rendorseg', 'politsei-ja-piirivalveamet', 'ravnateljstvo-policije']) {
      const institution = ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === slug)!;
      expect(institution.countrySlug, `${slug} claims a dossier`).toBeUndefined();
      expect(
        institution.uncertainty?.join(' '),
        `${slug} does not say its system is uncovered`,
      ).toMatch(/no country dossier/i);
    }
  });

  it('no institution claims a staffing, fleet or budget figure', () => {
    /*
     * Four of the nine sources added this wave publish staffing or volunteer numbers, and the
     * notes record that none is republished. This is where that would show.
     */
    const FIGURE =
      /\b\d[\d,.]*\s*(?:officers|staff|employees|personnel|volunteers|vehicles|visitors)\b/i;
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      const text = [i.summary, i.whatItIs, i.jurisdictionNote, ...i.responsibilities].join(
        '\n',
      );
      expect(FIGURE.test(text), `${i.slug} publishes a staffing or fleet figure`).toBe(false);
    }
  });
});

describe('Wave 42 — subnational facts stay subnational', () => {
  it('a regional or state force never describes itself as the national police', () => {
    const SUBNATIONAL = ['regional', 'state', 'provincial', 'municipal'];
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      if (!SUBNATIONAL.includes(i.level)) continue;
      const text = [i.summary, i.whatItIs, i.jurisdictionNote].join('\n').toLowerCase();
      expect(
        /\bthe national police (?:force|service) of\b/.test(text),
        `${i.slug} is ${i.level} but calls itself the national police`,
      ).toBe(false);
    }
  });

  it('the two Spanish autonomous forces are recorded as belonging to their communities', () => {
    for (const slug of ['mossos-desquadra', 'ertzaintza']) {
      const i = ROUTED_POLICE_INSTITUTIONS.find((x) => x.slug === slug)!;
      expect(i.level).toBe('regional');
      expect(i.oversightNote, `${slug} has no oversight note`).toBeDefined();
      expect(i.oversightNote!).not.toMatch(/Ministry of the Interior/i);
    }
  });

  it('a US state agency is never described as commanding other agencies', () => {
    for (const slug of ['new-york-state-police', 'california-highway-patrol']) {
      const i = ROUTED_POLICE_INSTITUTIONS.find((x) => x.slug === slug)!;
      const text = [i.summary, i.whatItIs, ...i.responsibilities].join('\n');
      /*
       * The -ing forms are matched too, and the stems are spelled out. A mutation proof wrote
       * "Supervising the municipal police of the state" into a responsibilities list — which
       * is written in gerunds — and walked past this guard TWICE: first because it matched
       * only third-person forms, then because `(?:supervise)(?:ing)?` cannot match
       * "supervising", the silent -e being dropped.
       */
      expect(
        /\b(?:command(?:s|ing)?|direct(?:s|ing)?|supervis(?:e|es|ing)|overse(?:e|es|eing)) (?:the )?(?:municipal|local|county|other) (?:police|agencies)\b/i.test(
          text,
        ),
        `${slug} claims command over other agencies`,
      ).toBe(false);
    }
  });

  it('every system with a published institution is in the comparison, or is knowingly absent', () => {
    /*
     * An institution page and a comparison row are the two halves of covering a system. A
     * system with an institution and no row has no cross-family home, which is the Wave 40
     * discovery failure recurring.
     */
    const compared = new Set(POLICING_STRUCTURES.map((s) => s.countryCode));
    const withInstitutions = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.countryCode));
    const missing = [...withInstitutions].filter((code) => !compared.has(code)).sort();
    expect(missing, 'systems with an institution but no comparison row').toEqual(['GB']);
  });
});

describe('Wave 42 — the comparison grew without loosening', () => {
  it('every row answers only what its source establishes', () => {
    /*
     * EVERY row, not the three Wave 42 happened to add. The rule — an asserted state cites a
     * source, and an `unknown` cites none — is about what a comparison cell is allowed to mean,
     * and it did not stop applying to Hungary, Estonia and Croatia's neighbours.
     *
     * A mutation gave Liechtenstein's `federalForce: unknown` a source and passed, because the
     * loop never looked at Liechtenstein. Wave 57 added eleven rows in one commit; a rule
     * scoped to a hardcoded list of three would have covered none of them.
     */
    expect(POLICING_STRUCTURES.length, 'there are no rows to check').toBeGreaterThan(20);
    for (const code of POLICING_STRUCTURES.map((s) => s.countryCode)) {
      const structure = getPolicingStructure(code);
      expect(structure, `${code} missing`).toBeDefined();
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = structure!.answers[question];
        if (answer.state === 'unknown') {
          expect(answer.sources, `${code}/${question} is unknown but cites a source`).toEqual(
            [],
          );
          continue;
        }
        expect(
          answer.sources.length,
          `${code}/${question} asserts ${answer.state} with no source`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('the new rows are stricter than the old ones, not looser', () => {
    /*
     * The three Wave 42 rows mark anything their sources do not say as `unknown`, including
     * "is it a unitary state". Several Wave 38 rows assert that from a national-police source.
     * The difference is recorded in the file, and this asserts the newer rows really are the
     * stricter ones rather than the comment being aspirational.
     */
    for (const code of ['HU', 'EE', 'HR']) {
      expect(getPolicingStructure(code)!.answers.federalForce.state).toBe('unknown');
    }
  });

  it('Estonia records the fact the five questions cannot express', () => {
    const ee = getPolicingStructure('EE')!;
    expect(ee.asymmetryNote, 'Estonia has no asymmetry note').toBeDefined();
    expect(ee.asymmetryNote!).toMatch(/cannot express|does not fit/i);
    expect(ee.asymmetryNote!).toMatch(/rescue/i);
  });

  it('every comparison row with institutions names ones that resolve', () => {
    for (const structure of POLICING_STRUCTURES) {
      for (const slug of structure.institutionSlugs ?? []) {
        expect(
          ROUTED_POLICE_INSTITUTIONS.some((i) => i.slug === slug),
          `${structure.countryCode} names unresolved institution ${slug}`,
        ).toBe(true);
      }
    }
  });
});

describe('Wave 42 — an acronym is read, not guessed', () => {
  it('every institution acronym appears in a source it cites', () => {
    /*
     * The brief says "no guessed acronym" and Wave 36's guard checked only that an acronym was
     * short and alphabetic — which "RP" for Ravnateljstvo policije is, and which a mutation
     * proof duly slipped past. An acronym is a FACT about what a body calls itself, so the
     * rule that makes it checkable is that it has to appear in the title or note of a source
     * the entity cites.
     */
    const unsupported: string[] = [];
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      if (!i.acronym) continue;
      const cited = i.sources
        .map((id) => getSource(id))
        .map((s) => `${s?.title ?? ''}\n${s?.note ?? ''}\n${s?.publisher ?? ''}`)
        .join('\n');
      if (!cited.includes(i.acronym)) unsupported.push(`${i.slug} (${i.acronym})`);
    }
    expect(unsupported, 'acronyms that appear in none of their entity’s sources').toEqual([]);
  });
});

describe('Wave 42 — no fake recruitment or training link', () => {
  it('no institution links a recruitment destination it has not verified', () => {
    /*
     * The brief's rule for this wave: where an official recruitment destination is verified,
     * link it under the Wave 41 architecture; never infer one from the country. The structural
     * guarantee is that institutions carry no recruitment field at all, so a link could only
     * arrive with a schema change.
     */
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      for (const field of ['recruitmentUrl', 'careersUrl', 'applyUrl', 'vacancies']) {
        expect(
          Object.prototype.hasOwnProperty.call(i, field),
          `${i.slug} has grown ${field}`,
        ).toBe(false);
      }
    }
  });

  it('no official URL points at a recruitment or application host', () => {
    const RECRUITMENT_HOST = /publicjobs|jobs\.|careers\.|apply\.|recruit(?:ment)?\./i;
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      if (!i.officialUrl) continue;
      expect(
        RECRUITMENT_HOST.test(new URL(i.officialUrl).hostname),
        `${i.slug} points at a recruitment host as its official site`,
      ).toBe(false);
    }
  });
});
