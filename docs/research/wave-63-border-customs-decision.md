# Wave 63 — routing the border and customs type, and leaving the coast guard alone

**INTERNAL. NOT PUBLISHED.**

Two decisions, taken separately on their own evidence.

---

## 1. `border-and-customs-authority` — **ROUTED**

It existed, hub-only, and the record said why: the source registry contained **no** border,
customs, coast-guard or maritime-enforcement source at all, so the page rested on a general
UNODC landing page. Waves 56–60 added four such sources and three institutions that are border
**and** customs authorities. The stated blocker was gone; the gate was then applied properly
rather than assumed to follow.

### The gate, criterion by criterion

| #   | Criterion                                                     | Result                                                                                                                                                                                   |
| --- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | ≥ 3 content-confirmed active institutions                     | **3** — U.S. Customs and Border Protection, Canada Border Services Agency, New Zealand Customs Service                                                                                   |
| 2   | ≥ 3 distinct systems                                          | **3** — United States, Canada, New Zealand                                                                                                                                               |
| 3   | Every institution has an evidenced enforcement role           | Yes. CBP prevents entry of terrorists and their weapons; CBSA stops prohibited goods and decides admissibility; NZ Customs seizes prohibited imports and exports. Each from its own page |
| 4   | A definition that includes all members without distorting any | Yes — "controlling the movement of both people and goods across a border", which is what each of the three does and what the excluded bodies do not                                      |
| 5   | ≥ 3 meaningful non-hub inbound links                          | **3**, measured on the exported site: one from each instance's organisation page                                                                                                         |
| 6   | Canonical intent distinct from adjacent routes                | Yes. See §3                                                                                                                                                                              |
| 7   | Can explain exclusions                                        | Yes, and it does — four of the six `commonConfusions` are exclusions                                                                                                                     |
| 8   | Does not imply international equivalence                      | Yes. The page states that what each may seize, detain or decide is set by its own national law, and that no arrest power is established for any of them                                  |

Exactly at the minimum on criteria 1, 2 and 5. That is a pass, not a comfortable one, and the
page says so by carrying its limits rather than its confidence.

### The distinctions the page holds apart

The eleven functions the brief required be kept separate are separated, and four of them appear
on the page as exclusions with named counter-examples:

- **A police force with border duties is not one.** Germany's Bundespolizei polices borders,
  railways and civil aviation under a federal remit. It is a police force with a border task.
- **A dedicated border police is not one.** Romania's Poliția de Frontieră Română is the
  specialised state institution for the crossing of the border; customs is separate. A border
  force is not automatically a border _and customs_ authority.
- **A coast guard is not one.** Argentina's Prefectura Naval works a maritime jurisdiction
  defined by waters, which is a different kind of boundary from a control point on land.
- **Inspecting a passport is not deciding immigration status.** The two are separable and are
  separated in some systems.

Estonia's Politsei- ja Piirivalveamet is an integrated police _and_ border guard, and is
deliberately not listed as an instance: its border function sits inside a police service rather
than in a customs-and-border body.

### What the page refuses to say

- **No arrest powers.** None of the sources says so, and it is not inferred from the word
  "enforcement". The page states the absence.
- **No common oversight route.** None of the three describes its own oversight, so the page says
  that a reader should not assume the police complaints body they know of covers the officer who
  searched their bag.
- **No profession link.** The professions in this reference are patrol officer, detective,
  prosecutor, judge, forensic scientist, corrections officer, defence lawyer and dispatcher. A
  customs officer at a control point is none of them, and linking `patrol-officer` would assert
  the exact equivalence the page spends its `commonConfusions` denying. The publication gate
  requires a profession link; it now has one narrow, **declared** exit — the record must connect
  onward through at least four other edges and must say in its own `uncertainty` that no
  profession corresponds. Both halves are required, because four edges alone would let any
  record drop its professions silently.

## 2. `coast-guard` — **REMAINS HUB-ONLY**

Reassessed on its own evidence, not carried along by its neighbour.

The corpus holds **one** coast guard: Argentina's Prefectura Naval. One member is not a
researched page, and the gate asks for three across three systems. Routing it because an
adjacent type was routed is precisely the drift the hub-only list exists to prevent, and the
guard that enumerates that list now says so.

The type's own summary is also the reason to be careful: _"status ranging from an armed military
service to a civilian search-and-rescue or regulatory organisation"_. A page built from one
member would generalise from whichever end of that range it happened to have.

## 3. Canonical intent

| Route                                        | Owns                                                                                   |
| -------------------------------------------- | -------------------------------------------------------------------------------------- |
| `/institutions/border-and-customs-authority` | **What kind of body a border and customs authority is** — and which bodies are not one |
| `/police-organisations/...`                  | What a named organisation is, in its own system                                        |
| `/institutions/coast-guard`                  | Not routed. Would own maritime bodies, if it ever earns a page                         |
| Country modules                              | How one jurisdiction arranges border, customs and immigration                          |
| `/police-recruitment`                        | Who decides whether you can join                                                       |

No country border-and-customs module was created. The country-module gate is stricter: it asks
for enough evidence to explain which bodies perform border control, which perform customs
enforcement, which perform immigration administration, how they relate, and national versus
regional competence. One institution page justifies none of that, and three country pages built
from one body each would be the thin-page family this platform keeps refusing to build.

## 4. What would change either decision

For `coast-guard`: two more content-confirmed coast guards in two more systems, each with an
evidenced maritime enforcement or rescue mandate from its own pages.

For a country module: a jurisdiction where the border body, the customs body and the immigration
body are each content-confirmed, and where a source establishes how they relate.
