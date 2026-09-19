# Wave 103 — recruitment connectivity: thematic, not complete

Wave 96 built a small-set connectivity rule for `border-and-customs` and **deliberately did not add
`police-recruitment` to it**, saying: _"nobody has looked at whether those seven pages have anything
to say to each other, and connecting pages that do not is just noise."_

Somebody looked. **They do — but not pairwise.**

**Outcome: B — selective thematic connections.**

---

## 1. Why not a complete graph

Seven pages make **forty-two directed links** if every one reaches every other, and most of them
would teach nothing. _"Czechia also recruits police officers"_ is not a fact about Czechia.

The border set is complete because four systems each answer the same seven questions differently.
The recruitment set is not, because **most pairs share no compared fact**.

---

## 2. The axis that does run through all seven

**What a candidate is actually applying to** — and on it the seven give four answers:

| Answer                           | Systems                 |
| -------------------------------- | ----------------------- |
| a place on a degree programme    | Norway · Netherlands    |
| a statutory service relationship | Czechia                 |
| a job with one national employer | Ireland · New Zealand   |
| nothing national at all          | Germany · United States |

Every one of those is already published on the page concerned, in its own words:

- **Norway** — "applies through samordnaopptak, the national coordinated admissions service used for
  higher education generally, to a bachelor programme at Politihøgskolen — and competes for a place
  on a points score".
- **Netherlands** — "Rather than applying for a post and being trained afterwards, a candidate is
  admitted to a named education programme, and the programme determines the kind of police work the
  person is being prepared for."
- **Czechia** — "recruits nationally into a statutory service relationship … so the conditions of
  entry are set in legislation rather than in a recruitment policy."
- **Ireland** — "the competition is run by the Public Appointments Service on behalf of the Garda
  Commissioner rather than by the service itself."
- **New Zealand** — "recruitment is run centrally by it."
- **Germany** — "Policing is organised at Land level, each Land police force recruits on its own
  terms, and the Bundespolizei recruits separately again."
- **United States** — "Policing … is carried out by a large number of separate employers at
  municipal, county, state and federal level. Each hires on its own terms."

---

## 3. The four pairs

| Pair                    | The axis                                           | What differs                                                                                                                                                                          |
| ----------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Norway ↔ Netherlands    | entry as admission to an education programme       | Norway routes through the admissions service used for higher education **generally**; the Netherlands admits to a **named police programme** whose choice determines the kind of work |
| Norway ↔ Czechia        | admission criteria against statutory conditions    | the sharpest contrast on the platform: a degree programme's admission criteria against a **statute** fixing the conditions of a service relationship                                  |
| Ireland ↔ New Zealand   | one national service, and who runs its competition | Ireland's is run by a **separate public appointments body** on the Commissioner's behalf; New Zealand's is run **by the service**                                                     |
| Germany ↔ United States | no national recruiter, for different reasons       | **Land-level** organisation with a separate federal police, against a **large number of separate employers** at four levels                                                           |

**Eight directed links, not forty-two.** Every page is covered; no page links to a country it is not
paired with.

Nothing was added to the pages beyond a restatement of what both ends already publish. **No new
recruitment requirement appears anywhere** — a guard forbids the specific temptation, a sentence
like "both require a driving licence", written to make a link feel substantial.

---

## 4. The guard encodes the model, not a link count

`THEMATIC_PAIRS` is an **inclusion list** — what IS connected and on what axis — like Wave 96's
connected set, and it grows by decision. The guards then assert:

- the set is **derived from published data**, never hardcoded, so "seven" cannot go stale;
- **every published page is placed on the axis**, so a page added later cannot sit silently outside
  the model — it fails and names itself;
- **every declared pair connects in both directions**;
- **no page links outside its declared pairs**, so the graph cannot quietly fill in;
- it is **not a complete graph**, asserted rather than assumed, so a later wave that connects
  everything has to come here and say why.

### What was NOT built

No `/police-recruitment/<country>` route. No recruitment comparison. No matrix. The hub keeps
ownership of where recruitment information is published; country modules keep ownership of local
requirements. A thematic model is cheap precisely because it adds no surface.

---

## 5. A guard that had to be rewritten twice, and the lesson

The "every link teaches a difference" guard started as a list of the contrastive words I happened to
have written. It failed three times on prose that carried the contrast perfectly well:

- Germany's parallel of causes — _"Germany has none because …; the United States has none because …"_
- Norway's _"but … where …"_
- Norway's _"the sharpest contrast … not in the admission criteria"_

Each failure tempted me to bolt on another keyword. **That is the guard-matching-a-word-rather-than-
a-claim failure this programme has now recorded in eight waves**, and doing it here would have
pushed the prose towards worse sentences containing the word "differently".

It was rewritten to require one of the **closed class of contrastive connectives** English actually
uses. That is a check on the writing rather than on my vocabulary, and a link containing none of
them genuinely is a bare pointer.

---

## 6. What would change it

- An eighth recruitment page fails the placement guard until somebody decides where it sits on the
  axis — which is the point.
- If several pages arrived that shared a _different_ axis, a second axis could be declared rather
  than forcing them onto this one.
- If the set ever became small and uniform enough that every pair shared a compared fact, the border
  set's complete-graph rule would be the better model, and this file is where that argument starts.
