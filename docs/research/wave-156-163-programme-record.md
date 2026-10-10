# Waves 156–163 — programme record

Evidence review completion, official Czech statute monitoring, and targeted legal-currency repairs.
Branch `feat/waves-156-163-evidence-review-official-statutes`, on `main` at `fecbe62`. That base
contains the predecessor, `c9e82c7`.

| Wave    | Commit    | What it did                                                                                | Record                                              |
| ------- | --------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| 156–158 | `7489fc0` | Reconciled the scheduled backlog and reviewed it, source by source                         | `wave-156-158-review-ledger.md`                     |
| 159     | `1591712` | Built a bounded reader for official Czech statute editions                                 | `wave-159-official-czech-statute-reader.md`         |
| 160     | `a0d671f` | Fixed two reader defects found on first live contact                                       | `wave-160-official-czech-statute-monitoring.md` § 1 |
| 160     | `838f412` | Enrolled seven official Czech statutes; cited the GIBS Act officially; corrected consumers | `wave-160-official-czech-statute-monitoring.md`     |
| 161     | `8589408` | Settled the Danish Health Act's currency, and cited it                                     | `wave-161-denmark-health-act.md`                    |
| 162     | `533425f` | Checked Nigeria's constitutional claims provision by provision                             | `wave-162-nigeria-constitution-provisions.md`       |
| 163     | this      | UK observations, carried-forward items, the gate, and this record                          | —                                                   |

---

## 1. Claims corrected

**The scheduled backlog (Wave 158).** Seven sources were corrected and one moved, each re-read in
full:

- **Berlin police studies.** The entry requirement now includes a recognised equivalent of the
  Fachhochschulreife or Abitur, in the source and six consumer passages.
- **Italy.** The State Police placement sentence is no longer quoted; it rests on the ministry's
  own page.
- **CBSA.** The statement is about enforcement, not admission decisions.
- **Jamaica Constabulary Force.** Its mission wording was updated.
- **Romania.** A claim the page no longer makes was withdrawn.
- **Northern Ireland courts service, and the Dutch police ministry.** Both notes were made precise.
- **Marechaussee.** Its page moved, and is cited and accepted at the new address.

**The General Inspection of Security Forces Act, Czechia (Wave 160).** The Act was re-read in its
official edition.

- **The note.** It said more than the Act on four points, all now corrected:
  - whose crimes the inspection investigates: not its own members;
  - the 30-day reply, which is owed only on request;
  - which transitional sections carry the transfers;
  - who indicts, which now rests on the Criminal Procedure Code, newly cited, which says it.
- **Consumer sentences.** Four said more than the Act and were corrected:
  - "both are required to turn away";
  - "judged too close to the police";
  - "the whole staff and budget";
  - "It does not prosecute — the state prosecutor decides that".

**Czech currency notes (Wave 160).** Two notes said less than the service shows:

- the Aliens Act has an undated future version;
- the Customs Act has a second future version listed.

**Denmark (Wave 161).** The forensics page said the Health Act's 2025 consolidation "carries an
end date of 3 October 2026". That date is when the record last changed. The consolidation is
current, and the Act is now cited for §§ 184–186.

**Nigeria (Wave 162):**

- The state-police amendment's status was moved on from July to September, by dated attribution.
- The sources module no longer calls the 1999 copy "as amended".

**Earlier records.** The Wave 149, 154 and 155 records keep their wording, with dated corrections
for a fingerprint described as identical bytes and for the Danish end date.

## 2. Reviews completed

- **The 2026-10-05 backlog:** 58 + 5 newly found = 63, reconciled as
  36 re-read (claims unchanged) + 7 corrected + 9 superseded + 2 not reproduced + 1 moved = 55 resolved,
  plus **8 unresolved**. No bulk acceptance. 44 sources were accepted one at a time.
- **The pending decoder checks:** 10 → 8.
- **The General Inspection Act:** fourteen provisions, each against both future editions.
- **The Criminal Procedure Code:** four provisions.
- **The Danish Health Act:** the current consolidation, and all seventeen later amending acts, for
  §§ 184–186.
