# Wave 132 — the nine PDFs, one at a time

Wave 130 approved a bounded PDF extractor and Wave 131 built it. This wave used it, source by
source, on the nine monitored PDFs that Wave 124 had left availability-only. Each was fetched live
through the monitor's own transport, extracted in the sandboxed child, read, given an evidence scope
anchored on passages found in its extracted text, observed twice, and only then accepted into the
baseline on its own.

No downloaded PDF and no extracted text is in this repository. The counts below are counts. Every
quotation in this record is either an anchor, which the source registry already carries, or a
fragment of a statute quoted to explain a correction.

---

## 1. Outcome

| Measure                                               | Count |
| ----------------------------------------------------- | ----: |
| PDFs processed                                        |     9 |
| Final state CONTENT-MONITORED                         |     9 |
| Final state AVAILABILITY-ONLY                         |     0 |
| Final state MANUAL-ONLY                               |     0 |
| Final state REPLACED BY OFFICIAL TEXT ROUTE           |     0 |
| Final state WITHDRAWN/CORRECTED                       |     0 |
| Left PENDING                                          |     0 |
| Records whose edition statement was corrected         |     3 |
| Published claims corrected (Nigeria)                  |     2 |
| Sources added to support those corrections            |     2 |
| Baselines accepted, each on its own after two reads   |     9 |
| Baseline entries changed other than those nine        |     0 |
| Dependencies added by this wave                       |     0 |
| Notes elsewhere still describing extraction mechanics |    21 |

Every PDF ended CONTENT-MONITORED. That was not the target; it is what the reading found. Each
record's propositions were present in the extracted text as continuous passages, every document
had a text layer, and each extraction was byte-for-byte deterministic across two runs.

---

## 2. Identity and currentness

| Source                             | Citation destination           | Publisher of the copy                           | What the copy is                                                   | Current?                                                                                                                    |
| ---------------------------------- | ------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `it-legge-121-1981`                | presidenza.governo.it PDF      | Presidenza del Consiglio — Ufficio Studi        | Law 121/1981 as published in the Gazzetta Ufficiale, 10 April 1981 | Not established by the copy. Normattiva shows Arts 16 and 17 in force unamended since 25 April 1981 (read 10 October 2026). |
| `pt-loic`                          | policiajudiciaria.pt PDF       | Diário da República text, hosted by the PJ      | Consolidated LOIC "Versão à data de 12-11-2021"                    | No. Amended since by Lei 24/2022 and Lei 2/2023. The cited articles were compared with the 16 January 2023 consolidation.   |
| `nz-policing-act`                  | policehumanrightsresources.org | A mirror of the PCO reprint                     | Policing Act 2008, "Reprint as at 1 July 2013"                     | Not established. The mirror cannot establish currency, and legislation.govt.nz refuses automated requests (HTTP 202 / 403). |
| `ng-constitution`                  | nigeriarights.gov.ng PDF       | National Human Rights Commission                | 1999 Constitution predating the Third Alteration Act 2010          | No. Altered in 2010 and 2023 in ways two published claims depended on; both corrected (§4).                                 |
| `jp-npa-police-of-japan-2020`      | npa.go.jp PDF                  | National Police Agency                          | "Police of Japan 2020", the NPA's English overview                 | A dated report. Its structural propositions are cited as that report's.                                                     |
| `us-bjs-training-academies-2022`   | bjs.ojp.gov PDF                | Bureau of Justice Statistics                    | Statistical tables from the 2022 census, published June 2025       | A dated report. Its figures are the 2022 census's.                                                                          |
| `ie-garda-trainee-booklet-2024`    | garda.ie PDF                   | An Garda Síochána / Public Appointments Service | Candidate booklet for the 2024 competition                         | Campaign-bound, and the record says so.                                                                                     |
| `ie-garda-eligibility-regulations` | garda.ie PDF (the same file)   | An Garda Síochána / Public Appointments Service | The same booklet                                                   | Campaign-bound; its age window is anchored to the 2024 date and never restated as standing.                                 |
| `no-politiet-ressursanalyse-2024`  | politiet.no PDF                | Politidirektoratet                              | "Ressursanalyse for 2024" (POD-rapport 2/2025)                     | A dated report, cited only for the existence and naming of position codes.                                                  |

**Primary legislation is never called current on the strength of a stable file.** A PDF that has
not changed says the publisher has not replaced the file; it says nothing about whether the law it
prints has been amended. Where currency is stated, the record names the route that established it
and the date. Where it could not be established, the record says so.

---

## 3. Evidence and monitoring

Page and character counts are of the extracted, normalized text under `pdfjs-dist@6.4.299`. Every
document had a text layer; none needed, or got, any repair.

