# Waves 36–40 — adversarial QA

**INTERNAL. NOT PUBLISHED.** Run after each wave and again across the whole programme, on
2026-09-13, against `feat/global-police-discovery-expansion-waves-36-40`.

Every finding below was reproduced before it was fixed. Findings that did not survive
reproduction are recorded as REFUTED rather than deleted, because a refuted finding is evidence
about the guard that caught it.

---

## Findings by severity

| Severity |                  Count |
| -------- | ---------------------: |
| P0       |                      0 |
| P1       |          8 — all fixed |
| P2       |          4 — all fixed |
| P3       | 1 — accepted, recorded |
| REFUTED  |                      3 |

### P1 — fixed

1. **Spain carried `CNP` as a current acronym.** `CNP` abbreviates _Cuerpo Nacional de Policía_,
   the force's former statutory name. Presenting it as the current acronym asserts something no
   source supports. **Fixed:** acronym removed; the uncertainty note now says why no acronym is
   published.

2. **Denmark's national police carried a name this platform invented.** The record said "Dansk
   politi". politi.dk gives "Rigspolitiet" in Danish and "Danish National Police" in English.
   **Fixed:** both corrected and the source note updated with the 2026-09-13 re-read.

3. **Kenya claimed the counties run no police forces, from a source that does not cover it.**
   `ke-constitution`'s registry note enumerates what it supports and the allocation of policing
   is not among it. **Fixed:** the claim removed, the constitutional source dropped from the
   entry, and the gap recorded in `uncertainty` and in the comparison as `unknown`.

4. **fedpol carried its own acronym inside its official name.** **Fixed.**

5. **Police Scotland asserted supervisory status on eight ranks by inference** from the banding
   order, while the page's own uncertainty note said the source does not state it — a page
   contradicting itself. **Fixed:** all eight removed; the note now says no rank is marked
   supervisory and why.

6. **Spain's seven categorías rendered as a ladder the statute does not describe.** The page said
   the statute presents no ladder and the list above it said "from the most junior rank upward".
   **Fixed:** an `orderNote` field, set for Spain, carrying the true description.

7. **Ireland's Reserve Garda appeared as rung 1** purely because the page reads bottom-up.
   **Fixed:** the note records that the force lists it last and that it is not a consecutive rung.

8. **A claim about the Czech police was not carried by its source's note.** The emergency line
   158 and missing-person searches were true and content-confirmed, but the registry note did not
   record them — which is the form the Wave 35 fabrication lesson takes. **Fixed:** the source
   note extended with the 2026-09-13 re-read that establishes them.

### P2 — fixed

9. **21 of 78 new entity pages were reachable only through their own hub.** Found by crawling
   the exported site, not by inspection. **Fixed** by three derived additions; a guard now
   measures cross-family inbound links against `out/` and fails below two.

10. **Internal links in country modules were validated by nothing.** `links.test.ts` covered
    guides only; Wave 38 added 29 links to country content that no test checked. **Fixed:**
    coverage extended to country dossiers and their modules, and in Wave 39 to history entries.

11. **A long official URL overflowed the viewport at 320px.** Found by the accessibility e2e, on
    the Guardia Civil photographic archive. **Fixed** on both entity page components.

12. **Six guards written in this programme failed their own mutation proofs.** Each is recorded
    at the site of the fix: an operator-variety threshold a mutation walked past; a superlative
    check that read the whole record instead of the sentence; a score check that read "Ley
    Orgánica 2/1986" as a fraction; a detective check that punished a page for saying it
    established nothing; a personal-name check that matched two adjacent rank titles across a
    newline; and a discovery check that failed for the wrong reason. **All fixed and re-proved.**

### P3 — accepted

13. **`404.html` and `_not-found.html` carry a canonical to the home page.** Pre-existing.
    Accepted: both pages carry `noindex`, set explicitly in `src/app/not-found.tsx`, and a
    canonical on a noindex page is not acted on. Recorded rather than churned.

### REFUTED

- **"Wave 39 will have to weaken the archive-host ban."** Wave 37 predicted this. The ban names
  `archiv.policie.gov.cz`, `web.archive.org` and `archive.today` — web-CACHING hosts.
  `nationalarchives.gov.uk` was already cited before this programme and is cited again. No guard
  was changed.
- **"Published numbers may be fabricated."** Every number in the four new families was traced to
  the note of a cited source. One gap was found (finding 8) and fixed; the remainder are statute
  numbers, dates, or figures quoted with attribution and a stated doubt.
- **"The new families duplicate the institution-type taxonomy."** Checked by slug collision, by
  route collision and by title collision. The only duplicate titles are Bundespolizei and
  Bundeskriminalamt across Germany and Austria — which is the point of publishing them.

---

## The twenty lenses

| Lens                      | Result                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Factual accuracy          | 4 P1 findings, all fixed                                                                                                                   |
| Current-status accuracy   | Mexico deferred rather than published on a 2019 page; Garda Museum closure dated; RCMP national-museum transition recorded as an intention |
| Geographic scope          | Every entity cites a source scoped to its own system; guard                                                                                |
| Institutional taxonomy    | Type taxonomy and named directory kept apart; guard                                                                                        |
| Source quality            | Every source content-confirmed; guard rejects `status-probe`                                                                               |
| Source-to-claim alignment | 1 P1 finding, fixed                                                                                                                        |
| Historical accuracy       | Peel attribution preserved with its hedge; guard                                                                                           |
| Contradiction risk        | 3 P1 findings, all fixed                                                                                                                   |
| Unicode integrity         | 638 rendered pages scanned; clean. Ten international names verified in the artefact                                                        |
| Visual licensing          | No image published anywhere. The one archive that could have supplied 200,000 publishes no licence, and the page says so                   |
| Safety                    | Assertion-aware guards on all four families; nothing operational                                                                           |
| Commercial bias           | No price, rating, review or sponsor field on any type; no commercial host linked; firewall documented and asserted                         |
| Procedural-law drift      | No procedural content added in any wave                                                                                                    |
| SEO / cannibalization     | No faceted URL, no trailing slash, no duplicate title except the deliberate two                                                            |
| Structured data           | Parsed structurally; 11 types refused across four e2e suites                                                                               |
| Accessibility             | 320px, 200% reflow via the same measure, heading order, keyboard focus; 1 P2 fixed                                                         |
| Performance               | +142 bytes JS, +483 bytes CSS across 96 new pages. No dependency added                                                                     |
| Graph integrity           | 0 orphans, 0 weakly linked, 0 dead ends; cross-family inbound measured against `out/`                                                      |
| UX                        | Entity pages carry status, level, verification date and the affiliation disclaimer above the prose                                         |
| Fabricated-data risk      | Traced every number to a source note; 1 gap found and fixed                                                                                |

## Mutation proofs

**100 valid proofs across five waves, 20 per wave.** Each required: the anchor present and
unique; the edit applying (file hash changed, `git diff` non-empty); the named test failing with
the intended message; and the tree reverting clean. Six mutations failed on the first attempt
because the guard was too weak, not because the content was wrong — those are recorded as
findings above and each guard was strengthened and re-proved.

## Known limitations carried forward

- The United Kingdom has no country dossier, so four UK entities have no country page to link
  them. This is a research gap, not a linking bug.
- Mexico, Greece, South Korea and Colombia have no published institution.
- Brazil's, Kenya's and South Africa's sub-national rows in the comparison are `unknown`.
- Eight rank systems against a brief target of 12–20: police services overwhelmingly publish
  rank structures as images, and a rank list read off a picture is not a sourced rank list.
- Thirteen heritage institutions against a brief target of 15–30.
