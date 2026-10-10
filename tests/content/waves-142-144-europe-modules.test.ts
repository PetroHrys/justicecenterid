import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { getBorderStructure } from '@/content/border-structures';
import { COMPARISONS } from '@/content/comparisons';
import { BORDER_STRUCTURE_QUESTIONS } from '@/content/types';

/**
 * Waves 142–144 — the European modules this programme published.
 *
 * Each module here was written from statutes and agency pages read on one day, and the property that
 * matters most is the one a reader cannot check from the page: that every phrase it quotes was read in
 * the source it cites. So the central guard below is QUOTE PROVENANCE — each quotation in a module
 * block, and in a comparison row, must appear in the note of a source that block or cell cites, and
 * that note records what was read. A quotation with no recorded reading behind it fails.
 *
 * The other guards hold the specific findings that would be easiest to lose in a later edit: a
 * border body that also decides returns, an authority that is also the coast guard, refusals stated
 * rather than hidden, and a comparison that stores no count.
 */

type Entry = {
  slug: string;
  moduleId: 'border-and-customs' | 'forensics';
  jurisdiction: string;
};

const PROGRAMME: readonly Entry[] = [
  { slug: 'poland', moduleId: 'border-and-customs', jurisdiction: 'PL' },
  { slug: 'finland', moduleId: 'border-and-customs', jurisdiction: 'FI' },
];

const moduleOf = (e: Entry) =>
  getDossier(e.slug)!.modules.find((m) => m.moduleId === e.moduleId)! as {
    status: string;
    review: string;
    safetyReview?: string;
    sources: string[];
    blocks: { kind: string; text?: string; sources?: string[] }[];
    uncertainty?: string[];
  };

/** Quotations of at least three words, in straight or typographic double quotes. */
const quotations = (text: string) =>
  [...text.matchAll(/[“"]([^”"]{12,})[”"]/g)]
    .map((m) => m[1]!.trim())
    .filter((q) => q.split(/\s+/).length >= 3);

const notesOf = (ids: readonly string[]) =>
  ids.map((id) => getSource(id)?.note ?? '').join(' ');

describe('Waves 142–144 — every module is published to the standard its section requires', () => {
  it.each(PROGRAMME)('$slug $moduleId', (e) => {
    const m = moduleOf(e);
    expect(m.status).toBe('published');
    expect(m.review).toBe('fact-checked');
    expect(m.safetyReview).toBe('cleared');
    expect(m.sources.length).toBeGreaterThan(1);
    for (const id of m.sources) {
      const source = getSource(id);
      expect(source, `${id} is not a source`).toBeDefined();
      expect(source!.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(source!.retrievalRoute, `${id} records no route`).toBe('automated');
      expect(
        source!.jurisdiction === e.jurisdiction || id.startsWith('eu-'),
        `${id} is neither ${e.jurisdiction} nor a Union instrument`,
      ).toBe(true);
    }
    for (const block of m.blocks) {
      if (block.kind === 'callout') continue;
      for (const id of block.sources ?? []) {
        expect(m.sources, `a block cites ${id}, which the module does not`).toContain(id);
      }
    }
  });
});

describe('Waves 142–144 — quote provenance', () => {
  it.each(PROGRAMME)(
    'every quotation on the $slug $moduleId page was read in a cited source',
    (e) => {
      const m = moduleOf(e);
      const missing: string[] = [];
      for (const block of m.blocks) {
        if (block.kind === 'callout' || !block.text) continue;
        const notes = notesOf(block.sources ?? []);
        for (const q of quotations(block.text)) if (!notes.includes(q)) missing.push(q);
      }
      expect(missing, 'quotations with no recorded reading behind them').toEqual([]);
    },
  );

  it.each(PROGRAMME.filter((e) => e.moduleId === 'border-and-customs'))(
    'every quotation in the $slug comparison row was read in a source that cell cites',
    (e) => {
      const row = getBorderStructure(e.slug)!;
      const missing: string[] = [];
      for (const question of BORDER_STRUCTURE_QUESTIONS) {
        const answer = row.answers[question];
        const notes = notesOf(answer.sources);
        for (const q of quotations(answer.note))
          if (!notes.includes(q)) missing.push(`${question}: ${q}`);
      }
      expect(missing, 'row quotations with no recorded reading behind them').toEqual([]);
    },
  );

  it('the guard can fail: a quotation nobody read is caught', () => {
    const notes = notesOf(['pl-straz-graniczna-act']);
    const invented = quotations(
      'The Act calls it "a police force for the whole of the border".',
    );
    expect(invented.filter((q) => !notes.includes(q))).toHaveLength(1);
  });
});

describe('Wave 142 — the findings that would be easiest to lose', () => {
  it('Poland: the body that guards the border is also a body that decides a return', () => {
    const row = getBorderStructure('poland')!;
    expect(row.answers.immigrationAdministration.state).toBe('different-function');
    expect(row.answers.immigrationAdministration.note).toMatch(
      /komendant oddziału Straży Granicznej lub komendant placówki Straży Granicznej/,
    );
    expect(row.answers.betweenPorts.state).toBe('present');
    expect(row.answers.maritime.state).toBe('present');
  });

  it('Finland: the border authority is also the coast guard, and is not called military', () => {
    const row = getBorderStructure('finland')!;
    expect(row.answers.maritime.state).toBe('present');
    expect(row.answers.maritime.note).toMatch(/no separate coast guard/);
    expect(row.answers.legalForm.state, 'a legal personality is claimed').not.toBe('present');
    expect(row.answers.legalForm.note).toMatch(
      /does not describe the authority itself as military/,
    );
  });

  it('neither row claims a legal personality it was not shown', () => {
    for (const slug of ['poland', 'finland']) {
      expect(getBorderStructure(slug)!.answers.legalForm.note).not.toMatch(/body corporate/i);
    }
  });

  it('Finland states that the agencies’ own sites refused, rather than leaving it unsaid', () => {
    const m = moduleOf(PROGRAMME.find((e) => e.slug === 'finland')!);
    const prose = [...m.blocks.map((b) => b.text ?? ''), ...(m.uncertainty ?? [])].join(' ');
    expect(prose).toMatch(/HTTP 403/);
    expect(prose).toMatch(/raja\.fi, tulli\.fi and migri\.fi/);
  });

  it('Poland states that its consolidated texts predate amending acts it did not read', () => {
    const m = moduleOf(PROGRAMME.find((e) => e.slug === 'poland')!);
    expect((m.uncertainty ?? []).join(' ')).toMatch(/CONSOLIDATED TEXTS ARE NOT THE LAST WORD/);
    expect(getSource('pl-straz-graniczna-act')!.note).toMatch(/CURRENCY:/);
  });

  it('what was not researched stays visible in the rows', () => {
    expect(getBorderStructure('poland')!.answers.biosecurity.note).toMatch(/NOT RESEARCHED/);
  });
});

describe('Wave 142 — the comparison stores no count a later row would make wrong', () => {
  it('the summary and the stated universe name no number of systems or deferrals', () => {
    const border = COMPARISONS.find((c) => c.slug === 'who-guards-the-border')!;
    const COUNT =
      /\b(?:one|two|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|twenty[- ]\w+|thirty|\d{1,3})\s+(?:systems?|rows?|still defer)/i;
    expect(border.summary).not.toMatch(COUNT);
    expect(border.universe.against).not.toMatch(COUNT);
  });
});
