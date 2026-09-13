import { describe, expect, it } from 'vitest';
import {
  RANK_SYSTEMS,
  PUBLISHED_RANK_SYSTEMS,
  ROUTED_RANK_SYSTEMS,
  getRankSystem,
  rankSystemPath,
  rankSystemsByShape,
} from '@/content/rank-systems';
import { getPoliceInstitution } from '@/content/police-institutions';
import { getProfession } from '@/content/professions';
import { getInstitutionType } from '@/content/institutions';
import { getGuide } from '@/content/guides';
import { getSource, SOURCES } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS, PUBLIC_ROUTES } from '@/content/public-routes';
import { getDossier } from '@/content/dossiers';
import type { RankSystem } from '@/content/types';

/**
 * Wave 37: police ranks, one system at a time.
 *
 * THE CENTRAL RISK IS FALSE EQUIVALENCE, AND IT IS ALMOST IRRESISTIBLE.
 *
 * Every rank page invites the reader — and the next author — to line it up against the last
 * one. Several of the systems here use the English words "Sergeant" and "Inspector" for
 * positions that are not each other. The defence is structural rather than editorial: the data
 * model has NO field that could hold a cross-system mapping, and the guards below assert both
 * that no such field has appeared and that no prose asserts one.
 *
 * THE SECOND RISK IS ASSUMING A LADDER EXISTS.
 *
 * Three systems here have none, and `ranks: []` is a finding rather than an absence. A guard
 * requires `insteadOfALadder` whenever `ranks` is empty, so an unfinished record fails rather
 * than rendering as a system with no ranks.
 *
 * THE THIRD IS THE ONE WAVE 24 NAMED. Detective is not a universal rank, and a system that
 * uses detective designations must describe them as designations rather than as rungs.
 */

const ALL = RANK_SYSTEMS;

function textOf(s: RankSystem): string {
  return [
    s.summary,
    s.structureNote,
    s.insteadOfALadder ?? '',
    s.designationsNote ?? '',
    s.postsNote ?? '',
    s.insigniaNote ?? '',
    ...s.ranks.flatMap((r) => [r.title, r.note ?? '', r.group ?? '', r.englishGloss ?? '']),
    ...s.uncertainty,
  ].join('\n');
}

