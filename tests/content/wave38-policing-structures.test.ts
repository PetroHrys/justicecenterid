import { describe, expect, it } from 'vitest';
import {
  POLICING_STRUCTURES,
  getPolicingStructure,
  policingStructuresByCountry,
} from '@/content/policing-structures';
import { COMPARISONS, PUBLISHED_COMPARISONS, comparisonPath } from '@/content/comparisons';
import {
  getPoliceInstitution,
  ROUTED_POLICE_INSTITUTIONS,
} from '@/content/police-institutions';
import { getSource } from '@/content/sources';
import { getDossier, PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { PUBLIC_ROUTE_PATHS, PUBLIC_ROUTES } from '@/content/public-routes';
import { POLICING_STRUCTURE_QUESTIONS } from '@/content/types';
import type { PolicingStructure } from '@/content/types';

/**
 * Wave 38: who polices what — the platform's first published comparison.
 *
 * `/comparisons` had, since it was written, stated that no comparison had been published and
 * set out the rules one would have to satisfy. Those rules are now enforceable rather than
 * aspirational, and most of this file is them:
 *
 *   - compare functions, not names;
 *   - equivalence is itself a claim, requiring a source;
 *   - state what is not comparable;
 *   - sources on both sides;
 *   - NO RANKING, and no implicit default country.
 *
 * THE FAILURE THIS WAVE IS MOST LIKELY TO PRODUCE is a full table. Every cell filled means
 * cells filled from general knowledge, so a guard asserts that `unknown` is still well
 * represented — a comparison with no gaps has stopped being sourced and started being
 * remembered.
 *
 * THE SECOND IS SMOOTHED ASYMMETRY. A table is tidier when the Australian Capital Territory,
 * Greenland and the Basque Country are rounded off. Guards check that the rows which have an
 * exception still carry it.
 */

const ALL = POLICING_STRUCTURES;

function textOf(s: PolicingStructure): string {
  return [
    s.summary,
    s.asymmetryNote ?? '',
    ...POLICING_STRUCTURE_QUESTIONS.map((q) => s.answers[q].note),
  ].join('\n');
}

/**
 * The jurisdictions that publish a law-enforcement page and are deliberately NOT in the
 * who-polices-what comparison. Both can shrink; neither may grow silently.
 *
 *   northern-ireland  Section 32 of the Police (Northern Ireland) Act 2000 states the general duty
 *                     of a constable and nothing about how the service is constituted. All five
 *                     structural cells would read "unknown", which presents a question as asked and
 *                     answered when it was neither. The PSNI answers HTTP 403 to automated requests.
 *   south-korea       Its structural claims were withdrawn in Wave 93 for resting on a constitution
 *                     that does not support them. Restoring the row means reaching the organic
 *                     police law through Korea's statute portal, which serves but whose search
 *                     endpoint refused the request made.
 */
/*
 * WAVE 101 REMOVED SOUTH KOREA FROM THIS LIST, which is the outcome the list was built to make
 * possible. Wave 93 put it here because its structural claims had just been withdrawn for resting
 * on a constitution that does not mention the police agency, and said what would bring it back:
 * reaching the organic law through Korea's statute index. That is what happened.
 *
 * Northern Ireland stays. Section 32 of the Police (Northern Ireland) Act 2000 states the general
 * duty of a constable and nothing about how the service is constituted, so all five cells would
 * still read "unknown".
 */
const COMPARISON_ABSENTEES = ['northern-ireland'] as const;

describe('Wave 38 — the comparison is structurally sound', () => {
  it('covers many systems', () => {
    expect(ALL.length).toBeGreaterThanOrEqual(20);
  });

  it('country codes are unique', () => {
    const codes = ALL.map((s) => s.countryCode);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it.each(ALL.map((s) => [s.countryCode, s] as const))(
    '%s answers every question, with a note on each',
    (_code, s) => {
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = s.answers[question];
        expect(answer, `${s.countryCode} has no answer for ${question}`).toBeDefined();
        expect(
          answer.note.trim().length,
          `${s.countryCode}/${question} has an empty note`,
        ).toBeGreaterThan(10);
      }
      expect(s.summary.trim().length).toBeGreaterThan(20);
      expect(s.factsVerifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.countryCode).toMatch(/^[A-Z]{2}(-[A-Z]{2,3})?$/);
    },
  );
});

/* ---------------------------------------------------------------------- */
/* Sources on both sides, and nothing asserted without one                 */
/* ---------------------------------------------------------------------- */

describe('Wave 38 — every answer that says something has a source', () => {
  it.each(ALL.map((s) => [s.countryCode, s] as const))(
    '%s sources every answer except the ones that establish nothing',
    (_code, s) => {
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = s.answers[question];
        if (answer.state === 'unknown') continue;
        expect(
          answer.sources.length,
          `${s.countryCode}/${question} asserts ${answer.state} with no source`,
        ).toBeGreaterThan(0);
        for (const id of answer.sources) {
          const source = getSource(id);
          expect(
            source,
            `${s.countryCode}/${question} cites missing source ${id}`,
          ).toBeDefined();
          expect(
            source!.verificationMethod,
            `${s.countryCode}/${question} cites ${id}, not content-confirmed`,
          ).toBe('content-confirmed');
        }
      }
    },
  );

  it.each(ALL.map((s) => [s.countryCode, s] as const))(
    '%s cites sources scoped to its own system, never another country as evidence about it',
    (_code, s) => {
      const expected = s.countryCode.split('-')[0]!;
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        for (const id of s.answers[question].sources) {
          const jurisdiction = getSource(id)?.jurisdiction;
          expect(
            jurisdiction === expected ||
              jurisdiction === s.countryCode ||
              jurisdiction === 'INT' ||
              jurisdiction === undefined,
            `${s.countryCode}/${question} cites ${id}, scoped to ${jurisdiction}`,
          ).toBe(true);
        }
      }
    },
  );
});

