# Wave 39 — police heritage, museums and archives: research findings

**INTERNAL. NOT PUBLISHED.** Research and publication date: 2026-09-13.

---

## 1. What was built

A `HeritageInstitution` family at `/police-heritage` with **13 verified institutions across 11
countries**, plus one historical synthesis entry in the existing `/history` family.

The brief asked for 15–30 entities and 8–15 synthesis pages. Thirteen and one is what the
evidence supported, and the shortfall has a specific cause set out in §5.

| Kind                 | Count |
| -------------------- | ----: |
| Museum               |     9 |
| Collection           |     1 |
| Archive              |     2 |
| Photographic archive |     1 |

| Operator                    | Count |
| --------------------------- | ----: |
| Police service              |     7 |
| Government body             |     2 |
| Independent non-profit      |     2 |
| Police training institution |     1 |

## 2. The finding worth the whole wave

**Who runs a police museum has four different answers in thirteen institutions**, and it is
invisible from the name.

- The **RCMP Heritage Centre** is, in the Government of Canada's own words, "a non-profit
  organization, not owned, operated, or funded by the RCMP" — a museum of the federal police
  that the federal police does not run, currently transitioning to national-museum status with
  an explicit commitment to "better reflect the full breadth of the RCMP's history, including
  its complex relationship with Indigenous Peoples".
- **Politimuseet** went the other way: a collection begun in 1904 in two damp cellar rooms of
  the Copenhagen courthouse, which an extraordinary general assembly transferred _to_ the
  national police in 2013, making it "et egentligt etatsmuseum".
- **Poliisimuseo** belongs to the Police University College, not to a force.
- **The National Law Enforcement Museum** is run by a memorial fund.

The hub therefore groups by operator rather than by country. It puts the question in front of
the reader before they open a page: whose account of a police force's history is this, and does
that body answer to the force it describes?

## 3. Other findings

**A national archive is not a national collection.** The National Archives holds police records
for four forces only — the Metropolitan Police, the Royal Irish Constabulary, the Palestine
Police and the transport police — and states that "Surviving records of local police forces are
not public records and are held either by local archives or the respective police force
itself." A researcher who assumes otherwise looks in the wrong building for almost every
British force.

**Police museum collections often started as training collections, not as exhibitions.**
Sweden's Polismuseet says so directly: the collections were once a study collection for police
officers, which is why so much of the material comes out of old investigations rather than out
of a curator's selection. That explains the shape of several of these collections — and raises a
question about the people in those cases that none of the sources answers.

**Access is a dated fact, not a standing one.** The Garda Museum closed to the public on 15 June
2026 for the six-month duration of Ireland's EU Presidency, with the force expecting visitors
back in January 2027. A page asserting "open to the public" without a date would have been wrong
within months of being written, so `accessNote` carries the date it was read and a guard
requires one.

## 4. The image question, answered by not answering it

**Not one image is published in this family.** That is the finding, not a gap.

The Guardia Civil's Centro de Fotografía Histórica, established in Burgos in March 2023, holds
more than 200,000 photographs, the oldest from 1857, of which 16,000 are digitised. Its page
states the purpose — to put the collection at the disposal of researchers and the general public
— and states **nothing whatever about reuse rights**. Finland's museum holds 142,000
photographs, likewise with no reuse statement read.

A collection you may look at is not a collection you may reproduce. The entry for the Centro
records that in terms, a guard asserts it still does, and the `HeritageInstitution` type has no
image field at all — so attaching one would require a schema change that would first have to
pass the Wave 33 image-policy guard.

## 5. Why thirteen and not twenty

The binding constraint was different from previous waves and worth recording. Police museums are
small institutions with small web presences. Several strong candidates were dropped because the
only evidence was a search result, and a search snippet is not a source:

- The Arma dei Carabinieri's historical museum: `carabinieri.it` returned HTTP 410 for the
  museum path.
- A Norwegian police museum: no official page could be found on `politiet.no`.
- The Glasgow Police Museum: referenced by Police Scotland but with no official page read.
- A Dutch police museum: the candidate found is a general emergency-services attraction rather
  than a police heritage institution, and was not published.
- The Museu da Guarda (GNR, Lisbon): mentioned across GNR pages but no dedicated page was read.
- The Metropolitan Police's heritage holdings: `met.police.uk` refuses automated requests.

## 6. The archive-host question Wave 37 escalated

Wave 37 warned that Wave 39 would have to confront Wave 25.5's corpus-wide ban on archive-host
source URLs, since a heritage wave needs archival evidence.

**It did not, and the reason matters.** The ban names `archiv.policie.gov.cz`, `web.archive.org`
and `archive.today` — WEB-CACHING hosts, whose problem is that a cached page cannot establish a
current arrangement. It does not touch ARCHIVAL INSTITUTIONS: `nationalarchives.gov.uk` was
already cited in the corpus before this wave and is cited again here. The rule turned out to be
narrower and better-aimed than Wave 37 feared. No guard was changed.

## 7. What was narrowed, and why it is not the same thing

Two Wave 18 tests pinned the history corpus at **exactly** seven entries. They were narrowed:
Wave 18's seven must all still be published, and the corpus must be at least that large.

That is a different act from filing down the archive-host guard. The archive-host ban encodes a
RULE about what evidence can establish; the seven-entry assertion encoded a SNAPSHOT of a corpus
that was always going to grow. Wave 37 deleted content rather than narrow a rule. Both decisions
are recorded in the files where the next person will look.

## 8. Two guards that failed their own mutation proofs

Worth recording because they were written this wave and were wrong this wave:

- The **operator-variety guard** required at least three distinct operator kinds. A mutation
  reclassifying one non-police institution as police-run left three, and passed. Raised to four,
  plus a floor on how many institutions are not police-run.
- The **superlative guard** read the whole record. A mutation moving an unattributed "the
  largest collection anywhere" into one field still passed, because another field retained the
  words "it describes as". It now checks sentence by sentence.

A guard that survives the mutation written to catch it is not a guard, and both of these only
became guards after the proof failed.

## 9. Known limitations

- No institution's own account of how it treats a contested past is established — not Berlin on
  the National Socialist period, not Prague on the state-security apparatus, not Melbourne on
  the Kelly Gang, not Regina on the RCMP's relationship with Indigenous Peoples beyond the
  Government's stated intention.
- What museums do about the privacy of people whose cases produced their investigative material
  is not established anywhere, and Sweden's study-collection origin makes it a live question.
- Opening hours, admission and booking information are published by every one of these
  institutions and by none of these pages.
