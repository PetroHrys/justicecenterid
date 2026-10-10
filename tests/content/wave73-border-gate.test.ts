import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { getSource } from '@/content/sources';

/**
 * Wave 73 — the gate the Wave 63 guard's own error message referred to.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS ACTUALLY WRONG
 * ---------------------------------------------------------------------------
 * Not a contradiction. The Waves 72-80 plan called this one — 32 deferred `border-and-customs`
 * modules against a test forbidding any such route — and said one of the two must be wrong. They
 * agree: a draft module produces no route, and the guard checks routes.
 *
 * What was open is that the guard failed with the words "below its own gate" while no gate
 * existed anywhere. A deferral with no stated condition for ending it is indistinguishable from a
 * permanent ban, and 32 of them had been sitting that way since the country pilots.
 *
 * The gate is in docs/research/wave-73-border-customs-country-modules.md, derived from the
 * deferred reasons rather than invented. These tests make it machine-checked, so it can be
 * PASSED — which a prohibition cannot be.
 */

const RECORD = 'docs/research/wave-73-border-customs-country-modules.md';
const prose = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

/**
 * The countries whose border bodies have been read to the standard the gate requires.
 *
 * A country enters this list by having every body at its border state its own role in a source
 * this corpus holds; the record names, per candidate, exactly which reading is missing.
 *
 * ---------------------------------------------------------------------------
 * CANADA, AND WHY IT PASSED ON THE SECOND ATTEMPT
 * ---------------------------------------------------------------------------
 * The first attempt failed Canada on condition 1: the border agency's own page had been read, and
 * nothing established what the federal police did at the border or what remained with the
 * immigration department. Both facts existed. Neither was on an "about" page.
 *
 *   1. Every body states its own role. The Agency, from its own Act and its own page. The federal
 *      police, from its own border pages — behind a domain change that had sent the first attempt
 *      to a homepage. The coast guard, from its own page. The immigration department, from its own
 *      mandate page, which does not mention the border at all.
 *   2. The union dimension. Canada is in no customs union, travel area or common external-border
 *      regime of the kind this condition contemplates. The bilateral arrangements with the United
 *      States are a different thing, were not researched, and the page says so.
 *   3. No body described from another body's page. Held by the guard below, per source.
 *   4. Nothing material left unread. Biosecurity is resolved by the Agency's own Act, whose
 *      definition of program legislation includes the agricultural and food-safety statutes. The
 *      maritime enforcement role is resolved from two directions: the police claim the maritime
 *      domain expressly, and the coast guard's own page claims no enforcement role.
 *
 * The division that no agency page states — between examinations at ports of entry and the
 * administration of immigration law — comes from section 4 of the Immigration and Refugee
 * Protection Act, which allocates it between two ministers.
 */
/*
 * ---------------------------------------------------------------------------
 * THE UNITED STATES, AND WHY IT PASSED ON THE SECOND ATTEMPT
 * ---------------------------------------------------------------------------
 * The first attempt failed on condition 1 with an exact reason: nothing read established the
 * division between CBP and the other bodies at the same border, so a module written then would
 * have described the American border as CBP describes it.
 *
 *   1. Every body states its own role, from its own primary source. CBP from 6 U.S.C. § 211 and
 *      its own page; ICE from § 252 and its own page; USCIS from § 271; the Coast Guard from
 *      14 U.S.C. §§ 102 and 522. The division the first attempt could not find is written into
 *      § 211(c)(8), which names all three immigration agencies and requires them to coordinate.
 *   2. The union dimension. The United States is in no customs union, travel area or shared
 *      external-border regime; the module says so. The bilateral arrangements with Canada and
 *      Mexico were not researched, and the page says that too.
 *   3. No body described from another body's page. Held by the guard below, per source.
 *   4. Any body that cannot be read is named as unread. uscg.mil answers HTTP 403, and the first
 *      draft of Wave 94 left the maritime dimension unestablished on the strength of it — which
 *      would have failed this condition, correctly. The Code was already open on the same
 *      publisher for the other three agencies. What the service says ABOUT ITSELF is still
 *      unread and the module says so; its role is established from its own statute.
 */
