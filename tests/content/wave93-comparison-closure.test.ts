import { describe, expect, it } from 'vitest';
import { getDossier, PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { POLICING_STRUCTURE_QUESTIONS } from '@/content/types';

/**
 * Wave 93 — the comparison that did not claim seven jurisdictions, and the seven that did not
 * claim it back.
 *
 * ---------------------------------------------------------------------------
 * THE GAP, AND WHY EVERY EXISTING GUARD AGREED WITH IT
 * ---------------------------------------------------------------------------
 * Thirty-six dossiers publish a law-enforcement module. Seven were absent from who-polices-what:
 * England and Wales, Scotland, Northern Ireland, Ukraine, Greece, South Korea and Mexico. The same
 * seven were the only ones whose pages did not link forward to the comparison.
 *
 * That correlation is the whole reason nothing caught it. Every guard checked one side against the
 * other — rows must resolve to dossiers, cells must cite what the dossier cites, institutions named
 * in a row must be linked from the page — and all of them are satisfied by a jurisdiction that is
 * in neither place. The only guard pointing the other way was a floor of 25 against 36, which
 * eleven dossiers could have fallen through.
 *
 * Scotland was the sharpest case: it HAD a row, carrying three institutions and a careful
 * asymmetry note, and the row had no `countrySlug`. So a reader on the comparison could not reach
 * Scotland's dossier and a reader on the dossier was never told the comparison existed, while the
 * row sat in the "legitimately describes a system with no country page" bucket that exists for
 * states this platform has not written about.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS AND WAS NOT CLOSED
 * ---------------------------------------------------------------------------
 * Four rows added, every cell restating a claim already published on that jurisdiction's own pages
 * and citing a source those pages already cite. No new research, no new source. Scotland connected.
 *
 * Two deliberately left out, and both say so on their own pages. Northern Ireland's page
 * establishes a general duty of constables and nothing about force structure. South Korea's
 * structural claims were withdrawn in this wave, because they rested on a constitution that does
 * not support them.
 */

const NEW_ROWS = ['england-and-wales', 'greece', 'mexico', 'ukraine'] as const;
const rowFor = (slug: string) => POLICING_STRUCTURES.find((r) => r.countrySlug === slug);

const leModule = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'law-enforcement')!;

const proseOf = (slug: string) => {
  const found = leModule(slug) as unknown as { uncertainty?: string[]; blocks: unknown[] };
  const surface = (b: unknown) => {
    if (!b || typeof b !== 'object') return '';
    const title = 'title' in b ? String((b as { title: unknown }).title) : '';
    const text = 'text' in b ? String((b as { text: unknown }).text) : '';
    return `${title} ${text}`;
  };
  return [...(found.uncertainty ?? []), ...found.blocks.map(surface)].join(' ');
};

