import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { POLICING_STRUCTURES } from '@/content/policing-structures';

/**
 * Wave 101 — South Korea restored, on the organic law Wave 93 could not reach.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS WITHDRAWN, AND WHAT COMES BACK
 * ---------------------------------------------------------------------------
 * Wave 93 withdrew three claims — that the Korean National Police Agency exists, that it sits under
 * a named ministry, and that a 2021 reform created an autonomous-police system — because the page
 * cited only the Constitution, which establishes none of them and does not mention the agency.
 *
 * Two of the three come back. The agency and its ministerial placement are now established from the
 * Act that creates them. **The date does not come back**: the Act records that it was wholly
 * amended by Act No. 17689 of 22 December 2020, and nothing read gives that amendment's
 * commencement date. A page that said "the 2021 reform" would be doing again, in a smaller way,
 * exactly what Wave 93 withdrew.
 *
 * ---------------------------------------------------------------------------
 * THE DISTINCTION THIS WAVE EXISTS TO PROTECT
 * ---------------------------------------------------------------------------
 * The Act's title names national police and autonomous police together, which invites reading it as
 * two sets of officers. On the provisions read it is not. Chapter IV creates a COMMITTEE on City/Do
 * Autonomous Police; Article 13 creates City/Do police AGENCIES "taking partial charge of police
 * duties in regional areas". A committee that deliberates is not a force that polices, and the
 * comparison cell says `different-function` rather than `present` for exactly that reason.
 */

const kr = () => getDossier('south-korea')!;
const le = () => kr().modules.find((m) => m.moduleId === 'law-enforcement')!;

const proseOf = () => {
  const found = le() as unknown as {
    summary?: string;
    uncertainty?: string[];
    blocks: unknown[];
  };
  const surface = (b: unknown) => {
    if (!b || typeof b !== 'object') return '';
    const title = 'title' in b ? String((b as { title: unknown }).title) : '';
    const text = 'text' in b ? String((b as { text: unknown }).text) : '';
    return `${title} ${text}`;
  };
  return {
    blocks: [found.summary ?? '', ...found.blocks.map(surface)].join(' '),
    uncertainty: (found.uncertainty ?? []).join(' '),
    all: [found.summary ?? '', ...(found.uncertainty ?? []), ...found.blocks.map(surface)].join(
      ' ',
    ),
  };
};

const row = () => POLICING_STRUCTURES.find((r) => r.countrySlug === 'south-korea');

describe('Wave 101 — the organic law, located and cited', () => {
  it('cites the Act, read directly, with Korean as the authoritative language', () => {
    expect(le().sources, 'the organic law is no longer cited').toContain(
      'kr-police-organisation-act',
    );
    const source = getSource('kr-police-organisation-act')!;
    expect(source.verificationMethod, 'the Act was never read').toBe('content-confirmed');
    expect(source.jurisdiction).toBe('KR');
    expect(
      source.authoritativeLanguage,
      'the record no longer says the Korean text governs',
    ).toBe('ko');
  });

  it('records the translation as neither official nor legally effective', () => {
    /*
     * The same discipline as the EU consolidated texts. A translation cited as if it were the
     * instrument is a citation to something its own publisher disclaims.
     */
    expect(
      getSource('kr-police-organisation-act')!.note,
      'the translation status is gone from the record',
    ).toMatch(/neither official nor legally effective/i);
    expect(
      proseOf().uncertainty,
      'the page stopped telling a reader the translation governs nothing',
    ).toMatch(/for reference only|neither official nor legally effective/i);
  });

  it('records the Act number and its amendment history', () => {
    const note = getSource('kr-police-organisation-act')!.note ?? '';
    expect(note, 'the Act number is gone').toMatch(/Act No\. 20727/);
    expect(note, 'the wholly amending Act is gone').toMatch(/Act No\. 17689, Dec\. 22, 2020/);
  });
});

