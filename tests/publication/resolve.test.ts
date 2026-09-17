import { describe, expect, it } from 'vitest';
import { boundaryFor, resolveAll } from '@/publication/resolve';
import type { ResolveInput } from '@/publication/resolve';
import { addDays } from '@/publication/lease';
import type { AcceptedEvidence, PublicationDependency } from '@/publication/types';
import type { ManifestEntry } from '@/publication/manifest';

/**
 * Build-time resolution: from evidence to what a reader may be shown.
 *
 * ---------------------------------------------------------------------------
 * ORDER OF AUTHORITY
 * ---------------------------------------------------------------------------
 * degrade posture  >  revocation  >  lease  >  accepted state
 *
 * Revocation outranking the lease is the subtle one, and it is deliberate: a revoked claim must
 * not become presentable again merely because its lease happens to have time left on it.
 */

const AS_OF = '2026-09-17';

const dependency = (over: Partial<PublicationDependency> = {}): PublicationDependency => ({
  contentId: 'guide:alpha',
  route: '/law-enforcement/alpha',
  sourceIds: ['src-a'],
  mode: 'all-required',
  contentClass: 'procedural',
  fallback: 'neutral-notice',
  claim: 'Something is so.',
  ...over,
});

const accepted = (over: Partial<AcceptedEvidence> = {}): AcceptedEvidence => ({
  sourceId: 'src-a',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-2',
  acceptedOn: AS_OF,
  volatility: 'procedural',
  ...over,
});

const input = (over: Partial<ResolveInput> = {}): ResolveInput => ({
  accepted: new Map([['src-a', accepted()]]),
  revocations: [],
  posture: 'trust',
  asOf: AS_OF,
  dependencies: [dependency()],
  ...over,
});

const revocation = (over: Partial<ManifestEntry> = {}): ManifestEntry => ({
  sourceId: 'src-a',
  contentId: 'guide:alpha',
  state: 'awaiting-review',
  reason: 'evidence-changed',
  effectiveFrom: `${AS_OF}T00:00:00.000Z`,
  restorationRequirement: 'human-acceptance',
  ...over,
});

describe('accepted evidence inside its lease is presentable', () => {
  it('resolves to confirmed', () => {
    const state = resolveAll(input()).get('guide:alpha')!;
    expect(state.state).toBe('confirmed');
    expect(state.presentable).toBe(true);
  });

  it('carries the route and class a renderer needs', () => {
    const state = resolveAll(input()).get('guide:alpha')!;
    expect(state.route).toBe('/law-enforcement/alpha');
    expect(state.contentClass).toBe('procedural');
  });
});

describe('nothing is presentable without accepted evidence', () => {
  it('resolves to unknown when no editor accepted anything', () => {
    const state = resolveAll(input({ accepted: new Map() })).get('guide:alpha')!;
    expect(state.state).toBe('unknown');
    expect(state.presentable).toBe(false);
  });
});

describe('an expired lease is not presentable, with or without a manifest', () => {
  it('becomes unavailable once the lease has run out', () => {
    const state = resolveAll(input({ asOf: addDays(AS_OF, 400) })).get('guide:alpha')!;
    expect(state.state).toBe('unavailable');
    expect(state.reason).toBe('lease-expired');
    expect(state.presentable).toBe(false);
  });

  it('expires even when the manifest is perfectly healthy and empty', () => {
    /*
     * The property that makes scheduler failure survivable. Tier 1 runs regardless of Tier 2:
     * a build with no revocations at all still refuses to present an expired claim.
     */
    const state = resolveAll(
      input({ asOf: addDays(AS_OF, 400), posture: 'trust', revocations: [] }),
    ).get('guide:alpha')!;
    expect(state.presentable).toBe(false);
  });

  it('warns before it expires', () => {
    const state = resolveAll(input({ asOf: addDays(AS_OF, 250) })).get('guide:alpha')!;
    expect(state.state).toBe('confirmation-expiring');
    expect(state.presentable).toBe(true);
  });
});