/*
 * ---------------------------------------------------------------------------
 * AUSTRALIA, AND THE BORDER WHOSE AGENCIES PUBLISH NOTHING
 * ---------------------------------------------------------------------------
 * Both agency sites are empty. abf.gov.au and homeaffairs.gov.au each answer with over a megabyte
 * of HTML containing about fifteen hundred characters of visible text — navigation, a language
 * picker, an acknowledgement of country, and a "Page Content" placeholder with nothing in it. A
 * client-rendered site rather than a refusal, and the same shape Wave 90 declined China on.
 *
 *   1. Every body states its own role, from its own primary source. The Force from the Australian
 *      Border Force Act 2015; biosecurity from the Biosecurity Act 2015, which runs through two
 *      other portfolios entirely. A statute is a body's own primary source for what that body IS,
 *      which is how Canada established the division no agency page stated.
 *   2. The union dimension. Australia is in no customs union, travel area or shared external-border
 *      regime; the module says so. The trans-Tasman arrangement was not researched and the page
 *      says that too.
 *   3. No body described from another body's page. Held per source, and trivially here: nothing
 *      either agency says about itself is used anywhere.
 *   4. Any body that cannot be read is named as unread. The shells are named. The Customs,
 *      Migration and Maritime Powers Acts are named as NOT READ — the Force's Act names them as
 *      the source of its powers, and what those powers are is not established. The two Directors
 *      under the Biosecurity Act are named as not established, because ss. 540 and 544 fall
 *      outside the part of the document fetched.
 */
/*
 * ---------------------------------------------------------------------------
 * GERMANY, THE FIRST WITH A UNION LAYER — AND FRANCE, WHICH FAILED CONDITION 1
 * ---------------------------------------------------------------------------
 * Both were researched as candidates and only one is published, because the gate is about evidence
 * rather than about how interesting a country is.
 *
 *   1. Every body states its own role from its own primary source. The Bundespolizei from §§ 1, 2
 *      and 6 BPolG; the customs administration from § 1 ZollVG and, for the border-police tasks it
 *      exercises, from § 1 BPolZollV; the Ausländerbehörden from § 71 AufenthG. Four bodies, four
 *      constituting texts, none described from another's account.
 *   2. The union dimension, established from BOTH directions. Regulation (EU) 2016/399 and
 *      Regulation (EU) No 952/2013 were resolved in Wave 97 through Cellar metadata — and the
 *      German statutes cite them BY NUMBER: § 71(3)(1a) AufenthG identifies an internal border
 *      "im Sinne des Artikels 2 Nummer 1 der Verordnung (EU) 2016/399", and § 1(1) ZollVG defines
 *      the Union Customs Code as "die Verordnung (EU) Nr. 952/2013". The layer is not inferred.
 *   3. No body described from another body's page. Held by the guard below, per source.
 *   4. Everything unread is named: the BPolZollV annex listing the crossing points, which Länder
 *      use the § 2(1) carve-out, the BAMF, Land police, and the Zollkriminalamt.
 *
 * FRANCE WAS DECLINED ON CONDITION 1, and the reason is access rather than judgement. The body
 * that performs border checks is within the Police nationale, and every route to it refused an
 * automated request: police-nationale.interieur.gouv.fr and interieur.gouv.fr both answer HTTP
 * 403, and the statutory route is closed too — legifrance.gouv.fr answers 403 at its own root, on
 * its code pages, and on its API. Testing the HOST ROOT is what distinguishes this from a wrong
 * path; the root refuses. douane.gouv.fr serves and ofpra.gouv.fr serves, but condition 3 forbids
 * describing the border police from the customs administration's pages, so a French module would
 * have described the border with its principal body missing. No bot protection was bypassed.
 */
