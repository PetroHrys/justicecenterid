import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { POLICING_STRUCTURES } from '@/content/policing-structures';

/**
 * Wave 111 — Northern Ireland's police structure, from the Act that constitutes it.
 *
 * ---------------------------------------------------------------------------
 * WHY SECTION 32 COULD NOT BE STRETCHED, AND WHAT REPLACED IT
 * ---------------------------------------------------------------------------
 * The page rested on one provision: section 32 of the Police (Northern Ireland) Act 2000, which
 * states the general duty of police officers. The dossier said plainly that this answered none of
 * the comparison's five structural questions and that a row built on it would be five cells
 * reading "unknown" — "which tells a reader the question was asked and answered when it was
 * neither". That was correct, and it was also a description of unfinished research rather than of
 * a wall: the same Act contains the provisions that do answer the question.
 *
 * Section 1 constitutes the body. Section 2 creates the Board. Section 3 gives the Board its
 * functions. Section 33 puts direction and control with the Chief Constable. Section 32 keeps
 * doing what it did and is not reused for anything structural — a guard below checks that every
 * structural claim on this page is bound to one of the four new sections, because the specific
 * temptation here was to let the one provision already in hand carry more than it says.
 *
 * ---------------------------------------------------------------------------
 * THE THING THE STATUTE SAYS THAT A SUMMARY WOULD LOSE
 * ---------------------------------------------------------------------------
 * It would be easy to write that the Royal Ulster Constabulary was renamed, or that it was
 * replaced. Section 1 does something more particular than either, in three distinct drafting
 * choices: the body CONTINUES IN BEING; its statutory name INCORPORATES the former name in
 * parentheses; and a separate subsection supplies a shorter name "for operational purposes".
 *
 * Collapsing those into "renamed in 2001" would describe a simpler event than the one enacted, and
 * would do it in a context where simplification is not neutral. So the page states all three and
 * stops — what the change meant in practice, and the circumstances in which it was made, are
 * historical and political claims needing evidence this platform has not read. Guards below check
 * both halves: that the three choices survive, and that no account of the change appears.
 *
 * ---------------------------------------------------------------------------
 * ACCESS
 * ---------------------------------------------------------------------------
 * psni.police.uk still answers HTTP 403 to an automated request. Nothing the service says about
 * itself is used, no bot protection was bypassed, and the row says so in its own asymmetry note
 * rather than leaving a reader to assume the silence is a fact about the service.
 */

const niModule = () =>
  getDossier('northern-ireland')!.modules.find((m) => m.moduleId === 'law-enforcement')!;

const proseOf = () =>
  niModule()
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

const uncertaintyOf = () => (niModule().uncertainty ?? []).join(' ');

const rowFor = () => POLICING_STRUCTURES.find((r) => r.countrySlug === 'northern-ireland');

const STRUCTURAL_SECTIONS = [
  'ni-police-act-2000-s1',
  'ni-police-act-2000-s2',
  'ni-police-act-2000-s3',
  'ni-police-act-2000-s33',
] as const;

