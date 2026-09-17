# Alerts — evaluation

**INTERNAL. NOT PUBLISHED.** Wave 44 (2026-09-14). W44.10.

**Decision: NO ALERTS. NO SIGN-UP UI. NO EMAIL CAPTURE OF ANY KIND.**

Zero forms were added. There is no input element anywhere in the new Wave 44 output, and a
guard asserts it.

---

## 1. The rule that decides it

The brief's instruction is short and complete: **do not build fake notification UI without a
backend.** This platform is a static export. It has:

- no server that runs on a schedule;
- no database;
- no email sender;
- no subscriber store;
- no consent record, and no way to honour an unsubscribe.

A sign-up box would therefore be a form that collects an email address and does nothing with
it. That is not a placeholder for a feature. It is a lie told to a reader who is asked to
believe they will be contacted, and — because an email address collected without a lawful basis
or a way to erase it is a live data-protection problem, not a stylistic one — it is a liability
the moment the first address arrives.

---

## 2. The four alert types, assessed anyway

Assessed on the assumption that the backend problem were solved, because the conclusions differ
and a future wave should inherit them.

| Alert type                     | Would it be useful?                                                                                                                                                                                                                                                                                          | What it needs that does not exist                                                                                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Email alerts** (any kind)    | Depends entirely on the trigger                                                                                                                                                                                                                                                                              | Subscriber store, consent record, unsubscribe, sender reputation, bounce handling                                                                                                             |
| **Country/system alerts**      | **Yes, and this is the honest one.** "Tell me when the Scottish eligibility requirements change" is answerable from evidence this platform already tracks — `verifiedOn` moved, `health` changed, a claim was corrected                                                                                      | A scheduled process that re-reads sources and detects change. Wave 41's `health` vocabulary deliberately has no `content-changed` state, because nothing currently observes content over time |
| **Institution alerts**         | Marginal. Institutions are `structural` volatility — a three-year review window. An alert stream that fires once every few years is not a product                                                                                                                                                            | Same as above, plus a reason to exist                                                                                                                                                         |
| **Recruitment opening alerts** | **Highest demand, and blocked hardest.** This is the live-vacancy problem wearing a different hat: an alert that a competition has opened is a vacancy claim delivered by email, and an alert that fires late or never is worse than a page that is merely stale, because the reader was promised timeliness | Everything in condition 10 of the pilot gate (see the vacancy decision, §3), plus delivery                                                                                                    |

The ordering is the useful result. The alert a reader would most want — "tell me when they are
hiring" — is the one this platform is furthest from being able to keep honest, and the one it
could most nearly build — "tell me when what we published about this system changed" — is a
**freshness** product rather than a jobs product.

---

## 3. What exists instead, and why it is not a workaround

`/feed.xml` already publishes what changes on this platform. It is pull rather than push, holds
no personal data, needs no consent, cannot fail silently, and is honest about what it is: a
record of what this publication did, not a claim about what a police force is doing.

That is the correct boundary. This platform can truthfully alert on **its own** changes. It
cannot truthfully alert on **an employer's** changes, because it does not observe them. Until
something observes them on a schedule, an alert product would be reporting the timing of our
own reading as though it were the timing of their decisions.

---

## 4. If a future wave builds this

In order, and none of it skippable:

1. Scheduled source re-reading that detects change (Wave 46 candidate B). Without it every
   alert type above is undeliverable.
2. A `content-changed` health state, introduced only once something actually observes content —
   Wave 41 left it out deliberately for this reason.
3. Consent, storage, erasure and unsubscribe, designed before any address is collected.
4. Country/system change alerts first, as the only type whose promise matches the evidence.
5. Recruitment opening alerts last, and only after a live vacancy pilot has itself passed all
   ten conditions.

Building 5 before 1 is the failure this wave declined.