describe('a revocation outranks a healthy lease', () => {
  it('is not presentable even with months left on the lease', () => {
    const state = resolveAll(input({ revocations: [revocation()] })).get('guide:alpha')!;
    expect(state.state).toBe('awaiting-review');
    expect(state.reason).toBe('evidence-changed');
    expect(state.presentable).toBe(false);
  });

  it('applies only to the content it names', () => {
    const states = resolveAll(
      input({
        dependencies: [
          dependency(),
          dependency({ contentId: 'guide:beta', route: '/law-enforcement/beta' }),
        ],
        revocations: [revocation({ contentId: 'guide:alpha' })],
      }),
    );
    expect(states.get('guide:alpha')!.presentable).toBe(false);
    expect(states.get('guide:beta')!.presentable, 'an unrelated unit was revoked').toBe(true);
  });

  it('carries the declared fallback rather than a universal one', () => {
    const historical = resolveAll(
      input({
        dependencies: [dependency({ fallback: 'render-historical' })],
        revocations: [revocation()],
      }),
    ).get('guide:alpha')!;
    expect(historical.fallback).toBe('render-historical');
  });
});

describe('a degraded posture revokes everything declared', () => {
  it('makes every dependant unpresentable, with a reason naming the manifest', () => {
    const states = resolveAll(
      input({
        posture: 'degrade',
        dependencies: [
          dependency(),
          dependency({ contentId: 'guide:beta', route: '/law-enforcement/beta' }),
        ],
      }),
    );
    for (const state of states.values()) {
      expect(state.presentable).toBe(false);
      expect(state.reason).toBe('manifest-unusable');
    }
  });

  it('degrades even when the evidence and leases are perfect', () => {
    /*
     * The whole point of a degrade posture: the file we could not read might have been hiding
     * revocations, so healthy-looking evidence proves nothing.
     */
    const state = resolveAll(input({ posture: 'degrade' })).get('guide:alpha')!;
    expect(state.presentable).toBe(false);
  });
});

describe('multi-source dependencies', () => {
  const two = dependency({ sourceIds: ['src-a', 'src-b'] });
  const bothAccepted = new Map([
    ['src-a', accepted()],
    ['src-b', accepted({ sourceId: 'src-b' })],
  ]);

  it('all-required falls when one source has no accepted evidence', () => {
    const state = resolveAll(
      input({ dependencies: [two], accepted: new Map([['src-a', accepted()]]) }),
    ).get('guide:alpha')!;
    expect(state.presentable).toBe(false);
  });

  it('any-sufficient stands when one source is good', () => {
    const state = resolveAll(
      input({
        dependencies: [dependency({ sourceIds: ['src-a', 'src-b'], mode: 'any-sufficient' })],
        accepted: new Map([['src-a', accepted()]]),
      }),
    ).get('guide:alpha')!;
    expect(state.presentable).toBe(true);
  });

  it('any-sufficient still falls when every source is bad', () => {
    const state = resolveAll(
      input({
        dependencies: [dependency({ sourceIds: ['src-a', 'src-b'], mode: 'any-sufficient' })],
        accepted: new Map(),
      }),
    ).get('guide:alpha')!;
    expect(state.presentable).toBe(false);
  });

  it('all-required stands when both are good', () => {
    expect(
      resolveAll(input({ dependencies: [two], accepted: bothAccepted })).get('guide:alpha')!
        .presentable,
    ).toBe(true);
  });
});

describe('resolution is deterministic', () => {
  it('produces identical output for identical input', () => {
    const a = [...resolveAll(input()).entries()];
    const b = [...resolveAll(input()).entries()];
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('changes only with the instant, which is always supplied', () => {
    expect(resolveAll(input({ asOf: '2026-09-18' })).get('guide:alpha')!.state).toBe(
      'confirmed',
    );
    expect(resolveAll(input({ asOf: '2030-09-18' })).get('guide:alpha')!.state).toBe(
      'unavailable',
    );
  });

  it('reports the earliest boundary among a unit’s sources', () => {
    const early = accepted({ sourceId: 'src-b', volatility: 'campaign' });
    const boundary = boundaryFor(
      'guide:alpha',
      input({
        dependencies: [dependency({ sourceIds: ['src-a', 'src-b'] })],
        accepted: new Map([
          ['src-a', accepted()],
          ['src-b', early],
        ]),
      }),
      [dependency({ sourceIds: ['src-a', 'src-b'] })],
    );
    /* The campaign lease is much shorter, so it governs. */
    expect(boundary).toBe(addDays(AS_OF, 45));
  });
});
