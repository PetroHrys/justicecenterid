import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { BORDER_STRUCTURES, getBorderStructure } from '@/content/border-structures';
import { COMPARISONS } from '@/content/comparisons';
import { getSource } from '@/content/sources';
import { policyFor } from '@/monitoring/policy';

/**
 * Wave 125 — Italy, published on the third attempt.
 *
 * ---------------------------------------------------------------------------
 * WHAT CHANGED, AND WHAT DID NOT
 * ---------------------------------------------------------------------------
 * Italy did not change. The route did.
 *
 * Two earlier waves declined it on condition 1, both times because the principal body could not be
 * read: the Polizia di Stato assembles its navigation in the browser and exposes no path to the
 * frontier police. Both attempts reached the customs agency and the Guardia di Finanza and stopped,
 * which was correct — a module built on those two, with the border-police authority missing, is
 * what condition 3 forbids.
 *
 * This wave read the whole arrangement from consolidated primary law on the state portal of law in
 * force. The provision that resolved it is legge 189/2002 art. 35, which establishes the Direzione
 * centrale dell'immigrazione e della polizia delle frontiere inside the Department of Public
 * Security and says what it is for. It was always there. It was never on a website.
 *
 * ---------------------------------------------------------------------------
 * THE TWO LIMITS THESE GUARDS EXIST TO KEEP VISIBLE
 * ---------------------------------------------------------------------------
 * Publishing a row creates pressure to round its awkward cells to a yes or a no, and Italy has two
 * that must not be rounded:
 *
 *   - NO MARITIME BODY IS NAMED. Art. 12 gives the power to "an Italian ship in police service" and
 *     leaves the manner of naval intervention to a decree of four ministers that was not read.
 *   - NOTHING READ NAMES A BORDER CONTROL POST. The sanitary and plant-health answer allocates a
 *     function between two ministries and a devolved health administration, and stops there.
 *
 * Both are `different-function` rather than `present`, and the guards below hold them there.
 */

const RECORD = 'docs/research/wave-125-italy-border.md';
const ITALY_SOURCES = [
  'it-tui-286-1998-frontiere',
  'it-legge-189-2002-art35',
  'it-dlgs-300-1999-dogane',
  'it-dlgs-68-2001-gdf',
  'it-dlgs-27-2021-controlli',
] as const;

const italyModule = () =>
  getDossier('italy')!.modules.find((m) => m.moduleId === 'border-and-customs')!;

