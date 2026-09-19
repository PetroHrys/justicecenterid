# Wave 99 — the three Australian Acts, read; and the category error they prevent

Wave 95 named the Customs Act 1901, the Migration Act 1958 and the Maritime Powers Act 2013 as the
source of the Australian Border Force's powers, and said plainly that **none had been read**. That
was the largest named gap on the page and the cheapest to close, because the route already worked.

All three are now read. **What they show is not what a reader would guess.**

---

## 1. The route, derived rather than guessed

| Act                      | Register id   | Current compilation | Dated           |
| ------------------------ | ------------- | ------------------- | --------------- |
| Customs Act 1901         | `C1901A00006` | `C2026C00378`       | 27 August 2026  |
| Migration Act 1958       | `C1958A00062` | `C2026C00232`       | 4 June 2026     |
| Maritime Powers Act 2013 | `C2013A00015` | `C2025C00632`       | 8 November 2025 |

Each register id came from the Register's **own OData index**
(`api.prod.legislation.gov.au/v1/titles?$filter=contains(name,'…')`), not from a guess. The
documented `titles/search` endpoint answers HTTP 400 to every query shape tried; the `$filter` form
serves.

Each static document link was then taken **from the publisher's own shell**, never constructed:

```
/C2013A00015/2025-11-08/2025-11-08/text/original/epub/OEBPS/document_1/document_1.html
```

`/latest/text` serves an Angular shell — a table of contents and no provisions — so a citation
pointing there could not support the quotation beside it. And `/latest` is a moving target: a
citation that says "the latest compilation" is a citation to a different document next month. Every
record names the compilation identifier **and** its date, and every URL carries the dated path.

---

## 2. None of the three defines its actor as the Border Force

This is the finding, and it is the opposite of the convenient assumption.

### Maritime Powers Act 2013, s. 104(1)

> Each of the following is a **maritime officer**: (a) a member of the Australian Defence Force;
> (b) an officer of Customs (within the meaning of the Customs Act 1901); (c) a member or special
> member of the Australian Federal Police; (d) a person appointed as a maritime officer by the
> Minister.

**The Australian Border Force is not on that list.** Its connection runs through limb (b).

### Customs Act 1901 — "officer of Customs"

> (a) the Secretary of the Department; or (b) **the Australian Border Force Commissioner**
> (including in his or her capacity as the Comptroller-General of Customs); or (c) **an APS employee
> in the Department**; or (d) a person authorised under subsection (1B) …; or (e) a person who …
> holds … an office or position specified under subsection (1C)

The Commissioner is named expressly. The general class is **departmental**, not Force membership —
it includes departmental staff who are not in the Force, so the two categories are **not
co-extensive**.

### Migration Act 1958, s. 5(1) — "officer"

> (a) an officer of the Department …; or (b) a person who is an officer for the purposes of the
> Customs Act 1901 …; or (c) a person who is a protective service officer for the purposes of the
> Australian Federal Police Act 1979 …

Each limb carries "other than … specified by the Minister in writing" — a **ministerial power to
exclude named people from the category.**

### Why this matters

The Force's own Act says its Commissioner and its public servants _are able to exercise powers
under_ these laws. The laws draw departmental, office-based and cross-agency categories. **The sets
overlap and are not the same.**

A page that wrote "Border Force officers are maritime officers" would be asserting something no
statute says — and would have been easy to write, because the ABF Act names the three statutes in
one breath.

---

## 3. Two further limits the Acts impose on themselves

**An appointment is not a blank cheque.** Section 104(2)–(3) lets the Minister appoint a maritime
officer "in relation to … a specified law" or a specified international agreement, subject to
conditions, and the appointment "**may limit the exercise of powers** by the person as a maritime
officer". So even inside one category the powers are not uniform.

**Clearance may be performed by a system.** The Migration Act defines a "clearance authority" as
"(a) a clearance officer; or (b) **an authorised system**". The statute contemplates immigration
clearance carried out by an automated system as well as by a person. What that system is, how it is
authorised and how it operates were **not researched** and are not described.

---

## 4. A trap recorded for the next reader

The Migration Act defines "officer" **more than once**. A search for the phrase finds, first, a
definition for _Environment Protection and Biodiversity Conservation Act_ purposes — a different
category entirely. Taking the first match would have put an environment-officer definition on a
border page.

That is recorded in the source note because the next person reading this Act will hit it too.

---

## 5. What changed on the page, and what did not

**Removed:** the admission that the three Acts were unread.

**Kept, and this is the point:** the page still does not say what any power _is_. Reading a statute
establishes **who may act**. It does not establish what the power does, whether a particular person
is authorised under s. 4(1)(d)/(f) or s. 104(1)(d), or what happens in practice. The Wave 95 guard
that held the old admission was **superseded deliberately** rather than deleted, and now holds the
half that survives — because deleting it would have removed the only thing standing between "we have
read the statute" and "we may therefore describe enforcement".

Still unread: the powers in Parts 2–6 of the Maritime Powers Act; the operative provisions of the
Customs and Migration Acts; the authorised system; who holds any individual authorisation.

---

## 6. What would change it

- Reading the operative Parts would let the page say what a power is — a much larger and more
  safety-sensitive undertaking than reading a definition, and one that needs its own gate.
- Establishing what an "authorised system" is under the Migration Act would be the single most
  interesting follow-up: a statutory category for a machine performing immigration clearance.
- The same OData-index-then-static-EPUB route now works for any Commonwealth Act, so the next
  Australian statute costs one command.
