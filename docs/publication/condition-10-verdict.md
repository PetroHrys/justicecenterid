# Condition 10, reassessed: failure injection and the verdict

**INTERNAL. NOT PUBLISHED.** Wave 55 (2026-09-17). Reassesses **only** the architectural
requirement _"a stale listing cannot remain silently open."_ It does not reassess vacancy
evidence, extraction, `JobPosting`, alerts, or launch a pilot — all of which remain where Wave 50
left them.

---

## 0. The verdict

> ## **PARTIAL**

Condition 10 has four independent legs, and this programme closed two of them completely, one
substantially, and one not at all.

---

## Reassessed in Wave 61, after the machinery ran for real

**The verdict is unchanged: PARTIAL.** What changed is the quality of the evidence behind three
of the four legs, and one live defect was found and fixed.

### What the first real run proved

The publication-safety workflow had never executed. Wave 61 dispatched it against `main` in dry
mode — the sweep cannot fire on a dispatch, and `dry_run` skips the commit, so no production
change was possible — and it completed successfully:

| Step                    | Result                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Offline audits          | passed                                                                                                             |
| Observation             | 141 sources, live                                                                                                  |
| Manifest generation     | 19 revocations written                                                                                             |
| Build with the manifest | 693 pages                                                                                                          |
| Publication audit       | manifest present and usable; **16 dependants not presentable; every one carrying its notice in the exported HTML** |
| Commit                  | **skipped** — nothing committed, nothing deployed                                                                  |

Legs 1, 2 and 3 were previously proved by rehearsal against synthetic manifests. They are now
proved by the machinery running end to end on live evidence: real observations produced real
revocations, which produced real degraded pages, which the audit confirmed rendered. That is a
stronger claim than before, and it is the claim those three legs were always making.

### The defect it exposed

Nine of the nineteen revocations were wrong, and would have been wrong every week for ever.

All nine came from availability-only sources — official PDFs and statute pages that carry no
fingerprint **by design**, because they embed generation timestamps that change the bytes without
changing the document. Comparing one to its baseline returned `baseline-not-content`, which
classified as `not-comparable`, which the generator maps to `evidence-not-comparable` and revokes
on. Every availability-only source in the corpus would have revoked its dependants on every
scheduled run while behaving exactly as designed.

The failure direction was safe — it over-revoked rather than under-revoked — but a monitor that
cries wolf on a schedule is the failure the runner's own header warns about, and it would have
taught an operator to ignore the one signal this system exists to send.

Fixed by the class the vocabulary was missing: `availability-confirmed`, which says the document
still answers and says nothing whatever about its content. Replaying the run's own report through
the fix takes 15 revoking sources to 6, and those 6 are genuine content differences.

### Leg 4 is still NOT MET, and the hook would not change that

`NETLIFY_BUILD_HOOK_URL` remains absent. No hook exists. Zero invocations were performed.

That is an operational blocker, and it is reported separately from this verdict. But the verdict
would not move even if it were lifted, and it is worth being exact about why:

- A scheduled hook **narrows the stale-output window**. It does not close it.
- It does not survive **its own failure**. A sweep that does not fire leaves the previous deploy
  serving, and nothing on the static host notices.
- It does not survive **build failure**. A build that fails leaves the previous deploy serving —
  which is the trap this programme's own definition document names: _"A failed safety workflow
  that leaves unsafe old output online is fail-open."_
- It does not survive **deployment failure**, for the same reason.

Leg 4 asks that an old deployment cannot indefinitely preserve a positive state through _ordinary_
failure. A scheduler is an ordinary thing that fails. Closing the leg needs request-time
enforcement or a genuinely independent watchdog — neither of which exists here, and the
request-time edge gate was assessed and rejected on its own merits in
`docs/publication/orchestration-decision.md`.

**Activating the hook would move this leg from NOT MET to NOT MET.** Saying otherwise would be
the exact failure `fail-closed-definition.md` was written to prevent.

| Leg                                                                                                                                                                 | State       | Why                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A time-sensitive positive state has a bounded trust lease**                                                                                                       | **MET**     | `expiresOn` is required, there is no `Infinity`, every duration is clamped, an unknown volatility gets the _shortest_ lease, and a lease cannot renew from a failed, blocked or changed observation         |
| **Expiry and revocation are enforced in reader-visible output, without JavaScript**                                                                                 | **MET**     | Proved by building on both sides of the boundary: a 2030 build renders the notice, a 2026 build does not, and the notice is in the served markup. `npm run rehearse:publication` re-proves it on every gate |
| **The robot cannot approve evidence; ordinary monitoring failure cannot renew trust**                                                                               | **MET**     | Four independent locks — schema, runtime actor check, one-file write, one-path commit — each sufficient alone                                                                                               |
| **Ordinary rebuild or deployment failure cannot indefinitely preserve the positive state, and scheduler failure is detected before the lease outlives its maximum** | **NOT MET** | A static artefact cannot change at a time boundary, and Netlify serves the last successful deploy indefinitely. No build, no change                                                                         |

