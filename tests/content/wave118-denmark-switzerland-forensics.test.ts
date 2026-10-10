import { describe, expect, it } from 'vitest';
import { PUBLISHED_FORENSICS } from './wave74-forensics.test';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';

/**
 * Wave 118 — Denmark and Switzerland, exhausted and still declined.
 *
 * ---------------------------------------------------------------------------
 * WHAT "NOT EXHAUSTED" MEANT, AND WHAT CLOSING IT LOOKS LIKE
 * ---------------------------------------------------------------------------
 * Wave 109 recorded both countries as NOT EXHAUSTED and was careful to say why: the addresses tried
 * had been guessed, they returned 404, and a guessed address that fails proves nothing about a
 * publisher. That correction mattered — the first draft of that record had called them refusals,
 * which would have told this wave not to bother.
 *
 * So this wave did the thing that was outstanding. Both countries were read from their publishers'
 * own roots and through their own navigation, and the result is still no module. That is not the
 * same outcome as before: "we guessed and missed" has become "we followed the structure they
 * publish and it does not name a forensic provider", which is a finding rather than a gap.
 *
 * ---------------------------------------------------------------------------
 * DENMARK
 * ---------------------------------------------------------------------------
 * The national police service publishes an organisation section. What it names is the districts,
 * the college, the museum, the national unit for special crime and the national commissioner. No
 * forensic provider appears anywhere in it.
 *
 * The University of Copenhagen's Department of Forensic Medicine does serve, and it is a university
 * department page: it mentions neither the police nor the Ministry of Justice and states no national
 * role. Publishing it as Denmark's forensic system would be presenting one university's institute
 * as a country's arrangement, which is the error this wave exists to avoid rather than to commit.
 *
 * ---------------------------------------------------------------------------
 * SWITZERLAND — TWO DIFFERENT REASONS, AND ONLY ONE IS ACCESS
 * ---------------------------------------------------------------------------
 * The federal police office serves its site as an application assembled in the browser: a direct
 * request returns about a thousand characters of chrome and no navigation at all. That is an access
 * fact, and on its own it would be a limitation of this platform rather than of Switzerland.
 *
 * The second reason is the one that actually decides it. Swiss forensic science is delivered through
 * cantonal and university institutes, and the country-level module this platform publishes may
 * simply be the wrong shape for it. A module naming one canton's laboratory would be presenting a
 * part as the whole, and changing the model so a country fits is not available — the model is how
 * every other country's page is read.
 *
 * Both reasons are recorded, because a later wave that solved only the access problem would still
 * not have solved this one.
 *
 * ---------------------------------------------------------------------------
 * SUPERSEDED FOR DENMARK IN WAVE 154
 * ---------------------------------------------------------------------------
 * Denmark published, in its own recorded batch, on first-party evidence this reading did not have:
 * the police's own page on crime-scene technicians places them in a national centre within the
 * unit for special crime, and the university department's About page — not its front page, which
 * is what was read here — names the police and states a national DNA-laboratory role. The lesson
 * that kept Denmark out still holds, and the Denmark tests below now hold it against the published
 * page: three functions in three places, and no single institute presented as the system.
 * Switzerland stays declined for both of its reasons.
 */

const forensicsOf = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'forensics')!;