describe('Wave 111 — the structure is established from the sections that carry it', () => {
  it.each(STRUCTURAL_SECTIONS)('%s was read and is cited', (id) => {
    const source = getSource(id);
    expect(source, `${id} is not a source`).toBeDefined();
    expect(source!.verificationMethod, `${id} was not read`).toBe('content-confirmed');
    expect(source!.type).toBe('legislation');
    expect(
      (source!.evidenceScope?.anchors ?? []).length,
      `${id} declares a scope with no anchors, which verifies nothing`,
    ).toBeGreaterThan(0);
    expect(niModule().sources, `the module does not cite ${id}`).toContain(id);
  });

  it('keeps all three of the drafting choices section 1 makes', () => {
    const prose = proseOf();
    expect(prose, 'the continuation is gone').toContain(
      'shall continue in being as the Police',
    );
    expect(prose, 'the incorporated former name is gone').toMatch(
      /\(incorporating the Royal Ulster Constabulary\)/,
    );
    expect(prose, 'the operational style name is gone').toMatch(
      /styled for operational purposes/,
    );
    expect(prose, 'the page no longer says these are distinct choices').toMatch(
      /three distinct drafting choices/,
    );
  });

  it('refuses to summarise the change as a renaming or a replacement', () => {
    /*
     * The specific sentence a later edit would write, checked as a thing that must not appear.
     */
    const prose = proseOf();
    expect(prose, 'the page no longer warns against the simpler summary').toMatch(
      /a page that collapsed them into "renamed in 2001" would be describing a simpler event/,
    );
    /*
     * THE GUARD CAUGHT ITS OWN WARNING on the first run, which is the eleventh time this
     * programme has written a rule that matches a word instead of a claim. The page's warning
     * sentence necessarily CONTAINS the summary it forbids — "it would be easy to write that the
     * Royal Ulster Constabulary was renamed" — so a pattern match alone can never distinguish the
     * warning from the error. What separates them is the hypothetical framing, so the sentences
     * that do the warning are excluded by that framing and the rest are held to the rule.
     */
    const sentences = prose
      .split(/(?<=[.!?])\s+/)
      .filter((s) => !/would be easy to write|collapsed them into|a page that/i.test(s));
    const offenders = sentences.filter((s) =>
      /Royal Ulster Constabulary was (?:renamed|replaced|abolished|disbanded)/i.test(s),
    );
    expect(
      offenders,
      `a sentence summarises the change: ${offenders[0]?.slice(0, 140)}`,
    ).toEqual([]);
  });

  it('separates direction from accountability, each on its own section', () => {
    const prose = proseOf();
    expect(prose, 'the direction and control provision is gone').toContain(
      'the police shall be under the direction and control of the Chief Constable',
    );
    expect(prose, 'the Board’s accountability function is gone').toContain(
      'hold the Chief Constable to account',
    );
    expect(
      getSource('ni-police-act-2000-s33')!.note!,
      'the record stopped stating the separation',
    ).toMatch(/SO THE ACT SEPARATES DIRECTION FROM ACCOUNTABILITY/);
  });

  it('states the Board’s legal form and what it replaced', () => {
    const prose = proseOf();
    expect(prose, 'the body corporate is gone').toContain(
      'there shall be a body corporate to be known as the Northern Ireland Policing Board',
    );
    expect(prose, 'the dissolution of the predecessor is gone').toContain(
      'the Police Authority for Northern Ireland is hereby dissolved',
    );
    expect(prose, 'the page no longer contrasts the two legal forms').toMatch(
      /a body of constables rather than a corporation/,
    );
  });

  it('does not reuse section 32 as structural evidence', () => {
    /*
     * The rule this wave was given, checked at the level of the individual block. Section 32 may
     * still support the general duty — that is what it says — but no block making a structural
     * claim may rest on it alone.
     */
    const structural = niModule().blocks.filter((b) => {
      if (!b || typeof b !== 'object' || !('text' in b)) return false;
      return /body corporate|direction and control|continue in being|secure the maintenance/i.test(
        String((b as { text: unknown }).text),
      );
    });
    expect(structural.length, 'no structural block remains on the page').toBeGreaterThan(0);
    for (const block of structural) {
      const sources = (block as unknown as { sources?: string[] }).sources ?? [];
      expect(
        sources,
        'a structural claim rests on section 32, which states a general duty',
      ).not.toEqual(['ni-police-act-2000-s32']);
      expect(
        sources.some((id) => (STRUCTURAL_SECTIONS as readonly string[]).includes(id)),
        'a structural claim cites none of the sections that carry structure',
      ).toBe(true);
    }
  });
});

