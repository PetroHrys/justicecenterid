# The HELPERG ecosystem banner

JusticeCenterID is one product in a wider portfolio. The banner is how the site says so
without stopping being a JusticeCenterID page.

Design direction: **Variant 7 — company / ecosystem timeline.**

Enforced by `tests/content/ecosystem.test.ts` and `e2e/global-layers.spec.ts`.

---

## 1. What the registry claims, and what it refuses to claim

`src/content/ecosystem.ts` holds 32 owner-supplied records (29 until Wave 136). Being listed means **exactly
two things**:

1. the owner of this repository supplied the name and the URL, and
2. on `verifiedOn` that URL was fetched and returned a page whose own `<title>` identifies
   that product — recorded verbatim in `confirmedTitle`.

It does **not** claim any product is launched, active, maintained, commercially available,
or operated by the same legal entity as any other. None of that was independently
established, so none of it is asserted anywhere — not in the data, not in the types, not
in the UI:

- **`status` has no `active` member.** The vocabulary is `current-site` | `listed` |
  `unverified`. `listed` means "supplied and URL-verified" and nothing more.
- **There are no authored descriptions.** `confirmedTitle` holds the observed page title
  as _evidence_. The UI never renders it as a tagline. Writing marketing copy about a
  product whose scope was not researched would be inventing claims.
- **The timeline carries order, not dates.** No launch dates were supplied. Inventing them
  to make a timeline look like a timeline is exactly the fabrication the brief forbids, so
  `timelineOrder` is a sequence and the UI presents an ordered rail with no dates on it.
- **An unverified record never becomes a link.** `productHref()` returns `undefined` for
  it and the drawer renders it as text reading "Link not available". A test asserts this.

The verification vocabulary deliberately mirrors `SourceRecord.verificationMethod`: the
editorial standard the platform applies to its sources is the standard it applies to its
own product links.

### Verification performed (2026-08-10)

All 22 websites and all 13 store listings were **content-confirmed**, not merely
status-probed: each was fetched with a browser user-agent, followed through redirects, and
its `<title>` read back and recorded.

### Re-verification (2026-10-10, Wave 136)

Every listed destination was checked again: 25 websites and 15 store listings. Three website
titles had changed and are recorded as served today (Twin Phone, Twin Phone Enterprise, Talent
Partner ID), as had one App Store title (PDF Editor). The App Store pages answered HTTP 429 to
an automated request, so those listings were read through Apple's own lookup service, which
returns the same listing data. `twin-phone.com` redirects to `www.twin-phone.com/en`; the
record keeps the owner-supplied address. Three records were added — SocialSportHub,
University4Students and LogisticID — and two were enriched rather than duplicated: Fax gained
the faxB2B website, and Twin Phone gained its two store listings. faxB2B's own Terms of Use
state that they cover the website and web app and "not mobile apps", so the directory says on
that card that the two are separate services.

**JusticeCenterID itself** was the one `unverified` record until Wave 139: the canonical domain
did not resolve when it was first checked, because the site had not been deployed. On 2026-10-10
the canonical origin answered HTTP 200 with its own title, and the record is now
content-confirmed. Identity resolution never depended on it (see §2), and the current site is
still never linked from any ecosystem surface.

---

## 2. How the site knows which product it is

The registry record for the current product carries **no `canonicalUrl`**.

The origin comes from `SITE.origin` via `resolveCurrentProduct()` in `src/lib/ecosystem.ts`.
This is not a stylistic choice:

- `src/lib/site.ts` is the single place the canonical origin is written, and ESLint's
  `no-restricted-syntax` rule forbids the literal anywhere else — because a second copy of
  a canonical URL is how canonical tags drift from sitemaps.
- So "the current site resolves itself from the canonical domain" is **true by
  construction** rather than by a duplicated string that happens to match.
- `resolveCurrentProduct()` **throws** if the record re-introduces its own `canonicalUrl`,
  if the id is missing from the registry, or if its status is not `current-site`.

Identity is therefore never derived from `window.location`. A localhost dev server, a
Netlify deploy preview and the live apex domain all identify the running site as
JusticeCenterID — which is the correct answer, because they are the same product.

---

## 3. Components

```
EcosystemBar.tsx     SERVER — identity, ordered rail, current-product indicator
EcosystemMenu.tsx    CLIENT — the drawer; the only interactive part
product-view.ts      shared mapping from registry records to rendered views
```

Only the drawer's open/closed state is client-side. The bar, the rail and the
current-product marker are static HTML on all 320 routes.

### The payload decision

`EcosystemMenu` **imports** the registry rather than receiving it as a prop. That inverts
the rule `SiteNav` documents ("no content module in the client bundle"), deliberately and
with measurements.

This is a static export of 320 routes, and Next emits the RSC payload for every route as a
set of `.txt` files — **2,756 of them, ~45 MB, roughly 8.7 per route**. A prop on a client
component is serialised into that payload, so a ~4 KB product list gets written to disk
about 2,750 times and re-shipped on every client-side navigation.

Measured, on this repository:

