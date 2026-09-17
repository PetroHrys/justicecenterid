# What "fail-closed" means for JusticeCenterID

**INTERNAL. NOT PUBLISHED.** Wave 51 (2026-09-17). Written **before** implementation, because a
definition written afterwards is a description of whatever got built.

---

## 1. The definition

> A claim is **fail-closed** only if a reader cannot continue seeing an unqualified
> positive, current, or open state after the evidence lease, expiry boundary, or revocation
> condition supporting it has passed.

The load-bearing words are **reader** and **seeing**. Fail-closed is a property of what is on
the screen, not of what is in the repository, the queue, the artifact, or anyone's inbox.

## 2. What does not prove it

None of these, alone or together, makes a claim fail-closed. Each leaves the previous positive
statement visible to a reader:

| Not proof                                                                  | Why                                                                                 |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Creating an issue                                                          | An issue is a message to us                                                         |
| Uploading a CI artifact                                                    | Nobody reading the site can see it                                                  |
| Sending an editorial notification                                          | Same                                                                                |
| Failing a workflow                                                         | A red tick changes no published byte                                                |
| Failing a build                                                            | **The previous deployment stays online.** This is the single most seductive mistake |
| Recording a queue entry                                                    | A queue is a plan                                                                   |
| Changing a repository file without publishing it                           | The repository is not the site                                                      |
| Scheduling a rebuild that might never complete                             | A scheduled intention is not an outcome                                             |
| Relying solely on browser JavaScript                                       | A reader with JS off sees the stale state; so does a crawler                        |
| Expecting a human to notice                                                | The whole point is that humans do not, reliably                                     |
| Retaining the previous production deployment after the safe rebuild failed | **Fail-open, by definition**                                                        |

**A failed safety workflow that leaves unsafe old output online is fail-open.** That sentence is
the test this programme is measured against.

## 3. Eight failure classes, which are not the same thing

Conflating these is how systems come to be described as fail-closed when they are not.

| #   | Class                         | What fails                                  | Who can fix it            | Does it leave stale output online?                           |
| --- | ----------------------------- | ------------------------------------------- | ------------------------- | ------------------------------------------------------------ |
| 1   | **Content semantics**         | The claim itself decays and says so nowhere | Us, in the content model  | **Yes — and this is the only class we can close completely** |
| 2   | **Build failure**             | `next build` exits non-zero                 | Us                        | Yes: the previous deploy survives                            |
| 3   | **Deployment failure**        | The build succeeds, publishing does not     | Us + provider             | Yes                                                          |
| 4   | **Scheduler failure**         | The cron never fires                        | GitHub                    | Yes, silently — the worst of the infrastructure classes      |
| 5   | **Monitoring incompleteness** | Some sources not observed                   | Us (coverage is reported) | Yes for the unobserved subset                                |
| 6   | **Source failure**            | The publisher is down or blocks us          | Nobody                    | No — an inconclusive observation must never renew or revoke  |
| 7   | **Hosting-provider failure**  | Netlify is down                             | Netlify                   | No: the site is unreachable, so nothing stale is read        |
| 8   | **Total platform outage**     | Everything down                             | —                         | No, for the same reason                                      |

Classes 7 and 8 are outside any architecture's reach and are **not** fail-open: an unreachable
site shows nobody a stale claim. Classes 2, 3 and 4 are the dangerous ones, because the site
stays up and keeps serving the last good artifact.

## 4. The architectural truth this platform has to live with

> **A static artifact served without request-time logic cannot change its own presented state at
> a time boundary.**

The hosting is confirmed (§6 of `docs/publication/hosting-architecture.md`): Netlify, repository
connected, `main` builds and publishes `out/` atomically. There is no request-time logic and the
CSP forbids adding any.

Three consequences follow, and they are the whole design:

1. **A claim whose truth decays cannot be made safe by static hosting alone.** It can only be
   made safe by rebuilding before the boundary, by request-time enforcement, or by not decaying.