describe('Wave 125 — Italy is published, and the row is the one that was evidenced', () => {
  it('the module is published with content and sources', () => {
    const found = italyModule();
    expect(found.status, 'the Italian border module is deferred again').toBe('published');
    expect(found.blocks.length, 'published with no content').toBeGreaterThan(4);
    expect(found.sources.length, 'published citing nothing').toBeGreaterThan(4);
    expect(
      found.deferredReason,
      'a published module still carries a deferral reason',
    ).toBeFalsy();
  });

  it('the row exists exactly once and the set is the published set', () => {
    const italy = BORDER_STRUCTURES.filter((r) => r.countrySlug === 'italy');
    expect(italy.length, 'Italy appears other than once in the border set').toBe(1);
    /*
     * WAVE 142: Wave 125 left seven rows and pinned the number. The property it stood for is that
     * every row is a published module and every published module is a row, so later rows do not
     * have to edit this file to keep it true.
     */
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(BORDER_STRUCTURES.length, 'the border rows and the published modules differ').toBe(
      published.length,
    );
  });

  it('Italy is a row and is no longer a declared absentee', () => {
    /*
     * The defect Wave 119 found, asserted here for the jurisdiction this wave moved: a country
     * that is both a row and a declared absentee makes the coverage disclosure say the opposite of
     * the table beneath it.
     */
    const comparison = COMPARISONS.find((c) => c.slug === 'who-guards-the-border')!;
    const absentees = (comparison.universe.absentees ?? []).map((a) => a.slug);
    expect(absentees, 'Italy is declared absent while showing a row').not.toContain('italy');
    /*
     * WAVE 142: invariants rather than a snapshot. A declared absentee must be a dossier whose border
     * module is unpublished, and none may also be a row; France, declined on access every time it
     * has been tried, stays declared.
     */
    const rows = new Set(BORDER_STRUCTURES.map((r) => r.countrySlug));
    for (const slug of absentees) {
      expect(rows.has(slug), `${slug} is declared absent while showing a row`).toBe(false);
      const draft = getDossier(slug)?.modules.find((m) => m.moduleId === 'border-and-customs');
      expect(draft?.status, `${slug} is declared absent without an unpublished module`).toBe(
        'draft',
      );
    }
    expect(absentees, 'France stopped being declared').toContain('france');
  });

  it('every answer that claims something cites a source, and every source is Italian primary law', () => {
    const row = getBorderStructure('italy')!;
    for (const [question, answer] of Object.entries(row.answers)) {
      if (answer.state === 'unknown') continue;
      expect(
        answer.sources.length,
        `${question} claims a state without citing anything`,
      ).toBeGreaterThan(0);
      expect(answer.note.length, `${question} has a state but no note`).toBeGreaterThan(40);
      for (const id of answer.sources) {
        const source = getSource(id);
        expect(source, `${question} cites ${id}, which is not a source`).toBeDefined();
        /* EU instruments are the one legitimate non-Italian citation, and only for the union column. */
        if (!id.startsWith('eu-')) {
          expect(source!.jurisdiction, `${question} cites a non-Italian source: ${id}`).toBe(
            'IT',
          );
          expect(source!.type, `${question} cites ${id}, which is not legislation`).toBe(
            'legislation',
          );
        }
      }
    }
  });

  it('the two awkward columns are not rounded to a yes', () => {
    /*
     * The load-bearing guard of this wave. "No maritime body is named" and "nothing reaches a
     * crossing" are findings, and `present` would claim the opposite of each.
     */
    const row = getBorderStructure('italy')!;
    expect(row.answers.maritime.state, 'the maritime cell now claims a named body').toBe(
      'different-function',
    );
    expect(row.answers.maritime.note, 'the note no longer says no body is named').toMatch(
      /NO MARITIME BODY IS NAMED/,
    );
    expect(
      row.answers.maritime.note,
      'the unread interministerial decree is no longer recorded',
    ).toMatch(/interministerial decree was not read/);
    expect(row.answers.biosecurity.state, 'the biosecurity cell now claims a border body').toBe(
      'different-function',
    );
    expect(
      row.answers.biosecurity.note,
      'the note no longer stops short of the crossing',
    ).toMatch(/NOT ESTABLISHED/);
  });

  it('the asymmetry note says which columns fit badly, and in which direction', () => {
    const note = getBorderStructure('italy')!.asymmetryNote ?? '';
    expect(note, 'the asymmetry note is gone').toMatch(/Maritime|maritime/);
    expect(note, 'the capacity-versus-body distinction is gone').toMatch(/CAPACITY/);
    expect(note, 'the prefect answer is no longer described').toMatch(/PREFECT/);
    expect(note, 'the note no longer refuses to read these as absences').toMatch(
      /Neither is an absence/,
    );
  });

  it('the union dimension is evidenced from inside the Italian statutes, not only from EU law', () => {
    /*
     * Condition 2 established from both directions. Citing only the EU instruments would show that
     * the law exists, not that Italy's own statutes operate under it.
     */
    const union = getBorderStructure('italy')!.answers.unionDimension;
    expect(union.state, 'the union dimension is no longer established').toBe('present');
    const italian = union.sources.filter((s) => !s.startsWith('eu-'));
    expect(
      italian.length,
      'the union dimension now rests only on EU instruments',
    ).toBeGreaterThanOrEqual(2);
    expect(union.note, 'the Schengen citation inside Italian law is gone').toMatch(
      /Accordo di Schengen/,
    );
    expect(union.note, 'the Union-own-resources citation is gone').toMatch(/risorse proprie/);
  });
});

describe('Wave 125 — the sources are monitorable, and cite an address that serves', () => {
  it('all five are content-observed with a resolvable scope', () => {
    for (const id of ITALY_SOURCES) {
      const source = getSource(id);
      expect(source, `${id} is not a source`).toBeDefined();
      expect(policyFor(source!).mode, `${id} is not observed for content`).toBe('content');
      expect(source!.evidenceScope?.anchors?.length, `${id} names nothing`).toBeGreaterThan(0);
    }
  });

  it('every citation is the stable URN resolver, never a session-bound article link', () => {
    /*
     * The constraint that shaped this wave. A caricaArticolo URL returns HTTP 500 outside the
     * portal's session, so citing one would give a reader an error and the monitor an error. The
     * URN is the portal's own stable public identifier.
     */
    for (const id of ITALY_SOURCES) {
      const url = getSource(id)!.url;
      expect(url, `${id} cites an address that is not the URN resolver`).toMatch(
        /^https:\/\/www\.normattiva\.it\/uri-res\/N2Ls\?urn:nir:stato:/,
      );
      expect(url, `${id} cites a session-bound article link`).not.toMatch(/caricaArticolo/);
    }
  });

  it('each note records the consolidation the portal displayed, not just the act', () => {
    /*
     * "Consolidated law in force" is a claim with a date attached. Without it the record says only
     * that an act exists, which is a much weaker thing than what was read.
     */
    const dated = ITALY_SOURCES.map((id) => getSource(id)!.note ?? '').filter((note) =>
      /updated to \d{2}\/\d{2}\/\d{4}|in force from \d{2}-\d{2}-\d{4}/.test(note),
    );
    expect(
      dated.length,
      'no Italian source records the consolidation date the portal displayed',
    ).toBeGreaterThanOrEqual(3);
  });
});

