# Wave 104 — the second review-queue closure

"Closed" does not mean empty. It means **every entry in the defined queue scope received a
defensible decision**, and that two entries remain is the honest outcome rather than a failure.

---

## 1. Snapshot before, as of 2026-09-19

|                  |                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------- |
| observed         | 232 · not eligible 0                                                                  |
| baseline         | 232 accepted entries                                                                  |
| observed as      | availability-observed 14 · content-observed 217 · **timeout 1**                       |
| against baseline | availability-confirmed 14 · **content-differs 23** · inconclusive 1 · unchanged 194   |
| **queue**        | **broken 0 · changed 23 · blocked 1 · stale 0 — 24 unique**                           |
| freshness        | **1 overdue** (`hr-ravnateljstvo-policije`, health `content-changed`), rest scheduled |

---

## 2. How each entry was read

A fingerprint difference is a prompt to read, not a finding. Three routes, in order of strength:

**Anchors (13 sources).** An evidence scope's anchors are the author's statement of _which facts
this platform published from that document_. Checking them is reading against the source note in the
form the model supports. All thirteen had **every declared anchor present** in the live document:

`ew-cra-2005-s3` · `ew-pace-1984-s24` · `ew-pcc-act-2011-s1` · `sc-pfra-2012-s1` ·
`sc-pfra-2012-s6` · `ua-cpc-4651-prosecutor` · `ua-judiciary-act-1402` · `ua-penal-code-1129` ·
`ua-police-act-580` · `ua-prosecution-act-1697` · `ua-sbi-act-794` · `uk-energy-act-2004-s56` ·
`nz-phf-forensic`

**Note quotations (2 sources).** A note on this platform quotes what it supports.

**Note terms (8 sources).** Where a note quotes nothing, the proper nouns it relies on either appear
on the page or they do not.

### A false finding, caught before it was recorded

The first pass reported `it-poliziadistato-organizzazione` as having **three of four quotations
absent** and `dk-politi` as having lost the sentence its Danish page is cited for. Both were
**artefacts of my own extraction**, not changes:

- The Italian page uses typographic apostrophes; after normalisation three of four quotations are
  present verbatim, and the fourth is a fragment of one that is.
- The Danish page still says, word for word: _"The Kingdom of Denmark consists of a total of 15
  police districts … The 15th police district is the Special Crime Unit, which is a nationwide
  investigative unit established in 2022."_

Had the first pass been trusted, this wave would have narrowed two records and a published Danish
claim **on the strength of my own string handling**. That is exactly why a fingerprint difference —
or a failed substring match — is a prompt to read rather than a conclusion.

---

## 3. The decisions

### Accepted — 23, each with the fact that was checked

| Source                             | The fact checked                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `au-tasmania-police-about`         | the service's name and its status as an operational arm of the Department of Police, Fire and Emergency Management              |
| `de-berlin-polizei-ausbildung`     | the mittlerer Dienst entry track and the Polizeimeister designation                                                             |
| `de-berlin-polizei-studium`        | the Bachelor of Arts study route                                                                                                |
| `dk-politi`                        | 15 police districts; 12 geographical; the 15th is the Special Crime Unit, a nationwide investigative unit established in 2022   |
| `es-ertzaintza-home`               | the name Ertzaintza and its place in the Segurtasun Saila of the Eusko Jaurlaritza                                              |
| `ew-cra-2005-s3`                   | both declared anchors on the Constitutional Reform Act guarantee of judicial independence                                       |
| `ew-pace-1984-s24`                 | both declared anchors on the PACE arrest power                                                                                  |
| `ew-pcc-act-2011-s1`               | the police and crime commissioner for each police area, as a corporation sole                                                   |
| `hr-ravnateljstvo-policije`        | the official name _Ravnateljstvo policije_ — the only claim the record still makes                                              |
| `it-poliziadistato-organizzazione` | the Department of Public Security headed by a prefect as Chief of Police, organised in Direzioni centrali under legge n. 121/81 |
| `ke-nps-act-cap84-iau`             | the National Police Service Act, the Internal Affairs Unit, the Kenya Police and Administration Police                          |
| `sc-pfra-2012-s1`                  | the Scottish Police Authority as a body corporate                                                                               |
| `sc-pfra-2012-s6`                  | the Police Service of Scotland's constitution                                                                                   |
| `sg-police-career-roadmap`         | the Direct-Entry Sergeant, Senior Specialist and Principal Specialist routes                                                    |
| `sg-spf`                           | the Singapore Police Force within the Ministry of Home Affairs                                                                  |
| `ua-cpc-4651-prosecutor`           | the prosecutor anchor in the Criminal Procedure Code                                                                            |
| `ua-judiciary-act-1402`            | the three court levels and the Supreme Court's position                                                                         |
| `ua-penal-code-1129`               | both declared anchors                                                                                                           |
| `ua-police-act-580`                | the police as a central executive body providing policing services                                                              |
| `ua-prosecution-act-1697`          | the four prosecution functions and the single-system statement                                                                  |
| `ua-sbi-act-794`                   | the bureau's jurisdiction over judges and law-enforcement employees                                                             |
| `uk-energy-act-2004-s56`           | all three declared anchors on the Civil Nuclear Constabulary's jurisdiction                                                     |
| `us-bjs-csllea-2018`               | 17,541 agencies, and the sheriffs'/local breakdown                                                                              |

