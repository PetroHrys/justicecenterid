import { describe, expect, it } from 'vitest';
import {
  applyEvent,
  combine,
  mayRestoreAutomatically,
  noteObserved,
  noteUnobserved,
  safeState,
  unknownRecord,
} from '@/publication/state';
import type { PublicationRecord } from '@/publication/state';
import { addDays, leaseFor } from '@/publication/lease';
import { PUBLICATION_STATES, REASON_CODES, mayPresentAsCurrent } from '@/publication/types';
import type {
  AcceptanceEvent,
  AcceptedEvidence,
  PublicationDependency,
  PublicationState,
  RevocationEvent,
} from '@/publication/types';

/**
 * The state machine, and the asymmetry it exists to enforce.
 *
 * ---------------------------------------------------------------------------
 * ONE SENTENCE THIS FILE IS HERE TO DEFEND
 * ---------------------------------------------------------------------------
 * Automation may revoke trust. Automation must never grant itself trust.
 *
 * The tests below try to break it from every direction that occurred to me: a revocation event
 * that claims automatic restoration, an acceptance forged with a non-editor actor, a second
 * clean observation arriving after a change, a manifest replayed twice, a record that was
 * withdrawn by an editor and then "corrected" by a robot. Every one of them must fail to grant
 * trust, and the record must be able to say why.
 */

const AT = '2026-09-17';
const evidence: AcceptedEvidence = {
  sourceId: 'src-a',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-2',
  acceptedOn: AT,
  volatility: 'procedural',
};

const dependency: PublicationDependency = {
  contentId: 'content-a',
  route: '/x',
  sourceIds: ['src-a'],
  mode: 'all-required',
  contentClass: 'procedural',
  fallback: 'neutral-notice',
  claim: 'A thing is so.',
};

const accept = (over: Partial<AcceptanceEvent> = {}): AcceptanceEvent => ({
  kind: 'acceptance',
  sourceId: 'src-a',
  contentId: 'content-a',
  actor: 'editor',
  decidedOn: AT,
  fingerprint: 'a'.repeat(64),
  reason: 'editor-accepted',
  ...over,
});

const revoke = (over: Partial<RevocationEvent> = {}): RevocationEvent => ({
  kind: 'revocation',
  sourceId: 'src-a',
  contentId: 'content-a',
  reason: 'evidence-changed',
  effectiveFrom: AT,
  restorationRequirement: 'human-acceptance',
  ...over,
});

/** A confirmed record, the way one is legitimately produced. */
function confirmed(): PublicationRecord {
  const record = applyEvent(unknownRecord('content-a', 'src-a'), accept(), AT);
  return { ...record, lease: leaseFor(evidence, 'content-a') };
}

describe('nothing starts trusted', () => {
  it('an unseen record is unknown, not confirmed', () => {
    const record = unknownRecord('content-a', 'src-a');
    expect(record.state).toBe('unknown');
    expect(mayPresentAsCurrent(record.state)).toBe(false);
    expect(record.reason).toBe('evidence-never-established');
  });

  it('a first observation cannot create trust, because only an acceptance can', () => {
    /*
     * There is no event an automated producer can construct that reaches `confirmed`. The
     * revocation type has no path to it and the acceptance type demands an editor.
     */
    let record = unknownRecord('content-a', 'src-a');
    record = applyEvent(record, revoke({ reason: 'evidence-not-comparable' }), AT);
    expect(record.state).not.toBe('confirmed');
    expect(mayPresentAsCurrent(record.state)).toBe(false);
  });

  it('a record with no lease is never presentable, whatever its state says', () => {
    const record = { ...confirmed(), lease: undefined };
    expect(safeState(record, dependency, AT).state).toBe('unknown');
  });
});

