# Wave 93 — the comparison that did not claim seven jurisdictions, and a claim that outran its source

---

## 1. A gap that was self-consistent in both directions

Thirty-six dossiers publish a law-enforcement module. Seven were absent from the
**who-polices-what** comparison:

England and Wales · Scotland · Northern Ireland · Ukraine · Greece · South Korea · Mexico

The same seven were the only ones whose pages did not link forward to that comparison.

That correlation is the entire reason nothing caught it. Every existing guard checks one side
against the other — a row must resolve to a dossier, a cell must cite what that dossier cites, an
institution named in a row must be linked from the country's page — and **all of them are satisfied
by a jurisdiction that is in neither place.** The comparison did not claim these seven, and they did
not claim the comparison, so every consistency check agreed.

The one guard pointing the other way was:

```ts
expect(linked.length).toBeGreaterThanOrEqual(25);
```

Against thirty-six. Eleven dossiers could have stopped linking without the suite noticing, and seven
already had. A floor is not a guard; it is a guard-shaped number that drifts.

**Scotland was the sharpest case.** It _had_ a row — with three institutions and a carefully written
asymmetry note about British Transport Police and the Civil Nuclear Constabulary not being Scottish
forces — and that row carried no `countrySlug`. So it sat in the bucket reserved for _"systems this
platform compares without describing"_, alongside Bhutan and Zambia, while Scotland had a complete
eight-module dossier. A reader on the comparison could not reach it; a reader on the dossier was
never told the comparison existed.

---

## 2. What was closed

Four rows added — **England and Wales, Greece, Mexico, Ukraine** — and Scotland connected.

Every cell restates a claim already published on that jurisdiction's own pages and cites a source
those pages already cite. **No new research was done and no new source was added**, which is what
made adding four rows in one wave safe rather than reckless.

| Jurisdiction          | The structural point the row carries                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **England and Wales** | `nationalForce: absent` — the clearest case in the comparison of a system with no national force at all. Section 1 of the Police Act 1996: _"England and Wales shall be divided into police areas"_.                                                    |
| **Greece**            | One national force under the Ministry of Citizen Protection, with no regional or municipal police of general competence.                                                                                                                                |
| **Mexico**            | `nationalForce: different-function` — Article 21 makes public security a shared function _"of the Federation, the states and the municipalities"_. Three constitutional tiers, and the municipal one is constitutional rather than a local arrangement. |
| **Ukraine**           | A single national police constituted as a central executive body. Three of five cells are `unknown`, and say why.                                                                                                                                       |

**Greece is the only row in the comparison resting on a foreign government's report** rather than on
anything the country publishes — the Hellenic Police and its ministry both answer HTTP 403. The row
says so in its summary and explains why in its asymmetry note, so a reader weighing it against the
others knows what they are weighing.

### Two deliberately left out, and both now say so

- **Northern Ireland.** Its page establishes the general duty of a constable under section 32 of the
  Police (Northern Ireland) Act 2000 and nothing about how the service is constituted. All five
  cells would read `unknown`, which presents a question as asked and answered when it was neither.
- **South Korea.** Its structural claims were withdrawn in this same wave — see below.

An exception list is only honest if the reader meets the same exception, so both pages state their
own absence, and a guard checks that they do.

---

## 3. South Korea: a page that cited a constitution for an organisation chart

The South Korea law-enforcement page carried a paragraph marked `claim: 'fact'`, citing exactly one
source — `kr-constitution` — and asserting:

- that the **Korean National Police Agency** is one national force;
- that it sits **under the Ministry of the Interior and Safety**;
- that a **2021 reform** created an autonomous-police system of metropolitan and provincial
  commissions.

The source record's own scope note lists what that source supports: Arts. 3, 12, 101, 103, 106, 107,
111–113 and 117–118. **None of it concerns police organisation, and the Constitution does not mention
the agency.** A constitution can establish that a function exists; it cannot establish which agency
performs it or which minister answers for it.

The page's uncertainty list already admitted this — _"the KNPA's ministry placement and internal
structure rest on secondary reading"_ — while the citation beside the paragraph went on saying
otherwise. The admission was in the place a careful reader looks last, and the false attribution was
in the place they look first.

**The claims are withdrawn rather than left standing on a citation that cannot carry them.** What
the Constitution does establish survives, and the third item is the structurally interesting one:

- Art. 3 — the territory is the Korean peninsula and its adjacent islands: a single indivisible state;
- Art. 12 — a judge issues warrants _"upon the request of a prosecutor"_;
- Arts. 117–118 — local self-government exists **and is confined to local administrative and welfare
  matters**. The justice function is not among the things a locality governs.

### What was tried, recorded so the next attempt starts further on

This is the Wave 91 lesson, which this programme has now learned expensively enough to write down
every time: Ukraine was published where Russia and China were declined, because somebody looked for
the route instead of recording the failure as though it were the fact.

| Host                                            | Result                                    |
| ----------------------------------------------- | ----------------------------------------- |
| `police.go.kr` (and `/eng/`)                    | a redirect loop that does not terminate   |
| `mois.go.kr/eng`                                | serves                                    |
| `law.go.kr/LSW/eng`                             | serves                                    |
| `elaw.klri.re.kr/eng_service/main.do`           | serves                                    |
| `elaw.klri.re.kr` browsable statute index       | serves plain HTML with `hseq` identifiers |
| `elaw.klri.re.kr/eng_service/lawTotalSearch.do` | HTTP 500 to the POST made                 |

No bot protection was bypassed. The organic police law — 「국가경찰과 자치경찰의 조직 및 운영에 관한
법률」 — is almost certainly reachable through that index, and reaching it is what would restore both
the page and the comparison row.

---

## 4. Guards changed, and why each is narrower rather than looser

**The floor became membership.** `>= 25` is now an exact set comparison against a named absentee
list. Adding a dossier without a row fails; quietly dropping a row fails.

**The untraceable ratchet tightened, 16 → 15.** Scotland's row left the bucket. The remaining
fifteen are the intended case — states this platform compares without describing.

**The Wave 69 UK prohibition was narrowed to the rule it stood for.** It forbade a list of codes
including `GB-EAW`, on the reasoning that _"a row would have made the old test pass while asserting
something nobody established"_. When it was written, England and Wales had no researched policing
structure. It does now — two statutes read directly. Keeping the code on the list would have been
keeping the letter of a rule against its reason.

So the test now forbids what remains unresearched or is not a single system — `GB`, `UK` (three
systems, not one), `GB-ENG`, `GB-WLS` (neither England nor Wales is a legal system; the system is
the two together), and `GB-NIR` — and **asserts the rule directly**: a row for a UK legal system
exists only where that system publishes a law-enforcement page. The next person reaching for a code
is checked against the reason rather than against a list.

The row uses `GB-EW`, matching the `gb-ew` identifier this legal system already carries in
`JURISDICTIONS`. It is the platform's own code: England and Wales spans two ISO 3166-2 subdivisions
and has none of its own, because ISO enumerates territories and this is a legal system.

---

## 5. What would change it

- Reaching the Korean organic police law through the KLRI index restores South Korea's page and its
  row, and is the single highest-value follow-up from this wave.
- A reachable Greek government source would move the Greek row off a foreign government's report.
- Anything establishing how the PSNI is constituted — rather than what a constable's duty is — would
  let Northern Ireland out of the absentee list.
- Fetching Schedule 1 to the Police Act 1996 would let England and Wales state how many forces there
  are, which neither the page nor the row does today.
