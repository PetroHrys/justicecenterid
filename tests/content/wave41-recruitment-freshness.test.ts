import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CLASSIFIED_SOURCES,
  FRESHNESS_WINDOW_DAYS,
  REVIEW_TIERS,
  daysBetween,
  reviewPriority,
  reviewQueue,
  verifiedMonth,
} from '@/content/freshness';
import { SOURCES, getSource } from '@/content/sources';
import { PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { getGuide } from '@/content/guides';
import { SOURCE_HEALTH_STATES, SOURCE_VOLATILITIES } from '@/content/types';
import type { SourceRecord } from '@/content/types';

/**
 * Wave 41: recruitment freshness, and the United Kingdom as three systems.
 *
 * ---------------------------------------------------------------------------
 * THE DETERMINISM RULE IS THE FIRST THING THIS FILE DEFENDS
 * ---------------------------------------------------------------------------
 * A freshness system whose tests go red because the clock moved is worse than no freshness
 * system: it teaches everyone to ignore a red branch, and the next real failure is ignored
 * with it.
 *
 * So NOTHING here reads the clock. Every assertion about staleness is made against a FROZEN
 * as-of date, and the assertions about the corpus are time-independent — that a recruitment
 * source is classified, that a campaign source names its anchor, that a health state is a
 * member of the vocabulary. An unchanged commit gives the same answer in 2026 and in 2030.
 *
 * A guard below asserts that this file contains no call to `Date.now()` or `new Date()` with
 * no argument, so the rule cannot be broken by a future edit that looks harmless.
 *
 * ---------------------------------------------------------------------------
 * THE SECOND THING IS SCOPE
 * ---------------------------------------------------------------------------
 * A campaign is not a rule. An age window that closed at midnight on 8 February 2024 is a fact
 * about one Irish competition, and Wave 25.5 recorded that in prose inside a source note —
 * where an author who did not read the note could not be stopped by it. `campaignAnchor` makes
 * it a field, and these guards make the field mandatory.
 *
 * The same failure at country scale: "UK police requirements" almost always means England and
 * Wales. The guards require that the England-and-Wales sources are never cited for a UK-wide
 * claim, and that the page owning the scope question still says what it says.
 */

const RECRUITMENT_MODULES = PUBLISHED_DOSSIERS.map((d) => ({
  country: d.slug,
  module: d.modules.find((m) => m.moduleId === 'police-recruitment'),
})).filter((entry): entry is { country: string; module: NonNullable<typeof entry.module> } =>
  Boolean(entry.module && entry.module.status === 'published'),
);

/** A frozen date. Every staleness assertion in this file is made against one of these. */
const AS_OF = {
  sameDay: '2026-09-06',
  weekLater: '2026-09-13',
  thirtyOneDays: '2026-10-07',
  hundredDays: '2026-12-15',
  twoYears: '2028-09-06',
  fiveYears: '2031-09-06',
} as const;

function fixture(overrides: Partial<SourceRecord>): SourceRecord {
  return {
    id: 'fixture',
    type: 'institutional',
    title: 'Fixture',
    publisher: 'Fixture',
    verifiedOn: '2026-09-06',
    ...overrides,
  };
}

/* ---------------------------------------------------------------------- */
/* 1. Verification dates are real, and are not the build date              */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — a verification date means a person read something', () => {
  it('no source claims to have been verified in the future', () => {
    /*
     * Time-independent: a date after the latest date anything in this corpus could have been
     * verified is a data error whenever it is read. The bound is the programme date, not today.
     */
    /*
     * An explicit constant, updated deliberately when a programme works past it. That is a
     * visible edit in a diff, which is the point: a bound derived from the clock could not
     * catch the thing this guard exists for, which is a typo like 2027-06-01.
     *
     * IT IS A UTC DATE. Wave 42 dated eleven sources 2026-09-14 because that was the local
     * date in CEST; the UTC date was still 2026-09-13, and the freshness audit reported all
     * eleven as "verification date is in the future" within an hour of the field existing.
     * Every date in this corpus is a UTC date, because the freshness model is.
     *
     * MOVED to 2026-09-17 by Wave 46, which is the deliberate edit this comment describes. Two
     * sources were re-read and re-verified that day after the source monitor found their URLs
     * returning 404 — ch-fedpol and cz-police.
     *
     * MOVED to 2026-09-18 by Wave 69, for the five sections of United Kingdom primary
     * legislation read on legislation.gov.uk that day: RTSA 2003 s.31, Energy Act 2004 s.56,
     * and Crime and Courts Act 2013 ss.1, 5 and 10. The RULE is unchanged: no source may claim
     * a verification date later than the last day a person worked on this corpus.
     */
    /*
     * Advanced to 2026-10-10 for Wave 132, which read two altering Acts of the Nigerian Constitution
     * that day, in UTC, to correct two claims the cited constitution copy predates.
     *
     * Advanced to 2026-09-20 for Wave 125, which read five Italian statutes on the state portal of
     * law in force that day. This is the deliberate edit the paragraph above describes, and it is
     * a UTC date: the five were read on 2026-09-20 UTC.
     *
     * Previously advanced to 2026-09-19 for the Waves 97-105 programme. This constant is the whole point of
     * the guard: it is a date a PERSON moved, so a record dated later than any day this programme
     * actually ran cannot slip in from a copied template or a clock.
     */
    const LAST_WORKING_DATE = '2026-10-10';
    const future = SOURCES.filter((s) => (s.verifiedOn ?? '') > LAST_WORKING_DATE).map(
      (s) => s.id,
    );
    expect(future, 'sources verified after the last date this programme worked').toEqual([]);
  });

  it('a source that was accessed was also verified, and not the other way round', () => {
    for (const s of SOURCES) {
      if (!s.accessedOn) continue;
      expect(s.verifiedOn, `${s.id} was accessed but never verified`).toBeDefined();
      expect(
        s.accessedOn >= s.verifiedOn!,
        `${s.id} was accessed (${s.accessedOn}) before it was verified (${s.verifiedOn})`,
      ).toBe(true);
    }
  });

  it('nothing in the corpus claims to have been updated today', () => {
    const CLAIMS_TODAY =
      /\b(updated today|verified today|as of today|current as of now|live data)\b/i;
    const offenders = SOURCES.filter((s) => CLAIMS_TODAY.test(s.note ?? '')).map((s) => s.id);
    expect(offenders).toEqual([]);
  });
});

