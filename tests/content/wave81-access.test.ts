import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import { KNOWN_ACCESS_LIMITATIONS, CLIENT_RENDERED_HOSTS } from '@/monitoring/policy';
import {
  BLOCKED_READINGS,
  BLOCKED_MODULES,
  getBlockedReading,
} from '@/content/blocked-readings';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';

/**
 * Wave 81 — eighteen records claimed something the same repository says is impossible.
 *
 * ---------------------------------------------------------------------------
 * THE FINDING
 * ---------------------------------------------------------------------------
 * The monitoring policy documents eight hosts that decline automated requests, and prescribes the
 * response in its own words: "Re-read in a browser and update verifiedOn by hand." Eighteen
 * sources sit on those hosts — eleven French legal texts carrying the whole of the French
 * oversight page, three Indonesian statutes, the Australian Constitution among them — and every
 * one of them is recorded as `content-confirmed`.
 *
 * Those readings very probably happened, by a person, exactly as prescribed. Nothing said so. The
 * record carried the claim and not the one fact that decides whether the claim is possible, so an
 * auditor reading this corpus finds eighteen assertions of a direct read on hosts this repository
 * states cannot be read directly by the means it uses.
 *
 * ---------------------------------------------------------------------------
 * WHAT IS HELD HERE
 * ---------------------------------------------------------------------------
 * The impossible combination is refused. The unrecorded count is bounded so it can only shrink.
 * And the blocked-reading register is held to the distinction that gives it its value: a refusal
 * is a wall and belongs here; a guessed URL that 404ed is work nobody has done and does not.
 */

const hostOf = (url?: string) => {
  try {
    return new URL(url!).hostname;
  } catch {
    return '';
  }
};

const onLimitedHost = SOURCES.filter(
  (s) => s.url && KNOWN_ACCESS_LIMITATIONS.some((a) => hostOf(s.url).endsWith(a.host)),
);

describe('Wave 81 — a record may be incomplete, never impossible', () => {
  it('no source claims an automated read of a host that refuses automated requests', () => {
    /*
     * THE guard of this wave. `unrecorded` is permitted and counted; `automated` here is not an
     * omission but a false statement, because the same repository documents the host as refusing
     * exactly that. Nothing in the corpus may assert it.
     */
    const impossible = onLimitedHost.filter(
      (s) => s.verificationMethod === 'content-confirmed' && s.retrievalRoute === 'automated',
    );
    expect(
      impossible.map((s) => `${s.id} (${hostOf(s.url)})`),
      'a source claims to have been read automatically from a host that refuses automation',
    ).toEqual([]);
  });

  it('the declining hosts are actually carrying sources, so the guard is not vacuous', () => {
    expect(
      onLimitedHost.length,
      'no source sits on a declining host, so the guard above proves nothing',
    ).toBeGreaterThan(10);
  });

  it('the unrecorded route count can shrink and cannot grow', () => {
    /*
     * A ratchet rather than a target. The route cannot be reconstructed for records written before
     * the field existed, and guessing it would be worse than not knowing — so the honest state is
     * stated, counted, and bounded. An earlier wave learned what an unstated absence costs when
     * 349 sources turned out to be invisible to the freshness programme because nothing counted
     * them.
     */
    const unrecorded = SOURCES.filter(
      (s) => s.url && (s.retrievalRoute ?? 'unrecorded') === 'unrecorded',
    );
    expect(
      unrecorded.length,
      'the number of sources with no recorded retrieval route has grown',
    ).toBeLessThanOrEqual(506);
  });

  it('the sources this programme fetched say so', () => {
    /*
     * The other half of the ratchet. If nothing were ever marked, the count above would be
     * satisfied by doing nothing at all.
     */
    const automated = SOURCES.filter((s) => s.retrievalRoute === 'automated');
    expect(automated.length, 'no source records how it was retrieved').toBeGreaterThan(30);
    for (const source of automated) {
      expect(
        KNOWN_ACCESS_LIMITATIONS.some((a) => hostOf(source.url).endsWith(a.host)),
        `${source.id} records an automated read of a declining host`,
      ).toBe(false);
    }
  });
});

