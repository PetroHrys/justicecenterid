import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import {
  meetsMonitoringFloor,
  monitoredSources,
  unmonitoredSources,
  accessLimitation,
} from '@/monitoring/policy';

/**
 * Wave 87 — who earns a recurring fetch, and what the first repeat round revealed.
 *
 * ---------------------------------------------------------------------------
 * THE INHERITANCE HELD UP
 * ---------------------------------------------------------------------------
 * An earlier wave made enrolment a stated field after finding that it shared a field with
 * freshness classification, and that a bookkeeping edit had nearly enrolled 337 sources in a
 * network programme by accident. The set it named was the 189 that already held an accepted
 * baseline — inherited, never deliberated.
 *
 * Audited against the criteria anybody would write, it is clean on every one: all read, all with
 * URLs, none on a declining host, none `fixed`. The set was assembled with judgement; what it
 * lacked was a written rule. The rule is now `meetsMonitoringFloor`, and the guards below hold it
 * in both directions — nothing enrolled may fail it, and passing it must not enrol anything.
 *
 * ---------------------------------------------------------------------------
 * AND THE ROUND EXPLAINED THE CHURN STUDY
 * ---------------------------------------------------------------------------
 * The first repeat observation round since the churn study found seven publisher-caused
 * differences under the same normalizer version — the first of their kind here. It wrote nothing,
 * because the run observes and reports and only a person's acceptance writes.
 *
 * So the churn clock runs on ACCEPTANCE, not on observation, and the earlier study's list of what
 * would have to be true was incomplete. A year of diligent observation with nobody reading the
 * changed pages would leave the history rings exactly as empty as they are now.
 */

const RECORD = 'docs/research/wave-87-monitoring-membership.md';
const doc = () => readFileSync(RECORD, 'utf8');

const hostOf = (url?: string) => {
  try {
    return new URL(url!).hostname;
  } catch {
    return '';
  }
};

describe('Wave 87 — the monitoring floor, held in both directions', () => {
  it('every enrolled source clears the floor', () => {
    const failing = monitoredSources(SOURCES).filter((s) => !meetsMonitoringFloor(s));
    expect(
      failing.map((s) => s.id),
      'a source is monitored that cannot produce a meaningful signal',
    ).toEqual([]);
  });

  it('the floor rejects each of the three things that make a signal meaningless', () => {
    /*
     * Asserted on constructed records rather than on the corpus, so the guard keeps working when
     * the corpus happens to contain none of them — which it currently does not, and which is the
     * only reason the guard above passes.
     */
    const base = {
      id: 'probe',
      type: 'government' as const,
      title: 'Probe',
      publisher: 'Probe',
      url: 'https://example.gov/probe',
      verificationMethod: 'content-confirmed' as const,
      volatility: 'structural' as const,
    };
    expect(meetsMonitoringFloor(base as never), 'the floor rejects a valid source').toBe(true);
    expect(
      meetsMonitoringFloor({ ...base, verificationMethod: 'status-probe' } as never),
      'the floor admits a source nobody read',
    ).toBe(false);
    expect(
      meetsMonitoringFloor({ ...base, volatility: 'fixed' } as never),
      'the floor admits a source whose facts cannot change',
    ).toBe(false);
    expect(
      meetsMonitoringFloor({ ...base, url: undefined } as never),
      'the floor admits a source with no URL',
    ).toBe(false);
    expect(
      meetsMonitoringFloor({ ...base, url: 'https://www.legifrance.gouv.fr/x' } as never),
      'the floor admits a host documented as refusing automated requests',
    ).toBe(false);
  });

  it('clearing the floor does not enrol anything', () => {
    /*
     * The half that keeps the programme bounded. 300-odd sources clear the floor and are not
     * enrolled; if that number ever fell to zero, enrolment would have become automatic again and
     * the field would be derived rather than decided — which is exactly what the previous wave
     * removed.
     */
    const eligibleUnenrolled = unmonitoredSources(SOURCES).filter((s) =>
      meetsMonitoringFloor(s),
    );
    expect(
      eligibleUnenrolled.length,
      'every eligible source is enrolled, so enrolment has become automatic again',
    ).toBeGreaterThan(50);
    /*
     * RECORDED DECISION (Waves 150–154): the ceiling moves from 260 to 275. The enrolled set had
     * reached 255. Three newly published modules each enrolled the two first-party pages that carry
     * their central claims, and each page was observed and then accepted on its own: Belgium's
     * Aliens Act and Immigration Office page (border), the Czech forensic institute's page and its
     * accreditation-register entry (forensics), and the Czech customs administration's and alien
     * police's own pages (border). That is +6 fetches a week, which is the purpose of the
     * programme, not drift. Statutes cited by those modules were deliberately not enrolled. The
     * ceiling still exists to force the next decision, and docs/research/wave-154-czechia-border-denmark-forensics.md
     * records this one.
     *
     * Wave 160 enrolled seven of those statutes once a reader for the official Collection of Laws
     * existed, taking the set from 263 to 270 — under the ceiling, which did NOT move. Measured
     * cost: 30 requests and about 14.6 MB a run for the seven. Three more cited statutes were left
     * out on that cost; docs/research/wave-160-official-czech-statute-monitoring.md records it.
     */
    expect(
      monitoredSources(SOURCES).length,
      'the enrolled set has grown past the corpus it was built for without a recorded decision',
    ).toBeLessThan(275);
  });

  it('no enrolled source sits on a host that refuses automation', () => {
    for (const source of monitoredSources(SOURCES)) {
      expect(
        accessLimitation(hostOf(source.url)),
        `${source.id} is monitored on a host that declines automated requests, so its signal is a refusal`,
      ).toBeUndefined();
    }
  });

  it('the unenrolled backlog is counted rather than invisible', () => {
    /*
     * 203 sources are cited by a published country module and not enrolled. That is a defensible
     * line — they are overwhelmingly consolidated statute, where a text diff is blunter than
     * reading the amending instrument — but it is only defensible while it is stated.
     */
    const cited = new Set<string>();
    for (const dossier of COUNTRY_DOSSIERS) {
      for (const found of dossier.modules) {
        if (found.status !== 'published') continue;
        for (const id of found.sources) cited.add(id);
      }
    }
    const backlog = unmonitoredSources(SOURCES).filter((s) => s.url && cited.has(s.id));
    expect(
      backlog.length,
      'the unenrolled backlog vanished without a recorded decision',
    ).toBeGreaterThan(50);
    expect(doc(), 'the record no longer states the size of the backlog').toMatch(
      /203 sources are cited by a published country module and are not enrolled/,
    );
  });
});

