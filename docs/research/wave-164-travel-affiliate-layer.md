# Wave 164 — the first commercial relationship: travel affiliate links

**INTERNAL. NOT PUBLISHED.** 2026-11-04. Owner instruction: monetise the site with travel offers
for police, security and civil-service readers through Travelpayouts.

This record supersedes, for travel only, the Wave 45 position that the platform "publishes ZERO
commercial resource pages". The Wave 45 documents are kept unchanged as the record of that
decision; this file is the record of the one exception.

---

## 1. What was built

| Piece                                         | Where                                                                          |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| The relationship record (party, label, route) | `src/content/commerce-boundary.ts`                                             |
| `COMMERCIAL_RELATIONSHIPS_EXIST`, now derived | same file — true because a record exists                                       |
| The 13 links, needs and selection method      | `src/commerce/travel-links.ts`                                                 |
| The disclosure component (Wave 45 §6)         | `src/components/commerce/AffiliateLink.tsx`                                    |
| The page                                      | `/travel` — a platform route                                                   |
| Reader-facing disclosure of the arrangement   | `/editorial-policy#commerce`, `/privacy`                                       |
| Entry point                                   | footer, "Travel (affiliate links)"                                             |
| Guards                                        | `tests/content/wave164-travel-affiliate.test.ts` and the revised Wave 45 suite |

Links are Travelpayouts short links (`*.tpm.li`) generated in the dashboard for the
JusticeCenterID project, one sub ID per need: `travel-flights`, `travel-transfers`,
`travel-car-rental`, `travel-esim`, `travel-passenger-rights`, `travel-luggage`. Performance per
need is therefore visible in the Travelpayouts reports without any script on this site.

## 2. Where the links are, and where they are not

**Only on `/travel`.** The owner asked for links "everywhere appropriate". Measured against the
firewall (docs/product/editorial-commercial-firewall.md), appropriate means one separate,
labelled platform page, reachable from every page through the footer:

- **Not on entity or editorial pages** (rule 1, rule 3). A travel link inside a guide or on a
  police-organisation page would make an editorial page a commercial one.
- **Not on `/police-heritage`.** §3 rejected museum ticketing and travel there by name; Wave 39
  built that family with no hours, prices or booking links so it could not creep in. Attraction
  and museum-ticket programmes (Tiqets, Go City, Klook, KKday, WeGoTrip) are excluded from
  `/travel` for the same reason.
- **Not on recruitment or training pages.** Rule 8 keeps official sources primary there.

The guard asserts the affiliate host and the disclosure label appear in exactly one exported
page.

## 3. Audience without profiling

The brief asked for offers aimed at police, special services and civil servants. The site does
not know who a reader is and must not try to find out: inferring a reader's profession from
behaviour is profiling, and sending law-enforcement readers' behaviour to an advertising network
is a security problem as well as a GDPR one. So the page is **contextual**: it says who it is
for, covers the needs of a work trip, and tells the reader to check their employer's travel
policy and security guidance first. It also states plainly that no company offers a discount or
special terms for public servants through the page, because none does.

## 4. What was deliberately NOT done

### 4.1 The Travelpayouts Drive script (`tpembars.com/NTk1NzQ1.js?t=595745`)

Not loaded. Read before deciding. The entry script:

- replaces `Function.prototype.toString` so that its own patches report themselves as
  `[native code]`, and wraps `Element.prototype.setAttribute`, `cloneNode` and `replaceChild`;
- installs capture-phase click listeners on `document` and `window`;
- takes a snapshot of the full page HTML (`document.documentElement.outerHTML`);
- then loads a further module from the same host.

Loading it would require: an external origin in `script-src` and `connect-src` (which
`tests/unit/csp.test.ts` forbids and the site has never had), the consent banner armed for the
`marketing` category, `/privacy` rewritten from "loads no resource from any third party", and a
site-wide script that rewrites links on editorial pages the firewall forbids it to touch. Explicit
short links give the same attribution with none of that.

If the owner still wants Drive, the documented path is
docs/privacy/cookie-consent-architecture.md §8: register it in `OPTIONAL_TECHNOLOGIES` as
`marketing`, load it only through `whenConsented('marketing', …)`, only on `/travel`, add its
origins to the CSP and the CSP test's allow-list, update `/privacy`, bump `CONSENT_VERSION`.

### 4.2 Nuitee Connect

Not integrated. It is a hotel booking API: search, prebook and book calls authenticated with a
secret `X-API-Key`. This site is a static export with no server, no functions and no environment
variables. A key in client code is a published key, and running bookings would make the site a
party to a transaction rather than a link to one. It needs a backend and a separate legal and
privacy decision; neither belongs in this wave.

### 4.3 Not touched

No API token was read or stored. No price, rating, Product or Offer schema. No superlative. CSP
unchanged. No cookie, no storage, no consent banner.

## 5. Before deployment

- A commit to the production branch is a deployment (netlify.toml). This wave is on a feature
  branch and is not merged.
- Travelpayouts' terms for the project should be checked against §3 of this record (no claimed
  discounts) before the page goes live.
- The disclosure wording is a plain-language affiliate disclosure. Whether it meets the operator's
  own national rules depends on the still-unrecorded legal operator identity (README, "Before
  launch").
