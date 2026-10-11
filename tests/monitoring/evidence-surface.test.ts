import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SCOPE_MODE,
  SCOPE_MODES,
  SCOPE_OUTCOMES,
  resolveTarget,
  scopeIdentity,
  scopeResolved,
  type EvidenceScope,
} from '@/monitoring/surface';
import { fingerprint, normalizeScoped, NORMALIZER_VERSION } from '@/monitoring/normalize';
import { buildObservation } from '@/monitoring/observe';
import { classifyChange, comparability, type BaselineEntry } from '@/monitoring/history';
import { mayAutoRenew } from '@/publication/lease';
import type { MonitoringPolicy, Observation } from '@/monitoring/types';
import type { SourceRecord } from '@/content/types';
import { SOURCES } from '@/content/sources';

/**
 * Waves 66-67 — what the monitor is looking at, and whether it found it.
 *
 * ---------------------------------------------------------------------------
 * THE TWO DEFECTS THESE TESTS ARE THE ANSWER TO
 * ---------------------------------------------------------------------------
 * Both were found by fetching the corpus and measuring rather than by reading the code, and
 * they fail in opposite directions.
 *
 * `at-bmi` cited the Austrian interior ministry's portal for the structure of Austrian
 * policing. Its `<main>` holds a news feed and an events list; the structure is in the site's
 * navigation, outside `<main>`. The monitor watched the news and reported a difference on
 * nearly every run.
 *
 * Five sources on politiet.no are streamed React applications: the served `<main>` is a
 * placeholder, it normalizes to the EMPTY STRING, and the empty string hashes stably. All five
 * carried the same accepted fingerprint — d33522d1…, sha256 of the normalizer version and
 * nothing — and would have reported `unchanged` for ever.
 *
 * The first is loud. The second is silent, and a silent monitor is worse than no monitor, so
 * most of what follows is about the second.
 */

const AT = '2026-09-17T10:00:00.000Z';

const policy = (over: Partial<MonitoringPolicy> = {}): MonitoringPolicy => ({
  sourceId: 'src',
  eligible: true,
  mode: 'content',
  expectedContentTypes: ['text/html'],
  timeoutMs: 1000,
  maxBytes: 1000,
  maxRedirects: 2,
  ...over,
});

const page = (main: string, outside = '') =>
  `<html><head><title>T</title></head><body><nav>Navigation ${outside}</nav><main>${main}</main><footer>Footer</footer></body></html>`;

describe('Wave 66 — the scope vocabulary stays small on purpose', () => {
  it('declares exactly the modes the corpus has cases for', () => {
    /*
     * Not a style rule. Every extra mode brings an ambiguity question, a boundary question and,
     * for anything selector-shaped, a parser — with the supply-chain and denial-of-service
     * surface a parser carries. Adding one has to be an argued decision, so the list is
     * asserted rather than assumed.
     *
     * `provision` was that argued decision: docs/research/wave-133-legislation-evidence-model.md
     * records the measurements, the eight alternatives and the threat model, and the parser it
     * brings is bounded, refuses every declaration, and is not selector-shaped — the provision is
     * found by the citation's own identity.
     *
     * `statute-fragments` (Wave 159) is the second argued decision:
     * docs/research/wave-159-official-czech-statute-reader.md records the publisher's endpoints,
     * the narrower routes that do not exist, the identity and currency model and the bounds. It
     * reads one publisher's statute documents and is not a JSON mode; it selects provisions by the
     * publisher's own ELI segments, never by a pattern.
     */
    expect([...SCOPE_MODES]).toEqual(['document', 'body', 'provision', 'statute-fragments']);
    expect(DEFAULT_SCOPE_MODE, 'the default stopped being the pre-Wave-66 behaviour').toBe(
      'document',
    );
  });

  it('declares only scope outcomes that can actually happen', () => {
    expect([...SCOPE_OUTCOMES]).toEqual([
      'scope-found',
      'scope-missing',
      'anchor-missing',
      'unsupported-scope',
    ]);
    /* Neither mode can match twice, so an ambiguity value would be unreachable. */
    expect(SCOPE_OUTCOMES as readonly string[]).not.toContain('scope-ambiguous');
    expect(scopeResolved('scope-found')).toBe(true);
    for (const outcome of SCOPE_OUTCOMES.filter((o) => o !== 'scope-found')) {
      expect(scopeResolved(outcome), `${outcome} was treated as a resolved scope`).toBe(false);
    }
  });

  it('carries no executable configuration anywhere in the scope model', () => {
    /*
     * A content file that can express behaviour is a content file that can be made to execute.
     * The whole scope surface is two string literals, a number and a list of plain strings.
     */
    const scope: EvidenceScope = { mode: 'document', version: 1, anchors: ['x'] };
    for (const value of [scope.mode, scope.version, ...(scope.anchors ?? [])]) {
      expect(typeof value === 'string' || typeof value === 'number').toBe(true);
    }
  });
});