describe('automation may revoke', () => {
  it('a changed fingerprint moves a confirmed record to awaiting-review', () => {
    const record = applyEvent(confirmed(), revoke({ reason: 'evidence-changed' }), AT);
    expect(record.state).toBe('awaiting-review');
    expect(record.reason).toBe('evidence-changed');
    expect(mayPresentAsCurrent(record.state)).toBe(false);
  });

  it('prolonged unavailability moves it to unavailable, which is a different statement', () => {
    const record = applyEvent(
      confirmed(),
      revoke({ reason: 'evidence-unavailable-beyond-policy' }),
      AT,
    );
    expect(record.state).toBe('unavailable');
    expect(record.state).not.toBe('awaiting-review');
  });

  it('revocation drops the lease, so nothing can be presented as current afterwards', () => {
    const record = applyEvent(confirmed(), revoke(), AT);
    expect(record.lease).toBeUndefined();
    expect(safeState(record, dependency, AT).state).toBe('awaiting-review');
  });

  it('records a machine-readable reason for every transition', () => {
    const record = applyEvent(confirmed(), revoke(), AT);
    expect(record.history.at(-1)).toMatchObject({
      from: 'confirmed',
      to: 'awaiting-review',
      reason: 'evidence-changed',
    });
    expect(REASON_CODES as readonly string[]).toContain(record.history.at(-1)!.reason);
  });
});

describe('automation may NOT grant trust', () => {
  it('refuses an acceptance whose actor is not an editor', () => {
    /*
     * The runtime half of the asymmetry. A manifest is JSON on disk; the type is a promise
     * about code, not about a file that was parsed.
     */
    const forged = { ...accept(), actor: 'monitor' } as unknown as AcceptanceEvent;
    const record = applyEvent(applyEvent(confirmed(), revoke(), AT), forged, AT);
    expect(record.state).toBe('awaiting-review');
    expect(record.state).not.toBe('confirmed');
  });

  it('a revocation can never reach confirmed, whatever reason it carries', () => {
    for (const reason of REASON_CODES) {
      const record = applyEvent(confirmed(), revoke({ reason }), AT);
      expect(record.state, `revocation with reason ${reason}`).not.toBe('confirmed');
    }
  });

  it('a second clean observation does not lift a revocation on its own', () => {
    /*
     * The failure this whole design exists to prevent: a source changes, a revocation is
     * raised, and the next run sees a page that looks fine and quietly restores the claim.
     */
    let record = applyEvent(confirmed(), revoke({ reason: 'evidence-changed' }), AT);
    record = noteObserved(record);
    expect(record.state).toBe('awaiting-review');
    expect(
      mayRestoreAutomatically(record, {
        outcome: 'content-observed',
        fingerprint: 'a'.repeat(64),
        normalizerVersion: 'html-text-2',
      }),
    ).toBe(false);
  });

  it('a revocation claiming automatic restoration still cannot restore anything', () => {
    const record = applyEvent(
      confirmed(),
      revoke({ restorationRequirement: 'automatic-if-evidence-identical' }),
      AT,
    );
    expect(record.state).toBe('awaiting-review');
    expect(mayPresentAsCurrent(record.state)).toBe(false);
  });
});

describe('the one automatic door, and its lock', () => {
  const unavailable = () =>
    applyEvent(confirmed(), revoke({ reason: 'evidence-unavailable-beyond-policy' }), AT);

  it('opens when the evidence is byte-identical to what an editor accepted', () => {
    expect(
      mayRestoreAutomatically(
        unavailable(),
        {
          outcome: 'content-observed',
          fingerprint: 'a'.repeat(64),
          normalizerVersion: 'html-text-2',
        },
        'html-text-2',
      ),
    ).toBe(true);
  });

  it('stays shut for ANY changed fingerprint', () => {
    expect(
      mayRestoreAutomatically(
        unavailable(),
        {
          outcome: 'content-observed',
          fingerprint: 'b'.repeat(64),
          normalizerVersion: 'html-text-2',
        },
        'html-text-2',
      ),
    ).toBe(false);
  });

  it('stays shut when the record was revoked for a CHANGE rather than for silence', () => {
    const changed = applyEvent(confirmed(), revoke({ reason: 'evidence-changed' }), AT);
    expect(
      mayRestoreAutomatically(
        changed,
        {
          outcome: 'content-observed',
          fingerprint: 'a'.repeat(64),
          normalizerVersion: 'html-text-2',
        },
        'html-text-2',
      ),
    ).toBe(false);
  });

  it('stays shut for an expired lease, which needs a human re-reading', () => {
    const expired = applyEvent(confirmed(), revoke({ reason: 'lease-expired' }), AT);
    expect(
      mayRestoreAutomatically(
        expired,
        {
          outcome: 'content-observed',
          fingerprint: 'a'.repeat(64),
          normalizerVersion: 'html-text-2',
        },
        'html-text-2',
      ),
    ).toBe(false);
  });

  it('stays shut when the normalizer version differs', () => {
    expect(
      mayRestoreAutomatically(
        unavailable(),
        {
          outcome: 'content-observed',
          fingerprint: 'a'.repeat(64),
          normalizerVersion: 'html-text-1',
        },
        'html-text-2',
      ),
    ).toBe(false);
  });

  it('stays shut for every inconclusive outcome', () => {
    for (const outcome of ['access-blocked', 'timeout', 'availability-observed', 'not-found']) {
      expect(
        mayRestoreAutomatically(
          unavailable(),
          { outcome, fingerprint: 'a'.repeat(64), normalizerVersion: 'html-text-2' },
          'html-text-2',
        ),
        outcome,
      ).toBe(false);
    }
  });
});