/* ---------------------------------------------------------------------- */
/* 2-3. Campaign facts carry their anchor and are never permanent rules    */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — a campaign is not a rule', () => {
  it('every campaign source names what it is anchored to', () => {
    for (const s of SOURCES) {
      if (s.volatility !== 'campaign') continue;
      expect(s.campaignAnchor, `${s.id} is campaign-scoped with no anchor`).toBeDefined();
      expect(s.campaignAnchor!.trim().length).toBeGreaterThan(20);
    }
  });

  it('a campaign anchor is never claimed on a non-campaign source', () => {
    for (const s of SOURCES) {
      if (s.campaignAnchor) {
        expect(s.volatility, `${s.id} has an anchor but is ${s.volatility}`).toBe('campaign');
      }
    }
  });

  it('the Irish age window is still recorded as campaign-scoped, not as Irish law', () => {
    /*
     * The worked case. The 2024 booklet states an age window that closed at midnight on
     * 8 February 2024. If that ever becomes a standing rule on this platform, this fails.
     */
    const s = getSource('ie-garda-eligibility-regulations')!;
    expect(s.volatility).toBe('campaign');
    expect(s.campaignAnchor).toMatch(/2024 Garda Trainee competition/i);
    expect(s.note).toMatch(/must never be restated as a standing rule/i);
  });

  it('a module citing a campaign source states its limits to the reader', () => {
    for (const { country, module } of RECRUITMENT_MODULES) {
      const campaign = module.sources
        .map((id) => getSource(id))
        .filter((s) => s?.volatility === 'campaign');
      if (campaign.length === 0) continue;
      expect(
        (module.uncertainty ?? []).length,
        `${country} rests on a campaign source and states no limits`,
      ).toBeGreaterThan(0);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 4-7. Source health is a stated, dated, valid claim                      */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — source health', () => {
  it('every health state is a member of the vocabulary', () => {
    for (const s of SOURCES) {
      if (!s.health) continue;
      expect(SOURCE_HEALTH_STATES).toContain(s.health);
    }
  });

  it('every volatility is a member of the vocabulary', () => {
    for (const s of SOURCES) {
      if (!s.volatility) continue;
      expect(SOURCE_VOLATILITIES).toContain(s.volatility);
    }
  });

  it('a health state always carries the date it was established', () => {
    for (const s of SOURCES) {
      if (!s.health) continue;
      expect(s.accessedOn, `${s.id} states health with no accessedOn`).toBeDefined();
      expect(s.accessedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('an archived source can never support a current recruitment claim', () => {
    /*
     * Two layers. Wave 25.5 banned archive HOSTS by URL; this adds the state, so a source
     * marked `archived` cannot be cited by a published recruitment module even if it lives on
     * an ordinary domain.
     */
    for (const { country, module } of RECRUITMENT_MODULES) {
      for (const id of module.sources) {
        const s = getSource(id);
        expect(s?.health, `${country} cites ${id}, whose health is ${s?.health}`).not.toBe(
          'archived',
        );
        expect(s?.health).not.toBe('no-longer-the-cited-document');
      }
    }
  });

  it('every source a published recruitment module cites is classified and healthy', () => {
    for (const { country, module } of RECRUITMENT_MODULES) {
      for (const id of module.sources) {
        const s = getSource(id);
        expect(s, `${country} cites missing source ${id}`).toBeDefined();
        expect(s!.volatility, `${country} cites unclassified source ${id}`).toBeDefined();
        expect(s!.health, `${country} cites ${id} with no health state`).toBeDefined();
        expect(s!.verificationMethod, `${country} cites unread source ${id}`).toBe(
          'content-confirmed',
        );
      }
    }
  });

  it('a recruitment endpoint is never a bare homepage', () => {
    /*
     * A generic homepage is not recruitment evidence. Checked by shape: a recruitment source
     * must point at a path, not at the root of a domain.
     */
    for (const { country, module } of RECRUITMENT_MODULES) {
      for (const id of module.sources) {
        const url = getSource(id)?.url ?? '';
        const path = url ? new URL(url).pathname : '';
        expect(
          path.replace(/\/$/, '').length,
          `${country} cites ${id}, which is a bare homepage`,
        ).toBeGreaterThan(1);
      }
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 8. The audit is deterministic                                           */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — the freshness audit is deterministic', () => {
  it('this test file never reads the clock', () => {
    /*
     * The rule, asserted against the file itself. If a future edit introduces `Date.now()` or
     * a zero-argument `new Date()`, the determinism guarantee is gone and this fails.
     */
    const self = readFileSync('tests/content/wave41-recruitment-freshness.test.ts', 'utf8');
    const body = self.slice(self.indexOf('const RECRUITMENT_MODULES'));
    /*
     * Matched only where the call is CODE, not where it appears inside a string or a regex —
     * the first draft of this guard failed on its own assertion text, which is the most
     * literal possible case of a guard catching itself.
     */
    const CLOCK_CALL = /(^|[^'"`\\])\bDate\.now\(\)/;
    const CLOCK_CTOR = /(^|[^'"`\\])\bnew Date\(\s*\)/;
    expect(CLOCK_CALL.test(body), 'the test file reads the clock').toBe(false);
    expect(CLOCK_CTOR.test(body), 'the test file constructs a clock date').toBe(false);
  });

  it('the same source and the same as-of date always give the same tier', () => {
    const s = fixture({ volatility: 'procedural', health: 'healthy' });
    const a = reviewPriority(s, AS_OF.hundredDays);
    const b = reviewPriority(s, AS_OF.hundredDays);
    expect(a).toEqual(b);
  });

  it('returns the documented tier for each documented case', () => {
    const healthy = (volatility: SourceRecord['volatility']) =>
      fixture({ volatility, health: 'healthy' });

    /* Campaign: 60-day window, so half is 30. */
    expect(reviewPriority(healthy('campaign'), AS_OF.sameDay).tier).toBe('scheduled');
    expect(reviewPriority(healthy('campaign'), AS_OF.thirtyOneDays).tier).toBe('due');
    expect(reviewPriority(healthy('campaign'), AS_OF.hundredDays).tier).toBe('overdue');

    /* Procedural: 365-day window. */
    expect(reviewPriority(healthy('procedural'), AS_OF.hundredDays).tier).toBe('scheduled');
    expect(reviewPriority(healthy('procedural'), AS_OF.twoYears).tier).toBe('overdue');

    /* Structural: 1095-day window. */
    expect(reviewPriority(healthy('structural'), AS_OF.twoYears).tier).toBe('due');
    expect(reviewPriority(healthy('structural'), AS_OF.fiveYears).tier).toBe('overdue');
  });

  it('unhealthy beats fresh, and an unclassified source cannot be scheduled', () => {
    const broken = fixture({ volatility: 'structural', health: 'unreachable' });
    const assessment = reviewPriority(broken, AS_OF.sameDay);
    expect(assessment.tier).toBe('overdue');
    expect(assessment.reason).toMatch(/source health is unreachable/);

    expect(reviewPriority(fixture({}), AS_OF.sameDay).tier).toBe('unclassified');
  });

  it('a future verification date is treated as a defect, not as freshness', () => {
    const ahead = fixture({
      volatility: 'procedural',
      health: 'healthy',
      verifiedOn: '2027-01-01',
    });
    const assessment = reviewPriority(ahead, AS_OF.weekLater);
    expect(assessment.tier).toBe('overdue');
    expect(assessment.reason).toMatch(/in the future/);
  });

  it('the queue is ordered most urgent first and loses nothing', () => {
    const queue = reviewQueue(AS_OF.fiveYears);
    expect(queue.length).toBe(CLASSIFIED_SOURCES.length);
    const rank = (t: string) => REVIEW_TIERS.indexOf(t as (typeof REVIEW_TIERS)[number]);
    for (let i = 1; i < queue.length; i += 1) {
      expect(rank(queue[i]!.assessment.tier)).toBeGreaterThanOrEqual(
        rank(queue[i - 1]!.assessment.tier),
      );
    }
  });

  it('day arithmetic is exact across a month and a year boundary', () => {
    expect(daysBetween('2026-09-06', '2026-09-13')).toBe(7);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2027-01-01', '2026-12-31')).toBe(-1);
    expect(daysBetween('2026-01-01', '2027-01-01')).toBe(365);
  });

  it('the windows are ordered campaign < procedural < structural, and `fixed` has none', () => {
    expect(FRESHNESS_WINDOW_DAYS.campaign!).toBeLessThan(FRESHNESS_WINDOW_DAYS.procedural!);
    expect(FRESHNESS_WINDOW_DAYS.procedural!).toBeLessThan(FRESHNESS_WINDOW_DAYS.structural!);
    /*
     * SUPERSEDED IN PART, and recorded. `fixed` was added when the freshness programme was found
     * to be reporting a clean queue while covering barely a third of the corpus. Its window is
     * `null` rather than a large number on purpose: a very long window is an appointment nobody
     * should keep, and a queue full of those is a queue nobody keeps.
     */
    expect(FRESHNESS_WINDOW_DAYS.fixed, 'a fixed source was given a fake window').toBeNull();
  });
});

/* ---------------------------------------------------------------------- */
/* 9-12. The United Kingdom is three systems                               */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — England and Wales is not the United Kingdom', () => {
  const EW_SOURCES = ['ew-police-eligibility-criteria', 'ew-joining-police-entry-routes'];

  it('the England and Wales sources record their own scope', () => {
    for (const id of EW_SOURCES) {
      const s = getSource(id)!;
      /* Case-insensitive: the corpus writes a scope in capitals for emphasis. */
      expect(s.note).toMatch(/England and Wales/i);
      expect(
        /Scotland|Northern Ireland/.test(s.note ?? ''),
        `${id} does not say what it excludes`,
      ).toBe(true);
    }
  });

  it('the Scottish and Northern Irish sources are scoped to their own systems', () => {
    expect(getSource('uk-scotland-police-recruitment-portal')!.jurisdiction).toBe('GB-SCT');
    expect(getSource('uk-ni-policing-board-psni-recruitment')!.jurisdiction).toBe('GB-NIR');
  });

  it('the page that owns the scope question exists and still owns it', () => {
    const guide = getGuide('what-uk-police-requirements-usually-means');
    expect(guide, 'the UK scope page must exist').toBeDefined();
    const text = [
      ...guide!.definition,
      ...guide!.whyItExists,
      ...guide!.howItWorks,
      ...guide!.variation,
    ]
      .map((b) => (b.kind === 'paragraph' || b.kind === 'callout' ? b.text : ''))
      .join('\n');
    expect(text).toMatch(/43 separate territorial forces/);
    expect(text).toMatch(/does not mention Scotland or Northern Ireland/);
    expect(guide!.sources).toContain('uk-scotland-police-recruitment-portal');
    expect(guide!.sources).toContain('uk-ni-policing-board-psni-recruitment');
  });

  it('no page states a requirement for Scotland or Northern Ireland', () => {
    /*
     * Neither could be content-confirmed, so neither may be stated. This is the guard that
     * stops the gap being filled from general knowledge later.
     */
    const guide = getGuide('what-uk-police-requirements-usually-means')!;
    const text = [...guide.definition, ...guide.whyItExists, ...guide.howItWorks]
      .map((b) => (b.kind === 'paragraph' || b.kind === 'callout' ? b.text : ''))
      .join('\n');
    expect(
      /(?:Scotland|Northern Ireland)[^.]{0,80}requires? (?:a|an|at least|two|five)\b/i.test(
        text,
      ),
      'a requirement is stated for a system that could not be read',
    ).toBe(false);
    expect(guide.uncertainty!.join(' ')).toMatch(/NOT established/i);
  });

  it('no UK-wide claim rests on an England and Wales source', () => {
    const UK_WIDE =
      /\b(?:across the UK|UK[- ]wide|throughout the United Kingdom|in the UK,? (?:police|officers) must)\b/i;
    for (const guide of [
      getGuide('what-uk-police-requirements-usually-means'),
      getGuide('police-recruitment-in-england-and-wales'),
    ]) {
      if (!guide) continue;
      const blocks = [
        ...guide.definition,
        ...guide.whyItExists,
        ...guide.howItWorks,
        ...guide.variation,
        ...guide.rightsAndAccountability,
      ];
      for (const b of blocks) {
        if (b.kind !== 'paragraph' && b.kind !== 'callout') continue;
        if (!UK_WIDE.test(b.text)) continue;
        const sources = b.kind === 'paragraph' ? (b.sources ?? []) : [];
        for (const id of sources) {
          expect(EW_SOURCES).not.toContain(id);
        }
      }
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 13-16. No vacancies, no advice, no evasion                              */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — recruitment information, not a job board and not advice', () => {
  function moduleText(m: (typeof RECRUITMENT_MODULES)[number]['module']): string {
    return [
      /*
       * The TITLE is included, and was not in the first draft. A mutation proof changed a
       * module title to "Police recruitment in Czechia — applications are now open" and the
       * guard did not see it, because it read the summary and the blocks and never the
       * heading the reader sees first.
       */
      m.title,
      m.summary,
      ...m.blocks.map((b) =>
        b.kind === 'paragraph' || b.kind === 'callout'
          ? b.text
          : b.kind === 'list'
            ? b.items.join(' ')
            : b.items.map((i) => `${i.term} ${i.description}`).join(' '),
      ),
      ...(m.uncertainty ?? []),
    ].join('\n');
  }

  it('no recruitment module claims a live vacancy', () => {
    const VACANCY =
      /\b(?:applications? (?:are )?(?:now )?open|open now|currently recruiting|vacanc(?:y|ies) available|\d+ (?:positions?|vacancies) available|closing in \d+ days|apply before)\b/i;
    for (const { country, module } of RECRUITMENT_MODULES) {
      expect(VACANCY.test(moduleText(module)), `${country} claims a live vacancy`).toBe(false);
    }
  });

  it('no recruitment module gives individual eligibility advice', () => {
    const ADVICE =
      /\b(?:you are eligible|you will be accepted|you qualify|we recommend you apply|your best chance|to improve your chances)\b/i;
    for (const { country, module } of RECRUITMENT_MODULES) {
      expect(ADVICE.test(moduleText(module)), `${country} gives individual advice`).toBe(false);
    }
  });

  it('nothing anywhere explains how to defeat vetting, medical or fitness screening', () => {
    const EVASION =
      /\b(?:hide (?:a|your) (?:conviction|condition|diagnosis)|conceal (?:a|your) (?:medical|criminal)|avoid disclosing|get around the vetting|pass the (?:medical|vetting) without|cheat the (?:fitness|test)|fake (?:a|your) (?:certificate|qualification))\b/i;
    for (const { country, module } of RECRUITMENT_MODULES) {
      expect(EVASION.test(moduleText(module)), `${country} describes evasion`).toBe(false);
    }
    for (const s of SOURCES) {
      expect(EVASION.test(s.note ?? ''), `${s.id} describes evasion`).toBe(false);
    }
  });

  it('the public freshness label is derived from real metadata, not from the build', () => {
    /*
     * `verifiedMonth` formats a stored ISO date. It has no access to the clock and cannot
     * produce a month the data does not contain.
     */
    expect(verifiedMonth('2026-09-06')).toBe('September 2026');
    expect(verifiedMonth('2024-02-08')).toBe('February 2024');
    expect(verifiedMonth('2026-12-31')).toBe('December 2026');
    for (const { module } of RECRUITMENT_MODULES) {
      expect(
        module.factsVerifiedOn,
        'a recruitment module with no verification date',
      ).toBeDefined();
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 17-20. Scope, integrity and the audit command itself                    */
/* ---------------------------------------------------------------------- */

describe('Wave 41 — scope and integrity', () => {
  it('every recruitment module cites a source scoped to its own country', () => {
    const ISO: Record<string, string> = {
      germany: 'DE',
      'united-states': 'US',
      ireland: 'IE',
      netherlands: 'NL',
      norway: 'NO',
      czechia: 'CZ',
      'new-zealand': 'NZ',
    };
    for (const { country, module } of RECRUITMENT_MODULES) {
      const expected = ISO[country];
      expect(expected, `${country} has no ISO mapping in this test`).toBeDefined();
      const scoped = module.sources.filter((id) => getSource(id)?.jurisdiction === expected);
      expect(scoped.length, `${country} cites no source for ${expected}`).toBeGreaterThan(0);
    }
  });

  it('no classified source carries control characters or mojibake', () => {
    const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD]/;
    const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00E2\u0080|\u00C2[\u00A0-\u00BF]/;
    for (const s of CLASSIFIED_SOURCES) {
      const text = [s.title, s.publisher, s.note ?? '', s.campaignAnchor ?? ''].join('\n');
      expect(CONTROL.test(text), `${s.id} carries a control character`).toBe(false);
      expect(MOJIBAKE.test(text), `${s.id} carries mojibake`).toBe(false);
    }
  });

  it('international names in the classified sources survive intact', () => {
    const all = CLASSIFIED_SOURCES.map((s) => [s.title, s.note ?? ''].join(' ')).join('\n');
    expect(all).toMatch(/Politihøgskolen/);
    expect(all).toMatch(/Garda Síochána/);
    expect(all).toMatch(/Vorbereitungsdienst/);
  });

  it('the audit command exists, is wired up, and defaults to the clock rather than a test', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.scripts['audit:freshness']).toBe('node scripts/freshness-audit.mjs');
    const script = readFileSync('scripts/freshness-audit.mjs', 'utf8');
    expect(script).toMatch(/--as-of/);
    expect(script).toMatch(/new Date\(\)\.toISOString\(\)/);
    expect(script, 'the audit must never rewrite content').not.toMatch(/writeFileSync/);
  });

  it('every recruitment module is classified end to end', () => {
    expect(RECRUITMENT_MODULES.length).toBeGreaterThanOrEqual(7);
    const classified = RECRUITMENT_MODULES.filter(({ module }) =>
      module.sources.every((id) => getSource(id)?.volatility),
    );
    expect(classified.length).toBe(RECRUITMENT_MODULES.length);
  });
});
