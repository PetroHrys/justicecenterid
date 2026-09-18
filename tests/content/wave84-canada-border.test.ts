import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { BLOCKED_MODULES } from '@/content/blocked-readings';

/**
 * Wave 84 — the first country through the border gate.
 *
 * ---------------------------------------------------------------------------
 * WHAT THE GATE WAS PROTECTING
 * ---------------------------------------------------------------------------
 * Thirty-two dossiers deferred this module, and all thirty-two named the same danger in their own
 * words: collapsing several authorities into a single "border force". France put it best — "the
 * division of competence between customs, border policing and maritime authorities has not been
 * established from primary sources … Collapsing these into a single 'border force' is precisely
 * the error the module exists to prevent."
 *
 * The gate turned that danger into four conditions. Canada satisfies them, and the guards below
 * hold the specific things that would have to be true for the danger to return.
 *
 * ---------------------------------------------------------------------------
 * AND WHY THE FIRST ATTEMPT FAILED
 * ---------------------------------------------------------------------------
 * Not for want of evidence. The police role was on the force's own pages behind a domain change,
 * and the immigration division was in a statute rather than on any agency page. The first attempt
 * recorded the route that failed as though it were the only route to the fact — which is the same
 * mistake the oversight programme made three times and the forensics programme twice.
 */

const border = () =>
  getDossier('canada')!.modules.find((m) => m.moduleId === 'border-and-customs')!;

const proseOf = () => {
  const found = border() as unknown as {
    summary?: string;
    uncertainty?: string[];
    blocks: unknown[];
  };
  const textOf = (b: unknown) =>
    b && typeof b === 'object' && 'text' in b ? String((b as { text: unknown }).text) : '';
  const itemsOf = (b: unknown) =>
    b && typeof b === 'object' && 'items' in b
      ? ((b as { items: Array<{ term: string; description: string }> }).items ?? []).map(
          (i) => `${i.term} ${i.description}`,
        )
      : [];
  return [
    found.summary ?? '',
    ...(found.uncertainty ?? []),
    ...found.blocks.flatMap((b) => [textOf(b), ...itemsOf(b)]),
  ].join(' ');
};

