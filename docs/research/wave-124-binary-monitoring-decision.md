# Wave 124 — what the monitor should do with a document it cannot read

Fourteen sources are observed for availability only. This is the decision about whether that stays,
taken against measurement rather than against the policy's own description of itself.

**Result: the behaviour does not change. The stated justification does, because it is false of every
document it was written about.**

---

## 1. What the policy says, and what it actually does

`policyFor` demotes a source to `availability` mode on either of two grounds. The first is a URL
test:

```
if (/\.pdf($|\?)/i.test(url.pathname + url.search)) {
  return { mode: 'availability', limitation:
    'PDF. Checked for availability only, because official PDFs commonly embed a generation
     timestamp that changes the bytes without changing the document.' };
}
```

That limitation is a claim about PDFs in general, applied by file extension. It had never been
measured against the documents it governs, and the entire decision for nine sources rests on it.

The second ground is the client-rendered host list, which reaches five more sources.

In availability mode the response body is **explicitly cancelled and never read**. The stored entry
carries a content type and `outcome: availability-observed` and **no fingerprint at all**. What the
mode establishes is exactly what it says: the document still answers at its cited destination, and
nothing whatever about its content.

---

## 2. Measurement

Each of the fourteen was fetched twice in succession and the bodies hashed in memory. Recorded:
served media type, `Content-Length`, `ETag`, `Last-Modified`, and SHA-256 of each body. Nothing was
written into the repository; no body was retained.

### The nine PDFs

| Source                             | Bytes     | Same bytes twice | ETag       | Last-Modified |
| ---------------------------------- | --------- | ---------------- | ---------- | ------------- |
| `jp-npa-police-of-japan-2020`      | 5,008,572 | yes              | yes        | 2022-06-28    |
| `it-legge-121-1981`                | 161,148   | yes              | yes        | 2015-11-20    |
| `pt-loic`                          | 94,685    | yes              | yes        | 2021-12-28    |
| `nz-policing-act`                  | 1,112,977 | yes              | yes (weak) | 2019-01-31    |
| `ng-constitution`                  | 775,326   | yes              | **no**     | 2019-05-25    |
| `ie-garda-trainee-booklet-2024`    | 539,716   | yes              | yes        | 2024-01-12    |
| `us-bjs-training-academies-2022`   | 558,623   | yes              | yes        | 2025-06-18    |
| `ie-garda-eligibility-regulations` | 539,716   | yes              | yes        | 2024-01-12    |
| `no-politiet-ressursanalyse-2024`  | 1,928,805 | yes              | yes        | 2026-08-07    |

**Every one is byte-identical across two fetches. All nine serve `Last-Modified`; eight of nine
serve an `ETag`.**

Caching does not explain this. `poj2020_full.pdf` returned `x-cache: Miss from cloudfront` — the
request reached the origin — and came back byte-identical anyway. `Legge_121_1_Aprile_1981.pdf` is
served `cache-control: private`, which no shared cache may store. And the decisive evidence needs no
reasoning about caches at all: a PDF regenerated per request cannot carry a `Last-Modified` of
**20 November 2015**. These are static files on disk.

**So the stated reason is false.** None of these nine embeds a per-request generation timestamp.
Whatever else is true, the sentence in `policy.ts` does not describe them.

### The four politiet.no pages

| Source                   | Bytes   | Same bytes twice | ETag | Last-Modified |
| ------------------------ | ------- | ---------------- | ---- | ------------- |
| `no-kripos`              | 118,008 | **no**           | no   | no            |
| `no-okokrim`             | 91,574  | **no**           | no   | no            |
| `no-utrykningspolitiet`  | 120,355 | **no**           | no   | no            |
| `no-nasjonalt-id-senter` | 81,084  | **no**           | no   | no            |

All four differ between two immediate fetches, and neither validator is offered. This reproduces
what was measured when they were first classified, and it is what their notes already tell a reader:
the prose is served, but the order the server emits it in varies between requests. Availability is
the correct mode and the reason holds.

### The Ukrainian court page

`ua-supreme-court-about` is **byte-stable** and serves `Last-Modified`. That could look like grounds
to reclassify it, and it is not, because byte-stability was never why it is here.

Tested directly: the served markup decodes to 28,368 characters, of which 3,071 are visible text —
and all 3,071 are the site's navigation menu. The sentence this record cites, «Верховний Суд – це
найвищий суд у системі судоустрою України», is **absent**, along with every fragment of it.

So the record's stated reason is confirmed by direct measurement rather than carried forward on
trust. **Byte-stability and carrying the evidence are independent properties**, and this source is
the demonstration: perfectly stable, and stable at not containing the claim.

---

## 3. The options, and why six were refused

**1. Change nothing, including the justification.** Refused. A false sentence sitting in the
function that decides what gets monitored is not a documentation problem; it is the rule that will
be reasoned from next time.

**2. Treat PDFs as content, by blanket rule.** Refused. The normalizer is `html-text-2` and
`NORMALIZABLE_TYPES` does not include PDF. There is nothing to normalize a PDF into, so "content
mode" here means fingerprinting raw bytes, which is option 3 under a friendlier name.

**3. Fingerprint the bytes, per source, where stability is measured.** This is the serious
candidate, and it is refused on two grounds.

