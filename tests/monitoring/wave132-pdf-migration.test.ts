import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { policyFor } from '@/monitoring/policy';
import { readsPdf } from '@/monitoring/pdf';
import { getDossier } from '@/content/dossiers';

/**
 * Wave 132 — the nine PDFs, one at a time.
 *
 * Holds what docs/research/wave-132-pdf-evidence-migration.md states: each of the nine monitored
 * PDFs is in a recorded final state and none is pending; each is scoped on passages rather than on
 * its own title; the editions that matter are pinned; a mirror is never called current; the two
 * Irish records stay two; reader-facing notes say nothing about how a file was parsed; and every
 * accepted baseline entry is a PDF reading.
 */

const RECORD = 'docs/research/wave-132-pdf-evidence-migration.md';

const NINE = [
  'it-legge-121-1981',
  'pt-loic',
  'nz-policing-act',
  'ng-constitution',
  'jp-npa-police-of-japan-2020',
  'us-bjs-training-academies-2022',
  'ie-garda-trainee-booklet-2024',
  'ie-garda-eligibility-regulations',
  'no-politiet-ressursanalyse-2024',
] as const;

const FINAL_STATES = [
  'CONTENT-MONITORED',
  'AVAILABILITY-ONLY',
  'MANUAL-ONLY',
  'REPLACED BY OFFICIAL TEXT ROUTE',
  'WITHDRAWN/CORRECTED',
] as const;

/** Phrases describing how a file was parsed. They belong in research records, not in notes. */
const MECHANICS =
  /text-extract|fetched as a PDF|summariser|extracted directly from the report PDF|downloaded as the full official PDF|PDF mirror|pdftotext/i;

/**
 * Notes outside the nine that still describe mechanics. Wave 140 rewrote the last 21, so the
 * ceiling is now zero; tests/content/wave140-source-notes.test.ts holds the wider pattern.
 */
const MECHANICS_CEILING_ELSEWHERE = 0;

const record = () => readFileSync(RECORD, 'utf8');
const evidenceRows = () => {
  const section = record().split('## 3. Evidence and monitoring')[1]!.split('\n## ')[0]!;
  return new Map(
    [...section.matchAll(/^\|\s*`([a-z0-9-]+)`\s*\|(.*)\|\s*$/gm)].map((m) => [
      m[1]!,
      m[2]!.split('|').map((c) => c.trim()),
    ]),
  );
};

describe('Wave 132 — every one of the nine is in a final state', () => {
  it('the record gives each of the nine exactly one final state, and none is pending', () => {
    const rows = evidenceRows();
    for (const id of NINE) {
      const row = rows.get(id);
      expect(row, `${id} has no row in the evidence table`).toBeDefined();
      const states = row!.filter((cell) => (FINAL_STATES as readonly string[]).includes(cell));
      expect(states, `${id} does not have exactly one final state`).toHaveLength(1);
    }
    expect(record(), 'a source was left pending').not.toMatch(/\|\s*PENDING\s*\|/);
  });

  it('what the record calls content-monitored is read for its text, as a PDF, by the policy', () => {
    const rows = evidenceRows();
    for (const id of NINE) {
      if (!rows.get(id)!.includes('CONTENT-MONITORED')) continue;
      const policy = policyFor(getSource(id)!);
      expect(policy.mode, `${id} is recorded content-monitored but is not`).toBe('content');
      expect(
        readsPdf(policy.expectedContentTypes, policy.mode),
        `${id} is not read as a PDF`,
      ).toBe(true);
    }
  });

  it('every accepted baseline entry for the nine is a PDF reading with a fingerprint', () => {
    const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
      entries: Record<
        string,
        {
          outcome?: string;
          fingerprint?: string;
          normalizerVersion?: string;
          scopeIdentity?: string;
        }
      >;
    };
    for (const id of NINE) {
      const entry = baseline.entries[id];
      expect(entry?.outcome, `${id} was not accepted from a content reading`).toBe(
        'content-observed',
      );
      expect(entry?.fingerprint, `${id} has no fingerprint`).toMatch(/^[0-9a-f]{64}$/);
      expect(entry?.normalizerVersion, `${id} was not fingerprinted by the PDF reader`).toMatch(
        /^pdf-text-1\/pdfjs-dist@\d+\.\d+\.\d+$/,
      );
      expect(entry?.scopeIdentity, `${id} has no scope recorded in its baseline`).toMatch(
        /^document\/1\//,
      );
    }
  });
});

