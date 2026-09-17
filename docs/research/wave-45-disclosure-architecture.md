# Disclosure architecture

**INTERNAL. NOT PUBLISHED.** Wave 45 (2026-09-14). W45.6, W45.7, W45.12.

**No commercial relationship of any kind exists.** No affiliate programme, no sponsorship, no
partnership, no paid placement, no advertising. `COMMERCIAL_RELATIONSHIPS_EXIST` is `false` in
`src/content/commerce-boundary.ts`, and the guards treat that constant as the contract.

---

## 1. The rule that shapes everything else

**A disclosure label must never appear where the relationship does not.**

This is the half of disclosure that nobody guards, and it is the half that breaks first. The
familiar failure is an affiliate link with no disclosure. The failure this platform is actually
exposed to is the opposite: a "Sponsored" label added to a template, or a disclosure component
dropped onto a page during development, when nothing behind it is paid. That does two kinds of
damage at once — it makes an unpaid page look bought, and it teaches a reader that the label
carries no information, so the label is worthless on the day it finally means something.

So the vocabulary is declared, and its absence is asserted.

---

## 2. The four labels

Declared in `src/content/types.ts` as `DISCLOSURE_LABELS`, and appearing on no published page.

| Label                   | What it would mean                                                | What it would NOT mean                                                       |
| ----------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Affiliate link**      | Following this link may earn the platform a commission            | That the item was tested, recommended, or selected on merit                  |
| **Sponsored**           | A party paid for this content to exist                            | That the content is false, and equally, that the platform endorses the party |
| **Advertisement**       | Space sold to a party who wrote its own copy                      | That anything in it is editorial, checked, or a source                       |
| **Provided by partner** | Material supplied by another organisation and published as theirs | That the platform verified it, or that it can be cited                       |

Each row's second column is the load-bearing one. A label is a statement about _provenance_, and
every one of these is routinely read as a statement about _quality_ instead.

---

## 3. Where a label would go, if one ever applied

1. **Adjacent to the thing it describes**, in the same visual unit — not in a page footer, not
   on a policy page, not behind an expander.
2. **Before the content it qualifies**, not after it, so a reader knows what they are reading
   while they read it.
3. **In text, not only in colour or an icon**, because a disclosure that depends on seeing a
   colour is not a disclosure for every reader.
4. **Rendered from a typed relationship record**, never hand-written into prose. This is the
   structural version of the rule in §1: a label that can only be produced by a relationship
   record cannot appear without one.
5. **On outbound links, with `rel="sponsored"`** in addition to the visible label — the machine
   disclosure and the human one are different audiences, and both are required.

---

## 4. Structured data

**No `Product`, `Offer`, `AggregateRating` or `Review` schema exists on this platform, and none
may be added without the thing it describes.** The guard parses exported JSON-LD structurally
and fails on any of them, alongside `JobPosting` from Wave 44.

Specifically forbidden, because these are the fields that get invented first:

- a `price` or `priceRange` for a product not sold here;
- an `availability` state for a product with no stock relationship;
- a `ratingValue` or `reviewCount` for anything, since this platform publishes no ratings and
  runs no reviews;
- an `aggregateRating` assembled from anywhere, including a supplier's own site.

`Course` is on the same list for the same reason, carried from Wave 43: no course is published
here, so course structured data would describe a thing that does not exist.

---

## 5. Commercial integrity — the eight commitments

From W45.8, recorded so that each is checkable rather than aspirational.

1. **Editorial pages remain canonical.** A commercial page is never the canonical URL for an
   editorial question. Enforced by the route ownership audit and by the canonical-uniqueness
   guard.
2. **Commercial pages cannot change editorial conclusions.** The dependency points one way:
   presentation may read facts; facts may not read presentation. A commercial module imported by
   `src/content/` has already broken this.
3. **Sponsorship cannot alter factual fields.** No sponsored record may carry `verifiedOn`,
   `sources`, `status`, or any field a factual registry reads.
4. **Affiliate commission cannot determine a recommendation.** Which is straightforward today,
   because no recommendation exists — and is the reason a selection methodology has to be
   written _before_ any list is published, not after.
5. **Restricted categories remain excluded.** `PROHIBITED_COMMERCE_CATEGORIES` is published on
   the editorial policy page so the exclusion is visible to readers, not only to maintainers.
6. **Manufacturer copy is not editorial evidence.** It cannot become a `SourceRecord`;
   `SourceRecord.type` has no value for it and must not gain one.
7. **"Best" requires a methodology.** With no published methodology, no superlative may be
   applied to any product, supplier or institution. The guard treats an unsupported superlative
   as a failure wherever the commerce vocabulary appears.
8. **Paid placement must be visible.** Per §3, at the point of display.

---

## 6. What Wave 45 built, and what it deliberately did not

**Built:** the vocabulary, the prohibition registry, the published boundary, the guards that
assert absence, and this specification.

**Not built:** a disclosure component. A component that renders nothing, for a relationship that
does not exist, is dead code with a label attached — and dead code is where the first accidental
"Sponsored" comes from. The component is specified here and written on the day the first real
relationship is signed, not before.
