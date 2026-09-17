# Observation history and change intelligence

**INTERNAL. NOT PUBLISHED.** Wave 47 (2026-09-17).

---

## 1. The decision, first

History is a **committed baseline of accepted states**, not a log.

`data/monitoring/baseline.json` holds **one entry per source**: the last observation an editor
accepted as the reference state, plus up to four superseded fingerprints. The scheduled job
never writes it. It compares against it, reports, and stops. The baseline advances only when a
person runs `--accept` and commits the diff.

That has a consequence worth stating plainly, because it is the reason for the whole design:

> **A detected change stays detected until somebody looks at it.** It does not evaporate on the
> next run, it does not depend on a CI artifact surviving, and it cannot be cleared by a robot.

---

## 2. The four options, and why the other three lose

|                                  | **Committed baseline** (chosen)                | Committed log                   | CI artifacts only                           | Artifact + committed baseline |
| -------------------------------- | ---------------------------------------------- | ------------------------------- | ------------------------------------------- | ----------------------------- |
| **Reproducibility**              | Any checkout can compare                       | Any checkout can compare        | **None after expiry**                       | Good                          |
| **Repository growth**            | Bounded by corpus size (~47 KB at 102 sources) | **Unbounded — grows with time** | None                                        | Bounded                       |
| **Reviewability**                | A diff shows exactly what moved                | Buried in append-only noise     | **Nothing to review**                       | Good                          |
| **Write access for CI**          | **None needed**                                | Write token, nightly commit     | None needed                                 | Write token                   |
| **Privacy / retention**          | Bounded, explicit                              | Grows forever                   | Expires, uncontrolled                       | Bounded                       |
| **Survives an expired artifact** | Yes                                            | Yes                             | **No — can never establish a change again** | Yes                           |
| **Robot can clear a finding**    | **No**                                         | Yes                             | Yes                                         | Yes                           |

The two that come closest both fail on the last row. A scheduled job that writes the baseline
can accept its own findings — and a robot that can accept its own findings can decide a
recruitment requirement changed and then decide it did not matter. The committed-log option
fails on growth and on the nightly commit of pure timestamp churn the brief specifically warns
against. Artifacts alone fail hardest: after the retention window the first run has nothing to
compare against and must, correctly, stay silent forever.

**Disaster recovery**: the baseline is in git. Restoring it is `git checkout --
data/monitoring/baseline.json`. Losing it entirely costs one accept cycle: every source reports
`first-observation` once, and nothing false is published in the meantime.

---

## 3. Schema

`BASELINE_SCHEMA_VERSION = 1`, declared in `src/monitoring/history.ts`.

```jsonc
{
  "schema": 1,
  "updatedOn": "2026-09-17",
  "entries": {
    "ch-fedpol": {
      "sourceId": "ch-fedpol",
      "url": "https://www.fedpol.admin.ch/en/polizeikooperation-en",
      "finalUrl": "…", // only when a redirect moved it
      "contentType": "text/html",
      "fingerprint": "a0bc…", // sha256 over normalized text, version folded in
      "normalizerVersion": "html-text-1",
      "outcome": "content-observed",
      "observedAt": "2026-09-17T18:03:29.855Z",
      "acceptedOn": "2026-09-17",
      "history": [/* up to 4 superseded fingerprints, newest first */],
    },
  },
}
```

**Migration is explicit and refuses to guess.** A file whose `schema` is not the expected value
fails validation and the run exits `3`. There is no best-effort import: a baseline read
optimistically under the wrong schema would produce comparisons nobody can account for.

**What is deliberately absent.** No response body. No headers beyond the media type. No request
log. No IP addresses. A hash answers "did it change" and the bounded signals answer "roughly
how"; storing the page would make this an archive, with the copyright exposure that implies.

**No `lastConfirmedOn`.** Accepting an unchanged source is a **no-op** — the entry is not
rewritten at all. Without that rule, every accept rewrites timestamps on all hundred-odd
entries, and the diff of a run in which one page changed is a hundred changed entries with the
real one buried inside. So the baseline records _the state that was accepted and when it was
first observed_; "when did we last look" belongs to the run report, which is an artifact.

---

## 4. Retention and compaction

| Rule                | Value                                    | Why                                                                                                     |
| ------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Entries             | One per monitored source                 | The file grows with the corpus, never with time                                                         |
| History per entry   | `HISTORY_LIMIT = 4`                      | "Has this moved recently, and how often" is answered as well by four points as by four hundred          |
| Identical re-accept | Not recorded                             | Otherwise the ring fills with copies of the same state                                                  |
| Orphans             | Removed by `--accept --prune`            | An entry whose source was deleted is dead weight; the audit reports it, and removal is a deliberate act |
| File size ceiling   | 1 MB, checked by `npm run audit:history` | ~450 bytes per entry × ~100 sources ≈ 47 KB. A megabyte means the file has started behaving like a log  |

