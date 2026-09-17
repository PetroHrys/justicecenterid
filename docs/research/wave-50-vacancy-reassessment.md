# Vacancy readiness, reassessed against what was built

**INTERNAL. NOT PUBLISHED.** Wave 50 (2026-09-17). Supersedes nothing in
`docs/research/wave-44-vacancy-decision.md`; it re-runs that decision against the monitoring
system Waves 46–49 actually delivered.

---

## 0. The decision

**DEFERRED WITH EXPLICIT EVIDENCE GAP.**

Vacancies published: **0**. `JobPosting` blocks in the exported output: **0**. The content model
still cannot express an opening. Every guard from Wave 44 stands.

The verdict is not "DECLINED" and the difference matters. Wave 44 declined because condition 10
was **unmeetable by this architecture** — there was no scheduled process at all, and the
platform could not know that a statement would stop being made when it stopped being true. That
is no longer the case: a weekly observer exists, it produces an evidence trail, and a removed
listing would surface as `not-found` within seven days. The architectural objection that
grounded the refusal has been half removed by this programme.

What blocks a pilot now is narrower, more specific, and **not ours to fix**: the official pages
do not publish openings, statuses, or closing conditions. That is an evidence gap, it is named
precisely below, and it is testable — which is what makes "deferred" the honest word rather than
a softer one.

---

## 1. The evidence, gathered 2026-09-17

Twelve of the thirteen recruitment destinations were fetched and read (the thirteenth is a PDF).
The question was narrow: does any of them publish an explicit opening, an explicit status, or a
reliable closing condition?

| Finding                                                        | Result      |
| -------------------------------------------------------------- | ----------- |
| Destinations carrying `JobPosting` structured data             | **0 of 12** |
| Destinations stating an explicit application closing date      | **0 of 12** |
| Destinations stating a machine-readable open/closed status     | **0 of 12** |
| Destinations carrying a dated **intake** plus a call to action | **2 of 12** |

### The two that come closest, and why they still fail

**New Zealand.** `newcops.govt.nz` carries a banner: _"Apply now to join the next Auckland
recruit wing, starting on 8 February 2027."_ This is the strongest vacancy-shaped signal in the
corpus — a call to action, a named intake, a date.

It is not a vacancy. **8 February 2027 is a START date, not a closing date.** Publishing "open
until 8 February 2027" would be an inference, and a wrong one: applications for a recruit wing
close well before the wing starts, and the page does not say when. A listing built on that
inference would be presented as open for months after it had closed, which is precisely the
failure this gate exists to prevent.

**Berlin.** `110prozent.berlin.de` carries _"Einstellung zum 01.03.2027: Jetzt bewerben!"_ —
appointment from 1 March 2027, apply now. Identical shape, identical failure: an appointment
date is not an application window.

### The two that looked like signals and are not

**England and Wales.** "Open for applications" appears on `joiningthepolice.co.uk`, and reading
the sentence settles it: _"Forces will advertise when they are open for applications to the
Special Constabulary."_ It is a statement about what forces do, not a status. "Vacancies"
appears in _"check their website for vacancies"_ — advice to look elsewhere.

**Ireland.** "Closing date" appears on the Garda careers FAQ in _"By the closing date of the
competition applicants must:"_ — a reference to the existence of a closing date, with no date
attached.

### The finding that carries the most weight

**Not one of the twelve publishes `JobPosting` structured data.** These are the organisations
doing the recruiting, on their own recruitment pages, and none of them models what it publishes
as a job posting. That is not an oversight on twelve independent sites. It is evidence about the
domain: what these pages carry are **conditions of service**, and a competition is announced
elsewhere, on a timetable the page does not state.

---

## 2. The ten conditions, re-run

Wave 44's assessment in the middle column; this wave's in the right, with what changed.

