import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 162 — Nigeria's constitutional claims, provision by provision.
 *
 * The constitution copy the Nigeria pages cite is the unaltered 1999 text. Every provision they rely
 * on was re-read in it and checked against each alteration Act found, from 2010 to 2023:
 *
 * - two changed, and the pages already said so;
 * - four were reworded without changing what is cited;
 * - the rest are untouched.
 *
 * The state-police amendment had moved on since July: it is now with the state assemblies. It is
 * still not law, and the page says so with a date rather than without one.
 */

const nigeria = COUNTRY_DOSSIERS.find((d) => d.slug === 'nigeria')!;
const moduleOf = (id: string) => nigeria.modules.find((m) => m.moduleId === id)!;
const textOf = (o: unknown) => JSON.stringify(o);

describe('Wave 162 — the constitution record says what was checked, and against what', () => {
  const c = getSource('ng-constitution')!;

  it('no longer says its provisions were left unchecked against later alterations', () => {
    expect(c.note).not.toMatch(/were not each checked against every later alteration Act/);
    expect(c.note).toMatch(/checked against every alteration Act found/);
  });

  it('names which provisions changed, which were reworded, and how far the check reached', () => {
    expect(c.note).toMatch(/Two cited provisions changed/);
    expect(c.note).toMatch(/Four were reworded, and what is cited from them still holds/);
    expect(c.note).toMatch(/by their titles only/);
    expect(c.note).toMatch(/Sixth Alteration\) Bill 2026/);
  });

  it('moves its verification date only because every quoted passage was re-read', () => {
    expect(c.verifiedOn).toBe('2026-10-10');
    expect(c.note).toMatch(/re-read in this copy on 10 October 2026/);
  });
});

describe('Wave 162 — the state-police amendment, dated and not presented as law', () => {
  const policing = moduleOf('law-enforcement');
  const paragraph = policing.blocks.find(
    (b) =>
      'text' in b &&
      /^A change to this centralised arrangement/.test((b as { text: string }).text),
  ) as { text: string; sources: string[] };

  it('reports the September stage by attribution, beside the June one', () => {
    expect(paragraph.sources).toEqual(['ng-naltf', 'ng-reuters-state-police-bill-2026']);
    expect(paragraph.text).toMatch(/On 17 September 2026 Reuters reported/);
    expect(getSource('ng-reuters-state-police-bill-2026')!.note).toContain(
      'would establish state police forces',
    );
  });

  it('says when it was last checked, and that it is not law', () => {
    expect(paragraph.text).toMatch(/last checked, on 10 October 2026/);
    expect(paragraph.text).toMatch(/not yet law/);
    expect(paragraph.text).not.toMatch(/\b(has been|was) (enacted|assented|signed into law)\b/);
    expect(textOf(nigeria.uncertainty)).not.toMatch(/late July 2026/);
  });

  it('dates the records it changed, and no others', () => {
    expect(nigeria.updatedOn).toBe('2026-10-10');
    expect(policing.updatedOn).toBe('2026-10-10');
    expect(moduleOf('courts').updatedOn).toBe('2026-07-27');
    expect(moduleOf('prosecution').updatedOn).toBe('2026-07-27');
  });
});

describe('Wave 162 — the copy is not described as the amended constitution', () => {
  it('says the copy predates the alterations, instead of calling it "as amended"', () => {
    const sources = textOf(moduleOf('sources'));
    expect(sources).not.toMatch(/1999 \(as amended\), retrieved as the full official PDF/);
    expect(sources).toMatch(/That copy predates the 2010 alterations/);
  });

  it('the research record carries a row for every provision the pages rely on', () => {
    const record = readFileSync(
      'docs/research/wave-162-nigeria-constitution-provisions.md',
      'utf8',
    );
    for (const provision of [
      's 4',
      'item 45',
      's 214(1)',
      's 215',
      's 6(5)',
      's 233',
      's 150',
      's 174',
      's 195',
      's 211',
      's 81(3)',
      's 292',
      'item 48',
    ]) {
      expect(record, provision).toContain(`| ${provision}`);
    }
  });
});
