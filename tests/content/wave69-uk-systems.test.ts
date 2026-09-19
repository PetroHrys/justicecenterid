import { readFileSync } from 'node:fs';
import { getDossier } from '@/content/dossiers';
import { describe, expect, it } from 'vitest';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { getSource } from '@/content/sources';
import {
  JURISDICTION_KINDS,
  LEGAL_SYSTEMS,
  POLICE_BODY_TYPES,
  unionName,
  type LegalSystem,
} from '@/content/types';
import { RECRUITMENT_DESTINATIONS } from '@/content/recruitment-destinations';

/**
 * Wave 69 — the United Kingdom is three legal systems, and three bodies fit none of them.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS REPLACED
 * ---------------------------------------------------------------------------
 * Wave 65 found British Transport Police, the Civil Nuclear Constabulary and the National Crime
 * Agency published without a country dossier AND without a policing-structure row, and named
 * the three of them in a test as outstanding debt. Naming a gap is a reasonable way to keep it
 * visible for one wave. It is not architecture: the fourth such body would have been added to
 * the list, and the list would have become the model.
 *
 * The replacement is an invariant with two branches, because the corpus has two real cases — a
 * body belongs to a system whose comparison row answers the comparison's questions, or it
 * declares a scope saying what its jurisdiction actually is. What is forbidden is the third
 * case: published, placed nowhere, explained by nothing.
 *
 * ---------------------------------------------------------------------------
 * THE EVIDENCE, AND WHY THE EXTENT IS THE POINT
 * ---------------------------------------------------------------------------
 * Three of the four claims here turn on the EXTENT of a single section of an Act, which is why
 * every citation names a provision rather than an instrument:
 *
 *   Railways and Transport Safety Act 2003, s.31   E+W+S
 *   Energy Act 2004, s.56                          E+W+S
 *   Crime and Courts Act 2013, ss.1, 5, 10         U.K.
 *
 * "Railways and Transport Safety Act 2003" cannot carry that. `s.31` can.
 */

const BODIES = [
  'british-transport-police',
  'civil-nuclear-constabulary',
  'national-crime-agency',
];

const record = (slug: string) => ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === slug)!;

