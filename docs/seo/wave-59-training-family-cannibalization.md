# Wave 59 — intent ownership for the training-institution family

**INTERNAL. NOT PUBLISHED.**

The analysis run **before** `/police-training-institutions` was created, and the connectivity
audit run after it.

---

## 1. The question this route owns

> **Which bodies train police officers, and what is each one?**

That is the only question it owns. Everything below was checked against it first.

| Existing owner                                                  | Owns                                                      | Could it have owned the new question?                                                                                                                                                      |
| --------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/institutions`                                                 | What KIND of body something is — "what is a gendarmerie"  | **No.** A taxonomy has no operator, no status and no URL. Wave 35 established this when it refused to put named organisations there, and the reasoning applies unchanged to named schools. |
| `/police-organisations`                                         | What a named police FORCE is                              | **No.** A trainer is not a force. Eleven of twelve do not police anything.                                                                                                                 |
| `/police-recruitment`                                           | Who decides whether you can JOIN                          | **No — and this is the confusion the new family exists to prevent.** A training provider is almost never a recruiting authority.                                                           |
| `/law-enforcement/does-police-training-lead-to-a-degree`        | Whether police training leads to a degree, ACROSS systems | **This was the real risk.** See below.                                                                                                                                                     |
| `/law-enforcement/what-a-police-training-institution-is-in-law` | What such a body is constituted as                        | **No.** A concept guide, not a directory of instances.                                                                                                                                     |

## 2. The one genuine cannibalisation risk, and how it is split

The degree guide compares six systems and answers a comparative question. A hub of training
institutions could easily have answered the same question a second time, more thinly, and split
the signal between them.

The split is enforced, not just intended:

- **The guide keeps the comparative answer.** It is the only page that compares systems on the
  degree question, and Wave 59 extended it to link two institution pages that bear on it
  directly — the DHPol, which states its university status by pointing at the statute that gives
  it, and CEPOL, which describes vocational training and names no qualification at all.
- **The hub refuses the comparative answer and routes to the guide.** Its prose says the degree
  question is answered elsewhere and links there.
- **Institution pages answer only for themselves**, through `degreeAward`, which reads
  `not-established` on nine of twelve. A page that mostly says "the source does not state this"
  cannot compete with a guide that answers the question.

## 3. Naming

`/police-training-institutions`, not `/police-academies`.

"Academy" is wrong for the German police university, which teaches nobody at entry, and for
CEPOL, which is an EU agency. It is right for perhaps half the family. A URL is the hardest
thing in this codebase to change, and the brief asked for the precise term over the familiar
one.

The cost is real and is accepted: "police academy" is the phrase people search. The hub's first
paragraph uses the word in prose, where it can be corrected in the same sentence, rather than in
the URL, where it cannot.

## 4. What was NOT created

- **No country-level training routes.** `/countries/germany/police-training` and the like were
  considered and refused: twelve institutions across twelve systems means one per system, and a
  country route with one entry is a thin page pretending to be a family.
- **No course pages, no `Course` structured data, no tuition comparison, no rankings.** Refused
  in the model, not just in the templates — `tests/content/wave58-training-institutions.test.ts`
  fails if the interface grows a field for any of them.
- **No "coming soon" surfaces.** Had the threshold failed, nothing would have been published;
  the test asserting the route family exists if and only if twelve institutions do is what makes
  that structural rather than a promise.

## 5. Connectivity, measured after the build

Crawled from `out/`, counting for each entity page how many pages **outside its own family, and
excluding its own hub**, link to it.

| Measure                               | Before Wave 59 | After   |
| ------------------------------------- | -------------- | ------- |
| Entity pages measured                 | 124            | 124     |
| With **no** non-hub cross-family link | 12             | **0**   |
| With exactly one                      | 17             | **4**   |
| With two or more                      | 95             | **120** |

What changed:

1. **Institution TYPE pages now list their named instances.** The scope callout on every
   `/institutions/...` page already promised that "where this platform has researched a specific
   system, the worked examples below link to it" — and nothing on the page linked to a single
   named organisation. It does now, derived from the organisation registry's own
   `relatedInstitutionTypes` rather than from a list anyone has to maintain.
2. **Country dossiers link the training institution for their system**, where there is one.
3. **The operator's own page links the school it runs**, resolved from the training registry's
   `operatorInstitutionSlug`.
4. **`/police-recruitment` carries the distinction explicitly** — "training is not recruitment" —
   and lists all twelve, which is the surface where a reader is most likely to be about to make
   the mistake.

### The four that remain on one link

`/police-organisations/civil-nuclear-constabulary`,
`/police-organisations/politia-de-frontiera-romana`,
`/police-heritage/the-national-archives-police-records` and `/police-ranks/scotland`.

All four are in systems with no country dossier. Two of them would be fixed by routing the
`border-and-customs-authority` institution type, which Wave 57 established is no longer blocked —
and which was deliberately NOT done as a side effect of adding institutions, because routing a
taxonomy page is a canonical-ownership decision that deserves its own analysis.

Each has one genuine cross-family inbound link and none is an orphan. They are recorded here
rather than fixed with a link manufactured for the purpose.

## 6. A guard that overstated what it checked

`tests/content/wave40-discovery.test.ts` had a test named _"every entity page has at least two
inbound links from outside its own family"_. Its prefix comparison ended in a slash, so a link
from the family's own hub — `/police-organisations`, no trailing slash — did not match the prefix
and was counted as cross-family. The test therefore accepted "the hub, plus one".

The bar is unchanged: requiring two-including-the-hub and requiring one-excluding-it are the same
requirement. Only the name was wrong, and it is now _"no entity page is reachable only through
its own hub"_, which is what it checks.

It was fixed toward accuracy rather than strictness on purpose. A guard whose name overstates
what it verifies is worse than a weaker one that says so, because the next person to read it
believes the corpus is better connected than it is — and Wave 40 exists precisely because that
belief turned out to be false once already.

A second gap was closed in the same file: nothing asserted that a route family which EXISTS is
offered to readers of its section. `/police-training-institutions` was added, and every discovery
test stayed green while `/law-enforcement` said nothing about it.
