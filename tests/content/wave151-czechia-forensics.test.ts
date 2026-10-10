import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLISHED_FORENSICS } from './wave74-forensics.test';

/**
 * Wave 151 — Czechia's forensic organisation, published from the institute's current page, the
 * accreditation register and two statutes read in the official Collection of Laws.
 *
 * The three findings the brief required, each held here: the police institute is not presented as
 * the whole Czech forensic system; the autopsy claim rests on an official text, not the unofficial
 * consolidation the Wave 141 matrix had to use; and no accreditation scope or later validity is
 * inferred from a register entry that states neither.
 */

const forensics = () =>
  COUNTRY_DOSSIERS.find((d) => d.slug === 'czechia')!.modules.find(
    (m) => m.moduleId === 'forensics',
  )!;
const prose = () =>
  forensics()
    .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
    .join(' ');
const uncertainty = () => (forensics().uncertainty ?? []).join(' ');

describe('Wave 151 — Czechia forensics', () => {
  it('is published in its own recorded batch', () => {
    expect(forensics().status).toBe('published');
    expect(PUBLISHED_FORENSICS).toContain('czechia');
  });

  it('does not present the police institute as the whole Czech forensic system', () => {
    const text = prose();
    expect(text).toMatch(/is not the whole of the police’s forensic work/);
    expect(text).toContain(
      '"plní metodickou a koordinační úlohu vůči specializovaným policejním pracovištím na území České republiky"',
    );
    expect(text).toMatch(/one part of the police’s forensic capacity rather than all of it/);
    for (const forbidden of [
      /\bthe only\b/i,
      /\bsole\b/i,
      /\ball forensic\b/i,
      /\bentire\b/i,
    ]) {
      expect(forbidden.test(text), `the page says ${forbidden}`).toBe(false);
    }
    expect(uncertainty()).toMatch(/specialised police workplaces .* were NOT RESEARCHED/);
  });

  it('rests the autopsy claim on the official Collection of Laws, and cites no unofficial consolidation', () => {
    const autopsy = forensics().blocks.find(
      (b) => 'text' in b && /Soudní pitvy provádí/.test((b as { text: string }).text),
    ) as { sources?: string[] } | undefined;
    expect(autopsy?.sources).toEqual(['cz-zdravotni-sluzby-372-2011']);
    for (const id of forensics().sources) {
      const host = new URL(getSource(id)!.url!).hostname;
      expect(host, `${id} is an unofficial consolidation`).not.toMatch(/zakonyprolidi/);
    }
    for (const id of ['cz-zdravotni-sluzby-372-2011', 'cz-policie-273-2008']) {
      const source = getSource(id)!;
      expect(new URL(source.url!).hostname).toBe('e-sbirka.gov.cz');
      expect(source.note).toMatch(/publisher’s own document service/);
      expect(source.note, `${id} does not say the next version was compared`).toMatch(
        /read(s)? identically in the version/,
      );
    }
  });

  it('infers no accreditation scope, and no validity beyond what the register showed', () => {
    const text = prose();
    expect(text).toMatch(/certificate’s scope, which was not read/);
    expect(text).not.toMatch(/\bis accredited for\b/i);
    expect(uncertainty()).toMatch(
      /the validity date is the one the register showed on 2026-10-10/,
    );
    expect(getSource('cz-cai-1494')!.note).toMatch(
      /nothing here asserts its status on any later day/,
    );
  });

  it('claims no capability, accuracy, monopoly or nationwide coverage', () => {
    const text = prose();
    for (const forbidden of [
      /\baccurate\b/i,
      /\breliab/i,
      /\bconclusive/i,
      /\bproves\b/i,
      /\berror rate\b/i,
      /\bmatch probability\b/i,
      /\badmissib/i,
      /scientifically proven/i,
      /state-of-the-art/i,
      /world-class/i,
      /\bindependent of\b/i,
      /\bnationwide coverage\b/i,
    ]) {
      expect(forbidden.test(text), `Czechia forensics says ${forbidden}`).toBe(false);
    }
  });
});