describe('editorial positions are not overwritten by machines', () => {
  it('a withdrawn record is untouched by any revocation', () => {
    const withdrawn = applyEvent(confirmed(), accept({ reason: 'editor-withdrew' }), AT);
    expect(withdrawn.state).toBe('withdrawn');
    for (const reason of REASON_CODES) {
      expect(applyEvent(withdrawn, revoke({ reason }), AT).state, reason).toBe('withdrawn');
    }
  });

  it('a historical record is untouched by any revocation', () => {
    const historical: PublicationRecord = {
      ...confirmed(),
      state: 'historical',
      reason: 'declared-historical',
    };
    for (const reason of REASON_CODES) {
      expect(applyEvent(historical, revoke({ reason }), AT).state, reason).toBe('historical');
    }
  });

  it('an editor can restore a revoked record', () => {
    const revoked = applyEvent(confirmed(), revoke(), AT);
    const restored = applyEvent(revoked, accept({ reason: 'editor-restored' }), '2026-10-01');
    expect(restored.state).toBe('confirmed');
    expect(restored.reason).toBe('editor-restored');
  });
});

describe('revocation is monotonic and replay-safe', () => {
  it('applying the same revocation twice changes nothing the second time', () => {
    const once = applyEvent(confirmed(), revoke(), AT);
    const twice = applyEvent(once, revoke(), AT);
    expect(twice).toBe(once);
    expect(twice.history).toHaveLength(once.history.length);
  });

  it('applying the same acceptance twice changes nothing the second time', () => {
    const once = applyEvent(unknownRecord('content-a', 'src-a'), accept(), AT);
    expect(applyEvent(once, accept(), AT)).toBe(once);
  });

  it('a replayed old revocation cannot un-revoke a later acceptance', () => {
    let record = applyEvent(confirmed(), revoke(), AT);
    record = applyEvent(record, accept({ reason: 'editor-restored' }), '2026-10-01');
    const replayed = applyEvent(record, revoke({ effectiveFrom: AT }), '2026-10-02');
    /* It revokes again — which is SAFE. The danger would be the opposite direction. */
    expect(mayPresentAsCurrent(replayed.state)).toBe(false);
  });

  it('history is appended, never rewritten', () => {
    let record = confirmed();
    record = applyEvent(record, revoke(), AT);
    record = applyEvent(record, accept({ reason: 'editor-restored' }), '2026-10-01');
    record = applyEvent(record, revoke({ reason: 'lease-expired' }), '2026-11-01');
    expect(record.history.map((h) => h.to)).toEqual([
      'confirmed',
      'awaiting-review',
      'confirmed',
      'unavailable',
    ]);
  });
});

describe('unobserved runs are counted, not acted on immediately', () => {
  it('counts consecutive misses and resets on a success', () => {
    let record = confirmed();
    record = noteUnobserved(noteUnobserved(record));
    expect(record.unobservedRuns).toBe(2);
    expect(record.state, 'counting must not itself revoke').toBe('confirmed');
    record = noteObserved(record);
    expect(record.unobservedRuns).toBe(0);
  });
});

