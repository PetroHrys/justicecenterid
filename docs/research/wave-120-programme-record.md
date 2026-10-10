# Waves 114–120 — programme record

Evidence-scope integrity at corpus scale, Italy and Spain border structures, Denmark and
Switzerland forensics, Croatian police law, policing-comparison integrity, consolidation.

Branch `feat/waves-114-120-evidence-scope-eu-research`, from `64cd5c5f82b699885d5ee0dc549855736b37ea31`.

---

## 1. What the programme did

| Wave | Subject                           | Outcome                                                     |
| ---- | --------------------------------- | ----------------------------------------------------------- |
| 114  | Inventory, model, pilot           | 141 re-read; model chosen; 5 pilot sources; ratchet rebuilt |
| 115  | High-consequence remediation      | Graph-derived set; 61 proposed, 19 rejected on review       |
| 116  | Corpus-wide closure               | 141 → 43; every residual named with its blocker             |
| 117  | Italy and Spain borders           | Spain published; Italy declined on evidence                 |
| 118  | Denmark and Switzerland forensics | Both exhausted; both declined                               |
| 119  | Croatian law; comparison audit    | Act established; one condition-6 defect found and fixed     |
| 120  | Consolidation                     | Reader-surface audit; this record                           |

### Corpus, before and after

| Measure                                | Base (64cd5c5) | Wave 120  | Δ        |
| -------------------------------------- | -------------- | --------- | -------- |
| Published dossiers                     | 36             | 36        | —        |
| Published modules                      | 312            | 313       | +1       |
| Sources                                | 601            | 603       | +2       |
| Monitored sources                      | 243            | 245       | +2       |
| **Sources carrying an evidence scope** | **102**        | **202**   | **+100** |
| **Monitored sources with no scope**    | **141**        | **43**    | **−98**  |
| Public routes                          | 753            | 754       | +1       |
| Comparisons                            | 4              | 4         | —        |
| Policing rows                          | 51             | 51        | —        |
| Border rows                            | 5              | 6         | +1       |
| Forensics modules                      | 14             | 14        | —        |
| Exported pages                         | 755            | 756       | +1       |
| Client JavaScript                      | 663,716 B      | 663,716 B | **0**    |
| CSS                                    | 30,527 B       | 30,527 B  | **0**    |
| Sitemap URLs                           | 753            | 754       | +1       |
| Tests                                  | 13,044         | 13,161    | +117     |

No fifth comparison. No new dossier. No client JavaScript.

> **Corrected after publication.** Three figures in this record were measured wrongly and are
> restated above. The test count read 13,144; the repository has since been run independently and
> the real count at this programme's end was **13,161** — a mis-measurement, not later growth, and
> not to be counted as tests added by any subsequent programme. The wave-reference figure read 156,
> which was a file-wide count of the string in `src/content/sources.ts` INCLUDING ITS CODE COMMENTS;
> the number of reader-facing NOTES carrying one is **52**, with **80** occurrences inside them. And
> the `<main>` figure counted occurrences as though they were pages: **8** notes carry it, and they
> render on **13** distinct public pages.

---

## 2. The scope migration: 141 → 43

Every one of the 141 monitored sources carrying no `evidenceScope` was re-read against the address
its record cites, using the repository's own scope resolver. Anchors were verified against the
served document before being written, and every baseline was accepted individually.

### Final ledger

| State                                           | Count |
| ----------------------------------------------- | ----- |
| RESOLVED                                        | 95    |
| CORRECTED (address or claim repaired)           | 3     |
| RECLASSIFIED (availability-only)                | 14    |
| RESIDUAL (served page does not carry the claim) | 29    |
| PENDING                                         | **0** |

### Scopes by mode

| Mode       | Count |
| ---------- | ----- |
| `document` | 198   |
| `body`     | 4     |

`body` is used only where a page renders its evidence outside `<main>`, and each such record argues
for the region in its own note — a rule the observation-surface audit enforces.

### What the re-read found

The triage of all 141, before any edit:

| Class                                                      | Count  |
| ---------------------------------------------------------- | ------ |
| A claim-bearing phrase survives in `<main>`                | 53     |
| **The note quotes text the served page no longer carries** | **49** |
| The note states its propositions in prose                  | 32     |
| Evidence sits outside `<main>`                             | 5      |
| Publisher refuses automation                               | 1      |
| No response                                                | 1      |

**49 of 141 quoted text their cited page does not carry.** That is the finding that justified the
whole method: the notes are where the errors are, which is exactly why anchors may not be derived
from them without re-reading.

### The 43 that remain

**14 are AVAILABILITY-ONLY** and cannot carry a text scope at all: official PDFs, whose bytes change
with an embedded generation timestamp while the document does not. The observation-surface audit
REFUSES an evidence scope on such a source. Scoping them is a thing the platform forbids, not work
left undone.

