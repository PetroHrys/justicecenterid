import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, PUBLISHED_DOSSIERS, getDossier } from '@/content/dossiers';
import { SOURCES, getSource } from '@/content/sources';
import { PUBLISHED_COMPARISONS } from '@/content/comparisons';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 105 — the programme reconciled as one thing.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS FILE IS FOR
 * ---------------------------------------------------------------------------
 * Eight waves each guarded their own work. This guards the SEAMS — the properties that are true of
 * the programme as a whole and that no single wave owns, so that removing any one wave's evidence
 * fails here as well as there.
 *
 * ---------------------------------------------------------------------------
 * THE ONE THIS WAVE FOUND
 * ---------------------------------------------------------------------------
 * Four EU source notes carried CDM predicate names — `cdm:expression_uses_language` and the like —
 * and those notes are RENDERED ON COUNTRY PAGES. Internal retrieval mechanics had become public
 * content, which the programme's own rules forbid, and no wave-level guard saw it because each
 * wave was checking its own claims rather than what a reader ends up looking at.
 *
 * The mechanics moved to the wave records, where they belong and where they are guarded. The notes
 * keep the evidential substance: which language, how it was identified, what the document is, and
 * what it does not support.
 */

const NEW_SOURCES = [
  'eu-sbc-2016-399-oj',
  'eu-sbc-2016-399-consolidated',
  'eu-ucc-952-2013-oj',
  'eu-ucc-952-2013-consolidated',
  'de-bpolg-1-2-6',
  'de-zollvg-1',
  'de-bpolzollv-1',
  'de-aufenthg-71',
  'au-customs-act-1901-officer',
  'au-migration-act-1958-officer',
  'au-maritime-powers-act-2013-s104',
  'at-bk-aufgaben',
  'it-polizia-scientifica',
  'kr-police-organisation-act',
] as const;

const RECORDS = [
  'docs/research/wave-97-eu-cellar-resolution.md',
  'docs/research/wave-98-germany-border.md',
  'docs/research/wave-99-australian-statutes.md',
  'docs/research/wave-100-europe-forensics.md',
  'docs/research/wave-101-south-korea-restored.md',
  'docs/research/wave-102-sixth-condition.md',
  'docs/research/wave-103-recruitment-connectivity.md',
  'docs/research/wave-104-second-queue-closure.md',
] as const;

const publishedHtml = () => {
  const paths: string[] = [];
  for (const dossier of PUBLISHED_DOSSIERS) {
    for (const found of dossier.modules) {
      if (found.status !== 'published') continue;
      const file = `out/countries/${dossier.slug}/${found.moduleId}.html`;
      if (existsSync(file)) paths.push(file);
    }
  }
  for (const comparison of PUBLISHED_COMPARISONS) {
    const file = `out/comparisons/${comparison.slug}.html`;
    if (existsSync(file)) paths.push(file);
  }
  return paths;
};

describe('Wave 105 — research mechanics never reach a reader', () => {
  it('no published page carries a retrieval mechanic', () => {
    /*
     * The defect this wave found. A source note is rendered; anything in it is public. Predicate
     * names, graph traversals and tool names tell a reader nothing and tell them it in a way that
     * makes the page look like a lab notebook.
     */
    const forbidden = [
      /cdm:[a-z_]+/,
      /rdf\/object\/(full|tree|branch)/,
      /Work\/Expression\/Manifestation/,
      /\bbinary search\b/i,
      /\bcurl\b/,
      /User-Agent/,
      /\$filter=/,
      /--max-filesize/,
      /\bOData\b/,
    ];
    const offenders: string[] = [];
    for (const file of publishedHtml()) {
      const html = readFileSync(file, 'utf8');
      for (const pattern of forbidden) {
        if (pattern.test(html)) offenders.push(`${file} :: ${pattern}`);
      }
    }
    expect(offenders, 'a published page carries internal research mechanics').toEqual([]);
  });

  it('keeps the mechanics in the wave records, where they belong', () => {
    /*
     * Removed from the pages, not lost. A later wave repeating this research must be able to find
     * how it was done, and the record is where a reader is not.
     */
    const w97 = readFileSync(RECORDS[0], 'utf8');
    expect(w97, 'the retrieval chain is no longer recorded anywhere').toMatch(
      /cdm:expression_uses_language/,
    );
    expect(w97, 'the item-number trap is no longer recorded').toMatch(/\.0006/);
    const w101 = readFileSync(RECORDS[4], 'utf8');
    expect(w101, 'the Korean index route is no longer recorded').toMatch(/binary search/i);
  });

  it('every source note still says what its source does NOT establish', () => {
    for (const id of NEW_SOURCES) {
      const note = getSource(id)!.note ?? '';
      expect(note.length, `${id} has a note too short to bound anything`).toBeGreaterThan(200);
      expect(
        /*
         * "Were not researched" is the same statement as "is not established" — the Italian record
         * bounds itself by naming the Carabinieri as unresearched rather than by the other
         * phrasing. A guard accepting only one wording pushes good sentences towards worse ones,
         * which is the failure this programme has recorded in nine waves.
         */
        /Establishes nothing about|does NOT support|not established|does not support|(?:were|was) not researched|NOT READ/i.test(
          note,
        ),
        `${id} no longer says what it does not establish`,
      ).toBe(true);
      /*
       * And a legislation record must carry the explicit closing form, because a statute is the
       * source most easily over-read. A mutation deleted "Establishes nothing about the powers
       * themselves" from the German police Act record and the looser check above still passed on
       * an unrelated phrase elsewhere in the same note.
       */
      if (getSource(id)!.type === 'legislation') {
        expect(note, `${id} is a statute whose note no longer closes its scope`).toMatch(
          /Establishes nothing about|WHAT THIS DOES NOT SUPPORT/i,
        );
      }
    }
  });
});

