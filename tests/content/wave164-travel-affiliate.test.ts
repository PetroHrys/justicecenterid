import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  COMMERCIAL_RELATIONSHIPS,
  PROHIBITED_COMMERCE_CATEGORIES,
  relationshipForRoute,
} from '@/content/commerce-boundary';
import { DISCLOSURE_LABELS } from '@/content/types';
import {
  TRAVEL_LINKS,
  TRAVEL_LINKS_CHECKED_ON,
  TRAVEL_NEEDS,
  TRAVEL_RELATIONSHIP,
  travelLinksFor,
} from '@/commerce/travel-links';

/**
 * Wave 164: the first commercial relationship, and the guards that keep it where it was put.
 *
 * Wave 45 asserted that no disclosure appears while no relationship exists. That rule does not
 * go away now that one exists — it becomes "no disclosure, and no affiliate link, appears outside
 * the one route the relationship record names". The data guards run always; the output guards
 * run against the exported build.
 */

const OUT = 'out';

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (entry.endsWith('.html')) out.push(path);
  }
  return out;
}

function hostAllowed(href: string, hosts: readonly string[]): boolean {
  const { hostname, protocol } = new URL(href);
  return (
    protocol === 'https:' && hosts.some((h) => hostname === h || hostname.endsWith(`.${h}`))
  );
}

/** The <main> element only: the footer link to /travel is on every page by design. */
function mainOf(html: string): string {
  const match = /<main[\s\S]*?<\/main>/.exec(html);
  return match ? match[0] : '';
}

describe('Wave 164 — the relationship record', () => {
  it('the travel relationship exists and is the only one', () => {
    expect(COMMERCIAL_RELATIONSHIPS.map((r) => r.id)).toEqual(['travelpayouts-travel']);
    expect(relationshipForRoute('/travel')).toBe(TRAVEL_RELATIONSHIP);
  });

  it('the label is declared disclosure vocabulary', () => {
    for (const relationship of COMMERCIAL_RELATIONSHIPS) {
      expect(DISCLOSURE_LABELS as readonly string[]).toContain(relationship.label);
      expect(relationship.since).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(relationship.statement.length).toBeGreaterThanOrEqual(80);
    }
  });

  it('no relationship is attached to an editorial or entity route family', () => {
    const EDITORIAL =
      /^\/(?:countries|police-organisations|police-ranks|police-heritage|police-recruitment|police-training-institutions|institutions|professions|glossary|history|timeline|comparisons|sources|law-enforcement|justice|justice-system|courts|prosecution|corrections|defence|forensics|investigations|public-safety)(?:\/|$)/;
    for (const relationship of COMMERCIAL_RELATIONSHIPS) {
      expect(
        EDITORIAL.test(relationship.route),
        `${relationship.id} is on an editorial route`,
      ).toBe(false);
    }
  });

  it('the relationship carries no factual fields', () => {
    for (const relationship of COMMERCIAL_RELATIONSHIPS) {
      for (const field of ['verifiedOn', 'sources', 'status', 'factsVerifiedOn']) {
        expect(Object.keys(relationship), `${relationship.id} has ${field}`).not.toContain(
          field,
        );
      }
    }
  });

  it('no factual module imports the commercial layer', () => {
    const files: string[] = [];
    const collect = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) collect(path);
        else if (/\.(ts|tsx)$/.test(path)) files.push(path);
      }
    };
    collect('src/content');
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), `${file} imports the commercial layer`).not.toMatch(
        /from ['"]@\/(?:commerce|components\/commerce)\//,
      );
    }
  });
});

describe('Wave 164 — the links', () => {
  it('every link points only at a host the relationship allows', () => {
    for (const link of TRAVEL_LINKS) {
      expect(hostAllowed(link.href, TRAVEL_RELATIONSHIP.linkHosts), link.id).toBe(true);
    }
  });

  it('ids and destinations are unique', () => {
    expect(new Set(TRAVEL_LINKS.map((l) => l.id)).size).toBe(TRAVEL_LINKS.length);
    expect(new Set(TRAVEL_LINKS.map((l) => l.href)).size).toBe(TRAVEL_LINKS.length);
  });

  it('every need has at least one link, and every link belongs to a declared need', () => {
    const needs = new Set<string>(TRAVEL_NEEDS.map((n) => n.id));
    for (const link of TRAVEL_LINKS) expect(needs, link.id).toContain(link.need);
    for (const need of TRAVEL_NEEDS)
      expect(travelLinksFor(need.id).length, need.id).toBeGreaterThan(0);
  });

  it('within a need the order is alphabetical, as the page promises', () => {
    for (const need of TRAVEL_NEEDS) {
      const names = travelLinksFor(need.id).map((l) => l.name);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
    }
  });

  it('each sub ID names its need, so reports split by need', () => {
    const SUB: Record<string, string> = {
      flights: 'travel-flights',
      transfers: 'travel-transfers',
      'car-rental': 'travel-car-rental',
      'mobile-data': 'travel-esim',
      'passenger-rights': 'travel-passenger-rights',
      luggage: 'travel-luggage',
    };
    for (const link of TRAVEL_LINKS) expect(link.subId, link.id).toBe(SUB[link.need]);
  });

  it('no summary or note claims a price, a rating, a ranking or a public-servant discount', () => {
    const text = [
      ...TRAVEL_LINKS.map((l) => l.summary),
      ...TRAVEL_NEEDS.map((n) => n.note),
      TRAVEL_RELATIONSHIP.statement,
    ];
    const FORBIDDEN =
      /\b(?:best|top[- ]rated|cheapest|lowest price|our pick|recommended|exclusive|discount|deal|save \d|[£$€]\s?\d|\d+\s*%|\d(?:[.,]\d)?\s*(?:out of|\/)\s*(?:5|10)|stars?)\b/i;
    for (const sentence of text) {
      expect(sentence, 'a travel string makes a commercial claim').not.toMatch(FORBIDDEN);
    }
  });

  it('no excluded category is listed', () => {
    const BLOB = TRAVEL_LINKS.map((l) => `${l.name} ${l.summary}`).join('\n');
    expect(BLOB).not.toMatch(/\b(?:museum|ticket|attraction|tour)s?\b/i);
    for (const category of PROHIBITED_COMMERCE_CATEGORIES) {
      expect(BLOB.toLowerCase()).not.toContain(category.label.split(',')[0]!.toLowerCase());
    }
  });

  it('the checked date is a real ISO date', () => {
    expect(Number.isNaN(Date.parse(TRAVEL_LINKS_CHECKED_ON))).toBe(false);
  });
});

