import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSource } from '@/content/sources';
import { POLICE_INSTITUTIONS } from '@/content/police-institutions';

/**
 * Wave 126 — whether the Croatian police law is still what this platform read.
 *
 * ---------------------------------------------------------------------------
 * THE QUESTION, AND WHAT IT TOOK
 * ---------------------------------------------------------------------------
 * The corpus's Croatian structural claims rest on the Zakon o policiji AS ENACTED in 2011. The
 * gazette page carries no consolidation marker and no list of later amending Acts, so whether the
 * three articles it relies on were still in that form had never been established.
 *
 * They are, to July 2019. The amendment chain was read instrument by instrument in the official
 * gazette — six of them, reached through the gazette's own ELI issue indexes, which are served to a
 * direct request even though its full-text search is not. Articles 1 and 9 are unamended throughout.
 * Article 8 was amended once, and only to move a defined term.
 *
 * ---------------------------------------------------------------------------
 * THE THING WORTH GUARDING HARDEST
 * ---------------------------------------------------------------------------
 * A commercial finding aid gives the Act's citation as "NN 34/11, 66/19" — TWO instruments. The
 * gazette's own 2019 amending act recites SIX. Trusting the aid would have produced a chain missing
 * four links and a wave reporting the question closed.
 *
 * So the guards below hold the chain as the gazette states it, and hold the record's account of why
 * the aid was not trusted. A later wave that shortens the chain to match a convenient secondary
 * source should fail here.
 *
 * ---------------------------------------------------------------------------
 * AND WHY THE FLAG STAYS
 * ---------------------------------------------------------------------------
 * Resolved to July 2019 is not resolved. Nothing after NN 66/2019 was searched, because the
 * gazette's search is client-rendered and scanning its issue indexes one by one is not a
 * proportionate use of a public publisher's service. The queue entry now carries that as its third
 * and narrowest reason, and the guards require it to keep saying which reason it is on.
 */

const RECORD = 'docs/research/wave-126-croatian-police-law-currency.md';
const act = () => getSource('hr-zakon-o-policiji-2011')!;
const amendment = () => getSource('hr-zakon-o-policiji-izmjene-2019')!;
const directorate = () => getSource('hr-ravnateljstvo-policije')!;

describe('Wave 126 — the amendment chain is in the corpus, as the gazette states it', () => {
  it('the latest amending act is a source, cited from the gazette', () => {
    const source = amendment();
    expect(source, 'the amending act is no longer a source').toBeDefined();
    expect(source.jurisdiction, 'the amending act is not recorded as Croatian').toBe('HR');
    expect(source.type, 'the amending act is not recorded as legislation').toBe('legislation');
    expect(source.url, 'the amending act is no longer cited to the official gazette').toMatch(
      /^https:\/\/narodne-novine\.nn\.hr\/clanci\/sluzbeni\/2019_07_66_1296\.html$/,
    );
    expect(
      source.evidenceScope?.anchors?.length,
      'the amending act names nothing',
    ).toBeGreaterThan(1);
  });

  it('it is actually cited by the entry whose claims depend on it', () => {
    const croatian = POLICE_INSTITUTIONS.filter((i) =>
      (i as { sources?: string[] }).sources?.includes('hr-zakon-o-policiji-2011'),
    );
    expect(croatian.length, 'nothing cites the Croatian Act any more').toBeGreaterThan(0);
    for (const entry of croatian) {
      expect(
        (entry as { sources?: string[] }).sources,
        'an entry cites the enacted Act without the amendment that tested it',
      ).toContain('hr-zakon-o-policiji-izmjene-2019');
    }
  });

  it('the chain the gazette recites is recorded, in full, with all six links', () => {
    /*
     * The guard against the finding aid. Two of these — 89/14 and 151/14 — are the ones a casual
     * citation drops, and one of them is not an amendment at all.
     */
    const note = amendment().note ?? '';
    for (const link of ['34/11', '130/12', '89/14', '151/14', '33/15', '121/16']) {
      expect(note, `the chain no longer recites ${link}`).toContain(link);
    }
    expect(note, 'the authentic interpretation is no longer distinguished').toMatch(
      /vjerodostojno tumačenje/,
    );
  });

  it('the two links that are not ordinary amending Acts are described as what they are', () => {
    /*
     * A chain described as "six amendments" would be wrong twice: one link fixes a meaning without
     * changing words, and one is a Government regulation amending a statute.
     */
    /*
     * BOTH notes, because a mutation proof found this reading only one of them. The enacted Act's
     * note carries the chain for a reader of that record; the amending act's note carries it for a
     * reader of this one, and either could lose the distinction on its own.
     */
    const enacted = act().note ?? '';
    expect(enacted, 'the authentic interpretation is no longer distinguished').toMatch(
      /an authentic interpretation rather than an amendment/,
    );
    expect(enacted, 'the Government regulation is no longer distinguished').toMatch(
      /a Government Uredba/,
    );
    const amending = amendment().note ?? '';
    expect(
      amending,
      'the amending act no longer says two of the six are not ordinary amendments',
    ).toMatch(
      /one is an authentic interpretation and one a Government Uredba rather than an Act/,
    );
  });

  it('what the chain did to the three articles is stated precisely', () => {
    const note = act().note ?? '';
    expect(note, 'the result for articles 1 and 9 is gone').toMatch(
      /ARTICLES 1 AND 9 ARE UNAMENDED THROUGHOUT IT/,
    );
    expect(note, 'the single change to article 8 is no longer described').toMatch(
      /Article 8 was amended once, by NN 66\/19, and in one respect only/,
    );
    expect(note, 'the reason the defined term moved is gone').toMatch(
      /rewrote article 4 and put the definition there/,
    );
  });

  it('the record corrects its own quotation rather than leaving it to read as current', () => {
    /*
     * The note quotes "GLAVNI RAVNATELJ POLICIJE" from article 8. That is the ENACTED wording; since
     * 2019 article 8(2) says "glavni ravnatelj". Leaving the quotation unqualified would present a
     * superseded form as the current one.
     */
    const note = act().note ?? '';
    expect(note, 'the quotation is no longer marked as the enacted wording').toMatch(
      /SO THE QUOTATION ABOVE IS THE ENACTED WORDING/,
    );
    expect(note, 'where the full title now stands is no longer said').toMatch(
      /the full title now stands in article 4/,
    );
  });

  it('the anchors still quote text no instrument in the chain touched', () => {
    /*
     * If an anchor had quoted the amended half of article 8(2), it would now be quoting superseded
     * text — and would still pass, because the cited page is the 2011 gazette issue and never
     * changes. That is the failure this checks for.
     */
    const anchors = act().evidenceScope?.anchors ?? [];
    expect(anchors, 'the three-levels anchor is gone').toContain(
      'Policija je jedinstveno organizirana u tri hijerarhijske razine',
    );
    expect(anchors, 'the Ravnateljstvo anchor is gone').toContain(
      'Ravnateljstvo policije kao upravna organizacija u sastavu Ministarstva',
    );
    for (const anchor of anchors) {
      expect(
        anchor,
        `an anchor quotes the wording NN 66/2019 replaced: "${anchor}"`,
      ).not.toContain('glavni ravnatelj policije (u daljnjem tekstu');
    }
  });
});

