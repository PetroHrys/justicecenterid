# The editorial review queue, and what the reader is told

**INTERNAL. NOT PUBLISHED.** Wave 49 (2026-09-17).

---

## 1. Urgency is not severity

The single decision that shapes the queue. A campaign source three weeks past its window is
**urgent** and nothing is wrong with it. A structural source returning 404 is **severe** and
could sit for a month without harm. Sorted together by one number they produce an order nobody
can defend, and the response to an indefensible order is to stop reading the queue.

So every entry carries both, and both are named rather than scored:

| Severity  | Means                                                             |
| --------- | ----------------------------------------------------------------- |
| `broken`  | The document is gone, or a redirect went somewhere it must not    |
| `changed` | The document differs from the state an editor accepted            |
| `blocked` | We could not observe it. **This says nothing about the document** |
| `none`    | Nothing is wrong; the freshness schedule wants a re-read          |

| Urgency     | Means                    |
| ----------- | ------------------------ |
| `now`       | This week                |
| `soon`      | Before the window closes |
| `scheduled` | When convenient          |
| `none`      | Not waiting on anybody   |

**No score.** A number invites tuning until the queue looks comfortable, and afterwards nobody
can say what a 7.2 meant. Wave 41 made the same choice for review tiers, and the reasoning is
the same: a named band is either right or arguable, and the argument is about the rule.

---

## 2. Rule order

First match decides, so the reason returned is always the most serious one rather than a list.

1. **Broken** — `not-found`, `rejected-unsafe-url`, `unreachable`.
2. **Changed** — a change class that needs review.
3. **Stale** — the freshness model says `overdue`, `due`, or `unclassified`.
4. **Blocked** — an inconclusive observation.

Blocked is **last**, and that ordering is the editorial argument in miniature: a 403 tells us
about our own access and nothing about the document. It is in the queue at all only so that a
host blocking us every week becomes visible as a standing limitation rather than as recurring
noise.

---

## 3. One entry per source

Always. A source that is simultaneously 404, overdue and blocked is **one problem to a person**,
and listing it three times is how a queue of forty real items becomes a hundred and twenty that
nobody finishes. Deduplication keeps the worst severity.

---

## 4. Determinism

`buildQueue(inputs, asOf)` takes the date as a parameter and reads no clock. The same inputs
produce the same queue in the same order forever, which is what makes it safe to assert in a
test and what makes two runs diffable.

Machine-readable output is the `queue` field of `npm run monitor -- --json`; the human version
is printed by the same command without `--json`, worst first, capped at forty with a pointer to
the JSON.

---

## 5. What the reader is told — and what they are not

**Published: one methodology section.** `/methodology` §8 explains that source URLs are
re-checked weekly, that the process verifies nothing, that a publisher's refusal says nothing
about their document, and that the "facts verified" date on every page always refers to a person
having read the source.

**Not published: any per-source status, any monitoring date, any badge, any route.**

The temptation is a freshness indicator — _last checked: today_ — and it is precisely what this
platform must not build. A monitor-derived date rendered on a page means **stale automation can
make stale data look current**: the scheduled job keeps confirming that a URL answers while the
document behind it says something else, and the reader sees a fresh date over a claim nobody has
re-read. That is worse than showing nothing, because it converts an absence of information into
false assurance.

The only date that can honestly appear is the one a person put there, which is the date that
already appears.

### Why publish anything at all

Because it changes a reader's decision. "Facts verified: September 2026" on a static page
invites a fair question — _is anyone still looking at this?_ — and the honest answer is yes,
with an equally honest statement of what that looking does and does not establish. A reader who
knows that the automated part only checks URLs and that dates come from people can calibrate
their trust correctly. That is the test the brief sets: publish where it improves a decision,
and nowhere else.

### The fallback when monitoring has not run

There is nothing to fall back to, which is the point of the design. No page renders a value the
monitor produces, so a monitor that has not run for a month changes nothing a reader sees. The
claim on `/methodology` is about **method**, and the method is unchanged by a missed run.

---

## 6. Guards

| Property                                                          | Where                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------ |
| Queue is deterministic, deduplicated, ordered, actionable         | `tests/monitoring/queue.test.ts`                       |
| No monitoring vocabulary in any exported page                     | `tests/monitoring/public-transparency.test.ts`         |
| No observation instant rendered anywhere                          | same, and `e2e/wave49-monitoring-transparency.spec.ts` |
| No page or component imports the monitoring layer                 | same                                                   |
| Nothing under `src/` reads the baseline                           | same                                                   |
| Disclosure readable with JavaScript disabled, at 320 px and 200 % | the e2e spec                                           |
| No `/status`, `/monitoring`, `/freshness`, `/health` route        | both                                                   |

---

## 7. SEO boundaries, unchanged by this wave

No new route family, so there is nothing to cannibalise. The existing ownership holds:
`/police-recruitment` owns where recruitment information is published; a country recruitment
module owns what that system requires; `/methodology` owns how sources are researched and
maintained, which is where the monitoring disclosure belongs and why it is a section rather than
a page. No indexable route per monitoring event, and no thin status page — because there is no
status page.
