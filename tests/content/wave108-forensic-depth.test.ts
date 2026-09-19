import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 108 — the Austrian and Italian forensic limitations, resolved or preserved.
 *
 * ---------------------------------------------------------------------------
 * A POSITION IS NOT A FUNCTION
 * ---------------------------------------------------------------------------
 * The Austrian limitation was one sentence doing two jobs: the Landeskriminalämter were named on
 * the page only as bodies the federal office supports, and nothing said what they are OR what they
 * do. The ministry's own page answers the first and is silent on the second.
 *
 * So the limitation splits, and the split is the whole point of this wave. WHERE a body sits is an
 * institutional fact that a ministry's organisation page can settle. WHAT it does is a different
 * claim needing different evidence, and the temptation — once you know an LKA is the criminal
 * investigation department of a Land police directorate — is to let the reader conclude it does
 * forensic work, because the name almost says so. The page must therefore say the position and
 * REFUSE the function in the same breath, and the guards below check both halves.
 *
 * ---------------------------------------------------------------------------
 * AN ACCESS FAILURE IS EVIDENCE, AND IT HAS TO BE RECORDED PRECISELY
 * ---------------------------------------------------------------------------
 * Both Italian limitations survive, and both are now recorded with the reason rather than as a
 * shrug. Two new response categories turned up, and each is the kind that looks like success:
 *
 *   - A SITEMAP THAT SERVES AND IS ENTIRELY STALE. The Carabinieri site publishes an index of
 *     7,654 addresses over HTTP 200. Every forensic page it lists answers HTTP 410, and so did a
 *     random sample of six others, while a path taken from the live site answers 200. An index is
 *     not evidence that what it indexes exists.
 *
 *   - A SEARCH THAT IGNORES ITS QUERY. The Italian accreditation body's laboratory register
 *     returned a byte-identical page for two different searches. Identical length across different
 *     inputs is what tells you the search never ran — a result page would differ.
 *
 * Neither was worked around. The point of recording them is that "not researched" and "researched,
 * and this is what happened" are different statements to a reader, and only the second lets a
 * later wave know whether to try again.
 */

const forensicsOf = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'forensics')!;

const proseOf = (slug: string) =>
  forensicsOf(slug)
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

const uncertaintyOf = (slug: string) => (forensicsOf(slug).uncertainty ?? []).join(' ');

describe('Wave 108 — Austria: the position is resolved, the function is not', () => {
  it('states the position from the ministry, not from the federal office', () => {
    /*
     * Condition 3 in its forensic form. The federal office's page describes the LKÄ as bodies it
     * supports, which is that office's account of somebody else. The position had to come from the
     * ministry, and the claim is bound to that source here.
     */
    const found = forensicsOf('austria');
    expect(found.sources, 'the ministry source is no longer cited').toContain(
      'at-bmi-landespolizeidirektionen',
    );
    const source = getSource('at-bmi-landespolizeidirektionen')!;
    expect(source.verificationMethod, 'the ministry page was not read').toBe(
      'content-confirmed',
    );
    expect(source.note!, 'the source no longer supports the departmental listing').toContain(
      'DAS LANDESKRIMINALAMT (LKA)',
    );
  });

  it('says what a Landeskriminalamt is', () => {
    const prose = proseOf('austria');
    expect(prose, 'the departmental position is gone').toMatch(
      /specialist department subordinate to the management of a Landespolizeidirektion/,
    );
    expect(prose, 'the Dienststelle status is gone').toContain('gelten als Dienststellen');
    expect(prose, 'the number of directorates is gone').toMatch(
      /nine Landespolizeidirektionen/,
    );
  });

  it('refuses the function in the same breath as the position', () => {
    /*
     * The load-bearing half. Without it the page reads as though naming the criminal investigation
     * department of a Land police directorate had established that it does forensic work.
     */
    const prose = proseOf('austria');
    expect(prose, 'the page no longer separates what an LKA IS from what it DOES').toContain(
      'WHAT A LANDESKRIMINALAMT DOES IS A DIFFERENT QUESTION',
    );
    expect(prose, 'the page no longer declines the forensic question').toMatch(
      /nothing read says whether any of them performs forensic examination/,
    );
  });

  it('keeps the narrowed limitation in the uncertainty list, and narrows it honestly', () => {
    const uncertainty = uncertaintyOf('austria');
    expect(uncertainty, 'the capability limit was dropped rather than narrowed').toMatch(
      /WHAT FORENSIC CAPABILITY THE LANDESKRIMINALÄMTER HOLD IS STILL NOT ESTABLISHED/,
    );
    expect(uncertainty, 'the reason the limit narrowed is no longer stated').toMatch(
      /a position is not a function/,
    );
  });

  it('does not let the ministry source carry a forensic claim', () => {
    /*
     * The source is cited by a forensics module, so the risk is that it drifts into vouching for
     * something forensic. Its own record must say it does not.
     */
    const note = getSource('at-bmi-landespolizeidirektionen')!.note!;
    expect(note, 'the source no longer disclaims the function').toMatch(
      /ESTABLISHES A POSITION, NOT A FUNCTION/,
    );
    expect(note, 'the source has started claiming a capability').not.toMatch(
      /performs forensic|forensic laborator|carries out examinations/i,
    );
  });
});