- **Nigeria:** seventeen provision rows, against every alteration Act found from 2010 to 2023.

## 3. Monitoring coverage

| Measure                                        | Base `fecbe62` |           Head |
| ---------------------------------------------- | -------------: | -------------: |
| Sources                                        |            690 |            693 |
| Monitored sources                              |            263 |            270 |
| Accepted baseline entries                      |            263 |            270 |
| Entries accepted on 2026-10-10                 |             51 |            102 |
| Statute-reader entries (`statute-fragments-2`) |              0 |              7 |
| Ceiling                                        |            275 | 275, unchanged |

The seven Czech statutes are monitored as **fixed editions**. A new version coming into force, or a
future version being listed, is reported as a currency change. They cost 30 requests, about 14.6 MB
and about 3 s a run. Three more cited statutes were deferred on measured cost: 13 requests and
10.3 MB, for one sentence each.

## 4. Unresolved, and why

**The eight unresolved review items.** Each fails at the network, not in the content:

- two Finnish pages answer 403 here;
- four Ukrainian statutes' host resets connections, here and for the runner;
- the BKA home page times out;
- the Kenyan IAU provision could not be accepted, because two acceptance runs timed out (its claims
  re-read present).

**The eight pending decoder checks.** Six Finnish pages answer 403. One host fails to connect and
one times out. None was renewed.

**UK provision observations: not yet observable.** The scheduled monitor last ran on 2026-10-05,
and its next run is due on 2026-10-12. No run was dispatched and nothing was waited for.

**The Czech statutes:**

- **Not yet observed by the scheduled job.** That can happen only once this branch is merged.
- **Currency changes due.** On 2027-01-01 the editions of 341/2011, 17/2012, 372/2011 and 141/1961
  pass out of force, and each will report a currency change for a person to act on.

**Denmark.** The Health Act is not monitored, because its page is an application shell and the
monitor has no reader for the service's XML.

**Nigeria:**

- The Fourth Alteration Acts, and twelve of the seventeen Fifth, were checked by title only.
- The Sixth Alteration Bill 2026 is with the state assemblies. If it is enacted, the s 214(1)
  statements listed in the Wave 162 record all change at once.

**Carried forward, unchanged:**

- **Portugal:** the cited consolidation is not observable on its official route.
- **New Zealand:** the mirror of the 2013 reprint is cited, and the official site answered 202 with
  no text.
- **PACE:** the pending s 24(1)(b) substitution is a question for a person.
- **Czechia:** `cz-crisis-management-acts` (public safety) is still on a named secondary
  consolidation.

Triaged is not resolved, reachable is not verified, and unchanged is not current. Where this record
says a claim holds, it says against what and on what date.

## 5. The gate

The gate ran from a clean `npm ci` on `533425f`, the last code commit. Every step was on its own
line with its own exit code, and **all 37 exited 0**. This record changes no code. After it was
committed, the steps a record can affect were run again: formatting, the test suite (several tests
read the research records), and the diff check.

| Step                                    | Result                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| format, lint, typecheck                 | clean                                                                           |
| unit and integration (Vitest)           | 14,014 passed in 222 files, no skips (base: 13,959 in 219 files after Wave 159) |
| build and output verification           | 766 routes, 768 exported pages; the export matches the route registry           |
| `validate` (the whole chain again)      | passed                                                                          |
| Playwright, desktop and mobile Chromium | 2,768 passed, **4 skipped**, the project's own, as at the base                  |
| route matrix against the served export  | 918 passed, 0 failed, unchanged from the base: no route added or lost           |
| publication-safety rehearsal            | passed                                                                          |
| every `audit:*` script (23)             | passed, including surfaces, scope, baseline and access                          |
| `git diff --check`, working tree        | clean                                                                           |

**Payload.** The client-JavaScript and CSS byte totals are unchanged: the Wave 129 test, which
pins them, passed. The statute reader is monitoring code and never reaches the site.

**Live checks were kept apart from the deterministic suite.** Every observation and acceptance was
made with the runner, one source at a time, and is recorded in the wave records. No workflow was
dispatched, and no automation was added.