**Nothing silently deletes the evidence behind a current state.** Compaction only ever drops
_superseded_ fingerprints, never the accepted one, and `acceptObservation` refuses an
inconclusive observation outright — a 403 can never overwrite a good fingerprint with nothing.

---

## 5. Comparability, which is the hard part

Two fingerprints differing is easy. Knowing whether they were _entitled_ to be compared is what
decides whether this system tells the truth.

Comparable requires **all** of: same source id · same normalizer version · same content type ·
both observations actually `content-observed` · a baseline that exists.

Anything else is `not-comparable`, which is a real answer and is never reported as a change:

| Reason                       | What a naive monitor would have done                                 |
| ---------------------------- | -------------------------------------------------------------------- |
| `no-baseline`                | Reported a change on the first night, for every source in the corpus |
| `normalizer-version-differs` | Reported a change for every source at once after an upgrade          |
| `content-type-differs`       | Compared a PDF against the HTML error page that replaced it          |
| `observation-not-content`    | Treated a 403 challenge page as a rewritten document                 |
| `baseline-not-content`       | Compared against a state that never had a fingerprint                |
| `source-differs`             | Compared two different sources and reported both as changed          |

---

## 6. Change classes

Seven, and the ones meaning "I cannot say" are first-class answers rather than an absence.

| Class                            | Needs review | Means                                                  |
| -------------------------------- | ------------ | ------------------------------------------------------ |
| `first-observation`              | no           | Nothing to compare against                             |
| `unchanged`                      | no           | Identical normalized content, same destination         |
| `destination-changed`            | **yes**      | Same content, different URL                            |
| `content-differs`                | **yes**      | The normalized text differs                            |
| `content-and-destination-differ` | **yes**      | Both                                                   |
| `not-comparable`                 | no           | The two were not entitled to be compared               |
| `inconclusive`                   | no           | The observation established nothing about the document |

**There is nothing semantic here, and there never will be.** No `requirement-changed`, no
`deadline-changed`, no `minor`/`major`. This system compares a digest of normalized text; it has
no idea what a sentence means. Whether a difference matters is an editorial question, and the
queue exists to put it in front of a person. A label implying otherwise would be the most
damaging thing this system could publish.

A destination move is reported **even when the content is not comparable** — a source that
started redirecting elsewhere is a fact about the source, and it must not disappear because our
own comparator changed on the same night.

---

## 7. `content-changed` as a source health state

Wave 41 deliberately left it out of `SOURCE_HEALTH_STATES`, and was right to: "a full-page hash
monitor that calls itself intelligence is worse than no monitor: it cries wolf until it is
ignored."

Wave 47 added it, and only because all four of these became true rather than planned:

1. normalization removes what is not the document and **nothing** on the grounds that it changes
   often — dates and numbers survive, because on a recruitment page they are the content;
2. comparability gates every comparison, so an upgrade produces silence rather than a hundred
   false alarms;
3. the comparison is against a baseline **an editor accepted**, so a first sight is never a
   change;
4. the value is written by a **person**, after looking. A guard asserts the runner never assigns
   a health state and never writes into `src/`.

It means: _the URL still resolves, and the document there is no longer the one that was
verified._ It does not mean the platform knows what changed. `reviewPriority` marks such a
source `overdue` whatever its age, which is the point of admitting the value at all.

---

## 8. Operating it

```bash
npm run monitor                      # observe the classified set, compare, report
npm run monitor -- --json            # the same, machine-readable
npm run monitor -- --accept          # advance the baseline; a PERSON does this
npm run monitor -- --accept --prune  # and remove entries whose source is gone
npm run audit:history                # schema, retention and growth, offline
```

After `--accept`, **read the diff before committing**. A changed line always means a changed
state, which is exactly what makes the review cheap.

---

## 9. False positives, and what to do about them

