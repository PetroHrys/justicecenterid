import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import {
  DEFAULT_SCOPE_MODE,
  EVIDENCE_SCOPE_REASON_KINDS,
  scopeIdentity,
} from '@/monitoring/surface';

/**
 * Wave 121 — where a monitoring decision is allowed to be written down.
 *
 * ---------------------------------------------------------------------------
 * THE CONFLICT THIS RESOLVES
 * ---------------------------------------------------------------------------
 * Two rules in this repository contradicted each other, and both were right.
 *
 * The observation-surface audit REQUIRED the literal string `<main>` in the note of any record
 * that observes a region other than the default one. Its reasoning was sound: a scope on the
 * whole document pulls navigation and chrome inside the compared region, that has to be argued
 * for, and matching /body/i alone is satisfied by ordinary prose — one note in this corpus
 * describes its subject as "the police's specialist body for developing methods". Naming the
 * element was the cheapest proof the author was writing about the REGION.
 *
 * The reader-surface rule FORBIDS exactly that. Notes are reader-facing: they render on
 * /sources, on country pages, in the feeds and in llms.txt. A DOM selector in one is a fragment
 * of this platform's internals printed in text written for people reading about police
 * organisations — and the audit was not merely permitting it, it was demanding it. Eight notes
 * carried `<main>`, reaching thirteen distinct public pages.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS CHOSEN, AND WHAT WAS REFUSED
 * ---------------------------------------------------------------------------
 * The rationale moved to `evidenceScopeReason`: a sibling of `evidenceScope`, monitoring
 * metadata, never rendered anywhere. Four other models were considered and rejected:
 *
 *   - Keeping it in the note. This is the defect, not a fix.
 *   - A hard-coded list of excused source ids. A list records that an exception exists and
 *     nothing about why, so the next reader cannot tell a real finding from a grandfathered one.
 *   - Inferring the reason from the mode alone. The mode is the DECISION; the reason is the
 *     EVIDENCE for it. Deriving one from the other asserts nothing.
 *   - Putting it inside `EvidenceScope`. This is the one worth stating in full, because it looks
 *     like the tidy option. `scopeIdentity` is `mode/version/anchors` and governs whether two
 *     observations are comparable at all. A field added inside the scope either joins that
 *     identity — in which case editing a sentence of prose silently invalidates every stored
 *     baseline for that source — or is deliberately excluded from it, which puts a field inside
 *     a value object that the value object's own identity ignores. The first breaks
 *     comparability; the second is a trap. A sibling field has neither problem, and the guard
 *     below proves the scope's identity is untouched.
 *
 * ---------------------------------------------------------------------------
 * WHY A KIND AND NOT ONLY PROSE
 * ---------------------------------------------------------------------------
 * Free text would have left the audit matching words again, which is this platform's most
 * repeated defect. A closed set forces a record to say WHICH pattern it actually met: a default
 * region served empty, or a default region that is populated while the cited claim renders
 * outside it. Those are different findings with different consequences, and an adjective cannot
 * stand in for either.
 */

const OUT = 'out';
const UNIT_SEPARATOR = '\u001F';

function walk(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, found);
    else found.push(path);
  }
  return found;
}

const REASONED = SOURCES.filter((s) => s.evidenceScopeReason);

/*
 * The needles are the rationale text ITSELF, not a word that resembles it. A guard that searched
 * for "empty" would pass on a build that printed the whole sentence.
 */
const NEEDLES = [
  'evidenceScopeReason',
  ...EVIDENCE_SCOPE_REASON_KINDS,
  ...REASONED.map((s) => s.evidenceScopeReason!.detail),
];

const leaksIn = (files: string[]) => {
  const offenders: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const needle of NEEDLES) {
      if (text.includes(needle)) offenders.push(`${file}: ${needle.slice(0, 60)}`);
    }
  }
  return offenders;
};

const ALL_FILES = walk(OUT);
const HTML = ALL_FILES.filter((f) => f.endsWith('.html'));
const PAYLOADS = ALL_FILES.filter((f) => f.endsWith('.txt') || f.endsWith('.js'));

