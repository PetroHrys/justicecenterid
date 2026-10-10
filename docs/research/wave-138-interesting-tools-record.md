# Waves 135–138 — the Interesting tools directory: verification record

The decision behind `/interesting-tools` is `docs/architecture/ecosystem-banner.md` §6. This
record holds what was measured and checked while building it: the before and after state, the
live check of every destination, the evidence behind each summary, the browser checks, and the
mutation proofs.

---

## 1. Before and after

| Measure                                        | Before (`889c408`) |   After |
| ---------------------------------------------- | -----------------: | ------: |
| Registry identities                            |                 29 |      32 |
| Registered routes                              |                755 |     756 |
| Exported HTML pages                            |                757 |     758 |
| Sitemap URLs                                   |                755 |     756 |
| Client JavaScript, bytes                       |            663,716 | 665,103 |
| Client CSS, bytes                              |             30,527 |  30,527 |
| Static output, KiB                             |            218,088 | 219,296 |
| Unit and integration tests                     |             13,536 |  13,568 |
| Playwright tests passed (4 skipped both times) |              2,670 |   2,712 |
| Outbound links on `/interesting-tools`         |                  — |      45 |
| Outbound links on `/countries/france`          |                  7 |       7 |
| Outbound links on `/`                          |                  5 |       5 |
| Outbound links on `/about`                     |                  5 |       5 |

**JavaScript, +1,387 bytes, all of it the registry.** The ecosystem drawer imports the registry
into the shared chunk by an earlier, measured decision (§3 of the architecture record), so the
three new records and the enriched Fax and Twin Phone destinations ship there. The page itself
emits no client chunk.

**CSS, unchanged.** The page reuses utility classes the site already ships; the first draft added
three new ones, which were replaced.

**Static output, +1,208 KiB:** the new route's HTML and payload files, and one internal link added
to the ecosystem bar on every page.

**Outbound links.** The 45 on `/interesting-tools` are the directory's 40 destinations and the
five featured links every page already carries in the bar. No ordinary page gained one: the three
new records are not featured, and the bar's new link is internal.

---

## 2. Every destination, checked live (2026-10-10)

Run with `node scripts/verify-ecosystem-destinations.mjs`, outside the test suite. Only the
fields below are recorded: no cookie, header, request id, address or response body. Every App
Store page answered HTTP 429 to the automated request, so those listings' titles were read through
Apple's own lookup service; the row says so.

