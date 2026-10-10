# Wave 128 — the claim/address family, and a final state for all twenty-nine

Fifteen residuals remained after Wave 127: thirteen recorded as serving real content that did not
carry the claim, and two recorded as access failures. All fifteen were re-read. **Thirteen are
resolved.**

Together with Wave 127, the inherited set of twenty-nine content residuals now stands at
**20 RESOLVED, 9 RESIDUAL, 0 PENDING**.

---

## 1. The result, and what it says about the list

Twelve of the thirteen had a blocker that is **simply not true of the page today**. Not "the claim
moved", not "the route changed" — the sentence the record cites is served, as prose, to a plain
direct request, in the default region.

| Source                                    | What the residual said                                                    | What a direct request returns                                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `us-chp-about`                            | a road-safety campaign statement, not the institutional description       | "The California Highway Patrol was created in 1929 to provide uniform traffic law enforcement throughout the state."                       |
| `au-victoria-police-museum`               | points at a separate museum site rather than describing the museum        | "300+ historical police objects, including: Australia's largest collection of Kelly Gang armour"                                           |
| `ca-rcmp-heritage-centre-national-museum` | a funding statement, not the institutional description                    | both — including the load-bearing one: "The RCMP Heritage Centre is a non-profit organization, not owned, operated, or funded by the RCMP" |
| `es-museo-guardia-civil`                  | the only candidate describes a future project                             | the museum's own history: "fue inaugurado el 12 de octubre de 1982 por el Rey Juan Carlos I"                                               |
| `se-polismuseet-samlingar`                | the only candidate statements are mutable collection counts               | the counts, and beside them a sentence that does not move with them                                                                        |
| `fi-poliisimuseo-in-brief`                | the only candidate statements are mutable collection counts               | "The Police Museum was established in 2004 in conjunction to the National Police School in Tampere."                                       |
| `uk-ni-policing-board-psni-recruitment`   | a referral blurb pointing at a separate recruitment site                  | the blurb, and the Board's own statutory duty in the same region                                                                           |
| `us-ny-state-police`                      | the only candidate names the current Superintendent and a staffing figure | "The New York State Police works to ensure the safety of the state's roadways, prevent and investigate crime…"                             |
| `us-secret-service-about`                 | the only candidate is a statute heading rather than a claim               | "We have an integrated mission of protection and investigations…"                                                                          |
| `us-postal-inspection-about`              | yields only a sentence fragment beginning "and"                           | "Our mission is to support and protect the U.S. Postal Service and its employees, infrastructure, and customers…"                          |
| `us-park-police-about`                    | the only candidate is an image caption                                    | "The United States Park Police was created by President George Washington in 1791."                                                        |
| `lu-police-about`                         | carries the force's motto, not the national-service statement             | the motto inside a sentence saying what it translates and where it is displayed                                                            |

The thirteenth is different in kind. **`ca-opp-who-we-are`** was carried because the host did not
answer a direct request during an earlier programme. It answers now — HTTP 200, no redirects, and it
serves "The OPP is a division of the Ministry of the Solicitor General" as prose. That blocker was
an access fact with a date on it, not a property of the publisher, and it was never going to resolve
itself by being listed.

**Two of the twelve deserve more care than "wrong".** `se-polismuseet-samlingar` and
`fi-poliisimuseo-in-brief` objected to anchoring on **mutable collection counts**, and that objection
was right: a count is a bad anchor, because it changes without the document changing. What did not
follow is that there was nothing else to anchor on. Both pages carry a stable sentence beside the
count, and the scopes anchor on those. The right response to a bad candidate is to look for a better
one, not to record that none exists.

---

## 2. Method

Identical to Wave 127, and deliberately so. Each cited address was fetched once and measured through
**the repository's own normalizer** at both scope modes; every quotation the record's own note makes
was searched for in each region; and each proposed scope was then confirmed by running **the real
monitor** against the real source, which is a stronger check than any research harness.

That last step caught something worth recording. An ad-hoc harness reported `ca-opp-who-we-are` as
unreachable — node's own `fetch` failed on it with a redirect error — while both `curl` and the
repository's fetcher retrieved it cleanly and the monitor reported `content-observed`. **The harness
was wrong, not the source.** A residual recorded from a harness failure is a residual recorded about
the wrong thing, which is plausibly how at least one of these entries was written in the first place.

---

## 3. The nine that remain, and why

| Source                     | Why it stays                                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `ar-forces`                | the default region is 307 characters; the four force names appear as a bare list after social-share buttons, with no sentence          |
| `es-policia-nacional-home` | an automated request is redirected to a cookie interstitial; the only matching text is the page's own meta description                 |
| `es-ertzaintza-home`       | the name sits in a Basque navigation list beside Trafikoa and 112 larrialdiak; the force's own statements are assembled in the browser |
| `ie-garda-about-us`        | the designation the record cites, "Ireland's National Police and Security Service", is absent from both regions                        |
| `au-victoria-police-about` | the body is 5,115 characters of navigation teasers and states no functional group                                                      |
| `nz-police-about-us`       | the body carries card teasers rather than the structural statements the record cites                                                   |
| `fi-polamk-site`           | the only matches are a logo alt text and a slogan                                                                                      |
| `dk-politiskolen`          | the body is 1,981 characters, and "Politiskolen" occurs only in the site menu                                                          |
| `be-comite-p-home`         | the host answers **HTTP 403** to an automated request                                                                                  |

Seven are client-rendered pages whose served region is chrome. One, `dk-politiskolen`, serves too
little to anchor. One, `be-comite-p-home`, refuses automated requests — and that is a refusal, stated
as one, with nothing attempted to get around it.

---

## 4. Every one of the twenty-nine, in a final state

| State    | Count  |
| -------- | ------ |
| RESOLVED | **20** |
| RESIDUAL | **9**  |
| PENDING  | **0**  |

Twenty rows moved to RESOLVED in the Wave 114 ledger: seven in Wave 127, thirteen here. The nine
that remain each carry a blocker that says what was measured.

|                                 | inherited | after 127 | after 128 |
| ------------------------------- | --------- | --------- | --------- |
| Content residuals               | 29        | 22        | **9**     |
| Ledger rows still open          | 43        | 36        | **23**    |
| Monitored sources with no scope | 43        | 36        | **23**    |

The unscoped ratchet is **lowered to 23, not loosened**: it is the ledger's own count of open rows,
and a guard fails if the ceiling ever exceeds it.

---

## 5. What this wave does not establish

- **That the nine are unresolvable.** Twenty of twenty-nine turned out to be resolvable by reading
  the page again, which is a reason to distrust the remaining list rather than to trust it. The same
  method applied in a year would very likely close more.
- **Whether the publishers changed or the earlier readings were mistaken.** For twelve entries the
  page now carries what the record said it did not, and those two explanations cannot be told apart
  from here. Each note says the reading "was wrong, or has been overtaken", and means both.
- Anything beyond the sentence each scope anchors on. These are structural records, and none of them
  gained a claim in this wave — only a way of checking the claim it already made.
