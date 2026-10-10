import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { BORDER_STRUCTURES, getBorderStructure } from '@/content/border-structures';
import { COMPARISONS } from '@/content/comparisons';
import { BLOCKED_READINGS } from '@/content/blocked-readings';
import { ALL_GUIDES } from '@/content/guides';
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
  { slug: 'sweden', moduleId: 'border-and-customs', jurisdiction: 'SE' },
  { slug: 'austria', moduleId: 'border-and-customs', jurisdiction: 'AT' },
  { slug: 'finland', moduleId: 'forensics', jurisdiction: 'FI' },
  { slug: 'belgium', moduleId: 'forensics', jurisdiction: 'BE' },
  { slug: 'belgium', moduleId: 'border-and-customs', jurisdiction: 'BE' },
  { slug: 'czechia', moduleId: 'forensics', jurisdiction: 'CZ' },
  { slug: 'czechia', moduleId: 'border-and-customs', jurisdiction: 'CZ' },
  { slug: 'denmark', moduleId: 'forensics', jurisdiction: 'DK' },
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

  it('Poland states that its consolidated texts are not the last word, and what was read since', () => {
    /*
     * WAVE 152 read the later amending acts for the provisions this page cites, so the notes now
     * say what was reviewed rather than that nothing was. The warning about the consolidations
     * stays; tests/content/wave152-poland-amendments.test.ts holds the review itself.
     */
    const m = moduleOf(PROGRAMME.find((e) => e.slug === 'poland')!);
    expect((m.uncertainty ?? []).join(' ')).toMatch(/CONSOLIDATED TEXTS ARE NOT THE LAST WORD/);
    expect(getSource('pl-straz-graniczna-act')!.note).toMatch(
      /CURRENCY, REVIEWED ON 2026-10-10:/,
    );
  });

  it('what was not researched stays visible in the rows', () => {
    expect(getBorderStructure('poland')!.answers.biosecurity.note).toMatch(/NOT RESEARCHED/);
  });
});

describe('Wave 143 — two police borders, and no cloned answers', () => {
  it('Sweden: no border body, and no external land border to guard between crossings', () => {
    const row = getBorderStructure('sweden')!;
    expect(row.answers.legalForm.note).toMatch(/NO border body/);
    expect(row.answers.betweenPorts.state).toBe('absent');
    expect(
      row.answers.betweenPorts.sources.length,
      'an absence asserted without a source',
    ).toBeGreaterThan(0);
    expect(row.answers.betweenPorts.note).toMatch(
      /Sveriges yttre gräns består av luft- och sjögränser/,
    );
    expect(row.answers.maritime.state).toBe('different-function');
  });

  it('Austria: landlocked, recorded as an absence with a source rather than a nearest equivalent', () => {
    const row = getBorderStructure('austria')!;
    expect(row.answers.maritime.state).toBe('absent');
    expect(row.answers.maritime.sources.length).toBeGreaterThan(0);
    expect(row.answers.maritime.note).not.toMatch(/Danube|Donau/);
    expect(row.answers.betweenPorts.state).toBe('present');
    expect(row.answers.betweenPorts.note).toMatch(/zwischen den Grenzübergangsstellen/);
  });

  it('the two police borders are told apart rather than cloned', () => {
    const se = getBorderStructure('sweden')!;
    const at = getBorderStructure('austria')!;
    const differing = BORDER_STRUCTURE_QUESTIONS.filter(
      (q) => se.answers[q].state !== at.answers[q].state,
    );
    expect(
      differing.length,
      'Sweden and Austria give the same answer to every question',
    ).toBeGreaterThan(1);
  });

  it('Austria and then Belgium left the absentee list for rows', () => {
    const border = COMPARISONS.find((c) => c.slug === 'who-guards-the-border')!;
    const absentees = border.universe.absentees.map((a) => a.slug);
    expect(absentees).not.toContain('austria');
    expect(absentees).not.toContain('belgium');
    expect(getBorderStructure('belgium'), 'Belgium left the list without a row').toBeDefined();
  });

  it('the federal office page is cited with the limit it states about itself', () => {
    expect(getSource('at-bfa-aufgaben')!.note).toMatch(/Rechtslage vor dem 12\. Juni 2026/);
  });
});

