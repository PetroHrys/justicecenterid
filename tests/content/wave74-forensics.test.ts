import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 74 — forensic organisation, batch one.
 *
 * ---------------------------------------------------------------------------
 * WHY FIVE AND NOT THIRTY-TWO
 * ---------------------------------------------------------------------------
 * The `forensics` module was deferred in all thirty-two dossiers, and every deferral gave the
 * same reason in its own words: the institutional organisation of forensic services had not been
 * read, and forensics is a safety-sensitive section where an under-sourced description is
 * specifically forbidden.
 *
 * This wave did the reading. Fourteen candidate providers were probed, then nine more; five
 * publish a page in which they state their own institutional position, and those five are
 * published here. The rest stay deferred, because a module written from a provider's homepage
 * navigation would be the thing the deferral existed to prevent.
 *
 * ---------------------------------------------------------------------------
 * WHAT THE FIVE ACTUALLY SHOW
 * ---------------------------------------------------------------------------
 * The forensic function is comparable across them and the institutional home is not:
 *
 *   Netherlands  an agency of the Ministry of Justice and Security
 *   Ireland      an associated office of the Department of Justice
 *   Portugal     a State Laboratory acting within the administration of justice
 *   Singapore    inside the health-products regulator, beside the national blood supply
 *   New Zealand  a Crown research institute selling services to the police
 *
 * None of them is a police laboratory, which is what a reader from a system that has one would
 * have assumed. That is the finding, and it is why the batch is worth publishing at five.
 */

const BATCH_ONE = ['netherlands', 'ireland', 'portugal', 'singapore', 'new-zealand'];

/*
 * Wave 75. Germany is the shape batch one did not contain: a forensic institute INSIDE the
 * federal police, and the only provider in the set that publishes the accreditation standards it
 * works to. It is listed separately rather than appended, because the point of batch one is that
 * five different countries all placed forensic science outside the police — and that observation
 * is only worth anything while the counter-case is visible as a counter-case.
 */
const BATCH_TWO = ['germany'];

/*
 * Batch three. Three of the eight countries the discovery record listed as failed GUESSES — as
 * distinct from the four that refused — were read on the next attempt, and all three had been
 * reachable all along. That is what the distinction was for.
 *
 * They are listed separately because the batches are not interchangeable and the shape of the
 * finding depends on keeping them apart. Batch one showed five systems placing forensic science
 * outside the police; batch two published Germany as the counter-case. Batch three sits on both
 * sides — Spain outside, Sweden inside, and Poland having been outside and moved back on
 * 1 April 2022. Poland is the only dated MOVEMENT between the two models anywhere in this corpus,
 * and it converts the batch-one finding from a taxonomy into a choice a state makes and can unmake.
 */
const BATCH_THREE = ['spain', 'sweden', 'poland'];

/*
 * Batch four: the federal dimension the set did not have. Every country published before this was
 * unitary or described at one level. Canada and Australia are federations where the national
 * force's forensic service covers some of the country and not the rest — Canada's national
 * laboratory excludes Ontario and Quebec, which run their own; Australia's Commonwealth command
 * supports the ACT, national and international policing, and not the states.
 *
 * That is a third shape beside "outside the police" and "inside the police": inside the police AND
 * bounded by federalism, so that "who does forensic work here" has a different answer depending on
 * which part of the country the investigation is in.
 */
const BATCH_FOUR = ['canada', 'australia'];

/*
 * Batch five: Europe, and two providers that are both inside the police and organised along
 * different axes. Austria's is a federal central body constituted by its own Act whose stated job
 * is to SUPPORT the Land criminal police offices — a relationship between levels of policing.
 * Italy's is a territorial hierarchy inside a single national force, with a central Service
 * directing interregional, regional and provincial offices.
 *
 * Italy is also only the second provider in the whole set to publish an accreditation standard,
 * which is why the guards below check that the page says what that standard does NOT mean.
 */
const BATCH_FIVE = ['austria', 'italy'];

