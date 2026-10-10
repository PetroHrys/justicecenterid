import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { BORDER_STRUCTURES, getBorderStructure } from '@/content/border-structures';
import { COMPARISONS } from '@/content/comparisons';

/**
 * Wave 106 — the Netherlands border module, and the two things it corrected on the way in.
 *
 * ---------------------------------------------------------------------------
 * WHY THREE STATUTES AND NOT ONE
 * ---------------------------------------------------------------------------
 * The obvious research path was the Police Act, and it would have produced a module that named the
 * right body and established nothing about the task. The Politiewet 2012 does not contain the word
 * "grensbewaking"; its article 4(1)(f) routes the border function through the Vreemdelingenwet 2000
 * instead. That routing is the reason a second Act is cited, and the customs Act is the third
 * because goods sit in a third ministry again.
 *
 * The guards below bind each claim to the Act that carries it, because the failure this programme
 * has made nine times is a guard that matches a word rather than a claim, or one surface vouching
 * for another.
 *
 * ---------------------------------------------------------------------------
 * THE DEFECT THIS WAVE FOUND IN ALREADY-PUBLISHED TEXT
 * ---------------------------------------------------------------------------
 * Reading Article 4 of the Union Customs Code to place the Netherlands led to re-reading what the
 * Germany module already said about it, and the Germany text was wrong in a way no guard could
 * see. It listed "the territory of the Kingdom of the Netherlands in Europe" among the customs
 * territory's "express exclusions", alongside Greenland, Heligoland, Ceuta and Livigno. But that
 * entry is an INCLUSION bounded to part of a Kingdom, not an exclusion — the Netherlands in Europe
 * is inside the customs territory, and a reader who took the published sentence at face value
 * would have concluded the opposite.
 *
 * Re-reading the Article also showed the consolidated list still enumerating the United Kingdom,
 * the Channel Islands and the Isle of Man. That is a true property of a consolidated text which
 * says of itself that it has no legal effect, and it is exactly the kind of thing a reader should
 * be told before being handed the list.
 *
 * Both corrections are held below, on both pages, because the second page is how the first one
 * came to be wrong: the Netherlands text was written from the same Article, and a page that
 * repeats a neighbour's misreading is the failure mode that made this programme write the
 * "one surface must not vouch for another" rule in the first place.
 */

const borderModuleOf = (slug: string) =>
  getDossier(slug)!.modules.find((m) => m.moduleId === 'border-and-customs')!;

const proseOf = (slug: string) =>
  borderModuleOf(slug)
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

/** The prose of exactly one block, so a claim cannot be satisfied by a different block. */
const blockWithTitle = (slug: string, fragment: string) => {
  const found = borderModuleOf(slug).blocks.find(
    (b) =>
      b &&
      typeof b === 'object' &&
      'title' in b &&
      String((b as { title: unknown }).title).includes(fragment),
  );
  expect(found, `${slug} has no block titled like "${fragment}"`).toBeDefined();
  return String((found as unknown as { text: string }).text);
};

