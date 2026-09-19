import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { SOURCES } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Waves 97 and 98 — the EU union dimension, and the first European border module.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAVE 96 LEFT, AND WHAT CHANGED
 * ---------------------------------------------------------------------------
 * Wave 96 recorded both instruments as unreachable and said precisely where the next attempt
 * should start: parse the language and format properties out of the RDF rather than guessing from
 * URLs. It started there.
 *
 * EUR-Lex still answers HTTP 202 with a zero-byte body on every route tried. The Publications
 * Office's Cellar service serves the metadata, and the chain runs Work -> Expression -> Manifestation
 * -> content stream, each step taken from a predicate present in the official graph.
 *
 * The trap the brief named is real: for Regulation (EU) 2016/399 the English expression is Cellar
 * item `.0006`. Item `.0001` is Bulgarian. Anything that reads a language off a URL is right by
 * accident on some acts and silently wrong on others.
 *
 * ---------------------------------------------------------------------------
 * THE DISTINCTION THAT IS CARRIED STRUCTURALLY RATHER THAN IN PROSE
 * ---------------------------------------------------------------------------
 * Each instrument has TWO source records. The consolidated text states of itself that it "is meant
 * purely as a documentation tool and has no legal effect", the authentic version being the one in
 * the Official Journal. So the authentic act and the current wording are different documents
 * making different warranties, and one citation cannot stand for both.
 *
 * The Official Journal record is `fixed` and unmonitored, because a published OJ text cannot
 * change. The consolidated record is `structural` and monitored, because it is maintained.
 */

const EU_INSTRUMENTS = [
  { oj: 'eu-sbc-2016-399-oj', consolidated: 'eu-sbc-2016-399-consolidated' },
  { oj: 'eu-ucc-952-2013-oj', consolidated: 'eu-ucc-952-2013-consolidated' },
] as const;

const de = () => getDossier('germany')!;
const border = () => de().modules.find((m) => m.moduleId === 'border-and-customs')!;

const surfaces = () => {
  const found = border() as unknown as {
    summary?: string;
    uncertainty?: string[];
    blocks: unknown[];
  };
  const surface = (b: unknown) => {
    if (!b || typeof b !== 'object') return '';
    const title = 'title' in b ? String((b as { title: unknown }).title) : '';
    const text = 'text' in b ? String((b as { text: unknown }).text) : '';
    return `${title} ${text}`;
  };
  return {
    prose: [found.summary ?? '', ...found.blocks.map(surface)].join(' '),
    uncertainty: (found.uncertainty ?? []).join(' '),
    all: [found.summary ?? '', ...(found.uncertainty ?? []), ...found.blocks.map(surface)].join(
      ' ',
    ),
  };
};

