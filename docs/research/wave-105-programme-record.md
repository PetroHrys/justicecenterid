# Wave 105 — Waves 97–105 reconciled

Eight waves each guarded their own work. This one guards the **seams** — the properties that belong
to the programme as a whole and that no single wave owns.

---

## 1. What the programme did

| Wave | Outcome                                                                                                                                                          |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 97   | **BOTH INSTRUMENTS RESOLVED.** Schengen Borders Code and Union Customs Code, English, from the Publications Office, with a committed resolver and offline tests. |
| 98   | **Germany published; France declined** on condition 1, on access.                                                                                                |
| 99   | Australia's three named-but-unread Acts **read** — and none defines its actor as the Border Force.                                                               |
| 100  | **Austria and Italy published.** Batch five.                                                                                                                     |
| 101  | **South Korea restored** on its organic law; the date deliberately not restored.                                                                                 |
| 102  | **Sixth comparison condition adopted**; "who guards the border" **published** under all six.                                                                     |
| 103  | Recruitment connectivity: **thematic, not complete.**                                                                                                            |
| 104  | **Second queue closure.** 24 entries → 2, every decision recorded.                                                                                               |
| 105  | Consolidation, and one defect found.                                                                                                                             |

### Metrics

|                           | before      | after       | delta      |
| ------------------------- | ----------- | ----------- | ---------- |
| published country modules | 307         | 310         | +3         |
| sources                   | 576         | 590         | +14        |
| monitored sources         | 220         | 232         | +12        |
| routes                    | 747         | 751         | +4         |
| comparisons               | 3           | 4           | +1         |
| policing comparison rows  | 49          | 50          | +1         |
| border modules            | 3           | 4           | +1         |
| forensics modules         | 11          | 13          | +2         |
| pages in `out/`           | 749         | 753         | +4         |
| **client JavaScript**     | 663,716 B   | 663,716 B   | **0**      |
| **CSS**                   | 30,527 B    | 30,527 B    | **0**      |
| output size               | 238,112 KiB | 239,640 KiB | +1,528 KiB |

---

## 2. The defect this wave found

**Four EU source notes carried CDM predicate names** — `cdm:expression_uses_language`,
`cdm:act_consolidated_date` — and **source notes are rendered on country pages**.

Internal retrieval mechanics had become public content, which the programme's own rules forbid.
No wave-level guard saw it, because **each wave checked its own claims rather than what a reader
ends up looking at**. That is precisely the kind of thing a consolidation pass is for.

The mechanics moved to the wave records, where a later researcher needs them and a reader does not.
The notes keep the evidential substance: which language, **how it was identified**, what the
document is, and what it does not support. A guard now checks every published page against a list
of retrieval mechanics, and a second guard checks the records still carry them.

A pre-existing instance was fixed in the same pass: an India source note said a document was
"fetched and re-confirmed by curl". The tool name is gone; the claim is unchanged.

---

## 3. Five access routes this programme established

Each was unreachable, or believed unreachable, before it.

1. **EUR-Lex/Cellar.** EUR-Lex answers HTTP 202 with a zero-byte body. The Publications Office
   serves the metadata; the English text is identified from the publisher's own language metadata,
   never from a URL. _(For Regulation 2016/399, English is item `.0006`; `.0001` is Bulgarian.)_
2. **gesetze-im-internet.de through its official index.** The German Federal Police Act is filed
   under `bgsg_1994`, its original name — a guessed `/bpolg/` path 404s.
3. **legislation.gov.au: OData index, then static EPUB.** Register ids from
   `$filter=contains(name,…)`; the document link taken from the publisher's own shell, never
   constructed; every citation naming its compilation identifier and date, because `/latest` moves.
4. **KLRI's browsable statute index, by bounded binary search.** Ordered by Korean title over 306
   pages; six requests rather than crawling.
5. **The publisher's own navigation**, for Austria and Italy — the Austrian federal criminal police
   office has no forensics section in its menu at all.

### Three response categories that look like success

- **HTTP 202 with an empty body** — EUR-Lex. Not a refusal and not a redirect: an acceptance that
  delivers nothing.
- **A soft 404** — govinfo's granule URLs answer HTTP 200 with a body reading "Page Not Found".
- **A client-rendered shell** — `abf.gov.au`, `homeaffairs.gov.au`, `law.go.kr`: megabytes of HTML
  around a few hundred characters of navigation.

