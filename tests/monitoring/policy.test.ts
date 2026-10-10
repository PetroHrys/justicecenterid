import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  KNOWN_ACCESS_LIMITATIONS,
  LIMITS,
  accessLimitation,
  monitoredSources,
  monitoringPlan,
  policyFor,
} from '@/monitoring/policy';
import { SOURCES } from '@/content/sources';
import type { SourceRecord } from '@/content/types';

/**
 * Which sources are observed, how, and — the part that matters most — which are deliberately
 * not observed at all.
 *
 * ---------------------------------------------------------------------------
 * A LIMITATION IS A RECORD, NOT A PROBLEM TO SOLVE
 * ---------------------------------------------------------------------------
 * Several publishers in this corpus answer 403 to an automated request and serve the document
 * normally to a browser. There is an obvious way to "fix" that and it is forbidden: a browser
 * user agent, a headless browser, a proxy. Using any of them would mean every freshness claim
 * on this platform rested on having ignored a publisher's stated wish, which is a worse
 * position than having a gap.
 *
 * So those hosts are `manual-only`, the reason is carried into the report, and the guard below
 * asserts that the list is populated and reasoned rather than empty.
 */

const source = (over: Partial<SourceRecord> = {}): SourceRecord => ({
  id: 'test',
  type: 'government',
  title: 'T',
  publisher: 'P',
  url: 'https://example.gov/doc',
  volatility: 'procedural',
  ...over,
});

describe('eligibility', () => {
  it('an ordinary HTTPS HTML source is observed in content mode', () => {
    const policy = policyFor(source());
    expect(policy.eligible).toBe(true);
    expect(policy.mode).toBe('content');
    expect(policy.expectedContentTypes).toContain('text/html');
  });

  it('a source with no URL is not eligible and says why', () => {
    const policy = policyFor(source({ url: undefined }));
    expect(policy.eligible).toBe(false);
    expect(policy.mode).toBe('manual-only');
    expect(policy.limitation).toMatch(/No URL/);
  });

  it('a source whose URL fails the safety policy is refused before any request', () => {
    const policy = policyFor(source({ url: 'http://example.gov/doc' }));
    expect(policy.eligible).toBe(false);
    expect(policy.limitation).toMatch(/non-https-protocol/);
  });

  it('a source verified offline is never fetched', () => {
    const policy = policyFor(source({ verificationMethod: 'offline' }));
    expect(policy.eligible).toBe(false);
    expect(policy.limitation).toMatch(/offline/i);
  });

  it('a PDF is availability-only, for a reason that is true of this corpus', () => {
    /*
     * This asserted /generation timestamp/ until Wave 124 measured the claim. Every PDF in the
     * corpus is byte-identical across successive fetches, eight of nine serve an ETag and all
     * nine a Last-Modified, one of them dated 2015 — so none of them is regenerated per request
     * and the old sentence described nothing here.
     *
     * The replacement is asserted on the part that is load-bearing and checkable: there is no
     * reader, therefore no anchor, therefore a fingerprint that would name nothing. A guard on
     * the word "PDF" alone would have passed the false sentence too.
     */
    const policy = policyFor(source({ url: 'https://example.gov/booklet.pdf' }));
    expect(policy.mode).toBe('availability');
    expect(policy.eligible).toBe(true);
    expect(policy.expectedContentTypes).toEqual(['application/pdf']);
    /*
     * Wave 131 built a sandboxed PDF reader, so "no PDF reader" is no longer the reason. The reason
     * that survives is the one that never depended on it: without a declared scope there is
     * nothing the text is required to contain.
     */
    expect(
      policy.limitation,
      'the limitation no longer says why there is nothing to read',
    ).toMatch(/no declared evidence scope/);
    expect(
      policy.limitation,
      'the limitation no longer says what reading would require',
    ).toMatch(/names the passages it must contain/);
    expect(
      policy.limitation,
      'the limitation no longer says what a byte fingerprint would be worth',
    ).toMatch(/asserting nothing about the document/);
    expect(
      policy.limitation,
      'the disproved generation-timestamp claim is back in the policy',
    ).not.toMatch(/generation timestamp/);
  });

  it('a PDF behind a query string is still recognised as a PDF', () => {
    expect(policyFor(source({ url: 'https://example.gov/b.pdf?v=2' })).mode).toBe(
      'availability',
    );
  });
});

describe('access limitations are recorded, never routed around', () => {
  it('the limitation list is populated and every entry explains itself', () => {
    expect(KNOWN_ACCESS_LIMITATIONS.length).toBeGreaterThanOrEqual(3);
    for (const limitation of KNOWN_ACCESS_LIMITATIONS) {
      expect(limitation.host, 'a limitation with no host matches nothing').toMatch(/\w\.\w/);
      expect(limitation.behaviour.length).toBeGreaterThan(20);
      expect(
        limitation.editorialAction.length,
        `${limitation.host} tells nobody what to do instead`,
      ).toBeGreaterThan(20);
    }
  });

  it('matches a host and its subdomains, but not a lookalike suffix', () => {
    expect(accessLimitation('www.legifrance.gouv.fr')?.host).toBe('legifrance.gouv.fr');
    expect(accessLimitation('legifrance.gouv.fr')?.host).toBe('legifrance.gouv.fr');
    expect(accessLimitation('notlegifrance.gouv.fr')).toBeUndefined();
    expect(accessLimitation('example.gov')).toBeUndefined();
  });

  it('a limited host is manual-only and carries the publisher behaviour into the policy', () => {
    const policy = policyFor(source({ url: 'https://www.legifrance.gouv.fr/codes/x' }));
    expect(policy.eligible).toBe(false);
    expect(policy.mode).toBe('manual-only');
    expect(policy.limitation).toMatch(/403/);
  });

  it('no limitation is worked around by pretending to be a browser', () => {
    /*
     * Guarded on the transport source itself: the one place a browser user agent could be
     * introduced. A monitor that impersonates a browser to defeat a block has stopped being an
     * observer and started being an intruder.
     */
    const transport = readFileSync('scripts/monitoring/fetch.mjs', 'utf8');
    expect(transport).not.toMatch(/Mozilla\/5\.0/);
    expect(transport).not.toMatch(/\bpuppeteer\b|\bplaywright\b|headless/i);
    expect(transport, 'the user agent must identify this system').toMatch(
      /JusticeCenterID-SourceMonitor/,
    );
  });
});

