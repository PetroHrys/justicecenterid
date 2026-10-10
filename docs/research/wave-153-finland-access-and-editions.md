# Wave 153 — Finland: what the refusals are, and what the pinned editions say

Two Finnish problems were carried into this programme.

1. Six monitored police-sector pages stopped answering this research environment, along with the
   agencies' own sites cited by the border and forensics pages.
2. Eleven statutes are cited from Finlex's open-data service at pinned editions. Nobody had checked
   what those editions contain beyond the sections read.

This wave classified the first and inspected the second. One finding from the second needed
correcting: four pinned editions already include amendments that are not yet in force.

---

## 1. The refusals: a bounded recheck

**The method.** One request per URL, status only, from this research environment on 2026-10-10.
Nothing was retried with other headers, and nothing was attempted to get around a refusal.

| Host            | Front-end address block | Status    |
| --------------- | ----------------------- | --------- |
| poliisi.fi      | 185.192.x.x             | 403       |
| polamk.fi       | 185.192.x.x             | 403       |
| intermin.fi     | 185.192.x.x             | 403       |
| poliisimuseo.fi | 185.192.x.x             | 403       |
| raja.fi         | 185.192.x.x             | 403       |
| tulli.fi        | 185.192.x.x             | 403       |
| migri.fi        | 185.192.x.x             | 403       |
| thl.fi          | 185.192.x.x             | 403       |
| www.finlex.fi   | (different)             | 307 → 200 |

Every Finnish government host tried sits behind the same front end and refused. The six monitored
pages refused at their own addresses, and so did the root of every host tried.

**The same hosts served the scheduled source monitor.** That monitor runs on separate
infrastructure. Its logs for the three runs before this one (classification only) show:

| Source                            | 2026-09-21 | 2026-09-28      | 2026-10-05      |
| --------------------------------- | ---------- | --------------- | --------------- |
| `fi-intermin-police`              | unchanged  | content-differs | content-differs |
| `fi-poliisi-tasks-and-activities` | unchanged  | unchanged       | content-differs |
| `fi-polamk-in-brief`              | unchanged  | unchanged       | unchanged       |
| `fi-polamk-bachelor`              | unchanged  | unchanged       | unchanged       |
| `fi-polamk-site`                  | unchanged  | unchanged       | unchanged       |
| `fi-poliisimuseo-in-brief`        | unchanged  | unchanged       | unchanged       |

A source is "unchanged" here when it appears in neither the run's differs list nor its inconclusive
list. Every one of these pages was served and compared.

**Classification.** The refusal belongs to the requests made from this research environment. It is
not a property of the pages, and it is not a refusal of automated access in general. That is proven
for poliisi.fi, polamk.fi, intermin.fi and poliisimuseo.fi. For raja.fi, tulli.fi, migri.fi and
thl.fi it is **not established**: none of them is monitored, so no request from elsewhere is on
record. All the evidence says is that they sit behind the same front end and gave the same answer.
**It was not resolved.** Resolving it would mean reading from somewhere else, and the brief rules
out running a job to do that.

**The reader-facing text now says this.** Where a page said a host "answered HTTP 403 to an
automated request", it now says the host answered 403 to the requests made in researching that
page. Where the evidence supports it, the page adds that the same host has served other automated
requests. This changes the forensics and border uncertainty lines, the border callout and six
source notes.

## 2. The four monitored poliisi.fi and polamk.fi sources, one at a time