| Product                    | Destination | Requested URL                                                              | Final URL                                                                  | HTTP | Title observed                                                                        | Read via     | Checked    | Matches registry |
| -------------------------- | ----------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------- | ------------ | ---------- | ---------------- |
| `helperg`                  | website     | https://helperg.com                                                        | https://helperg.com/                                                       | 200  | HELPERG LLC — Mobile Apps & Digital Products                                          | page         | 2026-10-10 | yes              |
| `petro-hrys`               | website     | https://petrohrys.com                                                      | https://petrohrys.com/                                                     | 200  | Petro Hrys — Digital infrastructure builder                                           | page         | 2026-10-10 | yes              |
| `webmasterid`              | website     | https://webmasterid.com                                                    | https://webmasterid.com/                                                   | 200  | WebmasterID — Privacy-first analytics for the AI-search era                           | page         | 2026-10-10 | yes              |
| `webmasterid-signal`       | website     | https://signal.webmasterid.com                                             | https://signal.webmasterid.com/                                            | 200  | Signal — Operator-controlled publishing infrastructure · Signal                       | page         | 2026-10-10 | yes              |
| `webmasterid-models`       | website     | https://models.webmasterid.com                                             | https://models.webmasterid.com/                                            | 200  | WebmasterID Models                                                                    | page         | 2026-10-10 | yes              |
| `webmasterid-agent`        | website     | https://agent-webmasterid.com                                              | https://www.agent-webmasterid.com/                                         | 200  | WebmasterID Agent — free companion for WebmasterID and Claude MCP                     | page         | 2026-10-10 | yes              |
| `global-city-intelligence` | website     | https://globalcityintelligence.com                                         | https://www.globalcityintelligence.com/                                    | 200  | Global City Intelligence Platform \| Global City Intelligence                         | page         | 2026-10-10 | yes              |
| `geobusinessiq`            | website     | https://geobusinessiq.com                                                  | https://www.geobusinessiq.com/                                             | 200  | GeoBusinessIQ — Global Business Intelligence for Founders                             | page         | 2026-10-10 | yes              |
| `twin-phone`               | website     | https://twin-phone.com                                                     | https://www.twin-phone.com/en                                              | 200  | Cheap International Calls from Your Browser — TwinPhone                               | page         | 2026-10-10 | yes              |
| `twin-phone`               | app-store   | https://apps.apple.com/app/id6792280945                                    | https://apps.apple.com/us/app/twinphone-second-phone-number/id6792280945   | 429  | TwinPhone: Second Phone Number                                                        | Apple lookup | 2026-10-10 | yes              |
| `twin-phone`               | google-play | https://play.google.com/store/apps/details?id=com.twinphone.app            | https://play.google.com/store/apps/details?id=com.twinphone.app            | 200  | TwinPhone: Second Phone Number - Apps on Google Play                                  | page         | 2026-10-10 | yes              |
| `twin-phone-enterprise`    | website     | https://enterprise.twin-phone.com/en                                       | https://enterprise.twin-phone.com/en                                       | 200  | TwinPhone for Business — one phone line for your whole team                           | page         | 2026-10-10 | yes              |
| `esimky`                   | website     | https://esimky.com                                                         | https://www.esimky.com/en                                                  | 200  | Esimky — travel eSIM rental, QR by email in a minute                                  | page         | 2026-10-10 | yes              |
| `cash-workspace`           | website     | https://cashworkspace.com                                                  | https://www.cashworkspace.com/                                             | 200  | Cash Workspace \| Finance templates for freelancers and small businesses              | page         | 2026-10-10 | yes              |
| `talent-partner-id`        | website     | https://talentpartnerid.com                                                | https://talentpartnerid.com/                                               | 200  | Personální agentura pro zaměstnavatele — provozní i odborné pozice \| TalentPartnerID | page         | 2026-10-10 | yes              |
| `pdf-edit-convert`         | website     | https://pdfeditconvert.top                                                 | https://www.pdfeditconvert.top/                                            | 200  | PDF Editor — Edit, Convert, Sign and Scan PDFs on Mobile                              | page         | 2026-10-10 | yes              |
| `hr-helperg`               | website     | https://hrhelperg.com                                                      | https://hrhelperg.com/                                                     | 200  | HRHelperG — HR Resources, Hiring Guides & Workforce Knowledge                         | page         | 2026-10-10 | yes              |
| `builddesignhub`           | website     | https://builddesignhub.com                                                 | https://www.builddesignhub.com/                                            | 200  | Build Design Hub — Construction, Architecture & Landscape Design Guides               | page         | 2026-10-10 | yes              |
| `faunahub`                 | website     | https://faunahub.com                                                       | https://faunahub.com/                                                      | 200  | FaunaHub — Pet Care, Animal Facts & Wildlife Intelligence                             | page         | 2026-10-10 | yes              |
| `printer-archive`          | website     | https://printerarchive.net                                                 | https://printerarchive.net/                                                | 200  | PrinterArchive — The internet archive of printing knowledge.                          | page         | 2026-10-10 | yes              |
| `virtue-and-power`         | website     | https://virtueandpower.com                                                 | https://www.virtueandpower.com/                                            | 200  | Virtue & Power — Classical wisdom for leadership, civilization and the modern world.  | page         | 2026-10-10 | yes              |
| `agricultureid`            | website     | https://agricultureid.com                                                  | https://agricultureid.com/                                                 | 200  | AgricultureID — Global Agriculture Knowledge and Intelligence                         | page         | 2026-10-10 | yes              |
| `asteria-star`             | website     | https://asteriastar.com                                                    | https://asteriastar.com/                                                   | 200  | Asteria Star — Everything Above Earth                                                 | page         | 2026-10-10 | yes              |
| `app-zip`                  | app-store   | https://apps.apple.com/app/id6753772583                                    | https://apps.apple.com/app/id6753772583                                    | 429  | Unzip - RAR, Zip, Unrar, 7zip+                                                        | Apple lookup | 2026-10-10 | yes              |
| `app-zip`                  | google-play | https://play.google.com/store/apps/details?id=com.ziparchivator.zip        | https://play.google.com/store/apps/details?id=com.ziparchivator.zip        | 200  | ZIP & RAR File Extractor - Apps on Google Play                                        | page         | 2026-10-10 | yes              |
| `app-printer`              | app-store   | https://apps.apple.com/app/id6746067890                                    | https://apps.apple.com/app/id6746067890                                    | 429  | Smart Printer: Scan Master Pro                                                        | Apple lookup | 2026-10-10 | yes              |
| `app-printer`              | google-play | https://play.google.com/store/apps/details?id=com.helperg.smart.printer    | https://play.google.com/store/apps/details?id=com.helperg.smart.printer    | 200  | Printer Smart: Scan, Print PDF - Apps on Google Play                                  | page         | 2026-10-10 | yes              |
| `app-fax`                  | website     | https://faxb2b.com                                                         | https://faxb2b.com/                                                        | 200  | Online Fax for Business and Teams \| faxB2B                                           | page         | 2026-10-10 | yes              |
| `app-fax`                  | app-store   | https://apps.apple.com/app/id6760895885                                    | https://apps.apple.com/app/id6760895885                                    | 429  | FAX: send from phone                                                                  | Apple lookup | 2026-10-10 | yes              |
| `app-fax`                  | google-play | https://play.google.com/store/apps/details?id=com.helperg.fax.app          | https://play.google.com/store/apps/details?id=com.helperg.fax.app          | 200  | FAX: send from phone - Apps on Google Play                                            | page         | 2026-10-10 | yes              |
| `app-pdf-editor`           | app-store   | https://apps.apple.com/app/id6747341672                                    | https://apps.apple.com/app/id6747341672                                    | 429  | PDF Editor: Scan & Sign Docs                                                          | Apple lookup | 2026-10-10 | yes              |
| `app-pdf-editor`           | google-play | https://play.google.com/store/apps/details?id=com.helperg.editor.documents | https://play.google.com/store/apps/details?id=com.helperg.editor.documents | 200  | PDF Editor: Converter Files - Apps on Google Play                                     | page         | 2026-10-10 | yes              |
| `app-cv-builder`           | app-store   | https://apps.apple.com/app/id6745150815                                    | https://apps.apple.com/app/id6745150815                                    | 429  | CV Builder: Make Resume                                                               | Apple lookup | 2026-10-10 | yes              |
| `app-invoice-maker`        | app-store   | https://apps.apple.com/app/id6747311276                                    | https://apps.apple.com/app/id6747311276                                    | 429  | Invoice Maker - Easy creation                                                         | Apple lookup | 2026-10-10 | yes              |
| `app-invoice-maker`        | google-play | https://play.google.com/store/apps/details?id=com.helperg.invoicer         | https://play.google.com/store/apps/details?id=com.helperg.invoicer         | 200  | Invoice Maker & Estimates - Apps on Google Play                                       | page         | 2026-10-10 | yes              |
| `app-pocket-manager`       | app-store   | https://apps.apple.com/app/id6743084126                                    | https://apps.apple.com/app/id6743084126                                    | 429  | Pocket Manager: Budget Tracker                                                        | Apple lookup | 2026-10-10 | yes              |
| `app-pocket-manager`       | google-play | https://play.google.com/store/apps/details?id=com.helperg.money            | https://play.google.com/store/apps/details?id=com.helperg.money            | 200  | Pocket Manager: Budget Tracker - Apps on Google Play                                  | page         | 2026-10-10 | yes              |
| `socialsporthub`           | website     | https://www.socialsporthub.com                                             | https://www.socialsporthub.com/                                            | 200  | SocialSportHub — find your sport, build a healthier life                              | page         | 2026-10-10 | yes              |
| `university4students`      | website     | https://university4students.com                                            | https://university4students.com/                                           | 200  | University4Students — University Life. Student Life. Your Future.                     | page         | 2026-10-10 | yes              |
| `logisticid`               | website     | https://logisticid.com                                                     | https://logisticid.com/                                                    | 200  | LogisticID — European Road Freight Forwarding                                         | page         | 2026-10-10 | yes              |

