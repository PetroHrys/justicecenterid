import { describe, expect, it } from 'vitest';
import {
  addDays,
  assessLease,
  leaseDaysFor,
  leaseFor,
  mayAutoRenew,
  renewLease,
} from '@/publication/lease';
import {
  LEASE_DAYS,
  LEASE_WARNING_FRACTION,
  MAX_LEASE_DAYS,
  POLICY_VERSION,
} from '@/publication/types';
import type { AcceptedEvidence } from '@/publication/types';

/**
 * Evidence leases: the right to keep saying something, for a bounded time.
 *
 * ---------------------------------------------------------------------------
 * THE THREE WAYS A LEASE STOPS BEING A LEASE
 * ---------------------------------------------------------------------------
 * 1. IT NEVER EXPIRES. A permanent lease is indistinguishable from having none, so every one of
 *    these tests checks that an expiry exists and is bounded.
 * 2. IT RENEWS ITSELF FROM A FAILURE. A timeout, a 403, an unsupported content type — none of
 *    them is evidence that anything is still true, and a lease that renews on one has turned a
 *    monitoring outage into a grant of trust.
 * 3. IT RENEWS ITSELF FROM A CHANGED PAGE. The whole point of the system.
 */

const AS_OF = '2026-09-17';

const evidence = (over: Partial<AcceptedEvidence> = {}): AcceptedEvidence => ({
  sourceId: 'src-a',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-2',
  acceptedOn: AS_OF,
  volatility: 'procedural',
  ...over,
});

describe('a lease is always bounded', () => {
  it('issues an expiry and a warning boundary from an editorial acceptance', () => {
    const lease = leaseFor(evidence(), 'content-a');
    expect(lease.expiresOn).toBe(addDays(AS_OF, LEASE_DAYS.procedural!));
    expect(lease.warnsFrom).toBe(
      addDays(AS_OF, Math.floor(LEASE_DAYS.procedural! * LEASE_WARNING_FRACTION)),
    );
    expect(lease.policyVersion).toBe(POLICY_VERSION);
    expect(lease.leaseDays).toBe(LEASE_DAYS.procedural);
  });

  it('has no way to express a permanent lease', () => {
    for (const volatility of ['campaign', 'procedural', 'structural', 'invented']) {
      const lease = leaseFor(evidence({ volatility }), 'content-a');
      expect(lease.expiresOn, `${volatility} produced no expiry`).toBeTruthy();
      expect(lease.leaseDays, `${volatility} exceeds the ceiling`).toBeLessThanOrEqual(
        MAX_LEASE_DAYS,
      );
      expect(lease.leaseDays).toBeGreaterThan(0);
    }
  });

  it('clamps every declared duration to the ceiling', () => {
    /*
     * MAX_LEASE_DAYS is redundant defence-in-depth TODAY: every declared duration is already
     * below it, so raising or removing the ceiling changes nothing observable and no single
     * edit can prove it. Worth writing down rather than pretending otherwise — it becomes
     * load-bearing the moment somebody adds a longer class, and this asserts the clamp is
     * applied so that the day it matters it is already there.
     */
    for (const volatility of Object.keys(LEASE_DAYS)) {
      expect(leaseDaysFor(volatility), volatility).toBeLessThanOrEqual(MAX_LEASE_DAYS);
    }
    expect(leaseDaysFor('anything-unknown')).toBeLessThanOrEqual(MAX_LEASE_DAYS);
  });

  it('leaves a warning window between the boundary and expiry', () => {
    /*
     * A warning fraction of 1 would mean a claim goes from confirmed to gone with no period in
     * which a reader is told the confirmation is ageing, and none in which the queue can act.
     */
    expect(LEASE_WARNING_FRACTION).toBeGreaterThan(0.5);
    expect(LEASE_WARNING_FRACTION).toBeLessThan(1);
    for (const volatility of Object.keys(LEASE_DAYS)) {
      const lease = leaseFor(evidence({ volatility }), 'content-a');
      expect(lease.warnsFrom < lease.expiresOn, `${volatility} has no warning window`).toBe(
        true,
      );
    }
  });

  it('gives an unknown volatility the SHORTEST lease, not the longest', () => {
    /*
     * The safe default. A typo in a volatility value must not silently buy two years of trust.
     */
    expect(leaseDaysFor('not-a-real-class')).toBe(Math.min(...Object.values(LEASE_DAYS)));
  });

  it('expires sooner than the freshness model would ask for a re-read', () => {
    /*
     * The two systems answer different questions and the lease must be the shorter one, or the
     * review queue would be asking an editor to re-read something the site had already stopped
     * vouching for.
     */
    const FRESHNESS = { campaign: 60, procedural: 365, structural: 1095 };
    for (const [volatility, window] of Object.entries(FRESHNESS)) {
      expect(LEASE_DAYS[volatility], `${volatility} lease is not shorter`).toBeLessThan(window);
    }
  });

  it('warns before it expires, never after', () => {
    const lease = leaseFor(evidence({ volatility: 'structural' }), 'content-a');
    expect(lease.warnsFrom < lease.expiresOn).toBe(true);
    expect(lease.warnsFrom > lease.confirmedOn).toBe(true);
  });
});

