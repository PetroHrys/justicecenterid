import { describe, expect, it } from 'vitest';
import { PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { COMPARISONS } from '@/content/comparisons';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';
import { POLICING_STRUCTURE_QUESTIONS } from '@/content/types';
import { POLICE_INSTITUTIONS } from '@/content/police-institutions';

/**
 * Wave 119 — Croatian police law, and the six conditions audited against live data.
 *
 * ---------------------------------------------------------------------------
 * THE CROATIAN LAW, AND WHAT IT FIXED
 * ---------------------------------------------------------------------------
 * Wave 112 narrowed hr-ravnateljstvo-policije to the official name and the directorate's existence,
 * because the structural facts it used to support had vanished from the page and survived only as
 * navigation. It kept a health flag so the queue would carry the fact that those facts were
 * unsourced, and it named the route a later wave should use: the official gazette, browsable by
 * year and issue.
 *
 * That route worked. The Zakon o policiji establishes all three propositions in its own words —
 * three hierarchical levels, the Ravnateljstvo as an administrative organisation "u sastavu
 * Ministarstva", and a glavni ravnatelj who directs it and answers to the minister.
 *
 * IT ALSO EXPOSED A LIVE DEFECT. The institution record had gone on asserting those facts while
 * citing only the narrowed source — a published claim resting on a record that had been narrowed
 * away from supporting it. Wave 112 narrowed the source and nobody re-pointed the consumer. The
 * claims now cite the Act.
 *
 * THE FLAG STAYS, FOR A NARROWER REASON. What was read is the Act AS ENACTED in 2011: the gazette
 * page carries no consolidation marker and no list of later amending Acts, so whether those
 * articles are still in that form was not established. The queue should carry that, and a wave that
 * reads a consolidated text can clear it.
 *
 * ---------------------------------------------------------------------------
 * THE AUDIT FOUND ONE THING, AND IT WAS IN THE PLACE CONDITION 6 GUARDS
 * ---------------------------------------------------------------------------
 * Northern Ireland was still a declared ABSENTEE of the policing comparison after Wave 111 gave it
 * a ROW. The coverage disclosure therefore told a reader that a jurisdiction was absent while the
 * table displayed it — the declared universe contradicting its own rows, which is precisely what
 * condition 6 exists to prevent.
 *
 * No guard caught it. The membership guard checks that every qualified member is EITHER a row OR a
 * named absentee, and a jurisdiction that is both satisfies it. The guard below closes that.
 */

const policing = () => COMPARISONS.find((c) => c.slug === 'who-polices-what')!;

describe('Wave 119 — the Croatian structure rests on primary law', () => {
  it('the Police Act was read and is cited', () => {
    const source = getSource('hr-zakon-o-policiji-2011');
    expect(source, 'the Croatian Police Act is not a source').toBeDefined();
    expect(source!.verificationMethod, 'the Act was not read').toBe('content-confirmed');
    expect(source!.type).toBe('legislation');
    expect(
      (source!.evidenceScope?.anchors ?? []) as string[],
      'the three-level organisation is not anchored',
    ).toContain('Policija je jedinstveno organizirana u tri hijerarhijske razine');
  });

  it('the institution that makes the claims cites the Act that supports them', () => {
    /*
     * The defect this wave found. A published claim may not rest on a record that was narrowed
     * away from supporting it, and for three waves it did.
     */
    const found = POLICE_INSTITUTIONS.find((i) => i.slug === 'ravnateljstvo-policije')!;
    expect(found.sources, 'the Croatian institution does not cite the Police Act').toContain(
      'hr-zakon-o-policiji-2011',
    );
    expect(found.whatItIs, 'the three statutory levels are no longer stated').toContain(
      'Ravnateljstvo policije, policijske uprave, policijske postaje',
    );
    expect(found.whatItIs, 'the placement within the Ministry is no longer stated').toContain(
      'u sastavu Ministarstva',
    );
    expect(
      found.whatItIs,
      'the statutory office directing the police is no longer named',
    ).toContain('glavni ravnatelj policije');
  });

  it('presents the 2011 text as enacted rather than as current', () => {
    /*
     * The bound that makes publishing this honest. The gazette serves the Act as it stood on
     * enactment; treating that as the rule in force today would be reconstructing a consolidation
     * nobody derived.
     */
    const found = POLICE_INSTITUTIONS.find((i) => i.slug === 'ravnateljstvo-policije')!;
    expect(found.whatItIs, 'the page no longer says the text is the Act as enacted').toMatch(
      /THE TEXT READ IS THE ACT AS ENACTED IN 2011, not a consolidated one/,
    );
    expect(
      (found.uncertainty ?? []).join(' '),
      'the limit on the text’s currency is no longer declared',
    ).toMatch(/whether these articles were amended after that date WAS NOT ESTABLISHED/);
    expect(
      getSource('hr-zakon-o-policiji-2011')!.note!,
      'the source no longer says the text is not consolidated',
    ).toMatch(/THIS IS THE TEXT AS ENACTED, NOT A CONSOLIDATED ONE/);
  });

  it('keeps the health flag, and says what it now stands for', () => {
    const source = getSource('hr-ravnateljstvo-policije') as { health?: string; note?: string };
    expect(
      source.health,
      'the flag was cleared while the text’s currency is still unverified',
    ).toBe('content-changed');
    expect(source.note!, 'the record no longer says the facts were re-sourced').toMatch(
      /THE STRUCTURAL FACTS HAVE NOW BEEN RE-SOURCED FROM PRIMARY LAW/,
    );
    expect(source.note!, 'the record no longer says why the flag is still held').toMatch(
      /narrower reason than the one this flag was set for/,
    );
  });

  it('withdraws the claims the Act does not support', () => {
    /*
     * A corrected address usually serves MORE than the old one, and the risk is the record growing
     * to match. Here it served LESS: the Act names neither a police academy nor a forensic centre,
     * and both had been asserted from a page that turned out to be navigation.
     */
    const found = POLICE_INSTITUTIONS.find((i) => i.slug === 'ravnateljstvo-policije')!;
    expect(found.summary, 'the summary still claims units the Act does not name').not.toMatch(
      /police academy and a forensic centre/i,
    );
    expect(
      (found.uncertainty ?? []).join(' '),
      'the withdrawal of the academy and forensic-centre claims is unrecorded',
    ).toMatch(/A Police Academy and a forensic centre were previously described as units/);
  });
});

describe('Wave 119 — the policing comparison audited against all six conditions', () => {
  it('condition 6a: no jurisdiction is both a row and a declared absentee', () => {
    /*
     * THE DEFECT THIS AUDIT FOUND. The membership guard asks whether every qualified member is
     * EITHER a row OR a named absentee, and something that is both satisfies it — so Northern
     * Ireland stayed on the absentee list after Wave 111 gave it a row, and the coverage disclosure
     * contradicted the table it sits above.
     */
    /*
     * Each comparison is checked against ITS OWN row set. The first version of this guard compared
     * every comparison's absentees against the policing rows and reported Ukraine as a
     * contradiction in `who-watches` — Ukraine has a policing row and is a declared absentee of the
     * oversight comparison, which are two different statements about two different tables.
     */
    const ROWS: Record<string, Set<string>> = {
      'who-polices-what': new Set(
        POLICING_STRUCTURES.map((r) => r.countrySlug).filter(Boolean) as string[],
      ),
      'who-guards-the-border': new Set(BORDER_STRUCTURES.map((r) => r.countrySlug)),
      'who-prosecutes': new Set(
        PROSECUTION_STRUCTURES.map((r) => r.countrySlug).filter(Boolean) as string[],
      ),
      'who-watches': new Set(
        OVERSIGHT_STRUCTURES.map((r) => r.countrySlug).filter(Boolean) as string[],
      ),
    };
    for (const comparison of COMPARISONS) {
      const rows = ROWS[comparison.slug];
      expect(rows, `${comparison.slug} has no row set to audit against`).toBeDefined();
      const both = (comparison.universe.absentees ?? [])
        .map((a) => a.slug)
        .filter((slug) => rows!.has(slug));
      expect(
        both,
        `${comparison.slug} declares ${both.join(', ')} absent while showing a row for it`,
      ).toEqual([]);
    }
  });

  it('condition 1: every jurisdiction with a published police page is a row or a named absentee', () => {
    const rows = new Set(
      POLICING_STRUCTURES.map((r) => r.countrySlug).filter(Boolean) as string[],
    );
    const absent = new Set((policing().universe.absentees ?? []).map((a) => a.slug));
    const missing = PUBLISHED_DOSSIERS.filter(
      (d) =>
        d.modules.some((m) => m.moduleId === 'law-enforcement' && m.status === 'published') &&
        !rows.has(d.slug) &&
        !absent.has(d.slug),
    ).map((d) => d.slug);
    expect(
      missing,
      `qualified members with neither a row nor a reason: ${missing.join(', ')}`,
    ).toEqual([]);
  });

  it('condition 3: every answered cell cites a source, and every unknown cites none', () => {
    const bad: string[] = [];
    for (const row of POLICING_STRUCTURES) {
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = row.answers[question];
        if (!answer) continue;
        const sources = answer.sources ?? [];
        if (answer.state === 'unknown' && sources.length > 0) {
          bad.push(`${row.countrySlug}/${question} is unknown but cites sources`);
        }
        if (answer.state !== 'unknown' && sources.length === 0) {
          bad.push(`${row.countrySlug}/${question} answers without a source`);
        }
        for (const id of sources) {
          if (!getSource(id)) bad.push(`${row.countrySlug}/${question} cites unknown ${id}`);
        }
      }
    }
    expect(bad, bad.slice(0, 6).join('; ')).toEqual([]);
  });

  it('condition 4: unknown is used, and used a lot', () => {
    /*
     * A comparison whose every cell is filled is a comparison somebody guessed at. This checks the
     * opposite of what a table wants to look like.
     */
    const states = POLICING_STRUCTURES.flatMap((r) =>
      POLICING_STRUCTURE_QUESTIONS.map((q) => r.answers[q]?.state),
    );
    const unknown = states.filter((s) => s === 'unknown').length;
    expect(
      unknown,
      'no cell is unknown, which means the table was filled rather than researched',
    ).toBeGreaterThan(50);
  });

  it('condition 5: the universe is declared, and does not store a row count', () => {
    const universe = policing().universe;
    expect(universe.declared.length, 'the universe is not declared').toBeGreaterThan(30);
    expect(
      universe.against.length,
      'the universe names nothing to measure against',
    ).toBeGreaterThan(30);
    expect(
      /\b(?:one|two|three|four|five|fifty|fifty-one|\d{1,3})\s+(?:rows?|systems?|jurisdictions)\b/i.test(
        universe.declared,
      ),
      'the declared universe stores a row count',
    ).toBe(false);
  });

  it('condition 2: the comparison describes arrangements without ranking them', () => {
    const text = POLICING_STRUCTURES.flatMap((r) => [
      r.summary,
      r.asymmetryNote ?? '',
      ...POLICING_STRUCTURE_QUESTIONS.map((q) => r.answers[q]?.note ?? ''),
    ])
      .join(' ')
      .toLowerCase();
    for (const word of [
      'best',
      'worst',
      'most effective',
      'superior',
      'should adopt',
      'model to follow',
    ]) {
      expect(text, `the comparison has started ranking systems: "${word}"`).not.toContain(word);
    }
  });

  it('does not claim the PSNI is the only force policing Northern Ireland', () => {
    /*
     * A system-level row is not an exhaustive list of every body exercising police powers there,
     * and section 1 constitutes one body rather than excluding others.
     */
    const row = POLICING_STRUCTURES.find((r) => r.countrySlug === 'northern-ireland')!;
    const text = `${row.summary} ${row.asymmetryNote ?? ''} ${POLICING_STRUCTURE_QUESTIONS.map((q) => row.answers[q]?.note ?? '').join(' ')}`;
    expect(
      /only (?:police )?force|no other (?:police )?force/i.test(text),
      'the row claims exclusivity that section 1 does not establish',
    ).toBe(false);
    for (const question of [
      'federalForce',
      'subNationalForces',
      'municipalForces',
      'gendarmerie',
    ] as const) {
      expect(row.answers[question].state, `${question} was answered without research`).toBe(
        'unknown',
      );
    }
  });
});
