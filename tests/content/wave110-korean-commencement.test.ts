import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 110 — the Korean commencement date, and why publishing it is consistent rather than a
 * loosening.
 *
 * ---------------------------------------------------------------------------
 * THE REASON FOR WITHHOLDING WAS SPECIFIC, AND IT STOPPED BEING TRUE
 * ---------------------------------------------------------------------------
 * Wave 93 withdrew a "2021 reform" claim because the page cited only the Constitution. Wave 101
 * restored the agency and its ministerial placement from the organic law and deliberately left the
 * date out, on a stated ground: "nothing read gives that amendment's commencement date".
 *
 * That ground was about what had been READ, not about whether the document could carry a date. The
 * Addenda were on the same page the whole time. Article 1 of the Addenda to Act No. 17689 provides
 * that "This Act shall enter into force on January 1, 2021", and the structural provisions this
 * dossier already publishes — Articles 7, 12 and 13 — come from the same document, the same
 * translation and the same publisher's disclaimer.
 *
 * So publishing the date is consistency, not relaxation. Withholding ONLY the date while
 * publishing the structure from the same page would have been the inconsistent position, and it
 * would have looked like caution while being arbitrary.
 *
 * ---------------------------------------------------------------------------
 * WHAT A DATE INVITES, AND WHAT THE PAGE MUST STILL REFUSE
 * ---------------------------------------------------------------------------
 * A commencement date is the smallest possible fact and the largest possible invitation. "The Act
 * entered into force on 1 January 2021" is a statement about a statute. "South Korea reformed its
 * police in 2021" is a statement about a country, and nothing read supports it.
 *
 * The Addenda themselves mark the difference. They deem a former police committee to BE the Korean
 * National Police Commission and a former local police agency to BE a City/Do police agency —
 * renamings in law, which is what a transitional provision does. What changed in practice on that
 * date is a different question the document does not answer, and the page says so.
 *
 * Two further bounds are guarded below because both are the kind that get edited away later:
 *   - The date rests on a REFERENCE TRANSLATION whose publisher disclaims legal effect, and the
 *     authentic Korean text was not read. The routes that would have returned it required guessing
 *     an opaque record identifier, which this platform does not do.
 *   - A THIRD English name for a ministerial office appears in the transitional provisions, in a
 *     rule about the arrangement this Act replaced. It is recorded as unresolved rather than
 *     counted as another inconsistency, because a transitional provision naming a former office is
 *     not evidence that one office has three names.
 */

const korea = () => getDossier('south-korea')!;

const policeModule = () =>
  korea().modules.find((m) => m.sources.includes('kr-police-organisation-act'))!;

const proseOf = () =>
  policeModule()
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

const uncertaintyOf = () => (policeModule().uncertainty ?? []).join(' ');

describe('Wave 110 — the date is published, from the Addenda, with its provenance', () => {
  it('quotes the enforcement provision rather than asserting a year', () => {
    const prose = proseOf();
    expect(prose, 'the enforcement provision is gone').toContain(
      'This Act shall enter into force on January 1, 2021',
    );
    expect(prose, 'the provision is no longer identified as the Addenda').toMatch(
      /Addenda[\s\S]{0,120}Article 1 \(Enforcement Date\)/,
    );
  });

  it('says why the date was withheld before and is published now', () => {
    /*
     * Without this the change reads as a standard quietly slipping. The reason has to be on the
     * page: the earlier ground was about what had been read, and it stopped being true.
     */
    expect(proseOf(), 'the page no longer explains the change').toMatch(
      /withheld that date because nothing read gave it — not because the document was unsuitable/,
    );
  });

  it('is anchored in the source record so monitoring would notice it changing', () => {
    const source = getSource('kr-police-organisation-act')!;
    expect(
      (source.evidenceScope?.anchors ?? []) as string[],
      'the enforcement sentence is not an anchor, so the date is watched by nothing',
    ).toContain('This Act shall enter into force on January 1, 2021');
    expect(source.note!, 'the record no longer carries the Addenda finding').toMatch(
      /COMMENCEMENT IS NOW ESTABLISHED, FROM THE ADDENDA OF THE SAME DOCUMENT/,
    );
  });

  it('records the translation dependency on the page and in the record', () => {
    /*
     * Both surfaces, because Wave 101 found that a bound present on one and absent from the other
     * is a bound that disappears the next time somebody edits the one that has it.
     */
    expect(uncertaintyOf(), 'the page stopped bounding the date to a translation').toMatch(
      /THE COMMENCEMENT DATE RESTS ON A REFERENCE TRANSLATION, NOT ON THE AUTHENTIC TEXT/,
    );
    expect(
      getSource('kr-police-organisation-act')!.note!,
      'the record stopped saying the Korean text was not read',
    ).toMatch(/THE AUTHENTIC KOREAN TEXT WAS NOT READ/);
  });

  it('records the translation status as a reference translation', () => {
    const source = getSource('kr-police-organisation-act')!;
    expect(
      source.translationStatus,
      'a document carrying a date no longer records that it is a reference translation',
    ).toBe('official-reference');
    expect(
      source.authoritativeLanguage,
      'the authoritative language is no longer recorded',
    ).toBe('ko');
  });

  it('stays in the monitoring programme, because it now carries a date', () => {
    /*
     * MUTATION TESTING ADDED THIS. Nothing checked that the record stays monitored, and a source
     * can leave the programme by flipping one field. That mattered less when the document
     * supported only structural provisions; it matters now, because a commencement date is
     * precisely the kind of fact a later compilation restates, corrects or supersedes — and an
     * unwatched date would sit on the page indefinitely looking exactly as confident as it does
     * today.
     */
    const source = getSource('kr-police-organisation-act') as { monitored?: boolean };
    expect(
      source.monitored,
      'the record carrying the commencement date left the monitoring programme',
    ).toBe(true);
  });

  it('records that no opaque identifier was guessed to get the Korean text', () => {
    expect(
      uncertaintyOf(),
      'the page no longer says why the authentic text was not reached',
    ).toMatch(/required guessing an opaque record identifier, which this platform does not do/);
  });
});