describe('Wave 84 — Canada is published, and every body speaks for itself', () => {
  it('the module is published, routed and fact-checked', () => {
    expect(border().status).toBe('published');
    expect(border().review).toBe('fact-checked');
    expect(PUBLIC_ROUTE_PATHS).toContain('/countries/canada/border-and-customs');
  });

  it('cites a source of its own for each of the four bodies', () => {
    /*
     * Condition 3 of the gate: no body described from another body's page. Asserted as a property
     * of the citation list rather than of the prose, because prose can attribute correctly while
     * resting on the wrong record.
     */
    for (const id of [
      'ca-cbsa-act-s3-s5',
      'ca-rcmp-border-integrity',
      'ca-coast-guard-about',
      'ca-ircc-mandate',
    ]) {
      expect(border().sources, `the module no longer cites ${id}`).toContain(id);
      const source = getSource(id);
      expect(source, `${id} does not exist`).toBeDefined();
      expect(source!.verificationMethod, `${id} was never read`).toBe('content-confirmed');
    }
  });

  it('keeps the between/at division, which is the whole of the land border', () => {
    /*
     * The single fact the first attempt could not establish. Lose it and the page says two
     * agencies share a border, which is true of almost every border and explains nothing.
     */
    const prose = proseOf();
    expect(prose, 'the police claim to the space between ports of entry is gone').toMatch(
      /primarily responsible for border security between official ports of entry/,
    );
    expect(prose, 'the referral arrangement at ports of entry is gone').toMatch(
      /referred to us by CBSA|when investigations are referred/,
    );
  });

  it('keeps the ministerial allocation that no agency page states', () => {
    /*
     * Section 4 IRPA. Without it, the immigration department's silence about the border reads as
     * an omission on its page rather than as the allocation of a function to a different minister.
     */
    const prose = proseOf();
    expect(prose, 'the ports-of-entry allocation is gone').toMatch(
      /examinations at ports of entry/,
    );
    expect(prose, 'the enforcement allocation is gone').toMatch(
      /enforcement of this Act, including arrest, detention and removal/,
    );
    expect(border().sources).toContain('ca-irpa-s4');
  });

  it('resolves biosecurity from the Agency’s own Act rather than by assumption', () => {
    expect(proseOf(), 'the program-legislation route to biosecurity is gone').toMatch(
      /agricultural and food-safety statutes/,
    );
  });

  it('states the coast guard’s silence as a fact about a page, not about the law', () => {
    /*
     * The most over-claimable sentence on the module. "The coast guard has no enforcement role"
     * would be a legal claim resting on a landing page; "its page states no enforcement role" is
     * what the evidence supports, and the difference has to survive editing.
     */
    const prose = proseOf();
    expect(prose, 'the qualification on the coast guard finding is gone').toMatch(
      /what the page says and does not say|weaker evidence than a statute|statutory position was not read/i,
    );
    for (const overclaim of [
      /the Coast Guard has no (?:law[- ]enforcement|enforcement) (?:role|powers)\b/i,
      /is not an enforcement body\b(?! on its own account)/i,
    ]) {
      expect(
        overclaim.test(prose),
        `the module turns a silent page into a legal finding: ${overclaim}`,
      ).toBe(false);
    }
  });

  it('never calls the arrangement a single border force', () => {
    /*
     * The error the whole module family exists to prevent, asserted directly.
     */
    /*
     * The patterns catch the ASSERTION, not the phrase. The module's own scope callout uses
     * "border force" in order to refuse it — "collapsing several authorities into a single 'border
     * force' is the error a border page most easily commits" — and a guard that banned the words
     * outright would have been satisfied by deleting that sentence, which is the one doing the
     * work. This is the third time in this programme a guard has failed to tell a claim from its
     * denial.
     */
    const prose = proseOf();
    for (const forbidden of [
      /\bthe Canadian border force\b/i,
      /\bCanada(?:'s|’s)? border force\b/i,
      /\ba single border (?:force|agency) (?:handles|does|covers|is responsible)/i,
      /\bborder force,? which (?:handles|does|covers)/i,
    ]) {
      expect(forbidden.test(prose), `the module collapses the bodies: ${forbidden}`).toBe(
        false,
      );
    }
    expect(prose, 'the module stopped refusing the single-border-force framing').toMatch(
      /single .border force./i,
    );
  });

  it('publishes no figure', () => {
    const prose = proseOf();
    for (const figure of [
      /\b\d[\d,]*\s*(?:seizures|travellers|officers|staff)\b/i,
      /\b\d[\d,]*\s*(?:kilograms|kg|tonnes)\b/i,
    ]) {
      expect(figure.test(prose), `the module publishes a figure: ${figure}`).toBe(false);
    }
  });

  it('states what it does not cover, including the bilateral arrangements', () => {
    const uncertainty = (border() as { uncertainty?: string[] }).uncertainty ?? [];
    expect(uncertainty.length, 'the module states no limits').toBeGreaterThanOrEqual(4);
    expect(uncertainty.join(' '), 'the unresearched bilateral arrangements are gone').toMatch(
      /bilateral|United States law enforcement|joint operations/i,
    );
  });
});

describe('Wave 84 — the gate record, and New Zealand’s wall', () => {
  const RECORD = 'docs/research/wave-73-border-customs-country-modules.md';
  const doc = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

  it('records the pass condition by condition', () => {
    const text = doc();
    expect(text, 'the Canada pass is no longer recorded').toMatch(
      /1 of 32 country border-and-customs modules is now published/,
    );
    expect(text, 'the reason the first attempt failed is gone').toMatch(
      /Both facts existed\. Neither was on an "about" page\./,
    );
  });

  it('keeps the lesson that generalises across the programme', () => {
    /*
     * Three research families have now made the same mistake. If the record loses the sentence
     * that names it, the fourth will make it again.
     */
    expect(doc(), 'the recurring failure mode is no longer named').toMatch(
      /recorded the route that failed as though it were the only route to the fact/,
    );
  });

  it('New Zealand is still registered as blocked, and is not published', () => {
    /*
     * The other half of an honest wave. One country passed; one is still behind a wall that a
     * person could walk through and an automated request cannot. The register keeps it visible
     * rather than letting it become an unexplained gap.
     */
    const nz = getDossier('new-zealand')!.modules.find(
      (m) => m.moduleId === 'border-and-customs',
    );
    expect(nz, 'the New Zealand border module vanished').toBeDefined();
    expect(nz!.status, 'New Zealand was published without the biosecurity reading').not.toBe(
      'published',
    );
    expect(BLOCKED_MODULES, 'New Zealand left the blocked-reading register').toContain(
      'new-zealand/border-and-customs',
    );
    expect(PUBLIC_ROUTE_PATHS).not.toContain('/countries/new-zealand/border-and-customs');
  });
});