| Approach               | Shared JS | Static output |
| ---------------------- | --------- | ------------- |
| Registry as a **prop** | 652,141 B | 78 MB         |
| Registry **imported**  | 663,309 B | 70 MB         |

**+11 KB in a chunk cached under `immutable` bought back ~8 MB of static output and ~6 MB
of RSC payload.** The rule exists to keep the _large_ content registries out of the
browser; this registry is 29 short records with no dependencies, and the arithmetic runs
the other way. `ConsentBoundary` imports its (empty) technology registry for the same
reason.

---

## 4. Layout and behaviour

- **Sticky, not fixed.** The bar and the site header share one `sticky top-0` wrapper, so
  they reserve their own space and nothing jumps or hides beneath them. Full reasoning in
  `docs/architecture/overlay-hierarchy.md` §3.
- **Desktop:** HELPERG identity · ordered rail of featured products with the current one
  marked · "All products" disclosure.
- **Mobile:** identity and disclosure only. The rail is `hidden nav:block`, so the brief's
  "no horizontally overflowing timeline on mobile" is met by not rendering a rail there
  rather than by letting one scroll sideways.
- **The rail wraps** (`flex-wrap` + `min-w-0`). Hiding it at a breakpoint is not
  sufficient, because a media query resolves `rem` against the browser's initial font
  size — at 200% text the breakpoint does not move and the rail stayed rendered, overflowing
  the document by 51px. Wrapping keeps every node visible and focusable; clipping would
  have traded a reflow failure for a focus-visibility one.
- **Drawer:** right-side sheet, full height, `role="dialog"` + `aria-modal`, focus moved to
  Close on open, `Tab` trapped, `Escape` closes, focus returns to the trigger, body scroll
  locked through the shared reference-counted coordinator, safe-area insets respected.
- **External links:** `target="_blank"` with `rel="noopener noreferrer"` and a visually
  hidden "(opens in a new tab)", satisfying WCAG 2.2 SC 3.2.5.

---

## 5. Visual intent

A corporate utility layer, not a promotion: one type size, no colour beyond the existing
tokens, no animation, no auto-scrolling, no marquee, no dismissal, no imagery.
JusticeCenterID stays visually primary — the bar sits above the masthead and is
deliberately smaller, lighter and lower-contrast than it.

It must never be mistaken for the consent banner. The two differ on every axis; the table
is in `docs/architecture/overlay-hierarchy.md` §4.

---

## 6. The Interesting tools directory, and why there is still no `/ecosystem`

### 6.1 What was declined before, and why that reasoning still stands

The first version of this record concluded that no directory page could exist. The registry
then held no descriptions, no dates and no statuses beyond "listed", so a page built from it
would have been a list of names and links — which the drawer already was. Creating it would
also have invited the fabrication the registry refuses: launch dates, user counts, market
position, a founding narrative.

That reasoning was right, and it is kept. What changed is not the standard but the evidence
available to meet it (§6.6).

### 6.2 Why `/interesting-tools` is justified now

A directory earns a page when it can tell a reader something the drawer cannot: what each
product is, what it is for, and which kind of destination each link leads to. That is now
possible, because every entry can carry a neutral one-sentence summary drawn from the
product's own first-party page or store listing, with the source and the date recorded.

The page is useful without any search engine involved:

- **It says what each product is**, in one sourced sentence, instead of a bare name.
- **It is organised by purpose** — core and company, web and data products, communication
  and connectivity, business tools, knowledge platforms, mobile apps — so a reader can find
  the kind of thing they came for.
- **It distinguishes destinations.** A website, an App Store listing and a Google Play
  listing are different places, and each link says which one it is.
- **It keeps related services with their parent** (§6.7), so four services of two products
  do not compete with them as unrelated entries.
- **It says plainly what the list is and is not** (§6.4).

Where a summary cannot be substantiated from the product's own material, the entry shows a
factual type label ("Mobile app", "Website") instead. A card is never completed with invented
copy.

### 6.3 Why `/ecosystem` stays a 404

The bar and the drawer use "ecosystem" as a label for the layer, not as an address. One
directory needs one canonical address, and `/interesting-tools` is it. A second route at
`/ecosystem`, `/tools` or any other alias would be a duplicate page with a competing
canonical. `/ecosystem` therefore stays in the route matrix's must-404 list, which is what
stops an alias appearing quietly.

### 6.4 The relationship disclosure

The page says, near its introduction and in plain English, that:

- it is an owner-curated directory of products and projects presented as part of the HELPERG
  ecosystem;
- it is not an independent review, a ranking or a recommendation;
- being listed records the relationship the owner supplied and a destination that was
  checked;
- availability and product details can change, and should be confirmed at the destination.

It does not say that every product is owned or operated by one company, that any product is
officially endorsed, active or currently supported, or that any is a market leader. None of
that was independently established, and §1's rule — "listed" means owner-supplied and
destination-verified, nothing more — governs this page exactly as it governs the drawer.

### 6.5 Links: ordinary, unqualified, and untracked

**Every destination is an ordinary link** — an `<a href="https://…">` to the product's own
clean URL.