describe('Wave 110 — a date is not a reorganisation', () => {
  it('separates the enforcement date from an account of what changed', () => {
    expect(
      uncertaintyOf(),
      'the page no longer distinguishes a commencement date from a reorganisation',
    ).toMatch(
      /The date an Act enters into force is not the same claim as an account of a reorganisation/,
    );
  });

  it('describes the transitional provisions as renamings in law', () => {
    /*
     * The Addenda deem one body to BE another. Describing that as an account of what happened
     * would turn a drafting device into a history.
     */
    expect(
      uncertaintyOf(),
      'the deeming provisions are no longer described as renamings',
    ).toMatch(/renamings in law rather than an account of what changed in practice/);
  });

  it('makes no claim that a reform of policing took place in any year', () => {
    const all = `${proseOf()} ${uncertaintyOf()}`;
    const sentences = all.split(/(?<=[.!?])\s+/);
    const offenders = sentences.filter((s) =>
      /\b(reform|reorganisation|restructur\w+)\b[^.]{0,60}\b(in|took effect in|began in)\s+20\d\d/i.test(
        s,
      ),
    );
    expect(
      offenders,
      `a sentence dates a reform rather than a statute: ${offenders[0]?.slice(0, 140)}`,
    ).toEqual([]);
  });
});

describe('Wave 110 — the ministry terminology stays unresolved, precisely', () => {
  it('still declines to choose an English rendering', () => {
    const prose = proseOf();
    expect(prose, 'the unsettled ministry name is no longer recorded').toMatch(
      /renders the same ministerial office as/,
    );
    expect(prose, 'the page chose a rendering its source does not settle').toMatch(
      /names the office rather than choosing a rendering/,
    );
  });

  it('records the third name without counting it as a third inconsistency', () => {
    /*
     * The careful half. "Minister of Home Affairs" appears in a transitional rule about
     * dispositions made "under the former provisions", so it may be a former office correctly
     * named rather than a third rendering of the current one. Treating it as a third
     * inconsistency would be this platform inventing a finding.
     */
    expect(uncertaintyOf(), 'the third name is no longer recorded').toMatch(
      /Minister of Home Affairs/,
    );
    expect(
      uncertaintyOf(),
      'the page no longer says the third name sits in a transitional provision',
    ).toMatch(/under the former provisions/);
    expect(
      uncertaintyOf(),
      'the page now claims to know whether it is the same office',
    ).toMatch(/was not established and is not claimed/);
    expect(
      getSource('kr-police-organisation-act')!.note!,
      'the record stopped distinguishing the transitional name from the inconsistency',
    ).toMatch(/NOT COUNTED AS A FOURTH INCONSISTENCY/);
  });

  it('still does not turn autonomous policing into separate territorial forces', () => {
    /*
     * Carried forward, because this wave rewrote sentences around it and that is when such a
     * boundary goes missing.
     */
    expect(
      getSource('kr-police-organisation-act')!.note!,
      'the record stopped forbidding a separate-forces reading',
    ).toMatch(/must not be cited for that/);
  });
});