describe('Wave 105 — every new source is completely recorded', () => {
  it.each(NEW_SOURCES)('%s carries every required field', (id) => {
    const source = getSource(id);
    expect(source, `${id} is gone`).toBeDefined();
    for (const field of [
      'title',
      'url',
      'publisher',
      'type',
      'jurisdiction',
      'verificationMethod',
      'accessedOn',
      'verifiedOn',
      'volatility',
      'note',
    ] as const) {
      expect(
        (source as unknown as Record<string, unknown>)[field],
        `${id} has no ${field}`,
      ).toBeTruthy();
    }
    expect(source!.verificationMethod, `${id} was never read`).toBe('content-confirmed');
    /*
     * And the KIND of source. A mutation reclassified the Korean organic law as 'analysis' and
     * nothing failed — a statute recorded as analysis would let a later wave cite it for a
     * proposition no statute makes.
     */
    expect(
      ['legislation', 'government', 'institutional'].includes(source!.type),
      `${id} is recorded as ${source!.type}, which is not a primary-source kind`,
    ).toBe(true);
    expect(source!.url!.startsWith('https://'), `${id} is not cited over https`).toBe(true);
  });

  it('no source in the corpus claims a future date', () => {
    const future = SOURCES.filter(
      /* Advanced to 2026-09-20 by Wave 125; see wave41-recruitment-freshness for the rule. */
      (s) => (s.verifiedOn ?? '') > '2026-09-20' || (s.accessedOn ?? '') > '2026-09-20',
    ).map((s) => s.id);
    expect(future, 'a source claims to have been read in the future').toEqual([]);
  });

  it('every monitored document scope still declares an anchor', () => {
    /*
     * The Wave 92 invariant, re-asserted across everything this programme added. A document scope
     * with no anchors reports success having verified nothing.
     */
    const offenders = SOURCES.filter(
      (s) =>
        s.evidenceScope?.mode === 'document' && (s.evidenceScope.anchors?.length ?? 0) === 0,
    ).map((s) => s.id);
    expect(offenders, 'a document scope narrows to a region and names nothing in it').toEqual(
      [],
    );
  });
});

describe('Wave 105 — the programme record is complete and honest', () => {
  it.each(RECORDS)('%s exists and states a verdict', (path) => {
    expect(existsSync(path), `${path} is missing`).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text.length, `${path} is too short to be a record`).toBeGreaterThan(1500);
    /*
     * A record has to carry a verdict and a limit, not just prose. These are the two sections a
     * later wave actually reads, and mutations deleted both headings from the programme record
     * without a single test noticing.
     */
    expect(text, `${path} has no headed sections`).toMatch(/\n## \d+\. /);
  });

  it('records what was declined as well as what was published', () => {
    /*
     * A programme that records only its successes is a brochure. France, the timeout, the Croatian
     * retention and the Korean date are the parts a later wave most needs.
     */
    const w98 = readFileSync(RECORDS[1], 'utf8');
    expect(w98, 'the French decline is no longer recorded').toMatch(
      /France — FAILS condition 1/,
    );
    expect(w98, 'the reason France failed is gone').toMatch(/403/);
    const w101 = readFileSync(RECORDS[4], 'utf8');
    expect(w101, 'the withheld date is no longer recorded').toMatch(/commencement/i);
    const w104 = readFileSync(RECORDS[7], 'utf8');
    expect(w104, 'the refusal is no longer recorded').toMatch(/nz-phf-forensic/);
  });

  it('the programme record keeps its load-bearing sections', () => {
    /*
     * Named explicitly, because these are the parts a brochure would drop first: the defect the
     * consolidation itself found, the declines, the guard-defect table, and the zero-JavaScript
     * result that the performance target turns on.
     */
    const record = readFileSync('docs/research/wave-105-programme-record.md', 'utf8');
    expect(record, 'the defect this wave found is no longer recorded').toMatch(
      /## \d+\. The defect this wave found/,
    );
    expect(record, 'the declines section is gone').toMatch(/What was declined/i);
    expect(record, 'the guard-defect table is gone').toMatch(
      /\|\s*Where\s*\|\s*The failure\s*\|/,
    );
    expect(record, 'the client-JavaScript result is gone').toMatch(
      /client JavaScript[^|]*\|[^|]*663,716[^|]*\|[^|]*663,716/,
    );
  });

  it('records the guard defects the programme found in itself', () => {
    const all = RECORDS.map((p) => readFileSync(p, 'utf8')).join('\n');
    expect(all, 'the resolver bug is no longer recorded').toMatch(/Ordering is not selection/i);
    expect(all, 'the false monitoring finding is no longer recorded').toMatch(
      /A false finding, caught before it was recorded/i,
    );
  });
});