describe('safe state is deterministic for an explicit instant', () => {
  it('reads confirmed inside the lease and unavailable after it', () => {
    const record = confirmed();
    expect(safeState(record, dependency, AT).state).toBe('confirmed');
    const after = addDays(record.lease!.expiresOn, 1);
    const late = safeState(record, dependency, after);
    expect(late.state).toBe('unavailable');
    expect(late.reason).toBe('lease-expired');
  });

  it('evaluates expiry at read time, so a record written before a boundary is safe after it', () => {
    /*
     * The property the exported build depends on: the state is a function of the instant the
     * build supplies, not of anything frozen into the record when it was written.
     */
    const record = confirmed();
    const before = safeState(record, dependency, record.lease!.warnsFrom);
    const after = safeState(record, dependency, addDays(record.lease!.expiresOn, 1));
    expect(before.state).toBe('confirmation-expiring');
    expect(after.state).toBe('unavailable');
  });

  it('carries the fallback from the dependency, not a universal warning', () => {
    const suppressed = { ...dependency, fallback: 'suppress-record' as const };
    expect(safeState(applyEvent(confirmed(), revoke(), AT), suppressed, AT).fallback).toBe(
      'suppress-record',
    );
  });

  it('is identical across repeated evaluation', () => {
    const record = confirmed();
    expect(safeState(record, dependency, '2026-10-05')).toEqual(
      safeState(record, dependency, '2026-10-05'),
    );
  });
});

describe('combining several sources', () => {
  const state = (s: PublicationState) => ({
    contentId: 'content-a',
    state: s,
    reason: 'lease-active' as const,
    fallback: 'neutral-notice' as const,
  });

  it('all-required takes the worst', () => {
    expect(combine([state('confirmed'), state('awaiting-review')], dependency).state).toBe(
      'awaiting-review',
    );
  });

  it('any-sufficient is rescued by one good source', () => {
    const any = { ...dependency, mode: 'any-sufficient' as const };
    expect(combine([state('awaiting-review'), state('confirmed')], any).state).toBe(
      'confirmed',
    );
  });

  it('any-sufficient is NOT rescued by a pile of bad ones', () => {
    const any = { ...dependency, mode: 'any-sufficient' as const };
    const result = combine(
      [state('unavailable'), state('unknown'), state('awaiting-review')],
      any,
    );
    expect(mayPresentAsCurrent(result.state)).toBe(false);
    expect(result.state).toBe('awaiting-review');
  });

  it('an empty dependency is unsatisfied, never confirmed', () => {
    const result = combine([], dependency);
    expect(result.state).toBe('unknown');
    expect(result.reason).toBe('dependency-unsatisfied');
  });
});

describe('the vocabulary is honest', () => {
  it('declares no state that claims live verification', () => {
    for (const forbidden of ['verified', 'live', 'up-to-date', 'checked', 'open', 'current']) {
      expect(PUBLICATION_STATES as readonly string[]).not.toContain(forbidden);
    }
  });

  it('permits exactly two states to read as current', () => {
    const presentable = PUBLICATION_STATES.filter(mayPresentAsCurrent);
    expect([...presentable].sort()).toEqual(['confirmation-expiring', 'confirmed']);
  });

  it('every declared state is reachable through a transition or a constructor', () => {
    const reached = new Set<PublicationState>(['unknown']);
    reached.add(applyEvent(unknownRecord('c', 's'), accept(), AT).state);
    reached.add(applyEvent(confirmed(), revoke(), AT).state);
    reached.add(applyEvent(confirmed(), revoke({ reason: 'lease-expired' }), AT).state);
    reached.add(applyEvent(confirmed(), accept({ reason: 'editor-withdrew' }), AT).state);
    reached.add(safeState(confirmed(), dependency, confirmed().lease!.warnsFrom).state);
    reached.add('historical'); /* set editorially; the withdrawal test proves it is respected */
    for (const state of PUBLICATION_STATES) {
      expect(reached, `${state} is declared but unreachable`).toContain(state);
    }
  });
});
