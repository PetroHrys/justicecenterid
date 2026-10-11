# Wave 160 — official Czech statutes: enrolment, the General Inspection Act, and two reader defects

Wave 159 built a reader for statute editions in the official Collection of Laws, e-Sbírka. This
wave put it to use:

- it enrolled the Czech statutes that published pages depend on;
- it moved the General Inspection of Security Forces Act from an unofficial consolidation to its
  official edition;
- it re-read every claim resting on that Act and corrected the ones that said more than the Act does.

Everything here was read on 2026-10-10. Bodies were parsed in memory and dropped. Nothing in this
record or in the repository holds statute text beyond the short phrases the source notes already
quote.

---

## 1. The reader failed on first contact with the live service — two code defects, fixed

Wave 159's reader was proved against **synthetic** responses whose shapes were inferred from the
service. The first live read in this wave refused **every** real response. These were code
defects, not evidence limitations.

| Defect                   | What the reader assumed                      | What the service serves                                                                                                                                                                                                                                        | Effect on every live read     |
| ------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Version kinds            | three kinds: `AKTUALNI`, `MINULE`, `BUDOUCI` | eight kinds, as the publisher's own front end defines them: `AKTUALNI`, `AKTUALNI_NEUCINNE`, `AKTUALNI_CASTECNE_UCINNE`, `VYHLASENE`, `MINULE`, `MINULE_NEUCINNE`, `MINULE_CASTECNE_UCINNE`, `BUDOUCI`. Every one of the ten histories read lists `VYHLASENE`. | `history-shape` on every act  |
| A fragment's own address | equal to the edition                         | the edition plus its anchor in the document: `/sb/2011/341/2026-01-01#par_1-odst_2`, or a footnote's `#ppc_14:2`                                                                                                                                               | `wrong-edition` on every page |

**What the fix does:**

- **Version kinds.** The kinds are now a closed set of the publisher's eight. A kind outside it is
  still refused.
  - Only versions whose text has had legal effect, in whole or in part, are read as evidence:
    `AKTUALNI`, `AKTUALNI_CASTECNE_UCINNE`, `MINULE`, `MINULE_CASTECNE_UCINNE`.
  - A version not yet in effect (`BUDOUCI`, `AKTUALNI_NEUCINNE`) ends as `prospective-edition`.
  - A version that never had effect, or the promulgated text (`MINULE_NEUCINNE`, `VYHLASENE`), ends
    as `edition-without-effect`.
  - At most one version of the current kinds may be listed.
- **Fragment addresses.** An anchor is accepted only in the alphabet measured across 17,185 live
  fragments in ten acts (`[a-z0-9_:-]`, longest 33 characters), bounded at 64 characters.
- **Currency.** It now records the current version with its kind, `current=…@KIND`, rather than
  calling it "in force".
- **Processing version.** Bumped to `statute-fragments-2`. Version 1 never produced an accepted
  observation, so no baseline mixes the two.

**Proof:**

- The unit and integration fixtures now take their shapes from the live service: anchored fragment
  addresses, histories with the promulgated text and never-effective versions.
- Run against the Wave 159 reader, 18 of the unit tests fail.
- All seven enrolled statutes, and the three deferred ones, read successfully through the production
  transport.

## 2. Which statutes, and why

The candidates are the Czech statutes that published pages cite from e-Sbírka, plus the Criminal
Procedure Code, newly cited in this wave (§ 6). Costs were measured live, one observation each,
through the real transport. Bytes are decoded response bytes, summed over all requests.

| Source                         | Act, edition              | Cited by                                                  | Provisions read                     | Requests |   Bytes | Decision |
| ------------------------------ | ------------------------- | --------------------------------------------------------- | ----------------------------------- | -------: | ------: | -------- |
| `cz-zdravotni-sluzby-372-2011` | 372/2011, from 2026-07-01 | Czech forensics module; forensics guide                   | § 88                                |        5 | 2.67 MB | enrolled |
| `cz-policie-273-2008`          | 273/2008, from 2026-06-12 | Czech border module; border-structures row                | §§ 1, 4, 5, 6                       |        4 | 1.23 MB | enrolled |
| `cz-ochrana-hranic-191-2016`   | 191/2016, from 2025-10-01 | Czech border module; border-structures row                | §§ 2, 10, 11, 14                    |        3 | 0.35 MB | enrolled |
| `cz-pobyt-cizincu-326-1999`    | 326/1999, from 2026-06-12 | Czech border module; border-structures row                | §§ 1, 161, 163, 165                 |        6 | 4.51 MB | enrolled |
| `cz-celni-sprava-17-2012`      | 17/2012, from 2026-01-01  | Czech border module; border-structures row                | § 1                                 |        3 | 0.94 MB | enrolled |
| `cz-act-341-2011-consolidated` | 341/2011, from 2026-01-01 | two oversight institution pages; two guides; the timeline | §§ 1, 2, 10, 11, 23–27, 56, 69–72   |        3 | 1.01 MB | enrolled |
| `cz-trestni-rad-141-1961`      | 141/1961, from 2026-01-01 | investigative-body page; complaints-and-prosecution guide | §§ 12, 160, 161, 176                |        6 | 3.86 MB | enrolled |
| `cz-azyl-325-1999`             | 325/1999, from 2026-06-12 | Czech border module; border-structures row                | (one sentence: who decides asylum)  |        4 | 2.67 MB | deferred |
| `cz-veterinarni-166-1999`      | 166/1999, from 2026-01-01 | Czech border module; border-structures row                | (one sentence: veterinary checks)   |        5 | 5.21 MB | deferred |
| `cz-rostlinolekarska-326-2004` | 326/2004, from 2025-04-01 | Czech border module; border-structures row                | (one sentence: plant-health checks) |        4 | 2.42 MB | deferred |

