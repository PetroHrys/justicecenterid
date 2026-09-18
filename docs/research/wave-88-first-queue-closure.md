# Wave 88 — the review queue, closed for the first time

The monitoring programme has been running for several waves. Until now nobody had ever worked its
output. This wave read every changed page against the source note that cites it, and decided each
one.

**Ten changed. Eight accepted. Two not.**

---

## 1. What "closing the queue" actually means

The runner's own instruction, printed beside every changed source, is: _"Read the page against the
source note. If the cited facts still hold, accept the new state; if they do not, this is editorial
work."_

That instruction had never been followed. The consequence was recorded a wave earlier: the churn
clock runs on **acceptance**, not on observation, and the only acceptances that had ever happened
were a normalizer migration which touched every entry at once. A year of diligent observation with
nobody reading would have left the history exactly as empty.

So this is the first time the corpus contains a publisher-caused transition that a person put
there on purpose.

---

## 2. The eight that still say what we cite them for

Each was re-read and the specific cited fact confirmed on the page.

| Source                                   | The fact that had to still hold                                                                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dk-politi`                              | "Denmark is divided into 12 geographical police districts, while Faroe Islands Police and Greenland Police each form a police district. The 15th police district is the Special Crime Unit" |
| `sg-spf`                                 | "The Singapore Police Force (SPF) is a uniformed organisation under the purview of the Ministry of Home Affairs"                                                                            |
| `it-poliziadistato-organizzazione`       | "Al Dipartimento della Pubblica Sicurezza è preposto un prefetto con le funzioni di Capo della Polizia"                                                                                     |
| `ch-institut-suisse-police-organisation` | "Il est placé sous l'égide directe d'un Conseil de fondation dont les membres représentent de manière paritaire les intérêts des trois principales régions"                                 |
| `de-berlin-polizei-studium`              | "Das Studium dauert 3 Jahre und ist in 15 abgeschlossene Module gegliedert"                                                                                                                 |
| `de-berlin-polizei-ausbildung`           | "Der „Vorbereitungsdienst" dauert 2 ½ Jahre"                                                                                                                                                |
| `id-bnn-profil`                          | "BNN dipimpin oleh seorang kepala yang bertanggung jawab langsung kepada Presiden"                                                                                                          |
| `es-ertzaintza-home`                     | The force presenting itself under the Segurtasun Saila of the Eusko Jaurlaritza                                                                                                             |

In every case the page had changed somewhere else — news, layout, navigation — and the cited
sentence was intact. That is the ordinary case, and it is exactly why a fingerprint diff is a
prompt to read rather than a finding.

---

## 3. The two that were not accepted

### Croatia: the statement became a menu

`hr-ravnateljstvo-policije` was cited for four things: the official name, that the Directorate sits
within the Ministarstvo unutarnjih poslova, that it is headed by a Director General, and that it
operates through regional police administrations.

Three of those four are no longer **stated** on the page. They survive as navigation: a ministry
link under "Važne poveznice", a menu entry for "Policijske uprave", and a link to a page about the
glavni ravnatelj — which turns out to be a biography of the current holder rather than a
description of the office.

This platform has met this exact failure before, when a citation was found to rest on a dropdown
navigation menu rather than on a statement. The response is the same: the record is narrowed to
what the page still says — the official name, and that the directorate exists — its health is
recorded as `content-changed` so the freshness queue carries it, and re-sourcing the structural
facts is named as editorial work nobody has done.

**The baseline was not accepted.** Accepting it would have recorded "this page still supports what
we cite it for", which is now false.

### Kenya: the host serves the monitor and refuses me

`ke-nps-act-cap84-iau` is section 87 of the National Police Service Act on `new.kenyalaw.org`. The
monitor fetched it — that is why it appears in the queue at all. An attempt to read it returned
**HTTP 403**.

So the document is reachable by one client and not another, and the cited fact could not be
verified by the route available. Under this platform's standing rule that is a statement about
access and not about the document, and the disciplined consequence is that **nothing is accepted**:
an acceptance asserts that the cited fact still holds, and nobody checked.

It stays in the queue, which is the correct place for work that has not been done.

---

## 4. Two guards were superseded, both deliberately

**The first said no publisher-caused change had ever been accepted.** True while the queue had
never been closed, and written precisely so that closing it would require somebody to come back and
say so. It now asserts a named list: a blind acceptance shows up as an id nobody can point to a
reading for, which is the thing actually worth catching.

**The second searched a monitoring report for the string `content-changed`** to assert that an
offline run never claims a change. It began failing the moment a source record was given
`health: 'content-changed'` — an honest note about the Croatian page, and nothing to do with what
the run claims. It now matches the outcome field. A guard that scans a whole document for a word
will eventually be broken by that word appearing innocently, and the person who hits it will be
tempted to reword the innocent field rather than the guard.
