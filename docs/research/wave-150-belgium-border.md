# Wave 150 — Belgium's border and customs, published from law

Wave 141 marked Belgium's border module **READY, HELD**. That label was a claim about evidence read
on an earlier day, so this wave verified it again before publishing anything.

---

## 1. What was verified, on 2026-10-10

Every source the module cites was read again through the monitor's own transport. Since Wave 148,
that transport decodes the legislation service's ISO-8859-1 pages as their declared encoding. Every
quotation and every anchor, accents included, was matched against the decoded text, not against an
accent-free fragment.

| Body or rule                               | Source                                                      | What it supports                                                                                |
| ------------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Federal police: integrated two-level force | `be-police-law-1998` (art. 3; art. 97)                      | the integrated police, and the sea under the interior minister and governor                     |
| Federal police: border control             | `be-ar-2006-police-federale` (art. 8 2°)                    | border control and navigation police as federal-police missions                                 |
| Police functions                           | `be-loi-fonction-police-1992` (art. 16bis)                  | maritime and navigation-police tasks, and the police duty toward the rules on foreigners        |
| Customs administration                     | `be-lgda-1977` (art. 1, 1°), `be-finances-douanes-missions` | which administration the law means by "customs", and its own statement of its missions          |
| Immigration Office                         | `be-loi-etrangers-1980`, `be-dofi-about`                    | that border-control authorities may decide some refusals themselves, and the Office's own remit |
| Refusal of entry                           | `be-dofi-refusal-entry`                                     | the legal basis the Office gives: Schengen Borders Code art. 14 and chapter II of the 1980 Act  |
| Food and veterinary controls               | `be-afsca-pays-tiers`                                       | the food-safety agency as the authority for third-country imports                               |
| The Schengen frame                         | `eu-sbc-2016-399-consolidated`                              | the Union rule each national body applies                                                       |

Two Wave 150 sources are monitored: `be-loi-etrangers-1980` and `be-dofi-about`. Each was observed
alone, its evidence region found, and then accepted alone:

| Source                  | Version                    | Accepted fingerprint |
| ----------------------- | -------------------------- | -------------------- |
| `be-loi-etrangers-1980` | `html-text-2+windows-1252` | `d5abca938af9ffeb`   |
| `be-dofi-about`         | `html-text-2`              | `3356bdffc3f073dd`   |

Neither is a migration, because neither had a baseline before the decoder change. The Wave 149
record test now separates the two cases: a migration is a legacy-encoded entry that superseded an
`html-text-2` state, and a legacy-encoded entry with no history must have been accepted on or after
the decoder change.

## 2. What is still not known, and how the page says so

- **The federal police portal still refuses.** On 2026-10-10 a status-only request to its root and
  to its French root returned **HTTP 403**. Its description of itself was not read, so the module
  describes the police from the texts that constitute it and says so. **The refusal is not an
  absence**: the page says nothing about the federal police lacking any function.
- **Who holds the land border between crossing points is not established.** The decree gives the
  federal police border control, but nothing read says who patrols the internal Schengen frontier
  between crossings, or whether anyone does as a distinct task. The comparison row answers
  **NOT RESEARCHED to a conclusion**, cites nothing for that cell, and a test holds it there.

## 3. Gate and comparison

Belgium meets the border gate (`tests/content/wave73-border-gate.test.ts`): each body that holds a
border function is read from its own source, and the open question is stated as open.

- **Row and absentee change together.** Belgium left the declared absentee list in the same change
  that added its comparison row. A test fails if Belgium is absent from the list without a row.
- **One absentee remains: France.** Its reason now says what is true of all three of its hosts:
  each refused an automated request at its own root.

## 4. What changed for a reader

- **A new page:** `/countries/belgium/border-and-customs`.
- **A new comparison row:** `/comparisons/who-guards-the-border` gains a row for Belgium.
- **The Belgium dossier** names the module and states the two open points above.