describe('Wave 67 — a region that is not there is never unchanged', () => {
  it('an empty region is scope-missing, not an empty document', () => {
    /*
     * The politiet.no defect, at the level it actually occurred. A streamed placeholder leaves
     * a marked region with nothing in it.
     */
    const streamed = page('<template id="B:0"></template>');
    const scoped = normalizeScoped(streamed, { mode: 'document', version: 1 });
    expect(scoped.outcome).toBe('scope-missing');
    expect(scoped.text, 'a missing region produced text to fingerprint').toBe('');
  });

  it('an empty region never reaches a fingerprint, and never reaches unchanged', () => {
    const observation = buildObservation(
      policy(),
      'https://example.gov/a',
      { status: 200, contentType: 'text/html', body: page('<template id="B:0"></template>') },
      AT,
    );
    expect(observation.outcome).toBe('evidence-scope-missing');
    expect(observation.fingerprint, 'the empty region was fingerprinted').toBeUndefined();

    /* And even against a baseline holding the hash of nothing, it cannot read as unchanged. */
    const baseline: BaselineEntry = {
      sourceId: 'src',
      url: 'https://example.gov/a',
      contentType: 'text/html',
      fingerprint: fingerprint(''),
      normalizerVersion: NORMALIZER_VERSION,
      outcome: 'content-observed',
      observedAt: AT,
      acceptedOn: '2026-09-01',
      history: [],
    };
    const change = classifyChange(baseline, observation);
    expect(change.class, 'a vanished evidence region read as unchanged').not.toBe('unchanged');
    expect(change.class).toBe('evidence-scope-missing');
  });

  it('the empty string is exactly what five sources were fingerprinting', () => {
    /*
     * Kept as a literal because it is evidence. This digest is in the committed baseline five
     * times over, and a reader of this file should be able to see what it is a digest OF.
     */
    expect(fingerprint('')).toBe(
      'd33522d1172cf75fa7cfd66afb2d28b89623366bc8d32097171f6e57e6015984',
    );
  });

  it('a missing region cannot renew a lease', () => {
    const accepted = {
      fingerprint: 'abc',
      normalizerVersion: NORMALIZER_VERSION,
    } as Parameters<typeof mayAutoRenew>[0];
    const identical = {
      outcome: 'content-observed',
      fingerprint: 'abc',
      normalizerVersion: NORMALIZER_VERSION,
    };
    expect(mayAutoRenew(accepted, identical), 'an identical observation stopped renewing').toBe(
      true,
    );
    expect(
      mayAutoRenew(accepted, { ...identical, scopeOutcome: 'scope-missing' }),
      'a missing evidence region renewed a lease',
    ).toBe(false);
    expect(
      mayAutoRenew(accepted, { ...identical, scopeOutcome: 'anchor-missing' }),
      'a region that failed its anchors renewed a lease',
    ).toBe(false);
  });

  it('the observation records the scope it was made under, and how that went', () => {
    /*
     * Found by mutation, and it is the same shape of defect as `acceptObservation` dropping the
     * identity: every other test in this file builds an observation by hand, so nothing
     * asserted that the code which actually PRODUCES one fills these in. Deleting either
     * assignment left the whole suite green while making comparability blind and the lease rule
     * inert — a scope declared in data and ignored at runtime.
     */
    const found = buildObservation(
      policy({ evidenceScope: { mode: 'document', version: 3, anchors: ['Alpha'] } }),
      'https://example.gov/a',
      { status: 200, contentType: 'text/html', body: page('Alpha is here') },
      AT,
    );
    expect(found.outcome).toBe('content-observed');
    expect(found.scopeOutcome, 'the observation records no scope outcome').toBe('scope-found');
    expect(found.scopeIdentity, 'the observation records no scope identity').toBe(
      scopeIdentity({ mode: 'document', version: 3, anchors: ['Alpha'] }),
    );

    const failed = buildObservation(
      policy({ evidenceScope: { mode: 'document', version: 3, anchors: ['Alpha'] } }),
      'https://example.gov/a',
      { status: 200, contentType: 'text/html', body: page('Omega only') },
      AT,
    );
    expect(failed.scopeOutcome).toBe('anchor-missing');
    expect(failed.scopeIdentity).toBe(found.scopeIdentity);
  });

  it('the body mode reads what the document mode cannot', () => {
    /* The politiet.no shape: empty marked region, evidence in the surrounding document. */
    const streamed = page(
      '<template id="B:0"></template>',
      'Kripos Økokrim Utrykningspolitiet',
    );
    expect(normalizeScoped(streamed, { mode: 'document', version: 1 }).outcome).toBe(
      'scope-missing',
    );
    const body = normalizeScoped(streamed, { mode: 'body', version: 1 });
    expect(body.outcome).toBe('scope-found');
    expect(body.text).toContain('Kripos');
  });
});

