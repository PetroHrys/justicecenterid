# Wave 154 — Czechia's border from the official law, and Denmark's forensics in three strands

Two candidates marked **DEEPEN** in the Wave 141 matrix were taken further, and both now publish.

- **Czechia's border** needed an official route to its legislation, because every statute had been
  read only in an unofficial consolidation.
- **Denmark's forensics** needed the national crime-scene centre's scope from first-party evidence,
  with crime-scene work, laboratory work and forensic medicine kept apart.

Switzerland stays deferred. Nothing in this programme produced new evidence about it, and no new
search was made: the Wave 141 reading of a federal framework covering DNA analysis only still
stands.

---

## 1. Czechia: the official route, and only that

**The route.** Wave 151 found how the official Collection of Laws, e-Sbírka, serves its text. Its
pages are assembled in the browser from a document service on the same host, and that service
answers without credentials. Every Czech statute on this page was read there, in its current
version. Where the service lists a later version, the provisions relied on were compared with it.

| Act                              | Version read (in force)   | Provisions                                    | Next version | Same text |
| -------------------------------- | ------------------------- | --------------------------------------------- | ------------ | --------- |
| 191/2016 State Border Protection | from 1 Oct 2025           | ss 2(1)(a), 2(2), 10(1), 11(1), 14(1)         | none listed  | —         |
| 273/2008 Police                  | 12 Jun 2026 – 30 Jun 2027 | ss 1, 4(2), 5(1), 6(1)–(2)                    | 1 Jul 2027   | **yes**   |
| 326/1999 Residence of Foreigners | from 12 Jun 2026          | ss 1(1), 161(1), 163(1)(l)(n)(x), 163(3), 165 | none listed  | —         |
| 17/2012 Customs Administration   | 1 Jan – 31 Dec 2026       | ss 1(1), 1(3)                                 | 1 Jan 2027   | **yes**   |
| 325/1999 Asylum                  | from 12 Jun 2026          | ss 1(d), 27(4)                                | none listed  | —         |
| 166/1999 Veterinary Care         | from 1 Jan 2026           | ss 32(1), 47(1), 47(4), 48(1)(j), 49(1)(o)    | none listed  | —         |
| 326/2004 Plant Health            | from 1 Apr 2025           | ss 4(1), 21(1), 25(1)                         | none listed  | —         |

**No archive page, and no unofficial consolidation.** The earlier attempt had found police and
Interior Ministry pages that were archive copies marked "nemusí být aktuální". None is cited. Two
bodies are also described from current pages of their own:

- the **alien police directorate's About page**, reached through the current police site's
  navigation and carrying no archive notice;
- the **customs administration's own page**.

A test fails if any source on the page sits on the unofficial consolidation's host or on an archive
host.

**What the law says.** There is no border body.

- **The police.** They protect the external border ("Ochranu vnějších hranic zajišťuje policie"),
  and within them the alien police directorate carries out border checks, refuses entry and decides
  administrative expulsion.
- **Where the external border is.** A border crossing point is a "prostor na mezinárodním letišti",
  and the customs administration says that in customs terms Czechia has only internal borders apart
  from its international airports. The row therefore answers **absent** for "between ports" and for
  "maritime", and says why.
- **Customs.** An armed administration under the finance ministry.
- **Residence and protection.** The Interior Ministry decides residence permits and international
  protection, including in the border procedure.
- **Animal and plant health.** The State Veterinary Administration and the agriculture testing
  institute.

**What is not established.**

- Whether the government has temporarily reintroduced internal-border protection on any day.
- Which security tasks customs performs.
- The ministry the plant-health institute answers to.
- Frontex.

## 2. Denmark: three functions, three places