describe('Wave 101 — only what the Act supports is restored', () => {
  it('restores the agency and its placement under a minister', () => {
    expect(proseOf().blocks, 'the establishing provision is gone').toMatch(
      /National Police Agency shall be established under the control of the Minister/,
    );
  });

  it('restores the commission, inside the ministry rather than the police', () => {
    const blocks = proseOf().blocks;
    expect(blocks, 'the commission is gone').toMatch(
      /Korean National Police Commission shall be established in the Ministry/,
    );
    expect(blocks, 'the commission’s composition is gone').toMatch(
      /seven members including one chairperson/,
    );
  });

  it('restores the regional agencies in the Act’s own framing', () => {
    const blocks = proseOf().blocks;
    expect(blocks, 'the regional agency provision is gone').toMatch(
      /shall have a City\/Do police agency/,
    );
    expect(blocks, 'the Act’s own heading for it is gone').toMatch(
      /Agencies taking partial charge of police duties in regional areas/,
    );
  });

  it('does not restore a dated reform', () => {
    /*
     * The half that stays withdrawn. Commencement was not established, so no year is claimed —
     * and a guard is needed because "the 2021 reform" is the natural shorthand and was on this
     * page before.
     */
    const all = proseOf().all;
    for (const forbidden of [
      /\b2021 reform\b/i,
      /reform (?:of|in) 2021/i,
      /since 2021/i,
      /took effect in 20\d\d/i,
    ]) {
      expect(forbidden.test(all), `a dated reform claim returned: ${forbidden}`).toBe(false);
    }
    expect(all, 'the page stopped saying why no date is given').toMatch(/commencement date/i);
  });

  it('does not settle the ministry’s English name', () => {
    /*
     * The one translation read renders the same ministry two different ways. Choosing one would be
     * this platform deciding a question its source does not.
     */
    expect(proseOf().all, 'the unsettled ministry name is no longer recorded').toMatch(
      /renders the same ministry/i,
    );
    expect(
      getSource('kr-police-organisation-act')!.note,
      'the record stopped carrying the translation inconsistency',
    ).toMatch(/Minister of Public Administration and Security/);
    /*
     * And the page's own refusal to pick one. A mutation replaced "names the office rather than
     * choosing a rendering" with a chosen rendering, and the guard above held because the sentence
     * describing the inconsistency survived. Describing a problem is not the same as declining to
     * resolve it.
     */
    expect(proseOf().all, 'the page chose a rendering its source does not settle').toMatch(
      /names the office rather than choosing a rendering/i,
    );
  });

  it('keeps the source note bounded where the page cannot see it', () => {
    /*
     * Two mutations deleted bounding sentences from the record with no test failing — the page was
     * guarded and the record justifying it was not. This is the second wave running in which that
     * gap appeared, so it is now checked as a matter of course rather than per finding.
     */
    const note = getSource('kr-police-organisation-act')!.note ?? '';
    /*
     * WAVE 110 REPLACED THIS ASSERTION RATHER THAN DELETING IT. The record used to say
     * "COMMENCEMENT WAS NOT ESTABLISHED", and requiring that now would require the record to be
     * wrong: the Addenda on the same page give the enforcement date. What must survive is the
     * BOUNDING, which simply moved — the date rests on a reference translation, the authentic
     * Korean text was not read, and the record has to keep saying so. That is the sentence a
     * later edit would drop first, because it reads like a caveat on a fact everyone believes.
     */
    expect(note, 'the record stopped saying where the commencement date came from').toMatch(
      /COMMENCEMENT IS NOW ESTABLISHED, FROM THE ADDENDA OF THE SAME DOCUMENT/,
    );
    expect(note, 'the record stopped bounding the date to a reference translation').toMatch(
      /THE AUTHENTIC KOREAN TEXT WAS NOT READ/,
    );
    expect(note, 'the record stopped forbidding a separate-forces reading').toMatch(
      /must not be cited for that/i,
    );
    expect(
      /creates separate territorial police forces\./i.test(note),
      'the record now asserts separate territorial forces',
    ).toBe(false);
  });

  it('does not turn autonomous policing into separate territorial forces', () => {
    /*
     * The brief's caution, and the single most likely way this page could be wrong while every
     * quotation on it stayed accurate.
     */
    const all = proseOf().all;
    for (const forbidden of [
      /separate (?:local|territorial|municipal) police forces/i,
      /autonomous police forces (?:exist|operate|were created)/i,
      /*
       * Broadened. A mutation wrote "Each City and Do has its own police force" and a pattern
       * expecting "Each City has" walked past it. The claim is what is forbidden, not one of its
       * phrasings.
       */
      /each [^.]{0,40}has its own police force/i,
      /own police (?:force|forces) under the autonomous/i,
    ]) {
      expect(forbidden.test(all), `autonomous policing became a force: ${forbidden}`).toBe(
        false,
      );
    }
    expect(all, 'the committee/force distinction is gone').toMatch(
      /committee that deliberates is not a force that polices/i,
    );
  });
});

describe('Wave 101 — the comparison row, restored under the gate', () => {
  it('exists and rests on sources the dossier publishes', () => {
    const found = row();
    expect(found, 'the South Korea policing row is gone').toBeDefined();
    const published = new Set(
      kr()
        .modules.filter((m) => m.status === 'published')
        .flatMap((m) => m.sources),
    );
    for (const question of ['nationalForce', 'federalForce', 'subNationalForces'] as const) {
      for (const id of found!.answers[question].sources) {
        expect(
          published.has(id),
          `the row cites ${id}, which the dossier publishes nowhere`,
        ).toBe(true);
      }
    }
  });

  it('answers the sub-national question with different-function, not present', () => {
    /*
     * The carefulness of the whole row. `present` would assert separate sub-national forces; the
     * Act creates agencies of the police and a committee.
     */
    expect(row()!.answers.subNationalForces.state).toBe('different-function');
    expect(row()!.answers.nationalForce.state).toBe('present');
    expect(row()!.answers.subNationalForces.note, 'the committee distinction is gone').toMatch(
      /COMMITTEE on City\/Do Autonomous Police/i,
    );
  });

  it('carries the translation caveat into the comparison', () => {
    expect(
      row()!.asymmetryNote ?? '',
      'the row stopped disclosing its translation basis',
    ).toMatch(/neither official nor legally effective/i);
    expect(
      row()!.asymmetryNote ?? '',
      'the row stopped refusing to date the arrangement',
    ).toMatch(/commencement date[^.]{0,60}not established|nothing in this row dates/i);
  });

  it('links forward from the dossier to the comparison it is now in', () => {
    expect(proseOf().blocks, 'the page does not reach the comparison').toContain(
      '/comparisons/who-polices-what',
    );
  });

  it('leaves no named absentee, now that both jurisdictions have rows', () => {
    /*
     * WAVE 111 CLOSED THE LAST ABSENCE. Northern Ireland was the only named absentee, and the
     * reason was exact: its page rested on section 32, which states a general duty and answers
     * none of the five structural questions. Section 1 of the same Act answers the first — one
     * body of constables, continued in being for the jurisdiction — so the row exists on evidence
     * rather than on a decision to fill the table.
     *
     * The assertion is kept rather than deleted, pointing the other way. If either jurisdiction
     * ever falls out of the comparison, that has to be a decision somebody makes and not a row
     * quietly disappearing.
     */
    const missing = ['northern-ireland', 'south-korea'].filter(
      (slug) => !POLICING_STRUCTURES.some((r) => r.countrySlug === slug),
    );
    expect(missing, 'a jurisdiction left the comparison without a decision').toEqual([]);
  });
});