**It is not MET, and saying otherwise would be the exact failure the definition document was
written to prevent.** From `fail-closed-definition.md` §2: _a failed safety workflow that leaves
unsafe old output online is fail-open_. Scheduler failure, build failure and deployment failure
all leave the previous artefact online, and nothing in this programme changes that.

**It is not NOT MET either.** Before this programme, a changed source produced a queue entry and
nothing else; a lease did not exist; an expired confirmation was indistinguishable from a fresh
one in the exported HTML. Three of the four legs are now closed and proved.

**It is not UNMEETABLE UNDER CURRENT HOSTING ARCHITECTURE.** Architecture B — a request-time
edge gate — would close the fourth leg on this provider today. It was rejected as
disproportionate to the measured exposure (three campaign-anchored sources, all already
presented as closed), not as impossible. `orchestration-decision.md` §2 records the analysis, and
the moment a live vacancy is published the proportionality argument reverses.

---

## 1. The forty scenarios

Executable unless stated. `rehearse` = `npm run rehearse:publication`, a gate step.
`inject` = `tests/publication/failure-injection.test.ts`. `wf` = `tests/monitoring/workflow.test.ts`.

| #   | Scenario                                    | Expected safe state                                   | Actual                                                               | Proof                 | Residual risk                                   | Operator action                                |
| --- | ------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------- | --------------------- | ----------------------------------------------- | ---------------------------------------------- |
| 1   | Changed source, safe publication            | Dependants revoked, notice rendered                   | As expected                                                          | rehearse 3            | —                                               | Review the queue entry                         |
| 2   | Changed source, build fails                 | **Previous deploy stays online**                      | As expected — **fail-open**                                          | orchestration §5      | **Stale positive visible**                      | Fix the build; it blocks all publishing        |
| 3   | Changed source, deploy fails                | **Previous deploy stays online**                      | As expected — **fail-open**                                          | orchestration §5      | **Stale positive visible**                      | Provider incident; roll forward when able      |
| 4   | Scheduler never starts                      | Nothing runs, nothing changes                         | As expected — **fail-open for evidence**                             | orchestration §5      | Tier 1 still holds every claim honest           | Activate the build hook (§6 there)             |
| 5   | Run exceeds its deadline                    | Partial coverage reported; no lease renewed           | As expected                                                          | inject 5              | Unobserved sources unprotected that run         | Narrow scope or raise the deadline             |
| 6   | Partial observation coverage                | Same                                                  | As expected                                                          | inject 5              | Same                                            | Same                                           |
| 7   | Manifest missing                            | Tier 2 silent; leases still decide                    | As expected                                                          | inject 7              | Revocations unknown until the next run          | None — this is the normal state today          |
| 8   | Manifest truncated                          | Degrade: all declared dependants fall back            | As expected                                                          | inject 8, rehearse 4  | Over-broad by design                            | Regenerate; investigate the writer             |
| 9   | Unsupported version                         | Degrade                                               | As expected                                                          | inject 9              | —                                               | Align the generator and the build              |
| 10  | Duplicate revocations                       | Refused, degrade                                      | As expected                                                          | inject 10             | —                                               | Regenerate                                     |
| 11  | Unknown source                              | Refused, degrade                                      | As expected                                                          | inject 11             | —                                               | The manifest and registry disagree; regenerate |
| 12  | Unknown content                             | Refused, degrade                                      | As expected                                                          | inject 12             | —                                               | Same                                           |
| 13  | Manifest from the future                    | Refused, degrade — no skew tolerance                  | As expected                                                          | inject 13             | A skewed CI clock degrades the site             | Fix the clock                                  |
| 14  | Manifest older than policy                  | Refused, degrade after 10 days                        | As expected                                                          | inject 14             | —                                               | **This is the Tier 2 dead-man switch**         |
| 15  | Fingerprint changed                         | No renewal; revocation                                | As expected                                                          | inject 15             | —                                               | Read the page, accept or correct               |
| 16  | Normalizer version changed                  | Not comparable; no renewal                            | As expected                                                          | inject 16             | Mass rebaseline needed                          | Follow the upgrade procedure                   |
| 17  | Baseline corrupt                            | No accepted evidence; nothing presentable             | As expected                                                          | inject 17             | Whole declared set falls back                   | `git checkout` the baseline                    |
| 18  | Artifact digest mismatch                    | **Not applicable**                                    | No artefact is consumed between jobs; the build reads the repository | orchestration §2      | Trust rests on GitHub commit integrity          | —                                              |
| 19  | Concurrent monitoring runs                  | Serialised                                            | As expected                                                          | inject 19, wf         | —                                               | —                                              |
| 20  | Concurrent deployments                      | Serialised by concurrency; Netlify deploys atomically | As expected                                                          | inject 20             | —                                               | —                                              |
| 21  | Replay of an old manifest                   | Idempotent; same states                               | As expected                                                          | inject 21             | A replay cannot restore trust, only withhold it | —                                              |
| 22  | Automatic restoration after change          | Refused                                               | As expected                                                          | inject 22             | —                                               | Editor must accept                             |
| 23  | Editor accepts a new baseline               | Claim restored, lease reissued                        | As expected                                                          | inject 23             | —                                               | —                                              |
| 24  | Restoration with mismatched evidence        | Refused                                               | As expected                                                          | inject 24             | —                                               | —                                              |
| 25  | Manual-only source dependency               | Audit refuses the declaration                         | As expected                                                          | inject 25             | —                                               | Observe it, or do not claim protection         |
| 26  | Availability-only dependency                | Cannot renew a content lease                          | As expected                                                          | inject 26             | Nine PDFs cannot show content change            | Re-read by hand                                |
| 27  | Redirect destination changed                | No renewal; revocation                                | As expected                                                          | inject 27             | —                                               | Confirm the new destination                    |
| 28  | 403 or bot challenge                        | Inconclusive; revokes nothing                         | As expected                                                          | inject 28             | Sustained blocks need the counter               | Record a limitation after three runs           |
| 29  | DNS failure                                 | Same                                                  | As expected                                                          | inject 29             | —                                               | Same                                           |
| 30  | Hosting provider unavailable                | Site unreachable                                      | **Not fail-open** — nobody reads a stale claim                       | definition §3         | Availability, not safety                        | Provider incident                              |
| 31  | JavaScript disabled                         | Identical output                                      | As expected                                                          | e2e 31                | —                                               | —                                              |
| 32  | 320 px viewport                             | No overflow                                           | As expected                                                          | e2e 32                | —                                               | —                                              |
| 33  | 200 % zoom                                  | No overflow                                           | As expected                                                          | e2e 33                | —                                               | —                                              |
| 34  | Read-only token where write is needed       | Step fails loudly; nothing published                  | As expected                                                          | inject 34             | Revocation delayed until fixed                  | Restore the permission                         |
| 35  | Rogue deploy step added                     | Guard fails                                           | As expected                                                          | inject 35, wf         | —                                               | —                                              |
| 36  | Production hook invoked from a pull request | No workflow runs on `pull_request`                    | As expected                                                          | inject 36, wf         | —                                               | —                                              |
| 37  | Secret printed in logs                      | Only a status code is echoed                          | As expected                                                          | inject 37, wf         | —                                               | —                                              |
| 38  | Revocation removed, evidence unchanged      | Lease still governs                                   | As expected                                                          | inject 38             | —                                               | —                                              |
| 39  | Build clock crosses a lease boundary        | State changes at the boundary                         | As expected                                                          | inject 39, rehearse 1 | —                                               | —                                              |
| 40  | Old artefact outlives its lease             | **Stays as built until something rebuilds**           | As expected — **fail-open**                                          | inject 40             | **The residual boundary**                       | Activate the build hook                        |

