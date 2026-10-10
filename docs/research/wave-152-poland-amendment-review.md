# Wave 152 — the later Polish amendments, read for what the border page cites

Poland's border page reads four statutes in consolidations announced by the Marshal of the Sejm.
Each source note listed later amending acts and said they had not been read. This wave read every
one of them, but only for the provisions the page cites. It records the outcome provision by
provision and corrects the one claim that had changed.

**Statuses.** Each cited provision gets one of four:

- **checked-unchanged**: no amendment touches it.
- **changed-corrected**: an amendment in force changed it, and the page now states the amended rule.
- **future-not-operative**: an amendment not yet in force would change it.
- **unresolved**: the amendments could not be read, or their effect on it could not be settled.

---

## 1. Method

- **Where the lists come from.** The amending acts are those the Sejm's legislation service
  (`api.sejm.gov.pl/eli`) lists on each base Act, read on 2026-10-10. Two lists were taken:
  - "Nowelizacje po tekście jednolitym" (amendments after the consolidated text) on the
    consolidation;
  - "Akty zmieniające" (amending acts) with an in-force date after the consolidation, on the base
    Act.
- **No newer consolidation exists.** None of the four Acts has one later than the consolidation
  cited.
- **How each act was read.** Each amending act was read in its official Dziennik Ustaw text, through
  the monitor's own transport and PDF extractor. Only the article that amends the target Act was
  taken, from its opening words ("W ustawie z dnia … o …") to the amending act's next article.