describe('Wave 67 — anchors prove the region found is the region meant', () => {
  const scope: EvidenceScope = {
    mode: 'document',
    version: 1,
    anchors: ['Landespolizeidirektionen'],
  };

  it('a region without the declared evidence fails rather than passing quietly', () => {
    /* The at-bmi shape: a real region, full of real text, none of it the cited fact. */
    const news = page('Aktuelles Ein Bericht über eine Veranstaltung. Termine.');
    const scoped = normalizeScoped(news, scope);
    expect(scoped.outcome).toBe('anchor-missing');
    expect(scoped.text, 'a region that failed its anchors produced text to fingerprint').toBe(
      '',
    );
    expect(scoped.diagnostics.missingAnchor).toBe('Landespolizeidirektionen');
  });

  it('a region carrying the declared evidence passes', () => {
    const structural = page('Die Polizei ist den neun Landespolizeidirektionen beigegeben.');
    const scoped = normalizeScoped(structural, scope);
    expect(scoped.outcome).toBe('scope-found');
    expect(scoped.diagnostics.anchorsFound).toBe(1);
  });

  it('an anchor cannot be satisfied by markup a reader never sees', () => {
    /*
     * The attack this ordering prevents. Anchors are matched against the NORMALIZED text, so
     * everything normalization removes — scripts, styles, templates, inline SVG, comments and
     * every attribute value — is gone before an anchor is looked for. A publisher cannot keep
     * an anchor alive in a script while deleting the sentence it stands for.
     */
    const hidden = page(
      'Aktuelles.<script>var x = "Landespolizeidirektionen";</script>' +
        '<div data-note="Landespolizeidirektionen"></div>' +
        '<!-- Landespolizeidirektionen -->',
    );
    expect(normalizeScoped(hidden, scope).outcome).toBe('anchor-missing');
  });

  it('every declared anchor must be present, not merely one of them', () => {
    const two: EvidenceScope = { mode: 'document', version: 1, anchors: ['Alpha', 'Omega'] };
    expect(normalizeScoped(page('Alpha only'), two).outcome).toBe('anchor-missing');
    expect(normalizeScoped(page('Alpha and Omega'), two).outcome).toBe('scope-found');
  });

  it('a duplicated anchor is reported and is not a failure', () => {
    /* Present twice is present. The count is a diagnostic for an author, not a verdict. */
    const scoped = normalizeScoped(page('Alpha here and Alpha again'), {
      mode: 'document',
      version: 1,
      anchors: ['Alpha'],
    });
    expect(scoped.outcome).toBe('scope-found');
    expect(scoped.diagnostics.anchorsDuplicated).toBe(1);
  });

  it('matches on NFC, so composition alone never fails an anchor', () => {
    const decomposed = 'Politihögskolen';
    const composed = 'Politihögskolen';
    const scoped = normalizeScoped(page(decomposed), {
      mode: 'document',
      version: 1,
      anchors: [composed],
    });
    expect(scoped.outcome, 'an anchor failed on Unicode composition alone').toBe('scope-found');
  });

  it('an unknown mode stops rather than guessing', () => {
    const scoped = normalizeScoped(page('anything'), {
      mode: 'heading-section' as never,
      version: 1,
    });
    expect(scoped.outcome).toBe('unsupported-scope');
    expect(scoped.text).toBe('');
  });

  it('stores no extracted text in its diagnostics', () => {
    /*
     * `missingAnchor` is the AUTHOR's own string, echoed back. Every other diagnostic is a
     * number. Nothing here reconstructs a word of the publisher's page.
     */
    const scoped = normalizeScoped(page('Aktuelles nur'), scope);
    const values = Object.entries(scoped.diagnostics).filter(([k]) => k !== 'missingAnchor');
    for (const [key, value] of values) {
      expect(
        typeof value === 'number' || key === 'mode' || key === 'scopeIdentity',
        `${key} carries free-form text`,
      ).toBe(true);
    }
    expect(scoped.diagnostics.missingAnchor).toBe('Landespolizeidirektionen');
  });
});

