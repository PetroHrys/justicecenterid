# Wave 149 — migrating the evidence the decoder changed

Wave 148 made the monitor decode text in its declared encoding and put the encoding into the
version of any text not decoded as UTF-8. This wave accounts for every monitored source under that
change, re-reads the ones it affects, and accepts each new baseline on its own. Nothing was bulk
accepted, no historical observation was rewritten, and no lease was renewed by the migration.

---

## 1. The version strategy, and why it is not a global bump

Comparability already treats a different normalizer version as `not-comparable`, never as a change.
A global bump would therefore have silenced every HTML source at once — roughly 220 of them, almost
none of whose text changed — until each was re-accepted. Instead the version follows the decoding
path (Wave 148, section 5): UTF-8 keeps `html-text-2` exactly, under a tested invariant, and any
other encoding is named in the version. Only sources whose decoding actually changed move.

## 2. Inventory: all 255 monitored sources

| Class                                                        | Sources | Effect                                                              |
| ------------------------------------------------------------ | ------: | ------------------------------------------------------------------- |
| Decoded as UTF-8 (header 190, `<meta>` 17, BOM 8, default 6) |     221 | **Proved unaffected**: same text, same version, same comparison     |
| Decoded as windows-1252 (header 2, `<meta>` 8)               |      10 | **Version changes**; migrated below                                 |
| — of which the fingerprinted text itself changes             |       7 | characters the old decoder replaced now read correctly              |
| — of which only the version changes                          |       3 | the replaced characters were all outside the evidence region        |
| Did not answer on 2026-10-10                                 |      10 | **Pending**: effective encoding not established; baseline untouched |
| Availability-only (no body read)                             |       5 | unaffected by design                                                |
| PDF, read as bytes by the extractor                          |       9 | unaffected by design                                                |

The 19 provision-model sources are among the 221: each answered as UTF-8 XML, so the provision
model's version and fingerprints are unchanged.

The ten that did not answer are `fi-intermin-police`, `fi-polamk-bachelor`, `fi-polamk-in-brief`,
`fi-polamk-site`, `fi-poliisi-tasks-and-activities` and `fi-poliisimuseo-in-brief` (HTTP 403),
`nl-marechaussee-defensie` (HTTP 404), `bw-police-gov` (connection), and `de-bka-kriminaltechnik`
and `nz-phf-forensic` (timeout). They are not migrated and are not claimed to be unaffected: when
one next answers, it is either decoded as UTF-8 and compared as before, or decoded otherwise and
reported `not-comparable`, which is where its migration would start.

## 3. Separating the decoder from the publisher

For each of the ten, the page was fetched once through the corrected transport. Windows-1252 maps
every byte to a distinct character, so the same bytes could be rebuilt exactly from the decoded
text, decoded again the way the old transport did, normalized under the same scope and fingerprinted
under `html-text-2`. **Where that reproduces the accepted baseline, the bytes are those the baseline
was made from, and decoding is the only difference.**

> **Correction (Wave 156, 2026-10-10).** The sentence above says more than the check showed. A
> reproduced fingerprint establishes that the old reading of today's bytes yields the same
> **normalized, scoped text** as the accepted baseline — not that the responses were byte-identical,
> since markup, whitespace and anything outside the evidence region can differ without changing it.
> The separation of decoder from publisher effects holds at that level, which is the level the
> evidence is compared at. The original wording is kept as it was written.

| Source                             | Declared in | Old reading reproduces baseline | Replaced characters in the evidence region |
| ---------------------------------- | ----------- | ------------------------------- | ------------------------------------------ |
| `be-ar-1971-incc`                  | header      | yes                             | 152                                        |
| `be-police-law-1998`               | header      | **no — the page also changed**  | 11,160                                     |
| `de-aufenthg-71`                   | `<meta>`    | yes                             | 3                                          |
| `de-bdsg-10-unabhaengigkeit`       | `<meta>`    | yes                             | 0                                          |
| `de-bdsg-9-zustaendigkeit`         | `<meta>`    | yes                             | 0                                          |
| `de-bpolg-1-2-6`                   | `<meta>`    | yes                             | 1                                          |
| `de-bpolzollv-1`                   | `<meta>`    | yes                             | 2                                          |
| `de-gg-art-17-petitionsrecht`      | `<meta>`    | yes                             | 1                                          |
| `de-gg-art-45c-petitionsausschuss` | `<meta>`    | yes                             | 1                                          |
| `de-zollvg-1`                      | `<meta>`    | yes                             | 0                                          |

The German statutes write most umlauts as HTML character references, which decode the same way in
any encoding; only the characters written as raw bytes — `§`, and a few `ü`, `ä`, `ß` — were
replaced. That is why their anchors, which contain umlauts, always matched.

