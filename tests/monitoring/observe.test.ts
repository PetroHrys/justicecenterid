import { describe, expect, it } from 'vitest';
import { buildObservation, classifyOutcome, isConclusive } from '@/monitoring/observe';
import type { TransportResult } from '@/monitoring/observe';
import { OBSERVATION_OUTCOMES, OUTCOME_SEVERITY } from '@/monitoring/types';
import type { MonitoringPolicy } from '@/monitoring/types';
import { NORMALIZER_VERSION } from '@/monitoring/normalize';

/**
 * The observation state machine, driven entirely from fixtures.
 *
 * ---------------------------------------------------------------------------
 * THE FROZEN INSTANT
 * ---------------------------------------------------------------------------
 * Every case passes `OBSERVED_AT` explicitly. Nothing in `src/monitoring` reads a clock, so
 * these assertions are the same in 2026 and in 2036 — which is the property that makes a
 * monitoring suite safe to put in a gate at all.
 */

const OBSERVED_AT = '2026-09-17T09:00:00.000Z';

const contentPolicy: MonitoringPolicy = {
  sourceId: 'test-source',
  eligible: true,
  mode: 'content',
  expectedContentTypes: ['text/html', 'application/xhtml+xml', 'text/plain'],
  timeoutMs: 15_000,
  maxBytes: 2 * 1024 * 1024,
  maxRedirects: 5,
};

const availabilityPolicy: MonitoringPolicy = {
  ...contentPolicy,
  mode: 'availability',
  expectedContentTypes: ['application/pdf'],
};

const ineligiblePolicy: MonitoringPolicy = {
  ...contentPolicy,
  eligible: false,
  mode: 'manual-only',
  expectedContentTypes: [],
};

const html = (body: string) =>
  `<!doctype html><html><head><title>T</title></head><body>${body}</body></html>`;

const ok = (body: string, over: Partial<TransportResult> = {}): TransportResult => ({
  status: 200,
  contentType: 'text/html; charset=utf-8',
  body,
  finalUrl: 'https://example.gov/doc',
  redirects: 0,
  ...over,
});

describe('observation outcomes — success', () => {
  it('a 200 with HTML is content-observed and produces a fingerprint', () => {
    const o = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      ok(html('<p>Hi</p>')),
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('content-observed');
    expect(o.fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(o.normalizerVersion).toBe(NORMALIZER_VERSION);
    expect(o.observedAt).toBe(OBSERVED_AT);
  });

  it('a 200 PDF under an availability policy is availability-observed and has NO fingerprint', () => {
    /*
     * The whole reason the availability mode exists. Official PDFs commonly embed a generation
     * timestamp, so fingerprinting them would report a change on every single run — a monitor
     * that is wrong every night is one nobody reads.
     */
    const o = buildObservation(
      availabilityPolicy,
      'https://example.gov/booklet.pdf',
      ok('%PDF-1.4 ...', { contentType: 'application/pdf' }),
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('availability-observed');
    expect(o.fingerprint).toBeUndefined();
    expect(o.normalizerVersion).toBeUndefined();
  });

  it('records the final URL only when a redirect actually moved it', () => {
    const same = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      ok(html('x')),
      OBSERVED_AT,
    );
    expect(same.finalUrl).toBeUndefined();

    const moved = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      ok(html('x'), { finalUrl: 'https://example.gov/new', redirects: 1 }),
      OBSERVED_AT,
    );
    expect(moved.finalUrl).toBe('https://example.gov/new');
    expect(moved.redirects).toBe(1);
    /* A redirect that still serves the document is NOT a failure and NOT a change. */
    expect(moved.outcome).toBe('content-observed');
  });
});

describe('observation outcomes — access, which is not the document', () => {
  it('a 403 is access-blocked and inconclusive, never dead', () => {
    /*
     * legifrance.gouv.fr has answered 403 to automated requests since the France pilot while
     * serving the statute normally to a browser. Calling that "unreachable" would delete the
     * most authoritative French source in the corpus on the strength of a header.
     */
    const o = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      { status: 403 },
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('access-blocked');
    expect(OUTCOME_SEVERITY[o.outcome]).toBe('inconclusive');
  });

  it('401 and 451 are access-blocked too', () => {
    for (const status of [401, 451]) {
      expect(classifyOutcome({ status }, contentPolicy).outcome).toBe('access-blocked');
    }
  });

  it('a 429 is rate limiting, which is about our request rate', () => {
    const o = classifyOutcome({ status: 429 }, contentPolicy);
    expect(o.outcome).toBe('rate-limited');
    expect(OUTCOME_SEVERITY['rate-limited']).toBe('inconclusive');
  });

  it('a bot challenge served as a 200 is access-blocked, not content', () => {
    /*
     * The nastiest false positive available: a challenge page fingerprints cleanly, and its
     * token rotates, so the monitor would report a content change every run — reporting on its
     * own blocking and calling it evidence.
     */
    const challenge = html('<div id="cf-browser-verification">Just a moment...</div>');
    const o = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      ok(challenge),
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('access-blocked');
    expect(o.diagnostic).toBe('bot-challenge');
    expect(o.fingerprint).toBeUndefined();
  });

  it('does not mistake an ordinary page that merely mentions a captcha', () => {
    const page = html(
      '<p>Our application form uses a captcha to prevent automated submissions.</p>',
    );
    expect(
      buildObservation(contentPolicy, 'https://example.gov/doc', ok(page), OBSERVED_AT).outcome,
    ).toBe('content-observed');
  });

  it('a timeout is inconclusive', () => {
    const o = classifyOutcome({ failure: 'timeout' }, contentPolicy);
    expect(o.outcome).toBe('timeout');
    expect(OUTCOME_SEVERITY.timeout).toBe('inconclusive');
  });
});