describe('Wave 69 — the invariant that replaced a list of names', () => {
  it('no institution is published unplaced and unexplained', () => {
    const codes = new Set(POLICING_STRUCTURES.map((s) => s.countryCode));
    for (const institution of ROUTED_POLICE_INSTITUTIONS) {
      if (institution.countrySlug) continue;
      expect(
        codes.has(institution.countryCode) || Boolean(institution.systemScope),
        `${institution.slug} has no dossier, no policing-structure row and no declared scope`,
      ).toBe(true);
    }
  });

  it('the three bodies are placed by a declared scope, not by an exception list', () => {
    for (const slug of BODIES) {
      const scope = record(slug).systemScope;
      expect(scope, `${slug} lost its declared cross-system scope`).toBeDefined();
    }
  });

  it('no test or source file still carries the three-body exception list', () => {
    /*
     * The specific regression this wave exists to prevent. An exception list is easy to
     * reintroduce under pressure — it makes a failing test pass in one line — so its shape is
     * searched for rather than trusted not to come back.
     */
    for (const file of [
      'tests/content/wave38-policing-structures.test.ts',
      'src/content/police-institutions.ts',
      'src/content/policing-structures.ts',
    ]) {
      const text = readFileSync(file, 'utf8');
      expect(
        /PUBLISHED_BEFORE_THE_RULE|EXEMPT_INSTITUTIONS|KNOWN_EXCEPTIONS/.test(text),
        `${file} carries a named exception list again`,
      ).toBe(false);
    }
  });

  it('no Great Britain or United Kingdom comparison row was invented', () => {
    /*
     * The tempting fix, and the wrong one. A policing-structure row answers "is there a
     * national force, a federal force, sub-national forces, municipal forces, a gendarmerie" —
     * questions about ONE system. The United Kingdom is three, and a UK row would assert
     * something nobody established about any of them.
     *
     * Wave 93 narrowed this from a list of codes to the rule the list was standing in for. The
     * original list included GB-EAW because, when it was written, England and Wales had no
     * researched policing structure — so a row would have been an invention. That is no longer
     * the case: the England and Wales pages now carry section 1 of the Police Act 1996 and
     * section 1 of the Police Reform and Social Responsibility Act 2011, both read directly, and
     * the row restates them. Keeping the code on the forbidden list would have been keeping the
     * letter of a rule against its reason.
     *
     * WAVE 111 REMOVED GB-NIR FOR THE SAME REASON GB-EAW WAS REMOVED, which is the test of
     * whether the paragraph above meant what it said. Northern Ireland was forbidden because its
     * page established a general duty of constables and nothing about how the service is
     * constituted. It now carries section 1 of the Police (Northern Ireland) Act 2000, which
     * continues one body of constables in being for the jurisdiction, and section 3(1), which
     * makes the Policing Board responsible for maintaining "the police in Northern Ireland" in
     * the singular. The row restates those and marks the other four questions not researched.
     *
     * What stays forbidden is what remains unresearched or does not exist as a single system:
     * a UK-wide or GB-wide row (three systems, not one), and England or Wales alone (neither is
     * a legal system; the system is England and Wales together).
     */
    const codes = POLICING_STRUCTURES.map((s) => s.countryCode);
    for (const invented of ['GB', 'UK', 'GB-ENG', 'GB-WLS']) {
      expect(codes, `a ${invented} comparison row was invented`).not.toContain(invented);
    }
    for (const system of ['GB-SCT', 'GB-EW']) {
      expect(codes, `the ${system} row is gone`).toContain(system);
    }

    /*
     * And the rule itself, so that the next code someone reaches for is checked against the
     * reason rather than against the list: a row for a UK legal system exists only where that
     * system publishes a law-enforcement page.
     */
    for (const row of POLICING_STRUCTURES) {
      if (!row.countryCode.startsWith('GB')) continue;
      const dossier = row.countrySlug ? getDossier(row.countrySlug) : undefined;
      const published = dossier?.modules.some(
        (m) => m.moduleId === 'law-enforcement' && m.status === 'published',
      );
      expect(
        published,
        `${row.countryCode} is a UK row for a system with no published law-enforcement page`,
      ).toBe(true);
    }
  });
});

describe('Wave 69 — a cross-system body listed in a territorial row is explained there', () => {
  it('every scoped institution named in a row is named in that row’s asymmetry note', () => {
    /*
     * BTP and the CNC appear in the Scotland row because they operate in Scotland. A reader
     * who meets them there and is told nothing will read them as Scottish forces, which is how
     * "BTP is Scotland-only" happened in the first place — the row was the only place it
     * appeared.
     *
     * So the rule is general rather than a fix for two records: if a row lists a body that
     * declares a cross-system scope, the row must say so, by name.
     */
    for (const row of POLICING_STRUCTURES) {
      for (const slug of row.institutionSlugs ?? []) {
        const institution = ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === slug);
        if (!institution?.systemScope) continue;
        expect(
          row.asymmetryNote ?? '',
          `${row.countryCode} lists ${slug}, which is not a ${row.countryName} force, and does not say so`,
        ).toContain(institution.officialName);
      }
    }
  });
});

describe('Wave 69 — the three legal systems stay three', () => {
  it('declares exactly the three systems, and no United Kingdom pseudo-system', () => {
    expect([...LEGAL_SYSTEMS]).toEqual(['england-and-wales', 'scotland', 'northern-ireland']);
    expect(LEGAL_SYSTEMS as readonly string[]).not.toContain('united-kingdom');
    expect(LEGAL_SYSTEMS as readonly string[]).not.toContain('great-britain');
  });

  it('derives the union rather than storing a label beside it', () => {
    /*
     * Great Britain is England and Wales plus Scotland. The United Kingdom is those plus
     * Northern Ireland. The difference is the whole of this wave, so it is computed from the
     * list of systems and can never disagree with it.
     */
    expect(unionName(['england-and-wales', 'scotland'])).toBe('Great Britain');
    expect(unionName(['england-and-wales', 'scotland', 'northern-ireland'])).toBe(
      'the United Kingdom',
    );
    expect(unionName(['scotland'])).toBe('Scotland');
    expect(unionName(['england-and-wales', 'northern-ireland'])).not.toBe('Great Britain');
  });

  it('keeps three separate recruitment systems', () => {
    /*
     * The distinction this platform already published, preserved. England and Wales recruit
     * under one national set of criteria, Police Scotland runs its own, and Northern Ireland is
     * a third. Nothing in this wave may collapse them into a United Kingdom process.
     */
    const names = RECRUITMENT_DESTINATIONS.map((d) => d.countryName);
    expect(names, 'England and Wales stopped being its own recruitment system').toContain(
      'England and Wales',
    );
    expect(names, 'Scotland stopped being its own recruitment system').toContain('Scotland');
    for (const collapsed of ['United Kingdom', 'UK', 'Great Britain', 'Britain']) {
      expect(names, `${collapsed} appeared as a single recruitment system`).not.toContain(
        collapsed,
      );
    }
  });

  it('creates no United Kingdom dossier', () => {
    for (const institution of ROUTED_POLICE_INSTITUTIONS) {
      for (const invented of ['united-kingdom', 'uk', 'great-britain', 'britain']) {
        expect(
          institution.countrySlug,
          `${institution.slug} points at a ${invented} dossier`,
        ).not.toBe(invented);
      }
    }
  });
});