describe('Wave 67 — what is inside the scope stays observable', () => {
  const dated = (text: string) => normalizeScoped(page(text), { mode: 'document', version: 1 });

  it('keeps dates, numbers, ages, deadlines and currency', () => {
    /*
     * The temptation this whole design refuses. Stripping "dynamic-looking" content stops the
     * false positives and removes the ability to detect the change the monitor exists for: an
     * age limit is a number and a closing date is a date.
     */
    const a = dated('Mindestalter 18 Jahre, Bewerbungsschluss 31.12.2026, Gebühr 120 EUR.');
    const b = dated('Mindestalter 21 Jahre, Bewerbungsschluss 31.12.2026, Gebühr 120 EUR.');
    expect(a.text).toContain('18');
    expect(a.text).toContain('31.12.2026');
    expect(fingerprint(a.text), 'an age change was normalized away').not.toBe(
      fingerprint(b.text),
    );
  });

  it('keeps negation', () => {
    const a = dated('A degree is required to apply.');
    const b = dated('A degree is not required to apply.');
    expect(fingerprint(a.text)).not.toBe(fingerprint(b.text));
  });

  it('keeps ordering where ordering carries meaning', () => {
    /*
     * Chosen so the two documents are the SAME MULTISET OF WORDS and differ only in their
     * order. An earlier version of this test used sentences whose punctuation moved with the
     * words — "test," against "test." — so a mutation that sorted the normalized text still
     * produced different digests and the test passed. It was asserting punctuation, not order.
     */
    const a = dated('applicants sit the written test before the interview');
    const b = dated('applicants sit the interview before the written test');
    expect([...a.text].sort().join(''), 'the two documents are not the same words').toBe(
      [...b.text].sort().join(''),
    );
    expect(fingerprint(a.text), 'word order was normalized away').not.toBe(fingerprint(b.text));
  });

  it('two pages differing only outside the scope produce the same evidence', () => {
    /* The at-bmi property, stated as the rule it is. */
    const scope: EvidenceScope = { mode: 'document', version: 1 };
    const monday = normalizeScoped(page('The structure is X.', 'News: Monday story'), scope);
    const tuesday = normalizeScoped(page('The structure is X.', 'News: Tuesday story'), scope);
    expect(fingerprint(monday.text)).toBe(fingerprint(tuesday.text));
  });

  it('a change inside the scope still produces a different fingerprint', () => {
    const scope: EvidenceScope = { mode: 'document', version: 1 };
    const before = normalizeScoped(page('The structure is X.'), scope);
    const after = normalizeScoped(page('The structure is Y.'), scope);
    expect(fingerprint(before.text), 'an in-scope change went undetected').not.toBe(
      fingerprint(after.text),
    );
  });
});