2. **Therefore the primary guarantee must live in content semantics** — class 1, the only class
   we can close completely. A claim stated relative to a disclosed observation instant ("as of
   September 2026") does not decay; it is as true in 2030 as on the day it was written.
3. **Rebuild-on-revocation is an improvement, not the guarantee.** It narrows the window between
   evidence changing and the site reflecting it. It cannot close the window, because the trigger,
   the build and the deploy can each fail while the old artifact stays online.

Any claim that this platform is "fail-closed" that rests on point 3 alone is false.

## 5. The two-tier guarantee this programme builds

**Tier 1 — structural, unconditional, no infrastructure required.**
A time-decaying positive claim must be _inexpressible_ unless it carries a lease, and any leased
claim must render its boundary in the exported HTML. Enforced by types and by structural output
tests. Survives every failure class in §3, including total scheduler failure, because it does not
depend on anything running.

**Tier 2 — evidence-driven, infrastructure-dependent.**
When a source changes, is lost, or exceeds an unavailability threshold, a machine-generated
revocation manifest causes the next build to render dependent content in a safe state. Narrows
the exposure window. Depends on the scheduler, the build and the deploy, and therefore carries
the residual risk in §6.

Tier 1 is why a scheduler outage is survivable. Tier 2 is why a changed source is noticed.

## 6. The residual boundary, stated precisely

With repository-triggered static hosting and no request-time logic:

- **If the scheduler never runs**, no revocation is generated and the site keeps serving the
  last artifact. Tier 1 keeps every claim on it honest; Tier 2 contributes nothing.
- **If the build fails**, the previous deploy stays online. Same position.
- **If the deploy fails**, likewise.
- **There is no dead-man switch that a static host can enforce on our behalf.** Netlify will
  serve the last successful deploy indefinitely and is right to.

This is why §5 puts the guarantee in Tier 1. It is also why **condition 10 cannot be marked MET
on the strength of a rebuild pipeline**, and Wave 55 assesses it on that basis rather than on
intention.

## 7. Measured exposure, as of 2026-09-17

The reason this programme is tractable: almost nothing on this platform decays today, and that
is the result of three previous refusals rather than luck.

| Volatility class | Sources | Decays?                                   |
| ---------------- | ------- | ----------------------------------------- |
| `structural`     | 89      | No. Changes when a statute changes        |
| `procedural`     | 16      | Slowly. Entry routes and training lengths |
| `campaign`       | **3**   | **Yes — these are the exposure**          |

The three campaign-anchored sources, and what depends on them:

| Source                             | Anchor                                                                         | Dependent content                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `ie-garda-eligibility-regulations` | The 2024 Garda Trainee competition, age window closed midnight 8 February 2024 | `dossiers/ireland.ts`, `guides/law-enforcement.ts`, `recruitment-destinations.ts` |
| `ie-garda-trainee-booklet-2024`    | The same competition                                                           | `dossiers/ireland.ts`, `guides/law-enforcement.ts`                                |
| `no-politihogskolen-opptakskrav`   | An annual admission cycle with March deadlines                                 | `dossiers/norway.ts`, `recruitment-destinations.ts`                               |

**All three are already presented as historical or cycle-anchored**, because Wave 41 made
`campaignAnchor` a required field and Wave 44 made the destination that cites the Garda booklet a
`campaign-document` whose stated limit begins "IT IS A CLOSED COMPETITION."

So the current fail-open exposure is **not a live stale-positive claim**. It is the absence of a
mechanism that would stop one being introduced, and the absence of any response when a
`procedural` or `structural` source changes underneath a claim that does not decay but may become
wrong.

That is what Waves 51–55 build: the mechanism, proved, before there is anything urgent for it to
protect. Building it the other way round is how platforms end up with a stale listing and a
plan to add safety later.

## 8. What this programme will and will not claim

**Will claim**, if the tests prove it:

- a time-decaying positive claim cannot be expressed without a lease;
- a leased claim renders its boundary in exported HTML, with JavaScript disabled;
- a changed source revokes its declared dependants at the next build;
- automation can revoke and can never accept;
- an invalid manifest never produces a trusted state.

**Will not claim**:

- that ordinary scheduler, build or deploy failure cannot leave a previous artifact online. It
  can, it is documented in §6, and no amount of workflow engineering changes it on this hosting.
