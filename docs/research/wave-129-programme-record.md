# Waves 121–129 — programme record

Nine waves on one subject: what this platform asserts about its own evidence, and whether those
assertions are true. Eight commits, one branch, no merge.

Base commit `5bcbdca`. Every figure below was measured in this repository at the end of the
programme, not carried forward from a brief.

---

## 1. What changed, in numbers

|                                      | at 5bcbdca | at the end    | change  |
| ------------------------------------ | ---------- | ------------- | ------- |
| Sources                              | 603        | 609           | +6      |
| Monitored                            | 245        | 251           | +6      |
| Monitored **with** an evidence scope | 202        | **228**       | +26     |
| Monitored **without** one            | 43         | **23**        | **−20** |
| Content residuals                    | 29         | **9**         | **−20** |
| Ledger rows still open               | 43         | **23**        | −20     |
| Single-word anchors                  | 30         | 26            | −4      |
| Border comparison rows               | 6          | **7**         | +1      |
| Published dossiers                   | 36         | 36            | —       |
| Comparisons                          | 4          | 4             | —       |
| Exported pages                       | 756        | 757           | +1      |
| Sitemap URLs                         | 754        | 755           | +1      |
| **Client JavaScript**                | 663,716 B  | **663,716 B** | **0**   |
| **CSS**                              | 30,527 B   | **30,527 B**  | **0**   |
| Tests                                | 13,161     | **13,349**    | +188    |

No fifth comparison. No new dossier. No new dependency. No client JavaScript.

---

## 2. The waves

**121 — the `<main>` conflict, resolved.** Two rules contradicted each other and both were right:
the observation-surface audit _required_ the literal string `<main>` in the note of any record
observing a non-default region, and the reader-surface rule forbade exactly that. Eight notes
carried it, reaching 13 distinct public pages. The rationale moved to `evidenceScopeReason`, a
non-rendered sibling of `evidenceScope`. Putting it _inside_ `EvidenceScope` was rejected on a
concrete ground: `scopeIdentity` is `mode/version/anchors`, so a field there would either join that
identity — making a prose edit silently invalidate every stored baseline — or be excluded from it,
which is a trap.

**122 — the corpus stops addressing readers in its own build vocabulary.** 443 occurrences of
internal programme language, inventoried in six classes before anything was rewritten: 80 numbered
wave references in 52 source notes, 24 more unnumbered, 339 across the other public registries (123
of them `NOT RESEARCHED this wave` in comparison cells), and 2 hard-coded in page components. All
removed; no scope claim deleted. The new guard walks the content directory itself rather than a
hand-maintained list of six registries, because that list had silently stopped being complete.

**123 — every single-word anchor audited.** Thirty anchors across 22 sources, each re-read and
judged individually: 26 VALID AS-IS, 4 REPLACE, 0 CANNOT RE-READ. The measurement that mattered was
_whole-word_ occurrences, because anchors are compared with `String.prototype.includes` and an anchor
can be present while the word it names is not on the page.

**124 — the binary-monitoring decision.** All fourteen availability-only sources stay that way, and
the stated reason changes because it was false. Measured: every PDF is byte-identical across
successive fetches, eight of nine serve an ETag, all nine a `Last-Modified` — one dated 2015. Seven
options were weighed; six refused in writing.

**125 — Italy published on the third attempt.** Twice declined on condition 1 because the principal
body could not be read through the Polizia di Stato's browser-assembled navigation. Read instead
from consolidated primary law on the state portal of law in force. Border rows 6 → 7.

**126 — the Croatian amendment chain.** Read instrument by instrument in the official gazette. The
flag stays: resolved to July 2019 and no further.

**127 — the client-rendered residuals.** Fourteen re-read, seven resolved, six of them needing no
new route at all. One route change, through an eight-condition gate.

**128 — the claim/address residuals.** Fifteen re-read, thirteen resolved. All 29 inherited
residuals end in a final state.

---

## 3. Corrections to already-published content

Ten, each made because something already published was wrong rather than merely incomplete.

1. **The Wave 120 test count**, 13,144 → **13,161**. A mis-measurement, not growth, and not
   creditable to any later programme.
2. **The wave-reference figure**, 156 → **52 notes / 80 occurrences**. 156 counted the string across
   the whole of `sources.ts` _including its code comments_.
3. **The `<main>` figure**, "26 rendered pages" → **8 notes on 13 distinct pages**.
4. **The PDF justification** in `policy.ts`, and the same claim in four other monitoring comments —
   including one asserting it of a specific Irish PDF measured byte-identical, and one in `types.ts`
   that had it backwards, naming a PDF as the worked example of byte-instability when the only
   measured instance in this corpus is politiet.no.
5. **Six stored peer-counts** across four border modules — "All four systems described here", "the
   first of the four". Every one was falsified by a later publication, and two were **already wrong
   before this programme touched them**.
6. **A guard that stored the count it existed to forbid**: `renders the row count from the data
rather than storing it` required a literal `6`. It now computes from `BORDER_STRUCTURES`.
7. **A superseded quotation** in the Croatian record: it quoted "GLAVNI RAVNATELJ POLICIJE" from
   article 8, which is the _enacted_ wording; since July 2019 article 8(2) says "glavni ravnatelj".
