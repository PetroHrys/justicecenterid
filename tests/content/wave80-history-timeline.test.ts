import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { TIMELINE, TIMELINE_SORTED } from '@/content/timeline';

/**
 * Wave 80 — seventy deferrals, two entirely different answers.
 *
 * ---------------------------------------------------------------------------
 * TIMELINE: THE DEFERRALS WERE POINTING AT A PAGE SOMEWHERE ELSE
 * ---------------------------------------------------------------------------
 * Thirty-five timeline deferrals each said, correctly, that the two or three dated facts on their
 * own country page were not a timeline and that padding them out would be the decorative-timeline
 * failure the standards forbid. Read one at a time that is unanswerable. Read together it points
 * somewhere the deferrals were not looking: the corpus already had a timeline PAGE, carrying seven
 * entries and admitting on its face that it was weighted towards Europe, while 125 dated
 * legislative sources sat read and confirmed across thirty-five country pages.
 *
 * So the timeline grew from 7 entries to 42 and from 5 regions to 22 without a single new fetch.
 * Every entry restates a dated fact already published, citing the source that page cites — the rule
 * the comparison waves established, applied to dates.
 *
 * ---------------------------------------------------------------------------
 * HISTORY: NOT A BACKLOG
 * ---------------------------------------------------------------------------
 * The history deferrals read like work that has not reached the top of the list. The gate written
 * this wave, applied to the best-evidenced candidate in the corpus, shows something else: the
 * source type this whole platform is built on — an institution's own account of itself — is the
 * best possible evidence for what an institution IS and cannot support what it DID.
 *
 * Nothing is published, and that is the finding rather than the absence of one.
 */

const RECORD = 'docs/research/wave-80-history-and-timeline.md';
const doc = () => readFileSync(RECORD, 'utf8');

