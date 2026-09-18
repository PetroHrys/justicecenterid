import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import {
  REGION_BY_COUNTRY_CODE,
  coverageByRegion,
  statesMissingARegion,
} from '@/content/countries';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 90 — China attempted, and the hub stops claiming to be nearly finished.
 *
 * ---------------------------------------------------------------------------
 * THE HEADLINE A READER SAW
 * ---------------------------------------------------------------------------
 * "35 of 34 countries have researched coverage." Live, on the page somebody lands on to find out
 * what this site covers.
 *
 * The arithmetic compared DOSSIERS against STATES — 35 dossiers, 33 states, because the United
 * Kingdom contributes three legal systems and one country code — and produced a number larger than
 * its own denominator.
 *
 * The framing was worse and would have survived the arithmetic being fixed. "N of M" invites a
 * reader to take M for the universe, and M was 34 only because the planning queue held one entry.
 * A reader would conclude the site was within one country of finished. It describes 33 states out
 * of roughly two hundred.
 *
 * Every other page here is honest about its shape — the timeline states its European weighting, the
 * comparisons name what they omit. The country hub, where a reader goes precisely to learn the
 * shape, implied there was barely any left to learn.
 */

const RECORD = 'docs/research/wave-90-china-and-coverage.md';
const doc = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');
const hub = () => readFileSync('out/countries.html', 'utf8');

const publishedCodes = new Set(PUBLISHED_DOSSIERS.map((d) => d.countryCode));

describe('Wave 90 — the hub states what it covers, not a ratio', () => {
  it('never renders a count larger than its own denominator', () => {
    /*
     * The defect, asserted on the exported page rather than on the component. It reached a reader,
     * so the guard reads what a reader got.
     */
    const rendered = hub();
    const ratios = [...rendered.matchAll(/(\d+) of (\d+) (?:countries|states)/g)];
    for (const [whole, left, right] of ratios) {
      expect(
        Number(left),
        `the hub renders "${whole}", a count larger than what it is out of`,
      ).toBeLessThanOrEqual(Number(right));
    }
  });

  it('distinguishes legal systems from states', () => {
    /*
     * The unit confusion that produced the broken headline. Three dossiers describe legal systems
     * inside one state, and counting them as three countries overstates the reach by exactly the
     * amount that matters.
     */
    expect(PUBLISHED_DOSSIERS.length, 'the dossier count changed under this guard').toBe(35);
    expect(publishedCodes.size, 'the state count changed under this guard').toBe(33);
    expect(hub(), 'the hub stopped distinguishing legal systems from states').toMatch(
      /35 legal systems described, in 33 states/,
    );
  });

  it('says what that is out of, in the reader’s terms', () => {
    expect(hub(), 'the hub no longer says how small its coverage is against the world').toMatch(
      /roughly two hundred states/,
    );
  });

  it('names absences as unresearched rather than unremarkable', () => {
    /*
     * The sentence that decides whether a gap misleads. A reader who sees no China page must not
     * be able to read that as "nothing worth saying" or as "presumably like the others".
     */
    const rendered = hub();
    expect(rendered, 'the statement of what is absent is gone').toMatch(
      /nothing here on China/i,
    );
    expect(rendered, 'absence is no longer explained as unresearched').toMatch(
      /the research has not been done/i,
    );
    expect(
      rendered,
      'the page no longer refuses the inference that an absent system resembles a described one',
    ).toMatch(/never a claim that it resembles one described here/i);
  });

  it('shows where the coverage actually sits', () => {
    const rendered = hub();
    for (const { region, states } of coverageByRegion(publishedCodes)) {
      expect(rendered, `the hub no longer shows the ${region} count`).toContain(region);
      expect(rendered, `the ${region} count is missing`).toMatch(
        new RegExp(`${region.replace(/[()]/g, '\\$&')}[^0-9]{0,40}${states}`),
      );
    }
  });
});

describe('Wave 90 — the regional shape is derived and cannot drift', () => {
  it('every covered state has a region recorded', () => {
    /*
     * The mechanism that keeps the statement true as the coverage changes. A new country cannot be
     * added without its region being stated, because this fails the moment one is missing.
     */
    expect(
      statesMissingARegion(publishedCodes),
      'a country is published with no region recorded, so the hub cannot say where the coverage is',
    ).toEqual([]);
  });

  it('the map holds no region for a state that is not covered', () => {
    /*
     * The other direction. A stale entry for a country that was never published would inflate no
     * count today and would quietly become wrong the day that country arrived under another name.
     */
    const stale = Object.keys(REGION_BY_COUNTRY_CODE).filter(
      (code) => !publishedCodes.has(code),
    );
    expect(stale, 'the region map names states this site does not cover').toEqual([]);
  });

  it('Europe is still the largest share, and the page does not hide it', () => {
    /*
     * Not a target — a fact, and one the page is supposed to state rather than obscure. If this
     * ever stops being true the statement should change, and this failing is how anyone notices.
     */
    const byRegion = coverageByRegion(publishedCodes);
    expect(byRegion[0]!.region, 'Europe is no longer the largest share').toBe('Europe');
    expect(byRegion[0]!.states, 'the European share collapsed without the page changing').toBe(
      18,
    );
  });
});

describe('Wave 90 — China was attempted and nothing was published', () => {
  it('there is no China dossier and no China route', () => {
    expect(
      COUNTRY_DOSSIERS.map((d) => d.slug),
      'a China dossier was published without the sources to support one',
    ).not.toContain('china');
    expect(
      PUBLIC_ROUTE_PATHS.filter((p) => p.startsWith('/countries/china')),
      'a China route exists',
    ).toEqual([]);
  });

  it('records every host tried and what each did', () => {
    const text = doc();
    for (const host of ['english.court.gov.cn', 'spp.gov.cn', 'mps.gov.cn', 'npc.gov.cn']) {
      expect(text, `${host} is no longer in the access table`).toContain(host);
    }
    expect(text, 'the refusal to bypass is gone').toMatch(/No bot protection was bypassed/);
  });

  it('distinguishes the empty shells from the refusals', () => {
    /*
     * The court's inner pages return headings with no body — a client-rendered site, not a refusal,
     * and the same shape that turned out to have a static route on two other national portals. A
     * record that called it a wall would tell the next attempt to stop looking.
     */
    const text = doc();
    expect(text, 'the shell finding is gone').toMatch(/empty shell/i);
    expect(text, 'the record no longer points at the static-route method').toMatch(
      /static route the way the Swiss federal portal and\s*the Japanese statute portal/i,
    );
  });

  it('carries the editorial warning without settling it', () => {
    const text = doc();
    expect(text, 'the editorial question is gone').toMatch(
      /say nothing about whether that structure\s*operates as described/i,
    );
    expect(text, 'the decline is no longer identified as one about access').toMatch(
      /This is an access decline, not an editorial one/,
    );
  });
});