describe('Wave 106 — the Netherlands border module rests on the Acts it cites', () => {
  it('is published, fact-checked and safety-cleared', () => {
    const found = borderModuleOf('netherlands');
    expect(found.status).toBe('published');
    expect(found.review).toBe('fact-checked');
    expect(found.safetyReview).toBe('cleared');
    expect(
      found.deferredReason,
      'a published module still carries a deferral reason',
    ).toBeUndefined();
  });

  it('cites all three Dutch Acts, and each one exists as a read source', () => {
    const cited = borderModuleOf('netherlands').sources;
    for (const id of [
      'nl-politiewet-2012-3-4',
      'nl-vreemdelingenwet-2000-46-47',
      'nl-douanewet-1-2-1-3',
    ]) {
      expect(cited, `the module does not cite ${id}`).toContain(id);
      const source = getSource(id);
      expect(source, `${id} is cited but is not a source`).toBeDefined();
      expect(source!.verificationMethod, `${id} was not read`).toBe('content-confirmed');
      expect(source!.type, `${id} is cited as something other than legislation`).toBe(
        'legislation',
      );
    }
  });

  it('records the routing that makes the second Act necessary', () => {
    /*
     * The specific trap. A module that cited only the Police Act would pass every structural guard
     * on this platform, because the Police Act really does name the right body. What it would not
     * establish is the border task — and the page has to say so, or the next wave repeats it.
     */
    const prose = proseOf('netherlands');
    /*
     * MUTATION TESTING CAUGHT THIS GUARD. It was written as an alternation — the grensbewaking
     * fact OR the "does not define the border task" fact — and deleting the first left the second
     * standing, so the guard passed while the page had stopped saying the thing it exists to say.
     * That is the same defect as a guard matching a word rather than a claim, in the form an
     * alternation takes: every branch is a way for the claim to disappear. Both halves are now
     * required, because both are load-bearing and neither implies the other.
     */
    expect(prose, 'the page no longer says the Police Act omits the term').toContain(
      'does not use the word "grensbewaking"',
    );
    expect(prose, 'the page no longer says the Police Act leaves the task undefined').toContain(
      'does not, however, define the border task',
    );
    expect(prose, 'the routing through the Aliens Act is no longer stated').toContain(
      'Vreemdelingenwet 2000',
    );
  });

  it('binds the Defence relationship to the Police Act, not to the ministry page', () => {
    /*
     * Condition 3, at the level of the individual claim. The Ministry of Defence's own page is
     * cited too, and it would happily support "the Marechaussee is part of Defence" — but the
     * claim being made is a STATUTORY one about beheer, and only the Act can carry that.
     */
    const source = getSource('nl-politiewet-2012-3-4')!;
    expect(
      source.note!.toLowerCase(),
      'the Police Act record no longer supports the Defence management clause',
    ).toContain('die onder het beheer van onze minister van defensie staat');
    expect(
      (source.evidenceScope?.anchors ?? []) as string[],
      'the Defence clause is no longer an anchor, so monitoring would not notice it going',
    ).toContain('die onder het beheer van Onze Minister van Defensie staat');
  });

  it('states the Union designation as a designation, not as a citation', () => {
    /*
     * The distinction the module is built on. Germany CITES the regulations by number; the
     * Netherlands DECLARES its officials to be the Union instrument's border guards. A guard that
     * only checked for "2016/399" would be satisfied by the weaker fact.
     */
    const text = blockWithTitle('netherlands', 'tightest form the Union link takes');
    expect(text, 'the designating words are gone').toContain('bedoelde grenswachters');
    /*
     * Also caught by mutation testing, and the same alternation defect. The quoted Union article
     * "artikel 2, onder 14" is part of the Dutch text being quoted, so it survives the deletion of
     * the DUTCH article that does the designating — which is the fact that distinguishes this
     * module from Germany's. The national article is required by name.
     */
    expect(text, 'the Dutch article that does the designating is no longer named').toContain(
      'Article 46(3) Vreemdelingenwet 2000',
    );
    const source = getSource('nl-vreemdelingenwet-2000-46-47')!;
    expect(
      source.note!.toLowerCase(),
      'the source no longer supports the designation',
    ).toContain('bedoelde grenswachters');
  });

  it('keeps the Rotterdam carve-out as a statutory fact and claims nothing beyond it', () => {
    const text = blockWithTitle('netherlands', 'One seaport, carved out by statute');
    expect(text, 'the statutory words locating the unit are gone').toContain(
      'de regionale eenheid in het gebied waarin de haven van Rotterdam is gelegen',
    );
    expect(
      text,
      'the page no longer says the statute locates the unit by naming the port',
    ).toMatch(/does not name the unit|locates it by naming the port/);
    expect(text, 'the page has started explaining why the arrangement exists').toMatch(
      /were not researched|are not claimed/,
    );
  });

  it('separates the three ministries and names each from its own Act', () => {
    const prose = proseOf('netherlands');
    for (const [ministry, act] of [
      ['Onze Minister van Defensie', 'nl-politiewet-2012-3-4'],
      ['Onze Minister van Financiën', 'nl-douanewet-1-2-1-3'],
      ['Onze Minister van Asiel en Migratie', 'nl-politiewet-2012-3-4'],
    ] as const) {
      expect(prose, `${ministry} is no longer named on the page`).toContain(ministry);
      expect(
        getSource(act)!.note!.toLowerCase(),
        `${act} no longer supports ${ministry}`,
      ).toContain(ministry.toLowerCase());
    }
  });

  it('describes the customs body as a function rather than an organisation', () => {
    const prose = proseOf('netherlands');
    expect(prose, 'the defining words are gone').toContain('de inspecteur of ontvanger');
    expect(prose, 'the page no longer says this is a function rather than a body').toMatch(
      /a function rather than an organisation|designated officials under the Minister of Finance/,
    );
    expect(
      prose,
      'the page has started naming the Belastingdienst, which the Act does not name',
    ).not.toContain('Belastingdienst');
  });

  it('names the Immigratie- en Naturalisatiedienst only to say the Act does not', () => {
    const prose = proseOf('netherlands');
    const sentences = prose.split(/(?<=[.!?])\s+/).filter((s) => s.includes('Immigratie-'));
    expect(sentences.length, 'the IND disclaimer is gone').toBeGreaterThan(0);
    for (const sentence of sentences) {
      expect(sentence, 'the IND is described rather than disclaimed').toMatch(
        /is not named|nothing about it is asserted/,
      );
    }
  });
});

