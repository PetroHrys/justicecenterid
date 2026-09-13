# Wave 37 — police ranks and career structures: research findings

**INTERNAL. NOT PUBLISHED.** Research and publication date: 2026-09-13.

---

## 1. What was built

A `RankSystem` entity family at `/police-ranks`, with **8 systems** published: five with an
ordered rank ladder and three with none.

The brief asked for 12–20. Eight is what the evidence supported, and the shortfall is an access
problem rather than a research one — see §5.

| System                      | Shape                                               | Ranks |
| --------------------------- | --------------------------------------------------- | ----: |
| Ireland (An Garda Síochána) | ladder                                              |     9 |
| New Zealand Police          | ladder                                              |     9 |
| Police Scotland             | ladder                                              |     9 |
| Japan                       | ladder                                              |     9 |
| Spain (Policía Nacional)    | escalas and categorías, NOT a ladder                |     7 |
| Norway                      | position codes                                      |     — |
| Singapore                   | schemes and tracks                                  |     — |
| Germany (Berlin)            | career tracks entered at different education levels |     — |

## 2. The architecture decision

**Ranks earned typed records; a rank did not earn a page.**

Forty-three rank records across eight systems is enough structure to be worth typing, and
typing it is what makes the central rule enforceable rather than editorial. But there is no
`/police-ranks/sergeant`: a page about "Sergeant" would be a page about a word that denotes
different positions in every system that uses it, and it would be the thin-page explosion the
brief warns against. One page per SYSTEM, never one per rank.

**The model has no field that could express a cross-country equivalence.** No
`equivalenceLevel`, no NATO code, no `correspondsTo`. A mutation proof adds each of those and
the guard fails. That is a stronger defence than an editorial rule, because the next author
does not have to know the rule to be stopped by it.

**`ranks: []` is a valid, tested state.** Three systems have no ladder, and a guard requires
`insteadOfALadder` whenever the array is empty — so an unfinished record fails rather than
rendering as a system with no ranks.

## 3. What the research established

**Japan separates rank from post, and says so.** The National Police Agency's own overview:
"Police officers are divided into nine ranks … On top of the nine ranks, the highest position
in the Japanese police is held by the NPA Commissioner General." The most senior person in
Japanese policing does not hold the top rank, because the top of the organisation is a post.
Anyone reading a rank list as an organisation chart gets this wrong.

**A rank can be granted for service rather than for promotion.** New Zealand: "Appointment to
senior constable is in recognition of 14 years' good conduct and experience." It is the second
entry in a nine-rank list and it is not a supervisory step.

**Most officers never leave the first rung.** New Zealand publishes the distribution:
constables 75 per cent, sergeants 15 per cent, senior sergeants 5 per cent, inspectors and
above 5 per cent. A rank list read on its own implies a career of ascent; the distribution says
otherwise.

**Spain does not have a ladder at all.** Ley Orgánica 9/2015 establishes four escalas and
assigns each a function — direction, command, supervision, material execution — with the
categorías inside them. The escala, not the categoría, determines the kind of authority held.

**Ireland publishes rank and command together.** A division is commanded by a Chief
Superintendent, a district by a Superintendent, a sub-district normally by a Sergeant. Three
ranks are legible only through the territorial structure they command.

**Some systems budget in position codes rather than ranks.** Norway's Police Directorate
calculates staffing costs for "politibetjent 1" and "politioverbetjent" as stillingskoder. No
Norwegian rank ladder could be sourced, and the page says so rather than assembling one.

**Career structure can branch at entry rather than by promotion.** Berlin's mittlerer and
gehobener Dienst are entered at different education levels and the track is decided at entry.
Singapore runs a specialist track — Senior Specialist, Principal Specialist, Expert — as a
published alternative to rank progression.

## 4. The most dangerous single fact in this wave

New Zealand Police publishes its own table matching each police rank to a New Zealand **Army**
rank: Commissioner against Lieutenant General, down to Constable against Private. It would take
one careless step to lift that into a cross-country ladder, and it would be wrong immediately.
The page states what the table is — one state comparing two of its own services — and a guard
asserts that the qualification is still there.

## 5. Why eight and not twelve

Rank structures are published, overwhelmingly, **as images**. The Singapore Police Force
publishes its full rank list as a picture with no accompanying text. So does the Guarda
Nacional Republicana. The Italian Polizia di Stato publishes its qualification badges as a
2.2 MB image-only PDF, from which no text could be extracted. A rank list read off a picture is
not a sourced rank list, and none was taken from one.

Blocked or unusable this wave: `zakonyprolidi.cz` (403, Act No. 361/2003 Coll.),
`police.vic.gov.au/police-ranks` (404), `rcmp.ca` ranks page (redirect to home),
`police.go.kr` (redirect loop), `police.gov.sg/who-we-are/rank-insignia` (image only),
`gnr.pt/distintivos.aspx` (image only), `questure.poliziadistato.it` rank PDF (image-only PDF),
`policia.es/_es/tupolicia_conocenos_escalas_longdesc.html` (404 — the statute was used instead).

## 6. One system was researched, written and then deleted

A Czech rank list from 1992 was fully drafted. Its only source was a page on
`archiv.policie.gov.cz`, and Wave 25.5 installed a corpus-wide guard forbidding any source URL
on a known archive host — because an archived page cannot establish a current arrangement, and
the Czech recruitment research had been deferred on exactly that ground.

The page would have been explicitly historical. Narrowing a working guard so that new content
can pass it is still the wrong move, so the content went and the guard stayed. **Wave 39 has to
confront this properly**: a heritage and archives wave needs archival sources as primary
evidence, and it cannot do that by filing down a rule written by someone who had just been
burned. The right shape is probably a separate, explicitly-historical citation path that the
current-claim guards refuse to accept — not an exception to the host ban.

## 7. Corrections made during adversarial review

- **Police Scotland carried `supervisory: true` on eight ranks** inferred from banding order,
  while the page's own uncertainty note said the source does not state it. The inference was
  the exact failure this family exists to prevent. All eight removed; the note now says so.
- **Spain's seven categorías rendered under "from the most junior rank upward"**, contradicting
  the page's own statement that the statute presents no ladder. An `orderNote` field now
  carries the true description, and Spain sets it.
- **Ireland's Reserve Garda appeared as rung 1** of the ladder purely because the page reads
  bottom-up. The note now says the force lists it last and that it is not a consecutive rung.

## 8. Known limitations

- No insignia image anywhere in this family. The New Zealand insignia page carries no licence
  statement, and a force rank chart is normally a copyrighted work.
- No pay figures, though two of the sources are pay documents.
- Promotion criteria are established for exactly one rank in one system (New Zealand's senior
  constable). Nothing else.
- Supervisory status is now recorded for Ireland, New Zealand and Spain only, and in each case
  from a statement rather than from position in the list.
