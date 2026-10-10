import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  RECRUITMENT_DESTINATIONS,
  destinationsBySystem,
  destinationFreshness,
} from '@/content/recruitment-destinations';
import { RECRUITMENT_DESTINATION_KINDS } from '@/content/types';
import { getSource } from '@/content/sources';
import { getPoliceInstitution } from '@/content/police-institutions';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { reviewPriority } from '@/content/freshness';

/**
 * Wave 44: a recruitment product that declined to become a job board.
 *
 * ---------------------------------------------------------------------------
 * WHAT THESE GUARDS ARE DEFENDING
 * ---------------------------------------------------------------------------
 * The wave's deliverable is a REFUSAL as much as a registry: the live-vacancy pilot was
 * declined because condition 10 of the gate — a stale listing cannot remain silently open — is
 * unmeetable on a static export with no scheduled rebuild. A refusal decays in three ways, and
 * each has guards below.
 *
 *   1. THE MODEL GROWS A VACANCY. Someone adds `status`, `closingDate` or `salary` to
 *      RecruitmentDestination and the registry becomes a job board without a decision ever
 *      being taken. Guarded by asserting the ABSENT fields, not the present ones.
 *
 *   2. THE PROSE CLAIMS WHAT THE MODEL CANNOT. The type stays clean and a page says "now
 *      recruiting". Guarded on the rendered page text, assertion-aware, because the page
 *      legitimately contains the sentence explaining that it does NOT list vacancies.
 *
 *   3. THE DECISION IS QUIETLY REVERSED. The decision document disappears, or JobPosting
 *      appears in the output. Guarded on both.
 *
 * ---------------------------------------------------------------------------
 * WHY THE SOURCE, NOT THE DESTINATION, HOLDS THE DATES
 * ---------------------------------------------------------------------------
 * A destination is exactly as fresh as the source behind it. Storing a second `verifiedOn` on
 * the destination would let the two disagree, and the disagreement would favour whichever one
 * an author last remembered to edit. So the destination stores NO date at all, and the guards
 * assert that absence as strictly as they assert the presence of the source.
 */

const PAGE = 'src/app/police-recruitment/page.tsx';
const DECISION_DOC = 'docs/research/wave-44-vacancy-decision.md';
const OUT = 'out';

/**
 * The hub page's own source, with block comments removed and whitespace collapsed.
 *
 * Both steps are necessary and both were learned by a guard firing on itself. The comment
 * above the component explains that the page runs no countdown — and the countdown guard
 * matched that explanation. The disclaimer guard then failed because Prettier had wrapped the
 * sentence it was looking for across three lines.
 */
function pageSource(): string {
  return readFileSync(PAGE, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\s+/g, ' ');
}

/** Every string the hub page renders to a reader, with markup and imports removed. */
function pageProse(): string {
  const raw = readFileSync(PAGE, 'utf8');
  const body = raw
    /* Strip imports and JSX expression containers — those are code, not prose. */
    .replace(/^import[\s\S]*?from '[^']+';$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{[^{}]*\}/g, ' ');
  return body;
}

/** Sentences, with any sentence that DENIES something excluded. */
function assertedSentences(text: string): string[] {
  const DENIAL =
    /\b(no|not|never|cannot|can’t|can't|does not|doesn’t|doesn't|without|nothing|neither|nor|refus\w*|decline\w*|must not|may not|is not|are not|rather than|instead of)\b/i;
  return text
    .split(/(?<=[.!?])\s+|\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !DENIAL.test(s));
}

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (entry.endsWith('.html')) out.push(path);
  }
  return out;
}