| Source                             | Pages | Characters | Central proposition                                                                        | Anchors | Version anchor                | Final state       | Scope identity      | Baseline              |
| ---------------------------------- | ----: | ---------: | ------------------------------------------------------------------------------------------ | ------: | ----------------------------- | ----------------- | ------------------- | --------------------- |
| `it-legge-121-1981`                |    55 |    177,805 | Art 16 police forces; Art 17 judicial police under the judicial authority                  |       3 | —                             | CONTENT-MONITORED | document, version 1 | accepted individually |
| `pt-loic`                          |     8 |     23,995 | Art 2 direction by the judicial authority; Art 3 the three bodies; Art 7(2) PJ reservation |       5 | "Versão à data de 12-11-2021" | CONTENT-MONITORED | document, version 1 | accepted individually |
| `nz-policing-act`                  |    99 |    156,958 | s 16(1) responsibility to the Minister; s 16(2) independence on investigations             |       4 | "Reprint as at 1 July 2013"   | CONTENT-MONITORED | document, version 1 | accepted individually |
| `ng-constitution`                  |   137 |    388,064 | s 214(1) single police force; item 45; s 235 finality                                      |       5 | "48. Prisons"                 | CONTENT-MONITORED | document, version 1 | accepted individually |
| `jp-npa-police-of-japan-2020`      |    68 |    119,265 | National coordination and supervision; no direct prime-ministerial command; rank list      |       3 | —                             | CONTENT-MONITORED | document, version 1 | accepted individually |
| `us-bjs-training-academies-2022`   |    25 |     56,839 | The 2022 census as the basis; Table 1's basic-training and field-training structure        |       2 | —                             | CONTENT-MONITORED | document, version 1 | accepted individually |
| `ie-garda-trainee-booklet-2024`    |    20 |     46,317 | Foundation Training Programme phases, Templemore, attestation, selection stages            |       4 | —                             | CONTENT-MONITORED | document, version 1 | accepted individually |
| `ie-garda-eligibility-regulations` |    20 |     46,317 | The eligibility conditions and the Regulations they rest on                                |       4 | —                             | CONTENT-MONITORED | document, version 1 | accepted individually |
| `no-politiet-ressursanalyse-2024`  |    53 |     97,737 | Annual cost rates are calculated per position code, naming the police codes                |       2 | —                             | CONTENT-MONITORED | document, version 1 | accepted individually |

**How the anchors were chosen.** Operative text for the four statutes, never a title, a heading or
a table-of-contents line. Structural sentences for the five reports, never a statistic or a page
number: a figure is the kind of thing a corrected edition changes, and an anchor that moves with
every revision would turn a correction into a missing scope. The figures are still watched — the
fingerprint covers the whole document — but they are not what decides whether the evidence is
present.

**Extraction artefacts were routed around, never repaired.** The New Zealand reprint splits words
at line ends ("inde- pendently", "of fences") and the Nigerian copy loses the first letters of some
lines on some pages. The normalizer does no hyphen repair, by design, so the anchors were taken
from passages the extraction carries whole. A passage that needed repair to match was not used.

**Version anchors.** Three of the anchors exist to pin an edition rather than a proposition. If
the Polícia Judiciária replaces its 2021 consolidation, the New Zealand mirror replaces its 2013
reprint, or the Commission replaces its pre-2010 constitution, the anchor goes missing, the scope is
not found, and a person is asked to re-read — which is right, because the record's statement of
which edition it cites would then be false.

**Observation.** Each source was observed twice before acceptance, through `run.mjs --source`,
and produced the same fingerprint both times with every anchor found. Acceptance was then run once
per source, and the baseline diff was checked to contain exactly those nine entries.

---

## 4. The special cases

### New Zealand — a mirror

The cited copy is the Parliamentary Counsel Office reprint as at 1 July 2013, served by a third-party
mirror. The official route, legislation.govt.nz, answered the monitor with HTTP 202 (a JavaScript
challenge) and an independent fetch with HTTP 403, so the current text could not be read.

The record now says exactly that: the reprint's date, the mirror, and that whether s 16 has been
amended since 1 July 2013 is not established here. It is content-monitored, with the reprint date as
a version anchor, because that is what the mirror can honestly support — that the cited copy still
says what the record says it says. MANUAL-ONLY was considered and rejected: it would stop observing
the cited copy without supplying currency either. Currency remains a person's job, on the review
schedule, in a browser.

### Ireland — one booklet, two records

`ie-garda-trainee-booklet-2024` and `ie-garda-eligibility-regulations` cite the same file. They were
**not merged**. They carry different claims, are cited by different paragraphs, and one of them is
the source a recruitment destination is built on. Merging them to reduce a count would make one
record answer for two kinds of claim.

The decision is structural instead. Each now has its own scope with disjoint anchors — training and
selection for the first, eligibility and its legal basis for the second — and the first record's
note no longer claims the eligibility criteria, which only the second is cited for. Both baseline
entries carry the same fingerprint, which is correct: one file. A change to it files two reviews,
one per claim, and each claim must be re-checked on its own.