describe('Wave 37 — the registry is structurally sound', () => {
  it('publishes several systems, including systems of both shapes', () => {
    const { withLadder, withoutLadder } = rankSystemsByShape();
    expect(withLadder.length).toBeGreaterThanOrEqual(4);
    expect(
      withoutLadder.length,
      'a corpus with no ladder-less system has stopped making its own point',
    ).toBeGreaterThanOrEqual(2);
  });

  it('slugs are unique', () => {
    const slugs = ALL.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(ALL.map((s) => [s.slug, s] as const))(
    '%s carries the fields a rank page cannot be published without',
    (_slug, s) => {
      expect(s.title.trim().length).toBeGreaterThan(0);
      expect(s.question.trim().endsWith('?')).toBe(true);
      expect(s.summary.trim().length).toBeGreaterThan(0);
      expect(s.structureNote.trim().length).toBeGreaterThan(0);
      expect(s.uncertainty.length, `${s.slug} states no limits`).toBeGreaterThan(0);
      expect(s.sources.length).toBeGreaterThan(0);
      expect(s.factsVerifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.countryCode).toMatch(/^[A-Z]{2}(-[A-Z]{2,3})?$/);
    },
  );

  it('an empty rank list is always explained, never left as a gap', () => {
    for (const s of ALL) {
      if (s.ranks.length > 0) continue;
      expect(
        s.insteadOfALadder,
        `${s.slug} has no ranks and does not say what it has instead`,
      ).toBeDefined();
      expect(s.insteadOfALadder!.trim().length).toBeGreaterThan(40);
    }
  });

  it('ranks within a system are uniquely and contiguously ordered from 1', () => {
    for (const s of ALL) {
      if (s.ranks.length === 0) continue;
      const orders = s.ranks.map((r) => r.order).sort((a, b) => a - b);
      expect(new Set(orders).size, `${s.slug} has duplicate orders`).toBe(orders.length);
      expect(orders[0], `${s.slug} does not start at 1`).toBe(1);
      expect(orders[orders.length - 1], `${s.slug} order is not contiguous`).toBe(
        orders.length,
      );
      const titles = s.ranks.map((r) => r.title);
      expect(new Set(titles).size, `${s.slug} has a duplicate rank title`).toBe(titles.length);
    }
  });
});

describe('Wave 37 — cross-country rank equivalence is impossible to express', () => {
  it('the data model has no field that could hold an equivalence', () => {
    /*
     * Asserted against the DATA rather than the type, because a type-level check would not
     * survive someone adding the field and populating it. If any record ever grows one of
     * these keys, this fails.
     */
    const FORBIDDEN = [
      'equivalenceLevel',
      'equivalentTo',
      'correspondsTo',
      'natoCode',
      'natoRank',
      'internationalLevel',
      'comparableRank',
      'equivalentRank',
    ];
    for (const s of ALL) {
      for (const key of FORBIDDEN) {
        expect(Object.prototype.hasOwnProperty.call(s, key), `${s.slug} has grown ${key}`).toBe(
          false,
        );
        for (const r of s.ranks) {
          expect(
            Object.prototype.hasOwnProperty.call(r, key),
            `${s.slug}/${r.title} has grown ${key}`,
          ).toBe(false);
        }
      }
    }
  });

  it('no page asserts that a rank equals a rank in another country', () => {
    /*
     * Assertion-aware: the pages SAY that equivalence is false, repeatedly, and a naive
     * keyword guard would fail on exactly the sentences doing the work.
     */
    const DENIAL =
      /\b(?:no|not|never|nothing|none|neither|nor|is not|are not|does not|do not|rather than|without)\b/i;
    const EQUIVALENCE =
      /\b(equivalent to|the same (?:rank|position) as|corresponds to|equates to|maps? (?:on)?to)\b/i;
    for (const s of ALL) {
      const sentences = textOf(s)
        .split(/(?<=[.!?])\s+|\n+/)
        .filter((line) => !DENIAL.test(line));
      for (const sentence of sentences) {
        expect(
          EQUIVALENCE.test(sentence),
          `${s.slug} asserts an equivalence: ${sentence}`,
        ).toBe(false);
      }
    }
  });

  it('no page carries a numeric equivalence or grade score', () => {
    for (const s of ALL) {
      expect(
        /\b(OF-\d|OR-\d|grade \d+ equivalent|level \d+ equivalent|equivalence score)\b/i.test(
          textOf(s),
        ),
        `${s.slug} carries a coded equivalence`,
      ).toBe(false);
    }
  });

  it('the New Zealand army comparison is published only as one state comparing its own services', () => {
    /*
     * The single most dangerous fact in this wave. New Zealand Police publishes a table
     * matching each police rank to a New Zealand ARMY rank, and it would be trivially easy to
     * lift that into a cross-country ladder. The page must say what it is.
     */
    const nz = getRankSystem('new-zealand');
    expect(nz).toBeDefined();
    expect(nz!.insigniaNote).toMatch(/SAME state/i);
    expect(nz!.insigniaNote).toMatch(/not a mapping to any other/i);
  });
});

describe('Wave 37 — a rank is not the other four things', () => {
  it('a rank slug never collides with a profession or an institution type', () => {
    for (const s of ALL) {
      expect(getProfession(s.slug), `${s.slug} collides with a profession`).toBeUndefined();
      expect(
        getInstitutionType(s.slug),
        `${s.slug} collides with an institution type`,
      ).toBeUndefined();
    }
  });

  it('detective is never presented as a rank in the ordered list', () => {
    /*
     * Wave 24 established that detective is an entry route, an assignment, a designation or a
     * rank-like title depending on the system, and that no page may call it a universal rank.
     * A detective title appearing as an ENTRY in an ordered ladder would assert exactly that.
     */
    for (const s of ALL) {
      for (const r of s.ranks) {
        expect(
          /\b(detective|rechercheur|investigator)\b/i.test(r.title),
          `${s.slug} lists ${r.title} as a rank`,
        ).toBe(false);
      }
    }
  });

  it('a system that uses detective titles describes them as designations, not rungs', () => {
    /*
     * ASSERTION-AWARE, after a first draft failed on Ireland — whose page says "Nothing here
     * establishes how detective work is designated in Ireland". A page recording that it
     * establishes nothing about detectives is the opposite of a page treating detective as a
     * rank, so `uncertainty` is excluded and denials are skipped.
     */
    const DENIES = /\b(?:no|not|never|nothing|none|NOT RESEARCHED|NOT ESTABLISHED)\b/i;
    for (const s of ALL) {
      const asserted = [
        s.summary,
        s.structureNote,
        s.insteadOfALadder ?? '',
        s.designationsNote ?? '',
        s.postsNote ?? '',
        ...s.ranks.map((r) => r.note ?? ''),
      ]
        .join('\n')
        .split(/(?<=[.!?])\s+|\n+/)
        .filter((line) => !DENIES.test(line))
        .join('\n');
      if (!/\bdetective\b/i.test(asserted)) continue;
      expect(
        s.designationsNote,
        `${s.slug} mentions detective titles but has no designations note`,
      ).toBeDefined();
      expect(s.designationsNote!).toMatch(/designation|mirror|alongside/i);
    }
  });

  it('a post that is not a rank is recorded as a post', () => {
    /*
     * Japan is the worked case: the NPA Commissioner General sits "on top of the nine ranks"
     * and is a position rather than a rank. If that ever gets flattened into the ladder, this
     * fails.
     */
    const jp = getRankSystem('japan');
    expect(jp).toBeDefined();
    expect(jp!.ranks.map((r) => r.title)).not.toContain('Commissioner General');
    expect(jp!.postsNote).toMatch(/POST, not a rank/i);
  });

  it('supervisory status is stated, never inferred from position in the list', () => {
    /*
     * A rank may be marked supervisory only where a source supports it. The guard that can be
     * mechanised is the converse: the LOWEST rank in a system is never marked supervisory,
     * because no source in this corpus says an entry rank commands.
     */
    for (const s of ALL) {
      if (s.ranks.length === 0) continue;
      const lowest = s.ranks.find((r) => r.order === 1)!;
      expect(lowest.supervisory, `${s.slug} marks its entry rank supervisory`).not.toBe(true);
    }
  });
});

describe('Wave 37 — no promises, no personnel, nothing operational', () => {
  it('no page promises promotion or states a time to reach a rank', () => {
    const PROMISE =
      /\b(guaranteed promotion|you will be promoted|automatic(?:ally)? promot|after \d+ years you (?:become|will)|typically takes \d+ years to reach)\b/i;
    for (const s of ALL) {
      expect(PROMISE.test(textOf(s)), `${s.slug} promises promotion`).toBe(false);
    }
  });

  it('no page publishes pay figures', () => {
    const PAY = /[£$€]\s?\d|\b\d[\d,]*\s*(?:kroner|euros?|dollars?|pounds?)\b/i;
    for (const s of ALL) {
      expect(PAY.test(textOf(s)), `${s.slug} publishes a pay figure`).toBe(false);
    }
  });

  it('no page names an individual office-holder or publishes a roster', () => {
    for (const s of ALL) {
      /*
       * A personal name is a rank title followed by two capitalised words ON THE SAME LINE.
       * The first draft used `\\s+`, which matched across the newline joining two adjacent
       * rank titles — "Commissioner" then "Deputy Commissioner" — and reported every ordinary
       * rank list as a named individual. Rank words are excluded for the same reason.
       */
      const RANK_WORD =
        /^(?:Deputy|Assistant|Chief|Senior|Superintendent|Commissioner|Constable|Sergeant|Inspector|General|Principal|Police)$/;
      const candidates = [
        ...textOf(s).matchAll(
          /\b(?:Commissioner|Chief Constable|Inspector-General|Superintendent)[ ]+([A-Z][a-z]+)[ ]+([A-Z][a-z]+)/g,
        ),
      ].filter(([, a, b]) => !RANK_WORD.test(a!) && !RANK_WORD.test(b!));
      expect(
        candidates.map((m) => m[0]),
        `${s.slug} names an individual`,
      ).toEqual([]);
      expect(
        /\b(roster|duty assignment|shift command|on duty tonight)\b/i.test(textOf(s)),
        `${s.slug} publishes personnel or duty data`,
      ).toBe(false);
    }
  });

  it('no page gives advice for a promotion board or a selection process', () => {
    const ADVICE =
      /\b(?:how to (?:pass|prepare for|succeed at)|tips for|what to say (?:at|in)|the trick is)\b/i;
    for (const s of ALL) {
      expect(ADVICE.test(textOf(s)), `${s.slug} gives selection advice`).toBe(false);
    }
  });
});

describe('Wave 37 — sourcing', () => {
  it.each(ALL.map((s) => [s.slug, s] as const))(
    '%s cites only content-confirmed sources',
    (_slug, s) => {
      for (const id of s.sources) {
        const source = getSource(id);
        expect(source, `unresolved source ${id} on ${s.slug}`).toBeDefined();
        expect(
          source!.verificationMethod,
          `${s.slug} cites ${id}, which is not content-confirmed`,
        ).toBe('content-confirmed');
      }
    },
  );

  it.each(ALL.map((s) => [s.slug, s] as const))(
    '%s cites at least one source scoped to its own system',
    (_slug, s) => {
      const expected = s.countryCode.split('-')[0]!;
      const jurisdictions = s.sources.map((id) => getSource(id)?.jurisdiction);
      expect(
        jurisdictions.some((j) => j === expected || j === s.countryCode),
        `${s.slug} cites no source for ${s.countryCode}: ${jurisdictions.join(', ')}`,
      ).toBe(true);
    },
  );

  it('no rank system rests on an archive host', () => {
    /*
     * Wave 25.5's rule, respected rather than narrowed. A Czech rank list from 1992 was
     * researched and then deleted because its only source was an archive host — see the
     * comment at the head of src/content/rank-systems.ts.
     */
    const archiveHosts = /archiv\.policie\.gov\.cz|web\.archive\.org|archive\.today/i;
    for (const s of ALL) {
      for (const id of s.sources) {
        expect(
          archiveHosts.test(getSource(id)?.url ?? ''),
          `${s.slug} cites an archive host through ${id}`,
        ).toBe(false);
      }
    }
    expect(SOURCES.some((src) => archiveHosts.test(src.url ?? ''))).toBe(false);
  });
});

describe('Wave 37 — integrity, contradictions and route ownership', () => {
  it('no record carries control characters, replacement characters or mojibake', () => {
    const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD]/;
    const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00E2\u0080|\u00C2[\u00A0-\u00BF]/;
    for (const s of ALL) {
      expect(CONTROL.test(textOf(s)), `${s.slug} carries a control character`).toBe(false);
      expect(MOJIBAKE.test(textOf(s)), `${s.slug} carries mojibake`).toBe(false);
    }
  });

  it('international rank titles survive intact', () => {
    const titles = ALL.flatMap((s) => s.ranks.map((r) => r.title));
    expect(titles).toContain('Comisario Principal');
    expect(titles).toContain('Oficial de Policía');
    expect(titles).toContain('Subinspector');
  });

  it('a system claiming no ladder does not then publish one, and vice versa', () => {
    for (const s of ALL) {
      if (s.ranks.length === 0) {
        expect(
          /\bthe ranks are\b|\bthe rank ladder is\b/i.test(s.structureNote),
          `${s.slug} says it has no ladder and then describes one`,
        ).toBe(false);
      } else {
        expect(
          s.insteadOfALadder,
          `${s.slug} publishes ranks and also claims to have none`,
        ).toBeUndefined();
      }
    }
  });

  it('the hub count and the summary agree with the registry', () => {
    const { withLadder, withoutLadder } = rankSystemsByShape();
    expect(withLadder.length + withoutLadder.length).toBe(ROUTED_RANK_SYSTEMS.length);
    for (const s of withLadder) expect(s.ranks.length).toBeGreaterThan(0);
    for (const s of withoutLadder) expect(s.ranks.length).toBe(0);
  });

  it('every routed system has a route beneath the ranks hub, and nothing else does', () => {
    const paths = new Set(PUBLIC_ROUTE_PATHS);
    expect(paths.has('/police-ranks')).toBe(true);
    for (const s of ROUTED_RANK_SYSTEMS) {
      expect(paths.has(rankSystemPath(s)), `${s.slug} has no route`).toBe(true);
    }
    const routes = PUBLIC_ROUTES.filter((r) => r.kind === 'rank-system');
    expect(routes.length).toBe(ROUTED_RANK_SYSTEMS.length);
    for (const r of routes) expect(r.parent).toBe('/police-ranks');
  });

  it('the family does not cannibalise the guide that owns the rank/role distinction', () => {
    /*
     * `rank-role-and-specialisation` owns the four-way distinction and says in terms that it
     * states no country's ladder. This family supplies the ladders and must not restate the
     * distinction as its own subject — so no rank-system title may be about roles.
     */
    const owner = getGuide('rank-role-and-specialisation');
    expect(owner, 'the owning guide must still exist').toBeDefined();
    for (const s of ALL) {
      expect(
        /\brole\b|\bspecialisation\b/i.test(s.title),
        `${s.slug} takes a title that belongs to the rank/role guide`,
      ).toBe(false);
    }
  });

  it('every declared institution and country reference resolves', () => {
    for (const s of ALL) {
      if (s.institutionSlug) {
        expect(
          getPoliceInstitution(s.institutionSlug),
          `${s.slug} names unresolved institution ${s.institutionSlug}`,
        ).toBeDefined();
      }
      if (s.countrySlug) {
        expect(
          getDossier(s.countrySlug),
          `${s.slug} names dossier ${s.countrySlug}`,
        ).toBeDefined();
      }
    }
  });

  it('only fact-checked, published systems are routed', () => {
    for (const s of ROUTED_RANK_SYSTEMS) {
      expect(s.review).toBe('fact-checked');
      expect(s.contentStatus).toBe('published');
    }
    expect(PUBLISHED_RANK_SYSTEMS.length).toBeGreaterThanOrEqual(ROUTED_RANK_SYSTEMS.length);
  });
});
