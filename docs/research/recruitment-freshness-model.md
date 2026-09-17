# The recruitment freshness model

**INTERNAL. NOT PUBLISHED.** Built in Wave 41 (2026-09-13) as the prerequisite for Waves 42–45.

---

## 1. Why this exists before any further scale

The Waves 36–40 report ended with a recommendation and a reason: _scale before freshness
produces exactly the stale directory the programme forbids_. At that point every source
carried a `verifiedOn` date and nothing in the repository did anything with it. There was no
way to answer "what should we check next", and no way to tell a fact that changes every
competition from one that changes when a statute does.

So this is the first wave of the programme, and the three that follow depend on it.

## 2. The smallest coherent model

Four fields, three of them new. Nothing was added that an existing field already carried.

| Field            | Meaning                                                                      | Status                     |
| ---------------- | ---------------------------------------------------------------------------- | -------------------------- |
| `verifiedOn`     | When a person read the source and confirmed it says what the citation claims | existing                   |
| `accessedOn`     | When the URL was last checked to still serve that document                   | existing, now load-bearing |
| `volatility`     | How fast what this source establishes changes                                | **new**                    |
| `health`         | Whether the URL still resolves to the cited document                         | **new**                    |
| `campaignAnchor` | What a campaign-scoped source is anchored to                                 | **new**                    |

**No fourth date was added.** The brief asked to distinguish "source last checked" from "fact
last substantively verified"; `accessedOn` and `verifiedOn` already were those two things, and
were being used interchangeably. Giving them distinct meanings cost nothing and a
`sourceLastCheckedOn` field would have been a third name for a second concept.

**`reviewDueOn` was considered and rejected.** A stored due date goes stale the moment the
window changes and has to be recomputed across the corpus. `reviewPriority(source, asOf)`
derives it, so changing a window is a one-line decision rather than a migration.

### Volatility

Named for what the facts ARE, not for a speed. "High volatility" invites a reader to think a
fact is unreliable, when what is true is that it belongs to a dated competition.

- **`structural`** — who recruits, which body trains, how the service is constituted. Changes
  when a statute changes. Window: **1095 days**.
- **`procedural`** — entry routes, qualification types, training duration, probation shape.
  Changes with policy cycles. Window: **365 days**.
- **`campaign`** — anything anchored to a named competition or intake. Window: **60 days**.

### Health

`healthy` · `redirected` · `unreachable` · `archived` · `no-longer-the-cited-document` ·
`unknown`.

**`content-changed` is deliberately absent.** Detecting it would mean distinguishing a changed
cookie banner from a changed requirement. A full-page hash monitor that calls itself
intelligence cries wolf until it is ignored, and then the one real change is ignored with it.
What this platform can honestly record is whether the URL resolves, where it resolves to, and
whether a person re-read it — which is `accessedOn` plus `verificationMethod`.

## 3. Review priority: tiers, not a score

`overdue` › `due` › `scheduled` › `unclassified`. Deliberately tiers. A numeric score invites
tuning until the queue looks comfortable, and nobody can say afterwards what a 7.2 meant.

Rules, first match wins, so the reason returned is always the most urgent one:

1. No volatility → `unclassified`. It cannot be scheduled.
2. Health not `healthy` → `overdue`. A URL that does not resolve to the cited document cannot
   support a current claim, whatever its age.
3. Verification date in the future → `overdue`. That is a data error, not freshness.
4. Age beyond the window → `overdue`.
5. Age beyond half the window → `due`.
6. Otherwise → `scheduled`.

## 4. The determinism rule, which is the hard part

A freshness system whose tests go red because the clock moved is worse than none: it teaches a
team to ignore a red branch, and the next real failure is ignored with it.

The split is absolute:

- **`reviewPriority()` is pure.** It takes an explicit `asOf` and has no access to the clock.
  Tests call it with frozen dates — `2026-09-06`, `2026-10-07`, `2028-09-06` — and assert exact
  tiers. An unchanged commit gives the same answer in 2026 and in 2030.
- **`npm run audit:freshness` reads the clock.** It prints a queue and is not part of the gate.
- **No test asserts "nothing is overdue".** That would be true today and false in ninety days
  for reasons having nothing to do with the commit under test.
- **A guard asserts the test file itself never reads the clock**, so the rule cannot be broken
  later by an edit that looks harmless.

The audit exits non-zero for exactly two things, and both are wrong on _any_ as-of date: a
classified source with no verification date, and a verification date in the future.

## 4a. Every date in this corpus is a UTC date

Learned the hard way, within an hour of the fields existing.

Wave 42 dated eleven new sources `2026-09-14`, because that was the local date in CEST when
they were fetched. The UTC date was still `2026-09-13`. The very first run of
`npm run audit:freshness` after that edit reported all eleven as **"verification date is in the
future"** and tiered them `overdue`.

Nothing was wrong with the sources. What was wrong was mixing two timebases in a system that
computes ages in days: a local date and a UTC date differ by up to a day, and a one-day error
is the difference between `scheduled` and a data defect on a 60-day window.

**The rule: `verifiedOn`, `accessedOn` and `factsVerifiedOn` are UTC dates.** The audit says so
in its own header line, the pure function compares `Date.UTC` values, and the
`LAST_WORKING_DATE` guard in the test suite is a UTC date with the reason recorded beside it.

This is also the first thing the freshness system caught, one wave after being built, and it
caught it in its own author's work. That is the argument for building it before the scale
rather than after.

## 5. What the reader is told

Two dates, two claims, at month precision:

> Facts verified: September 2026
> This is a static reference page, not a live feed — check anything you intend to act on with
> the official source.

"Sources last checked" appears only when it is a _different month_ from the verification date,
because otherwise it is two identical strings pretending to be rigour.

Where a page rests on a campaign-scoped source the reader is told what it was anchored to,
above the rules rather than below them:

> _Garda Trainee Information Booklet_ is anchored to the 2024 Garda Trainee competition, whose
> age window closed at midnight on 8 February 2024.

No "Updated today". No stale badge computed from elapsed time — an alarmist label on a page
whose facts have not changed is as misleading as a fresh one on a page whose facts have.