### Portugal — a consolidation that has been overtaken

The Polícia Judiciária hosts the Diário da República consolidation as at 12 November 2021. The Law
was amended twice afterwards. The Diário da República's own consolidated-legislation page is
assembled in the browser: a direct request gets a short shell with no text in it, so it cannot be
the observation route.

The 16 January 2023 consolidation, as reproduced on EUR-Lex, was read to check the cited
provisions: Articles 2 and 3 are unchanged, and Article 7, amended by Lei 2/2023, still reserves a
listed set of crimes to the Polícia Judiciária in its paragraph 2. The record's title and note now
give the edition, the later amendments, and that comparison with its date. No published claim
depended on the changed wording.

### Italy — confirmed in force by the state's database

The Ufficio Studi PDF prints the law as published in 1981 and claims nothing about later
amendments. Normattiva, the state's database of law in force, serves each article to a direct
request; on 10 October 2026 it showed Articles 16 and 17 "in vigore dal 25-4-1981", unamended. The
note records that, with its date and its route, and says the PDF itself does not establish it.

Normattiva was not made the observation target. Its article pages are different documents from the
cited PDF, so the route-equivalence gate refuses them, and one record cites two articles that
Normattiva serves on two pages.

### Nigeria — a copy older than its record said, and two claims corrected

The record called this copy "as amended, … carrying amendments through 2011". The text says
otherwise. Its section 6(5) lists no National Industrial Court, which the Constitution (Third
Alteration) Act 2010 added as paragraph (cc); and its Second Schedule still lists "48. Prisons" on
the Exclusive Legislative List.

The Constitution of the Federal Republic of Nigeria, 1999 (Fifth Alteration) (No. 15) Act, 2023 —
read in the Official Gazette text (2023 No. 22) certified by the Clerk to the National Assembly —
deletes item 48 "Prisons" and inserts Concurrent List paragraph 10A, "Correctional Services", under
which a State House of Assembly may make laws for correctional centres and custodial facilities in
that State. Its date is 3 March 2023.

Two published claims depended on the superseded text and were corrected, each from the altering Act
itself, which is now a source in its own right:

| Claim                                                                         | Was                           | Now                                                                                                            |
| ----------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| The superior courts of record (s 6(5))                                        | lists seven, omitting the NIC | adds the National Industrial Court, citing the Third Alteration Act 2010                                       |
| Prisons are an Exclusive List matter, "so there are no state prison services" | stated as current             | the federal service runs the prisons; since 2023 the states may also legislate; any state service unresearched |

The jurisdiction model moved with them: corrections is a `concurrent` legislative competence at
federal and state level, and the two state records carry correctionalScope `unknown`, because
whether Kano or Lagos has used the new power has not been researched. The Nigeria test that pinned
the old allocation was corrected and says why.

Both altering Acts are copies hosted by the Policy and Legal Advocacy Centre, a Nigerian
civil-society legislative library, and their records say so. The Third Alteration copy is a scan
whose text layer is an OCR of uneven quality; the one sentence relied on is legible in it. Neither
is monitored.

---

## 5. Mechanics moved out of reader-facing notes

Seven of the nine notes described how the document had been read: "fetched as a PDF and
text-extracted", "Read as a PDF after the summariser could not decode it", "extracted directly from
the report PDF", a byte count and a page count. Notes render on public pages, and how a document
was parsed is a fact about this platform's tooling, not about the document. Those phrases are gone
from the nine and the facts are here instead.

Twenty-one notes elsewhere in the corpus still carry phrases of that kind. They are not among the
nine, and editing them was outside this wave; a guard holds the count where it is so it can only
fall.

---

## 6. Guards and impact

`tests/monitoring/wave132-pdf-migration.test.ts` holds what this record states: every one of the
nine in a recorded final state and none pending; two or more anchors each, none of them the record's
title; the edition anchors present for the three whose edition matters; the mirror never called
current; the two Irish records kept apart with disjoint anchors; no extraction mechanics in the nine
notes and no growth elsewhere; and a PDF-reading baseline entry for each of the nine.

Older guards that pinned the pre-migration state were revised rather than deleted, each with a
comment saying why: Wave 68 (the politiet.no PDF is still observed), Wave 114 (the ceiling falls to
14, and the ledger's nine rows close), Wave 115 (the availability-only exception list is empty, and
a test says what replaced it), Wave 124 (the shells stay, the PDFs moved) and Wave 129 (the reason a
PDF without a scope is availability-only, read from a record with its scope removed).

**Dependency and bundle impact.** None from this wave: no package was added, and nothing under
`src/` imports the parser or the extractor. The client bundle is checked for parser code by
`scripts/verify-output.mjs`.
