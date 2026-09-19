# Waves 106–113 — programme record

EU border scale II, Australian automated clearance, forensic depth and scale, Korean commencement,
Northern Ireland police structure, and editorial maintenance.

Branch `feat/waves-106-113-eu-scale-forensics-maintenance`, from `dadc074`.

---

## 1. What the programme did

| Wave | Subject                             | Outcome                                                                       |
| ---- | ----------------------------------- | ----------------------------------------------------------------------------- |
| 106  | EU border scale II                  | Netherlands published. Border comparison → 5 rows. Connectivity model chosen. |
| 107  | Australian "authorised system"      | Established from the Migration Act against a seven-part gate.                 |
| 108  | Austrian and Italian forensic depth | Austria's position resolved; both Italian limits preserved with reasons.      |
| 109  | European forensics batch six        | Eight researched, Norway published, seven declines recorded.                  |
| 110  | Korean Act No. 17689                | Commencement published from the Addenda, bounded to a reference translation.  |
| 111  | Northern Ireland police structure   | Four sections read; comparison closed in both directions.                     |
| 112  | Third queue closure                 | Both residuals closed; a 141-source defect found and ratcheted.               |
| 113  | Consolidation                       | Reader-surface audit; this record.                                            |

### Corpus, before and after

| Measure            | Wave 105  | Wave 113  | Δ     |
| ------------------ | --------- | --------- | ----- |
| Published dossiers | 36        | 36        | —     |
| Published modules  | 310       | 312       | +2    |
| Sources            | 590       | 601       | +11   |
| Monitored sources  | 232       | 243       | +11   |
| Public routes      | 751       | 753       | +2    |
| Comparisons        | 4         | 4         | —     |
| Policing rows      | 50        | 51        | +1    |
| Border rows        | 4         | 5         | +1    |
| Forensics modules  | 13        | 14        | +1    |
| Exported pages     | 753       | 755       | +2    |
| Client JavaScript  | 663,716 B | 663,716 B | **0** |
| CSS                | 30,527 B  | 30,527 B  | **0** |
| Sitemap URLs       | 751       | 753       | +2    |
| Tests              | 12,897    | 13,044    | +147  |

No fifth comparison was created. No new dossier was created. Not one byte of client JavaScript was
added by eight waves of work.

---

## 2. The defect this programme found in itself

**141 of 243 monitored sources have no evidence scope at all**, so each is monitored with the
default document mode and an empty anchor list. Each one's scope check reports success having
verified nothing — the exact subject of the Wave 92 invariant.

A guard for this already existed and reported zero offenders. It checks sources that **declare** a
document scope with zero anchors, and nobody declares one: they omit the scope entirely and get the
same behaviour by default. The guard was reading the stated form of a defect whose usual form is
unstated.

This is the third time this programme has met that shape. 349 of 544 sources once had no
`volatility` while the freshness audit reported a clean queue. Eighteen sources claimed
`content-confirmed` on hosts documented as refusing automation, with no field recording the route.
In each case the audit was correct about what it measured and silent about what nobody had declared.

The response is the one already established for `retrievalRoute: 'unrecorded'` — **state the number
and ratchet it**. Inventing 141 anchors would produce 141 guesses about what each document must
contain, which monitoring would then enforce as though somebody had read them.

It was found by closing a queue entry, not by an audit.

---

## 3. Access routes and response categories

### Established or confirmed this programme

| Route                                                                         | Status                                                    |
| ----------------------------------------------------------------------------- | --------------------------------------------------------- |
| wetten.overheid.nl — path-filter title index, then the undated BWBR permalink | Three Dutch statutes read                                 |
| legislation.gov.uk — `/ukpga/YYYY/N/section/M`                                | Four NI sections read                                     |
| Federal Register of Legislation — static compilation route                    | Australian statutes, four sources                         |
| elaw.klri.re.kr content view — the Addenda are on the same page as the body   | Korean commencement                                       |
| politiet.no organisation page → its own links                                 | Norwegian forensics                                       |
| carabinieri.it sitemap                                                        | **Serves, entirely stale**                                |
| narodne-novine.nn.hr                                                          | Serves; searchable by year and issue number; not yet used |

### New response categories that look like success

1. **A sitemap that serves and is entirely stale.** The Carabinieri site publishes an index of 7,654
   addresses over HTTP 200. Every forensic page it lists answers HTTP 410, and so did a random
   sample of six others, while a path taken from the live site answers 200. _An index is not
   evidence that what it indexes exists._
2. **A search that ignores its query.** The Italian accreditation register returned a byte-identical
   page for two different searches. Identical length across different inputs is what tells you the
   search never ran.
3. **An archived copy that says so.** The Czech institute page serves 200 and announces itself as an
   archived version which "nemusí být aktuální", with a link to the current site.
4. **Guessed paths that return 200 and serve nothing.** Two invented paths to the Norwegian national
   unit both returned HTTP 200 with 103 visible characters. Only the path taken from the police
   service's own organisation page carried content. This is the method's own justification, observed
   rather than asserted.
5. **An empty `<main>`.** Both Norwegian pages render content into sibling regions, so a
   document-mode scope narrows to nothing. The guard reported `evidence-scope-missing` rather than
   succeeding — the Wave 92 invariant behaving correctly in a case nobody had anticipated.

### Declines

France, re-checked once: `legifrance.gouv.fr`, `interieur.gouv.fr` and
`police-nationale.interieur.gouv.fr` all answer HTTP 403 at their own roots. Austria's RIS answers
503 at its root. Belgium's consolidated-legislation service answers 500 and `politie.be` 403.
Belgium's forensic institute and both Greek police hosts answer 403. `psni.police.uk` answers 403.

