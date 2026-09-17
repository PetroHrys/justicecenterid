import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { ROUTED_INSTITUTION_TYPES } from '@/content/institutions';
import { ROUTED_TRAINING_INSTITUTIONS } from '@/content/training-institutions';
import {
  findDossierResidue,
  findPlaceholderResidue,
  PLACEHOLDER_PATTERNS,
} from '@/content/placeholders';

describe('placeholder / template-leak detection', () => {
  it('fires on every residue family', () => {
    const residue = [
      'TODO: research this',
      'value is TBD',
      'FIXME later',
      'lorem ipsum dolor',
      'name is {{country}}',
      'unresolved }} token',
      'the <COUNTRY_NAME> goes here',
      'this is placeholder text',
      'replace me with real prose',
      'cite an example source',
      'SCAFFOLD skeleton',
    ];
    for (const text of residue) {
      expect(findPlaceholderResidue(text), `expected residue in "${text}"`).not.toEqual([]);
    }
  });

  it('does not fire on real editorial prose (use/mention safety)', () => {
    const clean = [
      'The corrections system administers custodial sentences.',
      'Prosecutors decide whether to bring charges.',
      'This module explains the court hierarchy and appeal routes.',
      'The Sûreté du Québec is the provincial police force.',
      'Detention capacity figures are published annually.',
      // near-misses that must NOT trip the word-boundary markers
      'She completed her todos for the week.',
      'The custody suite holds detainees before charge.',
    ];
    for (const text of clean) {
      expect(findPlaceholderResidue(text), `false positive in "${text}"`).toEqual([]);
    }
  });

  it('every pattern has a marker and a reason', () => {
    for (const p of PLACEHOLDER_PATTERNS) {
      expect(p.marker.length).toBeGreaterThan(0);
      expect(p.reason.length).toBeGreaterThan(10);
    }
  });

  it('every published registry record contains no residue either', () => {
    /*
     * The scan covered dossiers and stopped there, while the registries grew to ninety-two
     * organisations, sixteen institution types and a training corpus - most of the site's
     * reader-facing prose, none of it scanned. A mutation that put "TODO check this" into a
     * published record's responsibilities shipped past every guard in the suite.
     */
    const records: { id: string; text: string }[] = [
      ...ROUTED_POLICE_INSTITUTIONS.map((i) => ({
        id: i.slug,
        text: [
          i.officialName,
          i.summary,
          i.whatItIs,
          i.jurisdictionNote,
          i.oversightNote ?? '',
          ...i.responsibilities,
          ...(i.uncertainty ?? []),
        ].join('\n'),
      })),
      ...ROUTED_INSTITUTION_TYPES.map((t) => ({
        id: t.slug,
        text: [
          t.title,
          t.summary,
          t.purpose ?? '',
          t.presenceNote ?? '',
          ...t.typicalMandate,
          ...t.distinguishingFeatures,
          ...t.commonConfusions,
          ...(t.uncertainty ?? []),
        ].join('\n'),
      })),
      ...ROUTED_TRAINING_INSTITUTIONS.map((t) => ({
        id: t.slug,
        text: [t.officialName, t.summary, t.whatItIs].join('\n'),
      })),
    ];
    expect(records.length, 'nothing was scanned, so this proves nothing').toBeGreaterThan(100);
    for (const record of records) {
      const residue = findPlaceholderResidue(record.text);
      expect(
        residue,
        `${record.id} has residue: ${residue.map((r) => `${r.marker}("${r.match}")`).join(', ')}`,
      ).toEqual([]);
    }
  });

  it('every published dossier contains no residue anywhere in reader-facing text', () => {
    for (const dossier of COUNTRY_DOSSIERS) {
      const residue = findDossierResidue(dossier);
      expect(
        residue,
        `${dossier.slug} has residue: ${residue.map((r) => `${r.marker}("${r.match}")`).join(', ')}`,
      ).toEqual([]);
    }
  });
});
