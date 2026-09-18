# Wave 87 — who earns a recurring fetch, and the first repeat observation round

Two things, and the second turned out to explain something the first could not.

---

## 1. The membership was inherited, and it holds up

An earlier wave separated enrolment in the monitoring programme from classification for freshness,
after discovering that the two shared a field and a bookkeeping edit had nearly enrolled 337
sources in a network programme by accident. Enrolment became a stated field, `monitored`, and the
set it named was the 189 sources that already held an accepted baseline — inherited, never
deliberated.

This wave audited that inheritance against the criteria anybody would write for it. **It is clean
on every one.**

| Criterion                                                 | Enrolled sources failing it |
| --------------------------------------------------------- | --------------------------: |
| Must be `content-confirmed` — we know what it should say  |                           0 |
| Must have a URL                                           |                           0 |
| Must not sit on a host documented as declining automation |                           0 |
| Must not be `fixed` — a document that cannot change       |                           0 |

That is a better result than the audit expected, and it is worth recording precisely because
nothing had checked it. The set was assembled with judgement; what it lacked was a written rule.

### The rule, now written

A source is enrolled when all four hold:

1. **It was read.** `verificationMethod: 'content-confirmed'`. A monitor compares against what the
   source said; if nobody established that, a difference means nothing.
2. **It has a URL that a machine may request.** Not on a host this repository documents as
   declining automated requests — otherwise the programme generates refusals and calls them
   signals, which is the false negative the access registry exists to prevent.
3. **Its facts can change.** Not `fixed`. Watching a judgment or a dated report for content change
   is watching for something that cannot happen.
4. **Somebody decided.** Enrolment is stated on the record, never derived from another field.

Conditions 1 to 3 are a floor, and they are machine-checked. Condition 4 is the one that matters,
and it cannot be automated — which is the whole reason the field exists.

### What the rule does not do is enrol everything eligible

**203 sources are cited by a published country module and are not enrolled.** They pass the floor.
Enrolling them would roughly triple the programme's recurring network cost.

The difference between the 189 and the 203 is visible in what they are:

|                              | Enrolled (189) | Not enrolled (203) |
| ---------------------------- | -------------: | -----------------: |
| institutional / museum pages |             84 |                  9 |
| legislation                  |             33 |                172 |

The enrolled set is overwhelmingly **pages that an organisation maintains about itself** — the
recruitment and policing corpus the monitoring programme was built for, where a change to the page
is often a change to the fact. The unenrolled set is overwhelmingly **consolidated statutes**,
where the publisher's text changes when the law is amended and a diff is a much blunter instrument
than reading the amending instrument.

That is a defensible line and it had never been stated. It is stated now, and the 203 are counted
rather than invisible: a backlog that can be worked down deliberately, not an oversight.

---

## 2. The first repeat observation round

The churn study a few waves ago reported that the corpus-wide observation window was **0.55 days**
and that all 95 recorded fingerprint transitions were self-inflicted — this repository changing its
own normalizer. Publisher-caused changes: zero. It said the windows could not be validated and
explained the arithmetic.

This wave ran monitoring again, across the whole enrolled set, for the first time since.

```
observed: 189   not eligible: 0

  availability-confirmed  13
  unchanged              167
  content-differs          7
  inconclusive             2
```

**Seven publisher-caused differences**, under the same normalizer version — so not self-inflicted,
and the first of their kind recorded on this platform. Two sources did not serve their document
(one 503, one connection failure).

### The finding that changes the churn study

Nothing was written to the baseline. The run observes and reports; it writes only when a person
accepts, and acceptance requires reading the changed page against the source note.

**So the churn clock runs on acceptance, not on observation.** That is why the earlier study found
only self-inflicted transitions: the only acceptances that had ever happened were the normalizer
migration, which touched every entry at once. A year of diligent observation with no acceptance
would leave the history rings exactly as empty as they are today.

This does not make the design wrong. Accepting a change without reading it would record "the
publisher changed something" as though it were "the cited fact still holds", which is the opposite
of what this platform is for. But it does mean the churn measurement depends on editorial capacity
rather than on elapsed time, and the earlier study's list of what would have to be true was
incomplete. It said: observations spread over time, deeper rings, transitions attributable to a
publisher, a stable normalizer. It should have said, first: **somebody has to read the changed
pages.**

### The seven are not accepted here

They are left in the review queue, which is what the queue is for. Accepting them would be a
blanket editorial judgement on seven pages nobody read.

### And the two unreachable sources are not marked unhealthy

The tool's own guidance is that "One run is usually nothing. Three consecutive runs is a finding."
One 503 and one connection failure are not evidence that a document has gone — the same discipline
the previous wave arrived at from the other direction, when a host answering 404 to everything
nearly had a live source recorded as dead.
