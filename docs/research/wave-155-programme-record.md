# Waves 148–155 — programme record

**Base:** `efa6746`, the merge of the predecessor into main. The predecessor `bedb70b` is an
ancestor of it, and its tree is identical to the base tree.

**Branch:** `feat/waves-148-155-source-decoding-europe-completion`.

Every base figure below was measured again, not copied from the predecessor's record, and every one
matched that record:

- **Content figures** came from the same script, run on the base tree and on the head.
- **Build, Vitest, Playwright and route-matrix figures** came from a detached worktree of the base,
  with its own build and its own copy of the installed modules. A symlinked `node_modules` makes
  Turbopack refuse to build.

---

## 1. What a reader gets

- **Four new country modules.**
  - `/countries/belgium/border-and-customs`
  - `/countries/czechia/forensics`
  - `/countries/czechia/border-and-customs`
  - `/countries/denmark/forensics`
- **A border comparison of thirteen systems** instead of eleven. Belgium left the declared absentee
  list in the same change that gave it a row. Czechia is new. France is the one absentee left.
- **Corrected pages.**
  - **Poland:** the residence-permit rule is stated as amended from 27 April 2026.
  - **Germany:** two Federal Police Act sections are now cited from their own pages; one record had
    cited a single address for three sections.
  - **Finland:** a college's place now rests on the statute that states it, not on a page that has
    changed since it was read.
- **Thirteen dossiers that no longer call published sections unresearched.**
- **Accurate access statements.** Finnish government hosts refused this research environment while
  serving the scheduled monitor, and the pages now say exactly that.
- **Statute citations that say when they apply.** The notes for four pinned Finnish editions now
  name the amendment each incorporates before it takes effect, and say the cited wording is in
  force today.

---

## 2. Measured, base → head

| Measure                                      |         Base |         Head |
| -------------------------------------------- | -----------: | -----------: |
| Public routes (= sitemap URLs)               |          762 |          766 |
| Published country modules                    |          320 |          324 |
| Border-and-customs modules / comparison rows |      11 / 11 |      13 / 13 |
| Forensics modules                            |           16 |           18 |
| Sources                                      |          662 |          690 |
| Monitored sources                            |          255 |          263 |
| — with an evidence scope                     |          243 |          251 |
| — without                                    |           12 |           12 |
| — of which availability-only                 |            5 |            5 |
| — content residuals                          |            7 |            7 |
| Evidence-scope anchors                       |          401 |          418 |
| Single-word anchors                          |           16 |           16 |
| Monitored sources decoded as windows-1252    |            0 |           10 |
| Shared client JavaScript (bytes)             |      665,179 |      665,179 |
| Shared client CSS (bytes)                    |       30,649 |       30,649 |
| Vitest tests (files)                         | 13,740 (208) | 13,891 (216) |
| Playwright passed / skipped                  |    2,768 / 4 |    2,768 / 4 |

**Payload.** It did not move. The four modules, two comparison rows and twenty-eight sources are
server-rendered, and no content or evidence dataset entered a client bundle.

**Sources +28.**

| Wave | Sources added | What they are                                   |
| ---- | ------------: | ----------------------------------------------- |
| 149  |             2 | two German statute sections                     |
| 150  |             7 | Belgian sources                                 |
| 151  |             5 | Czech forensic sources                          |
| 152  |             2 | a Polish amending act and a communiqué          |
| 154  |            12 | eight Czech border sources and four Danish ones |

**Monitored +8.** Two first-party pages for each new module. Each was observed alone and then
accepted alone. The enrolment ceiling moved from 260 to 275 as a recorded decision.

---

## 3. Waves

| Wave      | Commit    | What it did                                                                                                      |
| --------- | --------- | ---------------------------------------------------------------------------------------------------------------- |
| 148       | `b9886b0` | Decode text as declared (BOM > header > meta/XML declaration > UTF-8), fatally, with the encoding in the version |
| 149       | `d33d086` | Ten legacy-encoded sources migrated one at a time; one publisher change separated out; one citation corrected    |
| 150       | `4c4e7a1` | Belgium border and customs, re-verified, not assumed                                                             |
| 151       | `7d7a435` | Czechia forensics; the autopsy statute read in the official Collection of Laws                                   |
| 152       | `0417225` | Nineteen Polish amending acts read for the provisions cited; one claim corrected                                 |
| 152 (fix) | `e9d9d51` | A lint error in the Wave 152 test, missed because a check read output instead of an exit code                    |
| 153       | `738e4ac` | Finnish refusals classified; eleven pinned Finlex editions read                                                  |
| 154       | `d104885` | Czechia border from the official law; Denmark forensics in three strands                                         |
| 155       | `00803a5` | Site audit and its fixes                                                                                         |
| 155       | (this)    | This record                                                                                                      |