**Baseline integrity.** Exactly those 23 entries changed. None added, none removed, no unrelated
fingerprint touched, no normalizer or scope version moved, no future date. **The baseline diff
matches this ledger exactly.**

`verifiedOn` and `accessedOn` were advanced on the same 23 — a separate action from accepting a
baseline, and recorded separately. Accepting a baseline says _the monitor's new observation is the
reference_; verifying says _a person read it and the cited fact holds_.

### Refused — 1

**`nz-phf-forensic`** — the observation was a **timeout**. The document was read directly afterwards
and both anchors hold, so no editorial action is needed. **The baseline was not advanced**, because
accepting a timeout is accepting nothing. It remains `blocked/scheduled`, which is the honest state.
The runner's own guidance applies: a one-off is nothing; three consecutive inconclusive runs on the
same host belong in `KNOWN_ACCESS_LIMITATIONS`.

### Retained in the queue — 1

**`hr-ravnateljstvo-policije`** — read, and the narrowed claim holds: the page still carries
_Ravnateljstvo policije_. Its `verifiedOn` is advanced, which clears the **overdue** state. Its
health stays **`content-changed`**, because the structural facts Wave 88 narrowed away — the
ministry, the Director General, the regional administrations — are **still unsourced**. Clearing the
health flag would make the queue look green while the editorial work remains undone.

---

## 4. Queue after

|                    | before | after   |
| ------------------ | ------ | ------- |
| content-differs    | 23     | **0**   |
| unchanged          | 194    | **217** |
| broken             | 0      | 0       |
| changed            | 23     | **1**   |
| blocked            | 1      | **1**   |
| stale              | 0      | 0       |
| **unique entries** | **24** | **2**   |

The residual two are the refusal and the retention above. **Neither is hidden, and neither was
optimised away.**

---

## 5. Guards that had to move, and why each is maintenance rather than a weakening

Four guards failed on the decisions, and each was right to.

- **`accessedOn` before `verifiedOn`** — a real data error I introduced by advancing one and not the
  other. Fixed by advancing both.
- **Wave 42's `AS_OF` snapshot** and **Wave 44's frozen review date** — both read a source verified
  _after_ their pinned date as "verification date is in the future". The dates are snapshots of when
  a check was last made, not rules about evidence, so they moved forward. The assertions are
  unchanged.
- **Wave 42's exact-date freshness check** compared `accessedOn` to the exact day of that programme,
  and broke because a source got **fresher**. A guard that fails when evidence improves is testing
  the wrong thing; it now requires a reading on or after that date, so an older one still fails.
- **Wave 87's reviewed set** demanded that every accepted publisher-caused change be one somebody
  can point to a reading for. That is the guard this document exists to satisfy, and the set is
  extended by name rather than by count.
