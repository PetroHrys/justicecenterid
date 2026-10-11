import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 161 — the Danish Health Act's currency, settled from the publisher's own navigation.
 *
 * Wave 154 left the Act uncited because its 2025 consolidation showed an end date of 3 October
 * 2026. That was a misreading. The legislation service still marks the consolidation valid and
 * lists it as the Act's current consolidation, and the date is when its record last changed: every
 * valid record sampled carried the date of its own latest change in the service's change feed,
 * while a consolidation marked historic carried its real end. Seventeen amending acts made since
 * were each read, and none touches the autopsy sections. So the Act is cited for §§ 184–186.
 */

const forensics = () =>
  COUNTRY_DOSSIERS.find((d) => d.slug === 'denmark')!.modules.find(
    (m) => m.moduleId === 'forensics',
  )!;

describe('Wave 161 — the Health Act, cited in its current consolidation', () => {
  const act = getSource('dk-sundhedsloven-lbk-275-2025')!;

  it('cites the consolidation the service lists as current, for the autopsy sections only', () => {
    expect(act.url).toBe('https://www.retsinformation.dk/eli/lta/2025/275');
    expect(act.type).toBe('legislation');
    expect(act.note).toMatch(/^SCOPE: §§ 184–186 only/);
    expect(act.note).toMatch(/lists as the current consolidation/);
  });

  it('records that every later amending act was read, and that none touches §§ 184–186', () => {
    expect(act.note).toMatch(/seventeen amending acts/);
    expect(act.note).toMatch(/none amends §§ 184–186/);
  });

  it('says what the 3 October date is, and does not treat it as an expiry', () => {
    expect(act.note).toMatch(/is the date its record last changed, not an end of validity/);
  });

  it('records when the autopsy part took effect', () => {
    expect(act.note).toMatch(/§ 277\(3\)/);
  });
});

describe('Wave 161 — the forensics page', () => {
  const paragraph = () =>
    forensics().blocks.find(
      (b) =>
        b.kind === 'paragraph' &&
        /^Forensic medicine is also a university function/.test((b as { text: string }).text),
    ) as { text: string; sources: string[] };

  it('rests the police decision on the Act as well as on the authority’s page', () => {
    expect(paragraph().sources).toEqual(
      expect.arrayContaining([
        'dk-stps-retslaegelig-obduktion',
        'dk-sundhedsloven-lbk-275-2025',
      ]),
    );
    expect(paragraph().text).toMatch(
      /"Bestemmelse om retslægelig obduktion træffes af politiet"/,
    );
    expect(getSource('dk-sundhedsloven-lbk-275-2025')!.note).toContain(
      'Bestemmelse om retslægelig obduktion træffes af politiet',
    );
    expect(forensics().sources).toContain('dk-sundhedsloven-lbk-275-2025');
  });

  it('no longer says the Act is uncited, or that its consolidation ends on 3 October 2026', () => {
    const uncertainty = (forensics().uncertainty ?? []).join(' ');
    expect(uncertainty).not.toMatch(/The Health Act is not cited/);
    expect(uncertainty).not.toMatch(/end date of 3 October 2026/);
    expect(uncertainty).toMatch(/none changes the autopsy sections/);
  });

  it('keeps the earlier records’ wording, with a dated correction', () => {
    for (const record of [
      'docs/research/wave-154-czechia-border-denmark-forensics.md',
      'docs/research/wave-155-programme-record.md',
    ]) {
      expect(readFileSync(record, 'utf8'), record).toMatch(
        /Correction, Wave 161 \(2026-10-10\)/,
      );
    }
  });
});