describe('Wave 126 — the flag stays, and says which reason it is on', () => {
  it('the health flag is still set', () => {
    expect(
      (directorate() as { health?: string }).health,
      'the Croatian queue entry was cleared without the question being resolved',
    ).toBe('content-changed');
  });

  it('the queue entry distinguishes all three reasons it has been held for', () => {
    const note = directorate().note ?? '';
    expect(note, 'the record no longer counts its own reasons').toMatch(
      /narrowed twice rather than gone/,
    );
    expect(note, 'the chain having been read is no longer recorded').toMatch(
      /THE AMENDMENT CHAIN HAS SINCE BEEN READ IN THE GAZETTE/,
    );
    expect(note, 'the surviving articles are no longer stated').toMatch(
      /articles 1 and 9 unamended, article 8 altered once and only in a defined term/,
    );
  });

  it('the reason it is still held is the narrow one, with its date', () => {
    const note = directorate().note ?? '';
    expect(note, 'the outstanding window is no longer bounded').toMatch(
      /verified to July 2019 and no further/,
    );
    expect(note, 'the reason the window could not be searched is gone').toMatch(
      /served to a browser rather than to a direct request/,
    );
  });

  it('nothing claims the Act is current', () => {
    /*
     * The other direction. Having read six instruments creates exactly the pressure to describe the
     * result as "the current law", which is the one thing this wave did not establish.
     */
    const notes = [act().note ?? '', amendment().note ?? '', directorate().note ?? ''];
    for (const note of notes) {
      for (const overclaim of [
        /\bthe current consolidated (?:text|wording)\b/i,
        /\bas (?:currently|now) in force\b/i,
        /\bfully up to date\b/i,
      ]) {
        expect(
          overclaim.test(note),
          `a Croatian record overclaims currency: ${overclaim}`,
        ).toBe(false);
      }
    }
    expect(act().note ?? '', 'the enacted-not-consolidated warning is gone').toMatch(
      /THIS IS THE TEXT AS ENACTED, NOT A CONSOLIDATED ONE/,
    );
  });
});

describe('Wave 126 — the record keeps the routes and the correction', () => {
  it('records every route tried, including the ones that failed', () => {
    const record = readFileSync(RECORD, 'utf8');
    for (const route of [
      /full-text search.*\n?.*client-rendered/i,
      /ELI permalinks/,
      /mup\.gov\.hr/,
      /edoc\.sabor\.hr/,
    ]) {
      expect(record, `a route is no longer recorded: ${route}`).toMatch(route);
    }
    expect(record, 'the refusal to call this a refusal is gone').toMatch(/it is not a refusal/);
  });

  it('records that the finding aid was wrong, and by how much', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the aid’s incorrect citation is no longer quoted').toMatch(
      /\*\*"NN 34\/11, 66\/19"\*\* — two instruments/,
    );
    expect(record, 'the consequence of trusting it is no longer stated').toMatch(
      /a\s*\n?chain missing four links/,
    );
    expect(record, 'the method that caught it is no longer described').toMatch(
      /every candidate is then verified in the primary source/,
    );
  });

  it('keeps the table of the chain, and the two links that are not plain amendments', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the chain table is gone').toMatch(/\|\s*NN 89\/2014\s*\|\s*1787\s*\|/);
    expect(record, 'the Uredba link is gone').toMatch(/\|\s*NN 151\/2014\s*\|\s*2823\s*\|/);
    expect(record, 'the inconsistency between recitations is no longer recorded').toMatch(
      /not mutually consistent/,
    );
  });

  it('says why the flag stays and exactly what would close it', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the reason the window was not scanned is gone').toMatch(
      /not a proportionate use of a public publisher's service/,
    );
    expect(record, 'the closing conditions are gone').toMatch(
      /an official consolidated text, if the Odbor za zakonodavstvo publishes one/,
    );
  });

  it('states what it does not establish', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the limits section is gone').toMatch(
      /## 7\. What this wave does not establish/,
    );
    expect(record, 'the post-2019 gap is no longer admitted first').toMatch(
      /- Whether the Act has been amended since July 2019\./,
    );
  });
});
