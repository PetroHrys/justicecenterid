import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { BORDER_STRUCTURES, getBorderStructure } from '@/content/border-structures';
import { COMPARISONS } from '@/content/comparisons';

/**
 * Wave 117 — Spain published, Italy declined, and the reason the two differ.
 *
 * ---------------------------------------------------------------------------
 * SPAIN: ONE STATUTE DOES ALMOST ALL OF IT
 * ---------------------------------------------------------------------------
 * The deferral reason written for Spain in an earlier wave named the difficulty exactly: the
 * Guardia Civil, the Policía Nacional, the customs service, and the EU external-border framework
 * including Ceuta and Melilla. Article 12 of the Ley Orgánica 2/1986 answers most of it in one
 * place, and it draws a line none of the five systems published before it draws.
 *
 * Canada and the United States divide the border by ORGANISATION — one body at the ports of entry,
 * another between them. Germany divides by STATUTORY TASK, the same tasks exercised twice. The
 * Netherlands divides by MINISTRY, and lifts one named seaport out of the scheme. Spain divides by
 * THE QUESTION ASKED: the civil police control "la entrada y salida del territorio nacional de
 * españoles y extranjeros" — who may cross — and the military force has "la custodia de vías de
 * comunicación terrestre, costas, fronteras, puertos, aeropuertos" — the places where crossing
 * happens.
 *
 * What the statute does NOT do is name a customs administration. It gives the Guardia Civil "el
 * resguardo fiscal del Estado", which is a policing function over goods, and that is a different
 * claim from "this body administers customs". The page declines the second rather than inferring
 * it from the first — the position/function distinction that Wave 108 wrote down, applied to a
 * country rather than to a laboratory.
 *
 * ---------------------------------------------------------------------------
 * THE UNION LINK IS A DIFFERENT INSTRUMENT, AND THAT MATTERS
 * ---------------------------------------------------------------------------
 * Germany's statutes cite Regulation (EU) 2016/399 by number; the Dutch Aliens Act declares its
 * officials to be that Regulation's border guards. The Spanish aliens act cites neither. What it
 * cites, by name and date, is the "Convenio de aplicación del Acuerdo de Schengen de 14 de junio de
 * 1990" — the 1990 Implementing Convention.
 *
 * It would have been easy to write "Spain applies the Schengen Borders Code", which is very
 * probably true and is not what any provision read says. The page states the instrument it found
 * and declines the one it did not, and a guard below refuses the substitution.
 *
 * ---------------------------------------------------------------------------
 * CEUTA AND MELILLA
 * ---------------------------------------------------------------------------
 * Article 4 of the Union Customs Code gives the Spanish entry as "the territory of the Kingdom of
 * Spain, except Ceuta and Melilla" — an express exclusion, unlike the Netherlands entry that Wave
 * 106 had to correct from being read as one. Two Spanish cities are therefore Spanish territory
 * that the Union customs territory does not include.
 *
 * WHAT FOLLOWS FROM THAT IS NOT ESTABLISHED, and the temptation to say more is the whole risk of
 * this cell. The Code states a boundary. It does not say how goods or persons are controlled there,
 * by whom, or under what regime, and neither does this page.
 *
 * ---------------------------------------------------------------------------
 * ITALY, RESEARCHED AGAIN AND STILL UNFINISHED
 * ---------------------------------------------------------------------------
 * Not an access decline. Its constituting statute, legge 121/1981, is served as a PDF — the monitor
 * reads it as binary, and it cannot carry a text evidence scope. The Polizia di Stato's own site
 * assembles its navigation in the browser and exposes no path to the frontier police to a direct
 * request, so the body that performs border checks cannot be described from its own page. The
 * customs agency and the Guardia di Finanza both serve; building an Italian border module from
 * those two with its principal body missing is what condition 3 exists to forbid.
 */

const spainModule = () =>
  getDossier('spain')!.modules.find((m) => m.moduleId === 'border-and-customs')!;

const prose = () =>
  spainModule()
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