describe('Wave 69 — British Transport Police', () => {
  const scope = () => record('british-transport-police').systemScope!;

  it('is not Scotland-only, and is not territorial', () => {
    /* The two errors available. It was reachable only from the Scotland comparison row. */
    expect(scope().systems, 'BTP lost Scotland').toContain('scotland');
    expect(scope().systems, 'BTP was narrowed to one legal system').toContain(
      'england-and-wales',
    );
    expect(scope().systems.length, 'BTP was narrowed to one legal system').toBeGreaterThan(1);
    expect(scope().kind, 'BTP was described as territorial').toBe('estate');
    expect(unionName(scope().systems)).toBe('Great Britain');
  });

  it('keeps the railway estate central rather than incidental', () => {
    expect(scope().definedBy).toMatch(/railway/i);
    expect(scope().definedBy).toMatch(/track|station|depot/i);
  });

  it('cites the provision, and the extent of that provision', () => {
    expect(scope().statutoryBasis).toMatch(
      /Railways and Transport Safety Act 2003, section 31/,
    );
    expect(scope().statutoryExtent).toMatch(/E\+W\+S/);
  });

  it('states the Great Britain reach as being for railway purposes', () => {
    /*
     * s.31(1)(g) is the provision that makes BTP look national, and the qualifier is the whole
     * of its meaning: the powers reach throughout Great Britain FOR A PURPOSE CONNECTED TO A
     * RAILWAY. Dropping the qualifier turns an estate force into a national one.
     */
    const notes = scope()
      .systemNotes.map((n) => n.note)
      .join(' ');
    expect(notes).toMatch(/throughout Great Britain for a purpose connected to a railway/);
    expect(notes, 'the qualifier on the Great Britain reach is gone').toMatch(
      /FOR RAILWAY PURPOSES|for railway purposes/,
    );
  });

  it('claims nothing about Northern Ireland, and says that it does not', () => {
    const ni = scope().systemNotes.find((n) => n.system === 'northern-ireland');
    expect(ni, 'the Northern Ireland position is no longer stated').toBeDefined();
    expect(scope().systems, 'Northern Ireland was claimed without evidence').not.toContain(
      'northern-ireland',
    );
    expect(ni!.note).toMatch(/NOT ESTABLISHED/);
  });
});

describe('Wave 69 — Civil Nuclear Constabulary', () => {
  const scope = () => record('civil-nuclear-constabulary').systemScope!;

  it('is not a territorial police service', () => {
    expect(scope().kind, 'the CNC was described as territorial').toBe('site');
    expect(scope().bodyType).toBe('specialist-constabulary');
  });

  it('keeps the site and material scope explicit', () => {
    expect(scope().definedBy).toMatch(/nuclear site/i);
    expect(scope().definedBy, 'the 5 kilometre limit is gone').toMatch(/5 kilometres/);
    expect(scope().definedBy).toMatch(/transit/i);
  });

  it('evidences geographic reach and jurisdiction separately', () => {
    /*
     * Two different facts. The jurisdiction is drawn around sites and material; the geographic
     * extent of the section that grants it is England, Wales and Scotland. Collapsing them
     * produces "the CNC polices Great Britain", which is false.
     */
    expect(scope().statutoryBasis).toMatch(/Energy Act 2004, section 56/);
    expect(scope().statutoryExtent).toMatch(/E\+W\+S/);
    expect(unionName(scope().systems)).toBe('Great Britain');
    expect(scope().kind).not.toBe('territorial');
  });

  it('does not conflate civil nuclear policing with general policing', () => {
    const prose = `${record('civil-nuclear-constabulary').summary} ${scope().definedBy}`;
    expect(
      /general police force|ordinary policing|polices the public/i.test(prose),
      'the CNC is described as doing general policing',
    ).toBe(false);
  });
});