describe('Wave 118 — both candidates stay deferred, on evidence', () => {
  it.each(['switzerland'])('%s forensics is still deferred', (slug) => {
    const found = forensicsOf(slug);
    expect(found.status, `${slug} forensics was published without passing the gate`).toBe(
      'draft',
    );
    expect(found.blocks, `${slug} carries content while deferred`).toEqual([]);
    expect(found.sources, `${slug} cites sources while deferred`).toEqual([]);
  });

  it('the forensics set did not grow', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'forensics' && m.status === 'published'),
    ).map((d) => d.slug);
    for (const slug of ['switzerland']) {
      expect(published, `${slug} entered the forensics set without a module`).not.toContain(
        slug,
      );
    }
    /*
     * WAVE 144: compared with the batch registry in wave74-forensics.test.ts rather than with a
     * number. A module published without a batch still fails; a batch that is recorded does not have
     * to edit every file that once counted the set.
     */
    expect([...published].sort(), 'a forensics module was published without a batch').toEqual(
      [...PUBLISHED_FORENSICS].sort(),
    );
  });

  it('records that the navigation was exhausted this time, not guessed', () => {
    /*
     * The distinction Wave 109 had to correct in its own record. A reason that does not say which
     * of the two happened is a reason the next wave cannot act on.
     */
    for (const slug of ['switzerland']) {
      expect(
        forensicsOf(slug).deferredReason ?? '',
        `${slug} no longer records that the official navigation was exhausted`,
      ).toMatch(
        /THE OFFICIAL NAVIGATION HAS NOW BEEN FOLLOWED TO ITS END, AND THIS MODULE IS STILL DECLINED/,
      );
    }
  });

  it('Denmark published on first-party evidence for each function, from more than one body', () => {
    const dk = forensicsOf('denmark');
    expect(dk.status).toBe('published');
    expect(PUBLISHED_FORENSICS).toContain('denmark');
    expect(dk.sources).toEqual(
      expect.arrayContaining([
        'dk-politi-kriminaltekniker',
        'dk-ku-retsmedicin-about',
        'dk-stps-retslaegelig-obduktion',
      ]),
    );
  });

  it('Denmark still does not present one university department as the country', () => {
    const text = forensicsOf('denmark')
      .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    expect(text, 'the crime-scene strand is gone').toMatch(
      /Crime-scene work is a police function/,
    );
    expect(text, 'the three institutes are gone').toMatch(
      /three institutes of forensic medicine/,
    );
    expect(text, 'the page has started calling one institute the system').not.toMatch(
      /forensic system of Denmark is (the|a) (University|department)/i,
    );
  });

  it('Switzerland records BOTH reasons, not only the access one', () => {
    /*
     * The load-bearing half. A wave that fixed only the client-rendered site would conclude
     * Switzerland was now publishable, and it would not be.
     */
    const reason = forensicsOf('switzerland').deferredReason ?? '';
    expect(reason, 'the two reasons are no longer distinguished').toMatch(
      /for two reasons that are different from each other/,
    );
    expect(
      reason,
      'the deferral reason names an internal wave number on a reader-facing surface',
    ).not.toMatch(/\bWave \d+\b/i);
    expect(reason, 'the access reason is gone').toMatch(/assembled in the browser/);
    expect(reason, 'the model-shape reason is gone').toMatch(
      /THE COUNTRY-LEVEL SHAPE MAY NOT BE THE RIGHT ONE/,
    );
    expect(reason, 'the refusal to present a part as the whole is gone').toMatch(
      /presenting a part as the whole/,
    );
  });

  it('refuses to change the model so a country fits it', () => {
    expect(
      forensicsOf('switzerland').deferredReason ?? '',
      'the refusal to reshape the model is no longer recorded',
    ).toMatch(/does not change the model to make a country fit it/);
  });

  it('neither reason claims a wall that was not met', () => {
    /*
     * Denmark's publisher answered every request. Recording that as a refusal would be the Wave 109
     * error in the other direction — and it is the error that makes a decline unusable, because a
     * later wave reads "refused" and stops.
     */
    /*
     * The guard has to test the ATTRIBUTION, not the word. The Danish reason contains "refuses" in
     * the sentence saying what this platform refuses to do, so matching the stem catches the
     * platform's own commitment — the defect this programme has now met in almost every wave that
     * writes a negative guard.
     */
    /* WAVE 154: Denmark is published; its uncertainty is now where a refusal would be claimed. */
    const dk = (forensicsOf('denmark').uncertainty ?? []).join(' ');
    const sentences = dk.split(/(?<=[.!?])\s+/);
    const offenders = sentences.filter(
      (s) =>
        /(?:police|service|publisher|site|university|department)[^.]{0,60}\b(?:refused|refuses|blocked|denied)\b/i.test(
          s,
        ) || /\b403\b|bot protection/i.test(s),
    );
    expect(
      offenders,
      `the Danish decline attributes a refusal to a publisher that answered: ${offenders[0]?.slice(0, 120)}`,
    ).toEqual([]);
  });

  it('neither country gained a forensic claim from an unread body', () => {
    /* WAVE 154: Denmark is published and has no deferral reason left to guard. */
    for (const slug of ['switzerland']) {
      const reason = forensicsOf(slug).deferredReason ?? '';
      for (const claim of [
        /is the national forensic/i,
        /performs forensic examination for/i,
        /accredited to/i,
      ]) {
        expect(
          claim.test(reason),
          `${slug}'s deferral reason has started making a forensic claim`,
        ).toBe(false);
      }
    }
  });
});