describe('Wave 97 — the two EU instruments, each recorded twice on purpose', () => {
  it('keeps the authentic act and the consolidated text as separate records', () => {
    for (const { oj, consolidated } of EU_INSTRUMENTS) {
      const authentic = getSource(oj);
      const current = getSource(consolidated);
      expect(authentic, `${oj} is gone`).toBeDefined();
      expect(current, `${consolidated} is gone`).toBeDefined();
      expect(authentic!.verificationMethod, `${oj} was never read`).toBe('content-confirmed');
      expect(current!.verificationMethod, `${consolidated} was never read`).toBe(
        'content-confirmed',
      );
    }
  });

  it('classifies the Official Journal text as fixed and unmonitored', () => {
    /*
     * A published Official Journal text does not change, so monitoring it would be a lease renewed
     * for ever on a document that cannot move. The consolidated text is the opposite case.
     */
    for (const { oj } of EU_INSTRUMENTS) {
      const source = getSource(oj)!;
      expect(source.volatility, `${oj} is no longer fixed`).toBe('fixed');
      expect(
        (source as { monitored?: boolean }).monitored ?? false,
        `${oj} was enrolled in monitoring though it cannot change`,
      ).toBe(false);
    }
  });

  it('classifies the consolidated text as structural, monitored and anchored', () => {
    for (const { consolidated } of EU_INSTRUMENTS) {
      const source = getSource(consolidated)!;
      expect(source.volatility, `${consolidated} is no longer structural`).toBe('structural');
      expect(
        (source as { monitored?: boolean }).monitored,
        `${consolidated} left monitoring`,
      ).toBe(true);
      expect(
        source.evidenceScope?.anchors?.length ?? 0,
        `${consolidated} narrows its scope and names nothing that must be in it`,
      ).toBeGreaterThan(0);
    }
  });

  it('records that the consolidated text disclaims legal effect', () => {
    /*
     * The single most important thing about these two documents, and the reason there are two. A
     * page that cited only the consolidated text would be citing something that says of itself it
     * has none.
     */
    for (const { consolidated } of EU_INSTRUMENTS) {
      expect(
        getSource(consolidated)!.note,
        `${consolidated} no longer records that it has no legal effect`,
      ).toMatch(/has no legal effect/);
      expect(
        getSource(consolidated)!.note,
        `${consolidated} no longer says where the authentic version is`,
      ).toMatch(/Official Journal/);
    }
  });

  it('records that the language came from the authority list, not from a URL', () => {
    /*
     * The finding that makes this route reproducible rather than lucky. If a later edit replaces
     * this with "the .ENG expression", the record has lost the reason it is trustworthy.
     */
    expect(
      getSource('eu-sbc-2016-399-oj')!.note,
      'the record no longer says how English was identified',
    ).toMatch(/authority-list concept|authority\/language\/ENG/);
    expect(
      getSource('eu-sbc-2016-399-oj')!.note,
      'the record no longer names the item-number trap it avoided',
    ).toMatch(/\.0006[\s\S]{0,80}\.0001|Bulgarian/);
  });

  it('cites the Cellar content stream over https, not a EUR-Lex HTML endpoint', () => {
    /*
     * EUR-Lex answers 202 with an empty body. A record pointing there would name a URL that serves
     * nothing, and the citation would be unverifiable from itself.
     */
    for (const { oj, consolidated } of EU_INSTRUMENTS) {
      for (const id of [oj, consolidated]) {
        const url = getSource(id)!.url ?? '';
        expect(url, `${id} does not point at Cellar`).toMatch(
          /^https:\/\/publications\.europa\.eu\/resource\/cellar\//,
        );
        expect(url, `${id} points at a EUR-Lex HTML endpoint`).not.toMatch(
          /eur-lex\.europa\.eu/,
        );
      }
    }
  });

  it('claims nothing about the Agency that the Regulation does not', () => {
    /*
     * The European Border and Coast Guard Agency appears exactly once in the whole consolidated
     * Schengen Borders Code, and only as a recipient of Member State risk assessments and reports.
     * "Frontex guards the external border" is the single most available wrong sentence about this
     * subject, and neither the source note nor any page may drift into it.
     */
    const corpus = [
      getSource('eu-sbc-2016-399-consolidated')!.note,
      getSource('eu-ucc-952-2013-consolidated')!.note,
      surfaces().all,
    ].join(' ');
    for (const forbidden of [
      /Frontex (?:carries out|performs|conducts|guards|controls)/i,
      /the Agency (?:carries out|performs|conducts) border (?:checks|control)/i,
      /the (?:EU|Union) (?:carries out|performs) border checks/i,
      /replaces? national (?:authorities|border)/i,
    ]) {
      expect(forbidden.test(corpus), `an unsupported Agency claim appears: ${forbidden}`).toBe(
        false,
      );
    }
    expect(
      getSource('eu-sbc-2016-399-consolidated')!.note,
      'the record stopped bounding what the Agency reference supports',
    ).toMatch(/appears exactly once/i);
  });

  it('keeps Schengen and the customs union as different regimes', () => {
    /*
     * Different subject (persons vs goods), different territory, different participants. Every
     * previous wave that flattened two institutions into one English word produced a page that was
     * wrong about a whole country, and this is the supranational version of that mistake.
     */
    expect(
      getSource('eu-ucc-952-2013-consolidated')!.note,
      'the customs record drifted into Schengen',
    ).toMatch(/nothing about Schengen — which is a different regime/i);
    expect(
      getSource('eu-sbc-2016-399-consolidated')!.note,
      'the Schengen record drifted into customs',
    ).toMatch(/nothing about customs/i);
  });

  it('records the territorial exclusions that refute the obvious assumption', () => {
    expect(
      getSource('eu-ucc-952-2013-consolidated')!.note,
      'the customs-territory exclusions are gone',
    ).toMatch(/Greenland/);
    expect(
      getSource('eu-ucc-952-2013-consolidated')!.note,
      'the record stopped saying why the exclusions matter',
    ).toMatch(/not the sum of the Member States|refutes the assumption/i);
  });

  it('adds no EU country, route or pseudo-jurisdiction', () => {
    /*
     * There is no EU dossier and there must not be one: the Union is not a justice system this
     * platform describes, and the brief forbids a generic EU institution family. These instruments
     * are cross-border law and carry the corpus's existing international marker.
     *
     * The EU jurisdiction code is NOT forbidden outright — `eu-cepol-mission` has carried it since
     * Wave 58 and is a Union body describing itself, which is a different thing. It is ratcheted
     * instead, so it can shrink and cannot grow without somebody coming here.
     */
    for (const { oj, consolidated } of EU_INSTRUMENTS) {
      for (const id of [oj, consolidated]) {
        expect(getSource(id)!.jurisdiction, `${id} invented a jurisdiction`).toBe('INT');
      }
    }
    expect(
      SOURCES.filter((s) => s.jurisdiction === 'EU').map((s) => s.id),
      'the EU-jurisdiction set grew; Union instruments belong under the international marker',
    ).toEqual(['eu-cepol-mission']);
    expect(
      PUBLIC_ROUTE_PATHS.filter((p) => /^\/countries\/(?:eu|european-union)(?:\/|$)/.test(p)),
      'an EU country route was created',
    ).toEqual([]);
    expect(getDossier('european-union'), 'an EU dossier was created').toBeUndefined();
  });
});

