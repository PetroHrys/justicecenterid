# Wave 151 — Czechia's forensic organisation

Wave 141 marked Czechia's forensics module **READY, HELD**. Before publishing, this wave read the
evidence again and settled the claim the matrix had left open: forensic autopsy. That claim had been
read only in an unofficial consolidation.

---

## 1. The institute and the register, read again on 2026-10-10

| Source                                 | Result                                                                                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The Institute's own page (`o-nas`)     | Served, current, **no archive notice**. Both anchors and every quotation present.                                                                                              |
| The Institute's accreditation page     | Served, current. States the 18 July 2025 re-accreditation as testing laboratory 1494, certificate 370/2025, ČSN EN ISO/IEC 17025:2018.                                         |
| The accreditation register, entry 1494 | Records the **Ministry of the Interior** as the accredited subject, with the Institute as the site, certificate 370/2025 "valid until 18. 7. 2030", field "Forenzní zkoušení". |

**What the register does not say.** It does not give the scope; that is in the certificate, a
separate 5.93 MB PDF that was not read. The module therefore names no accredited examination. It
gives the validity date only as the register stated it on the day read, and says that an
accreditation can be suspended or withdrawn.

**The Institute is not the whole system.** Its own page says it has "metodickou a koordinační
úlohu" towards specialised police workplaces across the country. The module states this, does not
describe those workplaces, and lists them as not researched. Two further bodies are named but not
read:

- **The Ministry of Justice's list of expert institutes**, on which the Institute is entered. Its
  public site (`seznat.justice.cz`) is assembled in the browser and served no list.
- **The healthcare providers in forensic medicine.** The statute assigns judicial autopsies to them.

## 2. The autopsy claim: from an unofficial consolidation to the official text

The official Collection of Laws, e-Sbírka (`e-sbirka.gov.cz`), assembles its pages in the browser.
Its own front-end configuration names the document service those pages load, on the same host
(`/sbr-cache/dokumenty-sbirky/{version}` and `/fragmenty`). That service returns each version's
text as structured fragments. **This is the publisher's own route, not a workaround**: it is the
request the page itself makes, it answers without credentials, and nothing was refused or bypassed.
The official open-data service (`opendata.eselpoint.gov.cz/esel-esb/{eli}`) was also tried. At
provision level it returns metadata, not text, so it was not used as the source.

| Act                             | Version read (in force)   | Provisions | Next listed version | Same text in next version? |
| ------------------------------- | ------------------------- | ---------- | ------------------- | -------------------------- |
| 372/2011 Sb. (health services)  | 1 Jul 2026 – 31 Dec 2026  | § 88       | from 1 Jan 2027     | **yes**, all 25 lines      |
| 273/2008 Sb. (Police of the CR) | 12 Jun 2026 – 30 Jun 2027 | §§ 4–6     | from 1 Jul 2027     | **yes**, §§ 5 and 6        |

**The unofficial consolidation was out of date.** It showed the Health Services Act as "verze 39",
in force for the whole of 2026. The official service holds a later version, in force from
1 July 2026. § 88 says the same in both. The citation is now to the official version, and the
unofficial site is not cited.

What § 88 supports, and nothing beyond it:

- **(1)(c):** judicial autopsies are those carried out where a death is suspected to have been
  caused by a crime.
- **(5):** "Soudní pitvy provádí poskytovatelé v oboru soudní lékařství". The ordering authority
  arranges the body's transport and pays for it and every other cost.
- **(7):** an autopsy of another kind is interrupted, and the police told, where a crime is
  suspected.

## 3. Monitoring

Two sources are monitored. Each was observed alone, its evidence region found, and then accepted
alone:

| Source                           | Version       | Accepted fingerprint |
| -------------------------------- | ------------- | -------------------- |
| `cz-kriminalisticky-ustav-o-nas` | `html-text-2` | `95261e51dc5243ef`   |
| `cz-cai-1494`                    | `html-text-2` | `f303ae3178156b11`   |

The two statutes are not monitored. Their text arrives as JSON, which the monitor does not read, and
enrolment is a decision, not a default. Each note records the version read and that the next listed
version was compared.

## 4. Gate, tests and what a reader gains

- **Gate.** Czechia is batch eight in the forensics registry (`wave74-forensics.test.ts`). It passes
  every check there and in the programme test: fact-checked, safety-cleared, every block cited,
  every quotation found in a cited source's note, and no capability or reliability language.
- **A dedicated test** (`wave151-czechia-forensics.test.ts`) holds the three findings above. Two
  mutations were run against it, one per finding it can lose: rewording the "not the whole" sentence,
  and pointing the autopsy source at the unofficial site. Each failed the test.
- **A new page:** `/countries/czechia/forensics`.
- **The dossier** narrows its "not researched" line to the parts still not researched.

## 5. A finding outside this wave

The oversight module's source for the General Inspection of Security Forces Act
(`cz-act-341-2011-consolidated`) still rests on the unofficial consolidation. The official route
found here can replace it, but every claim in that note would have to be re-read first. That was not
done in this programme.