---

## 4. The decoder and the migration

**The defect.** The monitor decoded every response as UTF-8. Justel declares ISO-8859-1, and eight
German federal statute pages declare it in their `<meta>`. Every raw accented byte became a
replacement character, so accented anchors could not match.

**The policy.** It is documented in `wave-148-text-decoding.md` against the WHATWG Encoding
Standard, the HTML encoding-sniffing rules and the XML specification. It is format-specific and
bounded, and it never guesses statistically:

- **HTML:** byte-order mark, then the HTTP `charset`, then a 1,024-byte `<meta>` prescan, then UTF-8.
- **XML:** byte-order mark, then the `charset`, then the XML declaration, then UTF-8.
- **Plain text:** byte-order mark, then the `charset`, then UTF-8.
- **Failure cases:** decoding is fatal, and a declared but unsupported encoding is a failure. Neither
  becomes UTF-8 in silence.

**What did not change.** Byte limits, cancellation, timeouts, redirects, URL checks, the PDF byte
path and XML security are all unchanged. No dependency was added.

**The version follows the decoding path.** UTF-8 text keeps `html-text-2` exactly, under a tested
invariant: if a fatal UTF-8 decode succeeds, it equals the old lossy decode. Text decoded in any
other encoding is versioned `html-text-2+<encoding>`, so its old baseline is reported
`not-comparable` and never `content-differs`.

**The migration** (`wave-149-evidence-migration.md`).

| Group                                   | Sources | What happened                                                      |
| --------------------------------------- | ------: | ------------------------------------------------------------------ |
| Decoded as UTF-8                        |     221 | proved unaffected                                                  |
| Decoded as windows-1252                 |      10 | migrated; 7 had evidence text that changed, 3 changed version only |
| Did not answer                          |      10 | pending, untouched, and not described as migrated                  |
| Availability-only                       |       5 | unaffected by design                                               |
| PDFs                                    |       9 | unaffected by design                                               |
| Provision-model sources (among the 221) |      19 | answered as UTF-8 XML; unchanged                                   |

**How the migration ran.**

- Each of the ten was fetched once. The bytes it had been accepted from were rebuilt, and the old
  fingerprint reproduced, so the decoder's effect was **separated** from any publisher change.
  _Correction (Wave 156): a reproduced fingerprint shows equal normalized, scoped text, not
  byte-identical responses; see `wave-149-evidence-migration.md`, section 3._
- **`be-police-law-1998`** was the one source that had also changed at the publisher. It was re-read
  in full before acceptance.
- **Two anchors** that had been chosen to avoid accents now carry the claim.
- **`de-bpolg-1-2-6`**, the German record that cited one address for three sections, was split.
- **The record and the baseline agree.** A test holds the migration record against the baseline in
  both directions.

**What the migration did not do.** It renewed no lease, rewrote no historical observation and
reclassified nothing as a legal change.

---

## 5. Each wave's finding, in one place

- **Belgium, border (150).** "READY, HELD" was verified again, through the corrected decoder.
  - The federal police portal still refuses (HTTP 403). The page describes the police from the texts
    that constitute them, and does not call the refusal an absence.
  - Who holds the land border between crossings is NOT RESEARCHED, and that cell cites nothing.
- **Czechia, forensics (151).**
  - The institute's current page and the accreditation register were re-read.
  - The register is cited for what it records, with no inferred scope: subject, certificate,
    validity date and field.
  - The autopsy claim now rests on § 88 of Act 372/2011 in the official Collection of Laws. That
    provision is unchanged in the 2027 version. The unofficial consolidation was out of date and is
    not cited.
  - The page names the institute's coordinating role towards other police workplaces, so it does
    not present one police institute as the system.
- **Poland (152).**
  - **Scope:** nineteen amending acts were read for the provisions cited, giving 17 provisions.
  - **Result:** 16 checked-unchanged, 1 changed-corrected, 0 future-not-operative, 0 unresolved.
  - **The change:** art. 104(1) of the Act on Foreigners, rewritten with effect from 27 April 2026
    (M.P. 2026 poz. 370).