**Italy and Spain are recorded as REACHABLE AND UNFINISHED, and Denmark and Switzerland as NOT
EXHAUSTED.** The first draft of the Wave 109 record said Denmark's and Switzerland's organisation
pages "were reached and did not name a forensic provider". That was false — the paths tried returned
404 and no path was derived from their own navigation. Recording a wall where there was only
unfinished work would have excused research that was not done and told the next wave not to bother.

No bot protection was bypassed anywhere, no proxy was rotated, no CAPTCHA was solved, and no source
body was committed.

---

## 4. Decisions, and what was rejected

### The connectivity model (Wave 106)

The all-to-all rule cost twenty directed links at five border modules and would edit every settled
page on every future publication — n(n−1) growth landing on waves doing something else.

- **A. All-to-all** — rejected: quadratic, and it teaches a reader nothing about the set.
- **B. Hub-and-spoke through the comparison** — **chosen**: 2n links, any-to-any in two hops.
- **C. Chronological chain** — rejected: strictly worse than B at the same cost.

B was not chosen for being cheaper. The hub carries the coverage disclosure, so a reader routed
through it learns which systems are **absent** and why. Reachability is computed by breadth-first
search over the real link graph, and the hub half is read from the rendered page.

### Publishing the Korean date (Wave 110)

Wave 101 withheld it because "nothing read gives that amendment's commencement date" — a fact about
what had been read. The Addenda were on the same page as the structural provisions already
published. **Withholding only the date would have looked like caution while being arbitrary.**

### Keeping the Croatian health flag (Wave 112)

This wave cleared it and put it back. What the flag literally records had been satisfied twice over.
Wave 104 set it for a second, stated purpose: the structural facts are still unsourced and the queue
is the only machine-visible place that says so. **An empty queue is not the goal. A queue whose
every entry is there for a stated reason is.**

### Removing GB-NIR from the forbidden-codes list (Wave 111)

That list forbids what is unresearched or is not a single system. England and Wales came off it when
its structure was researched. Northern Ireland is now in the same position, and keeping the code on
the list would have kept the letter of a rule against its reason.

---

## 5. Corrections to already-published content

1. **The customs-territory misreading.** The Germany module listed "the territory of the Kingdom of
   the Netherlands in Europe" among Article 4's "express exclusions", beside Greenland, Heligoland
   and Ceuta. That entry is an **inclusion** bounded to part of a Kingdom. A reader would have
   concluded the Netherlands sits outside the Union customs territory.
2. **The stale consolidation.** Article 4 as consolidated still enumerates the United Kingdom, the
   Channel Islands and the Isle of Man. Both pages now warn about it before handing over the list.
3. **Retrieval mechanics on reader surfaces.** Four source notes said documents were read "through
   the Register's static EPUB route" — the Wave 105 defect recurring, and Wave 107 added to it. The
   route stays recorded in the wave documents, where it belongs.

---

## 6. Guard defects the programme found in itself

Mutation testing found six, and five are one family.

| Wave | Defect                                          | Why it passed                                                                |
| ---- | ----------------------------------------------- | ---------------------------------------------------------------------------- |
| 106  | Two guards written as alternations              | Deleting the claim left the other branch standing                            |
| 107  | Two more alternations                           | The surviving branch was inside a quotation another guard already pinned     |
| 108  | Evaluation guard read block prose only          | An evaluative sentence in the uncertainty list passed untouched              |
| 111  | A guard matched its own warning sentence        | The warning necessarily contains the summary it forbids                      |
| 112  | A ratchet could be loosened rather than lowered | Raising the constant satisfies its own bound                                 |
| 112  | A guard that reads its own file                 | The phrase searched for was present in the regex literal doing the searching |

Two rules came out of these and are written where the next author will meet them:

- **An alternation whose branches include text pinned by another guard is not a guard.** Each claim
  a page makes in its own words needs its own assertion in those words.
- **A guard that reads its own file is satisfied by its own pattern.** Confine the search to the
  region carrying the prose.

This is the eleventh consecutive programme in which the recurring failure has been a guard matching
a word or a shape rather than a claim. It is not being eliminated; it is being caught earlier.

---

## 7. What is still not established

- Whether any Australian authorised system has ever been authorised, for which provisions, over
  what. The Act creates a power; no written authorisation was read.
- What forensic capability an Austrian Landeskriminalamt holds. Its position is now stated; a
  position is not a function.
- The Carabinieri's forensic arrangements, and the extent of the Italian ISO/IEC 17025 accreditation.
- Croatian police structure from primary law. The gazette serves and is searchable by year and issue
  number; consolidating from it is a wave's work.
- The Dutch maritime and sanitary allocations, and the ports/between-ports line Dutch law does not
  draw.
- Norwegian forensic medicine, and the division of work between Kripos and the police districts.
- The authentic Korean text of Act No. 17689.
- Whether any force other than the Police Service of Northern Ireland polices there.
- Anchors for 141 monitored sources.

---

## 8. Recommended next programme

1. **Anchors for the 141.** The largest single evidence gap in the corpus, now counted and bounded.
   It is a programme, not a wave, and the ratchet makes progress measurable.
2. **Italy and Spain as border modules.** Both reachable; both need the customs, maritime and
   immigration allocations read before a row can answer seven questions honestly.
3. **Denmark and Switzerland forensics**, from paths derived through their own navigation rather
   than guessed.
4. **Croatian police law from the gazette.**
5. **A sixth condition audit of the policing comparison**, now that it has 51 rows and no absentees.