describe('Wave 132 — the scopes name passages, not titles', () => {
  it('each of the nine is anchored on two or more passages', () => {
    for (const id of NINE) {
      const anchors = getSource(id)!.evidenceScope?.anchors ?? [];
      expect(anchors.length, `${id} is anchored on fewer than two passages`).toBeGreaterThan(1);
    }
  });

  it('no anchor is the record’s own title, or a piece of it', () => {
    /*
     * A title is on the cover and in the table of contents; finding it proves the file is the
     * file, not that the provision is in it. The anchors are operative text.
     */
    for (const id of NINE) {
      const source = getSource(id)!;
      for (const anchor of source.evidenceScope?.anchors ?? []) {
        expect(
          source.title.includes(anchor) || anchor.includes(source.title),
          `${id} is anchored on its title: "${anchor}"`,
        ).toBe(false);
      }
    }
  });

  it('the three editions that matter are pinned by an anchor', () => {
    const pinned: Record<string, string> = {
      'pt-loic': 'Versão à data de 12-11-2021',
      'nz-policing-act': 'Reprint as at 1 July 2013',
      'ng-constitution': '48. Prisons',
    };
    for (const [id, edition] of Object.entries(pinned)) {
      expect(
        getSource(id)!.evidenceScope?.anchors,
        `${id} no longer pins its edition`,
      ).toContain(edition);
    }
  });
});

describe('Wave 132 — what the records say about currency', () => {
  it('the mirror is never called current, and says what it cannot establish', () => {
    const nz = getSource('nz-policing-act')!;
    expect(nz.title).toMatch(/reprint as at 1 July 2013/);
    expect(nz.note, 'the note no longer names the reprint').toMatch(
      /reprint as at 1 July 2013/,
    );
    expect(nz.note, 'the note no longer says currency is not established').toMatch(
      /not the Act's current text|not established here/,
    );
    expect(`${nz.title} ${nz.note}`, 'the mirror is called current').not.toMatch(
      /\b(?:current|latest) (?:text|version) of the Act\b|\bas currently in force\b/i,
    );
  });

  it('the consolidated Portuguese text is dated, and its later amendments are named', () => {
    const pt = getSource('pt-loic')!;
    expect(pt.title).toMatch(/as at 12 November 2021/);
    expect(pt.note).toMatch(/Lei 24\/2022/);
    expect(pt.note).toMatch(/Lei 2\/2023/);
  });

  it('the Nigerian copy is described as what it is, and the corrections stand on the altering Acts', () => {
    const ng = getSource('ng-constitution')!;
    expect(ng.title, 'the title still claims an amended text').not.toMatch(/as amended/);
    expect(ng.note).toMatch(/predates the Third Alteration Act 2010/);
    for (const id of [
      'ng-constitution-third-alteration-2010',
      'ng-constitution-fifth-alteration-15-2023',
    ]) {
      const s = getSource(id);
      expect(s, `${id} is missing`).toBeDefined();
      expect(s!.verificationMethod).toBe('content-confirmed');
    }
    const dossier = JSON.stringify(getDossier('nigeria'));
    expect(dossier).toMatch(/National Industrial Court/);
    expect(dossier).toMatch(/Fifth Alteration \(No\. 15\) Act/);
    expect(dossier).not.toMatch(/so there are no state prison services/);
  });
});

describe('Wave 132 — the Irish booklet stays two records', () => {
  const booklet = () => getSource('ie-garda-trainee-booklet-2024')!;
  const eligibility = () => getSource('ie-garda-eligibility-regulations')!;

  it('both records exist and cite the same file', () => {
    expect(booklet().url).toBe(eligibility().url);
  });

  it('their anchors are disjoint, so each scope proves its own claim', () => {
    const a = new Set(booklet().evidenceScope?.anchors ?? []);
    const shared = (eligibility().evidenceScope?.anchors ?? []).filter((x) => a.has(x));
    expect(shared, 'the two records share anchors').toEqual([]);
  });

  it('only the eligibility record claims the eligibility conditions', () => {
    expect(booklet().note).not.toMatch(/and the eligibility criteria\./);
    expect(eligibility().note).toMatch(/eligibility conditions/);
  });
});

describe('Wave 132 — notes say what a document supports, not how it was parsed', () => {
  it('none of the nine notes describes extraction mechanics', () => {
    for (const id of NINE) {
      expect(getSource(id)!.note ?? '', `${id} describes how it was parsed`).not.toMatch(
        MECHANICS,
      );
    }
  });

  it('the notes elsewhere that still do are not growing', () => {
    const elsewhere = SOURCES.filter(
      (s) => !(NINE as readonly string[]).includes(s.id) && MECHANICS.test(s.note ?? ''),
    ).length;
    expect(elsewhere, 'a note started describing extraction mechanics').toBeLessThanOrEqual(
      MECHANICS_CEILING_ELSEWHERE,
    );
  });
});