describe('Wave 106 — the customs-territory correction holds on both pages', () => {
  it.each(['germany', 'netherlands'])(
    '%s does not describe the Netherlands entry as an exclusion',
    (slug) => {
      /*
       * The defect, stated as the thing that must not be true. The published Germany text placed
       * the Netherlands entry in a list introduced as "express exclusions", which told a reader
       * the opposite of what Article 4 says.
       */
      const prose = proseOf(slug);
      const sentences = prose
        .split(/(?<=[.!?])\s+/)
        .filter((s) => /Kingdom of the Netherlands in Europe/.test(s));
      expect(
        sentences.length,
        `${slug} no longer describes the customs-territory entry`,
      ).toBeGreaterThan(0);
      /*
       * Matching the WORD "exclusion" would be satisfied by this page's own correction, which
       * says the entry is bounded rather than excepted. That is the defect this programme has
       * now made ten times: a guard that matches a word instead of a claim. So the check is on
       * the CONSTRUCTION — the entry must not be listed as one of the exclusions, and it must be
       * said to include rather than to except.
       */
      for (const sentence of sentences) {
        expect(
          /(?:express|expressly) exclu/i.test(sentence),
          `${slug} lists the Netherlands entry among the express exclusions: "${sentence.slice(0, 120)}"`,
        ).toBe(false);
      }
      /*
       * The positive half belongs to the PAGE, not to every sentence. Both pages quote Article 4
       * in more than one place — once to locate the Netherlands and once to warn about the list —
       * and demanding the correction inside each quotation would force the same clause twice.
       */
      expect(
        prose,
        `${slug} no longer says the Netherlands entry includes rather than excludes`,
      ).toMatch(
        /includes a part rather than excluding one|without describing the rest of the Kingdom as an exclusion/i,
      );
    },
  );

  it.each(['germany', 'netherlands'])(
    '%s says the entry is bounded rather than excepted',
    (slug) => {
      expect(
        proseOf(slug),
        `${slug} no longer distinguishes a bounded entry from an exclusion`,
      ).toMatch(/BOUNDED RATHER THAN EXCEPTED|bounded rather than excepted/);
    },
  );

  it.each(['germany', 'netherlands'])(
    '%s warns that the consolidated list still names the UK',
    (slug) => {
      /*
       * Not a detail. A reader handed this list without the warning would conclude the UK is inside
       * the Union customs territory, which is the most consequential thing a stale consolidation can
       * make someone believe.
       */
      const prose = proseOf(slug);
      expect(prose, `${slug} no longer warns that the list still enumerates the UK`).toMatch(
        /still enumerates[\s\S]{0,80}United Kingdom/i,
      );
      expect(
        prose,
        `${slug} no longer ties that to the consolidation having no legal effect`,
      ).toMatch(/no legal effect/);
    },
  );
});

