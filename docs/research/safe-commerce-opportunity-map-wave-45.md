# Safe commerce opportunity map — Wave 45

**INTERNAL. NOT PUBLISHED.** 2026-09-14. W45.13.

**No commerce exists. No affiliate relationship exists. No product, price, rating, review or
sponsor appears anywhere on this platform, and a guard asserts it.** This document evaluates
what could one day exist, and is deliberately the only place in the repository where an
opportunity rating is written down. The _published_ half of the boundary — what can never be
sold — lives in `src/content/commerce-boundary.ts` and renders on the editorial policy page,
because a refusal a reader cannot see is one they cannot hold us to.

No market sizes and no keyword volumes appear below. None were measured, and inventing them is
the exact failure this programme spent four waves guarding against in the factual corpus.

---

## 1. The outcome, first

**Wave 45 publishes ZERO commercial resource pages.** The target was approximately 8–15, and the
brief permits fewer where unique intent and canonical ownership do not support them. They do
not, for two distinct reasons that divide the candidate list cleanly in half:

- **Three candidates are already owned by an editorial page.** Publishing them again as resource
  pages would be the canonical takeover W45.3 forbids — a commercial page replacing an
  educational one.
- **Three candidates have no evidential basis this platform can supply.** "Which backpack is
  durable" is not answerable from a source register of police legislation and institutional
  publications. Answering it anyway would mean writing opinion in the voice of a reference work,
  which is the one thing the whole corpus is built not to do.

What Wave 45 publishes instead is the boundary itself, on `/editorial-policy`, where a reader
can see it.

---

## 2. Category assessment

Eighteen candidate categories, each against the ten dimensions the brief names. Ratings are
HIGH / MEDIUM / LOW / INAPPROPRIATE and are judgements, not measurements.

| Category                                         | Audience fit | Search intent | Editorial adjacency | Regulation risk | Safety risk | Maintenance | Affiliate | Sponsorship | B2C    | B2B | Verdict                    |
| ------------------------------------------------ | ------------ | ------------- | ------------------- | --------------- | ----------- | ----------- | --------- | ----------- | ------ | --- | -------------------------- |
| General-purpose flashlights                      | MEDIUM       | HIGH          | LOW                 | LOW             | **MEDIUM**  | MEDIUM      | MEDIUM    | LOW         | MEDIUM | LOW | **LOW**                    |
| Backpacks and work bags                          | MEDIUM       | HIGH          | LOW                 | LOW             | LOW         | MEDIUM      | MEDIUM    | LOW         | MEDIUM | LOW | **LOW**                    |
| Document organisers                              | LOW          | LOW           | MEDIUM              | LOW             | LOW         | LOW         | LOW       | LOW         | LOW    | LOW | LOW                        |
| Notebooks                                        | MEDIUM       | MEDIUM        | **HIGH**            | LOW             | LOW         | LOW         | LOW       | LOW         | LOW    | LOW | **INAPPROPRIATE — owned**  |
| Pens and stationery                              | LOW          | LOW           | MEDIUM              | LOW             | LOW         | LOW         | LOW       | LOW         | LOW    | LOW | LOW                        |
| Watches                                          | LOW          | MEDIUM        | LOW                 | LOW             | LOW         | MEDIUM      | MEDIUM    | LOW         | MEDIUM | LOW | LOW                        |
| Durable general footwear                         | MEDIUM       | HIGH          | LOW                 | LOW             | **MEDIUM**  | HIGH        | MEDIUM    | LOW         | MEDIUM | LOW | **LOW**                    |
| General socks                                    | LOW          | LOW           | LOW                 | LOW             | LOW         | LOW         | LOW       | LOW         | LOW    | LOW | LOW                        |
| Weather-resistant general apparel                | MEDIUM       | MEDIUM        | LOW                 | LOW             | LOW         | HIGH        | MEDIUM    | LOW         | MEDIUM | LOW | LOW                        |
| General gloves                                   | LOW          | LOW           | LOW                 | **MEDIUM**      | **MEDIUM**  | MEDIUM      | LOW       | LOW         | LOW    | LOW | **LOW**                    |
| Hydration bottles                                | LOW          | LOW           | LOW                 | LOW             | LOW         | LOW         | LOW       | LOW         | LOW    | LOW | LOW                        |
| Books on policing, law and public administration | **HIGH**     | MEDIUM        | **HIGH**            | LOW             | LOW         | LOW         | MEDIUM    | LOW         | MEDIUM | LOW | **MEDIUM**                 |
| Study materials for applicants                   | HIGH         | **HIGH**      | HIGH                | LOW             | **HIGH**    | MEDIUM      | MEDIUM    | LOW         | HIGH   | LOW | **INAPPROPRIATE — see §4** |
| General fitness accessories                      | LOW          | MEDIUM        | LOW                 | LOW             | **HIGH**    | MEDIUM      | MEDIUM    | LOW         | MEDIUM | LOW | **INAPPROPRIATE**          |
| Laptop and tablet organisers                     | LOW          | LOW           | LOW                 | LOW             | LOW         | MEDIUM      | MEDIUM    | LOW         | LOW    | LOW | LOW                        |
| Charging accessories                             | LOW          | LOW           | LOW                 | LOW             | LOW         | HIGH        | MEDIUM    | LOW         | LOW    | LOW | LOW                        |
| Travel organisers                                | LOW          | LOW           | LOW                 | LOW             | LOW         | MEDIUM      | MEDIUM    | LOW         | LOW    | LOW | LOW                        |
| Language and communication study materials       | MEDIUM       | MEDIUM        | MEDIUM              | LOW             | LOW         | LOW         | LOW       | LOW         | LOW    | LOW | LOW                        |

