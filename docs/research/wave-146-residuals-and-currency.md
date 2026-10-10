# Wave 146 — the nine residuals re-read, one ministry renamed, and what the currency signals can say

Wave 128 ended its programme with nine monitored sources whose served page did not carry the claim
their record makes. Each was read again on 2026-10-10 through the monitor's own transport, in both
scope regions, and every quotation its record makes was searched for. **Two are resolved, two are
corrected, and five remain residual**, each with a blocker measured today rather than inherited.

---

## 1. The nine

| Source                     | Outcome                 | What a direct request returned on 2026-10-10                                                                                                                                                                                                                   |
| -------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `be-comite-p-home`         | **RESOLVED**            | The page itself, stating in Dutch and in French that the committee is the external oversight body for the police services. Two sentence anchors, each found once in the default region.                                                                        |
| `dk-politiskolen`          | **RESOLVED**            | A default region of 681 characters that names both education centres the record cites, "Politiskolen Uddannelsescenter Vest (UCV)" and "Politiskolen Uddannelsescenter Øst (UCØ)", each once.                                                                  |
| `ar-forces`                | **CORRECTED**, residual | Still 307 characters of navigation with the forces as a bare list. The breadcrumb now names the **Ministerio de Seguridad Nacional** — the ministry was renamed (§2), and the record and every page that restated it now say so.                               |
| `ie-garda-about-us`        | **CORRECTED**, residual | Navigation and a cookie notice. The self-description the record quoted, "Ireland's National Police and Security Service", is on neither this page nor the English home page, so it is no longer claimed; the institution page rests the point on the 2005 Act. |
| `fi-polamk-site`           | RESIDUAL, new blocker   | **HTTP 403**, at this page and at the host's root. Nothing was attempted to get around it. The record now says so and says its content was read before.                                                                                                        |
| `nz-police-about-us`       | RESIDUAL                | The default region carries card teasers. The record's quotation appears only in the site menu; the "About New Zealand Police" page the site links to carries teasers too, and its next link leads to a careers page.                                           |
| `au-victoria-police-about` | RESIDUAL                | Navigation teasers. The force's own `/structure` page does carry sentences — organised by offices, each naming its officer — which is a different statement from the "functional groups" the record cites. Re-addressing it is recorded as the route back.     |
| `es-policia-nacional-home` | RESIDUAL                | Redirected to the cookie interstitial; the only matching text is the page's meta description.                                                                                                                                                                  |
| `es-ertzaintza-home`       | RESIDUAL                | Basque portal navigation; "Segurtasun Saila" appears only as a link beside Trafikoa and Euskalmet.                                                                                                                                                             |

**One of the two resolutions was a recording error, not a change.** The Comité P record said the
host answers HTTP 403 to an automated request. The monitor's own accepted observation of
2026-09-17 had been served the page — and its fingerprint is identical to the one observed today.
So the refusal belonged to a different request than the monitor's, the same failure Wave 128 found
behind `ca-opp-who-we-are`. The record now says that rather than that the host relented.

**And one residual changed character.** `fi-polamk-site` was a content residual and is now an
access refusal. The other two monitored records on the same host will report the same refusal at
the next scheduled run; that is the monitor's job, and it is a finding with a date, so the host was
not added to the list of hosts that decline automation on one day's evidence.

### Baselines

Two entries changed in `data/monitoring/baseline.json`, each accepted on its own after its
observation was read: `be-comite-p-home` (scope found, fingerprint unchanged since 2026-09-17) and
`dk-politiskolen` (scope found, fingerprint changed since 2026-09-17, previous entry kept in its
history). The changed page was read against the record before it was accepted, and the source is
named in the Wave 87 guard's list of publisher-caused changes accepted after a reading. No other baseline was touched.

### The ratchet

The unscoped ceiling falls from 14 to 12, which is the ledger's count of open rows: rows 61 and 77
are RESOLVED. No anchor was weakened to get there; both resolutions anchor on sentences or names the
record already cited.