- **Finland (153).**
  - **The refusals:** every Finnish government host tried refused this environment. The scheduled
    monitor was served the six monitored pages on its last three runs, so this is a refusal of the
    requests made here.
  - **The four poliisi.fi and polamk.fi sources:** three are unchanged upstream. One changed upstream
    and was not re-read. Its claim moved to a statute that states it word for word.
  - **The pinned editions:** of the eleven, none is behind the public Finlex page. Four incorporate
    amendments not yet in force, and none of those touches a cited provision.
- **Czechia, border (154).**
  - Every statute was read in the official Collection of Laws, and no archive page or unofficial
    consolidation is cited.
  - There is no border body, and the external border is crossed only at airports.
- **Denmark, forensics (154).**
  - **Crime scene:** the police (the national centre within the special crime unit).
  - **Laboratory:** the University of Copenhagen's genetics and chemistry sections.
  - **Forensic medicine:** three university institutes, with the police deciding on an autopsy.
  - The centre's own laboratory work, if any, is not established.
- **Switzerland.** Deferred. No materially new evidence was produced, and none was sought.

---

## 6. The UK currency signals

**Not yet observable.** The provision model was merged on 2026-10-10 at 14:44 UTC. The weekly
source monitor last ran on 2026-10-05 and next runs on 2026-10-12, and no run has happened since
the merge. No run was triggered, nothing was waited for, no history was written and no automation
was added.

**What exists.**

- **The acceptance observations** of the nineteen provision fingerprints, made on 2026-10-10.
- **The old HTML comparator's three scheduled runs.** They reported five provisions as differing in
  three weeks, none of them read as a change (`wave-146-residuals-and-currency.md`).
- **A same-day local observation** of all nineteen, made at about 19:45 UTC and not accepted. All
  nineteen were comparable and unchanged, including the three the old comparator kept flagging.
  That is evidence of stability over hours, not over a week, and it is no substitute for the
  scheduled run.

---

## 7. Carried forward

- **Nigeria, Portugal, New Zealand and PACE.** Unchanged, as stated in
  `wave-146-residuals-and-currency.md`:
  - **Nigeria:** the constitution copy predates two alterations.
  - **Portugal:** the cited consolidation is not observable on its official route.
  - **New Zealand:** the mirror of the 2013 reprint, and the official site answered 202 with no
    text.
  - **PACE:** the pending s 24(1)(b) substitution is a question for a person.
- **The ten sources that did not answer** in Wave 149 are still pending migration.
- **Finland.**
  - **Two changed pages:** `fi-intermin-police` and `fi-poliisi-tasks-and-activities` changed
    upstream. They can only be re-read from somewhere the hosts serve.
  - **Four agency hosts:** raja.fi, tulli.fi, migri.fi and thl.fi have not been tested from anywhere
    else.
- **Czechia.** `cz-act-341-2011-consolidated`, used by the oversight module, still rests on the
  unofficial consolidation. The official route found in Wave 151 can replace it once its claims are
  re-read.
- **Denmark.** The Health Act consolidation in force now was not identified, so it is not cited.
  > **Correction, Wave 161 (2026-10-10).** The consolidation was current; the "end date" was the
  > date its record last changed. See `wave-161-denmark-health-act.md`.
- **Monitoring backlog.** The scheduled monitor's own queue on 2026-10-05 held 58 `content-differs`
  results, none of them accepted. Reading them is the monitoring backlog, and this programme did not
  clear it.

---

## 8. The gate

Run from a clean `npm ci`, with every step on its own line and its own exit code. All 37 exited 0
on `00803a5`, the commit before this record. This record changes no code and no test. The same
gate was run again on the commit that contains it before the push, and gave the same results.

| Step                                    | Result                                                  |
| --------------------------------------- | ------------------------------------------------------- |
| format, lint, typecheck                 | clean                                                   |
| unit and integration (Vitest)           | 13,891 passed in 216 files                              |
| build and output verification           | 766 routes; exported output matches the route registry  |
| `validate` (the whole chain again)      | passed                                                  |
| Playwright, desktop and mobile Chromium | 2,768 passed, **4 skipped**                             |
| route matrix against the served export  | 918 passed, 0 failed (base 914; +4 new routes)          |
| publication-safety rehearsal            | 8 rehearsals passed                                     |
| every `audit:*` script (23)             | passed, including canonical, graph, access and baseline |
| `git diff --check`, working tree        | clean                                                   |