All 40 matched the registry.

---

## 3. The evidence behind each summary

Each summary's wording was checked against the visible text of its source — the website with
scripts, styles and markup removed, or the store listing — by matching short phrases from the
summary: 118 phrases across 31 summaries, all present. Meta descriptions were read for
orientation but were not accepted as evidence on their own, because they are not visible text.

Three summaries were rewritten when their first wording was not found in visible text
(HELPERG, WebmasterID Signal, Twin Phone Enterprise), and three were reworded so the summary
names no product the registry names (HELPERG, WebmasterID Agent, Fax).

**Fax.** faxB2B's Terms of Use say, in section 1.2: "These Terms cover the Service (Section 2),
not mobile apps. Apps or services that link to their own terms are governed by those terms." The
card therefore says the website and the app are separate services, each under its own terms,
and that terms page is recorded as one of the summary's sources.

**Sellers.** Several store listings name a different seller from others in the ecosystem; the
page says nothing about who owns or operates any product, and the disclosure says a listing
does not mean the products share one operator.

---

## 4. In the browser

`e2e/interesting-tools.spec.ts`, on the desktop and mobile projects, against the exported output,
with every request that would leave the local server answered by a stub:

- direct navigation, and navigation from the ecosystem bar on an ordinary page;
- one h1, the visible disclosure, 27 entries and four related services under their parents;
- the current site named and not linked;
- 40 destinations, each `target="_blank"`, `rel="noopener noreferrer"`, with a hidden
  "(opens in a new tab)", HTTPS and untracked;