/*
 * ---------------------------------------------------------------------------
 * THE NETHERLANDS, WHERE ONE STATUTE ROUTES TO ANOTHER — AND FOUR CANDIDATES THAT DID NOT
 * ---------------------------------------------------------------------------
 *   1. Every body states its own role from its own primary source. The Koninklijke Marechaussee
 *      from article 4(1) Politiewet 2012; the officials charged with border control, and the
 *      separate and wider list charged with supervision of aliens, from articles 46 and 47
 *      Vreemdelingenwet 2000; the customs authorities from articles 1:2 and 1:3 Algemene
 *      douanewet. Three statutes, three authorities, none described from another's account.
 *   2. The union dimension, established from BOTH directions and more tightly than anywhere else
 *      in this comparison. The Dutch Acts cite the Union instruments by number — "Verordening
 *      (EU) nr. 952/2013" in article 1:3(a) Adw, "Verordening (EU) 2016/399" in the Vw
 *      definitions — and article 46(3) Vw goes further, DESIGNATING its own officials as "de in
 *      artikel 2, onder 14, van de Schengengrenscode bedoelde grenswachters".
 *   3. No body described from another body's page. Held by the guard below, per source.
 *   4. Everything unread is named: the maritime arrangement for the European Netherlands, the
 *      sanitary and phytosanitary function, the grenslogies regime, the IND, and the reason the
 *      port of Rotterdam is charged to a regional police unit.
 *
 * THE ROUTING IS WHY THREE STATUTES APPEAR AND NOT ONE. The Police Act does not contain the word
 * "grensbewaking"; article 4(1)(f) routes the border function through the Vreemdelingenwet 2000
 * instead. A module built on the Police Act alone would have named the right body and established
 * nothing about the task, which is condition 1 failing quietly rather than loudly.
 *
 * FOUR CANDIDATES WERE RESEARCHED AND NOT PUBLISHED, on access rather than on judgement:
 *   - AUSTRIA. ris.bka.gv.at answers HTTP 503 at its own root and at /Bundesrecht/. The host
 *     root is what distinguishes an outage from a wrong path, and the root is down.
 *   - BELGIUM. The consolidated-legislation service answers HTTP 500 and politie.be answers 403.
 *   - ITALY and SPAIN are the two that did NOT fail. Normattiva serves legge 121/1981 through its
 *     official URN resolver, and the BOE serves its consolidated texts. Both are reachable, and
 *     neither was carried far enough to satisfy condition 1 for a whole border within this wave —
 *     the customs, maritime and immigration allocations were not read. They are recorded here as
 *     REACHABLE AND UNFINISHED rather than as refused, because the distinction is the difference
 *     between a limit of access and a limit of work.
 *
 * FRANCE was re-checked once and still refuses: legifrance.gouv.fr, interieur.gouv.fr and
 * police-nationale.interieur.gouv.fr all answer HTTP 403 at their own roots. No bot protection
 * was bypassed for any candidate.
 */
/*
 * ---------------------------------------------------------------------------
 * SPAIN, WHERE ONE STATUTE DOES ALL OF IT — AND ITALY, STILL UNFINISHED
 * ---------------------------------------------------------------------------
 *   1. Every body states its own role from its own primary source. Both State security forces are
 *      constituted by article 9 of the Ley Orgánica 2/1986 and given their border functions by
 *      article 12 of the same Act. One statute, two bodies, no agency page used for either.
 *   2. The union dimension, established from both directions and through a DIFFERENT instrument
 *      from the German and Dutch links: the Ley Orgánica 4/2000 cites the "Convenio de aplicación
 *      del Acuerdo de Schengen de 14 de junio de 1990" by name and date rather than Regulation
 *      (EU) 2016/399, and the Union Customs Code excludes Ceuta and Melilla from the customs
 *      territory in its own words.
 *   3. No body described from another body's page. Held by the guard below, per source.
 *   4. Everything unread is named: the customs administration, the maritime arrangement beyond the
 *      coast, sanitary control, what follows from the Ceuta and Melilla exclusion, and whether the
 *      autonomous-community forces have any border function.
 *
 * ITALY WAS RESEARCHED AGAIN AND IS STILL NOT PUBLISHABLE, on evidence rather than on access. Its
 * constituting statute — legge 121/1981 — is served as a PDF, which the monitor reads as binary and
 * which therefore cannot carry a text evidence scope. The Polizia di Stato's own site assembles its
 * navigation in the browser and exposes no path to the frontier police to a direct request, so the
 * body that performs border checks cannot be described from its own page. The customs agency and
 * the Guardia di Finanza both serve, and describing an Italian border from those two while its
 * principal body was missing is precisely what condition 3 forbids. The candidate stays REACHABLE
 * AND UNFINISHED rather than refused.
 */
