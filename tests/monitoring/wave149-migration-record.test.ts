import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSource } from '@/content/sources';

/**
 * Wave 149 — the migration record and the baseline say the same thing.
 *
 * The decoder change moved ten sources to an encoding-named version. Each was accepted on its own,
 * and the record lists what was accepted. This file holds the two together in both directions: every
 * migrated entry in the baseline is in the record with the same version, scope and fingerprint, every
 * row of the record is in the baseline, and every superseded fingerprint is still in that source's
 * history — so a later edit to either cannot leave them telling different stories.
 */

const RECORD = 'docs/research/wave-149-evidence-migration.md';

type Entry = {
  fingerprint?: string;
  normalizerVersion?: string;
  scopeIdentity?: string;
  history?: { fingerprint?: string; normalizerVersion?: string }[];
};
const entries = (
  JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
    entries: Record<string, Entry>;
  }
).entries;

/** Rows of the "baseline changes, exactly" table. */
const rows = () => {
  const section = readFileSync(RECORD, 'utf8')
    .split('## 5. The baseline changes, exactly')[1]!
    .split('\n## ')[0]!;
  return [
    ...section.matchAll(
      /^\|\s*`([a-z0-9-]+)`\s*\|\s*`([^`]+)`\s*\|\s*(document\/\d+)\s*\|\s*`([0-9a-f]{16})`\s*\|\s*`([0-9a-f]{16})`\s*\|\s*$/gm,
    ),
  ].map((m) => ({
    id: m[1]!,
    version: m[2]!,
    scope: m[3]!,
    accepted: m[4]!,
    superseded: m[5]!,
  }));
};

describe('Wave 149 — the migration record matches the baseline exactly', () => {
  it('the record lists ten migrations', () => {
    expect(rows()).toHaveLength(10);
  });

  it('every legacy-encoded entry that superseded an html-text-2 state is in the record, and no other entry is', () => {
    const migrated = Object.entries(entries)
      .filter(([, e]) => (e.normalizerVersion ?? '').includes('+'))
      .filter(([, e]) => (e.history ?? []).some((h) => h.normalizerVersion === 'html-text-2'))
      .map(([id]) => id)
      .sort();
    expect(migrated).toEqual(
      rows()
        .map((r) => r.id)
        .sort(),
    );
  });

  it('each row matches its entry: version, scope, accepted fingerprint, and the superseded one in history', () => {
    for (const row of rows()) {
      const entry = entries[row.id]!;
      expect(entry, `${row.id} is not in the baseline`).toBeDefined();
      expect(entry.normalizerVersion, row.id).toBe(row.version);
      expect(
        entry.fingerprint?.startsWith(row.accepted),
        `${row.id} accepted fingerprint`,
      ).toBe(true);
      expect(
        (entry.scopeIdentity ?? 'document/1/').startsWith(`${row.scope}/`),
        `${row.id} scope`,
      ).toBe(true);
      const previous = entry.history?.[0];
      expect(
        previous?.fingerprint?.startsWith(row.superseded),
        `${row.id} lost its superseded state`,
      ).toBe(true);
      expect(previous?.normalizerVersion, `${row.id} superseded version`).toBe('html-text-2');
    }
  });

  it('a legacy-encoded entry with no earlier state was first accepted under the corrected decoder', () => {
    /*
     * Sources added after Wave 148 (Belgium's Aliens Act in Wave 150, for one) were never read by
     * the old decoder, so they have nothing to migrate. They must not be able to hide a migration:
     * an entry with no history and a legacy version cannot predate the decoder change.
     */
    for (const [id, e] of Object.entries(entries)) {
      if (!(e.normalizerVersion ?? '').includes('+')) continue;
      if ((e.history ?? []).length > 0) continue;
      expect((e as { acceptedOn?: string }).acceptedOn! >= '2026-10-10', id).toBe(true);
    }
  });

  it('the scope versions the record reports are the ones the sources declare', () => {
    for (const row of rows()) {
      const declared = getSource(row.id)?.evidenceScope?.version;
      expect(`document/${declared}`, row.id).toBe(row.scope);
    }
  });

  it('the anchors that avoided accents were replaced by the phrases that carry the claim', () => {
    expect(getSource('be-police-law-1998')!.evidenceScope!.anchors).toContain(
      'le niveau fédéral et le niveau local, lesquels assurent ensemble la fonction de police intégrée',
    );
    expect(getSource('be-ar-1971-incc')!.evidenceScope!.anchors).toContain(
      "L'Institut est rattaché au Ministère de la Justice",
    );
  });

  it('the record cited for three sections now carries only the one on its page', () => {
    const narrowed = getSource('de-bpolg-1-2-6')!;
    expect(narrowed.url).toMatch(/__2\.html$/);
    expect(narrowed.note).not.toMatch(/Supports § 1\(1\)/);
    expect(narrowed.note).toMatch(/CORRECTED on 2026-10-10/);
    expect(getSource('de-bpolg-1')!.url).toMatch(/__1\.html$/);
    expect(getSource('de-bpolg-6')!.url).toMatch(/__6\.html$/);
    expect(getSource('de-bpolg-6')!.note).toContain(
      '"Unbeschadet der Zuständigkeit anderer Behörden oder der Streitkräfte"',
    );
  });
});