describe('Wave 66 — scope identity is part of comparability', () => {
  const entry = (over: Partial<BaselineEntry> = {}): BaselineEntry => ({
    sourceId: 'src',
    url: 'https://example.gov/a',
    contentType: 'text/html',
    fingerprint: 'abc',
    normalizerVersion: NORMALIZER_VERSION,
    outcome: 'content-observed',
    observedAt: AT,
    acceptedOn: '2026-09-01',
    history: [],
    ...over,
  });
  const observed = (over: Partial<Observation> = {}): Observation =>
    ({
      sourceId: 'src',
      requestedUrl: 'https://example.gov/a',
      observedAt: AT,
      outcome: 'content-observed',
      contentType: 'text/html',
      fingerprint: 'abc',
      normalizerVersion: NORMALIZER_VERSION,
      ...over,
    }) as Observation;

  it('a changed scope is not comparable, and therefore never a content change', () => {
    const baseline = entry({ scopeIdentity: scopeIdentity({ mode: 'document', version: 1 }) });
    const observation = observed({
      scopeIdentity: scopeIdentity({ mode: 'body', version: 1 }),
      fingerprint: 'def',
    });
    expect(comparability(baseline, observation)).toBe('scope-differs');
    expect(classifyChange(baseline, observation).class).toBe('not-comparable');
  });

  it('a version bump alone makes the old evidence incomparable', () => {
    const baseline = entry({ scopeIdentity: scopeIdentity({ mode: 'document', version: 1 }) });
    const observation = observed({
      scopeIdentity: scopeIdentity({ mode: 'document', version: 2 }),
    });
    expect(comparability(baseline, observation)).toBe('scope-differs');
  });

  it('changing which anchors are required changes the identity', () => {
    const one = scopeIdentity({ mode: 'document', version: 1, anchors: ['Alpha'] });
    const two = scopeIdentity({ mode: 'document', version: 1, anchors: ['Alpha', 'Omega'] });
    expect(one).not.toBe(two);
    /* Order of declaration is not meaning: the same set is the same identity. */
    expect(scopeIdentity({ mode: 'document', version: 1, anchors: ['Omega', 'Alpha'] })).toBe(
      two,
    );
  });

  it('a baseline from before scopes existed stays comparable with an unscoped observation', () => {
    /*
     * The property that makes this migration safe. 142 accepted entries carry no scope; if an
     * absent value were treated as "different", every one of them would become incomparable on
     * the same night — a hundred-and-forty-source false alarm, which is the exact failure the
     * normalizer version was introduced to prevent.
     */
    expect(comparability(entry(), observed())).toBe('comparable');
    expect(comparability(entry(), observed({ scopeIdentity: scopeIdentity(undefined) }))).toBe(
      'comparable',
    );
  });
});

