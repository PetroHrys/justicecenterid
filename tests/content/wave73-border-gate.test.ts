import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { getSource } from '@/content/sources';

/**
 * Wave 73 — the gate the Wave 63 guard's own error message referred to.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS ACTUALLY WRONG
 * ---------------------------------------------------------------------------
 * Not a contradiction. The Waves 72-80 plan called this one — 32 deferred `border-and-customs`
 * modules against a test forbidding any such route — and said one of the two must be wrong. They
 * agree: a draft module produces no route, and the guard checks routes.
 *
 * What was open is that the guard failed with the words "below its own gate" while no gate
 * existed anywhere. A deferral with no stated condition for ending it is indistinguishable from a
 * permanent ban, and 32 of them had been sitting that way since the country pilots.
 *
 * The gate is in docs/research/wave-73-border-customs-country-modules.md, derived from the
 * deferred reasons rather than invented. These tests make it machine-checked, so it can be
 * PASSED — which a prohibition cannot be.
 */

const RECORD = 'docs/research/wave-73-border-customs-country-modules.md';
const prose = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

/**
 * The countries whose border bodies have been read to the standard the gate requires.
 *
 * Empty, and that is the current state of the evidence rather than a policy. A country enters
 * this list by having every body at its border state its own role in a source this corpus holds;
 * the record names, per candidate, exactly which reading is missing.
 */
const COUNTRIES_MEETING_THE_GATE: readonly string[] = [];

describe('Wave 73 — the gate is a condition, not a prohibition', () => {
  it('routes a country border module only for a country that meets the gate', () => {
    /*
     * The Wave 63 guard said: no such route, ever. This says: no such route EXCEPT for a country
     * on the list above, which is currently empty and so behaves identically today. The
     * difference is that this one can be satisfied, and satisfying it requires adding a country
     * to a list whose entry condition is written down.
     */
    const routed = PUBLIC_ROUTE_PATHS.filter((p) =>
      /^\/countries\/[^/]+\/(border|customs|immigration)/.test(p),
    );
    const allowed = COUNTRIES_MEETING_THE_GATE.map((c) => `/countries/${c}/border-and-customs`);
    for (const path of routed) {
      expect(
        allowed,
        `${path} is routed, and its country has not been recorded as meeting the gate`,
      ).toContain(path);
    }
  });

  it('every country on the list can actually satisfy the gate it claims to', () => {
    /*
     * The list is not self-certifying. A country added to it must have a published module, and
     * that module must cite more than one body's own source — because the specific failure the
     * gate exists to prevent is describing a whole border from one agency's page.
     */
    for (const slug of COUNTRIES_MEETING_THE_GATE) {
      const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === slug);
      expect(dossier, `${slug} is on the gate list but has no dossier`).toBeDefined();
      const borderModule = dossier!.modules.find((m) => m.moduleId === 'border-and-customs');
      expect(borderModule?.status, `${slug} is on the gate list with no published module`).toBe(
        'published',
      );
      const sources = borderModule!.sources
        .map((id) => getSource(id))
        .filter((s) => s !== undefined);
      expect(
        new Set(sources.map((s) => s!.publisher)).size,
        `${slug} describes its whole border from fewer than two bodies' own sources`,
      ).toBeGreaterThan(1);
    }
  });

  it('every deferred module still states why it is deferred', () => {
    /*
     * The gate is derived from these reasons. If a module were deferred with the reason removed,
     * the gate would have lost its basis and the module would be merely unwritten.
     */
    for (const dossier of COUNTRY_DOSSIERS) {
      const borderModule = dossier.modules.find((m) => m.moduleId === 'border-and-customs');
      if (!borderModule || borderModule.status === 'published') continue;
      const reason = (borderModule as { deferredReason?: string }).deferredReason ?? '';
      expect(
        reason.length,
        `${dossier.slug} defers its border module without saying why`,
      ).toBeGreaterThan(80);
      /*
       * What is actually universal across all thirty-two, checked rather than assumed. An
       * earlier version of this guard looked for France's phrasing — "division of competence" —
       * and eight dossiers failed it while saying the same thing in their own words. The common
       * fact is that each reason NAMES MORE THAN ONE BODY at that border: a customs
       * administration and a border police, or an immigration service and a coast guard. That
       * multiplicity is the whole basis of the gate, and a reason that named one body would have
       * lost it.
       */
      expect(
        reason.split(/,| and | alongside /).length,
        `${dossier.slug} defers its border module without naming the bodies that share the border`,
      ).toBeGreaterThan(2);
    }
  });
});

describe('Wave 73 — the record keeps the gate and the attempts', () => {
  it('states all four conditions', () => {
    const text = prose();
    for (const condition of [
      /Every body at that border states its own role/,
      /The union dimension is established where one exists/,
      /No body is described from another body's page/,
      /Any body that cannot be read is named as unread/,
    ]) {
      expect(text, `a gate condition is gone: ${condition}`).toMatch(condition);
    }
  });

  it('records that each candidate was tried, and why each failed', () => {
    /*
     * The load-bearing half. A gate nobody has attempted is a ban with better manners, so the
     * record of the attempt matters more than the record of the rule.
     */
    const text = prose();
    expect(text, 'the United States attempt is gone').toMatch(
      /United States — FAILS condition 1/,
    );
    expect(text, 'the Canada attempt is gone').toMatch(/Canada — FAILS condition 1/);
    expect(text, 'the New Zealand attempt is gone').toMatch(
      /New Zealand — FAILS condition 4, and this wave tried/,
    );
    expect(text, 'the biosecurity wall is no longer recorded').toMatch(
      /answers an automated request with an Incapsula interstitial/,
    );
    expect(text, 'the refusal to bypass the wall is gone').toMatch(
      /No bot protection was bypassed/,
    );
  });

  it('keeps the correction to the plan that called this a contradiction', () => {
    /*
     * The plan said one of the two must be wrong. Neither was. Deleting that leaves a wave whose
     * premise looks sound, and the next person re-derives the same false conflict.
     */
    const text = prose();
    expect(text, 'the correction is gone').toMatch(/That was wrong, and the mistake was mine/);
    expect(text, 'the reason there was no conflict is gone').toMatch(
      /a draft module produces \*\*no route\*\*/,
    );
  });

  it('states what would change the verdict for each candidate', () => {
    expect(prose(), 'the route back is gone').toMatch(/## 5\. What would change it/);
  });
});