- **What was listed from each.** Every top-level item was listed, and every item naming a cited
  article was printed in full. Any item that also named a cited article second ("w art. 299 … i w
  art. 300") was flagged; the check was tested against a known instance and caught it. Items the
  parser could not head were read individually.
- **Where in-force dates come from.** They are the dates the service records on the base Act. Where
  an amending act staged its own provisions, the stage that governs a cited provision was read from
  its entry-into-force clause.
- **Nothing was stored.** No fetched body was written to disk or committed.

## 2. The amending acts

| Act amended               | Amending act         | Act dated   | Published   | In force    | What it changes in the Act                                                                           | Touches a cited provision   |
| ------------------------- | -------------------- | ----------- | ----------- | ----------- | ---------------------------------------------------------------------------------------------------- | --------------------------- |
| Border Guard Act          | Dz.U. 2026 poz. 187  | 23 Jan 2026 | 18 Feb 2026 | 19 May 2028 | arts. 31, 39b                                                                                        | no                          |
| Border Guard Act          | Dz.U. 2026 poz. 646  | 17 Apr 2026 | 14 May 2026 | 1 Jun 2026  | art. 41i                                                                                             | no                          |
| Border Guard Act          | Dz.U. 2026 poz. 815  | 29 May 2026 | 19 Jun 2026 | 4 Jul 2026  | arts. 10e(1), 23(1)                                                                                  | no                          |
| Border Guard Act          | Dz.U. 2026 poz. 821  | 29 May 2026 | 22 Jun 2026 | 23 Jun 2026 | arts. 37b, 37c, 55(1), 90a                                                                           | no                          |
| Border Guard Act          | Dz.U. 2026 poz. 864  | 29 May 2026 | 30 Jun 2026 | 1 Oct 2026  | inserts after art. 20; replaces art. 30; inserts after art. 30                                       | no                          |
| Border Guard Act          | Dz.U. 2026 poz. 1123 | 31 Jul 2026 | 25 Aug 2026 | 1 Jan 2028  | arts. 125b(2), 125e(8)                                                                               | no                          |
| Border Guard Act          | Dz.U. 2026 poz. 1281 | 4 Sep 2026  | 30 Sep 2026 | 31 Oct 2026 | art. 9e                                                                                              | no                          |
| Act on Foreigners         | Dz.U. 2025 poz. 1794 | 21 Nov 2025 | 17 Dec 2025 | 1 Jan 2026  | 63 items, among them art. 104 (from 27 Apr 2026), arts. 105–106a, 202–203 and a new Division VIA     | **yes: art. 104(1)**        |
| Act on Foreigners         | Dz.U. 2026 poz. 203  | 23 Jan 2026 | 24 Feb 2026 | 5 Mar 2026  | 13 items: arts. 60, 299, 334, 449–451, and insertions after arts. 25, 77c, 87, 113b, 120b, 207a, 223 | no                          |
| KAS Act                   | Dz.U. 2023 poz. 1598 | 16 Jun 2023 | 11 Aug 2023 | 1 Feb 2026  | arts. 35a, 35b, 35e                                                                                  | no                          |
| KAS Act                   | Dz.U. 2025 poz. 894  | 24 Jun 2025 | 7 Jul 2025  | 1 Oct 2025  | arts. 62, 82, 83                                                                                     | no                          |
| KAS Act                   | Dz.U. 2025 poz. 1423 | 26 Sep 2025 | 21 Oct 2025 | 1 Jan 2026  | a new art. 188a                                                                                      | no                          |
| KAS Act                   | Dz.U. 2025 poz. 1820 | 21 Nov 2025 | 18 Dec 2025 | 1 Jan 2026  | art. 150(8a)                                                                                         | no                          |
| KAS Act                   | Dz.U. 2025 poz. 1863 | 21 Nov 2025 | 29 Dec 2025 | 13 Jan 2026 | art. 2(1) gains pkt 20b; art. 25(1)                                                                  | no (art. 2(1) pkt 3 stands) |
| KAS Act                   | Dz.U. 2026 poz. 415  | 27 Mar 2026 | 28 Mar 2026 | 29 Mar 2026 | arts. 54(2), 62(5), 84(1) pkt 3                                                                      | no                          |
| KAS Act                   | Dz.U. 2026 poz. 483  | 13 Mar 2026 | 8 Apr 2026  | 16 Apr 2026 | art. 33(1) pkt 10(h)                                                                                 | no                          |
| KAS Act                   | Dz.U. 2026 poz. 846  | 29 May 2026 | 25 Jun 2026 | 1 Oct 2026  | arts. 35, 35b, 49a(1) pkt 1; inserts after art. 52c                                                  | no                          |
| KAS Act                   | Dz.U. 2026 poz. 1098 | 3 Jul 2026  | 18 Aug 2026 | 1 Jan 2027  | art. 35b(6) pkt 5; inserts after art. 35c                                                            | no                          |
| KAS Act                   | Dz.U. 2026 poz. 1281 | 4 Sep 2026  | 30 Sep 2026 | 31 Oct 2026 | arts. 118, 122(4), 123                                                                               | no                          |
| Veterinary Inspection Act | Dz.U. 2025 poz. 1795 | 21 Nov 2025 | 17 Dec 2025 | 18 Mar 2026 | 28 items, from art. 1 pkt 4 to an insertion after art. 37a                                           | no                          |

**Dates.** "Act dated" is the date the Sejm passed the act. "Published" is its promulgation in the
Dziennik Ustaw. "In force" is the date the Sejm service records for the change **to this Act**,
which can differ from the act's general commencement. Dz.U. 2026 poz. 646 commences generally on
29 May 2026, but its Border Guard article applies from 1 June, under its "pierwszego dnia miesiąca
następującego po miesiącu ogłoszenia" rule. Dz.U. 2025 poz. 1794 commences generally on 1 January
2026, but art. 1 pkt 10, the art. 104 change, applies from 27 April 2026 under the communiqué
(section 4).

There are twenty rows and nineteen distinct acts: Dz.U. 2026 poz. 1281 amends both the Border Guard
Act and the KAS Act. Five rows, four distinct acts, are not yet in force: poz. 187, 1123 and 1281 for
the Border Guard Act, and poz. 1098 and 1281 for the KAS Act. None of them touches a cited
provision.

## 3. Claim to provision

| Source                           | Provision          | Claim on the page                                                                 | Status            |
| -------------------------------- | ------------------ | --------------------------------------------------------------------------------- | ----------------- |
| `pl-straz-graniczna-act`         | art. 1(1)          | a single, uniformed and armed formation protecting the state border               | checked-unchanged |
| `pl-straz-graniczna-act`         | art. 1(2) pkt 1–2  | border protection on land and sea; border-traffic control                         | checked-unchanged |
| `pl-straz-graniczna-act`         | art. 1(2) pkt 4(b) | detecting certain fiscal offences                                                 | checked-unchanged |
| `pl-straz-graniczna-act`         | art. 1(2) pkt 10   | supervising Polish sea areas and ships' compliance                                | checked-unchanged |
| `pl-straz-graniczna-act`         | art. 1(2b)         | carries out tasks under European Union law                                        | checked-unchanged |
| `pl-straz-graniczna-act`         | art. 3(1)          | the Commander-in-Chief is a central body under the interior minister              | checked-unchanged |
| `pl-cudzoziemcy-act`             | art. 16(1) pkt 1–2 | the Head of the Office is the central body for entry, stay and refugee status     | checked-unchanged |
| `pl-cudzoziemcy-act`             | art. 16(2)         | the interior minister supervises the Head of the Office                           | checked-unchanged |
| `pl-cudzoziemcy-act`             | art. 30(3)         | the Act refers to Regulation (EU) 2016/399 as the Schengen Borders Code           | checked-unchanged |
| `pl-cudzoziemcy-act`             | art. 104(1)        | the voivode of the foreigner's place of stay decides a temporary residence permit | changed-corrected |
| `pl-cudzoziemcy-act`             | art. 310(1) pkt 1  | Border Guard commanders issue return decisions of their own motion                | checked-unchanged |
| `pl-kas-act`                     | art. 1(3)          | the Customs and Fiscal Service is a single, uniformed formation within KAS        | checked-unchanged |
| `pl-kas-act`                     | art. 2(1) pkt 3    | customs policy under membership of the EU customs union                           | checked-unchanged |
| `pl-kas-act`                     | art. 13(1)         | the Head of KAS is subordinate to the finance minister                            | checked-unchanged |
| `pl-inspekcja-weterynaryjna-act` | art. 6(2)          | the Chief Veterinary Officer is subordinate to the agriculture minister           | checked-unchanged |
| `pl-inspekcja-weterynaryjna-act` | art. 11(3)         | border inspectorates contain border control posts                                 | checked-unchanged |
| `pl-inspekcja-weterynaryjna-act` | art. 15b(1)        | the border veterinary officer is the competent authority for official controls    | checked-unchanged |

No provision is **future-not-operative**: the four amending acts not yet in force touch none of these.
No provision is **unresolved**: every listed amending act was served and read.

## 4. The one change, and how the page now states it

**Before.** The consolidation of 23 July 2025 gave art. 104(1) as: temporary residence permits,
"z wyjątkiem zezwoleń, o których mowa w art. 139a ust. 1 i art. 139o ust. 1", are granted or refused
by the voivode competent for the foreigner's place of stay. The page and the comparison row stated
the rule without that exception.

**The amendment.** Dz.U. 2025 poz. 1794, art. 1 pkt 10:

- gives ust. 1 a wording without the exception;
- adds **ust. 1a**, under which those permits go to the voivode competent for the host entity's seat;
- adds **ust. 1b**, under which family-reunification permits for a foreigner outside Poland go to the
  voivode competent for where the separated family member lives.

**When it applies.** Point 10 takes effect on the day set by a communiqué under the act's art. 17.
The interior minister's communiqué (M.P. 2026 poz. 370) sets that day, for "art. 104 ust. 1 – 1b",
at **27 April 2026**.

**On the page.** The module and the row now say the voivode of the place of stay decides as a rule,
and name the two other bases since 27 April 2026. Both cite the amending act and the communiqué,
which are new source records. The quoted words "wojewoda właściwy ze względu na miejsce pobytu
cudzoziemca, w drodze decyzji" are in the amended ust. 1, so the quotation is unchanged.

## 5. What this did not do

- **Only the cited provisions were checked.** The rest of each statute was not reviewed against its
  amendments, and every note says so.
- **No other date moved.** No source's `verifiedOn` changed, and no module's review dates changed,
  beyond what these readings support.
- **No amendment is treated as legal advice.** A provision being unchanged here means only that no
  listed amending act touched its text.
