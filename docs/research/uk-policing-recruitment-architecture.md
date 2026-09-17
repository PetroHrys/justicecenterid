# The United Kingdom in this platform's data model

**INTERNAL. NOT PUBLISHED.** Decided in Wave 41 (2026-09-13).

---

## 1. The gap, as Wave 40 recorded it

Four entities carry a `GB` or `GB-SCT` country code and have no country page to link them:
Police Scotland, British Transport Police, the National Crime Agency, and The National Archives.
Wave 40's discovery audit found them with fewer cross-family inbound links than every other
entity and recorded the cause: _there is no United Kingdom dossier_.

It also said the right fix was a research wave rather than more links. This is that decision.

## 2. Three options, and why two were rejected

### Rejected: a United Kingdom country dossier

`REQUIRED_PUBLISHED_MODULES` requires six published modules before a dossier may exist:
justice-system, law-enforcement, courts, prosecution, investigations, sources.

The United Kingdom has **three legal systems**. "Courts in the United Kingdom" as a single
module would flatten England and Wales, Scotland and Northern Ireland into one court system —
precisely the error this platform exists to prevent, committed on its own front page for a
state it had chosen to cover. Publishing five modules to unlock the sixth would be building a
dossier for a route rather than for a reader.

A UK dossier is a multi-wave research job. It is not a Wave 41 sub-task, and doing it badly
would be worse than the gap.

### Rejected (for now): jurisdiction records without a rendering surface

`JurisdictionRecord` is the semantically correct home. It already models exactly what the UK
needs — `countryCode`, `level`, `policingScope` per constituent — and 81 records exist across
32 countries.

But jurisdictions render **only** on country hub pages. Adding `gb`, `gb-ews`, `gb-sct` and
`gb-nir` records with no UK dossier would create four records that nothing displays. Wave 15
found `relatedInstitutions` carried on 58 guides, validated, cross-checked, and rendered
nowhere — dead data that looked like coverage. Repeating that deliberately would be worse than
repeating it by accident.

**They should be added the same day a UK dossier exists, and not before.**

### Chosen: one guide that owns the scope question

`/law-enforcement/what-uk-police-requirements-usually-means`.

It uses machinery that already exists, gives the four UK entities a home in the corpus, and
answers the question a reader actually arrives with — which is not "model the UK" but "does
this rule apply to me".

## 3. What the guide establishes, and what it refuses to

**Established, from official pages read on 2026-09-13:**

- England and Wales are policed by 43 separate territorial forces under national criteria that
  each force may add to.
- Those national criteria — age 17 to apply and 18 to be appointed, right to work, three-year
  residency for vetting, Level 3 minimum, no degree needed — **do not mention Scotland or
  Northern Ireland anywhere**.
- Police Scotland runs its own recruitment and requires three years' UK residency.
- The Northern Ireland Policing Board directs applicants to a dedicated PSNI recruitment site,
  and holds a statutory duty to assess how far the police is representative of the community —
  a governance arrangement with no counterpart in the other two systems.

**Refused:**

- **Any eligibility requirement for Scotland or Northern Ireland.** Police Scotland publishes
  them across pages that serve navigation and rejection criteria rather than the eligibility
  list; `psni.police.uk` returns HTTP 403 to every path tried. Neither could be
  content-confirmed.
- **Any comparison of the three systems.** A comparison needs all three sides. One could be
  read. Assembling the other two from what is generally believed about British policing would
  be exactly the failure the page exists to name, committed by the page itself.

A guard asserts that no requirement is stated for either system, so the gap cannot be quietly
filled later.

## 4. Canonical ownership

| Intent                                                | Canonical owner                                              |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| "Does a UK-wide police requirement exist?"            | `/law-enforcement/what-uk-police-requirements-usually-means` |
| "How do I join the police in England and Wales?"      | `/law-enforcement/police-recruitment-in-england-and-wales`   |
| "How do entry requirements differ between countries?" | `/law-enforcement/police-entry-requirements-across-systems`  |
| Police Scotland as an organisation                    | `/police-organisations/police-scotland`                      |

The scope page links to the England-and-Wales page and is linked from it, so neither can be
read as the other.

## 5. What would change this decision

A United Kingdom dossier becomes the right build when **all three constituent systems can be
sourced to publication standard on courts, prosecution and investigations** — not when the
recruitment pages become readable. Until then the three-system fact is better carried by a page
that says so than by a dossier that implies one system.