/* ---------------------------------------------------------------------- */
/* The table is not full, and the gaps are visible                         */
/* ---------------------------------------------------------------------- */

describe('Wave 38 — a full table would be a guessed table', () => {
  it('a substantial share of cells remain not established', () => {
    const total = ALL.length * POLICING_STRUCTURE_QUESTIONS.length;
    const unknown = ALL.reduce(
      (n, s) =>
        n + POLICING_STRUCTURE_QUESTIONS.filter((q) => s.answers[q].state === 'unknown').length,
      0,
    );
    /*
     * Not a target, a floor. If this ever drops close to zero, someone has been filling cells
     * in from what they already believed rather than from what a source establishes.
     */
    expect(unknown / total).toBeGreaterThan(0.2);
  });

  it('an unknown answer says so and cites nothing', () => {
    for (const s of ALL) {
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = s.answers[question];
        if (answer.state !== 'unknown') continue;
        expect(
          /NOT RESEARCHED|NOT ESTABLISHED|not established/i.test(answer.note),
          `${s.countryCode}/${question} is unknown but does not say so`,
        ).toBe(true);
      }
    }
  });

  it('municipal policing, the weakest column, is not quietly filled in', () => {
    const answered = ALL.filter((s) => s.answers.municipalForces.state !== 'unknown');
    for (const s of answered) {
      expect(
        s.answers.municipalForces.sources.length,
        `${s.countryCode} answers municipal policing with no source`,
      ).toBeGreaterThan(0);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* No ranking, no score, no default country                                */
/* ---------------------------------------------------------------------- */

describe('Wave 38 — structural education, not a country scoring product', () => {
  const RANKING =
    /\b(the best|the worst|top \d|most effective|least effective|strongest|weakest|highest[- ]rated|better organised|more efficient|safest country|most corrupt)\b/i;

  it.each(ALL.map((s) => [s.countryCode, s] as const))('%s ranks nothing', (_code, s) => {
    expect(RANKING.test(textOf(s)), `${s.countryCode} ranks a system`).toBe(false);
  });

  it('no record carries a score, index or percentage of coverage', () => {
    for (const s of ALL) {
      /*
       * The bare `n/m` form is deliberately NOT matched. A first draft used it and failed on
       * Spain, where "Ley Orgánica 2/1986" is a statute number rather than a score — the
       * citation style of half the civil-law world looks like a fraction.
       */
      expect(
        /\b(score|index|rating|\d+(\.\d+)?\s+out of\s+\d+|\d+\s*%\s*(?:covered|coverage))\b/i.test(
          textOf(s),
        ),
        `${s.countryCode} carries a score or coverage figure`,
      ).toBe(false);
    }
  });

  it('no country is used as the baseline others deviate from', () => {
    /*
     * The rule /comparisons states as "no implicit default". A note describing a system as
     * normal, standard or typical — or another as deviating from it — has already made an
     * argument.
     */
    for (const s of ALL) {
      expect(
        /\b(unlike most countries|as in most countries|the normal arrangement|the standard model|deviates from|unusually for a)\b/i.test(
          textOf(s),
        ),
        `${s.countryCode} treats one arrangement as the default`,
      ).toBe(false);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* Function, not name                                                      */
/* ---------------------------------------------------------------------- */

describe('Wave 38 — the questions are about function, not about names', () => {
  it('a gendarmerie answer never rests on the body being called one', () => {
    /*
     * The Dutch Koninklijke Marechaussee answers yes and is not called a gendarmerie; the
     * Belgian gendarmerie was abolished and the answer is `historical`. If an answer ever
     * reasons from the name, this is where it shows.
     */
    for (const s of ALL) {
      const note = s.answers.gendarmerie.note;
      expect(
        /\bbecause it is called\b|\bthe name .* means\b|\bis named a gendarmerie\b/i.test(note),
        `${s.countryCode} reasons about gendarmerie from the name`,
      ).toBe(false);
    }
  });

  it('federal and national are never treated as the same answer', () => {
    for (const s of ALL) {
      const national = s.answers.nationalForce.state;
      const federal = s.answers.federalForce.state;
      if (national === 'present' && federal === 'present') {
        /*
         * Both can be true — Spain has state security forces and no federal tier, so it is
         * not this case; Switzerland has a federal office and no national force, nor is it.
         * Where a record does claim both, it has to explain itself.
         */
        expect(
          s.answers.federalForce.note.length,
          `${s.countryCode} claims both a national and a federal force without explaining`,
        ).toBeGreaterThan(60);
      }
    }
  });

  it('Austria and Germany do not share an answer because they share a word', () => {
    const at = getPolicingStructure('AT');
    const de = getPolicingStructure('DE');
    expect(at).toBeDefined();
    expect(de).toBeDefined();
    expect(at!.answers.nationalForce.state).toBe('present');
    expect(de!.answers.nationalForce.state).toBe('absent');
    expect(at!.answers.subNationalForces.state).toBe('absent');
    expect(de!.answers.subNationalForces.state).toBe('present');
  });

  it('having states does not imply having state police', () => {
    /*
     * The Wave 3 lesson, re-asserted at country level. Nigeria is a federation of thirty-six
     * states whose Constitution forbids any other police force; India is a federation where
     * police is an exclusive State subject. Both are federations and they answer oppositely.
     */
    const ng = getPolicingStructure('NG');
    const inIndia = getPolicingStructure('IN');
    expect(ng!.answers.subNationalForces.state).toBe('absent');
    expect(inIndia!.answers.subNationalForces.state).toBe('present');
  });
});

/* ---------------------------------------------------------------------- */
/* Asymmetry survives                                                      */
/* ---------------------------------------------------------------------- */

describe('Wave 38 — asymmetry is not smoothed away', () => {
  it('the systems with a known internal exception still carry it', () => {
    for (const code of ['AU', 'CA', 'DK', 'ES', 'US', 'DE', 'CH', 'FR']) {
      const s = getPolicingStructure(code);
      expect(s, `${code} missing from the comparison`).toBeDefined();
      expect(
        s!.asymmetryNote,
        `${code} has a known internal exception and no asymmetry note`,
      ).toBeDefined();
      expect(s!.asymmetryNote!.trim().length).toBeGreaterThan(60);
    }
  });

  it('a note claiming a country-wide rule from one example does not exist', () => {
    for (const s of ALL) {
      expect(
        /\bso the whole country\b|\bwhich means every (?:state|province|region|canton|Land)\b/i.test(
          textOf(s),
        ),
        `${s.countryCode} generalises from one example`,
      ).toBe(false);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* Cross-family connectivity and routing                                   */
/* ---------------------------------------------------------------------- */

describe('Wave 38 — the comparison covers only jurisdictions the corpus knows', () => {
  it('every row is a jurisdiction reached by a dossier or by a published institution', () => {
    /*
     * The comparison is where a supranational body would arrive if it could not arrive as an
     * institution: a row is cheap, it carries a country name, and nothing else in the model
     * would object. So a row has to be a place this corpus has actually reached - through a
     * researched dossier, or through an organisation published in that system.
     */
    const institutionCodes = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.countryCode));
    for (const s of ALL) {
      /* ISO 3166-1 alpha-2, or a 3166-2 subdivision where the system is a subdivision's. */
      expect(s.countryCode, `${s.countryCode} is not a jurisdiction code`).toMatch(
        /^[A-Z]{2}(?:-[A-Z0-9]{1,3})?$/,
      );
      const reached =
        Boolean(s.countrySlug && getDossier(s.countrySlug)) ||
        institutionCodes.has(s.countryCode);
      expect(
        reached,
        `${s.countryCode} (${s.countryName}) is a comparison row for a jurisdiction the corpus has not reached`,
      ).toBe(true);
    }
  });

  it('every institution published without a dossier is placed, one way or the other', () => {
    /*
     * THE INVARIANT THAT REPLACED A LIST OF THREE NAMES.
     *
     * Wave 65 found three United Kingdom bodies published without a dossier and without a
     * policing-structure row, and named them in this test as outstanding debt. A named
     * exception is a reasonable way to make a gap visible for one wave; it is not
     * architecture, because the fourth such body would have been added to the list.
     *
     * The rule now is a real one, and it has two branches because the corpus genuinely has two
     * cases. An ordinary force belongs to a system, and its system has a comparison row. A body
     * whose jurisdiction is an estate, a set of sites or a subject matter does not belong to a
     * system in that sense at all, and says so in a `systemScope` carrying its statutory basis,
     * the extent of that provision, and what is established in each legal system it operates
     * in.
     *
     * What this forbids is the third case: published, with no row and no declared scope.
     */
    const codes = new Set(ALL.map((s) => s.countryCode));
    for (const institution of ROUTED_POLICE_INSTITUTIONS) {
      if (institution.countrySlug) continue;
      const placed = codes.has(institution.countryCode) || Boolean(institution.systemScope);
      expect(
        placed,
        `${institution.slug} is published with no dossier, no policing-structure row and no declared cross-system scope`,
      ).toBe(true);
    }
  });
});

describe('Wave 38 — the families are connected', () => {
  it('every named institution reference resolves', () => {
    for (const s of ALL) {
      for (const slug of s.institutionSlugs ?? []) {
        expect(
          getPoliceInstitution(slug),
          `${s.countryCode} names unresolved institution ${slug}`,
        ).toBeDefined();
      }
    }
  });

  it('every country slug resolves to a published dossier', () => {
    for (const s of ALL) {
      if (!s.countrySlug) continue;
      expect(
        getDossier(s.countrySlug),
        `${s.countryCode} names ${s.countrySlug}`,
      ).toBeDefined();
    }
  });

  it('a country in the comparison with institutions links to them from its own dossier', () => {
    /*
     * The connectivity that did not exist before this wave. A reader on a country's
     * law-enforcement module could not reach the named organisations in that country, and the
     * Wave 36 entities were reachable only from their own hub.
     */
    for (const s of ALL) {
      if (!s.countrySlug || (s.institutionSlugs ?? []).length === 0) continue;
      const dossier = getDossier(s.countrySlug)!;
      const leModule = dossier.modules.find((m) => m.moduleId === 'law-enforcement');
      expect(leModule, `${s.countrySlug} has no law-enforcement module`).toBeDefined();
      const text = leModule!.blocks
        .map((b) => (b.kind === 'paragraph' || b.kind === 'callout' ? b.text : ''))
        .join('\n');
      for (const slug of s.institutionSlugs!) {
        expect(
          text.includes(`/police-organisations/${slug}`),
          `${s.countrySlug} does not link to ${slug}`,
        ).toBe(true);
      }
      expect(
        text.includes('/comparisons/who-polices-what'),
        `${s.countrySlug} does not link to the comparison`,
      ).toBe(true);
    }
  });

  it('every published dossier with a law-enforcement module links onward, or is a named exception', () => {
    /*
     * Wave 93. This assertion used to read `expect(linked.length).toBeGreaterThanOrEqual(25)`,
     * against thirty-six dossiers publishing a law-enforcement module. Eleven could have stopped
     * linking to the comparison without the suite noticing, and seven actually had: England and
     * Wales, Scotland, Northern Ireland, Ukraine, Greece, South Korea and Mexico.
     *
     * Those seven were also the only seven absent from the comparison itself, which is why nothing
     * caught it. The gap was self-consistent in both directions — the comparison did not claim them
     * and they did not claim the comparison — so every guard that checked one side against the
     * other agreed. A floor of 25 is not a guard; it is a guard-shaped number that drifts.
     */
    const withModule = PUBLISHED_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'law-enforcement' && m.status === 'published'),
    );
    const unlinked = withModule
      .filter((d) => {
        const leModule = d.modules.find((m) => m.moduleId === 'law-enforcement')!;
        return !leModule.blocks.some(
          (b) =>
            (b.kind === 'paragraph' || b.kind === 'callout') &&
            b.text.includes('/comparisons/who-polices-what'),
        );
      })
      .map((d) => d.slug);

    expect(
      unlinked.sort(),
      'a dossier publishes a law-enforcement page that does not reach the comparison',
    ).toEqual([...COMPARISON_ABSENTEES].sort());
  });

  it('the jurisdictions absent from the comparison say on their own pages why', () => {
    /*
     * An exception list is only honest if the reader meets the same exception. A dossier that is
     * kept out of a comparison and does not say so leaves a reader to conclude the question was
     * never interesting here, when the truth is that this platform cannot answer it.
     */
    for (const slug of COMPARISON_ABSENTEES) {
      const dossier = getDossier(slug)!;
      const leModule = dossier.modules.find((m) => m.moduleId === 'law-enforcement')!;
      const surfaces = [
        ...((leModule as { uncertainty?: string[] }).uncertainty ?? []),
        ...leModule.blocks.map((b) =>
          b.kind === 'paragraph' || b.kind === 'callout' ? b.text : '',
        ),
      ].join(' ');
      expect(
        surfaces,
        `${slug} is kept out of who-polices-what and its own page does not say so`,
      ).toMatch(/who-polices-what comparison|absent from the who-polices-what/i);
    }
  });

  it('the comparison is routed beneath /comparisons, which is no longer empty', () => {
    expect(PUBLIC_ROUTE_PATHS).toContain('/comparisons');
    const routes = PUBLIC_ROUTES.filter((r) => r.kind === 'comparison');
    expect(routes.length).toBe(PUBLISHED_COMPARISONS.length);
    expect(routes.length).toBeGreaterThan(0);
    for (const r of routes) expect(r.parent).toBe('/comparisons');
    for (const c of PUBLISHED_COMPARISONS) {
      expect(PUBLIC_ROUTE_PATHS).toContain(comparisonPath(c));
    }
  });

  it('the comparison registry stays small and fact-checked', () => {
    for (const c of COMPARISONS) {
      expect(c.review).toBe('fact-checked');
      expect(c.question.trim().endsWith('?')).toBe(true);
      expect(c.factsVerifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('the hub ordering loses nothing and imposes no meaning', () => {
    const sorted = policingStructuresByCountry();
    expect(sorted.length).toBe(ALL.length);
    const names = sorted.map((s) => s.countryName);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  });
});

describe('Wave 38 — rendering integrity', () => {
  it('no record carries control characters, replacement characters or mojibake', () => {
    const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD]/;
    const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00E2\u0080|\u00C2[\u00A0-\u00BF]/;
    for (const s of ALL) {
      expect(CONTROL.test(textOf(s)), `${s.countryCode} carries a control character`).toBe(
        false,
      );
      expect(MOJIBAKE.test(textOf(s)), `${s.countryCode} carries mojibake`).toBe(false);
    }
  });

  it('international names survive intact in the notes', () => {
    const all = ALL.map(textOf).join('\n');
    expect(all).toContain('Krajská ředitelství policie');
    expect(all).toContain('An Garda Síochána');
    expect(all).toContain('Polícia Judiciária');
    expect(all).toContain('Koninklijke Marechaussee');
  });
});