A fetch that checks only for 4xx and 5xx records all three as documents.

---

## 4. What was declined, and why that is the load-bearing half

- **France** — condition 1, on access. `legifrance.gouv.fr` answers 403 at its own **root**, on its
  code pages and on its API; the border police's own site answers 403. Testing the host root is what
  makes that a refusal rather than a wrong path.
- **A date for the Korean reorganisation** — the wholly amending Act is dated 22 December 2020 and
  nothing read gives its commencement, so no year is claimed. Saying "the 2021 reform" would repeat
  in miniature exactly what Wave 93 withdrew.
- **A settled English name for the Korean ministry** — the one translation read renders it two
  different ways, four times and five.
- **`nz-phf-forensic`'s baseline** — the observation was a timeout. Accepting a timeout is accepting
  nothing, even though the document was read directly afterwards and its anchors hold.
- **`hr-ravnateljstvo-policije`'s health flag** — its narrowed claim holds, but the structural facts
  are still unsourced. Clearing it would make the queue look green while the work remains undone.
- **Russia and China** — untouched, as instructed. They remain honestly declined.

---

## 5. Guard defects the programme found in itself

Nine waves, and the same failure in new costumes each time: **a guard matching a word, a shape, or
one surface, rather than the claim**.

| Where | The failure                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 97    | The resolver sorted consolidations and took the last — selecting a consolidated **segment**, not the act. _Ordering is not selection._                                   |
| 98    | The uncertainty list vouched for a falsified callout about the unread BPolZollV annex.                                                                                   |
| 99    | A figure pattern required the counted noun immediately after the digits, so "3,400 vessel interceptions" passed.                                                         |
| 100   | Two source notes' bounding sentences were unguarded — the page was protected, the record justifying it was not.                                                          |
| 101   | The same, for a second wave; now checked as a matter of course.                                                                                                          |
| 102   | Australia's note saying "**not** a body corporate" vouched for Canada's assertion that it **is** one — the cross-row version.                                            |
| 103   | One link's explanation vouched for another's on the same page; and a contrastive-word list had to be rewritten as the closed class of connectives English actually uses. |
| 104   | Ledger checks that any mention anywhere in the document satisfied, so renaming an acceptance row passed.                                                                 |
| 105   | Every wave guarded its own claims; none guarded **what a reader sees**.                                                                                                  |

**Guards deliberately left strict.** The forensics safety guards match bare words — `/reliab/`,
`/admissible/`, `/excellence/` — and three sentences had to be rewritten around them. That was the
right call: on a safety-sensitive subject a rule no sentence containing the word can satisfy is a
rule that cannot drift, and the meaning survived rewording. The distinction is worth keeping: a
word-matching guard is a defect when it lets something through, and a virtue when what it blocks is
cheap to write around.

---

## 6. Deferred evidence gaps

- The **operative powers** in the three Australian Acts — read for _who may act_, not for what the
  powers are. A larger and more safety-sensitive undertaking that needs its own gate.
- The **Migration Act's "authorised system"** — a statutory category for a machine performing
  immigration clearance. The most interesting single follow-up in the programme.
- The **BPolZollV annex**, and which Länder use the § 2(1) carve-out.
- **Commencement of Korean Act No. 17689**, which would let the reorganisation be dated.
- The **scope** of the Italian ISO/IEC 17025 accreditation — which laboratories, which methods.
- What the **Austrian Landeskriminalämter** do themselves; by the federal office's own admission,
  the larger half.
- The **Carabinieri's** forensic arrangements.
- **Northern Ireland's** police structure, still the only named comparison absentee.

---

## 7. Recommended next programme

1. **More EU member border modules.** The union dimension is established and reusable, and the
   resolver handles any CELEX in one command — the next member state costs national research only.
   France re-enters the moment Légifrance serves.
2. **Forensics batch six.** The publisher's-own-navigation method worked twice; the remaining
   European deferrals are the obvious set.
3. **The Australian "authorised system".**
4. **A third queue closure**, on the cadence this one established.
5. **Not** a fifth comparison until a candidate declares a universe it can cover completely. The
   sixth condition exists to be applied, not admired.
