import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The repository must not claim the site is unpublished while it is serving readers.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A TEST AND NOT A COMMENT
 * ---------------------------------------------------------------------------
 * Two files in this repository stated that no Netlify site existed. Both were false, and both
 * were false for months. `docs/publication/hosting-architecture.md` corrected the record with
 * evidence; `netlify.toml` went on saying "NOT DEPLOYED" in its first paragraph — the paragraph
 * an engineer reads immediately before changing deployment behaviour.
 *
 * That is not a documentation nit. The whole publication-safety programme rests on one fact:
 * a commit to the production branch IS a deployment, so unsafe output that reaches `main`
 * reaches readers with no further human step. An engineer who believes the site is unpublished
 * will reason about a commit as though it were private, and the first thing they relax will be
 * the control that stops a stale claim shipping.
 *
 * So the claim is asserted, in the direction that matters. This guard does not check the site is
 * up — that needs the network and the deterministic suite may not use it. It checks that the
 * repository's own account of itself has not reverted to the false one.
 */

const NETLIFY = 'netlify.toml';
const AUDIT = 'docs/publication/hosting-architecture.md';

/**
 * TOML comments only — the part a human reads as prose.
 *
 * `flat` additionally collapses whitespace, because a sentence that fits one line today spans
 * two after the next edit and a guard that misses it then is worse than no guard.
 */
function comments(text: string): string {
  return text
    .split('\n')
    .filter((line) => line.trim().startsWith('#'))
    .join('\n');
}

const flat = (text: string) => comments(text).replace(/[#\s]+/g, ' ');

describe('the deployment configuration tells the truth about deployment', () => {
  it('does not claim the site is undeployed', () => {
    const prose = comments(readFileSync(NETLIFY, 'utf8'));
    /*
     * The header must not restate the old claim in ANY form. It deliberately paraphrases rather
     * than quoting it: a guard forced to tell a quotation from an assertion is a guard that will
     * eventually get the distinction wrong in the permissive direction.
     */
    const claims = [
      /NOT DEPLOYED/i,
      /no Netlify site/i,
      /\bnot (?:yet )?(?:been )?(?:created|linked|connected|deployed)\b/i,
      /pre-connection/i,
    ];
    const text = flat(prose);
    for (const claim of claims) {
      expect(claim.test(text), `netlify.toml asserts ${claim} as present fact`).toBe(false);
    }
  });

  it('states the consequence that the safety programme depends on', () => {
    const text = flat(readFileSync(NETLIFY, 'utf8'));
    expect(text, 'the header no longer says the site is live').toMatch(/DEPLOYED AND LIVE/);
    expect(
      text,
      'the header no longer says a commit to the production branch is a deployment',
    ).toMatch(/A COMMIT TO THE PRODUCTION BRANCH IS A DEPLOYMENT/i);
  });

  it('points at the evidence rather than asserting from memory', () => {
    expect(flat(readFileSync(NETLIFY, 'utf8'))).toMatch(/hosting-architecture\.md/);
    /* And that audit still exists and still reaches the same conclusion. */
    const audit = readFileSync(AUDIT, 'utf8').replace(/\s+/g, ' ');
    expect(audit, 'the hosting audit no longer concludes the site is live').toMatch(
      /That is out of date\.\*\* The site is live\./,
    );
  });

  it('keeps the published directory and build command the audit recorded', () => {
    /*
     * If either of these changes, the audit's evidence — a sitemap matching a local `npm run
     * build` — stops being evidence about the same artefact.
     */
    const toml = readFileSync(NETLIFY, 'utf8');
    expect(toml).toMatch(/^\s*command = "npm run build"$/m);
    expect(toml).toMatch(/^\s*publish = "out"$/m);
  });
});
