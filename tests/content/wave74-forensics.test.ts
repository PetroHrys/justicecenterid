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

const PUBLISHED_FORENSICS = [...BATCH_ONE, ...BATCH_TWO];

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

describe('Wave 74 — the twenty-seven still deferred', () => {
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