const uncertainty = () => (spainModule().uncertainty ?? []).join(' ');

describe('Wave 117 — Spain rests on the statute that constitutes both forces', () => {
  it('is published, fact-checked and safety-cleared', () => {
    const found = spainModule();
    expect(found.status).toBe('published');
    expect(found.review).toBe('fact-checked');
    expect(found.safetyReview).toBe('cleared');
    expect(
      found.deferredReason,
      'a published module still carries a deferral reason',
    ).toBeUndefined();
  });

  it('states both legal natures, from article 9', () => {
    const text = prose();
    expect(text, 'the civil nature of the national police is gone').toContain(
      'un Instituto Armado de naturaleza civil',
    );
    expect(text, 'the military nature of the Guardia Civil is gone').toContain(
      'un Instituto Armado de naturaleza militar',
    );
    expect(getSource('es-lofcs')!.verificationMethod, 'the statute was not read').toBe(
      'content-confirmed',
    );
  });

  it('divides the border by the question asked, and quotes both halves', () => {
    const text = prose();
    expect(text, 'the entry-and-exit control function is gone').toContain(
      'el control de entrada y salida del territorio nacional de españoles y extranjeros',
    );
    expect(text, 'the custody-of-places function is gone').toContain(
      'la custodia de vías de comunicación terrestre, costas, fronteras, puertos, aeropuertos',
    );
    expect(text, 'the page no longer says what kind of line this is').toMatch(
      /the person crossing, and the question whether they may|the places themselves/,
    );
  });

  it('does not turn a fiscal-guard function into a customs administration', () => {
    /*
     * The position/function distinction, applied to a country. "El resguardo fiscal del Estado" is
     * a policing function over goods; it is not evidence that this body administers customs.
     */
    const text = prose();
    expect(text, 'the fiscal-guard function is gone').toContain(
      'el resguardo fiscal del Estado',
    );
    expect(text, 'the page no longer separates the function from the administration').toMatch(
      /WHICH BODY ADMINISTERS CUSTOMS ITSELF is a different question/,
    );
    expect(uncertainty(), 'the missing customs administration is no longer declared').toMatch(
      /NO CUSTOMS ADMINISTRATION IS NAMED/,
    );
    /*
     * The guard has to assert the CONSTRUCTION, not the words. The row's own note contains
     * "administers customs" inside the sentence that declines to name one, so matching the phrase
     * catches the denial — the defect this programme has now met in every wave that writes one.
     */
    const row = getBorderStructure('spain')!;
    expect(
      row.answers.customsBody.note,
      'the row no longer declines to name a customs administration',
    ).toMatch(/Which body administers customs was not established/);
    expect(
      /\bis the customs administration\b|\badministers customs for\b/i.test(
        row.answers.customsBody.note,
      ),
      'the row names a customs administration the statute does not name',
    ).toBe(false);
  });

  it('cites the instrument Spanish law actually cites, and refuses the substitution', () => {
    const text = prose();
    expect(text, 'the 1990 Convention citation is gone').toContain(
      'Convenio de aplicación del Acuerdo de Schengen de 14 de junio de 1990',
    );
    expect(text, 'the page no longer declines the Borders Code substitution').toMatch(
      /do NOT mention Regulation \(EU\) 2016\/399/,
    );
    expect(
      uncertainty(),
      'the limit on what Spanish law is established as citing is gone',
    ).toMatch(/Spanish law is not established as citing Regulation \(EU\) 2016\/399/);
    const sentences = text.split(/(?<=[.!?])\s+/);
    const offenders = sentences.filter(
      (s) =>
        /Spanish law|Spain/.test(s) &&
        /cites?|applies/.test(s) &&
        /2016\/399|Schengen Borders Code/.test(s) &&
        !/do NOT mention|does not mention|nothing here says/.test(s),
    );
    expect(
      offenders,
      `a sentence claims Spanish law cites the Borders Code: ${offenders[0]?.slice(0, 140)}`,
    ).toEqual([]);
  });

  it('states the Ceuta and Melilla exclusion and stops there', () => {
    const text = prose();
    expect(text, 'the exclusion is gone').toContain(
      'the territory of the Kingdom of Spain, except Ceuta and Melilla',
    );
    expect(text, 'the page no longer declines to say what follows from it').toMatch(
      /is NOT established here/,
    );
    expect(uncertainty(), 'the limit on the exclusion is no longer declared').toMatch(
      /WHAT FOLLOWS FROM THE CEUTA AND MELILLA EXCLUSION IS NOT ESTABLISHED/,
    );
    const sentences = text.split(/(?<=[.!?])\s+/);
    const offenders = sentences.filter(
      (s) =>
        /Ceuta|Melilla/.test(s) &&
        /customs (?:checks|controls) (?:are|apply)|goods are checked|border controls? (?:apply|operate)/i.test(
          s,
        ),
    );
    expect(
      offenders,
      `a sentence describes control at the excluded cities: ${offenders[0]?.slice(0, 140)}`,
    ).toEqual([]);
  });

  it('claims nothing about powers or individual decisions', () => {
    const all = `${prose()} ${uncertainty()}`.toLowerCase();
    for (const forbidden of [
      'you should',
      'travellers should',
      'may be detained',
      'will be refused entry',
    ]) {
      expect(
        all,
        `the page has started describing operational practice: "${forbidden}"`,
      ).not.toContain(forbidden);
    }
    expect(uncertainty(), 'the powers boundary is gone').toMatch(
      /powers themselves were not researched/,
    );
  });
});