describe('Wave 81 — the blocked-reading register', () => {
  it('every entry names a host, a behaviour, a date, and what it unblocks', () => {
    for (const entry of BLOCKED_READINGS) {
      expect(entry.host.length, `${entry.id} names no host`).toBeGreaterThan(0);
      expect(
        entry.behaviour.length,
        `${entry.id} does not say what the host did`,
      ).toBeGreaterThan(20);
      expect(entry.observedOn, `${entry.id} is undated`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(
        entry.readingNeeded.length,
        `${entry.id} does not say what reading is needed`,
      ).toBeGreaterThan(40);
      expect(entry.unblocks.length, `${entry.id} unblocks nothing`).toBeGreaterThan(0);
      expect(entry.attempted.length, `${entry.id} records no attempt`).toBeGreaterThan(0);
      /*
       * Added one wave after this file, because omitting it is how three of the register's first
       * entries came to be wrong. Australia was recorded as a host refusing to serve an Act it
       * serves perfectly well — the identifiers were wrong. Japan was recorded as a portal serving
       * a shell, which was true of its rendered pages and not of its data route. Northern Ireland
       * asked for the ombudsman's own page when what was needed was the statute that creates the
       * office, published elsewhere and never blocked.
       *
       * An entry whose author cannot say what else was considered has usually not finished
       * looking.
       */
      expect(
        entry.alternativesConsidered.length,
        `${entry.id} names no alternative route to the same fact`,
      ).toBeGreaterThan(0);
      for (const alternative of entry.alternativesConsidered) {
        expect(
          alternative.length,
          `${entry.id} dismisses an alternative without saying why`,
        ).toBeGreaterThan(40);
      }
    }
  });

  it('entry ids are unique and resolvable', () => {
    const ids = BLOCKED_READINGS.map((e) => e.id);
    expect(new Set(ids).size, 'a blocked-reading id is duplicated').toBe(ids.length);
    for (const id of ids) expect(getBlockedReading(id), `${id} does not resolve`).toBeDefined();
  });

  it('describes observed behaviour rather than characterising the publisher', () => {
    /*
     * The register exists because publishers decline automation, which is their right. It records
     * what happened on the wire. A page that called a public body obstructive would be this
     * platform taking a position on a decision that is not its business.
     */
    const prose = BLOCKED_READINGS.map((e) => `${e.behaviour} ${e.readingNeeded}`).join(' ');
    for (const forbidden of [
      /\bobstruct/i,
      /\brefuses to cooperate\b/i,
      /\bdeliberately\b/i,
      /\bhostile\b/i,
      /\bunhelpful\b/i,
    ]) {
      expect(
        forbidden.test(prose),
        `the register characterises a publisher: ${forbidden}`,
      ).toBe(false);
    }
  });

  it('holds only walls, never a guessed URL that returned 404', () => {
    /*
     * The distinction the forensics discovery record identified as the most useful thing it
     * produced: "These are failed guesses, not refusals." Sweden, Spain, Poland, Italy,
     * Switzerland, Australia, Brazil and Japan were listed there as countries whose forensic
     * provider page has not been FOUND — live candidates, not closed ones. If a 404 ever became a
     * register entry, the next wave would read those as walls and stop looking.
     */
    const prose = BLOCKED_READINGS.map((e) => `${e.behaviour} ${e.attempted.join(' ')}`).join(
      ' ',
    );
    expect(
      /\b404\b/.test(BLOCKED_READINGS.map((e) => e.behaviour).join(' ')),
      'a 404 was recorded as a blocking BEHAVIOUR, which makes a failed guess look like a wall',
    ).toBe(false);
    for (const entry of BLOCKED_READINGS) {
      /*
       * The vocabulary was written when every wall was a 403, and a country attempted later
       * produced two kinds this list had no words for: a connection refused outright, and a host
       * that returned nothing at all. Both are walls — arguably harder ones, because a 403 at least
       * tells you a server is there and has decided. They are admitted here, and the register's own
       * text keeps the distinction rather than flattening everything into "declined".
       */
      expect(
        /403|timed out|interstitial|shell|certificate|not respond|no response|refused the connection/i.test(
          entry.behaviour,
        ),
        `${entry.id} records a behaviour that is not a refusal or a wall`,
      ).toBe(true);
    }
    expect(prose.length).toBeGreaterThan(0);
  });

  it('never proposes a route around the wall', () => {
    /*
     * The standing rule, asserted against the file that would be the natural place to break it.
     * Every entry here is a host that could be got past; recording how would make the register a
     * set of instructions for doing the one thing this platform refuses to do.
     */
    const prose = BLOCKED_READINGS.map(
      (e) => `${e.behaviour} ${e.readingNeeded} ${e.attempted.join(' ')}`,
    ).join(' ');
    for (const forbidden of [
      /user[- ]agent/i,
      /\bproxy\b/i,
      /headless/i,
      /\bcaptcha\b/i,
      /\bspoof/i,
      /\bbypass/i,
      /rejectUnauthorized|--insecure|verify=False/i,
    ]) {
      expect(
        forbidden.test(prose),
        `the register suggests routing around a wall: ${forbidden}`,
      ).toBe(false);
    }
  });

  it('each entry unblocks something that is actually unpublished', () => {
    /*
     * A register that listed work already done would rot into decoration. Every module named as
     * blocked must genuinely not be published, or the entry has outlived its reason.
     */
    for (const target of BLOCKED_MODULES) {
      const [slug, rest] = target.split('/');
      if (!rest) continue;
      const moduleId = rest.split(' ')[0]!;
      const dossier = COUNTRY_DOSSIERS.find((d) => d.slug === slug);
      /*
       * A missing dossier is VALID here, and that was not obvious until a country was attempted and
       * declined. This guard exists to stop an entry claiming to unblock something already
       * published; a country with no dossier at all has published nothing, so the entry is exactly
       * as honest as it can be. Requiring the dossier to exist would have made the register unable
       * to express the one case it is most needed for — work on a country that does not exist yet.
       */
      if (!dossier) continue;
      const found = dossier.modules.find((m) => m.moduleId === moduleId);
      if (!found) continue;
      const enriched = rest.includes('(');
      if (enriched) continue;
      expect(found.status, `${target} is registered as blocked but is published`).not.toBe(
        'published',
      );
    }
  });

  it('no longer claims the oversight modules are blocked, because they are not', () => {
    /*
     * SUPERSEDED IN FULL, and this is the useful half of the story.
     *
     * The first version of this test asserted that three oversight modules and one border module
     * were registered as blocked on access. Within a wave, all three oversight modules were
     * published — Australia from the Federal Register once the right identifiers were used, Japan
     * from the statute portal's data route, Northern Ireland from the Act that creates the office.
     * None of the three was blocked. The register had recorded the route that failed as though it
     * were the only route to the fact.
     *
     * So the assertion is inverted: a module that IS published must not appear in the register,
     * which is checked below for every entry, and the one module still genuinely stuck on a wall
     * is named here.
     */
    expect(
      BLOCKED_MODULES,
      'the New Zealand border module is stuck on a wall and is not registered',
    ).toContain('new-zealand/border-and-customs');
    for (const gone of [
      'japan/oversight',
      'australia/oversight',
      'northern-ireland/oversight',
    ]) {
      expect(BLOCKED_MODULES, `${gone} is published but still listed as blocked`).not.toContain(
        gone,
      );
    }
  });

  it('the client-rendered hosts stay a separate category from the refusals', () => {
    /*
     * A host that answers 200 with a shell is not a host that refuses. The monitoring model has
     * kept those apart since it learned the difference, and a register entry describing a shell
     * must not migrate into the refusal list, because the remedies differ: one needs a person, the
     * other often needs the static route the publisher also serves.
     */
    const refusalHosts = new Set(KNOWN_ACCESS_LIMITATIONS.map((a) => a.host));
    for (const shell of CLIENT_RENDERED_HOSTS) {
      expect(
        refusalHosts.has(shell.host),
        `${shell.host} is listed both as serving a shell and as refusing automation`,
      ).toBe(false);
    }
  });
});