/*
 * ---------------------------------------------------------------------------
 * ITALY, AND WHY IT PASSED ON THE THIRD ATTEMPT
 * ---------------------------------------------------------------------------
 * Twice declined, both times on condition 1 and both times for the same reason: the principal
 * body could not be read. The Polizia di Stato assembles its navigation in the browser and
 * exposes no path to the frontier police, so the earlier attempts reached the customs agency and
 * the Guardia di Finanza and stopped — building an Italian border from those two with its
 * principal body missing is exactly what condition 3 forbids.
 *
 * What changed is the ROUTE, not the persistence. Italy was read from consolidated primary law on
 * the state portal of law in force, reached through each act's own NIR URN, instead of from any
 * agency's website.
 *
 *   1. Every body states its own role, from the statute that constitutes it. The border-police
 *      authority from legge 189/2002 art. 35, which establishes it inside the Department of
 *      Public Security and says what it is for. The customs agency from d.lgs. 300/1999 artt. 61
 *      and 63 — its legal personality and its competence. The Guardia di Finanza from d.lgs.
 *      68/2001 art. 2, which names frontier duties among its own functions. The coordinating
 *      duties from d.lgs. 286/1998 art. 11, and the powers at sea from art. 12.
 *   2. The union dimension, cited inside the Italian statutes themselves on both sides of the
 *      border: the Schengen Agreement by ratifying statute for persons, the Union treaties and
 *      Union own resources for goods.
 *   3. No body described from another body's page. Every one is described from primary law, which
 *      is a stronger form of the same rule.
 *   4. Nothing material left unread, with two limits recorded rather than papered over: the
 *      interministerial decree governing naval intervention was not read, so no maritime body is
 *      named; and nothing read names a border control post, so the biosecurity answer allocates a
 *      function between ministries without reaching any crossing.
 *
 * The two questions the comparison's frame fits worst — maritime and between-ports — are carried
 * in the row's asymmetry note rather than forced into a yes or a no.
 *
 * Poland — PASSES (Wave 142). Condition 1: the Border Guard from its consolidated Act and its own
 * headquarters page; customs from the KAS Act and the administration's own page; immigration from
 * the Act on Foreigners and the Office for Foreigners' own page; veterinary border control from the
 * Veterinary Inspection Act. Condition 2: the Border Guard Act and the Act on Foreigners both cite
 * Union law. Conditions 3 and 4: no body is described from another's page; plant-health and
 * sanitary control are named as not researched.
 *
 * Finland — PASSES (Wave 142), and the way it passes is worth recording. The Border Guard's,
 * Customs' and the Immigration Service's own sites all refused an automated request, so condition 1
 * is met from each body's own STATUTE, read in Finlex's consolidated texts — which is what the
 * condition asks for, and which Wave 95 established as sufficient for Australia. The module says
 * the agencies' own accounts were not read.
 *
 * Sweden — PASSES (Wave 143), with no border body at all: the Aliens Act gives checks on persons to
 * the Police Authority and obliges Customs and the Coast Guard to help. Each of the four is read from
 * its own instrument or page, and the two biosecurity authorities from their own pages.
 *
 * Austria — PASSES (Wave 143), and it was a declared absentee: the legal-information system answered
 * a server error throughout an earlier reading. It answers now. The Border Control Act gives border
 * control to the Land police directorates; customs, asylum, residence and animal and plant health are
 * each read from their own statutes. The country is landlocked and the maritime answer says so.
 *
 * Belgium — PASSES (Wave 150), the second former absentee to do so. The consolidated-legislation
 * service that had answered a server error serves again, and the federal police (the 1998 and 1992
 * Acts and the 2006 royal decree), the customs administration (the 1977 Act and its own page), the
 * Immigration Office (the 1980 Act and its own page) and the food-safety agency (its own page) are
 * each read from their own source. The federal police's portal still refuses, and the page says the
 * police are described from the texts that constitute them. Who holds the land border between
 * crossings is not established, and the row says NOT RESEARCHED rather than guessing.
 *
 * Czechia — PASSES (Wave 154). The earlier attempt stopped because every statute could be read
 * only in an unofficial consolidation and the police and ministry pages were archive copies. The
 * official Collection of Laws serves its text through the document service its own pages load, so
 * the police, the alien police, the customs administration, the interior ministry and the two
 * agriculture bodies are each read from their own statute, and the alien police and customs from
 * current pages of their own. No archive page and no unofficial consolidation is cited.
 */