describe('observation outcomes — the document is gone, or the response is not one', () => {
  it('404 and 410 are not-found, which needs attention', () => {
    for (const status of [404, 410]) {
      const o = classifyOutcome({ status }, contentPolicy);
      expect(o.outcome).toBe('not-found');
      expect(OUTCOME_SEVERITY['not-found']).toBe('attention');
    }
  });

  it('a 5xx is unreachable rather than gone', () => {
    expect(classifyOutcome({ status: 503 }, contentPolicy).outcome).toBe('unreachable');
    expect(classifyOutcome({ status: 500 }, contentPolicy).outcome).toBe('unreachable');
  });

  it('DNS and connection failures are unreachable', () => {
    expect(classifyOutcome({ failure: 'dns' }, contentPolicy).outcome).toBe('unreachable');
    expect(classifyOutcome({ failure: 'connection' }, contentPolicy).outcome).toBe(
      'unreachable',
    );
  });

  it('a content type this normalizer cannot compare is unsupported, not a change', () => {
    const o = classifyOutcome(
      { status: 200, contentType: 'application/pdf', body: '%PDF' },
      contentPolicy,
    );
    expect(o.outcome).toBe('unsupported-content');
    expect(o.diagnostic).toBe('application/pdf');
  });

  it('the byte ceiling produces malformed-response, never a truncated fingerprint', () => {
    /*
     * A decompression bomb arrives as an ordinary 200. Fingerprinting the first two megabytes
     * would give a stable-looking hash of a document we never actually read.
     */
    const o = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      { status: 200, contentType: 'text/html', failure: 'too-large', truncated: true },
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('malformed-response');
    expect(o.diagnostic).toBe('byte-ceiling');
    expect(o.fingerprint).toBeUndefined();
  });

  it('a truncated body is refused even when the transport forgot to flag the failure', () => {
    /*
     * The second line of defence, and it needed its own case. Every existing test that hits the
     * ceiling sets BOTH `failure: 'too-large'` and `truncated: true`, so the `truncated` check
     * was never exercised alone — a mutation deleted it and the whole suite stayed green. A
     * transport that reports truncation without the failure code would otherwise have produced
     * a confident fingerprint over a document nobody finished reading.
     */
    const o = buildObservation(
      contentPolicy,
      'https://example.gov/doc',
      { status: 200, contentType: 'text/html', body: html('<p>partial'), truncated: true },
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('malformed-response');
    expect(o.diagnostic).toBe('byte-ceiling');
    expect(o.fingerprint).toBeUndefined();
  });

  it('an undecodable body is malformed, not empty content', () => {
    expect(
      classifyOutcome(
        { status: 200, contentType: 'text/html', failure: 'decode' },
        contentPolicy,
      ).outcome,
    ).toBe('malformed-response');
  });
});

describe('observation outcomes — refusals', () => {
  it('an unsafe URL is rejected before any request and says why', () => {
    const o = buildObservation(
      contentPolicy,
      'https://169.254.169.254/x',
      { failure: 'unsafe-url', unsafeReason: 'link-local-or-metadata' },
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('rejected-unsafe-url');
    expect(o.diagnostic).toBe('link-local-or-metadata');
    expect(o.status).toBeUndefined();
  });

  it('an ineligible source is not-eligible whatever the transport says', () => {
    const o = buildObservation(
      ineligiblePolicy,
      'https://example.gov/doc',
      ok(html('x')),
      OBSERVED_AT,
    );
    expect(o.outcome).toBe('not-eligible');
    expect(o.fingerprint).toBeUndefined();
  });
});

describe('the outcome vocabulary is complete and honest', () => {
  it('every declared outcome has a severity', () => {
    for (const outcome of OBSERVATION_OUTCOMES) {
      expect(OUTCOME_SEVERITY[outcome], outcome).toBeDefined();
    }
  });

  it('no outcome claims a content change, because one request cannot establish one', () => {
    /*
     * The load-bearing assertion of the whole wave. A single fetch has nothing to compare
     * against; `content-changed` belongs to the comparison layer and takes two observations.
     */
    expect(OBSERVATION_OUTCOMES as readonly string[]).not.toContain('content-changed');
    expect(OBSERVATION_OUTCOMES as readonly string[]).not.toContain('verified');
    expect(OBSERVATION_OUTCOMES as readonly string[]).not.toContain('current');
  });

  it('only the two observed outcomes are conclusive', () => {
    const conclusive = OBSERVATION_OUTCOMES.filter(isConclusive);
    expect([...conclusive].sort()).toEqual(['availability-observed', 'content-observed']);
  });

  it('access failures never count as evidence about the document', () => {
    for (const outcome of [
      'access-blocked',
      'rate-limited',
      'timeout',
      'unsupported-content',
    ] as const) {
      expect(OUTCOME_SEVERITY[outcome], outcome).toBe('inconclusive');
    }
  });
});