**Four scenarios are fail-open: 2, 3, 4 and 40.** They are the same failure wearing four hats —
nothing rebuilt — and they are the reason the verdict is PARTIAL.

---

## 2. What would make it MET

In order, cheapest first.

1. **Add `NETLIFY_BUILD_HOOK_URL`** (two steps, owner only, `orchestration-decision.md` §6).
   This closes scenario 4 for _time_ — a weekly forced rebuild means a lease cannot outlive its
   expiry by more than a week — and narrows 40 to the same window. It does **not** close 2 or 3.
2. **Alert on a failed publication run.** Turns 2 and 3 from silent into noticed. Noticing is not
   closing, and `fail-closed-definition.md` §2 is explicit that a notification is not a solution
   — but an unnoticed failed deploy is strictly worse than a noticed one.
3. **Architecture B, a request-time edge gate**, for genuinely time-sensitive content only. This
   is what closes 2, 3, 4 and 40 completely, and it is the right answer if and when a live
   vacancy is published — not before.

**Condition 10 becomes MET at step 3, and not before.** Steps 1 and 2 shrink the window; only
request-time enforcement removes the dependency on something having rebuilt.

---

## 3. Is vacancy architecture now technically unblocked?

**No, and for two separate reasons — one of which this programme did move.**

- **Infrastructure**: still blocked, but differently. Wave 50 recorded that "the rebuild half
  does not exist". It now exists: leases, revocation, a manifest the build consumes, and a safe
  rendering path, all proved. What remains is the fourth leg — enforcement without a rebuild —
  which for a vacancy is not optional, because a vacancy's positive state decays continuously
  rather than at a date a person chose.
- **Evidence**: entirely unmoved, and it was always the harder half. Wave 50 found zero of twelve
  destinations publishing a closing condition, a status, or `JobPosting` data. This programme
  looked at none of that and changed none of it.

The `future-time-sensitive` content class exists, has no members, and carries the one fallback
that is exempt from proportionality: `suppress-record`. A vacancy cannot be published without
choosing a fallback, and the only one available to it hides the record entirely once its
evidence goes. That is the hook a future pilot would use, and it is deliberately the strictest
one in the vocabulary.
