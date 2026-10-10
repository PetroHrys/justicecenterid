import { describe, expect, it } from 'vitest';
import { getBorderStructure } from '@/content/border-structures';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 154 — Czechia's border from the official Collection of Laws, and Denmark's forensic
 * organisation from first-party pages, in three strands.
 *
 * Czechia: every statute is the official e-Sbírka text, and neither an archive page nor an
 * unofficial consolidation is cited; the row records that the external border is crossed only at
 * airports rather than inventing a frontier guard. Denmark: crime scene, laboratory and forensic
 * medicine are kept in separate paragraphs, each resting on its own body's page, and nothing says
 * the police's centre analyses what it collects.
 */

const moduleOf = (slug: string, id: string) =>
  COUNTRY_DOSSIERS.find((d) => d.slug === slug)!.modules.find((m) => m.moduleId === id)!;
const prose = (slug: string, id: string) =>
  moduleOf(slug, id)
    .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
    .join(' ');

describe('Wave 154 — Czechia border, from the official route only', () => {
  it('every statute is the official e-Sbírka text, and nothing is an archive copy or unofficial consolidation', () => {
    const m = moduleOf('czechia', 'border-and-customs');
    expect(m.status).toBe('published');
    for (const id of m.sources) {
      const s = getSource(id)!;
      const host = new URL(s.url!).hostname;
      expect(host, `${id} is an unofficial consolidation`).not.toMatch(/zakonyprolidi/);
      expect(host, `${id} is an archive copy`).not.toMatch(/^archiv\./);
      if (s.type === 'legislation' && s.jurisdiction === 'CZ') {
        expect(host, id).toBe('e-sbirka.gov.cz');
        expect(s.note, id).toMatch(/publisher’s own document service/);
      }
    }
  });

  it('records an external border crossed only at airports, not a frontier guard', () => {
    const row = getBorderStructure('czechia')!;
    expect(row.answers.betweenPorts.state).toBe('absent');
    expect(row.answers.betweenPorts.note).toMatch(/prostor na mezinárodním letišti/);
    expect(row.answers.maritime.state).toBe('absent');
    expect(row.answers.legalForm.note).toMatch(/NO border body/);
  });

  it('says it did not establish whether internal-border protection is in force', () => {
    const text = (moduleOf('czechia', 'border-and-customs').uncertainty ?? []).join(' ');
    expect(text).toMatch(
      /internal-border protection, at any border or on any day, was NOT ESTABLISHED/,
    );
    expect(getBorderStructure('czechia')!.answers.unionDimension.note).toMatch(
      /not established/,
    );
  });
});

describe('Wave 154 — Denmark forensics, three functions kept apart', () => {
  const paragraph = (re: RegExp) =>
    moduleOf('denmark', 'forensics').blocks.find(
      (b) => b.kind === 'paragraph' && re.test((b as { text: string }).text),
    ) as { text: string; sources: string[] } | undefined;

  it('crime scene, laboratory and forensic medicine each rest on their own body’s page', () => {
    expect(paragraph(/^Crime-scene work is a police function/)?.sources).toEqual([
      'dk-politi-kriminaltekniker',
    ]);
    expect(paragraph(/^The DNA laboratory is not in the police/)?.sources).toEqual([
      'dk-ku-retsmedicin-about',
    ]);
    expect(paragraph(/^Forensic medicine is also a university function/)?.sources).toContain(
      'dk-stps-retslaegelig-obduktion',
    );
  });

  it('does not say the police’s centre analyses what it collects', () => {
    /* Claim paragraphs only: the note callout says, correctly, that the centre's lab work is unknown. */
    const claims = moduleOf('denmark', 'forensics')
      .blocks.filter((b) => b.kind === 'paragraph')
      .map((b) => (b as { text: string }).text)
      .join(' ');
    expect(claims).toMatch(
      /The page does not say who carries out that examination and analysis/,
    );
    expect(claims).not.toMatch(
      /(NKC|centre|center)[^.]{0,80}\b(analyses|analyzes|laboratory)\b/i,
    );
    expect((moduleOf('denmark', 'forensics').uncertainty ?? []).join(' ')).toMatch(
      /CENTRE’S OWN LABORATORY WORK, IF ANY, IS NOT ESTABLISHED/,
    );
  });

  it('does not present one university institute as the system', () => {
    const text = prose('denmark', 'forensics');
    expect(text).toMatch(/three institutes of forensic medicine/);
    for (const forbidden of [
      /\bthe only\b/i,
      /\bsole\b/i,
      /\ball forensic\b/i,
      /\bentire\b/i,
    ]) {
      expect(forbidden.test(text), `the page says ${forbidden}`).toBe(false);
    }
  });

  it('claims no capability, accuracy or admissibility', () => {
    const text = prose('denmark', 'forensics');
    for (const forbidden of [
      /\baccurate\b/i,
      /\breliab/i,
      /\bconclusive/i,
      /\bproves\b/i,
      /\berror rate\b/i,
      /\badmissib/i,
      /state-of-the-art/i,
      /world-class/i,
    ]) {
      expect(forbidden.test(text), `Denmark forensics says ${forbidden}`).toBe(false);
    }
  });
});