const COUNTRIES_MEETING_THE_GATE: readonly string[] = [
  'canada',
  'united-states',
  'australia',
  'germany',
  'netherlands',
  'spain',
  'italy',
  'poland',
  'finland',
  'sweden',
  'austria',
  'belgium',
  'czechia',
];

describe('Wave 73 — the gate is a condition, not a prohibition', () => {
  it('routes a country border module only for a country that meets the gate', () => {
    /*
     * The Wave 63 guard said: no such route, ever. This says: no such route EXCEPT for a country
     * on the list above, which is currently empty and so behaves identically today. The
     * difference is that this one can be satisfied, and satisfying it requires adding a country
     * to a list whose entry condition is written down.
     */
    const routed = PUBLIC_ROUTE_PATHS.filter((p) =>
      /^\/countries\/[^/]+\/(border|customs|immigration)/.test(p),
    );
    const allowed = COUNTRIES_MEETING_THE_GATE.map((c) => `/countries/${c}/border-and-customs`);
    for (const path of routed) {
      expect(
        allowed,
        `${path} is routed, and its country has not been recorded as meeting the gate`,
      ).toContain(path);
    }
  });

  it('every country on the list can actually satisfy the gate it claims to', () => {
    /*
     * The list is not self-certifying. A country added to it must have a published module, and
     * that module must cite more than one body's own source — because the specific failure the
     * gate exists to prevent is describing a whole border from one agency's page.
     */
    for (const slug of COUNTRIES_MEETING_THE_GATE) {
      const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === slug);
      expect(dossier, `${slug} is on the gate list but has no dossier`).toBeDefined();
      const borderModule = dossier!.modules.find((m) => m.moduleId === 'border-and-customs');
      expect(borderModule?.status, `${slug} is on the gate list with no published module`).toBe(
        'published',
      );
      const sources = borderModule!.sources
        .map((id) => getSource(id))
        .filter((s) => s !== undefined);

      /*
       * WAVE 95 — the proxy was measuring the wrong thing, and Australia is what showed it.
       *
       * This counted distinct PUBLISHERS, which works while the sources are agency pages, because
       * there the publisher IS the body. Australia's border is described from two Acts, both
       * served by the Federal Register of Legislation — one publisher, two entirely different
       * authorities, one of which (the Biosecurity Act) runs through portfolios the border force
       * has no part in. The old count would have refused that while accepting two pages from one
       * department's website, which is the arrangement the condition exists to refuse.
       *
       * So the key is the AUTHORITY rather than the host: a statute is its own authority and is
       * counted by title; anything else is counted by publisher. "One agency's account of the
       * whole border" still fails, which is the rule this was always standing in for.
       */
      const authorities = new Set(
        sources.map((s) => (s!.type === 'legislation' ? s!.title : s!.publisher)),
      );
      expect(
        authorities.size,
        `${slug} describes its whole border from fewer than two bodies' own sources`,
      ).toBeGreaterThan(1);
    }
  });

  it('every deferred module still states why it is deferred', () => {
    /*
     * The gate is derived from these reasons. If a module were deferred with the reason removed,
     * the gate would have lost its basis and the module would be merely unwritten.
     */
    for (const dossier of COUNTRY_DOSSIERS) {
      const borderModule = dossier.modules.find((m) => m.moduleId === 'border-and-customs');
      if (!borderModule || borderModule.status === 'published') continue;
      const reason = (borderModule as { deferredReason?: string }).deferredReason ?? '';
      expect(
        reason.length,
        `${dossier.slug} defers its border module without saying why`,
      ).toBeGreaterThan(80);
      /*
       * What is actually universal across all thirty-two, checked rather than assumed. An
       * earlier version of this guard looked for France's phrasing — "division of competence" —
       * and eight dossiers failed it while saying the same thing in their own words. The common
       * fact is that each reason NAMES MORE THAN ONE BODY at that border: a customs
       * administration and a border police, or an immigration service and a coast guard. That
       * multiplicity is the whole basis of the gate, and a reason that named one body would have
       * lost it.
       */
      expect(
        reason.split(/,| and | alongside /).length,
        `${dossier.slug} defers its border module without naming the bodies that share the border`,
      ).toBeGreaterThan(2);
    }
  });
});