/* ---------------------------------------------------------------------- */
/* 1. A recruitment page is not a vacancy — enforced in the type            */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — the model cannot express a vacancy', () => {
  it('no destination carries an opening, a status, a deadline, a count or a salary', () => {
    /*
     * The point of listing the FORBIDDEN fields rather than checking the allowed ones is that
     * a new field arrives by being added, and an allow-list would have to be remembered.
     */
    const FORBIDDEN = [
      'status',
      'openingDate',
      'closingDate',
      'closesOn',
      'opensOn',
      'deadline',
      'vacancyCount',
      'positions',
      'salary',
      'pay',
      'applicants',
      'isOpen',
      'open',
    ];
    for (const destination of RECRUITMENT_DESTINATIONS) {
      for (const field of FORBIDDEN) {
        expect(
          Object.prototype.hasOwnProperty.call(destination, field),
          `${destination.id} has grown a ${field} field — the vacancy decision has been reversed without being taken`,
        ).toBe(false);
      }
    }
  });

  it('the type registry declares no vacancy-lifecycle vocabulary', () => {
    const types = readFileSync('src/content/types.ts', 'utf8');
    for (const word of ['VACANCY_STATUSES', 'JobPosting', 'VacancyRecord', 'JOB_STATUSES']) {
      expect(types.includes(word), `types.ts declares ${word}`).toBe(false);
    }
  });

  it('every destination kind is one of the five declared kinds', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      expect(
        RECRUITMENT_DESTINATION_KINDS as readonly string[],
        `${destination.id} has an undeclared kind`,
      ).toContain(destination.kind);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 2. Every destination is sourced, and the source carries the dates        */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — a destination is exactly as verified as its source', () => {
  it('every destination names a source that exists and was content-confirmed', () => {
    expect(RECRUITMENT_DESTINATIONS.length).toBeGreaterThanOrEqual(10);
    for (const destination of RECRUITMENT_DESTINATIONS) {
      const source = getSource(destination.sourceId);
      expect(source, `${destination.id} cites a source that does not exist`).toBeDefined();
      expect(
        source!.verificationMethod,
        `${destination.id} rests on a source that was not content-confirmed`,
      ).toBe('content-confirmed');
      expect(source!.url, `${destination.id} rests on a source with no URL`).toBeTruthy();
    }
  });

  it('no destination stores its own verification date', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      for (const field of [
        'verifiedOn',
        'factsVerifiedOn',
        'accessedOn',
        'checkedOn',
        'sourceLastCheckedOn',
        'health',
        'sourceHealth',
      ]) {
        expect(
          Object.prototype.hasOwnProperty.call(destination, field),
          `${destination.id} stores ${field}, which can now disagree with the source`,
        ).toBe(false);
      }
    }
  });

  it('freshness is derived from the source and is present for every destination', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      const freshness = destinationFreshness(destination);
      expect(
        freshness.verifiedOn,
        `${destination.id} resolves to no verification date`,
      ).toBeTruthy();
      expect(freshness.health, `${destination.id} resolves to no health state`).toBeTruthy();
    }
  });

  it('every destination source is classified for the review queue', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      const source = getSource(destination.sourceId)!;
      expect(
        source.volatility,
        `${destination.id} rests on an unclassified source and will never be reviewed`,
      ).toBeTruthy();
      /*
       * Frozen date, deliberately. A guard that reads the clock fails on a day nobody
       * changed anything, which trains the reader to ignore it.
       *
       * ADVANCED TO 2026-09-19 IN WAVE 104, because the frozen date had fallen behind the corpus:
       * a queue closure re-read several of these sources and advanced their verification dates, and
       * a source verified AFTER the frozen as-of reads as "verification date is in the future".
       * The date is a snapshot of when the check was last made, not a rule about evidence, so
       * moving it forward is maintenance rather than a weakening — the assertion is unchanged.
       */
      /*
       * ADVANCED TO 2026-10-10 IN WAVE 158, for the reason above: the review of the scheduled
       * monitor's backlog re-read de-berlin-polizei-studium, whose wording had changed, and moved
       * its verification date past the frozen as-of.
       */
      const assessment = reviewPriority(source, '2026-10-10');
      expect(
        assessment.tier,
        `${destination.id} rests on a source already overdue on the day it was published`,
      ).not.toBe('overdue');
    }
  });

  it('no destination points at an archive or caching host', () => {
    const BANNED = /archiv\.policie\.gov\.cz|web\.archive\.org|archive\.today|webcache\./i;
    for (const destination of RECRUITMENT_DESTINATIONS) {
      const url = getSource(destination.sourceId)!.url!;
      expect(BANNED.test(url), `${destination.id} cites an archived copy as current`).toBe(
        false,
      );
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 3. Employer semantics — the distinction the registry exists to keep      */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — a training provider is not a recruiting authority', () => {
  it('every non-employer destination says so in its employer note', () => {
    const NOT_EMPLOYERS = [
      'training-institution-admissions',
      'national-recruitment-service',
      'governance-referral',
    ];
    for (const destination of RECRUITMENT_DESTINATIONS) {
      if (!NOT_EMPLOYERS.includes(destination.kind)) continue;
      expect(
        destination.employerNote,
        `${destination.id} is a ${destination.kind} and does not say who employs`,
      ).toBeTruthy();
      expect(
        destination.employerNote,
        `${destination.id} does not deny being an employer`,
      ).toMatch(/NOT AN EMPLOYER|NOT AN EMPLOYER AND NOT A RECRUITMENT PAGE/);
    }
  });

  it('the training-institution and national-service distinctions are both actually used', () => {
    const kinds = new Set(RECRUITMENT_DESTINATIONS.map((d) => d.kind));
    expect(
      kinds,
      'no training-institution destination — the distinction is untested',
    ).toContain('training-institution-admissions');
    expect(kinds, 'no national-recruitment-service destination').toContain(
      'national-recruitment-service',
    );
  });

  it('no destination field carries raw Markdown', () => {
    /*
     * These strings are rendered as TEXT. The guide layer resolves `[text](/route)` through the
     * internal-link resolver, and nothing here does — so a Markdown link in a destination field
     * reaches the reader as literal brackets and a URL. It is the Wave 10 misconception fault
     * in a new registry, found by a programme-wide mutation that walked straight past every
     * Wave 44 guard.
     */
    const MARKDOWN = /\[[^\]]+\]\([^)]+\)|(?:^|\s)[*_]{1,2}\w|^#{1,6}\s|^\s*[-*]\s/;
    for (const destination of RECRUITMENT_DESTINATIONS) {
      const fields: [string, string][] = [
        ['title', destination.title],
        ['publisher', destination.publisher],
        ['whatItCovers', destination.whatItCovers],
        ['employerNote', destination.employerNote ?? ''],
        ...destination.limits.map((limit, i): [string, string] => [`limit ${i + 1}`, limit]),
      ];
      for (const [where, text] of fields) {
        expect(
          MARKDOWN.test(text),
          `${destination.id} carries raw Markdown in ${where}, which renders literally`,
        ).toBe(false);
      }
    }
  });

  it('every destination states what it does not establish', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      expect(
        destination.limits.length,
        `${destination.id} states no limits at all`,
      ).toBeGreaterThanOrEqual(1);
      for (const limit of destination.limits) {
        expect(limit.length, `${destination.id} has an empty limit`).toBeGreaterThan(20);
      }
    }
  });

  it('every institution slug resolves to a published police organisation', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      if (!destination.institutionSlug) continue;
      expect(
        getPoliceInstitution(destination.institutionSlug),
        `${destination.id} links to ${destination.institutionSlug}, which is not published`,
      ).toBeDefined();
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 4. Campaign scope — a closed competition is not a standing rule          */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — a campaign never becomes permanent recruitment', () => {
  it('every campaign-scoped source is presented as a campaign document', () => {
    for (const destination of RECRUITMENT_DESTINATIONS) {
      const source = getSource(destination.sourceId)!;
      if (source.volatility !== 'campaign') continue;
      /*
       * Two kinds are legitimate for a campaign-anchored source: a document about one named
       * competition, and a training institution's cycle-anchored admissions page. What is NOT
       * legitimate is a campaign source presented as a standing force portal.
       */
      expect(
        ['campaign-document', 'training-institution-admissions'],
        `${destination.id} presents a campaign-anchored source as standing recruitment`,
      ).toContain(destination.kind);
      expect(
        source.campaignAnchor,
        `${destination.id} rests on a campaign source with no anchor`,
      ).toBeTruthy();
    }
  });

  it('the campaign destination declares the competition closed', () => {
    const campaign = RECRUITMENT_DESTINATIONS.find((d) => d.kind === 'campaign-document');
    expect(campaign, 'the campaign-document kind is declared but unused').toBeDefined();
    expect(
      campaign!.limits.join(' '),
      'the closed competition is not stated as closed',
    ).toMatch(/CLOSED COMPETITION/);
  });

  it('no destination restates a campaign date as a requirement', () => {
    /*
     * The 2024 Garda age window closed at midnight on 8 February 2024. It may be described as
     * a thing that closed; it may never appear as a live condition. Any four-digit year or
     * explicit date in `whatItCovers` — the field that describes what the reader will find —
     * is treated as a restatement.
     */
    /*
     * EVERY reader-facing field, not just `whatItCovers`. A mutation put "aged 18 to 35 on 8
     * February 2024" into a `limits` entry and walked past a guard that was only reading the
     * description — and `limits` is the worse place for it, because a reader takes that field
     * as the qualification on everything else.
     *
     * The campaign-document kind is exempt by design: its whole purpose is to say that a dated
     * competition existed and has closed, which cannot be done without the date.
     */
    for (const destination of RECRUITMENT_DESTINATIONS) {
      if (destination.kind === 'campaign-document') continue;
      const fields: [string, string][] = [
        ['what it covers', destination.whatItCovers],
        ['its employer note', destination.employerNote ?? ''],
        ...destination.limits.map((limit, i): [string, string] => [`limit ${i + 1}`, limit]),
      ];
      for (const [where, text] of fields) {
        expect(text, `${destination.id} puts a dated condition in ${where}`).not.toMatch(
          /\b(19|20)\d{2}\b/,
        );
      }
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 5. Geographic scope — England and Wales is not the United Kingdom        */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — a system is never enlarged into a state', () => {
  it('the three UK systems are held apart and none claims the others', () => {
    const uk = RECRUITMENT_DESTINATIONS.filter((d) => d.countryCode.startsWith('GB'));
    expect(new Set(uk.map((d) => d.countryCode)).size, 'the UK systems have merged').toBe(3);
    for (const destination of uk) {
      expect(
        destination.countryName,
        `${destination.id} calls a UK system the United Kingdom`,
      ).not.toMatch(/United Kingdom|^UK$|Britain/i);
    }
  });

  it('no destination text turns one system into a whole state', () => {
    const text = RECRUITMENT_DESTINATIONS.map((d) =>
      [d.whatItCovers, d.employerNote ?? '', ...d.limits].join(' '),
    ).join('\n');
    /*
     * The forbidden thing is ATTRIBUTION, not the token. "Applicants must have lived in the UK
     * for at least three years" is what Police Scotland's page says, and the UK there is a
     * place of residence, not the jurisdiction imposing the rule — Scotland is. What must never
     * appear is a requirement attributed TO the United Kingdom, because no such requirement
     * exists: England and Wales, Scotland and Northern Ireland recruit separately.
     *
     * This guard was narrowed from a bare-token ban after it fired on that sentence, and
     * narrowed once more when "lived in the UK" still matched an "in the UK" clause. "Across"
     * and "throughout" enlarge a scope; "in", in a residency condition, does not. The rule the
     * guard encodes is unchanged in both cases; the encoding was wrong.
     */
    const STATE_ATTRIBUTION =
      /\b(?:UK|United Kingdom|British)[- ](?:wide|police|forces?|requirements?|law)\b|\b(?:across|throughout|anywhere in) the (?:UK|United Kingdom)\b|\bthe (?:UK|United Kingdom) (?:requires?|sets?|publishes?|recruits?)\b/i;
    const LAND_ATTRIBUTION =
      /\ball of Germany\b|\bGermany (?:requires?|recruits?|sets?)\b|\bGerman police (?:require|recruit)\b|\bacross Germany\b/i;
    for (const sentence of assertedSentences(text)) {
      expect(sentence, 'a requirement has been attributed to the United Kingdom').not.toMatch(
        STATE_ATTRIBUTION,
      );
      expect(sentence, 'a Land requirement has been attributed to Germany').not.toMatch(
        LAND_ATTRIBUTION,
      );
    }
  });

  it('the destinations span at least eight systems', () => {
    expect(destinationsBySystem().length).toBeGreaterThanOrEqual(8);
  });
});

/* ---------------------------------------------------------------------- */
/* 6. The published page claims nothing about openness                     */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — the hub page never claims to know what is open', () => {
  it('the route exists and is a hub, not a job family', () => {
    expect(PUBLIC_ROUTE_PATHS).toContain('/police-recruitment');
    for (const forbidden of ['/jobs', '/vacancies', '/careers', '/apply']) {
      expect(
        PUBLIC_ROUTE_PATHS.filter((p) => p === forbidden || p.startsWith(`${forbidden}/`)),
        `${forbidden} exists without a vacancy pilot`,
      ).toEqual([]);
    }
  });

  it('no asserted sentence claims a vacancy, an opening or a deadline', () => {
    const FABRICATION =
      /\b(now recruiting|currently recruiting|vacanc(?:y|ies) available|apply now|applications close|closing soon|positions available|openings? available|hiring now|last chance|don’t miss|dont miss)\b/i;
    for (const sentence of assertedSentences(pageProse())) {
      expect(sentence, 'the recruitment hub asserts an opening').not.toMatch(FABRICATION);
    }
  });

  it('the page runs no countdown and performs no date arithmetic', () => {
    const raw = pageSource();
    for (const pattern of [
      /days? (?:left|remaining|to go)/i,
      /countdown/i,
      /Date\.now\(\)/,
      /new Date\(/,
      /setInterval|setTimeout/,
    ]) {
      expect(pattern.test(raw), `the hub page contains ${pattern}`).toBe(false);
    }
  });

  it('the page collects nothing from the reader', () => {
    const raw = pageSource();
    for (const element of ['<form', '<input', '<textarea', '<select', '<button']) {
      expect(raw.includes(element), `the hub page contains ${element}`).toBe(false);
    }
  });

  it('the page states that it is not a list of vacancies', () => {
    const raw = pageSource();
    expect(raw, 'the scope denial has been removed').toMatch(/not a list of vacancies/i);
  });

  it('the page carries an affiliation disclaimer naming its independence', () => {
    const raw = pageSource();
    expect(raw, 'the affiliation disclaimer has been removed').toMatch(
      /not connected to, endorsed by, or acting for any police service/i,
    );
    expect(raw, 'the disclaimer no longer names independence').toMatch(
      /independent reference publication/i,
    );
  });

  it('the page names no employer partnership and no sponsor', () => {
    const PARTNERSHIP =
      /\b(in partnership with|official partner|recruitment partner|sponsored by|our partners|works with us|trusted partner)\b/i;
    for (const sentence of assertedSentences(pageProse())) {
      expect(sentence, 'the hub claims a relationship that does not exist').not.toMatch(
        PARTNERSHIP,
      );
    }
  });

  it('the page offers no application advice and no assessment guidance', () => {
    /*
     * The safety boundary of the whole programme. A recruitment page is exactly where advice
     * on passing vetting, concealing a medical condition or preparing for an interview would
     * arrive, and it must never arrive.
     */
    const COACHING =
      /\b(how to pass|tips for passing|beat the|practice test|sample answers|model answers|what to say|improve your chances|boost your application|interview preparation|get around|avoid disclosing)\b/i;
    /*
     * Assertion-aware, because the page's own list of what it cannot tell a reader contains
     * the sentence "does not publish application coaching, test practice, interview
     * preparation" — a denial, and the strongest one on the page.
     */
    for (const sentence of assertedSentences(pageSource())) {
      expect(sentence, 'the hub coaches an applicant').not.toMatch(COACHING);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 7. The decision itself stays taken                                      */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — the declined pilot stays declined', () => {
  it('the decision document exists and records the decline in terms', () => {
    expect(existsSync(DECISION_DOC), 'the vacancy decision has been deleted').toBe(true);
    const text = readFileSync(DECISION_DOC, 'utf8');
    /*
     * BOTH statements, not either. A mutation replaced the stated decision in the body and the
     * guard passed on the document's own TITLE — the same alternation failure the Wave 43
     * threshold guard was rewritten for. A document may not keep a decisive heading over a
     * body that no longer decides anything.
     */
    expect(text, 'the title no longer states the decline').toMatch(
      /^# LIVE VACANCY PILOT DECLINED$/m,
    );
    expect(text, 'the decision is no longer stated in the body').toMatch(
      /^\*\*LIVE VACANCY PILOT DECLINED\.\*\*$/m,
    );
    expect(text, 'the deciding condition is no longer named').toMatch(
      /stale listing cannot remain silently open/i,
    );
    expect(text, 'the reason has been softened from unmeetable to pending').toMatch(
      /unmeetable by this architecture/i,
    );
  });

  it('all ten gate conditions are still assessed, not summarised away', () => {
    const text = readFileSync(DECISION_DOC, 'utf8');
    for (let n = 1; n <= 10; n += 1) {
      expect(
        new RegExp(`^\\| (?:\\*\\*)?${n}(?:\\*\\*)? +\\|`, 'm').test(text),
        `gate condition ${n} is no longer assessed`,
      ).toBe(true);
    }
  });

  it('the employer-product firewall and the alerts decision are both recorded', () => {
    const employer = 'docs/research/wave-44-employer-product-architecture.md';
    const alerts = 'docs/research/wave-44-alerts-evaluation.md';
    expect(existsSync(employer), 'the employer firewall has been deleted').toBe(true);
    expect(existsSync(alerts), 'the alerts decision has been deleted').toBe(true);
    const firewall = readFileSync(employer, 'utf8');
    expect(firewall).toMatch(/PAID PROFILE ENHANCEMENT ≠ FACTUAL STATUS/);
    expect(firewall).toMatch(/SPONSORSHIP ≠ ENDORSEMENT/);
    expect(firewall).toMatch(/ADVERTISEMENT ≠ OFFICIAL SOURCE/);
    expect(readFileSync(alerts, 'utf8')).toMatch(/NO ALERTS/);
  });

  it('no commercial or employer module has entered the content layer', () => {
    const registry = readFileSync('src/content/recruitment-destinations.ts', 'utf8');
    for (const word of ['sponsor', 'affiliate', 'advertisement', 'paid', 'promoted']) {
      expect(
        new RegExp(`\\b${word}`, 'i').test(registry.replace(/\/\*[\s\S]*?\*\//g, '')),
        `the registry code mentions ${word} outside its documentation`,
      ).toBe(false);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 7b. The hub is joined to the corpus, not an island                      */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — the recruitment hub is reachable from the corpus', () => {
  const hasBuild = existsSync(OUT);

  it.skipIf(!hasBuild)('has inbound links from three different families', () => {
    /*
     * Wave 40 measured this and found every rank and heritage page had exactly ONE inbound
     * link from outside its own family — its own hub — because the footer is chrome, not
     * discovery. The recruitment hub shipped in the same state and this is what fixed it.
     *
     * Counted from MAIN content only, and required across families, because a cluster that
     * links to itself is not connected to anything.
     */
    const inbound = new Set<string>();
    for (const file of walk(OUT)) {
      const html = readFileSync(file, 'utf8');
      const main = /<main[\s\S]*?<\/main>/.exec(html);
      if (!main) continue;
      if (!/href="\/police-recruitment"/.test(main[0])) continue;
      inbound.add(`/${file.replace(/^out\//, '').replace(/\.html$/, '')}`);
    }

    const families = {
      'country modules': [...inbound].filter((p) => /^\/countries\/[^/]+\//.test(p)),
      guides: [...inbound].filter((p) => /^\/law-enforcement\/[^/]+$/.test(p)),
      'police organisations': [...inbound].filter((p) => /^\/police-organisations\//.test(p)),
    };
    for (const [family, pages] of Object.entries(families)) {
      expect(pages.length, `no ${family} page links to the recruitment hub`).toBeGreaterThan(0);
    }
    expect(inbound.size, 'the recruitment hub is weakly linked').toBeGreaterThanOrEqual(10);
  });

  it.skipIf(!hasBuild)(
    'every country with a destination links to the hub from its module',
    () => {
      for (const destination of RECRUITMENT_DESTINATIONS) {
        if (!destination.countrySlug) continue;
        const file = `out/countries/${destination.countrySlug}/police-recruitment.html`;
        if (!existsSync(file)) continue;
        expect(
          readFileSync(file, 'utf8').includes('href="/police-recruitment"'),
          `${destination.countrySlug} does not link back to the recruitment hub`,
        ).toBe(true);
      }
    },
  );
});

/* ---------------------------------------------------------------------- */
/* 8. Structured data, measured on the exported output                     */
/* ---------------------------------------------------------------------- */

describe('Wave 44 — no JobPosting anywhere in the output', () => {
  const hasBuild = existsSync(OUT);

  it.skipIf(!hasBuild)('no exported page declares a JobPosting type', () => {
    /*
     * Parsed structurally rather than matched as a substring. A substring guard would fire on
     * a page that merely explains why JobPosting is not used — which this platform's research
     * documents do — and would miss a type nested inside a graph.
     */
    const types = new Set<string>();
    for (const file of walk(OUT)) {
      const html = readFileSync(file, 'utf8');
      for (const match of html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      )) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(match[1]!.replace(/&quot;/g, '"'));
        } catch {
          continue;
        }
        const collect = (node: unknown): void => {
          if (Array.isArray(node)) node.forEach(collect);
          else if (node && typeof node === 'object') {
            const value = (node as Record<string, unknown>)['@type'];
            if (typeof value === 'string') types.add(value);
            if (Array.isArray(value)) value.forEach((v) => types.add(String(v)));
            Object.values(node as Record<string, unknown>).forEach(collect);
          }
        };
        collect(parsed);
      }
    }
    expect(types.size, 'no structured data was parsed at all').toBeGreaterThan(0);
    for (const forbidden of ['JobPosting', 'Product', 'Offer', 'AggregateRating', 'Review']) {
      expect(types, `the output declares ${forbidden}`).not.toContain(forbidden);
    }
  });

  it.skipIf(!hasBuild)('the internal Wave 44 decision documents are not published', () => {
    for (const name of [
      'wave-44-vacancy-decision',
      'wave-44-employer-product-architecture',
      'wave-44-alerts-evaluation',
    ]) {
      expect(
        walk(OUT).some((f) => f.includes(name)),
        `${name} has leaked into the published output`,
      ).toBe(false);
    }
  });
});