describe('where a lease stands at an explicit instant', () => {
  const lease = leaseFor(evidence({ volatility: 'campaign' }), 'content-a');

  it('is confirmed on the day it is issued', () => {
    const at = assessLease(lease, AS_OF);
    expect(at.state).toBe('confirmed');
    expect(at.reason).toBe('lease-active');
    expect(at.daysRemaining).toBe(LEASE_DAYS.campaign);
  });

  it('becomes confirmation-expiring at the warning boundary', () => {
    const at = assessLease(lease, lease.warnsFrom);
    expect(at.state).toBe('confirmation-expiring');
    expect(at.reason).toBe('lease-warning-boundary');
  });

  it('is still presentable on the final day', () => {
    expect(assessLease(lease, lease.expiresOn).state).toBe('confirmation-expiring');
    expect(assessLease(lease, lease.expiresOn).daysRemaining).toBe(0);
  });

  it('becomes unavailable the day AFTER expiry, and says why', () => {
    const at = assessLease(lease, addDays(lease.expiresOn, 1));
    expect(at.state).toBe('unavailable');
    expect(at.reason).toBe('lease-expired');
    expect(at.daysRemaining).toBe(-1);
  });

  it('reports unavailable rather than awaiting-review, because nothing is known to have changed', () => {
    /*
     * An editorial distinction with reader-visible consequences. "Under review" implies a
     * finding; an expired lease means only that we stopped being entitled to vouch for it.
     */
    const at = assessLease(lease, addDays(lease.expiresOn, 400));
    expect(at.state).toBe('unavailable');
    expect(at.state).not.toBe('awaiting-review');
  });

  it('is deterministic — the same lease and instant always agree', () => {
    expect(assessLease(lease, '2026-10-01')).toEqual(assessLease(lease, '2026-10-01'));
  });
});

describe('automatic renewal is possible only when nothing changed', () => {
  const accepted = evidence();
  const identical = {
    outcome: 'content-observed',
    fingerprint: 'a'.repeat(64),
    normalizerVersion: 'html-text-2',
    requestedUrl: 'https://x.gov/a',
  };

  it('permits renewal on a byte-identical observation', () => {
    expect(mayAutoRenew(accepted, identical)).toBe(true);
  });

  it('REFUSES renewal on a changed fingerprint', () => {
    expect(mayAutoRenew(accepted, { ...identical, fingerprint: 'b'.repeat(64) })).toBe(false);
  });

  it('REFUSES renewal on every inconclusive outcome', () => {
    for (const outcome of [
      'access-blocked',
      'rate-limited',
      'timeout',
      'unsupported-content',
      'malformed-response',
      'not-found',
      'unreachable',
      'rejected-unsafe-url',
      'availability-observed',
      'not-eligible',
    ]) {
      expect(mayAutoRenew(accepted, { ...identical, outcome }), outcome).toBe(false);
    }
  });

  it('REFUSES renewal when the normalizer version differs, because the digests are not comparable', () => {
    expect(mayAutoRenew(accepted, { ...identical, normalizerVersion: 'html-text-1' })).toBe(
      false,
    );
  });

  it('REFUSES renewal when the destination moved', () => {
    expect(mayAutoRenew(accepted, { ...identical, finalUrl: 'https://elsewhere.gov/a' })).toBe(
      false,
    );
  });

  it('REFUSES renewal when either side has no fingerprint', () => {
    expect(mayAutoRenew({ ...accepted, fingerprint: undefined }, identical)).toBe(false);
    expect(mayAutoRenew(accepted, { ...identical, fingerprint: undefined })).toBe(false);
  });

  it('returns the ORIGINAL lease when renewal is not permitted', () => {
    /*
     * The safe answer is the default. A caller that forgets to consult mayAutoRenew still
     * cannot extend anything by accident.
     */
    const lease = leaseFor(accepted, 'content-a');
    const attempted = renewLease(
      lease,
      accepted,
      { ...identical, fingerprint: 'b'.repeat(64) },
      '2026-12-01',
    );
    expect(attempted).toBe(lease);
    expect(attempted.expiresOn).toBe(lease.expiresOn);
  });

  it('moves the boundary forward only on an identical observation', () => {
    const lease = leaseFor(accepted, 'content-a');
    const renewed = renewLease(lease, accepted, identical, '2026-12-01');
    expect(renewed.confirmedOn).toBe('2026-12-01');
    expect(renewed.expiresOn > lease.expiresOn).toBe(true);
    expect(renewed.leaseDays).toBe(LEASE_DAYS.procedural);
  });

  it('a renewed lease is still bounded', () => {
    const lease = leaseFor(accepted, 'content-a');
    let current = lease;
    for (let i = 0; i < 50; i += 1) {
      current = renewLease(current, accepted, identical, addDays('2026-12-01', i * 30));
    }
    expect(current.leaseDays).toBeLessThanOrEqual(MAX_LEASE_DAYS);
    expect(current.expiresOn).toBeTruthy();
  });
});

describe('date arithmetic is UTC and stable', () => {
  it('adds days without drifting across a month or a year boundary', () => {
    expect(addDays('2026-09-17', 1)).toBe('2026-09-18');
    expect(addDays('2026-09-30', 1)).toBe('2026-10-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
});