**`be-police-law-1998` changed for two reasons.** Its baseline of 2026-09-19 is not reproduced by
the old reading of today's bytes, so the publisher changed the page as well — consistent with the
scheduled run of 2026-10-05, which reported it `content-differs`. No historical body is stored, so
what changed cannot be reconstructed and is not claimed. The record was re-read in full instead:
every quotation in its note — the title, the two-level sentence and the article 102 addition — is in
today's text.

## 4. Claims and anchors, read again

Every quotation in the ten notes was searched for in the decoded text. All are present except
quotations the notes deliberately elide (with "…") or set in capitals for emphasis — and one that
was never on the page cited:

- **`de-bpolg-1-2-6` cited one address for three sections.** Its address is the page for § 2 of the
  Federal Police Act; its note also quoted § 1 and § 6, which are on pages of their own. That had
  nothing to do with decoding and had been true since the record was written. § 1 and § 6 were read
  on their own pages, which carry both quotations verbatim (§ 6 begins with a capital "Unbeschadet"),
  and are now cited from two new records, `de-bpolg-1` and `de-bpolg-6`. The German border module's
  paragraphs and its comparison row cite them; the original record is narrowed to § 2 and says so.

Two anchors chosen to avoid accented letters were replaced, because the corrected decoder can now
match the phrase that carries the claim:

| Source               | Scope | Before                                                     | After                                                                                                                 |
| -------------------- | ----- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `be-police-law-1998` | 1 → 2 | "Loi organisant un service de police" (a title fragment)   | the full title, and "le niveau fédéral et le niveau local, lesquels assurent ensemble la fonction de police intégrée" |
| `be-ar-1971-incc`    | 1 → 2 | "L'Institut a comme missions essentielles les" (a heading) | "L'Institut est rattaché au Ministère de la Justice" (the placement the forensics page rests on)                      |

The scope version was bumped with each change, so the old and new scopes are incomparable rather
than different. The German anchors were left alone: they were already the claim-bearing phrases.

## 5. The baseline changes, exactly

Ten entries changed in `data/monitoring/baseline.json` and no others. Each was accepted on its own,
after its observation was read, through the existing acceptance command; each new fingerprint is the
one the separation check in section 3 computed from the same bytes; and each superseded entry is
kept as the first item of the source's history.

| Source                             | Version                    | Scope      | Accepted fingerprint | Superseded fingerprint |
| ---------------------------------- | -------------------------- | ---------- | -------------------- | ---------------------- |
| `be-ar-1971-incc`                  | `html-text-2+windows-1252` | document/2 | `a7ca5998e30c9657`   | `7c8f7dacccfc1635`     |
| `be-police-law-1998`               | `html-text-2+windows-1252` | document/2 | `ae9d0ba7928e0abf`   | `bb831f63ee9a60f9`     |
| `de-aufenthg-71`                   | `html-text-2+windows-1252` | document/1 | `288e69920e08d8b1`   | `65a8eb7215be67f6`     |
| `de-bdsg-10-unabhaengigkeit`       | `html-text-2+windows-1252` | document/1 | `405b9d8f13e75ce5`   | `0b8e454700baf645`     |
| `de-bdsg-9-zustaendigkeit`         | `html-text-2+windows-1252` | document/1 | `e2e63ddee28f68a7`   | `68dcff71ad40e5ec`     |
| `de-bpolg-1-2-6`                   | `html-text-2+windows-1252` | document/1 | `a56d8af25b4bb384`   | `a1e79091f4be8ab9`     |
| `de-bpolzollv-1`                   | `html-text-2+windows-1252` | document/1 | `5e9ff68bead0f875`   | `c8832ce42408a8c5`     |
| `de-gg-art-17-petitionsrecht`      | `html-text-2+windows-1252` | document/1 | `bf68b4213691d75b`   | `b2f9c8a29303ffa6`     |
| `de-gg-art-45c-petitionsausschuss` | `html-text-2+windows-1252` | document/1 | `dd94577dc3fa76df`   | `6021975de9b93d49`     |
| `de-zollvg-1`                      | `html-text-2+windows-1252` | document/1 | `084e472a4f527eb6`   | `edb373335f758163`     |

A test reads this table and the baseline and fails if either disagrees with the other.

## 6. What the migration did not do

- **It renewed no lease.** A version change makes the accepted and the observed digests
  incomparable, and `mayAutoRenew` refuses anything that is not the same fingerprint under the same
  version; acceptance by a person is the only route, and that is what happened here.
- **It reclassified nothing as a legal change.** A processing version is not an amendment.
- **It did not touch the ten sources that did not answer**, and does not describe them as migrated.
- **It did not reconstruct `be-police-law-1998`'s earlier text.** That cannot be done without the
  body, which this system deliberately does not keep.
