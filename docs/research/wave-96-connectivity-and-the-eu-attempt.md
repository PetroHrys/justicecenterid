# Wave 96 — the set a reader could not find, the European attempt, and a fourth comparison declined

---

## 1. The Wave 93 defect, recreated by the same hand two waves later

Wave 93 found that seven jurisdictions published a police page and were absent from the policing
comparison, and that **the same seven were the only ones not linking forward to it**. The gap was
self-consistent in both directions, which is why every existing guard agreed with it. That wave
wrote the lesson down at length.

Waves 94 and 95 then published two border modules. Each linked back to Canada. **Canada — written
first, and the richest of the three — linked to neither.**

So a reader arriving at the Canadian border page could not discover that two comparable systems were
described at all. Same shape, new place, two waves after writing it down.

Three links fix today. The invariant is what stops the fourth module from arriving unconnected:

> Every page in a small published set must reach every other page in that set, and must say what the
> other system does differently.

The second half matters. A bare "see also" leaves the reader to open three tabs and work out the
comparison themselves, when the whole reason these pages are worth having together is that the
comparison is the finding.

### Why a named set and not a threshold

The obvious form is _"any module published by fewer than N countries must be fully connected"_. That
is worse, and the reason is worth keeping.

**Such a rule fires when a set SHRINKS.** A module published by seven countries sits quietly above
the line until one is withdrawn — at which point a wave doing something else entirely is told to
write thirty new cross-links. A guard whose demands arrive as a side effect of unrelated work is a
guard that gets suppressed.

So it is an **inclusion** list — what is checked — rather than the exemption list Wave 69 warned
about. It grows by decision. `police-recruitment`, published by seven countries, is the obvious next
candidate and is deliberately not added: nobody has looked at whether those seven pages have
anything to say to each other, and connecting pages that do not is just noise.

---

## 2. The European attempt, recorded so the next one starts further on

A European border module is the highest-value next addition, because **condition 2 of the border
gate — the union dimension — is shared by every EU member.** Establishing it once would unlock many.
It was attempted and not obtained.

| Host / route                                                        | Result                                                                  |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0399` | **HTTP 202, zero bytes**                                                |
| `eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0399`    | HTTP 202, zero bytes                                                    |
| `eur-lex.europa.eu/eli/reg/2016/399/oj/eng`                         | HTTP 202, zero bytes                                                    |
| `eur-lex.europa.eu/…?uri=CELEX:32013R0952` (Union Customs Code)     | HTTP 202, zero bytes                                                    |
| `publications.europa.eu/resource/celex/32016R0399`                  | **HTTP 200, 17.5 MB of RDF metadata**                                   |
| the same with `Accept: text/html`                                   | HTTP 400 — _"Invalid content type CONTENT_STREAM … without language"_   |
| the same with `Accept-Language: eng`                                | HTTP 404 — _"does not hold a content datastream of the requested type"_ |
| an individual `cellar/<uuid>.0001` manifestation                    | **HTTP 200, serves**                                                    |

No bot protection was bypassed.

**What this establishes: the text is reachable in principle.** The EU Publications Office serves the
metadata graph and serves individual cellar manifestations. What was not solved is the mapping from
a CELEX number to the English HTML manifestation — the RDF for this act names 97 cellar items, none
carrying a language tag in its URL.

A 202 with an empty body is worth naming as its own category. It is not a refusal and not a
redirect; it is an acceptance that delivers nothing, and a fetch checking only for 4xx or 5xx will
record it as a success with no content.

**Where the next attempt should start:** parse the language and format properties out of the RDF
graph rather than guessing from URLs, then request the manifestation those properties name.

---

## 3. A fourth comparison, assessed against the Wave 86 gate, and declined

Three border modules is the first point at which "who guards the border" could be a comparison.
Applying the five conditions:

| Condition                                                                | Verdict                                                                                                                                                                    |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. One English word covers institutions that are not the same thing      | **PASSES, strongly.** "Border agency" hides a body corporate (Canada), an agency established in a department (United States), and a force within a department (Australia). |
| 2. The corpus establishes the differences from primary sources           | **PASSES.** All three from statutes read directly.                                                                                                                         |
| 3. Every cell restates a claim already published on that country's pages | **PASSES.**                                                                                                                                                                |
| 4. Not already published as a guide                                      | **PASSES.**                                                                                                                                                                |
| 5. No score, no rank, no index                                           | **PASSES.**                                                                                                                                                                |

**All five pass, and it is still declined — on a ground the gate does not state.**

Three rows out of thirty-six published dossiers. The other three comparisons carry thirty-five to
forty-nine rows each, and a reader meeting a four-column table of Canada, the United States and
Australia would reasonably take those to be the systems worth comparing rather than the three that
happen to have been researched. Wave 90 removed a headline implying this platform was nearly
finished; publishing a three-row comparison beside three large ones would put that implication back
in a different form.

**This is a gap in the gate, not a gap in the candidate.** The five conditions test whether a
comparison would be _wrong_. They do not test whether its coverage would _mislead by implication_ —
and a comparison is exactly the surface where sparse coverage reads as a claim about which cases
matter.

A sixth condition is the obvious repair. It is **not** written here, because the right threshold is
not something this wave has the evidence to choose, and a number invented to justify one decision is
the kind of guard-shaped number Wave 93 spent a section on. What is recorded instead is the reason,
so the next wave to reach this point argues about coverage rather than rediscovering the question.

The cross-links added above do most of the work a three-row comparison would have done, and claim
nothing about which systems are worth comparing.

---

## 4. What would change it

- Parsing the EU RDF properly would establish the union dimension and open the whole EU member set
  to border modules.
- A fourth and fifth border module would make the coverage question above a live one rather than a
  foregone conclusion, and is the point at which the sixth gate condition should be written.
- `police-recruitment` is the next candidate for the connected set, once somebody has looked at
  whether those seven pages have anything to say to each other.
