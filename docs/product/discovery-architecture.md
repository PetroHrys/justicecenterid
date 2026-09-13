# Discovery architecture — the Wave 40 audit and what it changed

**INTERNAL. NOT PUBLISHED.**

---

## 1. The audit

Run against the exported site, by crawling `out/` and counting, for every page in the four
families added by Waves 36–39, how many pages **outside its own family** link to it.

**Before Wave 40:**

| Family                   | Pages | Cross-family inbound links, each      |
| ------------------------ | ----: | ------------------------------------- |
| `/police-organisations/` |    56 | 1–3 (country modules, the comparison) |
| `/police-ranks/`         |     8 | **1** — its own hub, and nothing else |
| `/police-heritage/`      |    13 | **1** — its own hub, and nothing else |
| `/comparisons/`          |     1 | 29 (country modules)                  |

The hubs themselves showed 638 inbound links each — which is site chrome, not discovery. They
are in the footer, so every page links to them, and that tells a reader nothing.

**The finding: 21 of the 78 new entity pages were reachable only through their own hub.** A
reader on `/countries/spain` could not reach the Policía Nacional, the Guardia Civil, the
Ertzaintza, Spanish police ranks, the Guardia Civil museum or its photographic archive — six
pages about Spain, none of them reachable from the Spain page.

## 2. What changed

Three additions, all derived from the registries so that they cannot go stale:

1. **`/law-enforcement` now offers the entity families.** A "Browse what exists" block on the
   section page, driven by `src/content/entity-families.ts`, with live counts. A guide explains
   how something works; these answer what exists, and the section that owns them said nothing
   about any of them.

2. **Country hubs list their own entities.** `/countries/{country}` now links to the police
   organisations, rank systems and heritage institutions published for that country. Derived by
   country slug, so a country with none renders nothing rather than an empty heading.

3. **Organisation pages close the loop.** An institution page now links to the rank system for
   its organisation, to the heritage institutions that hold its history, and to the comparison
   row for its system.

**After Wave 40:** every rank and heritage page has 3 or more cross-family inbound links, except
the UK-scoped pages — see §5.

## 3. What was deliberately NOT built

**No client-side search.** The brief permits it only where measured corpus size justifies it.
The corpus is 638 pages, the site is a static export with a strict CSP and no client JS added by
any content wave, and a search index over 638 pages would be the largest single client-side
asset on the site. The static hubs, the section-level browse block, the country-level entity
lists and the sitemap between them make every page reachable in at most three hops from the
home page. Adding a search framework would trade a measurable performance cost for a
convenience nobody has been shown to need.

**No faceted URLs.** Nothing like `/police-organisations?country=DE&type=municipal` exists or is
generated. Every entity family has exactly one canonical path per entity, and the hubs group
statically. There is no crawl trap to prevent because there is no facet to crawl.

**No filter UI.** The hubs group by system (organisations), by shape (ranks) and by operator
(heritage). Each grouping was chosen because it carries a finding, not because it was the
easiest axis: grouping heritage institutions by country would have said nothing, and grouping
them by who runs them says the most surprising thing in the family.

## 4. Structured data

Every new page emits `WebPage` plus `BreadcrumbList`, and the hubs emit `CollectionPage`. Four
e2e suites assert, by parsing the JSON-LD structurally rather than matching substrings, that no
page emits `ItemList`, `AggregateRating`, `Review`, `Offer`, `JobPosting`, `Course`, `Product`,
`Museum`, `TouristAttraction`, `GovernmentOrganization` or `PoliceStation`.

`ItemList` is refused specifically because an ordered list of institutions is how a ranking is
expressed to a machine, and this platform publishes no ranking. `Organization` IS emitted — once
per page, describing JusticeCenterID itself as publisher — and is deliberately not on the
forbidden list.

## 5. Known limitation: the United Kingdom has no dossier

Police Scotland, British Transport Police, the National Crime Agency and The National Archives
have fewer cross-family inbound links than every other entity, for one structural reason: there
is no `/countries/united-kingdom` dossier, so there is no country page to link them.

This is not a linking bug and should not be fixed by adding links. It is a coverage gap, and the
right fix is a United Kingdom dossier — which is a research wave, not an information-architecture
change.