describe('Wave 144 — two forensic systems, on opposite sides of the line', () => {
  const prose = (slug: string) => {
    const m = moduleOf({ slug, moduleId: 'forensics', jurisdiction: '' });
    return [...m.blocks.map((b) => b.text ?? ''), ...(m.uncertainty ?? [])].join(' ');
  };

  it('Finland places the laboratory inside the police, and forensic autopsy outside it', () => {
    expect(prose('finland')).toMatch(/inside the police/);
    expect(prose('finland')).toMatch(
      /Terveyden ja hyvinvoinnin laitos vastaa oikeuslääketieteellisestä ruumiinavaustoiminnasta/,
    );
    expect(prose('finland'), 'the decree is read as more than it says').toMatch(
      /does not say that the Bureau performs every examination itself/,
    );
  });

  it('Belgium places the institute under justice, and the police laboratories beside it', () => {
    expect(prose('belgium')).toMatch(/not part of the police/);
    expect(prose('belgium')).toMatch(/sans préjudice des attributions/);
  });

  it('no accreditation is claimed as current that the documents do not show to be current', () => {
    const be = prose('belgium');
    expect(be).toMatch(/ACCREDITATION IS NOT CLAIMED AS CURRENT/);
    expect(be).toMatch(/28 September 2026/);
    expect(be).not.toMatch(/\bis accredited for\b/i);
    expect(prose('finland')).not.toMatch(/\bis accredited for\b/i);
  });

  it('claims no capability, accuracy, monopoly or nationwide coverage', () => {
    for (const slug of ['finland', 'belgium']) {
      const text = prose(slug);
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
        /\bthe only\b/i,
        /\bindependent of\b/i,
        /\bnationwide coverage\b/i,
      ]) {
        expect(forbidden.test(text), `${slug} forensics says ${forbidden}`).toBe(false);
      }
    }
  });

  it('the blocked reading that named Belgian forensics left the register', () => {
    expect(BLOCKED_READINGS.map((r) => r.id)).not.toContain('be-incc');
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

describe('Wave 145 — the comparison says what its notes say, and the guide reaches a new page', () => {
  it('no customs cell renders "the same body" over a note that says the body is separate', () => {
    /*
     * Italy's cell read `present` — rendered "the same body" — above a note beginning "A named agency,
     * separate from any police force". The state and the note contradicted each other on the page.
     */
    const contradictions = BORDER_STRUCTURES.filter(
      (r) =>
        r.answers.customsBody.state === 'present' &&
        /\bseparate\b/i.test(r.answers.customsBody.note.split('.')[0]!),
    ).map((r) => r.countrySlug);
    expect(contradictions).toEqual([]);
    expect(getBorderStructure('italy')!.answers.customsBody.state).toBe('different-function');
  });

  it('the forensic laboratories guide links to the Belgian page it describes', () => {
    const guide = ALL_GUIDES.find((g) => g.slug === 'what-forensic-laboratories-do')!;
    const text = JSON.stringify(guide);
    expect(text).toContain('/countries/belgium/forensics');
    expect(guide.sources).toContain('be-ar-1971-incc');
  });
});

describe('Wave 150 — Belgium, from law, with its gap kept', () => {
  it('leaves the land border between crossings unanswered rather than guessed', () => {
    const row = getBorderStructure('belgium')!;
    expect(row.answers.betweenPorts.state).toBe('unknown');
    expect(row.answers.betweenPorts.sources).toEqual([]);
    expect(row.answers.betweenPorts.note).toMatch(/NOT RESEARCHED/);
  });

  it('does not turn the police portal’s refusal into an absence', () => {
    const m = moduleOf({ slug: 'belgium', moduleId: 'border-and-customs', jurisdiction: 'BE' });
    const text = [...m.blocks.map((b) => b.text ?? ''), ...(m.uncertainty ?? [])].join(' ');
    expect(text).toMatch(/HTTP 403/);
    expect(text).toMatch(/Nothing here says the federal police lacks any function/);
  });

  it('holds the sea in the same police, under a provincial governor', () => {
    const row = getBorderStructure('belgium')!;
    expect(row.answers.maritime.state).toBe('present');
    expect(row.answers.maritime.note).toMatch(
      /gouverneur de la province de Flandre occidentale/,
    );
  });
});
