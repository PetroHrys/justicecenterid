# Wave 95 — the Australian border, written entirely from statutes

Third border module, after Canada and the United States. Australia is the first one where **neither
agency publishes anything an automated request can read**, and the first written from statutes
alone.

---

## 1. A border whose agencies publish nothing

`abf.gov.au/about-us/what-we-do` and `homeaffairs.gov.au/about-us/what-we-do` both answer HTTP 200.

Each returns **over a megabyte of HTML containing about fifteen hundred characters of visible
text** — navigation, a language picker, an acknowledgement of country, and an empty "Page Content"
slot. No provisions, no description, nothing about what either body is.

That is a client-rendered site rather than a refusal, and it is the same shape Wave 90 declined
China on. The difference is that here the statutes were reachable.

### The fourth portal with a static route behind a rendered front

The Federal Register of Legislation serves an Angular shell at `/latest/text`: about eighty-seven
thousand characters of table of contents, and not one provision.

Embedded in that shell is a link to the document itself, as static HTML, inside the EPUB package:

```
/C2015A00040/2026-06-04/2026-06-04/text/original/epub/OEBPS/document_1/document_1.html
```

The pattern was confirmed on a second Act before being relied on. It joins:

| Portal                                          | Static route behind the shell |
| ----------------------------------------------- | ----------------------------- |
| Switzerland — fedlex                            | the filestore                 |
| Japan — e-Gov                                   | `/api/1/lawdata/`             |
| Ukraine — zakon.rada                            | `/print`                      |
| **Australia — Federal Register of Legislation** | **the EPUB package**          |

---

## 2. What the statutes show

### "There is an Australian Border Force **within** the Department."

That is section 3 of the Australian Border Force Act 2015, and the preposition is the finding.

| System        | What the border body _is_                           |
| ------------- | --------------------------------------------------- |
| Canada        | a **body corporate** with its own legal personality |
| United States | an **agency established in** a department           |
| Australia     | a **force within** the department itself            |

A reader who knows one of these will read the others wrongly. "Border agency" invites the picture
of a separate legal person, and Australia's Act says the opposite in seven words.

### One body holds what other systems divide

The same outline records that the Commissioner and the public servants in the Force _"are able to
exercise powers under the Customs Act 1901, the Migration Act 1958, the Maritime Powers Act 2013
and other Commonwealth laws"_.

Customs, immigration and the maritime domain, in one body's hands — where the United States divides
immigration across three agencies and gives the sea to a separate service, and Canada gives the
ground between the ports to its federal police.

### Two authorities directing the same workers

Section 9(2): the Commissioner has, _"under the Minister, the control of the operations of the
Australian Border Force"_. The outline of the same Act: the Secretary may give directions to
Immigration and Border Protection workers to do with **the administration and control of the
Department**.

Operations run to the Commissioner. Departmental administration runs to the Secretary. The workers
are the same workers. That is what "within the Department" costs, and a reader from a body-corporate
system would not expect it.

---

## 3. Biosecurity: the same question, answered in opposite directions

This is the sharpest contrast this platform holds on the subject, and it only exists because both
Acts were read.

**Canada.** The Canada Border Services Agency Act defines _program legislation_ — the body of law
the Agency administers — to include the agricultural and food-safety statutes. The body that checks
your passport also checks what you are carrying for pests and disease, **by its own Act**.

**Australia.** The Biosecurity Act 2015 runs entirely through two other portfolios. It defines
_"Agriculture Department"_ as _"the Department administered by the Agriculture Minister"_, and its
provisions speak throughout of the Agriculture Minister or the Health Minister, the Agriculture
Secretary or the Health Secretary, the Director of Biosecurity or the Director of Human
Biosecurity, and employees of the Agriculture Department or the Health Department.

**Neither the Border Force nor the Home Affairs portfolio appears in that scheme.**

Two Commonwealth systems, one question, opposite answers — both in writing. Neither is the natural
arrangement; both are choices.

---

## 4. A correction to the gate's own test

The border gate requires that a country's module describe its border **from more than one body's own
source**. The test implemented that by counting distinct **publishers**.

That measures the body only while the sources are agency pages, where publisher ≅ body. Australia's
two Acts come from **one** legislation register and are **two entirely different authorities** — one
of which runs through portfolios the border force has no part in.

The old count would have refused that while accepting two pages from a single department's website,
which is exactly the arrangement the condition exists to refuse.

So the key is now the **authority** rather than the host: a statute counts by its own title,
anything else by publisher. _"One agency's account of the whole border"_ still fails, which is the
rule the count was always standing in for. **The rule is unchanged; the proxy was wrong.**

This change was recorded in the Wave 63 decision marker alongside the country addition, because
loosening a gate to admit one's own work is exactly the move that marker exists to make visible.

---

## 5. Named as unread

- **Nothing either agency says about itself.** Both sites serve shells. No bot protection was
  bypassed.
- **The Customs Act 1901, the Migration Act 1958 and the Maritime Powers Act 2013.** They are named
  on the page _only_ because the Border Force Act names them as the source of the Force's powers.
  **What those powers are is not established.** This is the specific way the page could mislead
  while every sentence on it stayed true.
- **Who the Directors of Biosecurity and Human Biosecurity are.** Fixed by ss. 540 and 544, which
  fall outside the part of the document fetched. The page establishes the **portfolios**, not the
  **officeholders**.
- **The Australian Federal Police's role at the border, and any joint maritime command.**
- **The state and territory dimension.**

No figure appears anywhere. Nothing describes enforcement practice, detention, visa decisions, or
how any power is exercised against a person — deliberate and permanent, not a gap awaiting research.

---

## 6. What would change it

- Either agency serving its content to an automated request would let its own voice onto the page,
  and would probably settle the maritime question.
- Reading the Customs, Migration and Maritime Powers Acts through the same static route would turn
  three named statutes into three established sets of powers. **That route now works**, so this is
  the cheapest improvement available.
- Reaching ss. 540 and 544 of the Biosecurity Act would name the officeholders.
- Thirty dossiers still defer this module. Two routes are now proven for it: read the statute where
  the agency will not serve (Wave 94), and find the static document behind the rendered portal
  (this wave).