---

## 2. The ministry that changed its name

Decree DNU 58/2025, sanctioned on 3 February 2025 and published in the Boletín Oficial on
4 February, substituted the list of ministries in the Ley de Ministerios so that it reads "De
Seguridad Nacional", re-stated the security ministry's competences under the new name, and provided
that every existing reference to the Ministry of Security is to be read as a reference to the
Ministry of National Security. It was read in its original text on the national legislation
service.

Fourteen present-tense statements across the Argentina dossier, its modules, four institution
pages, the jurisdiction record and the policing-structure row said the forces "sit under the
Ministry of Security". Each now names the Ministry of National Security and cites the decree beside
the source it already cited. Statements about the 2024 transfer of the federal prison service "to
the Ministry of Security" were left as they are: that was the ministry's name when the transfer was
made.

The decree is a new source, `ar-dnu-58-2025`. It is `fixed` — an original text that a later change
would supersede rather than revise — and is named in the Wave 79 record as every fixed source must
be. It is not monitored.

---

## 3. The UK provision currency signals

The provision model Wave 134 built — a currency signal from legislation.gov.uk's effects data beside
each of nineteen provision fingerprints — was merged on 2026-10-10 at 14:44 UTC. **Its signals have
exactly one observation each: the acceptance observation of the same day.** No scheduled run has
used it yet; the weekly source monitor runs on Mondays and last ran on 2026-10-05, before the merge.

So nothing can be said yet about how often `currency-changed` fires or whether a firing is worth a
person's time, and nothing was simulated to fill the gap: no run was triggered, no timestamp moved
and no automation was added.

What the existing observations do show is the problem the model replaced. The three scheduled runs
under the previous HTML comparator reported the cited UK provisions as differing as follows:

| Run        | Provisions reported as `content-differs`                                                     |
| ---------- | -------------------------------------------------------------------------------------------- |
| 2026-09-21 | `ew-cra-2005-s3`, `ew-pace-1984-s24`, `ew-pcc-act-2011-s1`, `ni-police-act-1998-s51`, `-s55` |
| 2026-09-28 | `ew-cra-2005-s3`                                                                             |
| 2026-10-05 | `ew-cra-2005-s3`, `ew-pace-1984-s24`, `ew-pcc-act-2011-s1`                                   |

Five distinct provisions in three weeks, none accepted and none read as a change — consistent with
Wave 134's finding that the HTML page differs from day to day for reasons that are not the law. The
first scheduled run that can test the replacement is the one due on 2026-10-12.

---

## 4. Findings carried forward

Restated as they stand; none was re-opened in this wave except where said.

1. **Nigeria.** The cited constitution copy predates the 2010 and 2023 alterations. Two claims were
   corrected from the altering Acts; the other cited provisions were not checked against every later
   alteration, and no consolidated official text was found.
2. **Portugal.** The cited LOIC consolidation is dated 12 November 2021; the cited articles were
   compared with the 16 January 2023 consolidation, and the official route is assembled in the
   browser, so it cannot be observed.
3. **New Zealand.** The Policing Act copy is a mirror of the 2013 reprint. legislation.govt.nz was
   asked once more on 2026-10-10 and answered HTTP 202 with no text, so whether s 16 has changed
   since is still not established.
4. **PACE.** The pending word substitution in s 24(1)(b) by the Criminal Justice and Court
   Services Act 2000 is accepted into the currency signal, not resolved. Whether it can still take
   effect against the 2005 text of s 24 is a question for a person; the amending provision was not
   read.

---

## 5. What this wave does not establish

- Why the Garda self-description left the page, or whether it appears elsewhere on the site in a
  form a direct request cannot see. It is withdrawn as a claim, not asserted to be gone.
- Whether `polamk.fi`'s refusal is lasting. One day's answer is recorded as one day's answer.
- Anything about the Argentine forces beyond the ministry's name. The decree names no force.
