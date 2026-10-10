# Waves 139–147 — programme record

Base: `a6d2e8a` (main, with the merged predecessor `c427877` as an ancestor). Branch:
`feat/waves-139-147-europe-coverage-reader-quality`. Every figure below was measured on the base
commit and on the branch head; none was edited to match an expectation.

---

## 1. What a reader gets

- **Six new country modules.** Border and customs for Poland, Finland, Sweden and Austria; forensics
  for Finland and Belgium. Each is described from the statutes that constitute its bodies and, where
  a site would serve, from each body's own page — and says plainly where a site refused.
- **A border comparison of eleven systems** instead of seven, with Austria moved from a declared
  absentee to a row and Belgium reclassified from a limit of access to a limit of work.
- **Pages that reflow on a phone at 200% text.** Every route, at 320 and 412 px.
- **Source notes that say what a document is**, not how it was retrieved, across 38 notes and 35
  passages of page prose.
- **One current-affairs correction**: Argentina's security ministry was renamed in February 2025,
  and fourteen statements now say so.

---

## 2. Measured, base → head

| Measure                                      |    Base |    Head |
| -------------------------------------------- | ------: | ------: |
| Sitemap URLs                                 |     756 |     762 |
| Published country modules                    |     314 |     320 |
| Border-and-customs modules / comparison rows |   7 / 7 | 11 / 11 |
| Forensics modules                            |      14 |      16 |
| Sources                                      |     611 |     662 |
| Monitored sources                            |     251 |     255 |
| — with an evidence scope                     |     237 |     243 |
| — without (ledger ceiling)                   |      14 |      12 |
| — content residuals                          |       9 |       7 |
| Evidence-scope anchors                       |     389 |     401 |
| Single-word anchors                          |      16 |      16 |
| Shared client JavaScript (bytes)             | 665,103 | 665,179 |
| Shared client CSS (bytes)                    |  30,527 |  30,649 |
| Notes describing retrieval mechanics         |      21 |       0 |

The JavaScript and CSS figures are the built bytes the Wave 129 guard holds exactly. Both moved in
Wave 139 and not since: CSS +122 for the reflow fix, JavaScript +76 for the current site's confirmed
title in the ecosystem registry. **No content or evidence dataset entered a client bundle**; the six
modules, eleven rows and fifty-one sources are server-rendered.

---

## 3. Waves

| Wave | Commit    | What it did                                                                                               |
| ---- | --------- | --------------------------------------------------------------------------------------------------------- |
| 139  | `a369cbf` | Shared mobile reflow fixed at five owning components; regression spec fails 27 of 28 on the old code      |
| 140  | `09f8248` | 21 + 17 source notes and 35 prose passages lose retrieval mechanics; guard at zero, on data and on output |
| 146  | `437815f` | Nine residuals re-read: 2 resolved, 2 corrected, 5 retained; Argentine ministry rename                    |
| 141  | `0310fa9` | Eleven candidates, each with a recorded outcome                                                           |
| 142  | `ab92e7d` | Poland and Finland border modules                                                                         |
| 143  | `dcdc9dd` | Sweden and Austria border modules                                                                         |
| 144  | `3c0ef51` | Finland and Belgium forensics modules                                                                     |
| 145  | `8b865da` | Discoverability from the built output; the border comparison reviewed                                     |

Wave 146 was committed before the module waves because it did not depend on them and its findings
(a renamed ministry, a host that had begun to refuse) were dated facts best recorded the day they
were read.

---

## 4. Findings carried forward

1. **The monitor decodes every response as UTF-8.** Justel declares ISO-8859-1, so every accented
   letter in a Justel page's normalized text is a replacement character. Anchors on Justel sources
   avoid accented letters, and accented quotations were checked against the bytes in their declared
   charset. Correcting the decoding would change the fingerprint of every affected source at once and
   needs a normalizer version and a re-acceptance of its own.
2. **Several Finnish government hosts refused on 2026-10-10**: poliisi.fi, raja.fi, tulli.fi,
   migri.fi, thl.fi and polamk.fi. Four monitored sources sit on two of them — three on polamk.fi and
   one on poliisi.fi — and the next scheduled run will report them. One day's refusal is recorded as one day's refusal.
3. **Ready, not published:** Belgium's border module and Czechia's forensics module. Both meet their
   gates; neither was needed to reach the target, and both are recommended first next.
4. **To deepen:** Czechia's border module (no official text route; archive-only agency pages) and
   Denmark's forensics module (a materially new police source exists; the centre's scope does not).
5. **The UK currency signals** have one observation each; the first scheduled run that can test them
   is due on 2026-10-12.
6. Nigeria, Portugal, New Zealand and the PACE pending effect are carried forward unchanged in
   `wave-146-residuals-and-currency.md`.

---

## 5. Recommended next waves

- **Wave 148 — Belgium border and Czechia forensics.** Both are evidenced; write and review them.
- **Wave 149 — response charsets.** Decode by the declared charset, version the normalizer, and
  re-accept the affected baselines one at a time.
- **Wave 150 — the Finnish refusals.** Re-check the hosts once; if they still refuse, decide whether
  the four monitored Finnish sources move to statute routes or are recorded as access residuals.
- **Wave 151 — the first currency-signal readings.** Read every `currency-changed` the scheduled runs
  have produced and decide whether the classifier is the right width.

---

## 6. The gate

Run from a clean `npm ci`, every step on its own line with its own exit code; all 37 exited 0.

| Step                                    | Result                                                  |
| --------------------------------------- | ------------------------------------------------------- |
| format, lint, typecheck                 | clean                                                   |
| unit and integration (Vitest)           | 13,740 passed in 208 files                              |
| build and output verification           | 762 routes; exported output matches the route registry  |
| `validate` (the whole chain again)      | passed                                                  |
| Playwright, desktop and mobile Chromium | 2,768 passed, **4 skipped**                             |
| route matrix against the served export  | 914 passed, 0 failed                                    |
| publication-safety rehearsal            | 8 rehearsals passed                                     |
| every `audit:*` script (23)             | passed, including canonical, graph, access and baseline |
| `git diff --check`, working tree        | clean                                                   |

**The four skips are the project's own, not this programme's**: two mobile-navigation tests skip
on the desktop project and two keyboard-navigation tests skip on the mobile project, as they did
before this work began.

**Live publisher checks were kept apart from the deterministic suite.** The four new monitored
sources and the two resolved residuals were each observed once against the live publisher and their
baselines accepted one at a time; everything in the table above runs on fixtures and the built
export, with no network access in the test suite.