describe('Wave 87 — the observation round, recorded honestly', () => {
  it('records what the round found, including the publisher-caused changes', () => {
    const text = doc();
    expect(text, 'the round result is gone').toMatch(/content-differs\s+7/);
    expect(text, 'the publisher-caused finding is gone').toMatch(
      /Seven publisher-caused differences/,
    );
  });

  it('records that the churn clock runs on acceptance, not observation', () => {
    /*
     * The finding that corrects the earlier churn study. Losing it would leave the next wave
     * expecting elapsed time to produce data that only editorial reading can produce.
     */
    expect(doc(), 'the acceptance finding is gone').toMatch(
      /the churn clock runs on acceptance, not on observation/i,
    );
    expect(doc(), 'the correction to the earlier study is gone').toMatch(
      /somebody has to read the changed\s+pages/i,
    );
  });

  it('states that the seven were not accepted and the two were not marked dead', () => {
    const text = doc();
    expect(text, 'the refusal to blanket-accept is gone').toMatch(
      /The seven are not accepted here/,
    );
    expect(text, 'the refusal to mark two sources dead on one run is gone').toMatch(
      /Three consecutive runs is a finding/,
    );
  });

  it('claims no churn rate from a single round', () => {
    const text = doc();
    for (const overclaim of [
      /churn rate of/i,
      /sources change every \d/i,
      /\b\d+(?:\.\d+)?% of sources change\b/i,
      /the windows (?:are|were) (?:now )?(?:validated|confirmed)/i,
    ]) {
      expect(
        overclaim.test(text),
        `the record derives a rate from one round: ${overclaim}`,
      ).toBe(false);
    }
  });

  it('nothing was accepted into the baseline by this wave', () => {
    /*
     * Asserted on the artefact. Seven pages differ and none was read; accepting them would have
     * recorded "the publisher changed something" as though it were "the cited fact still holds".
     */
    /*
     * Asserted on the TRANSITIONS rather than on the acceptance date. The date cannot distinguish
     * this wave's acceptances from earlier waves' — several on the same day — and it was the wrong
     * question anyway. The right one is whether any publisher-caused change has been written into
     * the history, because that is the thing acceptance-without-reading would produce, and it is
     * the exact measurement the churn study depends on.
     */
    const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
      entries: Record<
        string,
        {
          fingerprint?: string;
          normalizerVersion?: string;
          history?: Array<{ fingerprint?: string; normalizerVersion?: string }>;
        }
      >;
    };
    const publisherCaused: string[] = [];
    for (const [id, entry] of Object.entries(baseline.entries)) {
      const chain = [
        ...(entry.history ?? []),
        { fingerprint: entry.fingerprint, normalizerVersion: entry.normalizerVersion },
      ];
      for (let i = 1; i < chain.length; i++) {
        const before = chain[i - 1]!;
        const after = chain[i]!;
        if (before.fingerprint === after.fingerprint) continue;
        if (before.normalizerVersion !== after.normalizerVersion) continue;
        publisherCaused.push(id);
      }
    }
    /*
     * SUPERSEDED DELIBERATELY, and the supersession is the point of the guard.
     *
     * This asserted that NO publisher-caused change had ever been accepted, which was true while
     * the review queue had never been closed. A later wave closed it: ten sources had changed, and
     * each was re-read against its source note before any decision. Eight still said what this
     * corpus cites them for and were accepted; two were not.
     *
     * So the assertion becomes a named list rather than an empty one. A blind acceptance now shows
     * up as an id that is not on it, which is the thing worth catching — not the existence of
     * accepted changes, but accepted changes nobody can point to a reading for.
     */
    /*
     * EXTENDED IN WAVE 104 — the second queue closure, and the reason the list is named rather than
     * counted. Twenty-three sources reported content-differs; every one was read against its own
     * record before any decision, and every one still said what this corpus cites it for, so all
     * twenty-three were accepted. The decisions are recorded per source in
     * docs/research/wave-104-second-queue-closure.md.
     *
     * Two entries on that run were NOT accepted and are deliberately absent from this list:
     * `nz-phf-forensic`, whose observation was a timeout — accepting a timeout is accepting
     * nothing — and `hr-ravnateljstvo-policije`, which was read and whose narrowed claim holds, but
     * whose health stays `content-changed` because the structural facts it once carried are still
     * unsourced.
     */
    const REVIEWED = new Set([
      'ch-institut-suisse-police-organisation',
      'de-berlin-polizei-ausbildung',
      'de-berlin-polizei-studium',
      'dk-politi',
      'es-ertzaintza-home',
      'id-bnn-profil',
      'it-poliziadistato-organizzazione',
      'sg-spf',
      /* Wave 104 */
      'au-tasmania-police-about',
      'ew-cra-2005-s3',
      'ew-pace-1984-s24',
      'ew-pcc-act-2011-s1',
      'hr-ravnateljstvo-policije',
      'ke-nps-act-cap84-iau',
      'sc-pfra-2012-s1',
      'sc-pfra-2012-s6',
      'sg-police-career-roadmap',
      'ua-cpc-4651-prosecutor',
      'ua-judiciary-act-1402',
      'ua-penal-code-1129',
      'ua-police-act-580',
      'ua-prosecution-act-1697',
      'ua-sbi-act-794',
      'uk-energy-act-2004-s56',
      'us-bjs-csllea-2018',
      /*
       * EXTENDED IN WAVE 123, and for a reason worth distinguishing from the two closures above.
       * Nobody set out to accept these. Two Police (Northern Ireland) Act 1998 sections had their
       * ANCHORS replaced during the single-word anchor audit, changing scope identity, and
       * re-accepting the scope also accepted a fingerprint change that had been waiting on both.
       *
       * That is precisely the acceptance-without-reading this guard exists to catch, so the reading
       * was done rather than assumed: every quotation both records rest on was re-read from the
       * live page and is present verbatim, and the change is in legislation.gov.uk's
       * amendment-tracking apparatus rather than in either provision. Recorded per source in
       * docs/research/wave-123-anchor-audit.md, section 5.
       */
      'ni-police-act-1998-s51',
      'ni-police-act-1998-s55',
      /*
       * EXTENDED IN WAVE 146. dk-politiskolen was a residual given a scope, and accepting the
       * scope also accepted a fingerprint that had changed since 2026-09-17. The page was read
       * first: its default region names both education centres the record cites, and the record's
       * other propositions are on it. Recorded in docs/research/wave-146-residuals-and-currency.md.
       */
      'dk-politiskolen',
    ]);
    /*
     * EXTENDED IN WAVES 156–158, the third queue closure — the scheduled monitor's reported
     * differences, reconciled into a ledger. Every source accepted in it was re-read first (anchors,
     * every quotation and a claim phrase for each paraphrased claim), and seven had their notes and
     * consumers corrected before acceptance. The names are read from the ledger itself rather than
     * copied here, so the list and the record cannot drift: only rows whose disposition says the
     * page was read and accepted count.
     */
    const ledger = readFileSync('docs/research/wave-156-158-review-ledger.md', 'utf8')
      .split('## 3. The review ledger')[1]!
      .split('\n## ')[0]!;
    for (const m of ledger.matchAll(
      /^\|\s*`([a-z0-9-]+)`\s*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|\s*(re-read, unchanged claims|corrected|moved)\s*\|/gm,
    )) {
      REVIEWED.add(m[1]!);
    }
    const unreviewed = publisherCaused.filter((id) => !REVIEWED.has(id));
    expect(
      unreviewed,
      'a publisher-caused change was accepted into the baseline without a recorded reading',
    ).toEqual([]);
  });
});
