# Wave 126 — is the Croatian police law still what this platform read?

The corpus's Croatian structural claims rest on the Zakon o policiji **as enacted in 2011**. The
question carried on the freshness queue since Wave 119 was whether the three articles it relies on
are still in that form. This wave answers that question for 2011 to 2019, and narrows what is left.

**Result: the health flag stays. The three articles survive the whole amendment chain, but the seven
years since the last amendment could not be searched, and the reason why is now on the record.**

---

## 1. The question, stated exactly

The record said:

> THIS IS THE TEXT AS ENACTED, NOT A CONSOLIDATED ONE. The gazette publishes the Act as it stood on
> 23 March 2011, and the page carries no consolidation marker and no list of later amending Acts.

Confirmed again this wave by direct reading: the gazette page for NN 34/2011 carries no consolidation
marker, no amendment list, and no link to any later instrument. The only occurrences of _izmjene_ on
it are in the gazette's own terms of use.

Three propositions rest on it:

| Article | What the corpus takes from it                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------- |
| 1       | the Act governs the organisation of the police "u Ministarstvu unutarnjih poslova"                                |
| 8       | the police is organised in three hierarchical levels; the glavni ravnatelj directs it and answers to the minister |
| 9       | the Ravnateljstvo policije is "upravna organizacija u sastavu Ministarstva"                                       |

---

## 2. What was tried, and what each route did

| Route                                                | Outcome                                                                                                                                                                           |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An official **consolidated text** (pročišćeni tekst) | none found by any route below                                                                                                                                                     |
| The gazette's **full-text search** (`search.aspx`)   | **client-rendered.** A direct request receives "Za potpunu funkcionalnost ove stranice potrebno je uključiti JavaScript" and no results                                           |
| The gazette's search as a **form post**              | the site answers an automated post with a redirect to `?error=1`, or with an empty body                                                                                           |
| The gazette's **ELI permalinks**                     | **work, and are server-rendered.** `/eli/sluzbeni/{year}/{issue}` returns the issue index with every document's title; `/eli/sluzbeni/{year}/{issue}/{item}` returns the document |
| The **ministry** (mup.gov.hr)                        | a client-rendered shell: every path returns the same 3,104 characters of chrome                                                                                                   |
| **Parliament** (sabor.hr, edoc.sabor.hr)             | the legislative database is a WebForms application whose filter did not apply to an automated post                                                                                |
| A commercial **finding aid**                         | usable to generate candidates, and wrong — see below                                                                                                                              |

Nothing was circumvented. The gazette answers every request; what it does not do is render its
search results without a browser. That is an access fact of the same kind this platform has recorded
for politiet.no and for the Polizia di Stato, and it is not a refusal.

---

## 3. The finding aid was wrong, and the gazette caught it

A commercial legislation site lists the Act's citation as **"NN 34/11, 66/19"** — two instruments.

The gazette says otherwise. The 2019 amending act opens by reciting what it amends:

> U Zakonu o policiji (»Narodne novine«, br. **34/11., 130/12., 89/14. – vjerodostojno tumačenje,
> 151/14., 33/15. i 121/16.**)

Six earlier instruments, not one. Had the finding aid been trusted, this wave would have reported a
chain missing four links and called the question closed.

The method that caught it is the one worth keeping: a secondary index is a way to generate
candidates, and every candidate is then verified in the primary source. Nothing published rests on
the finding aid.

---

## 4. The chain, read instrument by instrument in the official gazette

Each was located through the gazette's own ELI issue index and read at its own address.

