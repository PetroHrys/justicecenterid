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

const forensics = (slug: string) =>
  COUNTRY_DOSSIERS.find((d) => d.slug === slug)!.modules.find(
    (m) => m.moduleId === 'forensics',
  )!;

describe('Wave 74 — the published batch', () => {
  it('publishes exactly the countries whose provider states its own position', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'forensics' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(published.sort()).toEqual([...BATCH_ONE].sort());
  });

  it('each published module is routed, fact-checked and safety-cleared', () => {
    /*
     * Forensics is one of the safety-sensitive sections. `safetyReview: 'cleared'` is not a
     * formality here — it is the field that says somebody considered whether the page could
     * mislead a reader about evidence in a criminal case.
     */
    for (const slug of BATCH_ONE) {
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
    for (const slug of BATCH_ONE) {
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

  it('none of the five is described as a police laboratory', () => {
    /*
     * The specific error this batch exists to prevent. A reader from a system where forensic
     * science is a police function will read every one of these as a police laboratory unless
     * the page says otherwise, and not one of them is.
     */
    for (const slug of BATCH_ONE) {
      const forensicsModule = forensics(slug);
      const prose = forensicsModule.blocks
        .map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      expect(
        /is a police laborator|the police laborator/i.test(prose),
        `${slug} forensics calls its provider a police laboratory`,
      ).toBe(false);
    }
  });

  it('each states what it does not establish', () => {
    /*
     * Every one of these pages rests on a single source: the provider describing itself. That
     * leaves large, specific holes — the police's own capability, accreditation, and how a
     * defence obtains an independent examination — and a page resting on one self-description
     * has to say so.
     */
    for (const slug of BATCH_ONE) {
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
    for (const slug of BATCH_ONE) {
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