describe('Wave 106 — the comparison absorbed the row without losing its limits', () => {
  it('the Netherlands appears exactly once, and the row set matches the published set', () => {
    const rows = BORDER_STRUCTURES.filter((r) => r.countrySlug === 'netherlands');
    expect(rows.length, 'the Netherlands appears more than once in the comparison').toBe(1);
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(BORDER_STRUCTURES.map((r) => r.countrySlug).sort()).toEqual([...published].sort());
  });

  it('every answered question cites a source and every unknown cites none', () => {
    const row = getBorderStructure('netherlands')!;
    for (const [question, answer] of Object.entries(row.answers)) {
      if (answer.state === 'unknown') {
        expect(answer.sources, `netherlands/${question} is unknown but cites sources`).toEqual(
          [],
        );
        expect(answer.note, `netherlands/${question} is unknown without saying so`).toMatch(
          /NOT RESEARCHED/,
        );
      } else {
        expect(
          answer.sources.length,
          `netherlands/${question} answers without a source`,
        ).toBeGreaterThan(0);
        for (const id of answer.sources) {
          expect(
            getSource(id),
            `netherlands/${question} cites unknown source ${id}`,
          ).toBeDefined();
        }
      }
    }
  });

  it('says in the row what no column asks', () => {
    /*
     * Condition 6 at row level. The single most distinctive fact about the Dutch arrangement — a
     * named seaport lifted out by statute — has no column, and a comparison that silently dropped
     * it would be presenting a tidier system than the one that exists.
     */
    const row = getBorderStructure('netherlands')!;
    expect(row.asymmetryNote, 'the Netherlands row states no asymmetry').toBeDefined();
    expect(row.asymmetryNote!, 'the row no longer says the frame misses the carve-out').toMatch(
      /no column asks/,
    );
  });

  it('the declared universe names the candidates that did not make it, with reasons', () => {
    const comparison = COMPARISONS.find((c) => c.slug === 'who-guards-the-border')!;
    const absentees = comparison.universe.absentees;
    const slugs = absentees.map((a) => a.slug).sort();
    /*
     * WAVE 117 PUBLISHED SPAIN and WAVE 125 PUBLISHED ITALY, so both left the absentee list for a
     * row. The set is still asserted exactly, because an absentee quietly disappearing is the
     * same defect as one quietly appearing — both change what the coverage disclosure tells a
     * reader, and an absentee that vanishes without a row is coverage claimed and not delivered.
     */
    /*
     * WAVE 143 PUBLISHED AUSTRIA, so it left for a row like Spain and Italy before it. Belgium
     * stays declared: its sources serve now and its bodies were read, but its page was not written,
     * and an absentee that vanished without a row is the defect this guard exists to catch.
     */
    /*
     * WAVE 150 PUBLISHED BELGIUM, the absentee Wave 143 had reclassified as reachable and
     * unfinished: it left for a row, as Austria, Italy and Spain did. France remains.
     */
    expect(slugs, 'the absentee set changed without the guard changing').toEqual(['france']);
    for (const absentee of absentees) {
      expect(
        absentee.reason.length,
        `${absentee.slug} is absent without a reason`,
      ).toBeGreaterThan(40);
    }
  });

  it('distinguishes a limit of access from a limit of work', () => {
    /*
     * Italy and Spain both SERVED their primary sources. Recording them the same way as France,
     * Austria and Belgium would claim a wall that is not there, and would quietly excuse the
     * research that was not finished.
     */
    const comparison = COMPARISONS.find((c) => c.slug === 'who-guards-the-border')!;
    const reasonFor = (slug: string) =>
      comparison.universe.absentees.find((a) => a.slug === slug)!.reason;
    /*
     * Spain is no longer an absentee — Wave 117 published it, which is what "unfinished" was
     * always supposed to mean. Italy stays, and stays unfinished rather than refused.
     */
    /*
     * ITALY LEFT THIS CHECK IN WAVE 125, which is what "unfinished" was always supposed to mean:
     * it was published, by reading consolidated primary law instead of an agency website. What
     * survives is the half that still has work to do — France, Austria and Belgium remain
     * absentees, and each must still be recorded as the kind of limit it actually is.
     */
    /*
     * WAVE 143 MOVED BELGIUM ACROSS. The consolidated-legislation service that had refused now serves,
     * and every body at the Belgian border was read from its own statute, so what remains is work
     * rather than a wall — and recording it as refused would excuse the page not yet written.
     */
    for (const slug of [] as string[]) {
      expect(reasonFor(slug), `${slug} is recorded as refused rather than unfinished`).toMatch(
        /[Rr]eachable and unfinished/,
      );
    }
    for (const slug of ['france']) {
      expect(reasonFor(slug), `${slug} no longer records the refusal that caused it`).toMatch(
        /refuse|server error|unreachable|refused/i,
      );
      expect(reasonFor(slug), `${slug} is now claimed as merely unfinished`).not.toMatch(
        /[Rr]eachable and unfinished/,
      );
    }
  });

  it('the rendered comparison shows the coverage disclosure and the absentees', () => {
    const html = readFileSync('out/comparisons/who-guards-the-border.html', 'utf8');
    expect(html, 'the coverage disclosure is gone from the page').toContain(
      'What this comparison covers',
    );
    for (const slug of ['france', 'austria', 'belgium', 'italy', 'spain']) {
      expect(html, `${slug} is declared absent but not shown to a reader`).toContain(
        `/countries/${slug}`,
      );
    }
  });
});

