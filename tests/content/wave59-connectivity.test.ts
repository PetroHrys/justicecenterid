import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTED_TRAINING_INSTITUTIONS } from '@/content/training-institutions';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { getDossier } from '@/content/dossiers';

/**
 * Wave 59 - the specific connections the information architecture promises.
 *
 * ---------------------------------------------------------------------------
 * WHY THE GENERAL GUARD IS NOT ENOUGH
 * ---------------------------------------------------------------------------
 * `wave40-discovery.test.ts` asserts that no entity page is reachable only through its own hub.
 * That is a floor, and a floor is all it is: with four routes into a page, three can be deleted
 * and it still passes.
 *
 * Every connection below was a decision recorded in
 * docs/seo/wave-59-training-family-cannibalization.md, and a mutation battery removed each one
 * in turn without a single test objecting. Each is asserted here by name, because "the reader
 * can still get there somehow" is not the same claim as "the route we said we built is still
 * there".
 *
 * All of it is checked on the exported HTML. A link that exists in a component and not in the
 * output connects nothing.
 */

const OUT = 'out';
const hasBuild = existsSync(OUT);
const page = (path: string) =>
  readFileSync(join(OUT, `${path === '/' ? 'index' : path.slice(1)}.html`), 'utf8');
const mainOf = (path: string) => /<main[\s\S]*?<\/main>/.exec(page(path))?.[0] ?? '';

describe('Wave 59 - the training family and the degree guide stay split', () => {
  const GUIDE = '/law-enforcement/does-police-training-lead-to-a-degree';

  it.skipIf(!hasBuild)('the hub sends the comparative question to the guide', () => {
    /*
     * The one genuine cannibalisation risk. The hub owns "which bodies train police officers";
     * the guide owns "does it lead to a degree". If the hub stops routing there, the two pages
     * begin competing for the same question and the thinner one is this hub.
     */
    expect(
      mainOf('/police-training-institutions'),
      'the hub no longer routes the degree question to the guide',
    ).toContain(`href="${GUIDE}"`);
  });

  it.skipIf(!hasBuild)('the guide links the institutions that bear on its answer', () => {
    const main = mainOf(GUIDE);
    expect(main, 'the guide no longer links the training family').toContain(
      'href="/police-training-institutions"',
    );
    /* The two that answer the degree question in opposite directions. */
    expect(
      main,
      'the guide no longer links the institution that states its own degree status',
    ).toContain('href="/police-training-institutions/deutsche-hochschule-der-polizei"');
    expect(main, 'the guide no longer links the agency that names no qualification').toContain(
      'href="/police-training-institutions/cepol"',
    );
  });

  it.skipIf(!hasBuild)('every training page routes back to the guide, not around it', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(
        mainOf(`/police-training-institutions/${i.slug}`),
        `${i.slug} does not send the degree question to the guide`,
      ).toContain(`href="${GUIDE}"`);
    }
  });

  it.skipIf(!hasBuild)('every training page says where an application actually goes', () => {
    /*
     * The other half of "this is not a recruiter". Saying so and then offering no route to the
     * place that is one leaves the reader exactly where the warning found them.
     */
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(
        mainOf(`/police-training-institutions/${i.slug}`),
        `${i.slug} tells a reader it does not recruit without saying where to go instead`,
      ).toContain('href="/police-recruitment"');
    }
  });
});

describe('Wave 59 - training is not recruitment, said where it matters', () => {
  it.skipIf(!hasBuild)('the recruitment hub carries the distinction', () => {
    /*
     * The surface where a reader is most likely to be about to make the mistake. Removing this
     * section leaves every training page reachable by other routes, which is why the general
     * connectivity guard says nothing about it.
     */
    const main = mainOf('/police-recruitment');
    expect(main, 'the recruitment hub no longer draws the distinction').toContain(
      'Training is not recruitment',
    );
    expect(main, 'the recruitment hub no longer links the training family').toContain(
      'href="/police-training-institutions"',
    );
  });

  it.skipIf(!hasBuild)('the recruitment hub lists every training institution', () => {
    const main = mainOf('/police-recruitment');
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(main, `the recruitment hub omits ${i.slug}`).toContain(
        `href="/police-training-institutions/${i.slug}"`,
      );
    }
  });
});

describe('Wave 59 - an operator links the school it runs', () => {
  const withOperator = ROUTED_TRAINING_INSTITUTIONS.filter((i) => i.operatorInstitutionSlug);

  it('some training institution names an operator this platform publishes', () => {
    expect(
      withOperator.length,
      'no training institution names a published operator',
    ).toBeGreaterThan(3);
  });

  it.skipIf(!hasBuild)('each such operator page links to it', () => {
    for (const i of withOperator) {
      const operator = ROUTED_POLICE_INSTITUTIONS.find(
        (p) => p.slug === i.operatorInstitutionSlug,
      )!;
      expect(operator, `${i.slug} names an operator that does not resolve`).toBeDefined();
      expect(
        mainOf(`/police-organisations/${operator.slug}`),
        `${operator.slug} does not link to ${i.slug}, the school it runs`,
      ).toContain(`href="/police-training-institutions/${i.slug}"`);
    }
  });
});

describe('Wave 59 - a system with a page links what it has', () => {
  it.skipIf(!hasBuild)('a dossier links the training institution in its own system', () => {
    let checked = 0;
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      if (!i.countrySlug || !getDossier(i.countrySlug)) continue;
      checked += 1;
      expect(
        page(`/countries/${i.countrySlug}/law-enforcement`),
        `the ${i.countrySlug} dossier does not link ${i.slug}`,
      ).toContain(`href="/police-training-institutions/${i.slug}"`);
    }
    expect(checked, 'no training institution is in a system with a dossier').toBeGreaterThan(5);
  });

  it.skipIf(!hasBuild)('the comparison links the institutions each row names', () => {
    const main = mainOf('/comparisons/who-polices-what');
    let checked = 0;
    for (const structure of POLICING_STRUCTURES) {
      for (const slug of structure.institutionSlugs ?? []) {
        checked += 1;
        expect(main, `the comparison does not link ${slug}`).toContain(
          `href="/police-organisations/${slug}"`,
        );
      }
    }
    expect(checked, 'no comparison row names an institution').toBeGreaterThan(20);
  });
});