| #   | Condition                                       | Wave 44                 | Wave 50                           | What changed                                                                              |
| --- | ----------------------------------------------- | ----------------------- | --------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | Official primary source                         | MET                     | **MET**                           | Unchanged, and now continuously re-observed                                               |
| 2   | Explicit opening                                | NOT MET                 | **NOT MET**                       | Re-verified 2026-09-17. Still zero of twelve                                              |
| 3   | Explicit employer                               | PARTIAL                 | **PARTIAL**                       | Unchanged. Structurally unmeetable for England and Wales                                  |
| 4   | Explicit current status                         | NOT MET                 | **NOT MET**                       | Re-verified. No machine-readable status anywhere; "apply now" is page copy                |
| 5   | Official application destination                | MET                     | **MET**                           | Unchanged                                                                                 |
| 6   | Observed/verified timestamp                     | MET                     | **MET, and stronger**             | Observation instants, fingerprints and an accepted baseline now exist                     |
| 7   | Reliable closing/status semantics               | NOT MET                 | **NOT MET**                       | Re-verified. The only dates found are intake START dates                                  |
| 8   | Refresh workflow                                | PARTIAL                 | **MET**                           | A scheduled weekly workflow now runs unattended and produces a queue                      |
| 9   | Expiration/removal workflow                     | NOT MET                 | **PARTIAL**                       | Removal is _detected_ within seven days; removal is still a person editing and rebuilding |
| 10  | **A stale listing cannot remain silently open** | **NOT MET, UNMEETABLE** | **NOT MET, NO LONGER UNMEETABLE** | See §3                                                                                    |

Two conditions improved, one moved from impossible to merely unbuilt, and the three that decide
the outcome did not move at all — because they were never about our architecture.

---

## 3. Condition 10, precisely

Wave 44 named three ways to meet it and rejected all three. One of them was:

> _a scheduled rebuild pipeline that re-reads every vacancy source and fails closed (Wave 46
> candidate B — recruitment monitoring automation)_

That is the path this programme took, and it delivered the **re-reading** half. What it
deliberately did not deliver is the **rebuild** half, and the reason is in
`.github/workflows/source-monitor.yml`: the workflow holds `contents: read` and cannot write,
commit, build or deploy. That was not an oversight — a workflow able to publish could accept its
own findings, and the whole persistence design rests on it being unable to.

So the state of condition 10 is exact:

- **A stale listing would not remain _silent_.** The monitor would observe the page weekly,
  detect the change or the 404, and file a queue entry with an evidence trail.
- **A stale listing would remain _open_.** Nothing rebuilds the site. Between the detection and
  a person acting, the published page would still say what it said.

Seven days of a wrong "open" is better than indefinite silence, and it is not good enough. A
person reading a vacancy listing is making a decision on it today.

---

## 4. The nine architectural requirements, assessed

The brief sets a higher bar than condition 10 alone: it is not enough that monitoring can detect
a page change.

| Requirement                                           | Status      | Evidence                                                                                                                                                                     |
| ----------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identify a specific vacancy                           | **NO**      | The comparator fingerprints a whole page. It cannot locate a vacancy within one, and building an extractor per publisher is a scraper that breaks silently on every redesign |
| Identify the employer                                 | **PARTIAL** | Recorded per destination; unmeetable for the 43 forces of England and Wales                                                                                                  |
| Identify an application destination                   | **PARTIAL** | The recruitment page, not a specific application                                                                                                                             |
| Establish an opening or publication state             | **NO**      | Nothing in the observation layer extracts a status, and no page publishes one                                                                                                |
| Establish or safely derive a closing condition        | **NO**      | Zero of twelve. Deriving one from an intake date would be an inference                                                                                                       |
| Cease presenting as open after expiry                 | **NO**      | No automatic rebuild, by design                                                                                                                                              |
| Handle removed, extended, cancelled, altered          | **PARTIAL** | Removal is detected as `not-found`; extension and alteration are indistinguishable from any other content difference                                                         |
| Retain an evidence trail                              | **YES**     | The committed baseline, bounded history, and the run report. This is the one requirement the programme fully delivered                                                       |
| Avoid treating general recruitment pages as vacancies | **YES**     | Structural: `RecruitmentDestination` has no status, no opening date, no closing date, no salary, and a guard asserts each absence                                            |