**The seven enrolled carry central claims:**

- who performs judicial autopsies;
- what the police are and to whom they answer;
- who guards the borders;
- who runs border checks, refusals and expulsions;
- what the customs administration is;
- what the General Inspection is;
- who opens, investigates and takes to court a case against an officer.

**The three deferred each support one sentence about an agriculture or asylum body.** Together
they cost 13 requests and 10.3 MB a run, about 70% more bytes than the seven enrolled. They would
also take enrolment to 273, leaving one slot under the ceiling for the next module. They remain
cited, were read on 2026-10-10, and are checked by hand. They are not monitored.

## 3. Citation, observation and scope

**For every enrolled statute:**

- **Citation (`url`).** The e-Sbírka page for the fixed edition, `https://e-sbirka.gov.cz/sb/{year}/{number}/{date}`.
  That is where readers are sent.
- **Observation (`observationUrl`).** The same edition on the publisher's own document service,
  `https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/%2Fsb%2F{year}%2F{number}%2F{date}`. The
  surface audit proves it names exactly the cited edition.
- **Scope.** The claim-bearing provisions, plus anchors, which are phrases each claim rests on.
  Most anchors are the phrases the source note quotes. Each anchor was found in the live text
  (`scope-found`).
- **Identity.** The act and edition come from the address. They are checked against:
  - the detail's own edition and short citation;
  - the edition's presence in the act's history;
  - every fragment's ELI and address.
- **Acceptance.** Each statute was observed through the runner and accepted on its own, on
  2026-10-10, under `statute-fragments-2`. Fingerprints were identical across separate
  observations.

## 4. Currency: what is covered, and where it stops

**This is fixed-edition monitoring.** An unchanged fingerprint says the cited edition's text is
unchanged. It does not say that edition is still the law.

**What the currency digest does report:**

- a new version coming into force;
- a future version being listed or withdrawn, or its date changing.

**Future versions listed on 2026-10-10.** Each cited provision was compared with every future
version, through the reader's own selection:

| Statute  | Future versions listed                                          | Cited provisions in them                                                                                              |
| -------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 372/2011 | 2027-01-01, 2028-01-01                                          | § 88 identical in both                                                                                                |
| 273/2008 | 2027-07-01                                                      | §§ 1, 4–6 identical                                                                                                   |
| 191/2016 | none                                                            | —                                                                                                                     |
| 326/1999 | one with **no effective date set** (Acts 274/2021 and 173/2023) | identical, except § 163(2) gains a letter making the directorate the national ETIAS unit; no claim relies on § 163(2) |
| 17/2012  | 2027-01-01, 2027-07-01                                          | § 1 identical in both                                                                                                 |
| 341/2011 | 2027-01-01, 2027-07-01                                          | all fourteen provisions identical in both                                                                             |
| 141/1961 | 2027-01-01                                                      | §§ 12, 160, 161, 176 identical                                                                                        |

The source notes now say this. Two of them said less before:

- **Aliens Act (326/1999).** Its note said no later version was listed. The undated one is.
- **Customs Act (17/2012).** Its note compared only the 2027-01-01 version.

**What will happen.** On 1 January 2027, the editions of 341/2011, 17/2012, 372/2011 and 141/1961
pass out of force. Each will be reported as `currency-changed`, and its lease cannot renew until a
person moves the citation. That is the intended behaviour: the text is identical today, but a
person decides.

**What it cannot do:**

- see an amendment before the service lists it;
- tell whether another act limits a provision's effect;
- say when the undated Aliens Act version will take effect.

## 5. Capacity decision

| Measure          | Before | After                                                                 |
| ---------------- | -----: | --------------------------------------------------------------------- |
| Enrolled sources |    263 | 270                                                                   |
| Ceiling          |    275 | 275, **unchanged** (the guard is `< 275`, so 4 slots remain)          |
| Requests per run |      — | +30 (each of the seven is 3–6, bounded at 10)                         |
| Bytes per run    |      — | +14.6 MB decoded (largest single response 1.3 MB; the bound is 4 MiB) |
| Time per run     |      — | about +3 s                                                            |

