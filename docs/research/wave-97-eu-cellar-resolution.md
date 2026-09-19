# Wave 97 — the EU union dimension, resolved through Cellar metadata

Wave 96 recorded both instruments as unreachable and said exactly where the next attempt should
start: **parse the language and format properties out of the RDF rather than guessing from URLs.**
It started there, and finished.

**Verdict: BOTH INSTRUMENTS RESOLVED.**

---

## 1. What still fails, and what works

| Route                                                                           | Result                             |
| ------------------------------------------------------------------------------- | ---------------------------------- |
| `eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:…`                      | **HTTP 202, zero bytes**           |
| `eur-lex.europa.eu/legal-content/EN/TXT/?uri=…`                                 | HTTP 202, zero bytes               |
| `eur-lex.europa.eu/eli/reg/2016/399/oj/eng`                                     | HTTP 202, zero bytes               |
| `publications.europa.eu/resource/celex/<CELEX>` + `Accept: text/turtle`         | HTTP 400                           |
| `publications.europa.eu/resource/celex/<CELEX>` + `Accept: application/ld+json` | HTTP 400                           |
| `…/rdf/object/tree`, `/branch`, `/identifier`                                   | HTTP 400                           |
| `publications.europa.eu/resource/celex/<CELEX>` (default)                       | **303 → the Work notice, RDF/XML** |

A **202 with an empty body** is its own category. It is not a refusal and not a redirect: it is an
acceptance that delivers nothing, and a fetch checking only for 4xx and 5xx records it as a
document. That distinction is now encoded in `classifyResponse`, not just described here.

The 400 on `Accept: text/turtle` was the informative one. Its body reads:

> Invalid content type CONTENT_STREAM for WORK ['cellar:42fba6c3-f0c5-11e5-8529-01aa75ed71a1']
> **without language**

That is the whole problem stated by the publisher: content lives below the Work, at a
language-specific Expression.

---

## 2. The chain, taken from predicates present in the graph

```
/resource/celex/<CELEX>                       303 →
/resource/cellar/<work-uuid>/rdf/object/full      the Work notice
  cdm:work_has_expression                      →  one Expression per language (24 for the SBC)
<expression>/rdf/object/full                      the Expression notice  (≈3.8 KB)
  cdm:expression_uses_language                 →  …/authority/language/ENG
  cdm:expression_manifested_by_manifestation   →  xhtml · fmx4 · pdfa1a
<manifestation>/rdf/object/full                   the Manifestation notice  (≈2.9 KB)
  cdm:manifestation_type / manifestationMimeType
<manifestation> + Accept: <that mime type>        the content stream
```

Only `/rdf/object/full` exists — the smaller notice variants all 400 — so the Work notice is 17.5 MB
for the Schengen Borders Code and **33 MB** for the Union Customs Code. Those are streamed under a
hard cap and projected to four predicates; the graphs are never persisted.

### The trap, confirmed rather than assumed

**For Regulation (EU) 2016/399 the English expression is Cellar item `.0006`. Item `.0001` is
Bulgarian.**

A resolver that took the first item, or read the `.ENG` suffix as authority, would be right by
accident on some acts and silently wrong on others. Language is read from
`cdm:expression_uses_language`, which names a concept in the EU authority list, and nothing else is
accepted. The `.ENG` suffix is used only to decide which expression to _ask first_.

The same applies to format: the consolidated UCC's XHTML manifestation lives at a
`/resource/celex/02013R0952-20221212.ENG.xhtml` URI rather than under the consolidation URI it was
reached from. Constructing that path would have failed; taking it from
`cdm:expression_manifested_by_manifestation` did not.

---

## 3. A bug this wave found in its own resolver

The first draft selected the consolidated version by sorting the recorded consolidations and taking
the last. Cellar lists both the consolidated **act** and its individual consolidated **segments**,
and the segments sort after the act:

```
.../consolidation/2016R0399%2F20251012            ← the act
.../consolidation/2016R0399%2F20251012_0060010    ← a segment
.../consolidation/2016R0399%2F20251012_0060020    ← another segment
```

So it resolved a fragment, whose expressions are not the act's, and then reported _"no English
expression"_ for an act that plainly has one.

**Ordering is not selection** — the same mistake as reading a language off a URL, in a different
costume. Segments are now excluded structurally, the date is used only to order candidates, and the
date that is reported is re-read from `cdm:act_consolidated_date` in the notice.

---

## 4. Legal currency, and the distinction that is not optional

