import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSource } from '@/content/sources';

/**
 * Waves 156–158 — the review ledger and the baseline tell the same story.
 *
 * The ledger gives every source behind the scheduled monitor's reported differences a disposition.
 * This file holds the dispositions to the evidence they claim: what was accepted on the day of the
 * review was reviewed, what was not reviewed was not accepted, nothing unresolved or pending was
 * renewed, and verification dates moved only where a note was re-read and rewritten.
 */

const RECORD = 'docs/research/wave-156-158-review-ledger.md';
const REVIEW_DAY = '2026-10-10';
const DISPOSITIONS = [
  're-read, unchanged claims',
  'corrected',
  'superseded',
  'not reproduced',
  'moved',
  'unresolved',
] as const;

type Entry = {
  acceptedOn?: string;
  normalizerVersion?: string;
  url?: string;
  history?: { fingerprint?: string }[];
};
const entries = (
  JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
    entries: Record<string, Entry>;
  }
).entries;

const ledger = () => {
  const section = readFileSync(RECORD, 'utf8')
    .split('## 3. The review ledger')[1]!
    .split('\n## ')[0]!;
  return [
    ...section.matchAll(
      /^\|\s*`([a-z0-9-]+)`\s*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|\s*([a-z ,-]+?)\s*\|[^|]*\|[^|]*\|\s*$/gm,
    ),
  ].map((m) => ({ id: m[1]!, disposition: m[2]! }));
};

const byDisposition = (d: (typeof DISPOSITIONS)[number]) =>
  ledger()
    .filter((r) => r.disposition === d)
    .map((r) => r.id);

describe('Waves 156–158 — the ledger', () => {
  it('accounts for the frozen starting set exactly: 58 reported + 5 newly discovered', () => {
    const rows = ledger();
    expect(rows).toHaveLength(63);
    expect(new Set(rows.map((r) => r.id)).size).toBe(63);
    for (const r of rows) expect(DISPOSITIONS, r.id).toContain(r.disposition);
    const counts = Object.fromEntries(DISPOSITIONS.map((d) => [d, byDisposition(d).length]));
    expect(counts).toEqual({
      're-read, unchanged claims': 36,
      corrected: 7,
      superseded: 9,
      'not reproduced': 2,
      moved: 1,
      unresolved: 8,
    });
  });

  it('what was reviewed on the day was accepted on the day, and kept its superseded state', () => {
    for (const id of [
      ...byDisposition('re-read, unchanged claims'),
      ...byDisposition('corrected'),
      ...byDisposition('moved'),
    ]) {
      const e = entries[id]!;
      expect(e.acceptedOn, `${id} was reviewed but not accepted`).toBe(REVIEW_DAY);
      expect(e.history?.length, `${id} lost its superseded state`).toBeGreaterThan(0);
    }
  });

  it('a superseded entry was closed by a later review under a different processing version', () => {
    for (const id of byDisposition('superseded')) {
      expect(entries[id]!.acceptedOn, id).toBe(REVIEW_DAY);
      expect(entries[id]!.normalizerVersion, id).not.toBe('html-text-2');
    }
  });

  it('nothing unresolved, and nothing merely not reproduced, was accepted or renewed', () => {
    for (const id of [...byDisposition('unresolved'), ...byDisposition('not reproduced')]) {
      expect(
        entries[id]!.acceptedOn! < '2026-10-05',
        `${id} was renewed without a review`,
      ).toBe(true);
    }
  });

  it('verification dates moved only where a note was re-read and rewritten', () => {
    for (const id of [...byDisposition('corrected'), ...byDisposition('moved')]) {
      expect(getSource(id)!.verifiedOn, id).toBe(REVIEW_DAY);
    }
    for (const id of byDisposition('re-read, unchanged claims')) {
      expect(
        getSource(id)!.verifiedOn! < REVIEW_DAY,
        `${id} had its verification date moved`,
      ).toBe(true);
    }
  });

  it('the moved source is observed at its new address', () => {
    expect(getSource('nl-marechaussee-defensie')!.url).toBe(
      'https://www.defensie.nl/defensieonderdelen/koninklijke-marechaussee',
    );
    expect(entries['nl-marechaussee-defensie']!.url).toBe(
      'https://www.defensie.nl/defensieonderdelen/koninklijke-marechaussee',
    );
  });
});

describe('Wave 157 — the pending decoder checks', () => {
  const STILL_PENDING = [
    'fi-intermin-police',
    'fi-polamk-bachelor',
    'fi-polamk-in-brief',
    'fi-polamk-site',
    'fi-poliisi-tasks-and-activities',
    'fi-poliisimuseo-in-brief',
    'bw-police-gov',
    'de-bka-kriminaltechnik',
  ];

  it('the eight still unestablished keep their pre-decoder baselines, unrenewed', () => {
    for (const id of STILL_PENDING) {
      const e = entries[id]!;
      expect(e.normalizerVersion, id).toBe('html-text-2');
      expect(e.acceptedOn! < '2026-10-05', `${id} was renewed while pending`).toBe(true);
    }
  });

  it('the UTF-8 source needed no migration and was not re-accepted', () => {
    const e = entries['nz-phf-forensic']!;
    expect(e.normalizerVersion).toBe('html-text-2');
    expect(e.acceptedOn! < '2026-10-05').toBe(true);
  });

  it('the record lists all ten with a disposition', () => {
    const section = readFileSync(RECORD, 'utf8').split(
      '## 4. The ten pending decoder checks',
    )[1]!;
    for (const id of [...STILL_PENDING, 'nl-marechaussee-defensie', 'nz-phf-forensic']) {
      expect(section, id).toContain(`\`${id}\``);
    }
  });
});