| Symptom                                              | Likely cause                                       | Action                                                                                                                                                    |
| ---------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every source `not-comparable` on the same night      | `NORMALIZER_VERSION` changed                       | Expected. Re-accept the baseline; no source really changed                                                                                                |
| One source `content-differs` every run               | A rotating element survived normalization          | Read it. If the difference is furniture rather than document, the fix is an explicit, tested normalization rule — never a blanket "strip dynamic content" |
| A PDF reported as changed                            | It should be `availability` mode                   | Check the policy; PDFs commonly embed a generation timestamp                                                                                              |
| `destination-changed` to an obviously equivalent URL | The publisher added or removed a trailing element  | Accept it — the entry records the new destination and the noise stops                                                                                     |
| A whole host inconclusive                            | The publisher started declining automated requests | Add the host to `KNOWN_ACCESS_LIMITATIONS` with what was observed. Never work around it                                                                   |

---

### An open observation, recorded rather than resolved

On 2026-09-17 the first production run found three sources reporting `content-differs` within
forty-five minutes of the baseline being accepted: the two Berlin recruitment pages and
`dk-politi`. The cited facts were checked by hand on all three and **all of them still hold** —
the Berlin durations, the entry qualifications, the Bachelor of Arts award — so the difference is
furniture rather than document.

What it is has **not** been established. The evidence:

- the pages are byte-stable across fetches seconds apart, and across two minutes;
- they differed across forty-five minutes;
- the Berlin pages carry five soft hyphens inside German compounds, inserted by the CMS.

That last observation produced `html-text-2`, which strips soft hyphens, zero-width spaces, word
joiners and byte order marks. **That rule is justified on its own terms** — none of those
characters can express a requirement, an age, a date or a qualification, which is the test every
rule in `normalize.ts` must pass — and it was deliberately _not_ adopted as a fix for this
particular difference, because the cause is unknown. A rotating teaser region or a CDN cache
variant would explain the evidence equally well.

**The first scheduled run answers it.** If the three report `unchanged`, the invisible formatting
was the cause. If they report `content-differs` again, the cause is elsewhere, and the next step
is to capture the two normalized texts and diff them directly — done locally, never committed.

The upgrade itself behaved exactly as designed: all 102 sources reported `not-comparable` with
the reason _"the normalizer changed … re-accept the baseline"_, and **zero** reached the review
queue. A hundred-source rebaseline produced silence rather than a hundred false alarms, which is
the single property the version-in-the-digest rule exists to guarantee.

---

## 10. Limitations

1. **A fingerprint change is not a semantic change.** It says the text differs. Nothing here
   knows whether it matters.
2. **Availability-mode sources can never report a content change** — nine PDFs, by design.
3. **The baseline advances only when a person accepts it.** If nobody accepts for a month, a
   change detected on day one is still reported on day thirty. That is intentional, and it is
   the opposite of the usual failure.
4. **Normalization is regex-based**, not a DOM parse. Pathological markup may normalize
   imperfectly, and it fails towards a false positive, which is the safe direction.

---

## 11. Wave 65 — a bounded live run, and what its one difference was

A live run over 25 sources was taken after the Wave 61–65 gate, deliberately outside it: no
deterministic gate may require the internet, so this is reported separately and nothing here was
accepted.

| Class             | Count |
| ----------------- | ----- |
| `unchanged`       | 7     |
| `content-differs` | 1     |
| `inconclusive`    | 5     |
| (not eligible)    | 18    |

**No availability-only source reported a difference.** That is the Wave 61 fix observed working
on live evidence rather than on a fixture: before it, every one of those nine would have arrived
here as `not-comparable` and revoked its dependants.

### The one difference: `at-bmi`

The Austrian Federal Ministry of the Interior's portal. Same URL, HTTP 200, same normalizer
version, and a genuinely different normalized text — the comparison was correct.

It was inspected before anything was decided, which is the rule this file states. Every fact the
source is cited for is still on the page: the Bundeskriminalamt, the nine Landespolizeidirektionen,
the Bundespolizei, the state-protection directorate and Cobra all still sit under the Ministry.
What differs is the `Aktuelles` feed and the events list — five news teasers dated 16 and 17
September 2026, and three forthcoming dates. The evidence did not change; the page did.

**Nothing was accepted.** A difference is a queue entry, not a conclusion, and re-verifying a
fact means reading it.

### The finding this leaves behind

`at-bmi` is monitored in `content` mode against a homepage carrying a rotating news feed. It will
differ on very nearly every run, for ever, and each difference will cost an editor the inspection
above to reach the same answer. That is the shape of the defect Wave 61 found in the availability
sources — a scheduled task that is reliably meaningless — arriving by a different route.

It is **not** fixed here. The remedies are corpus decisions with evidence requirements of their
own: cite a stable sub-page of the portal instead of its front door, or reclassify the source,
or teach the normalizer to drop a news region. Each needs research this programme did not do,
and a wave that has room for it. Recorded rather than patched.
