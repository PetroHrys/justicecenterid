import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { observationAddress } from '@/monitoring/surface';

/**
 * The runner fetches where monitoring is meant to look (Wave 133).
 *
 * Wave 127 built the gate that decides whether a source may be observed somewhere other than its
 * citation, and `policyFor` resolves the target. The runner then ignored it and fetched the
 * citation URL. Nothing declared a target, so the defect was dormant — and the first source that
 * did would have had its scope applied to the wrong document, with every result looking normal.
 */
describe('the runner observes the resolved target, not the citation', () => {
  it('chooses the observation URL when the policy resolved one', () => {
    expect(
      observationAddress(
        {
          target: {
            citationUrl: 'https://example.org/act/section/1',
            observationUrl: 'https://example.org/act/section/1/data.xml',
            relation: 'same-authority-subpage',
            reason: 'the same provision in the publisher’s structured format',
          },
        },
        'https://example.org/act/section/1',
      ),
    ).toBe('https://example.org/act/section/1/data.xml');
  });

  it('falls back to the citation when there is no target', () => {
    expect(observationAddress({}, 'https://example.org/a')).toBe('https://example.org/a');
  });

  it('the runner fetches, retries and records that address — never source.url directly', () => {
    const runner = readFileSync('scripts/monitoring/run.mjs', 'utf8');
    const body = runner.slice(
      runner.indexOf('async function observeOne'),
      runner.indexOf('async function runPool'),
    );
    expect(body, 'observeOne no longer resolves the observation address').toMatch(
      /observationAddress\(policy, source\.url\)/,
    );
    expect(body, 'observeOne still fetches the citation URL directly').not.toMatch(
      /transport\(source\.url/,
    );
    expect(body, 'the observation is recorded against the citation URL').not.toMatch(
      /buildObservation\(policy, source\.url/,
    );
  });
});
