# The editorial / commercial firewall

**INTERNAL ARCHITECTURE DOCUMENT. NOT PUBLISHED.** `docs/` is never routed or exported;
asserted by test, not assumed.

Written in Wave 40, for a platform that then had **no commercial layer of any kind**. Wave 164
added the first one — travel affiliate links, confined to `/travel` — under the rules below. That
is exactly when this should be written: the rules are cheap now and expensive later, and the
worst version of every one of them is the version adopted under revenue pressure.

---

## 1. The one principle everything else follows from

> **PAID VISIBILITY ≠ EDITORIAL RANKING.**

Wave 35 wrote that line about training institutions. It generalises without change.

An organisation may pay to be **seen**. No organisation may pay to be **assessed favourably**,
to be **ordered above** another, or to have a **factual field altered**. The moment those blur,
a reader who cannot tell a paid entry from an earned one has to discount both — and the
directory becomes worth nothing precisely to the people it was built for.

## 2. The eight rules

1. **Editorial entity pages remain canonical.** `/police-organisations/{slug}`,
   `/police-ranks/{slug}`, `/police-heritage/{slug}` and the country dossiers are the platform's
   own record. A commercial page never takes one of those URLs and never replaces one in the
   route registry.

2. **A commercial page cannot contradict a canonical institutional fact.** If a sponsored
   profile and an entity page disagree about a ministry, a status or an official URL, the entity
   page is right by construction: the commercial layer reads the registry, it does not write to
   it.

3. **Paid placement is labelled, in the page, in text.** Not by a badge colour, not by position,
   not in a footer disclosure. The site's own accessibility rule already forbids colour as the
   only signal, and the same reasoning applies twice over here.

4. **Sponsorship cannot modify a factual field.** `officialName`, `level`, `family`, `status`,
   `oversightNote`, `jurisdictionNote`, `factsVerifiedOn` and every `sources` array are
   editorial. A commercial record may add; it may not edit.

5. **Affiliate content cannot change ranking, because there is no ranking to change.** The
   corpus contains no ordering by quality anywhere, and four separate test suites assert it.
   That is not a gap waiting to be filled — it is the asset.

6. **Manufacturers cannot sponsor an equipment conclusion.** Wave 34 built the editorial /
   commercial separation for equipment. No sponsor may appear on, beside, or in the funding of a
   page that concludes anything about what equipment is for.

7. **Education providers cannot buy "best academy" status.** There is no best-academy page,
   there is no methodology for one, and Wave 35 closed the question rather than deferring it.

8. **Official recruitment sources remain primary.** If recruitment listings ever exist, an
   official force page outranks a paid listing in placement and is what the entity page links
   to. A reader looking for how to apply is sent to the force, not to an intermediary.

## 3. Where a commercial layer could attach without touching any of this

Mapped against what now exists, with the risk each carries.

| Layer                                                             | Attaches to                                   | User value                         | Risk                                                        | Verdict                                                                                                                                 |
| ----------------------------------------------------------------- | --------------------------------------------- | ---------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Official recruitment links                                        | `/police-organisations/{slug}`                | High — the reader already wants it | Low, if the link is to the force                            | **Best candidate.** Needs freshness architecture first.                                                                                 |
| Books and study resources                                         | `/police-ranks`, career guides                | Medium                             | Low                                                         | Viable. Must be labelled and must not sit inside an editorial conclusion.                                                               |
| Verified institution profiles                                     | `/police-organisations`                       | High                               | Medium — the line between "verified" and "endorsed" is thin | Viable only with rule 4 enforced by test.                                                                                               |
| Recruitment advertising                                           | A recruitment surface that does not exist yet | Medium                             | Medium                                                      | Later. Requires the surface first.                                                                                                      |
| Safe general accessories (bags, notebooks, footwear, flashlights) | A separate shop surface                       | Low                                | Low **if fully separated**                                  | Viable, and only on its own routes. Never on an entity page.                                                                            |
| Sponsored profile enhancement                                     | `/police-organisations`                       | Low                                | **High**                                                    | **Reject.** The easiest to build and the one that destroys the asset.                                                                   |
| Education-provider advertising                                    | Training-institution pages                    | Low                                | **High**                                                    | **Reject.** Nearest thing to selling a ranking.                                                                                         |
| Museum ticketing and travel                                       | `/police-heritage`                            | Low                                | **High**                                                    | **Reject.** Wave 39 built that family with no hours, no prices and no booking links precisely so this could not creep in.               |
| Travel services for work trips (affiliate links)                  | `/travel`, its own platform route             | Medium                             | Low **if confined to that route**                           | **Accepted in Wave 164.** One labelled page, never an entity page and never heritage. docs/research/wave-164-travel-affiliate-layer.md. |

## 4. What is structurally true today, and worth keeping true

- **No client-side commerce is possible.** The site is a static export with a strict CSP and no
  client JS added by any content wave. A commercial layer would be a visible architectural
  change, not a script somebody dropped in.
- **No entity type has a price, a rating, a review or a sponsor field.** Adding one would be a
  schema change, and the test suites assert their absence against the DATA, so populating a new
  field would fail before it rendered.
- **No page except `/travel` carries an outbound link to an affiliate host, and no page carries
  one to a ticketing or review host.** Wave 39 asserts it for heritage; Wave 164 asserts that the
  affiliate host appears in exactly one exported page.
- **Every external link on an entity page is `rel="nofollow"`** where it is the kind of link an
  organisation would have an interest in acquiring.

## 5. The order that matters

> **TRUST FIRST. TRAFFIC SECOND. COMMERCIALISATION THIRD.**

Waves 36–40 added 96 pages and did not add one commercial element. The point of writing this
document at that moment is that the rules were free to adopt. They will not be free later, and
the version of them written under pressure will be worse.
