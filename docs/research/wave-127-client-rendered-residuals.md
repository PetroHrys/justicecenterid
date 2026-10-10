# Wave 127 — the client-rendered residuals, and when a different route is allowed

Fourteen of the twenty-nine content residuals were recorded as client-rendered: the page answers,
and what it serves to a direct request is navigation, chrome or a shell rather than the claim the
record cites. This wave re-read all fourteen and resolved seven.

**Six of the seven needed no new route at all.** Their recorded blockers were either wrong when
written or have been overtaken by the publisher. That is the wave's main finding, and it is a
finding about this platform rather than about any publisher.

---

## 1. Method

Each cited address was fetched once and measured through **the repository's own normalizer**, at both
scope modes, so the numbers are the ones monitoring would see:

- `document` — the default region, what a document scope compares
- `body` — the whole served document, what a body scope compares

Then every quotation the record's own note makes was searched for in each region. Three answers, and
they mean three different things:

| Where the claim is         | What it means                                               |
| -------------------------- | ----------------------------------------------------------- |
| in the default region      | the residual was wrong; a scope was always available        |
| only in the whole document | the Wave 121 pattern; a scope fixes it, no new route needed |
| nowhere                    | no scope can help, and only a different route could         |

Only the last needs a route, and a route needs a gate.

---

## 2. The route-equivalence gate

A different address is not the same document because it looks like it. Eight conditions, each drawn
from a failure this platform has actually recorded rather than invented for symmetry.

1. **Same publisher.** The alternate is served by the authority that publishes the citation. Wave 124
   found `nz-policing-act` served from a third-party mirror — disclosed, but a mirror's stability says
   nothing about the official text's currency.
2. **Same document, not a related one.** Not a summary, not a successor, not a neighbouring page that
   happens to contain a similar sentence. Wave 119 found a citation resting on a dropdown menu rather
   than on a statement; a route that lands somewhere adjacent is the same error with more steps.
3. **The publisher's own link.** The route is one the publisher exposes from the cited page, read out
   of that page rather than constructed. Wave 109's lesson runs both ways: a guessed address that
   fails proves nothing about a publisher, and a guessed address that _works_ proves nothing about
   the document.
4. **It carries the claim.** Verified by an anchor resolving through this repository's own
   normalizer, against the live page, before anything is written down.
5. **It serves that to a direct request, without a session.** Wave 125 found Normattiva's article
   links return HTTP 500 outside the portal's session: an address a reader cannot open is not a
   citation, whatever it serves to a crawler.
6. **It is a published format, not an internal endpoint.** A print view, a static text package or a
   declared alternate is a route the publisher offers. An undocumented JSON endpoint behind the
   rendered front is not, and using one would make this platform depend on something nobody promised
   to keep.
7. **A reader can get there.** The route is reachable by a person from the cited page, and what the
   record cites is disclosed. This platform does not observe one address while implying another.
8. **The difference is written down.** What changed, and why the old address could not serve, in the
   record's own note — so the next reader can tell a deliberate re-pointing from a silent one.

**One source met all eight.** Six others never needed the gate, and seven could not pass it.

---

## 3. What each of the fourteen turned out to be

### Resolved by a scope alone — the blocker was wrong or overtaken (6)