**Two of nine.** Not a near miss.

---

## 5. What is NOT built, and stays not built

- **No `Vacancy` or `Job` entity.** The minimum viable record would need an employer, a status
  and a closing condition, and two of those three cannot be sourced.
- **No `JobPosting` structured data.** A structural guard parses every exported page and fails
  on it. Note the symmetry: the publishers do not emit it either.
- **No vacancy lifecycle.** `OPEN / CLOSED / EXPIRED / STATUS UNKNOWN` remains specified in the
  Wave 44 document and unbuilt, and the observation that killed it then is still true — **every
  destination would be `STATUS UNKNOWN`**, and a lifecycle whose only reachable state is
  "unknown" should not ship.
- **No countdown, no deadline, no "apply now".** Guarded on the rendered page.

---

## 6. Alerts, reassessed — three different products

Wave 44 evaluated alerts as one thing. They are three, and this programme changed the answer for
exactly one of them.

### 6a. A content-change feed — **now possible, and still not built**

Wave 44 said this needed "a scheduled process that re-reads sources and detects change", and
noted that the `health` vocabulary had no `content-changed` state "because nothing currently
observes content over time". Both are now false: the process exists, and `content-changed` is in
the vocabulary.

So the blocker is no longer capability. It is **editorial**: the monitor detects that text
differs, not that a fact changed, and a feed of raw differences would publish "something moved
on this page" a hundred times for every time it mattered. A feed worth reading would carry
_reviewed_ changes — which is a feed of editorial decisions, and this platform already has one:
`/feed.xml`.

**Decision: not built. The honest version of it already exists.**

### 6b. Editorial alerts — **built, and they are not alerts**

The queue is the editorial alert, and it is pull rather than push: a weekly artifact and a
command. It needs no subscriber, no consent record and no delivery. Push would add a mail
system to serve an audience of the people who maintain this repository.

**Decision: the queue is sufficient.**

### 6c. User-facing vacancy alerts — **blocked, and blocked harder than in Wave 44**

An alert that a competition has opened is a vacancy claim delivered by email. It inherits every
unmet condition above, and adds a promise of timeliness that makes lateness worse than silence.

**Decision: declined. No change.**

### Unchanged across all three

**No email address is collected, no account exists, and neither is built by this programme.** A
sign-up box with no backend is not a placeholder — it is a promise to contact someone that
nothing can keep, and an address collected with no lawful basis and no way to erase it is a live
problem from the first one.

---

## 7. What would reverse this

In order. The first two are not ours.

1. **A publisher that states a closing condition.** One official destination publishing an
   application window — a date, or "closes when N applications are received" — would move
   condition 7 for that system. Without it there is nothing to expire against, and everything
   below is moot.
2. **A publisher that states a status.** Ideally `JobPosting` structured data, which would make
   conditions 2 and 4 machine-readable rather than inferred. None of the twelve does today.
3. **An automatic build that fails closed.** A scheduled job that rebuilds when a vacancy source
   changes, and renders any listing whose closing condition has passed, or whose source could
   not be observed, as CLOSED. This is buildable and is the natural Wave 51 work — but building
   it before 1 and 2 would be building a mechanism with nothing to drive it.
4. **A per-vacancy extractor.** Only after 1 and 2, and only if it can be made to fail loudly. A
   scraper that silently stops finding the closing date on a redesigned page is worse than no
   listing, because it fails towards "still open".

**A bounded pilot becomes arguable when 1, 2 and 3 hold for at least two systems.** Until then
the platform would be inferring the one fact — when this closes — that the reader is relying on.

---

## 8. The rule this wave was tested against

Wave 44 put it in one sentence and it survives intact:

> _It must know that the statement will stop being made when it stops being true._

It now knows within seven days that the statement has become questionable. It still cannot stop
making it. That is real progress and it is not the threshold.