| Source                            | What it is cited for                                                        | Monitor, 2026-10-05 | Outcome                                                                                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fi-polamk-in-brief`              | the College's names, status, degrees and location                           | unchanged           | stands as read on 2026-09-19; access note added                                                                                                                |
| `fi-polamk-bachelor`              | the bachelor's length, the post it qualifies for, the exclusivity statement | unchanged           | stands as read on 2026-09-19; access note added                                                                                                                |
| `fi-polamk-site`                  | the College's official web presence                                         | unchanged           | stands as read on 2026-09-17; access note corrected                                                                                                            |
| `fi-poliisi-tasks-and-activities` | that the police's national units include the NBI and the College            | **content-differs** | not re-read and not re-accepted. The claim it carried now rests on a statute that states it (section 3). The note says the page changed and what is not known. |

Two other monitored Finnish sources share the front end. `fi-intermin-police` differed on two runs
and carries the same "changed since read" note; its citations were **not** moved (section 3).
`fi-poliisimuseo-in-brief` was unchanged and has an access note.

No baseline was accepted for any of the six: nothing was read here, so there was nothing to accept.

## 3. Equivalence, claim by claim

A readable source may stand in for a refused one only where it states the same claim.
Equivalence between whole sources was not tested and is not asserted.

- **Accepted: the Police University College's operator.** The training-institution record placed
  the College with one sentence from the police page: the police's national units include the
  National Bureau of Investigation and the Police University College. The Police Administration
  Act, s 1, states that claim: "Poliisihallituksen alaisia valtakunnallisia yksikköjä ovat
  keskusrikospoliisi ja Poliisiammattikorkeakoulu". That text was read on 2026-10-10 and is in
  force (section 4). The record's operator now cites the Act; the police page stays cited, dated to
  when it was read.
- **Rejected: the interior ministry's police page.** It says the ministry "guides and directs" the
  police and the National Police Board directs operational activity. The Act's s 1 says the ministry
  is responsible for steering and supervising the police sector ("vastaa poliisin toimialan
  ohjauksesta ja valvonnasta"), and that the Board acts as the police's supreme command. Those are
  related claims, not the same ones, so none of the places that cite the ministry page was moved.
  Each still cites the page as read on 2026-09-19.
- **Distinct fields stay distinct.** Three fields were kept apart:
  - **the citation**, which is what the reader is shown;
  - **the observation target**, which is what the monitor fetches;
  - **the scope**, which is the passages that must be present.

  No observation target was redirected to a different source. A substitute observed under another
  page's anchors would compare different documents.

## 4. The pinned Finlex editions

Each statute is cited at a pinned open-data edition (`…/fin@YYYYNNNN`). The version number is the
last amendment the edition incorporates. For each, the edition's own metadata was read, and the
public Finlex page for the same statute was checked for any amendment newer than the pin. The
metadata read was the incorporated amendments and their entry-into-force dates, the consolidation
date and the production date.

| Source                                     | Pinned edition | Consolidated | Newer edition on Finlex | Incorporates an amendment not yet in force | Cited provisions affected   |
| ------------------------------------------ | -------------- | ------------ | ----------------------- | ------------------------------------------ | --------------------------- |
| `fi-rajavartiolaki-578-2005`               | 20260421       | 2026-05-29   | none                    | none                                       | —                           |
| `fi-rajavartiolaitoksen-hallinto-577-2005` | 20260730       | 2026-07-09   | none                    | none                                       | —                           |
| `fi-tullin-hallinto-960-2012`              | 20251505       | 2025-12-30   | none                    | none                                       | —                           |
| `fi-tullilaki-304-2016`                    | 20260640       | 2026-06-26   | none                    | 640/2026, in force 2028-03-01              | no (s 80 only)              |
| `fi-maahanmuuttovirasto-156-1995`          | 20260553       | 2026-06-16   | none                    | 553/2026, in force 2027-01-01              | no (s 2(2) points 4–5 only) |
| `fi-ulkomaalaislaki-301-2004`              | 20260577       | 2026-06-26   | none                    | none                                       | —                           |
| `fi-ruokavirasto-371-2018`                 | 20250670       | 2025-06-27   | none                    | none                                       | —                           |
| `fi-poliisin-hallinto-asetus-158-1996`     | 20260454       | 2026-05-28   | none                    | 454/2026, in force 2027-01-01              | no (s 16(2) only)           |
| `fi-poliisin-hallinto-110-1992`            | 20260377       | 2026-05-22   | none                    | 377/2026, in force 2027-01-01              | no (ss 15b, 15k–15m only)   |
| `fi-kuolemansyy-459-1973`                  | 20220356       | 2022-05-20   | none                    | none                                       | —                           |
| `fi-thl-668-2008`                          | 20251163       | 2025-12-05   | none                    | none                                       | —                           |

**What was wrong.** Four notes said an edition "incorporates Act N/2026". That is true, but it reads
as if the incorporated wording were law today, and for those four it is partly not. Finlex marks the
future wording in each edition: a part changed by a future act carries that act's number in its
identifier. Those parts were listed, and none is a provision the notes rely on. Each note now names
the pending act, its date and the parts it changes, and says the cited wording is in force now.

**What this was not.** It was not a legal-data engine. It read the eleven editions already cited, and
nothing was built to track editions generally.

## 5. What this wave did not do

- It did not read any refusing host from anywhere else, and it triggered no job.
- It accepted no baseline for the six Finnish sources, and it did not describe any of them as
  re-read.
- It did not move any citation of the interior ministry's page.
- It did not test the four refusing agency hosts that are not monitored (raja.fi, tulli.fi,
  migri.fi, thl.fi) from anywhere else. Their status beyond this environment is unknown, and the
  record says so.