describe('Wave 66 — an alternate observation target is hard to get', () => {
  const source = (over: Partial<SourceRecord>): SourceRecord =>
    ({
      id: 'src',
      type: 'government',
      title: 'T',
      publisher: 'P',
      url: 'https://www.example.gov/',
      ...over,
    }) as SourceRecord;

  it('defaults to the citation destination', () => {
    const verdict = resolveTarget(source({}));
    expect(verdict.target?.observationUrl).toBe('https://www.example.gov/');
    expect(verdict.target?.relation).toBe('same-document');
  });

  it('accepts a justified sub-page of the same authority', () => {
    const verdict = resolveTarget(
      source({
        observationUrl: 'https://www.example.gov/202/start.html',
        observationUrlReason: 'The page that states the cited structure.',
      }),
    );
    expect(verdict.target?.relation).toBe('same-authority-subpage');
    expect(verdict.target?.observationUrl).toBe('https://www.example.gov/202/start.html');
  });

  it('never replaces the citation destination, in any branch', () => {
    /* Including the rejecting ones: what the reader is sent is not monitoring's to change. */
    for (const over of [
      {},
      { observationUrl: 'https://www.example.gov/x', observationUrlReason: 'why' },
      { observationUrl: 'https://elsewhere.example/x', observationUrlReason: 'why' },
      { observationUrl: 'http://www.example.gov/x', observationUrlReason: 'why' },
    ]) {
      const verdict = resolveTarget(source(over));
      if (verdict.target) {
        expect(verdict.target.citationUrl).toBe('https://www.example.gov/');
      }
    }
  });

  it('refuses a different authority, including a lookalike on the same TLD', () => {
    /*
     * The second case is the one worth having. A mirror on another TLD is obvious; a host that
     * shares the citation's top-level domain and differs by a hyphen is what an attacker would
     * actually register, and a same-site check that compared only the last label would accept
     * it. Mutation found exactly that gap.
     */
    for (const url of ['https://mirror.example.com/copy', 'https://example-mirror.gov/copy']) {
      expect(
        resolveTarget(source({ observationUrl: url, observationUrlReason: 'a mirror' }))
          .rejected,
        `${url} was accepted as the same authority`,
      ).toBe('host-transition');
    }
  });

  it('refuses plain HTTP, credentials, private hosts, ports and the metadata address', () => {
    /*
     * The REASON is asserted, not merely the refusal. Several of these are caught twice —
     * `assessUrl` rejects them, and so does an explicit check here — which is deliberate
     * defence in depth but means a test that only asks "was it refused?" cannot tell whether
     * either layer still works. The non-standard port is the case only `assessUrl` catches, and
     * it is here so that removing that call fails something.
     */
    const cases: [string, string][] = [
      ['http://www.example.gov/x', 'non-https-protocol'],
      ['https://user:pass@www.example.gov/x', 'credentials-in-url'],
      ['https://www.example.gov:8443/x', 'non-standard-port'],
      ['https://127.0.0.1/x', 'loopback'],
      ['https://169.254.169.254/latest/meta-data/', 'link-local-or-metadata'],
      ['https://localhost/x', 'loopback'],
    ];
    for (const [url, expected] of cases) {
      const verdict = resolveTarget(source({ observationUrl: url, observationUrlReason: 'r' }));
      expect(verdict.target, `${url} was accepted as an observation target`).toBeUndefined();
      expect(verdict.rejected, `${url} was refused for the wrong reason`).toBe(expected);
    }
  });

  it('refuses a target nobody justified', () => {
    expect(
      resolveTarget(source({ observationUrl: 'https://www.example.gov/other' })).rejected,
    ).toBe('unjustified-target');
    expect(
      resolveTarget(
        source({ observationUrl: 'https://www.example.gov/other', observationUrlReason: '  ' }),
      ).rejected,
    ).toBe('unjustified-target');
  });
});

