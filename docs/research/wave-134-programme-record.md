# Waves 130–134 — the document-evidence programme

One programme in five waves: a threat model and a decision for reading PDFs, an extractor built to
that decision, the nine monitored PDFs migrated to it one at a time, a model for legislation.gov.uk
that separates evidence from currency, and the nineteen legislation sections migrated to it one at
a time. This record is the consolidation: what changed, what was measured, what was proved, what
remains open, and what should come next.

---

## 1. Programme facts

| Fact                          | Value                                           |
| ----------------------------- | ----------------------------------------------- |
| Repository                    | hrhelperg/justicecenterid                       |
| Branch                        | `feat/waves-130-134-document-evidence-engine`   |
| Base (`origin/main`, fetched) | `b5fc16c3eaa14779c7e520ccbe9176d1b7824fd2`      |
| Predecessor ancestor checked  | `1ccf87c` (Wave 129) is an ancestor of the base |
| Work date                     | 2026-10-10 (UTC)                                |

| Commit    | What it holds                                                              |
| --------- | -------------------------------------------------------------------------- |
| `b171739` | Wave 130 — the PDF extraction decision, before any extractor existed       |
| `b6ef2b8` | Wave 131 — the bounded, sandboxed extractor                                |
| `c786cbb` | Wave 131 — two blind guards made to see (found by mutation proofs)         |
| `b6f9a65` | Wave 132 — the nine PDFs, read, scoped and accepted one at a time          |
| `539e5a2` | Wave 133 — the legislation evidence model, decided before it was built     |
| `553ec60` | Wave 133 — the provision model, built to the decision                      |
| `45f0973` | Wave 133 — an annotation-reference test strengthened (found by a mutation) |
| `d5d5e41` | Wave 134 — the nineteen legislation sections, one at a time                |
| this one  | Wave 134 — this record                                                     |

Nothing was pushed until the end of the programme, and nothing was merged or deployed.

---

## 2. What each wave did

**Wave 130 — decide before building.** A threat model with seventeen threats, seven options, a
dependency assessment per candidate, and a twelve-row decision gate. Approved: `pdfjs-dist`
6.4.299, exact, development-only, run in a child process under Node's permission model. Rejected:
in-process parsing, and `unpdf` because it vendors pdf.js where advisories cannot see it.
Recorded in `wave-130-pdf-extraction-decision.md`, committed before the dependency was added.

**Wave 131 — build exactly that.** A child process with no file writes, file reads only inside the
pdf.js package, no child processes, no code generation from strings, the network closed in-process,
an empty environment, and a 256 MiB heap; a parent with a byte cap, a page cap, a character cap, a
20-second SIGKILL deadline and an output ceiling. Nine extraction outcomes, two new observation
outcomes, one new change class. No failure carries a fingerprint. Recorded in
`wave-131-pdf-extractor.md`.

**Wave 132 — nine PDFs, one at a time.** All nine are CONTENT-MONITORED, each anchored on passages
found in its extracted text, observed twice and accepted on its own. Three records misstated the
edition they cite and were corrected; two Nigerian claims overtaken by constitutional alterations
were corrected from the altering Acts, which became sources. Recorded in
`wave-132-pdf-evidence-migration.md`.

**Wave 133 — decide, then build, the legislation model.** Measured: seven of the eight
legislation.gov.uk pages that differed on 2026-10-10 did so because of a dated "up to date … on or
before" sentence. Eight approaches weighed; adopted: read the cited provision from the publisher's
own `data.xml`, with evidence (text, extent, status, edition) separated from currency (unapplied
effects that concern the provision). A hand-written bounded parser that refuses every declaration;
a new `currency-changed` class that is reviewed, does not revoke and stops lease renewal; and the
runner fixed to fetch the observation target it had been ignoring. Recorded in
`wave-133-legislation-evidence-model.md`.

**Wave 134 — nineteen sections, one at a time.** Below.

---

## 3. The nineteen sections

Every section was re-read through the model, given anchors from its operative words, given the
extent its claim relies on, observed twice through the runner on the XML route, and accepted on its
own. The scope version moved from 1 to 2 on every record, because the meaning of the scope changed.

