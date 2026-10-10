# Wave 161 — the Danish Health Act: which text applies to forensic autopsy

Wave 154 left the Health Act (sundhedsloven) uncited. Its 2025 consolidation, LBK 275/2025,
showed an end date of 3 October 2026, and no successor was found. This wave settled the question
from the legislation service's own navigation. It did not crawl the service.

The service allows one call per 10 seconds, and every request kept to that. Thirty-one requests
were made in all:

- 5 metadata reads;
- 1 version timeline;
- 17 amending acts;
- 6 rechecks of the broad amending acts;
- the service's own front-end bundle, read once to learn which route its pages use;
- 1 request that returned the application shell.

None was refused. Nothing fetched is in the repository.

## 1. The end date was a misreading

The XML record gives every document a `StartDate`, an `EndDate` and a `Status`. Sampling them on
2026-10-10 showed what the `EndDate` means:

| Document                                          | Status   | EndDate    | Its latest entry in the service's change feed |
| ------------------------------------------------- | -------- | ---------- | --------------------------------------------- |
| LBK 248/2023, an earlier Health Act consolidation | Historic | 2024-03-14 | —                                             |
| LOV 1715/2016, an unrelated act                   | Valid    | 2026-10-01 | metadata changed 2026-10-01                   |
| LBK 842/2026, published 30 September 2026         | Valid    | 2026-10-03 | new 2026-10-01; metadata changed 2026-10-03   |
| LBK 849/2026, published 2 October 2026            | Valid    | 2026-10-03 | new 2026-10-03                                |
| **LBK 275/2025, the Health Act**                  | Valid    | 2026-10-03 | metadata changed 2026-10-03                   |

**What the table shows:**

- On a document marked **valid**, `EndDate` is the date its record last changed. Two consolidations
  published days earlier carry the same date as the Health Act.
- On a document marked **historic**, `EndDate` is the real end of that version.

The Health Act's consolidation is marked valid. So the 3 October date never meant that it expired.

## 2. The applicable text

The service's own page for the consolidation draws its version timeline from
`api/document/{id}/timeline`. For LBK 275/2025, that timeline lists 180 items.

**The consolidation.** LBK 275/2025 is flagged as the **current document** and is valid. No
later consolidation of the Act exists.

**Seventeen amending acts are listed after it, all valid.** They date from 30 December 2024 to 29
December 2025:

- LOV 1671/2024;
- LOV 404, 405, 406, 438, 503, 504, 716, 717, 718, 719, 1648 and 1760–1764 of 2025.

None is from 2026.

**Each was read for the autopsy sections:**

- **Direct references.** No act mentions "retslægelig obduktion" or refers to §§ 184–186.
- **Blanket renames.** The six broad acts (716, 717, 719, 1648, 1760 and 1761) were reread for
  "Overalt i loven" clauses, which rename a term throughout an act without citing a section. They
  rename regions and agencies only (for example, Sundhedsdatastyrelsen becomes Digital Sundhed
  Danmark). Nothing in §§ 184–186 is renamed.

**So the applicable text of §§ 184–186 is LBK 275/2025's.** The page does not present the Act as
having expired, and it does not infer anything from the end date.

## 3. The provisions

| Provision | What it says                                                                                                                                                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| § 184(1)  | A forensic autopsy shall be performed where:<br>• the death is due to a criminal act, or that cannot be ruled out with sufficient certainty;<br>• the manner of death has not otherwise been established; or<br>• the cause has not been established and further forensic examination is needed for police reasons. |
| § 184(2)  | The minister may require forensic autopsy for particular groups of deaths.                                                                                                                                                                                                                                          |
| § 185(1)  | "Bestemmelse om retslægelig obduktion træffes af politiet. Obduktionen udføres af en sagkyndig læge, der udpeges af indenrigs- og sundhedsministeren."                                                                                                                                                              |
| § 185(2)  | The next of kin are told beforehand where circumstances allow, and told of the route to a court.                                                                                                                                                                                                                    |
| § 186     | If the next of kin object, the police must bring the decision before a court within 24 hours. In the § 184(1) cases, the autopsy may go ahead before the court rules where the purpose would otherwise be lost.                                                                                                     |

**Commencement.** Part XIII (ligsyn og obduktion) took effect on the day after the 2005 Act
(LOV 546/2005) was published in the Lovtidende (§ 277(3)). The rest of the Act took effect on
1 January 2007.

## 4. What changed on the site

- **New source.** `dk-sundhedsloven-lbk-275-2025` (§§ 184–186) records the currency finding and
  what the 3 October date is.
- **Denmark forensics page.** The forensic-medicine paragraph adds the Act's own words for the
  police decision, the expert doctor the minister designates, and the court route. Its sources add
  the Act beside the Patient Safety Authority's page, which the Act now corroborates.
- **Uncertainty.** "The Health Act is not cited … end date of 3 October 2026" is replaced by what
  is true: the Act is read in its current consolidation, later amendments are not consolidated, and
  each was checked.
- **Earlier records.** The Wave 154 and Wave 155 records keep their wording, with dated corrections.

**Not enrolled in monitoring.** The citation page is assembled in the browser, and the monitor has
no reader for the service's XML. Enrolling the page would watch an application shell. The Act is
checked by hand.