The first is internal consistency. The observation-surface audit refuses a scope that names
nothing — `declares an empty anchor list, which asserts nothing` — and the whole evidence-scope
model built over the preceding waves rests on being able to say _this text must be present_. On
bytes you cannot say that. Nine sources fingerprinted with nothing named would reintroduce, in a new
form, precisely the defect `surface.ts` was written to fix: a fingerprint that compares reliably and
means nothing in particular.

The second is that the result would not be actionable. A byte difference on a 5 MB PDF reports that
something changed and cannot say what — no diff, no anchor, no region. The only available response
is for a person to re-read the document, which is exactly what availability mode already tells them
to do. The change would add a mechanism to the comparability core, which currently has one
fingerprint semantics and a recorded history of subtle failures in exactly this area, in exchange
for a signal nobody can act on differently.

**4. Add a PDF text extractor.** Refused for this wave, and it is the option worth leaving a door
open for. It would deliver real anchors on nine documents. It also means a new dependency parsing
untrusted remote binaries — historically among the richest sources of parser vulnerabilities — in a
repository that runs on **three runtime dependencies and eleven development dependencies**. Bundle
impact would genuinely be zero, since monitoring never reaches a browser. Security and maintenance
impact would not be, and no written decision on either exists. That decision is the prerequisite,
not this wave's to assume.

**5. Compare the publisher's validators instead of the document.** Refused as a mechanism, though
the measurements are kept above. An `ETag` or `Last-Modified` is the publisher's _claim_ about
whether something changed, not evidence that it did or did not; one of the nine offers no `ETag` at
all; and it would put a second comparison mechanism into the core for nine sources.

**6. Move them to `manual-only`.** Refused. That mode never fetches, which discards the one thing
that does work — a moved or deleted document is the commonest failure a monitor exists to catch.

**7. Re-point each to an HTML equivalent.** Refused as a blanket, kept as a per-source possibility.
Three of the nine are statutes that may have official HTML editions; the other six are PDFs by
nature — a recruitment booklet, a statistical report, a resource analysis — and have no HTML
counterpart to point at. Re-pointing changes what is cited, which is a research decision per source
and not a monitoring-mode decision.

---

## 4. What changes

The limitation sentence, and nothing else. It now states the reason that is true:

> PDF. Checked for availability only: this monitor has no PDF reader, so there is no text to
> normalize, no anchor that could be declared, and a fingerprint of the bytes would compare
> reliably while asserting nothing about the document.

The measured facts are recorded here rather than in the policy, because a policy that recited nine
`Last-Modified` dates would be stale within a year.

---

## 5. Per-source final state

All fourteen: **availability-only, unchanged.**

| Source                             | Final state       | Why, in one line                                       |
| ---------------------------------- | ----------------- | ------------------------------------------------------ |
| `jp-npa-police-of-japan-2020`      | availability-only | static PDF, no reader, no anchor possible              |
| `it-legge-121-1981`                | availability-only | static PDF, no reader, no anchor possible              |
| `pt-loic`                          | availability-only | static PDF, no reader, no anchor possible              |
| `nz-policing-act`                  | availability-only | static PDF **on a third-party mirror** — see below     |
| `ng-constitution`                  | availability-only | static PDF, and the only one offering no `ETag`        |
| `ie-garda-trainee-booklet-2024`    | availability-only | static PDF, no reader, no anchor possible              |
| `us-bjs-training-academies-2022`   | availability-only | static PDF, no reader, no anchor possible              |
| `ie-garda-eligibility-regulations` | availability-only | **the same document as the booklet above** — see below |
| `no-politiet-ressursanalyse-2024`  | availability-only | static PDF, no reader, no anchor possible              |
| `no-kripos`                        | availability-only | measured byte-unstable; re-confirmed this wave         |
| `no-okokrim`                       | availability-only | measured byte-unstable; re-confirmed this wave         |
| `no-utrykningspolitiet`            | availability-only | measured byte-unstable; re-confirmed this wave         |
| `no-nasjonalt-id-senter`           | availability-only | measured byte-unstable; re-confirmed this wave         |
| `ua-supreme-court-about`           | availability-only | byte-stable, and the served markup is navigation only  |

---

## 6. Two things the measurement found that were not the question

**Two source records cite one document.** `ie-garda-trainee-booklet-2024` and
`ie-garda-eligibility-regulations` resolve to the same URL and returned identical bytes and an
identical `ETag`. That is not necessarily wrong — one document can support two distinct sets of
claims, and their notes and titles are honest about being the same 2024 candidate booklet. It is
recorded because nothing in the corpus currently says so: the audit's duplicate-fingerprint check
cannot see it, since availability mode stores no fingerprint for either. The id
`ie-garda-eligibility-regulations` reads as though it names a statutory instrument, and it does not;
source ids are internal and reach no reader, so this is noted rather than churned.

**A mirror's stability says nothing about currency.** `nz-policing-act` is served from
`policehumanrightsresources.org`, which the record already discloses as a mirror. For the eight
PDFs on their publishers' own hosts, "these bytes have not changed" would at least be a fact about
the publisher's copy. For a mirror it is not: the official text could be amended tomorrow and the
mirror would stay byte-identical for ever. This is the sharpest argument for the decision above —
availability mode claims nothing about content, which is the only honest thing to claim here.

---

## 7. What would reopen this

A written security and maintenance decision on a PDF text extractor. That is the one option that
would deliver anchors, and anchors are the only thing that would make these nine as well-evidenced
as the rest of the corpus. Nothing measured in this wave argues against it; what argues against it
is a dependency budget of three, and an unwillingness to decide that in passing.