| Source                   | Provision                                             | Edition | Declared extent | Status   | Anchors | Pending on it | Pending elsewhere |
| ------------------------ | ----------------------------------------------------- | ------- | --------------- | -------- | ------: | ------------: | ----------------: |
| `sc-pfra-2012-s6`        | Police and Fire Reform (Scotland) Act 2012, s 6       | revised | S               | in force |       2 |             0 |                 6 |
| `sc-pfra-2012-s1`        | Police and Fire Reform (Scotland) Act 2012, s 1       | revised | S               | in force |       2 |             0 |                 6 |
| `ni-police-act-2000-s32` | Police (Northern Ireland) Act 2000, s 32              | revised | N.I.            | in force |       3 |             0 |                 0 |
| `ni-police-act-2000-s1`  | Police (Northern Ireland) Act 2000, s 1               | revised | N.I.            | in force |       2 |             0 |                 0 |
| `ni-police-act-2000-s2`  | Police (Northern Ireland) Act 2000, s 2               | revised | N.I.            | in force |       2 |             0 |                 0 |
| `ni-police-act-2000-s3`  | Police (Northern Ireland) Act 2000, s 3               | revised | N.I.            | in force |       2 |             0 |                 0 |
| `ni-police-act-2000-s33` | Police (Northern Ireland) Act 2000, s 33              | revised | N.I.            | in force |       2 |             0 |                 0 |
| `ew-police-act-1996-s1`  | Police Act 1996, s 1                                  | revised | E+W             | in force |       2 |             0 |                 3 |
| `ew-pcc-act-2011-s1`     | Police Reform and Social Responsibility Act 2011, s 1 | revised | E+W             | in force |       2 |             0 |                 0 |
| `ew-posa-1985-s3`        | Prosecution of Offences Act 1985, s 3                 | revised | E+W             | in force |       2 |             0 |                 0 |
| `ew-pace-1984-s24`       | Police and Criminal Evidence Act 1984, s 24           | revised | E+W             | in force |       2 |             1 |                 9 |
| `ew-cra-2005-s3`         | Constitutional Reform Act 2005, s 3                   | revised | E+W+S+N.I.      | in force |       2 |             0 |                10 |
| `uk-rtsa-2003-s31`       | Railways and Transport Safety Act 2003, s 31          | revised | E+W+S           | in force |       3 |             0 |                 0 |
| `uk-energy-act-2004-s56` | Energy Act 2004, s 56                                 | revised | E+W+S           | in force |       3 |             0 |                 1 |
| `uk-cca-2013-s1`         | Crime and Courts Act 2013, s 1                        | revised | E+W+S+N.I.      | in force |       3 |             0 |                 0 |
| `uk-cca-2013-s5`         | Crime and Courts Act 2013, s 5                        | revised | E+W+S+N.I.      | in force |       3 |             0 |                 0 |
| `uk-cca-2013-s10`        | Crime and Courts Act 2013, s 10                       | revised | E+W+S+N.I.      | in force |       3 |             0 |                 0 |
| `ni-police-act-1998-s51` | Police (Northern Ireland) Act 1998, s 51              | revised | N.I.            | in force |       2 |             0 |                 1 |
| `ni-police-act-1998-s55` | Police (Northern Ireland) Act 1998, s 55              | revised | N.I.            | in force |       2 |             0 |                 1 |

**The one pending effect on a cited provision.** PACE s 24(1)(b) carries a word substitution by
the Criminal Justice and Court Services Act 2000, Sch. 7 para. 77, recorded by the publisher as
prospective. It is in the accepted currency signal, so it does not file a review today; if it is
brought into force, applied, re-dated or withdrawn, the signal moves and a person is asked to read
it. The record's note relies on s 24(1)(b) — arrest of "anyone who is in the act of committing an
offence" — so if the substitution is ever applied the text changes, and the evidence comparison asks
a person to read it as well. The amending provision itself was not read.

**A refinement made during the migration.** Ten anchors on these records were extent labels
printed on the HTML page ("E+W", "U.K.", "E+W+S") and two more ended in one. The provision model
already folds the extent into the fingerprint, but that would have left the record's own statement
of its extent unchecked. So a provision scope now also declares the extent its claim relies on, in
the publisher's notation ("U.K." on the page is "E+W+S+N.I." in the data). A provision read with
any other extent is a scope not found — the same promise the label anchors made, checked against
data rather than against a label. It is part of scope identity only when declared, so no existing
identity changed, and the surface audit refuses it outside provision mode or in any other notation.

**Notes.** Six notes told readers that "the extent marker is an anchor" and what "a run" does; those
sentences are gone. PACE's note said the necessity conditions "were not set out on this page"; they
are in s 24(4)–(5), and the note now says it does not restate them. Four Northern Ireland notes
now state the extent their siblings already stated.

**Baselines.** Nineteen entries changed and no other; each now records the XML address it was
read from, `clml-provision-1`, and a currency signal beside its fingerprint.

---

## 4. The corpus after the programme