- no request to any third-party host on load;
- ten destinations activated and seen to open at their exact URL: a website, an App Store
  listing, a Google Play listing, a WebmasterID related service, Twin Phone's website and both
  stores, and Fax's website and both stores;
- keyboard focus reaching a destination with a visible indicator; heading order;
- no horizontal overflow at 320 CSS px; reflow at 200% text; legible under a dark colour-scheme
  preference with reduced motion (the site has no dark theme).

One limitation is recorded rather than worked around: on the 412 px phone at 200% text the shared
site chrome overflows on every page — 35 px on `/about`, 14 px here — independent of this page.
The directory's own content does not overflow there.

---

## 5. Mutation proofs

21 mutations, all killed, each restored and the tree verified clean before the next.

| Family                                                         | Mutation                                          | Guard that failed                    |
| -------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------ |
| duplicate product id                                           | LogisticID takes SocialSportHub's id              | registry and directory uniqueness    |
| duplicate timeline order                                       | two records share a timeline position             | registry uniqueness                  |
| duplicate display order                                        | two directory entries share an order              | directory uniqueness                 |
| duplicate destination URL                                      | one website recorded for two products             | URL uniqueness                       |
| missing product record                                         | a directory id that resolves to nothing           | resolution                           |
| unaccounted registry identity                                  | one app left out of the directory                 | every identity placed once           |
| product rendered twice                                         | a related service also listed top-level           | every identity placed once           |
| wrong parent relation                                          | Twin Phone Enterprise moved under another product | parent relations                     |
| current-site self-link                                         | the link builder stops excluding this site        | no self-link                         |
| HTTP URL                                                       | a website downgraded to http                      | HTTPS                                |
| unapproved store hostname                                      | an App Store link on another Apple host           | store hosts                          |
| tracking parameter                                             | a share parameter on a Play URL                   | tracking parameters                  |
| rel nofollow / sponsored / ugc / the non-standard follow value | each added to the links                           | exported rel values (four mutations) |
| missing canonical                                              | the page's canonical removed                      | exported canonical                   |
| duplicate sitemap URL                                          | the sitemap emits the route twice                 | exported sitemap                     |
| missing disclosure                                             | a disclosure statement removed                    | exported disclosure                  |
| unsupported language                                           | "Recommended" added to a summary                  | summary standard                     |
| missing new-tab context                                        | the hidden "(opens in a new tab)" removed         | exported link context                |

Two guards were improved by these runs: the sitemap and registry assertions now name what they
found when they fail, instead of an unlabelled length mismatch.