describe('Wave 117 — the comparison absorbed Spain without losing its limits', () => {
  it('Spain appears exactly once, and the row set matches the published set', () => {
    expect(BORDER_STRUCTURES.filter((r) => r.countrySlug === 'spain').length).toBe(1);
    /*
     * WAVE 142: the row set is compared with the published set it must equal, rather than with a
     * list that every later row would have to edit.
     */
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(BORDER_STRUCTURES.map((r) => r.countrySlug).sort()).toEqual(published.sort());
  });

  it('every answered cell cites a source and every unknown cites none', () => {
    const row = getBorderStructure('spain')!;
    for (const [question, answer] of Object.entries(row.answers)) {
      if (answer.state === 'unknown') {
        expect(answer.sources, `spain/${question} is unknown but cites sources`).toEqual([]);
        expect(answer.note, `spain/${question} is unknown without saying so`).toMatch(
          /NOT RESEARCHED/,
        );
      } else {
        expect(
          answer.sources.length,
          `spain/${question} answers without a source`,
        ).toBeGreaterThan(0);
        for (const id of answer.sources) {
          expect(getSource(id), `spain/${question} cites unknown source ${id}`).toBeDefined();
        }
      }
    }
  });

  it('says in the row what no column asks', () => {
    const row = getBorderStructure('spain')!;
    expect(row.asymmetryNote, 'the Spanish row states no asymmetry').toBeDefined();
    expect(row.asymmetryNote!, 'the territorial carve-out is no longer carried').toMatch(
      /no column asks about a territorial carve-out/,
    );
    expect(row.asymmetryNote!, 'the autonomous-community forces are no longer bounded').toMatch(
      /Ertzaintza and the Mossos/,
    );
  });

  it('keeps the hub-and-spoke connectivity model', () => {
    /*
     * Model B from Wave 106. The new module links to the comparison; the comparison links to it.
     * No all-to-all links were added, and reachability is computed in the Wave 96 guard.
     */
    expect(prose(), 'the Spanish page does not reach the comparison').toContain(
      '/comparisons/who-guards-the-border',
    );
    const html = readFileSync('out/comparisons/who-guards-the-border.html', 'utf8');
    expect(html, 'the comparison does not link the Spanish module').toContain(
      '/countries/spain/border-and-customs',
    );
  });

  it('renders the row count from the data rather than storing it', () => {
    const html = readFileSync('out/comparisons/who-guards-the-border.html', 'utf8');
    /*
     * The count is rendered through markup, so the assertion allows what sits between the words —
     * and requires the number to be there, derived from the rows rather than written into prose.
     *
     * The expected number is COMPUTED from BORDER_STRUCTURES rather than typed. A literal here
     * would have to be edited by every wave that publishes a row, which makes this guard the one
     * thing the page deliberately is not: a stored count. Wave 125 took it from six to seven
     * without touching this line.
     */
    const rows = BORDER_STRUCTURES.length;
    expect(rows, 'the row set is empty, so this guard asserts nothing').toBeGreaterThan(1);
    expect(html, 'the rendered comparison does not state its derived row count').toMatch(
      new RegExp(`This page compares[\\s\\S]{0,120}?\\b${rows}\\b[\\s\\S]{0,40}?systems`),
    );
  });

  it('stores no row count in any declared universe', () => {
    /*
     * MUTATION TESTING FOUND THIS. Condition 6 requires the count a reader sees to be DERIVED from
     * the rows, and the rendered page does derive it — but nothing stopped a number being written
     * into the declared universe as prose, where it would go stale the next time a row was added
     * and no guard would notice. Wave 117 found exactly that: the border universe still said "the
     * four" after the fifth and sixth rows were published.
     */
    const NUMBER_WORDS =
      /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,3})\s+(?:whose|systems?|rows?|countries|dossiers that publish)/i;
    for (const comparison of COMPARISONS) {
      expect(
        NUMBER_WORDS.test(comparison.universe.declared),
        `${comparison.slug} stores a row count in its declared universe: "${comparison.universe.declared}"`,
      ).toBe(false);
    }
  });

  it('removes Spain from the declared absentees now that it has a row', () => {
    const html = readFileSync('out/comparisons/who-guards-the-border.html', 'utf8');
    expect(html, 'the coverage disclosure is gone').toContain('What this comparison covers');
    const border = COMPARISONS.find((c) => c.slug === 'who-guards-the-border')!;
    expect(
      border.universe.absentees.map((a) => a.slug),
      'Spain is both a row and a declared absentee',
    ).not.toContain('spain');
  });
});