describe('Wave 111 — the comparison row exists on evidence, not to fill a table', () => {
  it('answers only the question section 1 answers', () => {
    const row = rowFor();
    expect(row, 'northern-ireland has no comparison row').toBeDefined();
    expect(row!.answers.nationalForce.state, 'the answered question changed').toBe('present');
    expect(row!.answers.nationalForce.sources, 'the answer cites nothing').not.toEqual([]);
    for (const question of [
      'federalForce',
      'subNationalForces',
      'municipalForces',
      'gendarmerie',
    ] as const) {
      expect(row!.answers[question].state, `${question} was answered without research`).toBe(
        'unknown',
      );
      expect(
        row!.answers[question].sources,
        `${question} is unknown but cites sources`,
      ).toEqual([]);
    }
  });

  it('says why the row exists now and did not before', () => {
    expect(
      uncertaintyOf(),
      'the page no longer explains why the earlier absence was right',
    ).toMatch(/section 32 states the general duty of a constable and answers none of the five/);
    expect(uncertaintyOf(), 'the page no longer says what changed').toMatch(
      /Section 1 answers the first/,
    );
  });

  it('does not turn one constituted body into an absence of others', () => {
    /*
     * The inference this row must not make. "One body of constables is constituted" is not "no
     * other force operates here", and the four unknown cells are the honest form of that.
     */
    expect(
      uncertaintyOf(),
      'the page no longer declines to say whether another force polices there',
    ).toMatch(/WHETHER ANY OTHER FORCE POLICES IN NORTHERN IRELAND WAS NOT RESEARCHED/);
  });

  it('records the refused access in the row, not only on the page', () => {
    const note = rowFor()!.asymmetryNote ?? '';
    expect(
      note,
      'the row no longer records that the service refuses automated requests',
    ).toMatch(/refuses automated requests/);
    expect(note, 'the row no longer records that nothing was bypassed').toMatch(
      /no bot protection was bypassed/,
    );
  });

  it('says in the row what no column asks', () => {
    expect(rowFor()!.asymmetryNote!, 'the two-names fact is no longer carried').toMatch(
      /gives one body two names/,
    );
    expect(rowFor()!.asymmetryNote!, 'the row no longer says no column asks it').toMatch(
      /No column asks that/,
    );
  });

  it('invents no United Kingdom or Great Britain row alongside it', () => {
    const codes = POLICING_STRUCTURES.map((r) => r.countryCode);
    for (const invented of ['GB', 'UK', 'GB-ENG', 'GB-WLS']) {
      expect(codes, `a ${invented} row was invented`).not.toContain(invented);
    }
    expect(codes, 'the Northern Ireland row is gone').toContain('GB-NIR');
  });
});

describe('Wave 111 — the page still says what it will not claim', () => {
  it('keeps the refused-access callout and the bypass refusal', () => {
    const prose = proseOf();
    expect(prose, 'the refused-access callout is gone').toMatch(/returns HTTP 403/);
    expect(prose, 'the refusal to bypass is gone').toMatch(/No bot protection was bypassed/);
  });

  it('declines the schedules, the Reserve and the history', () => {
    const uncertainty = uncertaintyOf();
    for (const [topic, pattern] of [
      [
        'the Board’s composition',
        /composition of the Northern Ireland Policing Board was not established/,
      ],
      [
        'the Reserve',
        /Police Service of Northern Ireland Reserve is named here only as continued/,
      ],
      ['the history', /describes the circumstances in which the 2000 Act was passed/],
      [
        'policing plans and codes',
        /what a policing plan or a code of practice under section 27 contains/,
      ],
    ] as const) {
      expect(uncertainty, `the limit on ${topic} is gone`).toMatch(pattern);
    }
  });

  it('adds no recruitment content', () => {
    /*
     * Out of scope for this wave by name. Section 36 exists and was read during research; it is
     * deliberately not cited, and nothing on the page describes how a person joins the service.
     */
    const all = `${proseOf()} ${uncertaintyOf()}`.toLowerCase();
    for (const term of [
      'how to apply',
      'entry requirement',
      'eligibility',
      'recruitment campaign',
      'vacanc',
    ]) {
      expect(all, `the page has started describing recruitment: "${term}"`).not.toContain(term);
    }
    expect(niModule().sources, 'the appointment section entered the module').not.toContain(
      'ni-police-act-2000-s36',
    );
  });
});