`jp-npa-police-of-japan-2020` · `it-legge-121-1981` · `pt-loic` · `nz-policing-act` ·
`ng-constitution` · `ie-garda-trainee-booklet-2024` · `us-bjs-training-academies-2022` ·
`ie-garda-eligibility-regulations` · `no-politiet-ressursanalyse-2024` · `no-kripos` · `no-okokrim` ·
`no-utrykningspolitiet` · `no-nasjonalt-id-senter` · `ua-supreme-court-about`

**29 are CONTENT-RESIDUAL**, each with its own blocker recorded in
`tests/content/wave116-residual-closure.test.ts`:

`au-afp-act` · `ar-forces` · `nz-police-eligibility` · `ie-garda-about-us` ·
`es-policia-nacional-home` · `us-chp-about` · `au-victoria-police-about` · `es-ertzaintza-home` ·
`nz-police-about-us` · `au-victoria-police-museum` · `ca-rcmp-heritage-centre-national-museum` ·
`es-museo-guardia-civil` · `es-centro-fotografia-historica-guardia-civil` ·
`se-polismuseet-samlingar` · `fi-poliisimuseo-in-brief` · `uk-scotland-police-recruitment-portal` ·
`uk-ni-policing-board-psni-recruitment` · `us-ny-state-police` · `us-secret-service-about` ·
`us-postal-inspection-about` · `us-park-police-about` · `uk-cnc-about` · `ca-opp-who-we-are` ·
`lu-police-about` · `be-comite-p-home` · `ro-politia-de-frontiera-atributii` ·
`lv-policijas-koledza-par-mums` · `fi-polamk-site` · `dk-politiskolen`

### A zero was reachable and would have been a lie

61 anchors were machine-proposed from what each page serves. **19 were rejected on review**, and
every one of them resolves today:

a rotating public-perception-survey banner carrying a date (twice) · a page's own table of contents ·
navigation blurbs · an image caption · postal-address boilerplate · two current officeholders by
name · mutable collection counts · mutable rank-distribution percentages · a future museum project ·
a sentence fragment beginning "and"

Each would have gone on resolving after its page stopped supporting anything published from it. A
guard now refuses the class by pattern.

### Integrity

107 pre-existing scopes at the base commit. **None removed. None losing an anchor.**

A regression I introduced and caught: escaping apostrophes in new anchors collapsed 51 existing
multi-anchor arrays into single escaped strings. All 51 were restored verbatim from the base commit
and re-verified.

---

## 3. Research outcomes

### Spain — PUBLISHED

Article 12 of the Ley Orgánica 2/1986 divides the border by **the question asked**: the civil police
hold "el control de entrada y salida del territorio nacional de españoles y extranjeros", the
military force "la custodia de vías de comunicación terrestre, costas, fronteras, puertos,
aeropuertos". No system published here divides it that way.