| Gazette     | Item | Instrument                                                                                                                    | Articles it touches                                                             |
| ----------- | ---- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| NN 34/2011  | 762  | Zakon o policiji — the Act as enacted                                                                                         | —                                                                               |
| NN 130/2012 | 2767 | Zakon o **izmjeni** Zakona o policiji                                                                                         | 128                                                                             |
| NN 89/2014  | 1787 | **Vjerodostojno tumačenje** of art. 126(1) in relation to arts. 60, 62 and 63 — an authentic interpretation, not an amendment | —                                                                               |
| NN 151/2014 | 2823 | **Uredba** o izmjeni Zakona o policiji — a Government regulation, not an Act                                                  | 128                                                                             |
| NN 33/2015  | 678  | Zakon o izmjenama i dopunama                                                                                                  | 7, 46, 60, 62, 70, 120, 128                                                     |
| NN 121/2016 | 2628 | Zakon o **izmjeni** Zakona o policiji                                                                                         | 128                                                                             |
| NN 66/2019  | 1296 | Zakon o izmjenama i dopunama                                                                                                  | 5, 5.b, 5.f, **8**, 46, 47, 60–64, 72, 75, 86, 88, 98, 99, 110, 112; deletes 32 |

Two things in that table are worth naming rather than smoothing over. **One link is not an Act**: NN
151/2014 is an _Uredba_, a Government regulation amending a statute. And **one is not an amendment at
all**: NN 89/2014 is an authentic interpretation, which fixes the meaning of a provision without
changing its words. A chain described only as "six amendments" would have been wrong about both.

The recitations are also **not mutually consistent**. NN 121/2016 recites only "34/11., 130/12. i
89/14.", omitting 151/14 and 33/15, which were already in force. That is why no single recitation was
treated as authoritative on its own: the chain above is the union of what every instrument recites,
with each instrument read.

---

## 5. What happened to the three articles

**Article 1 — unamended by every instrument in the chain.**

**Article 9 — unamended by every instrument in the chain.**

**Article 8 — amended once, by NN 66/2019, article 7, and in one respect only:**

> U članku 8. stavku 2. riječi: »glavni ravnatelj policije (u daljnjem tekstu: glavni ravnatelj)«
> zamjenjuju se riječima: »glavni ravnatelj«.

A defined term moved. The same Act's article 1 rewrites article 4 of the principal Act and puts the
definition there, so article 8(2) no longer needs to introduce it. The substance — that the work of
the police and of the Ravnateljstvo is directed by the glavni ravnatelj, **who answers to the
minister** — is untouched, as are the three hierarchical levels in paragraph 1 and the načelnik
chain in paragraphs 3 and 4.

**One correction follows for the record.** The source note quoted "GLAVNI RAVNATELJ POLICIJE … koji
za svoj rad odgovara ministru" from article 8. That is the **enacted** wording. Since July 2019 the
words in article 8(2) are "glavni ravnatelj"; the full title stands in article 4. The note now says
so. The evidence anchors are unaffected — both quote text that no instrument in the chain touched.

---

## 6. Why the flag stays

The condition for clearing it was that the specific outstanding question be resolved. It is resolved
**to July 2019** and no further.

Nothing published after NN 66/2019 was searched, because the gazette's full-text search is not
available to a direct request and scanning the issue indexes one by one — roughly 150 issues a year
since 2019 — is not a proportionate use of a public publisher's service for a question this narrow.

So the queue entry now carries a third, much narrower reason than the two before it: **the Croatian
structural claims are verified to July 2019 and no further.** It is stated that way so a later wave
can tell the three reasons apart, and so it knows exactly what would close it:

- an official consolidated text, if the Odbor za zakonodavstvo publishes one; or
- a reading of the gazette's issues from NN 67/2019 onward; or
- any route to the gazette's search that serves results to a direct request.

---

## 7. What this wave does not establish

- Whether the Act has been amended since July 2019.
- Anything about the _internal_ structure of the police below the three levels, which article 8
  leaves to a Government regulation that was not read.
- Anything about police powers or procedure. Most of the amendments in the chain concern employment,
  complaints and disciplinary provisions, none of which this platform publishes.
- Whether the Ravnateljstvo's own site describes itself the way the statute does. It does not say so
  in text a monitor can read, which is a separate finding already on the record.