**The ceiling was not raised, and no raise was needed.**

## 6. The General Inspection Act, re-read from its official edition

Every claim resting on the Act was re-read in edition `/sb/2011/341/2026-01-01`, and compared with
both future editions. The Criminal Procedure Code (141/1961) was read for the claims about
prosecution, which the Act itself does not make.

| Claim                                                                    | Provision                                       | Result                                                                                                                                                                                                  |
| ------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| an armed security force                                                  | § 1(1)                                          | confirmed; the quotation is now the Act's own words, "která je ozbrojeným bezpečnostním sborem". The old note put a nominative paraphrase in quotation marks.                                           |
| director appointed and removed by the prime minister, answerable to them | § 1(2)                                          | confirmed                                                                                                                                                                                               |
| separate budget chapter                                                  | § 1(4)                                          | confirmed                                                                                                                                                                                               |
| whose crimes it detects and checks                                       | § 2(1)                                          | **corrected**: the work-related condition applies only to employees of the Customs Administration and Prison Service, not to those of the police or the inspection                                      |
| whose crimes it investigates                                             | § 2(2)                                          | **corrected**: those officers and employees, but **not** its own members or staff                                                                                                                       |
| reliability tests; monitoring; recommendations                           | § 2(3)–(5)                                      | confirmed                                                                                                                                                                                               |
| restricting liberty; coercive means                                      | §§ 10–11, 23–27                                 | confirmed; adds the 24-hour limit on holding a person (§ 11(3))                                                                                                                                         |
| an alert, not a complaint procedure; 30 days                             | § 56                                            | **corrected**: the 30-day notice of measures is owed **only if the person asks**. Added § 56(3): a person affected by the inspection's own staff may ask a superior to review how an alert was handled. |
| "the státní zástupce decides the prosecution question"                   | —                                               | **not in the Act**. It now rests on the Criminal Procedure Code, § 176(1): the state prosecutor files the indictment.                                                                                   |
| its own members' offences are investigated by the state prosecutor       | § 72 (as enacted), Code § 161(4)                | confirmed; now cited to the Code as it stands                                                                                                                                                           |
| it opens officers' criminal prosecutions (timeline)                      | § 72 points 1 and 12; Code § 12(2)(b), § 160(1) | confirmed: the Act made it the police authority for those offences, and that authority opens the prosecution                                                                                            |
| took over the predecessor's staff, property and proceedings              | "§§ 68–70"                                      | **corrected to §§ 69–71**: § 68 concerns the provisional director; the proceedings pass under § 71(2)–(3); its police officers passed unless either side declined (§ 69(4))                             |
| date                                                                     | —                                               | `publishedOn` is now the Collection's promulgation date, 2011-11-23, as for every other e-Sbírka record. The timeline keeps 6 November 2011, the date the Act bears ("ze dne 6. listopadu 2011").       |

**Consumers corrected.** `updatedOn` was moved to 2026-10-10 on the three records whose text or
sources changed. `factsVerifiedOn` was not moved: those pages rest on other countries' sources
that were not re-read.

- **Independent police investigative body page:**
  - It said Norway and Czechia are both "required to turn away matters that disclose no criminal
    offence". The Act requires the inspection to **accept** an alert. Only Norway's body has a
    duty to reject; Czechia's Act gives the public a route about another force's officer only for
    criminal conduct.
  - It said the predecessor was "judged too close to the police", which nothing read here
    establishes, and that the Act moved "the whole staff and budget". It now says what §§ 69–71
    transfer.
  - It said "It does not prosecute — the state prosecutor decides that". It now says the inspection
    can open an officer's criminal prosecution but does not take a case to court, because the state
    prosecutor files the indictment. The Criminal Procedure Code is cited.
- **Independent police complaints body page.** "Its Act provides for none" now reads "provides none
  for the forces it investigates", because § 56 does reach the inspection's own staff.
- **Complaints-and-prosecution guide.** It cites the Criminal Procedure Code for "the state
  prosecutor in Czechia", which that guide already said.

**Re-read and unchanged:**

- the complaints body's Czech example;
- the independent-body page's statement about appointment and budget;
- the guide's statements on alert asymmetry and on the absence of complaints;
- the jurisdiction guide's "competence by suspect";
- the timeline entry.

## 7. What remains

- **`cz-crisis-management-acts`** (public safety) is still cited from the commercial consolidation,
  named in its note as a secondary publisher. It is outside this brief's forensic and border scope.
  It was not re-read.
- **The first scheduled observation** of the seven will come from the next weekly run that includes
  this branch. None exists yet.
- **The three deferred statutes** are checked by hand only.