|                    | Schengen Borders Code                                                                                 | Union Customs Code                                |
| ------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Original           | Regulation (EU) 2016/399, OJ L 77, 23.3.2016                                                          | Regulation (EU) No 952/2013, OJ L 269, 10.10.2013 |
| Consolidated as at | **12 October 2025** (`006.001`)                                                                       | **12 December 2022** (`004.001`)                  |
| Version            | final                                                                                                 | final                                             |
| Consolidates       | the original, Reg. (EU) 2017/2225, Reg. (EU) 2024/1717 + corrigenda, over the 10.7.2024 consolidation | —                                                 |

The consolidated text says of itself:

> This text is meant purely as a documentation tool and **has no legal effect**. The Union's
> institutions do not assume any liability for its contents. The authentic versions of the relevant
> acts … are those published in the Official Journal of the European Union.

So **each instrument gets two source records**, and the distinction is structural rather than a
footnote:

- the Official Journal text is `volatility: 'fixed'` and **unmonitored** — a published OJ text
  cannot change;
- the consolidated text is `structural` and **monitored** — it is maintained to reflect amendment.

---

## 5. What was established, and what was refused

### Schengen Borders Code

- **Art. 1** — the Regulation "provides for the absence of border control of persons crossing the
  internal borders" and "lays down rules governing border control … at the external borders".
- **Art. 2(1)–(2)** — internal borders are the common land borders, airports for internal flights,
  and ports for regular internal ferry connections; external borders are the rest, "provided that
  they are not internal borders".
- **Art. 22** — "Internal borders may be crossed at any point without a border check on persons,
  irrespective of their nationality, being carried out."
- **Art. 23** — that absence "shall not affect … the exercise of police or other public powers".
- **Art. 5(1)** — external borders "may be crossed only at border crossing points and during the
  fixed opening hours", with Member States notifying their list to the Commission.
- **Art. 15** — "Member States shall deploy appropriate staff and resources in sufficient numbers".
- **Art. 16(1)** — border control "shall be carried out by border guards".
- **Art. 2(14)** — a border guard is "any public official assigned, **in accordance with national
  law**, to a border crossing point … who carries out, in accordance with this Regulation **and
  national law**, border control tasks".

**The European Border and Coast Guard Agency appears exactly once in the entire consolidated text**,
and only as the recipient of Member State risk assessments and six-monthly reports. Nothing here
supports "Frontex guards the external border", which is the most available wrong sentence about this
subject. A guard now forbids that phrasing in source notes and page prose alike.

### Union Customs Code

- **Art. 1(1)** — the Code lays down the rules for goods brought into or out of the customs
  territory and "shall apply uniformly throughout the customs territory of the Union".
- **Art. 5(1)** — "customs authorities" means "**the customs administrations of the Member States**
  responsible for applying the customs legislation and any other authorities empowered **under
  national law**".
- **Art. 4** — the customs territory, enumerated Member State by Member State **with express
  exclusions**: the Faroe Islands and Greenland, Heligoland and Büsingen, Ceuta and Melilla,
  Livigno, the French overseas countries and territories to which Part Four TFEU applies, and "the
  territory of the Kingdom of the Netherlands **in Europe**".

That enumeration is what refutes the assumption that the customs territory is the sum of the Member
States' territories — and it is the reason Schengen and the customs union cannot be drawn as one
map.

### Deliberately not claimed

Which states apply the Schengen acquis; that EU membership equals Schengen participation or the
reverse; that the Union performs border checks; that Frontex replaces a national authority; that one
national body implements both regimes.

---

## 6. The resolver, and why it was committed

`scripts/research/cellar-resolve.mjs`, with `tests/research/cellar-resolve.test.ts`.

It was committed because it meets every condition the programme set for committing one: generic
across CELEX identifiers, bounded in bytes and elements, structurally parsed, tested against tiny
hand-written fixtures with **no network**, useful for future official-source work, and isolated from
the production build — the site never imports it.

**Security.** A DOCTYPE or ENTITY declaration in any response is refused before parsing, so no
external entity can be expanded and no entity expansion can start. URLs are allowlisted by hostname
boundary (`publications.europa.eu.evil.test` is refused), every redirect is re-checked, credentials
in a URL are refused, non-http schemes are refused, and private, loopback and metadata addresses
cannot be reached. Bodies are capped while streaming, so an undeclared length cannot run past the
bound. Content type is checked against the metadata that selected it, so a substituted manifestation
cannot pass as the chosen one.

**Nothing downloaded was committed** — no RDF graph, no legal text, no PDF.

---

## 7. What would change it

- A smaller official notice than `/rdf/object/full` would remove the 33 MB fetch. None of the
  documented variants currently serves one.
- If EUR-Lex stops answering 202, the simpler HTML endpoints become usable and this chain becomes
  optional rather than necessary.
- The resolver handles any CELEX identifier, so the next Union instrument needed by a country module
  costs one command rather than a wave.
