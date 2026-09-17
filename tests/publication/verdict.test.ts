import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The condition 10 verdict, held to its evidence.
 *
 * ---------------------------------------------------------------------------
 * WHY A VERDICT NEEDS A GUARD
 * ---------------------------------------------------------------------------
 * "PARTIAL" is the kind of word that drifts. A later reader sees three of four legs closed and
 * rounds up; a later author deletes the four fail-open rows because the table is long. Both
 * produce a document claiming a guarantee the system does not provide, which is the specific
 * failure `fail-closed-definition.md` was written to prevent.
 *
 * So the verdict, the four legs, the four fail-open scenarios and the reason the fourth leg is
 * open are all asserted. Changing the verdict means changing the tests, in a diff, deliberately.
 */

const VERDICT = 'docs/publication/condition-10-verdict.md';
const DEFINITION = 'docs/publication/fail-closed-definition.md';
const ORCHESTRATION = 'docs/publication/orchestration-decision.md';

/** Whitespace collapsed: Prettier wraps markdown, and a phrase that fits today spans two lines tomorrow. */
const prose = (path: string) => readFileSync(path, 'utf8').replace(/\s+/g, ' ');

describe('the verdict says what it says', () => {
  it('is PARTIAL, stated as a heading', () => {
    expect(readFileSync(VERDICT, 'utf8')).toMatch(/^> ## \*\*PARTIAL\*\*$/m);
  });

  it('is not claimed as MET anywhere', () => {
    const text = prose(VERDICT);
    expect(text, 'the verdict has been upgraded').not.toMatch(/> ## \*\*MET\*\*/);
    expect(text).toMatch(/It is not MET, and saying otherwise would be the exact failure/);
  });

  it('records why it is not NOT MET either', () => {
    /* A verdict that overstates the failure is as inaccurate as one that overstates success. */
    expect(prose(VERDICT)).toMatch(/It is not NOT MET either/);
  });

  it('records why it is not UNMEETABLE, naming the architecture that would close it', () => {
    const text = prose(VERDICT);
    expect(text).toMatch(/It is not UNMEETABLE UNDER CURRENT HOSTING ARCHITECTURE/);
    expect(text).toMatch(/request-time edge gate — would close the fourth leg/);
  });
});

describe('the four legs are each assessed', () => {
  it('names all four, with three met and one not', () => {
    const text = prose(VERDICT);
    for (const leg of [
      'A time-sensitive positive state has a bounded trust lease',
      'Expiry and revocation are enforced in reader-visible output, without JavaScript',
      'The robot cannot approve evidence',
      'Ordinary rebuild or deployment failure cannot indefinitely preserve the positive state',
    ]) {
      expect(text, `the leg "${leg}" is no longer assessed`).toContain(leg);
    }
    /* Exactly one leg is NOT MET, and it is the infrastructure one. */
    const notMet = (readFileSync(VERDICT, 'utf8').match(/\*\*NOT MET\*\*/g) ?? []).length;
    expect(notMet, 'the number of unmet legs changed without the verdict changing').toBe(1);
  });
});

describe('the fail-open scenarios stay visible', () => {
  it('names the four, and says they are one failure wearing four hats', () => {
    const text = prose(VERDICT);
    expect(text).toMatch(/Four scenarios are fail-open: 2, 3, 4 and 40/);
    expect(text).toMatch(/nothing rebuilt/);
  });

  it('keeps all forty scenarios in the table', () => {
    /* Prettier pads markdown table cells, so the row number is followed by spaces. */
    const raw = readFileSync(VERDICT, 'utf8');
    for (let n = 1; n <= 40; n += 1) {
      expect(
        new RegExp(`^\\| ${n} +\\|`, 'm').test(raw),
        `scenario ${n} is no longer in the table`,
      ).toBe(true);
    }
  });

  it('does not present a provider outage as fail-open', () => {
    /* An unreachable site shows nobody a stale claim. Calling that fail-open would be wrong. */
    expect(prose(VERDICT)).toMatch(/Not fail-open\*\* — nobody reads a stale claim/);
  });
});

describe('the supporting documents still say what the verdict rests on', () => {
  it('the definition still names the trap the verdict is measured against', () => {
    expect(prose(DEFINITION)).toMatch(
      /A failed safety workflow that leaves unsafe old output online is fail-open/,
    );
  });

  it('the definition still records the residual boundary', () => {
    expect(prose(DEFINITION)).toMatch(
      /There is no dead-man switch that a static host can enforce on our behalf/,
    );
  });

  it('the orchestration decision still records the rejected architectures', () => {
    const text = prose(ORCHESTRATION);
    expect(text).toMatch(/Request-time safety gate at the edge/);
    expect(text).toMatch(
      /Time-limited publication lease with an independently enforced dead-man switch/,
    );
    expect(text, 'the write-authority justification is gone').toMatch(
      /the artefact it can write \*\*cannot express a grant\*\*/,
    );
  });

  it('the activation blocker is still stated, with its two steps', () => {
    const text = prose(ORCHESTRATION);
    expect(text).toMatch(/NETLIFY_BUILD_HOOK_URL/);
    expect(text).toMatch(/Activation requirement, precisely/);
  });
});

describe('the vacancy question is answered narrowly', () => {
  it('says vacancy architecture is NOT unblocked, and separates the two reasons', () => {
    const text = prose(VERDICT);
    expect(text).toMatch(/Is vacancy architecture now technically unblocked\?/);
    expect(text).toMatch(/\*\*No, and for two separate reasons/);
    expect(text, 'the evidence half is no longer distinguished').toMatch(
      /Evidence\*\*: entirely unmoved/,
    );
  });

  it('records that the future-time-sensitive class has no members and the strictest fallback', () => {
    expect(prose(VERDICT)).toMatch(/has no members, and carries the one fallback/);
  });
});