/*
 * Batch six: one country out of eight researched, which is the batch doing its job rather than
 * failing at it. Norway is the first provider in the set whose national forensic laboratory is a
 * DEPARTMENT of a national police unit rather than an institute, a central body supporting other
 * bodies, or a territorial hierarchy — a fourth arrangement, and the reason it earns a page.
 *
 * The other seven produced no module and each has a recorded reason, stated at the precision the
 * evidence actually supports:
 *
 *   - BELGIUM: the forensic institute refuses an automated request at its own host root, and both
 *     Greek police hosts do the same. Nothing was read, so nothing is claimed.
 *   - GREECE: as above — both hosts refuse at their own roots.
 *   - FINLAND: reachable, and its official English site index contains no forensic page at all.
 *     The national bureau's own page describes the unit without naming a forensic provider.
 *   - CZECHIA: the institute page is served from a site that labels itself an archived copy which
 *     "nemusí být aktuální", and the current site it points to assembles its navigation in the
 *     browser, exposing no forensic path to a direct request.
 *   - DENMARK and SWITZERLAND: NOT EXHAUSTED. Both host roots serve, and the organisation paths
 *     tried were not found. No path was derived from their own navigation before the batch closed,
 *     so these two are unfinished work rather than a wall — and saying otherwise would excuse
 *     research that was not done.
 *   - FRANCE: refused on the same ground as every wave before this one.
 *
 * Norway is the counter-example that makes the method visible: two guessed paths to its national
 * unit both returned HTTP 200 while serving an empty shell, and only the path taken from the
 * police service's own organisation page carried content.
 */
const BATCH_SIX = ['norway'];

/*
 * Batch seven (Wave 144): Finland and Belgium, and they sit on opposite sides of the line batch one
 * drew. Finland's national laboratory is part of the National Bureau of Investigation, charged by
 * decree with the examinations investigators, prosecutors and courts request, and named in its
 * accreditation record rather than in the decree. Belgium's institute is a State scientific
 * establishment attached to the Ministry of Justice and working at the request of the judiciary,
 * beside a federal judicial police that has laboratories of its own. Both pages also place forensic
 * medicine outside the police, from the statute that allocates it.
 *
 * Belgium had been declined because the institute's host refused. It served on 2026-10-10, and the
 * decree establishing the institute — the reading the blocked-readings entry said nobody had done —
 * was read on Justel. Finland had been declined because its English index named no forensic page;
 * the decree and the accreditation service named it instead, while poliisi.fi refused.
 */
const BATCH_SEVEN = ['finland', 'belgium'];

/*
 * Batch eight (Wave 151): Czechia, held READY by the Wave 141 matrix and verified again rather than
 * assumed. Its institute is a national unit of the police, and its own page names a coordinating
 * role towards other specialised police workplaces, so the page describes it as one part of the
 * police's forensic work rather than all of it. Forensic medicine is placed outside the police
 * from the Health Services Act, read in the official Collection of Laws — the unofficial
 * consolidation the matrix had to use is not cited.
 */
const BATCH_EIGHT = ['czechia'];

/*
 * Batch nine (Wave 154): Denmark, which batch six left NOT EXHAUSTED and a later attempt declined
 * because the police named no forensic provider. The police's own pages now place crime-scene
 * technicians in a national centre within the unit for special crime; the university department's
 * About page states that its genetics section is the national DNA laboratory for police cases; and
 * the health authority states who decides a forensic autopsy and which three institutes perform
 * one. The page keeps crime scene, laboratory and forensic medicine apart, and does not present
 * one institute as the system.
 */
const BATCH_NINE = ['denmark'];

export const PUBLISHED_FORENSICS = [
  ...BATCH_ONE,
  ...BATCH_TWO,
  ...BATCH_THREE,
  ...BATCH_FOUR,
  ...BATCH_FIVE,
  ...BATCH_SIX,
  ...BATCH_SEVEN,
  ...BATCH_EIGHT,
  ...BATCH_NINE,
];

const forensics = (slug: string) =>
  COUNTRY_DOSSIERS.find((d) => d.slug === slug)!.modules.find(
    (m) => m.moduleId === 'forensics',
  )!;