describe.skipIf(!existsSync(OUT))('Wave 164 — the exported output', () => {
  const travelHtml = existsSync(join(OUT, 'travel.html'))
    ? readFileSync(join(OUT, 'travel.html'), 'utf8')
    : '';

  it('the travel page is exported', () => {
    expect(travelHtml.length).toBeGreaterThan(0);
  });

  it('every affiliate link is labelled before it and marked sponsored', () => {
    const main = mainOf(travelHtml);
    const anchors = [...main.matchAll(/<a\b[^>]*href="(https:[^"]+)"[^>]*>/g)];
    const affiliate = anchors.filter((m) => hostAllowed(m[1]!, TRAVEL_RELATIONSHIP.linkHosts));
    expect(affiliate.length).toBe(TRAVEL_LINKS.length);
    for (const match of affiliate) {
      const tag = match[0];
      expect(tag, `${match[1]} lacks rel=sponsored`).toMatch(/rel="[^"]*\bsponsored\b[^"]*"/);
      expect(tag, `${match[1]} lacks rel=nofollow`).toMatch(/rel="[^"]*\bnofollow\b[^"]*"/);
      expect(tag, `${match[1]} lacks noopener`).toMatch(/rel="[^"]*\bnoopener\b[^"]*"/);
      const before = main.slice(Math.max(0, match.index! - 400), match.index!);
      expect(before, `${match[1]} has no visible label before it`).toContain(
        `>${TRAVEL_RELATIONSHIP.label}<`,
      );
    }
  });

  it('the disclosure comes before the first affiliate link', () => {
    const main = mainOf(travelHtml);
    const disclosure = main.indexOf('This page contains affiliate links');
    const firstLink = main.search(/href="https:\/\/[^"]*tpm\.li\//);
    expect(disclosure).toBeGreaterThan(-1);
    expect(firstLink).toBeGreaterThan(disclosure);
  });

  it('no other exported page carries an affiliate host, a sponsored link or the label', () => {
    const offenders: string[] = [];
    for (const file of walk(OUT)) {
      if (file === join(OUT, 'travel.html')) continue;
      const html = readFileSync(file, 'utf8');
      if (
        /tpm\.li|tp\.media|tpembars|travelpayouts\.com/i.test(html) ||
        /rel="[^"]*\bsponsored\b/.test(html) ||
        mainOf(html).includes(`>${TRAVEL_RELATIONSHIP.label}<`)
      ) {
        offenders.push(file);
      }
    }
    expect(offenders, 'an affiliate link or label escaped /travel').toEqual([]);
  });

  it('no editorial page links into /travel from its content', () => {
    const offenders = walk(OUT).filter((file) => {
      if (/(?:^|\/)(?:travel|editorial-policy|privacy)\.html$/.test(file)) return false;
      return /href="\/travel"/.test(mainOf(readFileSync(file, 'utf8')));
    });
    expect(offenders, 'an editorial page links to the commercial page').toEqual([]);
  });

  it('the page loads no third-party script', () => {
    const scripts = [...travelHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(
      (m) => m[1]!,
    );
    for (const src of scripts) expect(src.startsWith('/'), src).toBe(true);
  });

  it('the editorial policy names the relationship and its page', () => {
    const page = readFileSync(join(OUT, 'editorial-policy.html'), 'utf8');
    for (const relationship of COMMERCIAL_RELATIONSHIPS) {
      expect(page).toContain(relationship.party);
      expect(page).toContain(`href="${relationship.route}"`);
    }
  });

  it('the privacy notice explains what following a travel link does', () => {
    const page = readFileSync(join(OUT, 'privacy.html'), 'utf8');
    expect(page).toMatch(/one page with affiliate links/);
    expect(page).toMatch(/loads no resource from any third party/);
  });
});