describe('Wave 106 — the page tells a reader what it will not say', () => {
  it('names every unresearched allocation rather than leaving a silence', () => {
    const uncertainty = (borderModuleOf('netherlands').uncertainty ?? []).join(' ');
    for (const [topic, pattern] of [
      ['maritime', /maritime arrangement[\s\S]{0,60}NOT established/i],
      ['biosecurity', /[Ss]anitary and phytosanitary/],
      ['between ports', /territory between crossing points/i],
      ['powers', /powers themselves were not researched/i],
      ['grenslogies', /grenslogies regime is not described/i],
      ['IND', /Immigratie- en Naturalisatiedienst is not described/],
    ] as const) {
      expect(uncertainty, `the ${topic} limit is no longer stated`).toMatch(pattern);
    }
  });

  it('makes no operational claim about crossing a border', () => {
    /*
     * The safety boundary for this module kind, checked on the words rather than trusted to the
     * author. These pages establish which body holds which task; anything that reads as guidance
     * to a traveller, or as a description of how a control is performed, is out of scope.
     */
    const prose = proseOf('netherlands').toLowerCase();
    for (const forbidden of [
      'you should',
      'travellers should',
      'in order to cross',
      'how to enter',
      'avoid detection',
      'is checked by scanning',
    ]) {
      expect(
        prose,
        `the page has started giving operational guidance: "${forbidden}"`,
      ).not.toContain(forbidden);
    }
  });

  it('claims nothing about a body it did not read', () => {
    /*
     * Condition 1 as a negative. Three bodies could plausibly have been named from general
     * knowledge — the coastguard, the food-safety authority, and the immigration service — and
     * none of them is established by anything read, so none may be described.
     */
    const prose = proseOf('netherlands');
    for (const unread of ['Kustwacht', 'NVWA', 'Nederlandse Voedsel']) {
      expect(prose, `${unread} is described from a source that was never read`).not.toContain(
        unread,
      );
    }
  });
});