**The four skips are the project's own.** Two mobile-navigation tests skip on the desktop project,
and two keyboard-navigation tests skip on the mobile project, exactly as at the base.

**Live checks were kept apart from the deterministic suite.** Each new monitored source was observed
once against its live publisher and accepted on its own. The UK local observation and the Finnish
status checks were made once each. Everything in the table runs on fixtures and the built export,
and the test suite has no network access.

**Outside the gate**, as an audit: every one of the 766 routes was loaded at 320 and 412 px, at
normal and 200% text, and none overflowed horizontally. The new pages each have one self-canonical,
a breadcrumb, a sitemap entry and 10–13 inbound links.

**One defect reached a commit and was fixed in its own.** A lint error entered with Wave 152, because
a check read the last line of lint's output instead of its exit code. It was caught before this
gate and fixed in `e9d9d51`; every check since reads exit codes.

---

## 9. Continuation after the merge

**The merge.** The branch was merged as PR #67 (`23b469c`) at 20:05 UTC on 2026-10-10. The
merge's tree is identical to the pushed head `837c1b8`, and `main` contained nothing else new.

**What the continuation checked.** The brief was then re-issued in a more detailed form. Its
instruction for a branch that already holds the programme is to inspect and continue it. The work
was checked against every requirement of that version, and the branch fast-forwarded onto `23b469c`
first.

**Four gaps, each closed in its own commit.**

| Gap in the detailed brief                                             | Commit    | What changed                                                                                                                                                                                                                        |
| --------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Prove that pending migration cannot masquerade as renewed freshness" | `7d541b7` | Two transport-level tests: an old `html-text-2` acceptance does not renew on a legacy-decoded observation, even under a forged version label; a non-answering source cannot renew. Removing the version check makes the first fail. |
| "Update … meaningful guide links when publishing"                     | `cef085b` | The forensics guide gains Czechia (a police institute) and Denmark (crime scene, laboratory and forensic medicine apart), with their sources and a guard.                                                                           |
| "Record … enactment, publication and commencement" (Poland)           | `a188794` | Publication dates for all twenty amending-act rows; the change-specific commencement of poz. 646 and 1794 explained.                                                                                                                |
| Measure the review queue and static output                            | (this)    | Below.                                                                                                                                                                                                                              |

**The brief's further measures, base `efa6746` → head.** These were measured on a rebuilt base
worktree and on the head's build.

| Measure                                                      | Base             | Head             |
| ------------------------------------------------------------ | ---------------- | ---------------- |
| Freshness queue: overdue / due / scheduled / fixed           | 1 / 2 / 621 / 38 | 1 / 2 / 647 / 40 |
| Offline monitoring queue: broken / changed / blocked / stale | 4 / 5 / 7 / 2    | 4 / 5 / 7 / 2    |
| Monitored sources pending decoder migration                  | —                | 10               |
| Static output: files / HTML pages                            | 7,173 / 764      | 7,213 / 768      |
| Static output: bytes                                         | 209,433,336      | 211,227,966      |
| Vitest tests                                                 | 13,740           | 13,904           |

**How these figures read.**

- **Freshness queue.** It grew only in the scheduled and fixed rows. The 28 new sources are
  scheduled, apart from the two fixed Polish instruments; overdue and due are unchanged.
- **Offline monitoring queue.** It runs on fixtures and is unchanged by design.
- **Pending migration.** The concept did not exist at the base, where every source was decoded as
  UTF-8.
- **Static output.** It grew by 40 files and 1,794,630 bytes:
  - **The four new routes** account for exactly the 40 files: 10 each, the page and its route-data
    files. They also account for 1,113,040 of the bytes.
  - **The rest** is existing pages that now carry more content. The all-sources page grew by 85 KB,
    and the border comparison by 85 KB with two new rows.
- **Shared client JavaScript and CSS** are unchanged at 665,179 and 30,649 bytes. No content
  dataset entered a client bundle.

**The UK observation window**, checked again at 20:08 UTC on 2026-10-10, is unchanged: no
scheduled run since 2026-10-05. It is still not yet observable.

**The gate.** The full gate was run again, from a clean `npm ci`, on the commit that contains this
section, before the continuation was pushed.