describe('Wave 73 — the record keeps the gate and the attempts', () => {
  it('states all four conditions', () => {
    const text = prose();
    for (const condition of [
      /Every body at that border states its own role/,
      /The union dimension is established where one exists/,
      /No body is described from another body's page/,
      /Any body that cannot be read is named as unread/,
    ]) {
      expect(text, `a gate condition is gone: ${condition}`).toMatch(condition);
    }
  });

  it('records that each candidate was tried, and why each failed', () => {
    /*
     * The load-bearing half. A gate nobody has attempted is a ban with better manners, so the
     * record of the attempt matters more than the record of the rule.
     */
    const text = prose();
    expect(text, 'the United States attempt is gone').toMatch(
      /United States — FAILS condition 1/,
    );
    expect(text, 'the Canada attempt is gone').toMatch(/Canada — FAILS condition 1/);
    expect(text, 'the New Zealand attempt is gone').toMatch(
      /New Zealand — FAILS condition 4, and this wave tried/,
    );
    expect(text, 'the biosecurity wall is no longer recorded').toMatch(
      /answers an automated request with an Incapsula interstitial/,
    );
    expect(text, 'the refusal to bypass the wall is gone').toMatch(
      /No bot protection was bypassed/,
    );
  });

  it('keeps the correction to the plan that called this a contradiction', () => {
    /*
     * The plan said one of the two must be wrong. Neither was. Deleting that leaves a wave whose
     * premise looks sound, and the next person re-derives the same false conflict.
     */
    const text = prose();
    expect(text, 'the correction is gone').toMatch(/That was wrong, and the mistake was mine/);
    expect(text, 'the reason there was no conflict is gone').toMatch(
      /a draft module produces \*\*no route\*\*/,
    );
  });

  it('states what would change the verdict for each candidate', () => {
    /*
     * Matched by TITLE, not by number. This pinned "## 5." and broke the moment the document
     * gained a section above it — an edit that added the record of Canada passing the gate and
     * touched nothing this guard cares about. A guard that fails on a neighbour's change reports
     * the wrong thing, and the next person to see it will renumber the heading to make it pass.
     */
    expect(prose(), 'the route back is gone').toMatch(/## \d+\. What would change it/);
  });
});
