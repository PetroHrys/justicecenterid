import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getBorderStructure } from '@/content/border-structures';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 152 — the Polish amendment review, held to the page it changed.
 *
 * The record lists every amending act the Sejm's service named after each consolidation, and gives
 * each cited provision a status. This file keeps three things saying the same thing: the record,
 * the source notes (which list the same amending acts) and the page (which states the one changed
 * rule as amended, citing the act that changed it and the communiqué that dated it).
 */

const RECORD = 'docs/research/wave-152-poland-amendment-review.md';
const ACTS: Record<string, string> = {
  'Border Guard Act': 'pl-straz-graniczna-act',
  'Act on Foreigners': 'pl-cudzoziemcy-act',
  'KAS Act': 'pl-kas-act',
  'Veterinary Inspection Act': 'pl-inspekcja-weterynaryjna-act',
};
const STATUSES = [
  'checked-unchanged',
  'changed-corrected',
  'future-not-operative',
  'unresolved',
];

const section = (heading: string) =>
  readFileSync(RECORD, 'utf8').split(heading)[1]!.split('\n## ')[0]!;

/** Section 2: amended Act → the set of "YYYY/N" amending acts, read from the record's rows. */
const recordedAmendments = () => {
  const out: Record<string, Set<string>> = {};
  for (const m of section('## 2. The amending acts').matchAll(
    /^\|\s*([A-Za-z ]+?)\s*\|\s*Dz\.U\. (\d{4}) poz\. (\d+)\s*\|/gm,
  )) {
    (out[m[1]!] ??= new Set()).add(`${m[2]}/${m[3]}`);
  }
  return out;
};

/** The "YYYY/N" acts a note names after its CURRENCY marker, lists like "poz. 187, 646 and 1281" included. */
const notedAmendments = (id: string) => {
  const currency = getSource(id)!.note!.split('CURRENCY')[1] ?? '';
  const out = new Set<string>();
  for (const m of currency.matchAll(/Dz\.U\. (\d{4}) poz\. ((?:\d+(?:,? and |, )?)+)/g)) {
    for (const n of m[2]!.split(/,? and |, /).filter(Boolean)) out.add(`${m[1]}/${n}`);
  }
  return out;
};

const claimRows = () =>
  [
    ...section('## 3. Claim to provision').matchAll(
      /^\|\s*`([a-z0-9-]+)`\s*\|\s*([^|]+?)\s*\|\s*[^|]+?\s*\|\s*([a-z-]+)\s*\|\s*$/gm,
    ),
  ].map((m) => ({ id: m[1]!, provision: m[2]!, status: m[3]! }));

const borderModule = () =>
  COUNTRY_DOSSIERS.find((d) => d.slug === 'poland')!.modules.find(
    (m) => m.moduleId === 'border-and-customs',
  )!;

describe('Wave 152 — the amendment record, the notes and the page agree', () => {
  it('the record and each note list the same amending acts', () => {
    const recorded = recordedAmendments();
    expect(Object.keys(recorded).sort()).toEqual(Object.keys(ACTS).sort());
    for (const [act, id] of Object.entries(ACTS)) {
      expect([...notedAmendments(id)].sort(), `${id} and the record disagree`).toEqual(
        [...recorded[act]!].sort(),
      );
    }
    const rows = Object.values(recorded).reduce((n, s) => n + s.size, 0);
    const distinct = new Set(Object.values(recorded).flatMap((s) => [...s])).size;
    expect([rows, distinct]).toEqual([20, 19]);
  });

  it('no note still says its later amendments were not read', () => {
    for (const id of Object.values(ACTS)) {
      const note = getSource(id)!.note!;
      expect(note, id).toMatch(/CURRENCY, REVIEWED ON 2026-10-10/);
      expect(note, id).not.toMatch(/\b(They|It) was not read\b|\bThey were not read\b/);
      expect(note, id).toMatch(/The rest of the Act was not reviewed against/);
    }
  });

  it('every cited provision has a status from the four the review allows', () => {
    const rows = claimRows();
    expect(rows.length).toBe(17);
    const cited = new Set(borderModule().sources);
    for (const row of rows) {
      expect(STATUSES, `${row.id} ${row.provision}`).toContain(row.status);
      expect(cited.has(row.id), `${row.id} is not cited by the page`).toBe(true);
    }
    expect(rows.filter((r) => r.status === 'changed-corrected')).toEqual([
      { id: 'pl-cudzoziemcy-act', provision: 'art. 104(1)', status: 'changed-corrected' },
    ]);
  });

  it('the changed rule is stated as amended, on the page and in the row, with its sources', () => {
    const paragraph = borderModule().blocks.find(
      (b) => 'text' in b && /temporary residence permit/.test((b as { text: string }).text),
    ) as { text: string; sources: string[] };
    expect(paragraph.text).toMatch(
      /as a rule the voivode competent for the place where the foreigner stays/,
    );
    expect(paragraph.text).toMatch(/Since 27 April 2026/);
    expect(paragraph.sources).toEqual(
      expect.arrayContaining(['pl-cudzoziemcy-zmiana-2025-1794', 'pl-mp-2026-370']),
    );
    const row = getBorderStructure('poland')!.answers.immigrationAdministration;
    expect(row.note).toMatch(/as a rule; since 27 April 2026/);
    expect(row.sources).toEqual(
      expect.arrayContaining(['pl-cudzoziemcy-zmiana-2025-1794', 'pl-mp-2026-370']),
    );
    expect(getSource('pl-mp-2026-370')!.note).toContain('"określa się na 27 kwietnia 2026 r."');
  });

  it('the page says what was and was not reviewed', () => {
    const uncertainty = (borderModule().uncertainty ?? []).join(' ');
    expect(uncertainty).toMatch(/nineteen amending acts/);
    expect(uncertainty).toMatch(
      /The rest of each statute was not reviewed against its amendments/,
    );
  });
});