describe('Wave 98 — Germany, published; France, declined', () => {
  it('publishes exactly one European border module', () => {
    const european = ['germany', 'france'].filter((slug) =>
      getDossier(slug)?.modules.some(
        (m) => m.moduleId === 'border-and-customs' && m.status === 'published',
      ),
    );
    expect(european, 'more than one European border module was published').toEqual(['germany']);
    expect(PUBLIC_ROUTE_PATHS).toContain('/countries/germany/border-and-customs');
    expect(PUBLIC_ROUTE_PATHS).not.toContain('/countries/france/border-and-customs');
  });

  it('is fact-checked and safety-cleared', () => {
    expect(border().status).toBe('published');
    expect(border().review, 'routed without being fact-checked').toBe('fact-checked');
    expect(border().safetyReview, 'published without safety review').toBe('cleared');
  });

  it('establishes every material body from its own constituting text', () => {
    /*
     * Condition 1, and the reason Germany passed where France did not. Four bodies, four statutes.
     */
    for (const id of ['de-bpolg-1-2-6', 'de-zollvg-1', 'de-bpolzollv-1', 'de-aufenthg-71']) {
      expect(border().sources, `${id} is no longer cited`).toContain(id);
      const source = getSource(id)!;
      expect(source.verificationMethod, `${id} was never read`).toBe('content-confirmed');
      expect(source.type, `${id} is no longer legislation`).toBe('legislation');
      expect(source.jurisdiction).toBe('DE');
    }
  });

  it('tells the reader the page keeps bodies to their own sources', () => {
    /*
     * Condition 3 is a rule this platform follows; it is only useful to a reader if the page says
     * it followed it. A mutation replaced "Every body here is described from the law that governs
     * it rather than from another body's account of it" with "described carefully" and nothing
     * failed — the discipline was being applied and not declared, which is the same shape as an
     * exception list nobody can see.
     */
    expect(
      surfaces().prose,
      'the page stopped telling the reader each body comes from its own law',
    ).toMatch(/described from the law that governs it/i);
  });

  it('carries the union dimension from both directions', () => {
    /*
     * Condition 2. The EU instruments are cited, AND the German statutes name them by number — so
     * the layer is established by the national text rather than asserted by this platform.
     */
    for (const id of ['eu-sbc-2016-399-consolidated', 'eu-ucc-952-2013-consolidated']) {
      expect(border().sources, `${id} is no longer cited by the German module`).toContain(id);
    }
    const prose = surfaces().prose;
    expect(prose, 'the German statute’s citation of the Schengen Borders Code is gone').toMatch(
      /Artikel 2 Nummer 1 der Verordnung \(EU\) 2016\/399/,
    );
    expect(prose, 'the German statute’s citation of the Union Customs Code is gone').toMatch(
      /Verordnung \(EU\) Nr\. 952\/2013/,
    );
  });

  it('keeps the two Union regimes apart on the page a reader sees', () => {
    const prose = surfaces().prose;
    expect(prose, 'the persons/goods distinction is gone').toMatch(
      /persons[\s\S]{0,80}goods|goods[\s\S]{0,80}persons/i,
    );
    expect(prose, 'the territorial exclusions are gone').toMatch(
      /Greenland|Heligoland|Livigno/,
    );
    expect(prose, 'the page stopped warning that the two maps differ').toMatch(
      /wrong in both directions|not the same territory/i,
    );
  });

  it('keeps the Land carve-out that stops the federal claim being national', () => {
    /*
     * Section 2(1) BPolG gives border protection to the Bundespolizei EXCEPT where a Land does it
     * by agreement. Dropping the exception turns a qualified federal competence into an absolute
     * one, which is the specific way this page could be wrong while every other sentence held.
     */
    const prose = surfaces().prose;
    expect(prose, 'the Land carve-out is gone').toMatch(
      /soweit nicht ein Land im Einvernehmen mit dem Bund/,
    );
    expect(
      surfaces().all,
      'the page stopped saying which Länder use it is unresearched',
    ).toMatch(/Which Länder/i);
  });

  it('keeps the transfer of federal police tasks to customs', () => {
    /*
     * The institutional finding, and the one no agency page states. It is also the half most
     * likely to be lost in an edit, because it reads like a detail and is the whole shape.
     */
    const prose = surfaces().prose;
    expect(prose, 'the BPolZollV transfer is gone').toMatch(
      /unbeschadet der Aufgaben der Bundespolizei/i,
    );
    expect(prose, 'the page stopped saying the Federal Police keeps the tasks too').toMatch(
      /does not lose them|without prejudice/i,
    );
  });

  it('does not give the immigration authority an enforcement role it does not have', () => {
    /*
     * The brief's Germany caution, guarded. § 71 AufenthG puts residence measures with the Land
     * Ausländerbehörden and border measures with the border authorities; the BAMF is competent for
     * neither on this page, and naming it as an enforcement body would be exactly the drift the
     * caution describes.
     */
    const prose = surfaces().prose;
    expect(prose, 'the Ausländerbehörden competence is gone').toMatch(
      /sind die Ausländerbehörden zuständig/,
    );
    expect(
      /Bundesamt für Migration[^.]{0,120}(?:enforce|removal|refus|border check)/i.test(prose),
      'the BAMF was given an enforcement function',
    ).toBe(false);
    expect(surfaces().all, 'the page stopped saying the BAMF is not described').toMatch(
      /Bundesamt für Migration und Flüchtlinge is not described/i,
    );
  });

  it('names everything unread rather than omitting it', () => {
    const { uncertainty } = surfaces();
    for (const [label, pattern] of [
      ['the BPolZollV annex', /annex/i],
      ['the Länder using the carve-out', /Which Länder/i],
      ['the powers themselves', /powers themselves were not researched/i],
      ['the BAMF', /Bundesamt für Migration/],
      ['Schengen participation', /Which states apply the Schengen acquis/i],
      ['the consolidated-text caveat', /no legal effect/i],
    ] as const) {
      expect(uncertainty, `${label} is no longer named as unread`).toMatch(pattern);
    }

    /*
     * And on the surface that makes the claim, not only in the list at the bottom.
     *
     * A mutation replaced the callout's "The annex was not read, so which crossing points are
     * listed is not established here" with a sentence naming them — and this guard held, because
     * the uncertainty list still said the right thing. That is the failure this programme keeps
     * making: one rendered surface vouching for another while the surface a reader meets at the
     * claim says something the evidence does not support.
     */
    const callouts = (border() as unknown as { blocks: unknown[] }).blocks
      .filter((b) => (b as { kind?: string }).kind === 'callout')
      .map((b) => String((b as { text?: string }).text ?? ''))
      .join(' ');
    expect(
      callouts,
      'the callout claiming the customs transfer stopped saying the annex was not read',
    ).toMatch(/annex was not read/i);
    expect(
      /crossing points (?:are|include|listed are) the/i.test(callouts),
      'the page names the crossing points it never read',
    ).toBe(false);
  });

  it('publishes no operational advice and no figure', () => {
    const all = surfaces().all;
    for (const forbidden of [
      /you (?:must|should|will need)/i,
      /\bvisa requirements? (?:are|include)/i,
      /how to (?:cross|declare|apply)/i,
      /\b\d[\d,]*\s*(?:officers|staff|crossings|travellers|arrivals)\b/i,
    ]) {
      expect(forbidden.test(all), `the German border page publishes ${forbidden}`).toBe(false);
    }
    expect(all, 'the refusal to describe enforcement practice is gone').toMatch(
      /Nothing below describes enforcement practice/i,
    );
  });

  it('France is absent and no French border source was invented', () => {
    /*
     * A declined candidate must leave nothing behind. The absence of a route is checked above; this
     * checks that no French border evidence crept into the registry to be "used later".
     */
    const french = SOURCES.filter(
      (s) =>
        s.jurisdiction === 'FR' && /douane|frontière|frontiere|border/i.test(s.title ?? ''),
    );
    expect(
      french.map((s) => s.id),
      'a French border source was added for a module that does not exist',
    ).toEqual([]);
  });
});
