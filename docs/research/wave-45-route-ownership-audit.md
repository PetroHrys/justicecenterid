# Route ownership — commercial and editorial

**INTERNAL. NOT PUBLISHED.** Wave 45 (2026-09-14). W45.3.

**Decision: NO NEW ROUTE FAMILY. No `/shop`, no `/gear`, no `/professional-accessories`, no
`/resources`.** Nothing is being sold, so a route family for selling it would be an empty
storefront, and an empty storefront is how a reference site starts looking like a shop before it
becomes one.

---

## 1. What the audit was for

Not "what should we call the shop". The question is narrower and more useful: **if commercial
content ever exists, can it be given a home without taking one an editorial page already
occupies?**

The answer is yes, and the reason it is worth settling now is that the wrong answer is
irreversible in practice. A commercial page that takes `/law-enforcement/police-equipment` does
not merely sit beside the editorial page — it _replaces_ it in every index, every link and every
search result, and the editorial answer is gone. Deciding the route family after the content
exists means deciding it under pressure from the content.

---

## 2. The candidates

| Candidate                   | Assessment                                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/shop`                     | **Rejected outright.** It announces a transaction that cannot happen. Nothing is sold here, there is no checkout, no cart and no order, and there is no plan for any                                      |
| `/gear`                     | **Rejected.** The word is tactical framing in one syllable, and W45.10 excludes exactly this vocabulary. It also invites the categories the boundary prohibits                                            |
| `/professional-accessories` | **Viable, unused.** Accurate, dull, and non-tactical — which are the right properties. Reserved rather than created                                                                                       |
| `/resources`                | **Rejected as ambiguous.** This platform already publishes resources: sources, a glossary, comparisons. A route by that name would collide semantically with `/sources` and would become a dumping ground |

**If a commercial layer is ever built, it goes at `/professional-accessories`.** That is
recorded here and nowhere in the code, because a reserved route that exists is not reserved, it
is published.

---

## 3. The editorial pages that must never be taken

These already own their intents. Each is the canonical answer to a question a commercial page
would want, and each is listed here so that "we should put the buying guide on the equipment
page" is a decision someone has to argue against a written record rather than make quietly.

| Route                                                      | Owns                                                | The commercial page that must not replace it   |
| ---------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------- |
| `/law-enforcement/what-police-equipment-is-for`            | What police equipment exists to do                  | Any equipment buying guide                     |
| `/law-enforcement/documentation-equipment-in-policing`     | Why a notebook is police equipment                  | "Choosing a notebook for field work"           |
| `/law-enforcement/issued-equipment-and-personal-equipment` | Whether officers buy their own kit                  | "What to buy before you join"                  |
| `/law-enforcement/equipment-standards-and-testing`         | How equipment standards work                        | Any protection or performance comparison       |
| `/law-enforcement/why-police-wear-a-uniform`               | The function of a uniform                           | Any uniform or insignia retail                 |
| `/law-enforcement/physical-readiness-in-policing-careers`  | What physical readiness means in a career           | Any fitness product or preparation programme   |
| `/law-enforcement/what-police-recruits-are-taught`         | The content of recruit training                     | Any study-material or test-preparation product |
| `/police-recruitment`                                      | Where official recruitment information is published | Any paid employer listing                      |

The pattern across the table: **every commercial page a reader might want is a paraphrase of an
editorial page that already exists.** That is not a coincidence. It is what it looks like when a
site has already answered the useful part of a commercial question, and it is the strongest
argument in the audit for the LOW ratings in the opportunity map.

---

## 4. The rules, if the route family is ever created

1. It is a **sibling** of the knowledge sections, never a child of one. A commercial page under
   `/law-enforcement/` inherits an editorial section's authority without earning it.
2. An editorial page may link to a commercial page. **A commercial page may never be the
   canonical URL for an editorial question**, and never carries a canonical tag pointing at one.
3. No commercial page enters the entity-family discovery blocks, which exist to route readers
   between factual families.
4. No faceted permutation routes — `/professional-accessories/backpacks/waterproof/black` is a
   crawl trap, and W45.14's target of 8–15 pages is a ceiling for a reason.
5. The sitemap priority tiers stay factual. A commercial page does not acquire the priority of
   the editorial page it sits beside.

---

## 5. What Wave 45 actually created

One published section, on a route that already existed: the commerce boundary on
`/editorial-policy`, listing what can never be sold here and why. No new route, no new route
family, and no reserved path in the registry.