describe('Wave 69 — National Crime Agency', () => {
  const scope = () => record('national-crime-agency').systemScope!;

  it('is not a national territorial police force', () => {
    expect(scope().bodyType, 'the NCA was made a police force').toBe('crime-agency');
    expect(scope().kind).toBe('subject-matter');
    const prose = `${record('national-crime-agency').summary} ${record('national-crime-agency').whatItIs} ${scope().definedBy}`;
    expect(
      /is (?:a|the) (?:national )?(?:territorial )?police force/i.test(prose),
      'the NCA is described as a police force',
    ).toBe(false);
  });

  it('operates in all three systems, and not on the same terms in each', () => {
    /*
     * "UK-wide" must not imply identical powers. The Act itself says otherwise twice: the
     * crime-reduction function excludes instituting criminal proceedings in Scotland, and the
     * direction power reaches England and Wales forces and BTP but no Scottish or Northern
     * Ireland force.
     */
    expect(scope().systems).toEqual(['england-and-wales', 'scotland', 'northern-ireland']);
    const bySystem = new Map(scope().systemNotes.map((n) => [n.system, n.note]));
    expect(bySystem.get('scotland'), 'the Scotland limitation is gone').toMatch(
      /instituting criminal proceedings in Scotland/,
    );
    expect(bySystem.get('northern-ireland'), 'the Northern Ireland position is gone').toMatch(
      /Northern Ireland/,
    );
    expect(bySystem.get('england-and-wales'), 'the direction asymmetry is gone').toMatch(
      /direct/i,
    );
  });

  it('records that police powers come by designation, not by office', () => {
    const notes = scope()
      .systemNotes.map((n) => n.note)
      .join(' ');
    expect(notes, 'the designation rule is gone').toMatch(/DESIGNATE|designate/);
    expect(notes).toMatch(/powers and privileges of a constable/);
  });
});

describe('Wave 69 — every scope claim carries primary evidence', () => {
  it('every declared scope cites sources that exist and were read', () => {
    for (const slug of BODIES) {
      const scope = record(slug).systemScope!;
      expect(scope.sources.length, `${slug} declares a scope with no sources`).toBeGreaterThan(
        0,
      );
      for (const id of [...scope.sources, ...scope.systemNotes.flatMap((n) => n.sources)]) {
        const source = getSource(id);
        expect(source, `${slug} cites ${id}, which does not exist`).toBeDefined();
        expect(source!.verificationMethod, `${slug} rests on ${id}, which nobody read`).toBe(
          'content-confirmed',
        );
      }
    }
  });

  it('every system note names its own sources', () => {
    /* A claim about one legal system is exactly the kind that drifts into a claim about all. */
    for (const slug of BODIES) {
      for (const note of record(slug).systemScope!.systemNotes) {
        expect(
          note.sources.length,
          `${slug}: the note for ${note.system} cites nothing`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('the statutory citations name a provision, never an Act alone', () => {
    for (const slug of BODIES) {
      expect(
        record(slug).systemScope!.statutoryBasis,
        `${slug} cites an Act without a provision, which cannot carry an extent`,
      ).toMatch(/\bsections?\b/i);
    }
  });

  it('every declared vocabulary value is one this model knows', () => {
    for (const slug of BODIES) {
      const scope = record(slug).systemScope!;
      expect(JURISDICTION_KINDS as readonly string[]).toContain(scope.kind);
      expect(POLICE_BODY_TYPES as readonly string[]).toContain(scope.bodyType);
      for (const system of scope.systems) {
        expect(LEGAL_SYSTEMS as readonly string[]).toContain(system as LegalSystem);
      }
    }
  });
});