/**
 * Wave 92 — the scope that narrows nothing and reports success.
 *
 * ---------------------------------------------------------------------------
 * HOW THIS WAS FOUND
 * ---------------------------------------------------------------------------
 * A mutation proof on a Canadian forensics source emptied its `anchors` array and expected the
 * suite to go red. The suite stayed green, and reading `normalizeScoped` explains why: the anchor
 * loop ends with `found !== declared.length`, and with nothing declared, nothing is found, and the
 * two zeroes agree. The function returns `scope-found` — its one success value — having verified
 * that the document contains none of the things the author never said it must contain.
 *
 * That is this programme's recurring failure wearing a fifth costume. Every previous instance was
 * a page recording the route that failed as though it were the only route to the fact; this one is
 * a monitor recording a check that was never performed as though it had passed. A source in that
 * state would be fingerprinted whole, and its lease would renew on the strength of a check whose
 * result was structurally guaranteed.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A CORPUS INVARIANT AND NOT A FIFTH OUTCOME
 * ---------------------------------------------------------------------------
 * `SCOPE_OUTCOMES` documents which of its values the corpus can actually produce, and reasons
 * explicitly that an unreachable value is a value nobody maintains. An anchorless document scope
 * is not something a publisher can do to us at observation time — it is something an author writes
 * into `sources.ts` and nobody notices. It belongs where the data is, checked statically, which is
 * also the only place it can be caught before a monitor has already renewed on it.
 *
 * No source is in this state today. That is exactly when to nail the door shut: the cost is one
 * assertion, and the alternative is discovering it from a lease that renewed for a year on a check
 * that could not fail.
 */
describe('Wave 92 — a document scope declares what it is a scope of', () => {
  it('scoping with no anchors reports success while proving nothing', () => {
    /*
     * The trap itself, asserted rather than described, so that anyone who deletes the corpus guard
     * below can see what it was holding shut. If this ever stops being true — if an anchorless
     * document scope starts refusing instead — the guard has been fixed at the root and this test
     * is the one that should be rewritten first.
     */
    const html = '<html><body><main>Ottawa, Edmonton and Surrey.</main></body></html>';
    const none = normalizeScoped(html, { mode: 'document', version: 1, anchors: [] });

    expect(none.outcome, 'an anchorless document scope stopped reporting success').toBe(
      'scope-found',
    );
    expect(none.diagnostics.anchorsDeclared).toBe(0);
    expect(none.diagnostics.anchorsFound).toBe(0);
    expect(scopeResolved(none.outcome), 'the monitor would decline to use this evidence').toBe(
      true,
    );

    /*
     * And the contrast that makes it a defect rather than a quirk: declare one anchor that is not
     * there and the same document is refused. The difference between a check that cannot fail and
     * a check that can is one array element.
     */
    const one = normalizeScoped(html, {
      mode: 'document',
      version: 1,
      anchors: ['excluding Ontario and Quebec'],
    });
    expect(one.outcome).toBe('anchor-missing');
    expect(one.text, 'a failed scope produced text to fingerprint').toBe('');
  });

  it('every document scope in the corpus declares at least one anchor', () => {
    const offenders = SOURCES.filter(
      (source) =>
        source.evidenceScope?.mode === 'document' &&
        (source.evidenceScope.anchors?.length ?? 0) === 0,
    ).map((source) => source.id);

    expect(
      offenders,
      `these sources narrow to a document region and name nothing that must be in it, so their ` +
        `anchor check passes by arithmetic: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('a monitored source that narrows its scope says what the narrowing is for', () => {
    /*
     * The anchors are the author's statement of which facts this platform published FROM this
     * document. A scope narrowed without them is narrower monitoring, not stricter monitoring —
     * it watches a smaller region for changes while checking nothing about what that region says.
     */
    for (const source of SOURCES) {
      if (source.evidenceScope?.mode !== 'document') continue;
      for (const anchor of source.evidenceScope.anchors ?? []) {
        expect(
          anchor.trim().length,
          `${source.id} declares an empty anchor, which every document contains`,
        ).toBeGreaterThan(0);
      }
    }
  });
});