HTML defines qualifiers a site attaches to a link to say something about it. `sponsored`
marks a paid or otherwise compensated placement. `ugc` marks a link a user contributed.
`nofollow` says the site does not vouch for the destination. None of them describes an
unpaid destination the owner supplied, so none is applied to these links. Conversely, there
is no standard value that asks for the opposite treatment; the non-standard "follow" tokens
that circulate are not part of HTML, are ignored by consumers that matter, and are never
added here. How any search engine treats any link is that engine's decision. This repository
controls the markup, and makes no promise about the rest.

If evidence ever shows that a placement is paid, sponsored, affiliate-driven or given in
exchange for a link back, that entry must be qualified as `sponsored` — or removed — before
it is published. It is not published as an ordinary link.

Links open in a new tab, so they carry `rel="noopener noreferrer"` and a visually hidden
"(opens in a new tab)". Those two tokens are about security and privacy, not endorsement:
the destination cannot script this page, and is not told which page sent the reader.

**Nothing is tracked and nothing is embedded.** URLs carry no campaign, share or affiliate
parameters; there are no redirects through a tracker, no store badges, no logos or
screenshots fetched from elsewhere, no iframes and no third-party scripts. A visitor to the
page makes no request to any product, App Store or Google Play host until they deliberately
follow a link.

### 6.6 The description evidence standard

A product appears with a summary only when all of these hold:

1. its **name was supplied by the owner**;
2. its **destination was content-confirmed** — fetched, and its own title identifies it;
3. the **summary is neutral and supported** by the product's own first-party page or store
   listing — its title, its visible description or its listing text;
4. the **summary's source URL and verification date are recorded** beside it;
5. the summary contains **no invented launch date, usage count, ranking, availability claim
   or legal-ownership claim**.

A confirmed title is evidence, not a slogan: it may support a neutral sentence, but it is not
inflated into marketing. When the standard cannot be met, the entry shows a factual type
label.

### 6.7 Top-level products, related services, and the current site

Most entries are **top-level**: one card each. A few are **related services** that the
owner presents as part of a parent product, and they render beneath that parent rather than
as competing cards — WebmasterID Signal, WebmasterID Models and WebmasterID Agent under
WebmasterID, and Twin Phone Enterprise under Twin Phone. Every registry identity is
accounted for exactly once, as top-level, related or current, and a test enforces it.

**JusticeCenterID is the current site.** It is mentioned in the introduction as where the
reader already is. It gets no card and no link to itself.

### 6.7a Structured data

The page declares itself a `CollectionPage`, with its breadcrumb, through the same component
every platform page uses. It does not add an `ItemList`, a `SoftwareApplication`, an
`Organization`, ratings, prices, download counts or founding dates. An item list would only
restate the visible links, its validity could not be checked against a search engine's own
validator here, and several of the types it invites carry exactly the claims this directory
refuses to make. The visible page is the record; the markup does not add to it.

### 6.8 Accessibility, measured

The page is static HTML with no client state. It was checked in a browser at desktop width,
at 320 CSS px, at 200% text, by keyboard alone, and under dark-scheme and reduced-motion
preferences; the site has no dark theme, so the page keeps the site's single appearance.
Destinations are text links that say where they lead, so no platform is conveyed by colour.

Wave 138 recorded one limitation that was not this page's: on a 412 px phone at 200% text the
shared site chrome overflowed on every page (35 px on /about, 14 px here). Wave 139 traced and
fixed it at the owning components — the header row, the ecosystem bar's groups, single-column
grids, and flex items that could not shrink below their longest word — and every route now
reflows at 320 and 412 px with 200% text. See docs/research/wave-139-mobile-reflow.md.

### 6.9 Adding a product to the directory

Data edits only; no component changes:

1. add or update the record in `src/content/ecosystem.ts` (§7);
2. add its presentation entry in `src/content/interesting-tools.ts` — the product id, the
   sourced summary with its source URL and date (or none, for a type label), its display
   order, and any related product ids;
3. run the tests, which refuse an id that does not resolve, an identity left unaccounted
   for, a product placed twice, a tracking parameter, an unapproved store host, or a link for
   an unverified record.

The presentation module never repeats a name or a URL from the registry; it refers to
records by id.

---

## 7. Adding or changing a product

1. Append a record to `ECOSYSTEM_PRODUCTS` with a unique `id` and a unique `timelineOrder`.
2. **Fetch the URL and record the `<title>` you actually got** in `confirmedTitle`, with
   `verificationStatus: 'content-confirmed'` and today's date in `verifiedOn`.
3. If the URL cannot be confirmed, set `status: 'unverified'` and omit the URL. Do not
   guess a domain. The drawer will render the name as text.
4. A mobile app gets `iosUrl` / `androidUrl` and **no** `canonicalUrl` — a store-listed app
   has no website, and inventing one is the failure mode this registry exists to prevent.
5. Set `featured: true` only if it belongs on the desktop rail; the tests cap the rail at
   eight entries so it cannot grow until it overflows.
6. Run `npm test` — the registry suite checks uniqueness of ids, orders, names and URLs,
   store hostnames, and that every listed product has a link and every unverified one
   does not.