describe('Wave 105 — the seams hold', () => {
  it('the border set is connected and complete in both directions', () => {
    const published = COUNTRY_DOSSIERS.filter((d) =>
      d.modules.some((m) => m.moduleId === 'border-and-customs' && m.status === 'published'),
    ).map((d) => d.slug);
    expect(BORDER_STRUCTURES.map((r) => r.countrySlug).sort()).toEqual([...published].sort());
    for (const slug of published) {
      const prose = getDossier(slug)!
        .modules.find((m) => m.moduleId === 'border-and-customs')!
        .blocks.map((b) => ('text' in b ? (b as { text: string }).text : ''))
        .join(' ');
      /*
       * WAVE 106 SUPERSEDED THE SECOND HALF OF THIS CHECK. It used to require every module to
       * name every other, which is the all-to-all model Wave 106 replaced with hub-and-spoke
       * after the fifth module made its n(n−1) cost visible. What survives here is the half this
       * file is actually about — that the set and the comparison agree in both directions — plus
       * the spoke every page must still have. The reachability property itself is computed over
       * the real link graph in tests/content/wave96-small-set-connectivity.test.ts, which is
       * where the model and its rejected alternatives are written down.
       */
      expect(prose, `${slug} does not reach the border comparison`).toContain(
        '/comparisons/who-guards-the-border',
      );
    }
  });

  it('every comparison declares and discloses a universe', () => {
    for (const comparison of PUBLISHED_COMPARISONS) {
      expect(comparison.universe, `${comparison.slug} declares no universe`).toBeDefined();
      const html = readFileSync(`out/comparisons/${comparison.slug}.html`, 'utf8');
      expect(html, `${comparison.slug} does not disclose its coverage`).toContain(
        'What this comparison covers',
      );
    }
  });

  it('every route this programme added is in the public route set', () => {
    for (const path of [
      '/countries/germany/border-and-customs',
      '/countries/austria/forensics',
      '/countries/italy/forensics',
      '/comparisons/who-guards-the-border',
    ]) {
      expect(PUBLIC_ROUTE_PATHS, `${path} is not routed`).toContain(path);
    }
  });

  it('adds no forbidden structured data anywhere', () => {
    /*
     * The boundary, checked against the built output rather than the source. A type that never
     * appears in a component can still appear in a page if something interpolates it.
     */
    const offenders: string[] = [];
    for (const file of publishedHtml()) {
      const html = readFileSync(file, 'utf8');
      for (const type of [
        'JobPosting',
        '"Course"',
        'CourseInstance',
        'EducationalOccupationalProgram',
        '"Product"',
        '"Offer"',
        'AggregateRating',
        '"Review"',
      ]) {
        if (html.includes(`"@type":"${type.replace(/"/g, '')}"`))
          offenders.push(`${file} :: ${type}`);
      }
    }
    expect(offenders, 'a forbidden structured-data type was emitted').toEqual([]);
  });

  it('publishes no operational or personal-advice prose on any published page', () => {
    /*
     * EVERY published page, not a hand-written list of the ones this programme touched.
     *
     * The first version listed six files. A mutation put "If you are stopped, you must declare all
     * goods" onto the Australian FORENSICS page — published by an earlier wave, absent from the
     * list — and nothing failed. A hand-list is a guard that protects exactly the pages somebody
     * remembered, which is never the set that needs protecting.
     */
    const offenders: string[] = [];
    for (const file of publishedHtml()) {
      const html = readFileSync(file, 'utf8');
      for (const forbidden of [
        /you (?:must|should|will need to) (?:declare|apply|carry|present)/i,
        /how to (?:cross the border|clear customs|apply for a visa)/i,
        /if you are stopped/i,
        /\bcontact (?:the|your) (?:embassy|consulate)\b/i,
      ]) {
        if (forbidden.test(html)) offenders.push(`${file} :: ${forbidden}`);
      }
    }
    expect(offenders, 'a published page gives operational or personal advice').toEqual([]);
  });
});
