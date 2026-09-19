# Wave 101 — South Korea restored, on the organic law Wave 93 could not reach

Wave 93 withdrew three claims from the South Korean law-enforcement page — that the Korean National
Police Agency exists, that it sits under a named ministry, and that a 2021 reform created an
autonomous-police system — because the page cited **only the Constitution**, which establishes none
of them and does not mention the agency.

**Two of the three come back. One deliberately does not.**

---

## 1. Finding the Act was the work

Every obvious route is a client-rendered application.

| Route                                                                                   | Result                                                    |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `law.go.kr` English search, correct parameters (`menuId`, `section`, `query`)           | HTTP 200, **"LAW 0 Result"**                              |
| `law.go.kr` canonical Korean permalink `/법령/국가경찰과자치경찰의조직및운영에관한법률` | HTTP 200, **1.3 KB shell**, 27 characters of visible text |
| `law.go.kr` ministry browse                                                             | serves, but lists only 12 ministries — no police agency   |
| KLRI `lawTotalSearch.do`                                                                | **HTTP 500**                                              |
| KLRI `lawNameList.do?searchValue=…`                                                     | serves, but `searchValue` does not filter                 |
| **KLRI browsable index, paged**                                                         | **serves plain HTML with `hseq` identifiers**             |

The index is ordered by **Korean** title — 3,059 statutes over 306 pages — so scanning for an
English name would mean hundreds of requests to a public service.

**A bounded binary search over the publisher's own ordering found it in six requests.**

```
page 153  '서울특별시행정특례에관한법률시행령' .. '석유 및 석유대체연료 사업법'
page  76  '기술자료 제공 요구·유용행위 심사지침' .. '기업도시개발 특별법 시행령'
page  38  '관세사법' .. '광융합기술 개발 및 기반조성 지원에 관한 법률'
page  57  '국악진흥법' .. '국유재산특례제한법'
page  47  '국가재정법' .. '국가채권 관리법'
page  42  '교통안전법 시행령' .. '국가공간정보 기본법'
FOUND  hseq=73561  국가경찰과 자치경찰의 조직 및 운영에 관한 법률
```

The statute view is itself a shell; the text is served by its content iframe,
`lawViewContent.do?hseq=73561&lang=ENG` — 50,541 characters. That is the fifth portal in this
programme found to have a static document behind a rendered front.

---

## 2. Legal currency, and a translation that disclaims itself

**Act on the Organization and Operation of National Police and Autonomous Police**
(국가경찰과 자치경찰의 조직 및 운영에 관한 법률). Competent body: 경찰청, the National Police Agency.

- **Act No. 20727, Jan. 31, 2025**
- **Wholly Amended by Act No. 17689, Dec. 22, 2020**
- Amended by Act No. 17990 (Mar. 30, 2021), Act No. 19023 (Nov. 15, 2022), Act No. 20727 (Jan. 31, 2025)

The publisher states:

> Translations provided here are for reference only, and **are neither official nor legally
> effective**.

So the **Korean text governs**, and the record is cited for what the Act constitutes rather than as
the authentic instrument — the same discipline the EU consolidated texts get.

---

## 3. What the Act establishes

| Chapter | Body                                        |
| ------- | ------------------------------------------- |
| II      | Korean National Police Commission           |
| III     | Korean National Police Agency               |
| IV      | **Committee** on City/Do Autonomous Police  |
| V       | City/Do police agencies and police stations |

- **Art. 12** — the "National Police Agency shall be established **under the control of the
  Minister** … to administer affairs concerning public security".
- **Art. 7** — the "Korean National Police Commission shall be established **in the Ministry** … to
  deliberate and resolve on matters concerning national police administration", of seven members
  including one chairperson.
- **Art. 13**, headed _"Agencies taking partial charge of police duties in regional areas"_ — a
  Special Metropolitan City, Metropolitan City, Do or Special Self-Governing Province "shall have a
  City/Do police agency, and police stations shall be established under the authority of the
  commissioner of the City/Do police agency".

### The distinction the whole wave turns on

The Act's title names national police and autonomous police together, which invites reading it as
two sets of officers. **On the provisions read it is not.** What exists regionally is a City/Do
police _agency_ — an agency taking partial charge of police duties — and, separately, a _Committee_
on City/Do Autonomous Police.

**A committee that deliberates is not a force that polices.** Whether the arrangement amounts to
more than administrative decentralisation is a question the provisions read do not settle, and the
page does not answer it.

---

## 4. What stays withdrawn, and why that matters

**The date.** The Act records that it was wholly amended by Act No. 17689 of **22 December 2020**,
and nothing read gives that amendment's **commencement date**. Saying "the 2021 reform" would repeat,
in a smaller way, exactly what Wave 93 withdrew: a plausible claim resting on a document that does
not carry it. A guard now forbids the shorthand.

**The ministry's English name.** The one translation read renders the same ministry as **"Minister
of Public Administration and Security" four times** and **"Minister of the Interior and Safety" five
times**. The page names the office and does not choose a rendering — the inconsistency is recorded
rather than resolved.

Still unread: what any of these bodies actually does; the force's own account of itself
(`police.go.kr` answers an automated request with a non-terminating redirect loop, and no bot
protection was bypassed); municipal police; any gendarmerie-type body.

---

## 5. The comparison row, restored under the gate

South Korea was a **named absentee** in Wave 93, and that list existed precisely so this could
happen: it recorded what would bring a jurisdiction back. The row now rests on a source the dossier
itself publishes, which is what the comparison gate requires.

`subNationalForces` is **`different-function`**, not `present`. `present` would assert separate
sub-national forces; the Act creates agencies of the police and a committee. That single value is
where the carefulness of the row lives.

The row's asymmetry note carries the translation caveat and the refusal to date the arrangement, so
a reader meeting the comparison first is told the same things as a reader meeting the page first.

**Northern Ireland remains the only named absentee**, on unchanged grounds.

---

## 6. What would change it

- The commencement date of Act No. 17689 would let the reorganisation be dated. It is the single
  cheapest addition available.
- The Korean text of Art. 12 and Art. 7 would settle the ministry's name, which the English
  translation does not.
- Reading the operative chapters would establish what these bodies do, as distinct from what they
  are — a larger undertaking, and one this page deliberately has not begun.
- `police.go.kr` serving an automated request would let the force speak for itself for the first
  time.