describe('Wave 108 — Italy: both limits survive, with what happened recorded', () => {
  it('records the Carabinieri attempt rather than only its outcome', () => {
    const uncertainty = uncertaintyOf('italy');
    expect(uncertainty, 'the Carabinieri limit is gone').toMatch(
      /ARMA DEI CARABINIERI’S FORENSIC ARRANGEMENTS REMAIN UNESTABLISHED/,
    );
    expect(uncertainty, 'the stale index is no longer recorded').toMatch(
      /publishes an index of several thousand addresses/,
    );
    expect(uncertainty, 'the contrast that proves the index stale is gone').toMatch(
      /answer that they are gone, while a path taken from the live site answers normally/,
    );
  });

  it('records that nothing was worked around', () => {
    /*
     * The standing access rule, on the page rather than only in a wave record. A reader who sees
     * a limitation attributed to a site's behaviour should be told the site was taken as it was.
     */
    expect(uncertaintyOf('italy'), 'the page no longer says nothing was worked around').toMatch(
      /Nothing was worked around/,
    );
  });

  it('records why the accreditation scope is still unknown', () => {
    const uncertainty = uncertaintyOf('italy');
    expect(uncertainty, 'the 17025 scope limit is gone').toMatch(
      /SCOPE OF THE ISO\/IEC 17025 ACCREDITATION/,
    );
    expect(uncertainty, 'the reason the register yielded nothing is gone').toMatch(
      /byte-identical page for two different searches/,
    );
    expect(uncertainty, 'the page no longer says no search actually ran').toMatch(
      /no search was in fact run/,
    );
  });

  it('asserts nothing about any named Italian laboratory’s accreditation', () => {
    /*
     * The failure this limitation exists to prevent. Having reached an accreditation register and
     * got nothing from it, the page must not fill the gap from the provider's own description.
     */
    const all = `${proseOf('italy')} ${uncertaintyOf('italy')}`;
    const sentences = all.split(/(?<=[.!?])\s+/).filter((s) => /17025/.test(s));
    expect(sentences.length, 'the standard is no longer mentioned at all').toBeGreaterThan(0);
    for (const sentence of sentences) {
      expect(
        /is accredited for|accredited to perform|covers the methods/i.test(sentence),
        `a sentence claims an accreditation extent: "${sentence.slice(0, 120)}"`,
      ).toBe(false);
    }
  });

  it('still claims nothing about what any technique can establish', () => {
    /*
     * Carried forward unchanged from the module's original safety boundary, asserted here because
     * this wave rewrote the surrounding sentences and that is when such a line goes missing.
     */
    expect(uncertaintyOf('italy'), 'the technique boundary is gone').toMatch(
      /what a forensic technique can establish/i,
    );
  });
});

describe('Wave 108 — neither country gained a claim it did not earn', () => {
  it.each(['austria', 'italy'])(
    '%s describes no forensic capability it did not read',
    (slug) => {
      /*
       * MUTATION TESTING WIDENED THIS. It read only the block prose, so an evaluative sentence
       * placed in the uncertainty list passed untouched — and the uncertainty list is exactly
       * where such a sentence would land, because it is the part of a module that reads like
       * commentary and gets edited last. Every reader-visible surface of the module is checked.
       */
      const prose = `${proseOf(slug)} ${uncertaintyOf(slug)}`.toLowerCase();
      for (const claim of [
        'is more accurate',
        'is reliable',
        'meets the highest',
        'world-class',
        'state-of-the-art',
        'can prove',
      ]) {
        expect(prose, `${slug} has started evaluating forensic work: "${claim}"`).not.toContain(
          claim,
        );
      }
    },
  );

  it.each(['austria', 'italy'])(
    '%s keeps its forensics module published and reviewed',
    (slug) => {
      const found = forensicsOf(slug);
      expect(found.status).toBe('published');
      expect(found.review).toBe('fact-checked');
      expect(found.safetyReview).toBe('cleared');
    },
  );
});