### Why the INAPPROPRIATE verdicts are inappropriate

**Notebooks** are not unsafe. They are already owned: `/law-enforcement/documentation-equipment-in-policing`
answers "why is a notebook police equipment" from a service's own equipment list. A resource
page about choosing one would sit on top of that page's intent and would be the commercial
takeover of an editorial answer — W45.3 names this exact failure.

**Study materials for applicants** is the highest-intent category on the list and the one that
must never be entered. The demand behind the query is largely for the assessment material
itself: practice tests reconstructed from real ones, answer keys, "what they ask at interview".
Serving that demand honestly is nearly impossible and serving it dishonestly is the safety
boundary of the entire programme. The `assessment-materials` prohibition in
`src/content/commerce-boundary.ts` exists for this row.

**General fitness accessories** fails on safety rather than legality. Selling toward a fitness
test means implying a standard, and this platform publishes no fitness standard for the reason
Wave 24 recorded: it invites people to train to a number that may not be their employer's, and
it means giving physical advice to strangers whose health is unknown.

### Two MEDIUM-risk rows worth naming

**Flashlights** are on the brief's safe list and are safe as products. The risk is framing: the
same object is sold as "tactical", and a page that adopts that vocabulary has entered the
weapon-adjacent space without selling a weapon. Any future page here must be about shift work
and durability, never about capability.

**Gloves** carry a regulation edge the brief's list does not: general work gloves are
unremarkable, but cut-resistant and search gloves sit next to a policing function this platform
describes, and the distinction is invisible in product listings.

---

## 3. Where the genuine opportunity is, in order

1. **Books on policing, law and public administration.** The only MEDIUM on the list, and the
   only category whose subject matter this platform is actually competent in. A book is a
   checkable fact — title, author, publisher, ISBN — so a page about them need not fabricate
   anything. What is still missing is a _selection methodology_: without one, any list is either
   a ranking (forbidden) or an arbitrary sample presented as a reference.
2. **Everything else on the general-goods list**, at LOW, and LOW is the honest rating. The
   audience overlap is real but thin: someone reading about the legal basis of a police service
   is not usually in the market for a backpack, and a page that assumes otherwise is written for
   the advertiser rather than the reader.
3. **Nothing on the excluded list, ever**, at any rating, under any relationship.

---

## 4. The six candidate content types from W45.4, decided

| Candidate page                                            | Decision          | Why                                                                                                                                                                                                     |
| --------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How to choose a durable work backpack                     | **NOT PUBLISHED** | No evidential basis. This platform has no product testing and no source that establishes durability; the page would be opinion in the voice of a reference work                                         |
| Choosing a general-purpose flashlight for shift work      | **NOT PUBLISHED** | Same, plus the tactical-framing risk in §2                                                                                                                                                              |
| Choosing footwear for long periods of walking or standing | **NOT PUBLISHED** | Same, and it edges into health advice — footwear for a standing shift is a question with a medical answer for some readers                                                                              |
| Notebook and document organisation for field-based work   | **NOT PUBLISHED** | Canonical collision with `/law-enforcement/documentation-equipment-in-policing`                                                                                                                         |
| Weather-resistant everyday work clothing                  | **NOT PUBLISHED** | No evidential basis; highest maintenance burden on the list, since the products turn over yearly                                                                                                        |
| Books and study resources for police-career applicants    | **NOT PUBLISHED** | The books half is viable and the study-resources half is the prohibited one. A page that carried both would put a safe subject next to an unsafe one and let the reader's intent decide which they read |

That is six refusals, and it is worth being plain about what it means: **the target of 8–15
resource pages was not met, and was not nearly met.** The reason is not caution. It is that this
platform's method is to state what a source establishes, and no source in a 470-record register
of legislation and institutional publications establishes anything about a backpack.

---

## 5. What would have to be true before this is revisited

1. A **selection methodology**, written and published, that produces a list without producing a
   ranking. Without it, "best" is banned and everything else is arbitrary.
2. **Real product data** obtained from somewhere checkable — not manufacturer copy, which
   W45.8 already excludes as editorial evidence.
3. An **actual affiliate or commercial relationship**, approved and documented. Wave 45 adds no
   affiliate link because there is no affiliate relationship, and a fake affiliate ID is
   fabrication in the same class as a fake source URL.
4. **Route ownership settled** — see `wave-45-route-ownership-audit.md`. No commercial page may
   take a route an editorial page owns.
5. **A disclosure component that renders from a typed relationship**, so a label cannot appear
   where the relationship does not — see `wave-45-disclosure-architecture.md`.

Items 3, 4 and 5 are built or decided. Items 1 and 2 are not, and they are the ones that gate
publication.