| Measure                                                  |    Base |     Now |
| -------------------------------------------------------- | ------: | ------: |
| Sources                                                  |     609 |     611 |
| Monitored                                                |     251 |     251 |
| Monitored with no evidence scope (the ratchet's ceiling) |      23 |      14 |
| Availability-only                                        |      14 |       5 |
| Monitored PDFs read for their text                       |       0 |       9 |
| legislation.gov.uk sections read by the provision model  |       0 |      19 |
| Single-word anchors                                      |      26 |      16 |
| Client JavaScript, bytes                                 | 663,716 | 663,716 |
| Client CSS, bytes                                        |  30,527 |  30,527 |
| HTML pages built                                         |     757 |     757 |
| Sitemap entries                                          |     755 |     755 |
| Exported output, KiB                                     | 217,908 | 218,088 |

The two new sources are the Nigerian altering Acts. The fall in single-word anchors is the ten
extent labels, now declared extents. The output grew by notes and corrections rendered on source
lists and country pages; no script or stylesheet changed by a byte.

---

## 5. Proof

**Mutation proofs: 110, all killed.**

| Wave | Mutations | Killed | What the runs found along the way                                                                                       |
| ---- | --------: | -----: | ----------------------------------------------------------------------------------------------------------------------- |
| 130  |        20 |     20 | Nine first runs were refused because formatting had moved the text they targeted; re-anchored and killed.               |
| 131  |        24 |     24 | Two guards could not fail — a sandbox probe that bypassed the real spawn, an import guard blind to bare imports. Fixed. |
| 132  |        22 |     22 | —                                                                                                                       |
| 133  |        25 |     25 | One survivor: annotation references were only tested where an extra space is invisible. Test strengthened.              |
| 134  |        19 |     19 | One refused: its anchor landed on a history entry. Re-anchored.                                                         |

Each mutation changed substance, ran the narrowest guard, was required to fail with the intended
message, and was restored and verified byte-identical with a clean tree before the next. The runner
refused any file it could not restore from git. No mutation artefact is committed.

**Controlled scenarios.** `tests/monitoring/wave134-legislation-scenarios.test.ts` drives eleven
cases through observation, comparison, acceptance and lease: pending effects reordered and
re-stamped (unchanged); an operative change (content-differs, revoking); a change of extent (a scope
not found, and content-differs where no extent is declared); a pending effect added, withdrawn and
applied; a repeal; a prospective provision coming into force; a missing provision; a malformed or
wrong-type response; and an alternate route that stopped being equivalent, refused before any fetch
or caught when it answered.

---

## 6. What was not changed, and why it is safe

- **No dependency** but `pdfjs-dist` 6.4.299 (development only, thirteen lockfile entries, no
  install scripts), approved in writing before it was added.
- **No source body** in Git: no PDF, no XML, no extracted text. Research reads ran in memory; the
  one XML body written to a scratch directory during exploration was deleted.
- **Nothing in the browser**: the extractor and the provision model are imported only by
  monitoring code, a unit test fails on any import from elsewhere, and the output verifier scans
  every shipped script for their markers.
- **No route, page, dossier, country module or comparison** was added.
- **Diagnostics** carry source identifiers, outcomes, counts and structural values (edition,
  extent, status); never document text.

---

## 7. Open findings and limitations

1. **Nigeria.** The cited constitution copy predates the 2010 and 2023 alterations. Two claims
   were corrected from the altering Acts; the other cited provisions were not checked against every
   later alteration, and no consolidated official text was found.
2. **Portugal.** The cited LOIC consolidation is dated 12 November 2021; the cited articles were
   compared with the 16 January 2023 consolidation, and the official route is assembled in the
   browser, so it cannot be observed.
3. **New Zealand.** The Policing Act copy is a mirror of the 2013 reprint; legislation.govt.nz
   refuses automated requests, so whether s 16 has changed since is not established.
4. **Notes elsewhere.** Twenty-one source notes outside the nine PDFs still describe how a file was
   parsed; a guard holds the count where it is.
5. **`ew-pcc-act-2011-s1`.** It differed from its September HTML baseline for a reason that cannot
   be established, because no body is stored. Its new baseline is from the provision model.
6. **The PACE pending effect** is accepted into the signal, not resolved; whether the 2000
   substitution can still take effect against the 2005 text of s 24 is a question for a person.
7. **Provision references** in effect lists are classified by a bounded matcher for sections,
   articles, regulations and rules; a provision of another shape puts every effect in its signal,
   which errs toward review.

---

## 8. Recommended next waves

- **Wave 135 — notes say what, not how.** Move the parsing mechanics out of the twenty-one notes
  that still carry them, into research records, and bring the guard's ceiling to zero.
- **Wave 136 — Nigerian constitution, provision by provision.** Check every cited provision
  against the 2010, 2018 and 2023 alteration Acts, and decide whether a consolidated text should
  replace the pre-2010 copy as the citation.
- **Wave 137 — the provision model beyond sections.** Schedules and paragraphs, statutory
  instruments, and a measured decision on which other monitored statutes (Irish, Scottish
  secondary legislation) publish structured data the model could read.
- **Wave 138 — currency review in practice.** Run the scheduled monitor across the nineteen for
  several weeks, measure how often `currency-changed` fires and whether each was worth a person's
  time, and decide from that whether the effect classifier needs to be narrower or wider.
- **Wave 139 — browser-only official routes.** The Diário da República, legislation.govt.nz and
  similar hosts serve the official text only to a browser. Decide, with a threat model of its own,
  whether a person-in-the-loop verification record can stand in for automated observation, and how
  its age is shown.
