import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import { policyFor } from '@/monitoring/policy';
import { scopeIdentity } from '@/monitoring/surface';
import { CLML_MODEL_VERSION } from '@/monitoring/clml';

/**
 * Wave 134 — the nineteen legislation.gov.uk sections, migrated one at a time.
 *
 * Holds docs/research/wave-134-programme-record.md: every monitored legislation.gov.uk source is
 * read by the provision model through the publisher's own XML route, declares the extent its note
 * states, is anchored on operative words rather than on printed labels, and has an accepted
 * baseline made by the model with a currency signal beside its fingerprint.
 */

const LEGISLATION = () =>
  SOURCES.filter(
    (s) =>
      (s as { monitored?: boolean }).monitored &&
      s.url?.startsWith('https://www.legislation.gov.uk/'),
  );

const baseline = () =>
  JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')).entries as Record<
    string,
    {
      url: string;
      outcome: string;
      fingerprint?: string;
      normalizerVersion?: string;
      currencyDigest?: string;
      scopeIdentity?: string;
    }
  >;

/** The extent a note states, in the notation the publisher's data uses. */
function noteExtent(note: string): string | undefined {
  const m = /shown as extending to [^(]*\(([A-Z.+]+)\)/.exec(note);
  if (!m) return undefined;
  return m[1] === 'U.K.' ? 'E+W+S+N.I.' : m[1];
}

describe('Wave 134 — every monitored legislation.gov.uk section is read by the provision model', () => {
  it('there are nineteen, and every one is in provision mode', () => {
    const all = LEGISLATION();
    expect(all).toHaveLength(19);
    for (const s of all) {
      expect(s.evidenceScope?.mode, `${s.id} is not read by the provision model`).toBe(
        'provision',
      );
      expect(
        s.evidenceScope?.version,
        `${s.id} changed meaning without a version bump`,
      ).toBeGreaterThanOrEqual(2);
      expect(s.evidenceScopeReason?.kind, `${s.id} does not say why`).toBe(
        'structured-provision',
      );
    }
  });

  it('each is observed on the same provision’s XML, linked from the page a reader is sent to', () => {
    for (const s of LEGISLATION()) {
      expect(s.observationUrl, `${s.id} observes something other than its own XML`).toBe(
        `${s.url}/data.xml`,
      );
      expect(
        s.observationUrlReason ?? '',
        `${s.id} does not write the difference down`,
      ).toMatch(/linked from the cited page/);
      const policy = policyFor(s);
      expect(policy.eligible, `${s.id} was refused by the route gate`).toBe(true);
      expect(policy.mode).toBe('content');
      expect(policy.target?.observationUrl).toBe(`${s.url}/data.xml`);
      expect(policy.target?.citationUrl, `${s.id} no longer sends readers to the page`).toBe(
        s.url,
      );
    }
  });

  it('each declares the extent its note states', () => {
    for (const s of LEGISLATION()) {
      const stated = noteExtent(s.note ?? '');
      expect(stated, `${s.id} no longer states its extent`).toBeDefined();
      expect(
        s.evidenceScope?.extent,
        `${s.id} declares an extent its note does not state`,
      ).toBe(stated);
    }
  });

  it('each is anchored on two or more passages of operative words, and on no printed label', () => {
    for (const s of LEGISLATION()) {
      const anchors = s.evidenceScope?.anchors ?? [];
      expect(anchors.length, `${s.id} is anchored on fewer than two passages`).toBeGreaterThan(
        1,
      );
      for (const a of anchors) {
        expect(a, `${s.id} anchors on an extent label`).not.toMatch(
          /^(?:E|W|S|N\.I\.|U\.K\.)(?:\+[A-Z.]+)*$/,
        );
        expect(a, `${s.id} anchors on a heading followed by an extent label`).not.toMatch(
          /\. (?:N\.I\.|U\.K\.|E\+W)$/,
        );
      }
    }
  });

  it('each baseline was accepted from the model, on the XML route, with a currency signal', () => {
    const entries = baseline();
    for (const s of LEGISLATION()) {
      const e = entries[s.id];
      expect(e?.outcome, `${s.id} was not accepted from a content reading`).toBe(
        'content-observed',
      );
      expect(e?.normalizerVersion, `${s.id} was not fingerprinted by the model`).toBe(
        CLML_MODEL_VERSION,
      );
      expect(e?.currencyDigest, `${s.id} has no currency signal`).toMatch(/^[0-9a-f]{64}$/);
      expect(e?.url, `${s.id} was accepted from another address`).toBe(`${s.url}/data.xml`);
      expect(e?.scopeIdentity, `${s.id} declares a scope its baseline has never seen`).toBe(
        scopeIdentity(s.evidenceScope),
      );
    }
  });

  it('no reader-facing note describes the monitor', () => {
    for (const s of LEGISLATION()) {
      expect(s.note ?? '', `${s.id} talks about anchors or runs`).not.toMatch(
        /\banchor\b|\bANCHOR\b|\ba run\b|fingerprint|baseline|data\.xml|provision model/i,
      );
    }
  });
});

describe('Wave 134 — nothing observed for availability carries a scope', () => {
  it('no availability-only source declares an evidence scope', () => {
    for (const s of SOURCES.filter((x) => (x as { monitored?: boolean }).monitored)) {
      if (policyFor(s).mode !== 'availability') continue;
      expect(
        s.evidenceScope,
        `${s.id} is availability-only but declares a scope`,
      ).toBeUndefined();
    }
  });
});

describe('Wave 134 — the programme record', () => {
  const record = () => readFileSync('docs/research/wave-134-programme-record.md', 'utf8');

  it('accounts for every migrated section by name', () => {
    for (const s of LEGISLATION()) {
      expect(record(), `${s.id} is missing from the programme record`).toContain(`\`${s.id}\``);
    }
  });

  it('states the proof, the limits, and what should come next', () => {
    expect(record()).toMatch(/Mutation proofs: \d+, all killed/);
    expect(record()).toMatch(/## 7\. Open findings and limitations/);
    for (const wave of [135, 136, 137, 138, 139]) {
      expect(record(), `Wave ${wave} is not recommended`).toContain(`Wave ${wave}`);
    }
  });
});