**Crime scene: the police.** The police's own page on crime-scene technicians says they "er en del
af Nationalt Kriminalteknisk Center (NKC) under National enhed for Særlig Kriminalitet (NSK)". It
says the districts may call on them in very serious cases, and that the traces they collect "efterfølgende undersøges og
analyseres". **It does not say by whom.** No page of the centre's own was found, either through
the police site's navigation or in its sitemap. So the module does not attribute any laboratory work
to the centre, and a test fails if a claim paragraph does. The unit the centre belongs to lists
"digital og fysisk kriminalteknik på gerningssteder" among its support for every district.

**Laboratory: a university department.** The University of Copenhagen's Department of Forensic
Medicine says, on its About page, that:

- its Section of Forensic Genetics "serves as the national laboratory for DNA analyses in criminal,
  paternity and family reunion cases commissioned by the police";
- its Section of Forensic Chemistry carries out toxicological analyses and tests materials for
  drugs.

The earlier decline had read the department's **front page**, which states no national role. The
About page states one and names the police. **That is the materially new first-party evidence.**

**Forensic medicine: three universities, decided by the police.** The Danish Patient Safety
Authority states that "Det er politiet, der bestemmer, om der skal udføres en retslægelig
obduktion". It also states that forensic autopsies are performed at one of the three institutes, at
the universities of Southern Denmark, Aarhus and Copenhagen.

**The Health Act is not cited.** The 2025 consolidation found on Retsinformation carries an end
date of 3 October 2026. A bounded check of the service's change feed for 1–5 October was made at
its stated rate of one call per 10 seconds, after it answered HTTP 429 to a faster pair. It listed
62 consolidated acts. The only Health Act entry was LBK 275/2025 itself, whose metadata changed on
3 October; no new consolidation of the Act appeared. Finding the consolidation now in force would have
meant crawling the legal-data service, which this programme does not do. So forensic autopsy rests
on the authority's page and the department's page, and the module's uncertainty says why.

> **Correction, Wave 161 (2026-10-10).** The "end date" was misread. The legislation service still
> marks LBK 275/2025 valid, and its own timeline lists it as the Act's current consolidation. The
> date is the day the record last changed: every valid record sampled carried the date of its own
> latest change in the service's change feed, while a consolidation marked historic carried its
> real end. The Act is now cited for §§ 184–186 (`wave-161-denmark-health-act.md`). The paragraph
> above is left as it was written.

**The lesson that kept Denmark out still holds.** The page does not present one university's
institute as Denmark's forensic system. It names the three institutes, puts the crime scene with
the police, and keeps every function in its own paragraph with its own source. The Wave 118 tests
that pinned the old decline were superseded with that lesson kept; Switzerland's half is unchanged.

## 3. Monitoring, and the ceiling decision

Four pages were enrolled. Each was observed alone, its evidence region found, and then accepted
alone:

| Source                       | Accepted fingerprint |
| ---------------------------- | -------------------- |
| `cz-celnisprava-o-nas`       | `aacdd872a38f2518`   |
| `cz-rscp-o-nas`              | `4cf01ffac90d27f9`   |
| `dk-politi-kriminaltekniker` | `bf9a23c9d88aec36`   |
| `dk-ku-retsmedicin-about`    | `5d6c5edab020b3d2`   |

**The ceiling.** The enrolment guard in `wave87-monitoring-membership.test.ts` had held the
enrolled set below 260 since Wave 87, as a prompt for a recorded decision. This programme enrolled
two first-party pages for each newly published module:

- **Belgium, border:** 2 pages.
- **Czechia, forensics:** 2 pages.
- **Czechia, border:** 2 pages.
- **Denmark, forensics:** 2 pages.

That takes the set from 255 to 263.

**The decision.** The ceiling moves to 275, and the decision is recorded in the test itself. The
statutes these modules cite were deliberately not enrolled.

## 4. What a reader gains

- **`/countries/czechia/border-and-customs`**: a new page, with a new row in the border comparison.
- **`/countries/denmark/forensics`**: a new page.
- **The Czech and Danish dossiers** narrow their "not researched" lines to what is still not
  researched.