describe('Wave 125 — the record keeps the route and the refusals', () => {
  it('records why the earlier declines were right, not merely that they happened', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the earlier decline is no longer quoted').toMatch(
      /building an\s*\n?> Italian border from those two with its principal body missing/,
    );
    expect(record, 'the guessed-path result is no longer recorded').toMatch(/HTTP 404/);
    expect(record, 'the Wave 109 lesson is no longer applied').toMatch(
      /a guessed address that fails is a guess that failed/,
    );
  });

  it('records the access route, including the constraint that shaped the citations', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the URN route is no longer described').toMatch(/NIR URN/);
    expect(record, 'the session-bound article failure is gone').toMatch(
      /returns \*\*HTTP 500\*\*/,
    );
    expect(record, 'the three-way distinction is no longer drawn').toMatch(
      /citation destination, observation target\s*\n?and evidence scope are three different things/,
    );
    expect(record, 'the refusal to bypass anything is gone').toMatch(
      /No access control was circumvented, and none was met/,
    );
  });

  it('argues all four gate conditions rather than asserting the gate passed', () => {
    const record = readFileSync(RECORD, 'utf8');
    for (const condition of [
      /\*\*Condition 1 — every body states its own role/,
      /\*\*Condition 2 — the union dimension\.\*\*/,
      /\*\*Condition 3 — no body described from another body's page\.\*\*/,
      /\*\*Condition 4 — nothing material left unread\.\*\*/,
    ]) {
      expect(record, `a gate condition is no longer argued: ${condition}`).toMatch(condition);
    }
  });

  it('keeps the two limits condition 4 had to leave open', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the unnamed maritime body is no longer recorded').toMatch(
      /\*\*No maritime body is named anywhere in what was read\.\*\*/,
    );
    expect(record, 'the missing border control post is no longer recorded').toMatch(
      /\*\*Nothing read names a border control post\.\*\*/,
    );
  });

  it('records the two defects it found that had nothing to do with Italy', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the stored peer-count defect is gone').toMatch(
      /\*\*Two modules stored a count of their peers in prose\.\*\*/,
    );
    expect(record, 'the record no longer admits one was already wrong').toMatch(
      /\*\*already wrong before this\s*\n?wave\*\*/,
    );
    expect(record, 'the guard-storing-a-count defect is gone').toMatch(
      /the guard proving the page does not\s*\n?store a count was itself a stored count/,
    );
  });

  it('states what is still not established', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the limits section is gone').toMatch(
      /## 7\. What is still not established/,
    );
    expect(record, 'the narrower-thing admission is gone').toMatch(
      /and the\s*\n?\s*narrower thing is the one that could be evidenced/,
    );
  });
});

describe('Wave 125 — the defects found while publishing stay fixed', () => {
  it('no border module stores a count of the other border modules', () => {
    /*
     * Both were wrong at some point, and one was wrong before this wave touched it. A count of
     * peers written into prose is falsified by the next publication, every time.
     */
    const offenders: string[] = [];
    for (const dossier of BORDER_STRUCTURES.map((r) => getDossier(r.countrySlug)!)) {
      const found = dossier.modules.find((m) => m.moduleId === 'border-and-customs');
      if (!found || found.status !== 'published') continue;
      const prose = found.blocks
        .map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      if (
        /\b(?:all|the)\s+(?:two|three|four|five|six|seven|eight|nine|ten|\d+)\s+systems\b/i.test(
          prose,
        ) ||
        /\bthe first of the (?:two|three|four|five|six|seven|\d+)\b/i.test(prose)
      ) {
        offenders.push(dossier.slug);
      }
    }
    expect(
      offenders,
      `border modules storing a count of their peers: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('the guard that proves the page derives its count does not itself store one', () => {
    const guard = readFileSync('tests/content/wave117-spain-border.test.ts', 'utf8');
    expect(guard, 'the expected row count is no longer computed from the data').toMatch(
      /const rows = BORDER_STRUCTURES\.length;/,
    );
    expect(guard, 'a literal row count is back in the assertion').not.toMatch(
      /This page compares\[\\s\\S\]\{0,120\}\?\\b\d+\\b/,
    );
  });
});