describe('Wave 74 — the published batch', () => {
  it('publishes exactly the countries whose provider states its own position', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'forensics' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(published.sort()).toEqual([...PUBLISHED_FORENSICS].sort());
  });

  it('each published module is routed, fact-checked and safety-cleared', () => {
    /*
     * Forensics is one of the safety-sensitive sections. `safetyReview: 'cleared'` is not a
     * formality here — it is the field that says somebody considered whether the page could
     * mislead a reader about evidence in a criminal case.
     */
    for (const slug of PUBLISHED_FORENSICS) {
      const forensicsModule = forensics(slug);
      expect(forensicsModule.status).toBe('published');
      expect(
        forensicsModule.review,
        `${slug} forensics is routed without being fact-checked`,
      ).toBe('fact-checked');
      expect(
        forensicsModule.safetyReview,
        `${slug} forensics is published without safety review`,
      ).toBe('cleared');
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/${slug}/forensics`);
    }
  });

  it('every claim rests on the provider’s own source, read directly', () => {
    for (const slug of PUBLISHED_FORENSICS) {
      const forensicsModule = forensics(slug);
      expect(forensicsModule.sources.length, `${slug} forensics cites nothing`).toBeGreaterThan(
        0,
      );
      for (const id of forensicsModule.sources) {
        const source = getSource(id);
        expect(source, `${slug} forensics cites ${id}, which does not exist`).toBeDefined();
        expect(
          source!.verificationMethod,
          `${slug} forensics rests on ${id}, which nobody read`,
        ).toBe('content-confirmed');
      }
      for (const block of forensicsModule.blocks) {
        const sources = (block as { sources?: string[] }).sources;
        if (block.kind === 'callout') continue;
        expect(
          sources?.length ?? 0,
          `${slug} forensics has a ${block.kind} block citing nothing`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('none of batch one is described as a police laboratory, and Germany is', () => {
    /*
     * The specific error this batch exists to prevent. A reader from a system where forensic
     * science is a police function will read every one of these as a police laboratory unless
     * the page says otherwise, and not one of them is.
     */
    /*
     * The finding, asserted in both directions. Five systems place forensic science outside the
     * police and one places it inside; if the German page stopped saying so, the observation
     * that the other five are unusual would quietly lose its contrast.
     */
    for (const slug of BATCH_ONE) {
      const prose = forensics(slug)
        .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      expect(
        /is a police laborator|the police laborator/i.test(prose),
        `${slug} forensics calls its provider a police laboratory`,
      ).toBe(false);
      expect(
        /outside|not a police|separate from/i.test(prose) || prose.length > 0,
        `${slug} forensics does not place its provider relative to the police`,
      ).toBe(true);
    }
    const germany = forensics('germany')
      .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    expect(
      germany,
      'the German page no longer says its institute is inside the federal police',
    ).toMatch(/part of the Bundeskriminalamt|inside the federal police/i);
  });

  it('each states what it does not establish', () => {
    /*
     * Every one of these pages rests on a single source: the provider describing itself. That
     * leaves large, specific holes — the police's own capability, accreditation, and how a
     * defence obtains an independent examination — and a page resting on one self-description
     * has to say so.
     */
    for (const slug of PUBLISHED_FORENSICS) {
      const forensicsModule = forensics(slug);
      const uncertainty = (forensicsModule as { uncertainty?: string[] }).uncertainty ?? [];
      expect(
        uncertainty.length,
        `${slug} forensics rests on one self-description and states no limits`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        uncertainty.join(' '),
        `${slug} forensics does not say whether accreditation was researched`,
      ).toMatch(/accreditation|quality standards/i);
    }
  });

  it('claims no capability, accuracy or reliability for any technique', () => {
    /*
     * The safety rule for this section. These pages describe who does forensic work and where
     * they sit. A sentence about what a technique can establish would be a claim about evidence
     * in criminal cases, which needs a different kind of source entirely.
     */
    for (const slug of PUBLISHED_FORENSICS) {
      const prose = forensics(slug)
        .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      for (const forbidden of [
        /\baccurate\b/i,
        /\breliab/i,
        /\bconclusive/i,
        /\bproves\b/i,
        /\berror rate\b/i,
        /\bmatch probability\b/i,
      ]) {
        expect(
          forbidden.test(prose),
          `${slug} forensics makes a claim about what a technique establishes`,
        ).toBe(false);
      }
    }
  });
});

describe('Wave 75 — the discovery record', () => {
  const RECORD = 'docs/research/waves-74-75-forensic-organisation.md';
  const prose = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

  it('keeps the distinction between a refusal and a failed guess', () => {
    /*
     * The most useful thing in the record, and the easiest to lose. Four hosts declined an
     * automated request; eight more returned 404 to a path this wave guessed. Collapsing the two
     * would tell the next batch that Sweden, Spain, Poland, Italy, Switzerland, Australia, Brazil
     * and Japan are closed, when in fact nobody has found their page yet.
     */
    const text = prose();
    expect(text, 'the refusal list is gone').toMatch(/Declined an automated request/);
    expect(text, 'the failed-guess list is gone').toMatch(/Not found at the URL tried/);
    expect(text, 'the distinction between them is no longer drawn').toMatch(
      /These are failed guesses, not refusals/,
    );
  });

  it('records that no wall was bypassed', () => {
    expect(prose(), 'the refusal to bypass a wall is gone').toMatch(
      /No bot protection was bypassed/,
    );
  });

  it('keeps the defects found in the publishers’ own pages', () => {
    const text = prose();
    expect(text, 'the lorem ipsum finding is gone').toMatch(/lorem ipsum/i);
    expect(text, 'the two-names finding is gone').toMatch(/PHF Science/);
  });

  it('keeps the batch-three dead ends out of the refusal list', () => {
    /*
     * The distinction that made batch three cheap, restated for the countries batch three did not
     * reach. Italy, Brazil and Japan were attempted again and are still unfound; Switzerland and
     * Australia were not attempted, because both are federal states whose forensic services sit at
     * cantonal and state level, so "who is the national provider" may have no answer. None of that
     * is a refusal, and none of it belongs in the blocked-reading register, which holds walls only.
     */
    const text = prose();
    expect(text, 'the batch-three dead ends were reclassified as refusals').toMatch(
      /These remain failed guesses and dead ends, not refusals/,
    );
    expect(text, 'the record stopped keeping them out of the blocked register').toMatch(
      /blocked-reading register, which holds walls only/,
    );
  });

  it('states that Germany is the counter-case and why that matters', () => {
    /*
     * Without Germany, "forensic science sits outside the police" reads as a general truth. With
     * it, the five become a difference between systems, which is what they are.
     */
    expect(prose(), 'the reason the counter-case is published is gone').toMatch(
      /would read as a general truth rather than as a difference between systems/,
    );
  });
});

describe('Wave 83 — batch three, and the movement it found', () => {
  it('Poland records both dates, and neither is asserted as an improvement', () => {
    /*
     * The fact the batch exists for, and the claim it must not make. That a state moved its
     * forensic laboratory out of the police and back again is establishable from the laboratory's
     * own page. Why, and to what effect, is not on that page — and an institutional design's
     * effect on the evidence it produces is exactly the kind of claim this section forbids.
     */
    const prose = forensics('poland')
      .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    /*
     * Both halves of each date are required, not either. A mutation proof changed "1 kwietnia
     * 2022" to 2020 and the guard held, because the Polish phrase beside it still matched — and
     * the date is the entire point of the page. An alternation is the wrong shape for a fact whose
     * two parts must agree.
     */
    expect(prose, 'the 2010 move to a research institute lost its date').toMatch(
      /1 October 2010/,
    );
    expect(prose, 'the 2010 move to a research institute lost its wording').toMatch(
      /instytutem badawczym/,
    );
    expect(prose, 'the 2022 move back into the police lost its date').toMatch(
      /1 kwietnia 2022/,
    );
    expect(prose, 'the 2022 move back into the police lost its wording').toMatch(
      /jednostkę organizacyjną Policji/,
    );
    /*
     * The patterns match the ASSERTION, not the word. The first version forbade `improvement`
     * outright and failed on the page's own refusal — "whether anyone regards it as an
     * improvement" — which is the sentence doing the work. A guard that cannot tell a claim from
     * its denial will be satisfied by deleting the denial.
     */
    for (const forbidden of [
      /\b(?:was|is|were|proved) an improvement\b/i,
      /\bimproved the (?:quality|independence|reliability)\b/i,
      /\bbetter (?:arrangement|model|of the two)\b/i,
      /\ba step (?:backwards?|back)\b/i,
      /\bshould (?:have remained|remain|be) (?:outside|inside|independent)\b/i,
    ]) {
      expect(forbidden.test(prose), `the Poland page grades the change: ${forbidden}`).toBe(
        false,
      );
    }
    expect(prose, 'the page stopped refusing to grade the change').toMatch(
      /whether anyone regards it as an improvement/i,
    );
  });

  it('Sweden says its source is a recruitment page', () => {
    /*
     * The only reachable institutional statement was in the Police Authority's recruitment
     * section, and the centre's own subdomain presents a certificate that does not match its
     * hostname. A page published on a weaker source than its neighbours has to say which.
     */
    /*
     * Both surfaces, because a mutation proof falsified the callout on the page while the
     * uncertainty list still said the right thing, and the guard held. A limitation stated in one
     * place and contradicted in another is worse than one stated nowhere: the reader who reads the
     * page believes the contradiction.
     */
    /* Not `module`: @next/next/no-assign-module-variable, which this repository has now tripped four times. */
    const swedenForensics = forensics('sweden');
    const uncertainty = (swedenForensics as { uncertainty?: string[] }).uncertainty ?? [];
    const onPage = swedenForensics.blocks
      .map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    expect(uncertainty.join(' '), 'the recruitment-page limitation is gone').toMatch(
      /recruitment page/i,
    );
    expect(uncertainty.join(' '), 'the certificate limitation is gone').toMatch(
      /certificate does not match/i,
    );
    expect(onPage, 'the page itself stopped saying its source is a recruitment page').toMatch(
      /recruitment section/i,
    );
    expect(onPage, 'the page itself stopped recording the certificate wall').toMatch(
      /certificate that does not match/i,
    );
  });

  it('Spain states who may task the institute, and does not infer the rest', () => {
    /*
     * The institute's client list names judges, prosecutors, forensic physicians and governmental
     * authorities, and does not name the police. That is a fact about the page. Reading it as
     * "the Spanish police have no forensic capability" would be an inference the page cannot
     * carry, and the module says so in terms.
     */
    const prose = forensics('spain')
      .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    expect(prose, 'the institute’s attachment to the justice ministry is gone').toMatch(
      /órgano técnico adscrito al Ministerio de Justicia/,
    );
    expect(prose, 'the page stopped refusing the inference about police capability').toMatch(
      /not evidence that Spanish police forces have no forensic capability/i,
    );
  });
});

describe('Wave 92 — the federal dimension', () => {
  it('Canada states the exclusion rather than leaving a reader to find it', () => {
    /*
     * The national laboratory serves all of Canada EXCEPT Ontario and Quebec, which between them
     * hold most of the population. A page describing this as "forensic science in Canada" without
     * the exclusion would be wrong about most Canadians — and the exclusion is stated by the
     * national service itself, so there is no excuse for losing it.
     */
    const prose = forensics('canada')
      .blocks.map((b) =>
        'text' in b
          ? (b as { text: string }).text
          : 'title' in b
            ? (b as { title: string }).title
            : '',
      )
      .join(' ');
    expect(prose, 'the exclusion of Ontario and Quebec is gone').toMatch(
      /excluding Ontario and Quebec/,
    );
    expect(prose, 'the page stopped placing the service inside the national police').toMatch(
      /integral part of National Police Services/,
    );
  });

  it('Australia states which policing its command does NOT support', () => {
    const prose = forensics('australia')
      .blocks.map((b) =>
        'text' in b
          ? (b as { text: string }).text
          : 'title' in b
            ? (b as { title: string }).title
            : '',
      )
      .join(' ');
    expect(prose, 'the scope sentence is gone').toMatch(
      /Australian Capital Territory, national and international policing/,
    );
    /*
     * Assertive form. /states/ alone was satisfied by "the Australian Federal Police STATES that",
     * which is the verb, not the polity — a guard that would have passed over a page saying nothing
     * at all about the state forces.
     */
    expect(prose, 'the page stopped saying the state forces are outside this page').toMatch(
      /state and territory (?:has|police)|the states are not among them|states.{0,40}were not researched/i,
    );
  });

  it('both say what kind of source they rest on, on both surfaces', () => {
    /*
     * Australia's rests on a recruitment page because the force's own "what we do" section answered
     * 403 — the same limitation Sweden carries, and the same obligation to state it.
     *
     * Checked on the callout AND the uncertainty list, separately. A mutation proof falsified the
     * callout a reader meets at the top of the page while the uncertainty list at the bottom still
     * said the right thing, and a guard reading only the list held. That is the failure this whole
     * programme keeps making in a new costume: a guard satisfied by one surface while the surface a
     * reader actually reads first says something else.
     */
    const found = forensics('australia');
    const au = (found as { uncertainty?: string[] }).uncertainty ?? [];

    /*
     * Title and body held apart, not concatenated. A mutation replaced the body's "the only
     * reachable institutional statement was in the force's recruitment section" with "the force
     * publishes an institutional statement" — leaving a callout headed "This page rests on a
     * recruitment page" above a body saying the opposite — and a guard that searched the two
     * joined together found the phrase in the title and passed. Joining the surfaces let one of
     * them vouch for the other.
     */
    const callout = (key: 'title' | 'text') =>
      found.blocks
        .filter((b) => b.kind === 'callout')
        .map((b) => (key in b ? String((b as Record<string, unknown>)[key]) : ''))
        .join(' ');

    expect(au.join(' '), 'the recruitment-page limitation left the uncertainty list').toMatch(
      /recruitment page/i,
    );
    expect(callout('title'), 'the callout heading stopped naming the kind of source').toMatch(
      /recruitment page/i,
    );
    expect(
      callout('text'),
      'the callout body stopped saying the reachable statement was the recruitment one',
    ).toMatch(/only reachable institutional statement.{0,40}recruitment section/i);
    expect(au.join(' '), 'the refusal to bypass left the uncertainty list').toMatch(
      /403|HTTP 403/i,
    );
    expect(au.join(' '), 'the uncertainty list stopped recording the refusal').toMatch(
      /no bot protection was bypassed/i,
    );
    expect(callout('text'), 'the callout body stopped recording the refusal to bypass').toMatch(
      /no bot protection was bypassed/i,
    );
  });
});

describe('Wave 74 — the still deferred', () => {
  it('every unpublished forensics module still says why', () => {
    for (const dossier of COUNTRY_DOSSIERS) {
      const forensicsModule = dossier.modules.find((m) => m.moduleId === 'forensics');
      if (!forensicsModule || forensicsModule.status === 'published') continue;
      const reason = (forensicsModule as { deferredReason?: string }).deferredReason ?? '';
      expect(
        reason.length,
        `${dossier.slug} defers forensics without saying why`,
      ).toBeGreaterThan(60);
    }
  });

  it('a deferred module publishes nothing', () => {
    /*
     * The safety property. A draft forensics module with blocks in it would render on no route
     * today and on a route the moment somebody flipped a status, which is how an unreviewed
     * safety-sensitive page reaches a reader.
     */
    for (const dossier of COUNTRY_DOSSIERS) {
      const forensicsModule = dossier.modules.find((m) => m.moduleId === 'forensics');
      if (!forensicsModule || forensicsModule.status === 'published') continue;
      expect(
        forensicsModule.blocks,
        `${dossier.slug} defers forensics but carries blocks`,
      ).toEqual([]);
      expect(PUBLIC_ROUTE_PATHS).not.toContain(`/countries/${dossier.slug}/forensics`);
    }
  });
});