8. **A count that had stopped being true**: "One comparison, published in Wave 38", with four
   published.
9. **A stale must-404 assertion.** `verify:production` asserted that
   `/institutions/border-and-customs-authority` must return 404, while the corpus routes that page
   deliberately — the record is `fact-checked` and cites five border and customs sources. The
   stated reason, that the registry held no such source, had stopped being true. Nothing caught it
   because that matrix reaches a live origin and nothing in the deterministic gate runs it; the
   agreement between the two lists is now checked without a server.
10. **An unrecorded refusal**: `be-comite-p-home` answers HTTP 403, and that was recorded only in an
    internal list where no reader of the source record could see it.

---

## 4. Defects found in this programme's own work

Recorded because a programme that reports only what it fixed is not reporting.

| Wave    | Defect                                                                                                                                     | How it was caught                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| 122     | A guard's possessive pattern could never match `Waves’ findings` — `\b` after an apostrophe has no boundary to match                       | mutation proof                                  |
| 124     | The mutation runner mutated two files it was not backing up, leaving them modified while reporting a proof                                 | the release gate                                |
| 126     | A guard read only one of the two notes carrying the amendment chain                                                                        | mutation proof                                  |
| 128     | A count-forbidding guard did not forbid percentages, so a satisfaction figure would have passed as an anchor                               | mutation proof                                  |
| 128     | A first draft of the same guard forbade _any_ number, which would have pushed a resolution off a stable founding year onto something worse | running it                                      |
| 127/128 | An ad-hoc research harness reported a reachable source as unreachable; curl, the repository's fetcher and the monitor all retrieved it     | running the real monitor instead of the harness |

The runner now refuses any mutation on a file it cannot restore.

---

## 5. The reader-surface audit

Run against the **built output**, not against the data, because two of this programme's findings were
strings no data walk could see.

| Probe                                                    | Rendered pages | Payloads, feeds, sitemap |
| -------------------------------------------------------- | -------------- | ------------------------ |
| numbered wave references                                 | 0              | 0                        |
| `this wave` / build vocabulary                           | 0              | 0                        |
| monitoring metadata (`evidenceScopeReason`, kind values) | 0              | 0                        |
| DOM selectors in notes                                   | 0              | 0                        |
| retrieval mechanics — inherited list                     | 0              | 0                        |
| retrieval mechanics — this programme's routes            | 0              | 0                        |
| scope-engine vocabulary                                  | 0              | 0                        |

One finding from the audit itself. A note this programme wrote said a gazette text "was reached
through the gazette's own ELI permalink for the issue, which redirects to this address" — true, and
pure retrieval mechanics with no evidential value to a reader. Removed; the route is in the Wave 126
record where it belongs.

Two pre-existing notes still name an ELI permalink, and both stay: they warn that Fedlex ELI
permalinks return HTTP 200 while serving a JavaScript shell containing no legal text. That is a trap
a reader following the citation needs to know about, which is a different thing from how a document
was fetched.

---

## 6. What is still not established

- **Croatian police law after July 2019.** No official consolidated text was found, and the
  gazette's full-text search is served to a browser rather than to a direct request.
- **Nine content residuals.** Twenty of twenty-nine turned out resolvable by reading the page again,
  which is reason to distrust the remaining nine rather than to trust them.
- **Whether publishers changed or earlier readings were mistaken.** For eighteen resolved residuals
  the page now carries what the record said it did not. Those two explanations cannot be told apart
  from here, and every note says so.
- **Italy's maritime body and its border control posts.** The statute gives the power to "an Italian
  ship in police service" and leaves naval intervention to a four-minister decree that was not read;
  nothing read names a border control post.
- **Anything inside the nine PDFs.** There is no PDF reader here, which is the decision Wave 124
  took and the record says what would reopen it.

---

## 7. Recommended next programme

1. **A written security and maintenance decision on a PDF text extractor.** It is the one option
   that would give nine documents real anchors. Nothing measured argues against it; what argues
   against it is a dependency budget of three and an unwillingness to decide that in passing.
2. **Re-read the nine surviving residuals.** The method that closed twenty of twenty-nine is cheap
   and was never applied to them twice.
3. **Narrow the legislation.gov.uk scopes.** A `document` scope there includes the "Changes and
   effects yet to be applied" block, which is rewritten whenever the editorial team records a new
   effect — review noise with nothing to do with the cited provision.
4. **Scan the Croatian gazette from NN 67/2019**, or find a route to its search that serves results
   to a direct request.

---

## 8. What this programme did not do

No PR. No merge. No deploy. No change to DNS, production configuration, secrets, branch protection
or workflow authority. No new dependency. No fifth comparison. No new dossier. No downloaded PDF,
HTML, API body, screenshot or source archive committed. No bot protection bypassed, no proxy
rotated, no access control evaded, no CAPTCHA solved — and where a host refused, the refusal is
recorded as a refusal.