describe('Wave 93 — the comparison is closed in both directions', () => {
  it('every jurisdiction that publishes a police page is in the comparison or named absent', () => {
    /*
     * The assertion the corpus did not have. Membership, not a floor — and stated as an exact set
     * so that adding a dossier without a row fails, and quietly dropping a row fails too.
     */
    /*
     * Wave 101 restored South Korea on the organic law it could not reach in Wave 93, and Wave 111
     * closed the last absence: Northern Ireland now has a row, resting on section 1 of the Police
     * (Northern Ireland) Act 2000 rather than on the section 32 general duty that answered none of
     * the comparison's questions.
     *
     * THE EMPTY LIST IS THE POINT, and it is why this is still stated as an exact set rather than
     * deleted. Every published police page is now in the comparison; a future dossier arriving
     * without a row fails here, and so does a row quietly disappearing.
     */
    const ABSENT: string[] = [];
    const missing = PUBLISHED_DOSSIERS.filter(
      (d) =>
        d.modules.some((m) => m.moduleId === 'law-enforcement' && m.status === 'published') &&
        !rowFor(d.slug),
    ).map((d) => d.slug);
    expect(
      missing.sort(),
      'a jurisdiction publishes a law-enforcement page and has no comparison row',
    ).toEqual(ABSENT.sort());
  });

  it('Scotland’s row reaches the dossier it was always about', () => {
    const row = rowFor('scotland');
    expect(row, 'Scotland’s row lost the slug that connects it to its dossier').toBeDefined();
    expect(row!.countryCode).toBe('GB-SCT');
    /*
     * And the connection is two-way. The row names three institutions, two of which are NOT
     * Scottish forces, so the page has to link them without implying that they are.
     */
    const prose = proseOf('scotland');
    for (const slug of row!.institutionSlugs ?? []) {
      expect(prose, `Scotland’s page does not reach ${slug}`).toContain(
        `/police-organisations/${slug}`,
      );
    }
    expect(
      prose,
      'the page stopped saying the two cross-system bodies are not Scottish',
    ).toMatch(/not Scottish forces/i);
  });

  it('every cell in a new row cites a source that jurisdiction already publishes', () => {
    /*
     * The comparison rule, applied to the rows this wave added: a cell restates a claim published
     * on that jurisdiction's own pages, citing a source those pages cite. Nothing here was
     * researched for the comparison, which is what makes adding four rows at once safe.
     */
    for (const slug of NEW_ROWS) {
      const published = new Set(
        getDossier(slug)!
          .modules.filter((m) => m.status === 'published')
          .flatMap((m) => m.sources),
      );
      const row = rowFor(slug)!;
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = row.answers[question];
        for (const id of answer.sources) {
          expect(
            published.has(id),
            `${slug}/${question} cites ${id}, which it publishes nowhere`,
          ).toBe(true);
          expect(
            getSource(id)!.verificationMethod,
            `${slug}/${question} rests on ${id}, which nobody read`,
          ).toBe('content-confirmed');
        }
        if (answer.state !== 'unknown') {
          expect(
            answer.sources.length,
            `${slug}/${question} answers ${answer.state} and cites nothing`,
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  it('an unknown cell says it was not researched rather than implying absence', () => {
    /*
     * The distinction the whole comparison turns on. "There is no gendarmerie" and "nobody looked"
     * are different facts, and a reader cannot tell them apart from a blank.
     */
    for (const slug of NEW_ROWS) {
      const row = rowFor(slug)!;
      for (const question of POLICING_STRUCTURE_QUESTIONS) {
        const answer = row.answers[question];
        if (answer.state !== 'unknown') continue;
        expect(answer.note, `${slug}/${question} is unknown and does not say so`).toMatch(
          /NOT RESEARCHED|not established|was not researched/i,
        );
      }
    }
  });

  it('Greece’s row carries the fact that it rests on a foreign government’s report', () => {
    /*
     * The only row in the comparison not resting on something the country publishes. A reader
     * comparing it with the others is entitled to know that before they weigh it.
     */
    const row = rowFor('greece')!;
    expect(row.summary, 'the Greek row stopped naming the kind of source it rests on').toMatch(
      /foreign-government report|foreign government/i,
    );
    expect(row.asymmetryNote ?? '', 'the Greek row stopped explaining why').toMatch(
      /403|refused every automated request/i,
    );
    expect(row.asymmetryNote ?? '', 'the refusal to bypass is gone').toMatch(
      /no bot protection was bypassed/i,
    );
  });

  it('Mexico’s row does not flatten three constitutional tiers into one national force', () => {
    /*
     * Article 21 makes public security a shared function of three tiers. Calling the federal force
     * "the national police" would describe a different country, and `different-function` is the
     * value that exists so the row does not have to.
     */
    const row = rowFor('mexico')!;
    expect(row.answers.nationalForce.state).toBe('different-function');
    expect(row.answers.federalForce.state).toBe('present');
    expect(row.answers.subNationalForces.state).toBe('present');
    expect(row.answers.municipalForces.state).toBe('present');
    expect(row.answers.nationalForce.note, 'the shared-function basis is gone').toMatch(
      /of the Federation, the states and the municipalities/,
    );
  });

  it('England and Wales is recorded as having no national force at all', () => {
    const row = rowFor('england-and-wales')!;
    expect(row.answers.nationalForce.state).toBe('absent');
    expect(row.answers.subNationalForces.state).toBe('present');
    expect(row.answers.nationalForce.note, 'the statutory basis is gone').toMatch(
      /England and Wales shall be divided into police areas/,
    );
    expect(
      row.asymmetryNote ?? '',
      'the row stopped saying the number of forces is unstated',
    ).toMatch(/number of forces is not stated/i);
  });
});

describe('Wave 93 — South Korea, and a claim that outran its source', () => {
  it('the page no longer names an agency or a ministry the Constitution does not', () => {
    /*
     * The defect: a paragraph marked `claim: 'fact'`, citing only `kr-constitution`, asserting the
     * Korean National Police Agency's existence, its placement under the Ministry of the Interior
     * and Safety, and a 2021 autonomous-police reform. The source record's own scope note lists
     * what it supports — Arts. 3, 12, 101, 103, 106, 107, 111-113 and 117-118 — and no part of it
     * concerns police organisation. The page's uncertainty list admitted as much while the citation
     * went on saying otherwise.
     */
    const cited = leModule('south-korea')
      .blocks.filter((b) => b.kind === 'paragraph')
      .map((b) => `${b.text} ${(b as { sources?: string[] }).sources?.join(' ') ?? ''}`)
      .join(' ');
    for (const withdrawn of [
      /Korean National Police Agency/,
      /Ministry of the Interior and Safety/,
      /2021 reform created an autonomous-police/,
    ]) {
      expect(
        withdrawn.test(cited),
        `a sourced paragraph still asserts what the Constitution does not establish: ${withdrawn}`,
      ).toBe(false);
    }
  });

  it('what the Constitution does establish is still on the page', () => {
    /*
     * Withdrawing a claim is not the same as emptying a page. Three constitutional facts survive,
     * and the third is the structurally interesting one: local self-government exists and does not
     * reach justice.
     */
    const prose = proseOf('south-korea');
    expect(prose, 'the warrant clause is gone').toMatch(/upon the request of a prosecutor/);
    expect(prose, 'the single-territory basis is gone').toMatch(/Korean peninsula/);
    expect(prose, 'the limit on local self-government is gone').toMatch(
      /local administrative and welfare matters/i,
    );
  });

  it('the restored page still says what it will not claim, and why', () => {
    /*
     * SUPERSEDED DELIBERATELY. This used to require the page to record the routes that had failed,
     * because the claims were withdrawn and a later wave needed to know where to start. Wave 101
     * started there and finished: the organic law was found through KLRI's browsable index by a
     * bounded binary search, so the route record moved from the page to the wave document where a
     * reader is not served by it.
     *
     * What survives is the half that still protects a reader. The page is restored on a source
     * that supports it, and it still refuses what that source does not carry.
     *
     * WAVE 110 MOVED ONE OF THOSE REFUSALS. The commencement date is no longer refused, because the
     * Addenda on the same page give it — and requiring the old refusal would now require the page
     * to be wrong. What the page must still refuse is the LARGER claim the date invites: a date on
     * which an Act enters into force is not an account of a reorganisation, and the page says so.
     * The unsettled ministry name is unchanged and still refused.
     */
    const prose = proseOf('south-korea');
    expect(
      prose,
      'the page stopped separating the commencement date from what changed',
    ).toMatch(
      /The date an Act enters into force is not the same claim as an account of a reorganisation/i,
    );
    expect(prose, 'the page stopped bounding the date to a reference translation').toMatch(
      /COMMENCEMENT DATE RESTS ON A REFERENCE TRANSLATION/i,
    );
    expect(prose, 'the page stopped recording the unsettled ministry name').toMatch(
      /renders the same ministry/i,
    );
    expect(prose, 'the refusal to bypass is gone').toMatch(/No bot protection was bypassed/i);
  });

  it('no module anywhere cites the Korean constitution for an institutional placement', () => {
    /*
     * The general form of the defect, checked across the whole dossier rather than the one page it
     * was found on. A constitution can establish that a function exists; it cannot establish which
     * agency performs it or which minister answers for it.
     */
    for (const found of getDossier('south-korea')!.modules) {
      if (found.status !== 'published') continue;
      for (const block of found.blocks) {
        if (block.kind !== 'paragraph') continue;
        const sources = (block as { sources?: string[] }).sources ?? [];
        if (sources.length !== 1 || sources[0] !== 'kr-constitution') continue;
        expect(
          /\bAgency\b|Ministry of the Interior/.test(block.text),
          `${found.moduleId} cites only the Constitution for an agency or ministry`,
        ).toBe(false);
      }
    }
  });
});