describe('Wave 117 — Italy is declined on evidence, and the reason is recorded', () => {
  it('published Italy in the end, by the route the decline said was missing', () => {
    /*
     * SUPERSEDED DELIBERATELY, and the supersession is the finding.
     *
     * This asserted that the Italian module stayed deferred, which was right while the principal
     * body could not be read. Wave 125 read it — from legge 189/2002 art. 35 on the state portal
     * of law in force, rather than from the Polizia di Stato's browser-assembled navigation — and
     * the module was published.
     *
     * The assertion inverts rather than disappearing, because "deferred" and "published without
     * passing the gate" are different states and only the first was ever the point. The gate
     * conditions Italy met are written out in wave73-border-gate.test.ts.
     */
    const italy = getDossier('italy')!.modules.find(
      (m) => m.moduleId === 'border-and-customs',
    )!;
    expect(italy.status, 'the Italian border module is deferred again').toBe('published');
    expect(italy.blocks.length, 'Italy is published with no content').toBeGreaterThan(4);
    expect(italy.sources.length, 'Italy is published citing nothing').toBeGreaterThan(4);
  });

  it('records why Italy is unfinished rather than refused', () => {
    /*
     * The distinction Wave 109 had to correct in its own record: a wall and unfinished work are
     * different states, and recording the first where the second is true tells the next wave not
     * to bother.
     */
    const record = readFileSync('tests/content/wave73-border-gate.test.ts', 'utf8');
    expect(record, 'the Italian decline is no longer recorded').toMatch(
      /ITALY WAS RESEARCHED AGAIN AND IS STILL NOT PUBLISHABLE/,
    );
    expect(record, 'the PDF blocker is no longer recorded').toMatch(
      /served as a PDF, which the monitor reads as binary/,
    );
    expect(record, 'the reason it is not a refusal is gone').toMatch(
      /REACHABLE\s*\n?\s*\*?\s*AND UNFINISHED rather than refused/,
    );
  });
});