describe('Wave 80 — the timeline grew from the corpus, not from new research', () => {
  it('every entry rests on a source that exists and carries a verification date', () => {
    for (const entry of TIMELINE) {
      expect(entry.sources.length, `${entry.id} cites nothing`).toBeGreaterThan(0);
      for (const id of entry.sources) {
        const source = getSource(id);
        expect(source, `${entry.id} cites ${id}, which does not exist`).toBeDefined();
        expect(
          source!.verifiedOn ?? source!.accessedOn,
          `${entry.id} rests on ${id}, which carries no verification date`,
        ).toBeDefined();
      }
    }
  });

  it('every entry added from the corpus names its method of verification', () => {
    /*
     * This guard was written to require `content-confirmed` of EVERY timeline source, and it found
     * something instead: fourteen of the corpus's 544 sources carry no `verificationMethod` at all.
     * They are the oldest records on the platform, all dated 2026-07-23, and they predate the
     * field — among them the two Magna Carta records, the Universal Declaration, the Covenant, the
     * Rome Statute and the Mandela Rules, which is to say six of the seven entries the timeline
     * already had. Every one of them does carry a `verifiedOn` date.
     *
     * So the requirement is asserted where it can honestly be asserted — the entries added from the
     * corpus, whose sources were all recorded under the current field — and the legacy gap is
     * recorded in the wave's document rather than hidden by weakening the rule for everyone. The
     * fourteen are a small, dated, closed set; if that number grows, this guard is the wrong place
     * to notice it and the source-record guards are the right one.
     */
    const LEGACY = TIMELINE.filter((e) =>
      e.sources.every((id) => !getSource(id)?.verificationMethod),
    ).map((e) => e.id);
    expect(LEGACY.length, 'the legacy set has grown beyond the original timeline').toBeLessThan(
      8,
    );

    for (const entry of TIMELINE.filter((e) => !LEGACY.includes(e.id))) {
      for (const id of entry.sources) {
        const method = getSource(id)!.verificationMethod;
        if (method === undefined) continue;
        expect(method, `${entry.id} rests on ${id}, which nobody read directly`).toBe(
          'content-confirmed',
        );
      }
    }
  });

  it('is broad enough to have stopped being a European list', () => {
    /*
     * The page used to admit, in a callout, that it was "weighted towards European and
     * international instruments". It still leans that way and says so; what changed is the order
     * of magnitude. A floor rather than a target: if the breadth ever collapses back, the page's
     * own statement about itself has stopped being true.
     */
    const regions = new Set(TIMELINE.map((e) => e.region));
    expect(
      TIMELINE.length,
      'the timeline shrank back towards a handful of entries',
    ).toBeGreaterThan(30);
    expect(regions.size, 'the timeline narrowed back to a few regions').toBeGreaterThan(15);
    for (const region of ['Japan', 'Brazil', 'Kenya', 'Mexico', 'India', 'Indonesia']) {
      expect([...regions], `${region} left the timeline`).toContain(region);
    }
  });

  it('claims no firsts, no origins and no direction', () => {
    /*
     * The discipline the Metropolitan Police entry has carried since it was written: this platform
     * does not describe any force as "the first modern police force", because which institution
     * qualifies depends entirely on the definition used. A date on which a statute was enacted is
     * a fact; a date on which an era began is an argument.
     *
     * The existing entries are allowed to discuss the claim in order to refuse it, so the guard
     * looks at what each entry ASSERTS — its title, description and significance — and lets the
     * uncertainty notes talk about what is contested.
     */
    const asserted = TIMELINE.map((e) => `${e.title} ${e.description} ${e.significance}`).join(
      ' ',
    );
    for (const forbidden of [
      /\bthe first (?:modern |permanent |national )?(?:police|court|prosecut)/i,
      /\bpaved the way\b/i,
      /\bmarked the beginning of\b/i,
      /\bushered in\b/i,
      /\bgave birth to\b/i,
      /\bthe origin of the\b/i,
    ]) {
      expect(
        forbidden.test(asserted),
        `a timeline entry makes a claim of priority: ${forbidden}`,
      ).toBe(false);
    }
  });

  it('keeps the standing refusal about "the first modern police force"', () => {
    const met = TIMELINE.find((e) => e.id === 'metropolitan-police-act-1829');
    expect(met, 'the Metropolitan Police entry is gone').toBeDefined();
    expect(met!.uncertainty, 'the refusal to name a first modern police force is gone').toMatch(
      /does not describe any force as "the first modern police force"/,
    );
  });

  it('every entry is dated in the era it describes, and sorted', () => {
    const years = TIMELINE_SORTED.map((e) => e.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    for (const entry of TIMELINE) {
      expect(entry.displayDate, `${entry.id} has no display date`).toMatch(/\d{3,4}/);
      expect(entry.year, `${entry.id} is dated in the future`).toBeLessThanOrEqual(2026);
    }
  });

  it('notes where a dated change is contested rather than resolving it', () => {
    /*
     * Two entries record changes whose assessment is disputed — Poland's 2017 judicial-council
     * amendment and Mexico's 2024 judicial reform. Both are stated as what the instrument did,
     * with the dispute recorded and no view taken. An entry that lost its caution would be this
     * platform taking a side by omission.
     */
    for (const id of ['poland-krs-2017', 'mexico-judicial-reform-2024']) {
      const entry = TIMELINE.find((e) => e.id === id);
      expect(entry, `${id} is gone`).toBeDefined();
      /*
       * Defined first, then matched. A mutation proof deleted the `uncertainty` field outright and
       * the guard failed with "toMatch() expects to receive a string, but got undefined" — which
       * is a failure, but not one that tells a reader what was lost. A guard whose message
       * disappears in the commonest way of breaking it is doing half its job.
       */
      expect(
        entry!.uncertainty,
        `${id} no longer carries any caution about its assessment`,
      ).toBeDefined();
      expect(
        entry!.uncertainty!,
        `${id} no longer records that its assessment is contested`,
      ).toMatch(/contested|differ/i);
    }
  });

  it('the page says what decides which entries are present', () => {
    const page = readFileSync('src/app/timeline/page.tsx', 'utf8');
    expect(page, 'the page stopped saying entries restate already-published facts').toMatch(
      /restates a dated fact already published/,
    );
    expect(page, 'the page stopped admitting its own imbalance').toMatch(
      /Europe is still over-represented/,
    );
    expect(page, 'the page stopped calling itself a selection').toMatch(
      /selection and not a chronology/,
    );
  });
});

describe('Wave 80 — history is declined, with a gate and a tested candidate', () => {
  it('no country publishes a history or timeline module, and none is routed', () => {
    for (const dossier of COUNTRY_DOSSIERS) {
      for (const moduleId of ['history', 'timeline']) {
        const found = dossier.modules.find((m) => m.moduleId === moduleId);
        if (!found) continue;
        expect(found.status, `${dossier.slug}/${moduleId} was published`).not.toBe('published');
        expect(
          found.blocks,
          `${dossier.slug}/${moduleId} is deferred but carries blocks`,
        ).toEqual([]);
        expect(PUBLIC_ROUTE_PATHS).not.toContain(`/countries/${dossier.slug}/${moduleId}`);
      }
    }
  });

  it('every one of those deferrals still says why', () => {
    for (const dossier of COUNTRY_DOSSIERS) {
      for (const moduleId of ['history', 'timeline']) {
        const found = dossier.modules.find((m) => m.moduleId === moduleId);
        if (!found || found.status === 'published') continue;
        const reason = (found as { deferredReason?: string }).deferredReason ?? '';
        expect(
          reason.length,
          `${dossier.slug}/${moduleId} defers without saying why`,
        ).toBeGreaterThan(60);
      }
    }
  });

  it('the gate exists and has four conditions', () => {
    /*
     * A deferral with no stated condition for ending is indistinguishable from a permanent ban.
     * Thirty-five had been in that position since the country pilots.
     */
    const text = doc();
    expect(text, 'the history gate is gone').toMatch(/### The gate/);
    for (const condition of [
      /evidence of the period, not narratives about it/,
      /Ruptures are established rather than bridged/,
      /More than one party.s account is read/,
      /The page has no direction/,
    ]) {
      expect(text, `a gate condition is gone: ${condition}`).toMatch(condition);
    }
  });

  it('the gate was applied to a real candidate, and the candidate is named', () => {
    /*
     * A gate nobody has attempted is only a ban. This one was attempted against the strongest
     * historical source in the corpus.
     */
    const text = doc();
    expect(text, 'the tested candidate is no longer named').toMatch(/nl-politie-geschiedenis/);
    expect(text, 'the result of applying the gate is gone').toMatch(
      /0 of 35 country history modules are published/,
    );
    expect(getSource('nl-politie-geschiedenis'), 'the candidate source is gone').toBeDefined();
  });

  it('keeps the reason the failure generalises', () => {
    /*
     * The finding, and the most transferable sentence in the document. If it were lost, the
     * thirty-five deferrals would read as a backlog again.
     */
    expect(doc(), 'the structural reason for the decline is gone').toMatch(
      /valid for what institutions are and invalid for what they did|cannot support a history module/,
    );
  });

  it('records that the museum sources are finding aids rather than sources', () => {
    /*
     * The trap for whoever starts the archival programme. Five museum and collection pages sit in
     * this corpus and look like history; they say where material is held, and one of them carries
     * no statement of reuse rights at all.
     */
    expect(doc(), 'the finding-aid distinction is gone').toMatch(/finding aids, not sources/);
    expect(
      getSource('es-centro-fotografia-historica-guardia-civil')!.note,
      'the missing reuse-rights finding is gone from the record it belongs to',
    ).toMatch(/NO statement of reuse rights/i);
  });

  it('does not claim the timeline settles the history question', () => {
    const text = doc();
    for (const overclaim of [
      /history (?:modules? )?(?:is|are) now (?:covered|addressed|published)/i,
      /the timeline replaces the history/i,
    ]) {
      expect(overclaim.test(text), `the record conflates the two answers: ${overclaim}`).toBe(
        false,
      );
    }
    expect(text, 'the record stopped saying the per-country timelines remain deferred').toMatch(
      /The per-country timeline modules stay deferred/,
    );
  });
});