| Source                                         | What the residual said                                    | What a direct request now returns                                                                                                                                                  |
| ---------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ro-politia-de-frontiera-atributii`            | navigation; duties assembled in the browser               | the institutional sentence as prose: "Politia de Frontiera Romana este institutia specializata a statului care se ocupa de supravegherea si controlul trecerii frontierei de stat" |
| `lv-policijas-koledza-par-mums`                | navigation and budget indexes                             | the founding sentence in full, with both dates the record cites — 1991 as a ministry training centre, 2006 as a higher education institution                                       |
| `uk-cnc-about`                                 | the page's own table of contents                          | "We are responsible for the armed protection of civil nuclear facilities and materials … and protect other, non-nuclear critical national infrastructure."                         |
| `nz-police-eligibility`                        | the served region is entirely navigation                  | the eligibility conditions as sentences: "You must be at least 17 years old to apply and 18 when you start at Police College"                                                      |
| `uk-scotland-police-recruitment-portal`        | an unpunctuated fragment list with no sentence to anchor  | true of the criteria, and the sentence **after** them names what governs them: "Police officer eligibility is governed under the Police Service of Scotland Regulations 2013"      |
| `es-centro-fotografia-historica-guardia-civil` | unresolved localisation placeholders in place of its text | the placeholders are in the NAVIGATION (`???label.…???`); the institutional paragraph is ordinary Spanish prose                                                                    |

Two of these are worth separating. `uk-scotland-police-recruitment-portal` and
`es-centro-fotografia-historica-guardia-civil` were **not wrong** — both described something real on
the page. They were wrong about what that meant: an unanchored fragment list does not imply there is
no sentence elsewhere, and placeholders in the chrome do not imply placeholders in the content. The
other four describe a page that a direct request does not return today.

### Resolved through the gate (1)

**`au-afp-act`.** The cited address, `/latest/text`, serves the Federal Register's metadata panel and
table of contents and assembles the Act in the browser — so no observation of it could reach a word
of the statute. The Register itself links, from that same page, to the static text of the compilation
registered on 8 November 2025, and that is the route two other Australian Acts in this corpus already
cite. All eight conditions:

1. same publisher — the Federal Register of Legislation, both addresses
2. same document — the Australian Federal Police Act 1979, series C2004A02068
3. the Register's own link, read out of the cited page
4. carries the claim — s.8(1)(a) "the provision of police services in relation to the Australian
   Capital Territory", present once in a 316,427-character region
5. served to a direct request, no session
6. a published static text package, not an internal endpoint
7. a reader following the Register's own link arrives at the same text
8. written into the note, including what the old address served and why it could not

It pins a **compilation** rather than the latest text, and the note says so: what is read is the Act
as it stood on 8 November 2025, and a later compilation will have a different address. That is a cost
of the route, not a defect of it, and it is recorded rather than smoothed over.

### Still residual (7)

| Source                     | Why no scope and no route                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `ar-forces`                | the default region is 307 characters; the four force names appear as a bare list after social-share buttons, with no sentence             |
| `es-policia-nacional-home` | an automated request is redirected to a cookie interstitial; the only matching text is the page's own meta description, which is chrome   |
| `es-ertzaintza-home`       | the name appears in a Basque navigation list beside Trafikoa and 112 larrialdiak; the force's own statements are assembled in the browser |
| `ie-garda-about-us`        | the designation the record cites, "Ireland's National Police and Security Service", is absent from both regions                           |
| `au-victoria-police-about` | the body is 5,115 characters of navigation teasers — "Learn about…", "Find resources…" — and states no functional group                   |
| `nz-police-about-us`       | the body carries card teasers rather than the structural statements the record cites                                                      |
| `fi-polamk-site`           | the only matches are a logo alt text and a slogan, "Police University College – creating future security"                                 |

None of the seven exposes a publisher route that would carry the claim. Each keeps its blocker, and
each blocker now says what was measured rather than what was assumed.

---

## 4. Result

|                                 | before | after  |
| ------------------------------- | ------ | ------ |
| Client-rendered residuals       | 14     | **7**  |
| Content residuals in total      | 29     | **22** |
| Ledger rows still open          | 43     | **36** |
| Monitored sources with no scope | 43     | **36** |

The unscoped ratchet was **lowered to 36, not loosened**: it is the ledger's own count of open rows,
and a guard fails if the ceiling ever exceeds it.

---

## 5. What this wave does not establish

- That any of the seven surviving residuals is unresolvable. Six of the fourteen were resolvable the
  whole time, which is reason to re-read the rest rather than to trust this list.
- Why four pages now serve prose that an earlier reading did not find. Whether the publisher changed
  or the earlier reading was mistaken cannot be told apart from here, and the notes say so rather
  than choosing.
- Anything about the Australian Act beyond s.8(1)(a) and its own long title, and nothing about any
  compilation other than the one cited.