describe('budgets are declared, not improvised', () => {
  it('every limit is finite and small enough to be safe', () => {
    expect(LIMITS.timeoutMs).toBeGreaterThan(0);
    expect(LIMITS.timeoutMs).toBeLessThanOrEqual(30_000);
    expect(LIMITS.maxBytes).toBeLessThanOrEqual(8 * 1024 * 1024);
    expect(LIMITS.maxRedirects).toBeLessThanOrEqual(10);
    expect(LIMITS.concurrency).toBeLessThanOrEqual(8);
    expect(LIMITS.maxRetries).toBeLessThanOrEqual(2);
    expect(LIMITS.maxSourcesPerRun).toBeLessThanOrEqual(500);
  });

  it('the policy carries the limits, so the transport cannot invent its own', () => {
    const policy = policyFor(source());
    expect(policy.timeoutMs).toBe(LIMITS.timeoutMs);
    expect(policy.maxBytes).toBe(LIMITS.maxBytes);
    expect(policy.maxRedirects).toBe(LIMITS.maxRedirects);
  });
});

describe('the monitored set is the set somebody has committed to re-reading', () => {
  /*
   * SUPERSEDED, and by the principle stated three tests below this one.
   *
   * This used to assert that the monitored set was exactly the CLASSIFIED set, and it passed for
   * as long as those coincided — which they did only because one wave introduced both, so a
   * source was classified when it was watched.
   *
   * Classifying the rest of the corpus for the re-verification programme broke the coincidence.
   * Enrolment costs a recurring fetch, an accepted baseline and a place in the fail-closed
   * publication check; classification costs nothing and should apply to everything. Keyed
   * together, a bookkeeping edit enrolled 337 sources in a network programme as a side effect.
   *
   * The comment below already had the right words for it: "eligibility says a source COULD be
   * observed, membership says someone decided it should be." Classification is a third thing
   * again, and it was standing in for membership. Membership is now stated on the record, and
   * the set it names is unchanged — the sources that already held an accepted baseline.
   */
  it('is exactly the sources enrolled on their own record', () => {
    const monitored = monitoredSources(SOURCES);
    expect(monitored.length).toBe(SOURCES.filter((s) => s.monitored === true).length);
    expect(monitored.every((s) => s.monitored === true)).toBe(true);
  });

  it('is much smaller than the classified corpus, which is the point', () => {
    /*
     * A direction, not a number. If enrolment ever silently equals classification again, the two
     * decisions have been re-coupled and the cheap one is driving the expensive one.
     */
    const monitored = monitoredSources(SOURCES).length;
    const classified = SOURCES.filter((s) => s.volatility).length;
    expect(classified, 'the corpus is no longer fully classified').toBe(SOURCES.length);
    expect(
      monitored,
      'every classified source is enrolled in monitoring, so the two decisions are coupled again',
    ).toBeLessThan(classified);
  });

  it('every enrolled source is also classified', () => {
    /*
     * The one direction that must hold. Watching a source for change without having decided how
     * fast its facts change is watching without a reason to expect anything.
     */
    for (const source of monitoredSources(SOURCES)) {
      expect(source.volatility, `${source.id} is monitored but unclassified`).toBeDefined();
    }
  });

  it('plans exactly the monitored corpus, and nothing else', () => {
    /*
     * The membership rule, asserted on the default argument rather than on a value a test
     * passes in. Wave 60 accepted 234 baselines for sources nobody had put into a monitoring
     * programme, by reaching for `policyFor(s).eligible` instead of `monitoredSources()` -
     * eligibility says a source COULD be observed, membership says someone decided it should
     * be. Widening the default here would do the same thing one layer further in, and every
     * other assertion in this file would still pass.
     */
    const planned = monitoringPlan().map((e) => e.source.id);
    const monitored = monitoredSources()
      .map((s) => s.id)
      .sort();
    expect(planned, 'the plan is no longer exactly the monitored corpus').toEqual(monitored);
    for (const { source } of monitoringPlan()) {
      expect(
        source.volatility,
        `${source.id} is planned for observation without a monitoring programme`,
      ).toBeTruthy();
    }
  });

  it('produces a plan in a stable order, so two runs are diffable', () => {
    const first = monitoringPlan().map((e) => e.source.id);
    const second = monitoringPlan().map((e) => e.source.id);
    expect(first).toEqual(second);
    expect([...first].sort()).toEqual(first);
  });

  it('every real monitored source resolves to a decided policy', () => {
    for (const { source: s, policy } of monitoringPlan()) {
      expect(policy.sourceId, 'policy is attached to the wrong source').toBe(s.id);
      if (!policy.eligible) {
        expect(policy.limitation, `${s.id} is skipped with no stated reason`).toBeTruthy();
      }
    }
  });

  it('most of the monitored corpus is genuinely observable, or the system is decorative', () => {
    const plan = monitoringPlan();
    const eligible = plan.filter((e) => e.policy.eligible);
    expect(eligible.length / plan.length).toBeGreaterThan(0.8);
  });
});