Two cells declined rather than inferred: no customs administration is named by the Act (the Guardia
Civil's "resguardo fiscal del Estado" is a policing function over goods, not an administration), and
sanitary control was not researched.

The Union link is a **different instrument**: the Ley Orgánica 4/2000 cites the "Convenio de
aplicación del Acuerdo de Schengen de 14 de junio de 1990", not Regulation (EU) 2016/399. And
Article 4 of the Union Customs Code excludes **Ceuta and Melilla** — two Spanish cities outside the
Union customs territory. What follows from that is not established, and a guard refuses any sentence
describing control there.

### Italy — DECLINED (reachable, unfinished)

Legge 121/1981 is served as a PDF the monitor reads as binary. The Polizia di Stato's site assembles
its navigation in the browser and exposes no path to the frontier police. The customs agency and the
Guardia di Finanza both serve — and building an Italian border from those two with its principal
body missing is what condition 3 forbids.

### Denmark — DECLINED (navigation exhausted)

The national police service's own organisation section names its districts, its college, its museum,
its national unit for special crime and its national commissioner — and **no forensic provider**. The
University of Copenhagen's Department of Forensic Medicine serves a university department page
mentioning neither the police nor the Ministry of Justice and stating no national role.

**No refusal was met.** Every request was answered. Recording a wall here would be the Wave 109 error
in the other direction.

### Switzerland — DECLINED (two reasons, one of them not access)

The federal police office serves its site as an application assembled in the browser, returning about
a thousand characters of chrome. On its own that is a limitation of this platform. The second reason
decides it: Swiss forensic science runs through cantonal and university institutes, and the
country-level module may be **the wrong shape**. A module naming one canton's laboratory would
present a part as the whole, and this platform does not change the model to make a country fit it.

### Croatia — ESTABLISHED, bounded

The gazette route Wave 112 recorded worked. The Zakon o policiji establishes all three outstanding
propositions: three hierarchical levels, the Ravnateljstvo "u sastavu Ministarstva", and a "glavni
ravnatelj policije" answering to the minister.

**The health flag stays, for a narrower reason.** What was read is the Act AS ENACTED in 2011; the
gazette page carries no consolidation marker and no list of amending Acts, so whether those articles
are still in that form was not established.

Two claims were **withdrawn**: a police academy and a forensic centre had been described as units of
the Directorate, and the Act names neither.

---

## 4. Corrections to already-published content

1. **A claim resting on a source narrowed away from supporting it.** The Croatian institution record
   asserted three structural facts while citing only the source Wave 112 had narrowed to the
   directorate's name. The claims now cite the Act.
2. **A comparison contradicting its own rows.** Northern Ireland was a declared ABSENTEE of the
   policing comparison after Wave 111 gave it a ROW. No guard caught it: the membership guard asks
   whether each member is EITHER a row OR an absentee, and something that is both satisfies it.
3. **A stored row count in a declared universe.** The border comparison still said "the four whose
   border arrangements this platform has established" after the fifth and sixth rows were published.
4. **Three source addresses pointing at pages that never carried the quoted provisions** —
   `ca-rcmp-act` and `ie-garda-act-2005` cited statute landing pages; `de-bundespolizei-home` claimed
   a ministry placement that existed on the page only as a navigation link.

---

## 5. Guard defects found by mutation testing

| Wave | Defect                                           | Why it passed                                                            |
| ---- | ------------------------------------------------ | ------------------------------------------------------------------------ |
| 114  | The ratchet could be loosened, not just lowered  | Editing the constant and its literal bound together passes               |
| 114  | Nothing pinned the corrected addresses           | A reverted URL fails only as a monitoring finding                        |
| 115  | The ledger could drift from the corpus           | Reopening a row makes the open count larger, so every bound still passes |
| 116  | Nothing guarded the reasoning prose              | The two paragraphs making 43 honest could be deleted silently            |
| 116  | Nothing guarded the ledger's stated size         | "Some monitored sources" makes the ledger unfalsifiable                  |
| 117  | A guard matched its own negation                 | "administers customs" appears inside the sentence declining to name one  |
| 117  | Nothing forbade a stored row count in a universe | Condition 6 derives the rendered count, not the prose                    |
| 118  | A guard matched its own commitment               | "refuses" appears in "the error this platform refuses"                   |
| 119  | A guard compared every comparison to one row set | Reported Ukraine in `who-watches` against the policing rows              |

The recurring failure is unchanged from the previous programme and is being caught earlier: **a guard
that matches a word rather than a claim**. The ratchet was made answerable to the ledger rather than
to a literal, so raising it now requires un-closing research.

---

## 6. Reader-surface audit

756 rendered pages scanned for DOM and scope mechanics, retrieval mechanics, research shorthand and
evaluative language.

**Fixed:** one phrase this programme introduced — "the gazette's own browse-by-issue route" — now
reads "the gazette's own index of issues". Zero rendered pages carry retrieval mechanics.

**Two pre-existing findings, recorded rather than absorbed:**

1. **`<main>` appears in 8 source notes, reaching 13 distinct rendered pages**, in the notes of
   `body`-scope records and of four availability-only Norwegian records. This is a DOM selector
   reaching readers — _and the observation-surface audit requires it_, because naming the element is
   how a record proves its author reasoned about the region. The two rules conflict. This programme
   did not weaken an existing guard to satisfy its own scanner; the conflict is recorded for a wave
   that can resolve it properly.
2. **52 source notes carry a numbered wave reference, 80 occurrences in total**, rendering on
   `/sources` and country pages. The existing guard checks a defined reader-facing set that does not
   include source notes, and it documents its own carve-outs. **This programme added none.**

Verified on the rendered output: unknown cells render as unknown; coverage disclosures match the real
universes; the new Spanish route has a unique canonical, metadata and a sitemap entry; reciprocal
graph connectivity holds through the comparison hub; no orphaned published modules.

---

## 7. What is still not established

- Whether the 29 content-residual sources can ever be scoped at their current addresses.
- Whether the 14 availability-only sources should be monitored differently.
- Italy's border: the frontier police from its own pages; the customs and maritime allocations.
- Denmark's forensic provider, if the police service does not name one.
- Switzerland's forensic arrangement, and whether a country-level module can describe it truthfully.
- Whether the Croatian Police Act's articles 1, 8 and 9 are still in their 2011 form.
- Spain's customs administration, its maritime arrangement beyond the coast, and what follows from
  the Ceuta and Melilla exclusion.
- Whether any force other than the PSNI polices Northern Ireland.
- The 30 inherited single-word anchors, counted and ratcheted but not judged.

---

## 8. Recommended next programme

1. **The `<main>` conflict.** Two guards disagree about whether a DOM selector may reach a reader.
   Resolving it properly means letting a record argue for its region without printing the element —
   a small model change, and the only one this programme found a real need for.
2. **The 156 wave references in source notes.** The largest remaining reader-surface defect, and the
   guard that exists already documents why it was carved out.
3. **Italy's border**, from the frontier police's own pages once a static route is found.
4. **A consolidated Croatian text**, which would clear the last health flag.
5. **The 29 content-residuals**, worked by publisher family — several are the same client-rendered
   pattern and may share one solution.