describe('Wave 121 — the rationale exists, and says something checkable', () => {
  it('every record observing a non-default region records why', () => {
    const offenders = SOURCES.filter(
      (s) =>
        s.evidenceScope &&
        s.evidenceScope.mode !== DEFAULT_SCOPE_MODE &&
        !s.evidenceScopeReason,
    ).map((s) => s.id);
    expect(
      offenders,
      `records leaving the default region with no recorded reason: ${offenders.join(', ')}`,
    ).toEqual([]);
    expect(REASONED.length, 'no record carries a rationale at all').toBeGreaterThan(0);
  });

  it('a rationale on a default-region record is refused', () => {
    /*
     * The other direction, so the field cannot become decoration. A reason on a record that
     * never left the default region is explaining a decision nobody made, and a reader of the
     * data would take it as evidence that one was.
     */
    const offenders = REASONED.filter(
      (s) => !s.evidenceScope || s.evidenceScope.mode === DEFAULT_SCOPE_MODE,
    ).map((s) => s.id);
    expect(
      offenders,
      `records explaining a region they did not leave: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('every kind is from the closed set, and every kind in the set is a pattern actually met', () => {
    /*
     * Both halves matter. The first stops an adjective being invented at the call site. The
     * second stops the set growing into a vocabulary of unused options, which is how a closed
     * set quietly becomes free text.
     */
    for (const source of REASONED) {
      expect(
        EVIDENCE_SCOPE_REASON_KINDS as readonly string[],
        `${source.id} declares a kind outside the closed set`,
      ).toContain(source.evidenceScopeReason!.kind);
    }
    const used = new Set(REASONED.map((s) => s.evidenceScopeReason!.kind));
    for (const kind of EVIDENCE_SCOPE_REASON_KINDS) {
      expect(used.has(kind), `the kind "${kind}" describes no record in this corpus`).toBe(
        true,
      );
    }
  });

  it('the two kinds describe different findings, and each record matches the one it claims', () => {
    /*
     * The distinction is the whole point of the field. An empty default region means observing
     * there would verify NOTHING; a populated one with the evidence outside it means observing
     * there would verify the wrong thing. A record whose detail argues the opposite of its kind
     * would make the set worse than prose.
     */
    for (const source of REASONED) {
      const { kind, detail } = source.evidenceScopeReason!;
      if (kind === 'empty-default-region') {
        expect(detail, `${source.id} claims an empty default region without saying so`).toMatch(
          /empty default region|default region .{0,30}empty/i,
        );
      } else if (kind === 'structured-provision') {
        /*
         * The third kind (Wave 134): not an HTML region at all. The detail must say that the
         * publisher serves the provision as structured data and that the provision is the
         * evidence — and must not borrow the vocabulary of the two region findings.
         */
        expect(detail, `${source.id} claims structured data without saying so`).toMatch(
          /structured data/i,
        );
        expect(detail, `${source.id} does not say the provision is the evidence`).toMatch(
          /provision itself .{0,80}is the evidence/i,
        );
        expect(
          detail,
          `${source.id} describes an HTML region under the wrong kind`,
        ).not.toMatch(/default region/i);
      } else if (kind === 'official-statute-fragments') {
        /*
         * The fourth kind (Wave 160): one fixed edition of a Czech statute, read from the official
         * Collection of Laws' own document service. The detail must say the cited provisions of
         * that one edition are the evidence and that the version chain is its currency — the two
         * things that keep fixed-edition monitoring from being mistaken for current-law monitoring.
         */
        expect(detail, `${source.id} does not say which edition is read`).toMatch(
          /one fixed edition/i,
        );
        expect(detail, `${source.id} does not say the provisions are the evidence`).toMatch(
          /cited provisions .{0,40}are the evidence/i,
        );
        expect(detail, `${source.id} does not separate currency from the text`).toMatch(
          /currency/i,
        );
        expect(
          detail,
          `${source.id} describes an HTML region under the wrong kind`,
        ).not.toMatch(/default region/i);
      } else {
        expect(
          detail,
          `${source.id} claims the evidence renders outside a populated region without saying so`,
        ).toMatch(/outside it|outside the default region/i);
        expect(
          detail,
          `${source.id} claims a populated default region while describing an empty one`,
        ).toMatch(/populated default region/i);
      }
    }
  });

  it('a rationale is a reason a person reads, not configuration an engine runs', () => {
    /*
     * The moment this field carries a selector, a callback or a regex, someone will make the
     * engine execute it — and the field stops recording a judgement and becomes a second,
     * untested configuration surface with none of the audit the first one has.
     */
    const EXECUTABLE = [
      /<[a-z][^>]*>/i,
      /=>/,
      /\bfunction\s*\(/,
      /querySelector|getElementById|\$\(/,
      /\/[^\s/]{2,}\/[gimsuy]*\s*$/,
      /\[data-[a-z-]+\]|\bclass="/i,
    ];
    for (const source of REASONED) {
      for (const pattern of EXECUTABLE) {
        expect(
          pattern.test(source.evidenceScopeReason!.detail),
          `${source.id} carries executable configuration in its rationale, matching ${pattern}`,
        ).toBe(false);
      }
      expect(
        source.evidenceScopeReason!.detail.trim().length,
        `${source.id} carries a rationale too short to be an explanation`,
      ).toBeGreaterThanOrEqual(40);
    }
  });

  it('a record that widened its region still names claim-bearing text inside it', () => {
    /*
     * The cost of leaving the default region is that navigation and chrome come inside the
     * compared region. Anchors are what makes that survivable: they are the text that must be
     * present for the observation to mean anything. Without them the widest possible region
     * would be compared against nothing, and the fingerprint would move whenever the chrome did.
     *
     * The anchors are NOT required to be long. One record here anchors on bare unit names —
     * "Kripos", "Økokrim" — and that is correct, because the claim that record carries IS the
     * list of unit names. What they may not be is site furniture.
     */
    const CHROME = [
      /^(?:home|search|menu|close|back|next|previous|skip to|contact|share|print)$/i,
      /cookie|newsletter|subscribe|follow us|all rights reserved/i,
      /^(?:read more|learn more|se mer|les mer)$/i,
    ];
    const widened = SOURCES.filter(
      (s) => s.evidenceScope && s.evidenceScope.mode !== DEFAULT_SCOPE_MODE,
    );
    expect(widened.length, 'no record observes a non-default region any more').toBeGreaterThan(
      0,
    );
    for (const source of widened) {
      const anchors = source.evidenceScope!.anchors ?? [];
      expect(
        anchors.length,
        `${source.id} widened its region without naming anything that must be in it`,
      ).toBeGreaterThan(0);
      for (const anchor of anchors) {
        for (const pattern of CHROME) {
          expect(
            pattern.test(anchor.trim()),
            `${source.id} anchors a widened region on site furniture: "${anchor}"`,
          ).toBe(false);
        }
      }
    }
  });

  it('the rationale does not change what a scope compares', () => {
    /*
     * The concrete reason the field is a sibling rather than a member of EvidenceScope. If the
     * rationale reached scope identity, editing a sentence would invalidate every stored
     * baseline for that source — a prose edit silently discarding monitoring history.
     */
    for (const source of REASONED) {
      const scope = source.evidenceScope!;
      const identity = scopeIdentity(scope);
      const anchors = scope.anchors ?? [];
      /* A declared extent (provision mode, Wave 134) is part of what the scope promises. */
      const extent = scope.extent === undefined ? '' : `/extent=${scope.extent}`;
      /* So are declared provisions (statute-fragments mode, Wave 159), in their declared order. */
      const provisions =
        scope.provisions === undefined ? '' : `/provisions=${scope.provisions.join(',')}`;
      expect(
        identity,
        `${source.id} has a scope identity that is no longer mode/version/anchors`,
      ).toBe(
        `${scope.mode}/${scope.version}/${[...anchors].sort().join(UNIT_SEPARATOR)}${extent}${provisions}`,
      );
      expect(
        identity.includes(source.evidenceScopeReason!.detail),
        `${source.id} has let its rationale into scope identity`,
      ).toBe(false);
      expect(
        identity.includes(source.evidenceScopeReason!.kind),
        `${source.id} has let its rationale kind into scope identity`,
      ).toBe(false);
    }
  });
});

describe('Wave 121 — the rationale reaches no reader', () => {
  it('reaches no rendered page', () => {
    expect(HTML.length, 'the build has no pages to check').toBeGreaterThan(500);
    const offenders = leaksIn(HTML);
    expect(
      offenders,
      `monitoring metadata rendered: ${offenders.slice(0, 5).join('; ')}`,
    ).toEqual([]);
  });

  it('reaches no structured-data block and no page metadata', () => {
    /*
     * Checked separately from the page scan because these are the surfaces that get READ BY
     * MACHINES and republished elsewhere. A leak here outlives the page it came from.
     */
    const offenders: string[] = [];
    for (const file of HTML) {
      const html = readFileSync(file, 'utf8');
      const machine = [
        ...html.matchAll(
          /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
        ),
      ]
        .map((m) => m[1] ?? '')
        .concat([...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]));
      for (const block of machine) {
        for (const needle of NEEDLES) {
          if (block.includes(needle)) offenders.push(`${file}: ${needle.slice(0, 50)}`);
        }
      }
    }
    expect(
      offenders,
      `monitoring metadata in structured data or page metadata: ${offenders.slice(0, 5).join('; ')}`,
    ).toEqual([]);
  });

  it('reaches neither the feeds, the sitemap nor llms.txt', () => {
    const syndicated = ['out/feed.xml', 'out/sitemap.xml', 'out/llms.txt'];
    const offenders = leaksIn(syndicated);
    expect(offenders, `monitoring metadata syndicated: ${offenders.join('; ')}`).toEqual([]);
  });

  it('reaches no client payload', () => {
    /*
     * The surface that is easiest to forget, because nothing about it is visible. A field can be
     * absent from every rendered page and still be serialized into the payload the framework
     * ships alongside it.
     */
    expect(PAYLOADS.length, 'the build has no payloads to check').toBeGreaterThan(100);
    const offenders = leaksIn(PAYLOADS);
    expect(
      offenders,
      `monitoring metadata in a client payload: ${offenders.slice(0, 5).join('; ')}`,
    ).toEqual([]);
  });
});

describe('Wave 121 — the notes those records left behind', () => {
  it('no source note carries a DOM selector or this platform’s own region vocabulary', () => {
    /*
     * The rule the audit used to violate. The patterns test the CLAIM and not the word: "its
     * scope covers the services of the DGPN" is a French inspectorate's jurisdiction and stays,
     * while "the BODY scope" and "<main>" are this platform's internals and go.
     */
    const FORBIDDEN: readonly [RegExp, string][] = [
      [
        /<\/?(?:main|body|div|span|section|header|nav|footer|article)\b[^>]*>/i,
        'a DOM selector',
      ],
      [/\b(?:body|document)\s+scope\b/i, 'a scope-mode name'],
      [/\bscope\s+(?:mode|region)\b/i, 'the region vocabulary'],
      [/evidenceScope|scopeIdentity|querySelector/i, 'an engine identifier'],
    ];
    const offenders: string[] = [];
    for (const source of SOURCES) {
      for (const [pattern, what] of FORBIDDEN) {
        if (pattern.test(source.note ?? '')) offenders.push(`${source.id} (${what})`);
      }
    }
    expect(
      offenders,
      `reader-facing notes carrying internals: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('the evidential limitation a reader needs survived the removal', () => {
    /*
     * The half that stops the guard above being satisfied by deleting honesty. These four
     * records are observed for availability only, and the REASON is something a reader has a
     * claim to know: the page is assembled in the browser and its words arrive in a different
     * order each time, so this platform does not compare the text and a person re-reads it. The
     * DOM selector left; that sentence did not.
     */
    for (const id of [
      'no-kripos',
      'no-okokrim',
      'no-utrykningspolitiet',
      'no-nasjonalt-id-senter',
    ]) {
      const note = SOURCES.find((s) => s.id === id)?.note ?? '';
      expect(
        note,
        `${id} no longer tells a reader the page is assembled in the browser`,
      ).toMatch(/assembled in the browser/i);
      expect(note, `${id} no longer says its prose is nonetheless served`).toMatch(
        /prose IS served/,
      );
      expect(note, `${id} no longer explains why the text is not compared`).toMatch(
        /different sequence|not meaningful here/i,
      );
      expect(note, `${id} no longer says a person does the re-reading`).toMatch(/by a person/i);
    }
  });

  it('the record whose evidence arrives as navigation still says so in plain words', () => {
    /*
     * This one is not a limitation of access but a limitation of the CLAIM, and it is the
     * strongest case for keeping something in a note rather than in metadata. The unit list
     * reaches a direct request as the site's own navigation. That is acceptable evidence for a
     * list of NAMES and for nothing else, and a reader deciding what this record supports needs
     * that sentence.
     */
    const note = SOURCES.find((s) => s.id === 'no-politiet-organisasjonen')?.note ?? '';
    expect(note, 'the record no longer says the list arrives as navigation').toMatch(
      /as part of the site’s own navigation rather than as page prose/,
    );
    expect(note, 'the record no longer bounds what it establishes').toMatch(
      /establishes the NAMES of the units and nothing about any of them/,
    );
  });
});
