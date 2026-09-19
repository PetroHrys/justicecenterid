# Wave 123 — the single-word anchors, audited one at a time

Every source in this corpus that declares a single-word evidence anchor, re-read from its cited
address and judged individually. Thirty anchors across twenty-two sources. Nothing here was
decided from the anchor string alone.

---

## 1. Why a single word is worth auditing

An anchor is a promise that a particular text is inside the region the monitor compares. Its job is
to catch the case where the region resolved but resolved to **the wrong thing** — a redesigned page,
a redirect to a site root, a section that moved. A long quotation does that job almost for free. A
single word may or may not, and which of those it is cannot be read off the string.

Three specific ways a single word fails, all of which this audit had to test for rather than assume:

**It matches inside a longer word.** Anchors are compared with `String.prototype.includes` over the
normalized text. `Grenzschutz` is satisfied by `Bundesgrenzschutz`; `Prisons` by `Prisons25by25`.
An anchor can therefore be _present_ while the word it names is not on the page at all. So every
occurrence was also counted as a **whole word** — bounded by non-word characters on both sides.

**It is site chrome.** A word that is the page's own heading, or a navigation label, will be there
whatever happens to the content beneath it. Such an anchor survives exactly the failure it exists to
detect.

**It is satisfied by the wrong occurrence.** An anchor that appears three times does not say which
of the three its author meant. If one of them is volatile editorial apparatus and another is the
claim, the anchor cannot distinguish them — and it will keep passing after the claim has gone.

---

## 2. Method

Each cited address was fetched once and normalized through **the repository's own
`normalizeScoped`**, at the source's own declared mode and version, with the anchor list emptied so
the region text could be measured independently of whether the anchors matched. For each anchor:
total occurrences, whole-word occurrences, and the first occurrence in its surrounding sentence.

Read-only throughout. No source was accepted, no page archived, nothing downloaded into the
repository. Retrieval used a single plain request per address with an identifying user agent; no
access control was circumvented and none was met.

All twenty-two were reachable. **CANNOT RE-READ: none.**

---

## 3. Per-anchor verdicts

`n` is total occurrences in the observed region; `whole` is how many of those stand as their own
word.

### Austria — the interior ministry's own pages (8 anchors, all VALID AS-IS)

| Source                     | Anchor                     | n   | whole | Verdict     | Why                                                                                                                                                                                |
| -------------------------- | -------------------------- | --- | ----- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `at-bmi`                   | `Sicherheitsbehörde`       | 1   | 1     | VALID AS-IS | In the sentence that carries the claim: "Das Bundesministerium für Inneres (BMI) ist die Sicherheitsbehörde III. Instanz."                                                         |
| `at-bmi`                   | `Bundespolizei`            | 1   | 1     | VALID AS-IS | In the competence sentence, not in chrome                                                                                                                                          |
| `at-bmi`                   | `Staatsgrenzen`            | 1   | 1     | VALID AS-IS | Same sentence; names one of the three stated competences                                                                                                                           |
| `at-bmi-bundespolizei`     | `Bundespolizei`            | 4   | 4     | VALID AS-IS | Heading _and_ prose. Satisfiable by the heading alone, which here is the correct behaviour: the heading is the page's own identity, and identity is what this anchor is for        |
| `at-bmi-bundespolizei`     | `Innenministeriums`        | 1   | 1     | VALID AS-IS | Genitive form, in the sentence stating the reporting line                                                                                                                          |
| `at-bmi-bundeskriminalamt` | `Bundeskriminalamt`        | 5   | **2** | VALID AS-IS | Three of five occurrences are inside longer forms. Recorded because it is the substring case in the wild — but two standalone occurrences remain, one of them the opening sentence |
| `at-bmi-bundeskriminalamt` | `Landeskriminalämter`      | 1   | 1     | VALID AS-IS | In the sentence stating the central-office relationship                                                                                                                            |
| `at-bmi-dsn`               | `Inlandsnachrichtendienst` | 1   | 1     | VALID AS-IS | In the sentence that is the whole claim: the DSN is both a police state-protection authority and a civilian domestic intelligence service                                          |

### Norway — the organisation list (5 anchors, all VALID AS-IS)

| Source                       | Anchor               | n   | whole | Verdict     | Why |
| ---------------------------- | -------------------- | --- | ----- | ----------- | --- |
| `no-politiet-organisasjonen` | `Politidirektoratet` | 2   | 2     | VALID AS-IS | —   |
| `no-politiet-organisasjonen` | `Kripos`             | 1   | 1     | VALID AS-IS | —   |
| `no-politiet-organisasjonen` | `Økokrim`            | 1   | 1     | VALID AS-IS | —   |
| `no-politiet-organisasjonen` | `Utrykningspolitiet` | 1   | 1     | VALID AS-IS | —   |
| `no-politiet-organisasjonen` | `Politihøgskolen`    | 1   | 1     | VALID AS-IS | —   |

These five sit in what is, structurally, the site's own navigation, and every other audit rule in
this repository treats an anchor on navigation as a defect. They are correct here for one reason
and it is recorded in the record's own metadata: **the cited claim IS the list of unit names**. The
record establishes the names and nothing about any of them, and its note says so to a reader. An
anchor on a list is a defect when the claim is a statement; it is the only honest anchor when the
claim is the list.

### United Kingdom legislation — extent annotations (13 anchors, 11 VALID AS-IS, 2 REPLACE)

`legislation.gov.uk` prints a provision's territorial extent immediately after its section heading:
`1 Police areas. E+W`. As an anchor this asserts a real fact about the cited section, and it fails
if the extent changes — which is a change a person should see.

| Source                   | Anchor  | n     | whole | Verdict     |
| ------------------------ | ------- | ----- | ----- | ----------- |
| `ew-police-act-1996-s1`  | `E+W`   | 1     | 1     | VALID AS-IS |
| `ew-pcc-act-2011-s1`     | `E+W`   | 1     | 1     | VALID AS-IS |
| `ew-posa-1985-s3`        | `E+W`   | 1     | 1     | VALID AS-IS |
| `ew-pace-1984-s24`       | `E+W`   | 1     | 1     | VALID AS-IS |
| `ew-cra-2005-s3`         | `U.K.`  | 1     | 1     | VALID AS-IS |
| `uk-rtsa-2003-s31`       | `E+W+S` | 1     | 1     | VALID AS-IS |
| `uk-energy-act-2004-s56` | `E+W+S` | 1     | 1     | VALID AS-IS |
| `uk-cca-2013-s1`         | `U.K.`  | 1     | 1     | VALID AS-IS |
| `uk-cca-2013-s5`         | `U.K.`  | 1     | 1     | VALID AS-IS |
| `uk-cca-2013-s10`        | `U.K.`  | 1     | 1     | VALID AS-IS |
| `ni-police-act-1998-s51` | `N.I.`  | **3** | 3     | **REPLACE** |
| `ni-police-act-1998-s55` | `N.I.`  | **3** | 3     | **REPLACE** |

The eleven occur **exactly once**, attached to the cited section's heading. They are unambiguous and
they do work no other anchor on those records does.

The two Northern Ireland sections are the exception, and the count is what exposed them. Two of the
three occurrences are not the extent at all:

> Changes and effects yet to be applied to Section 51: s. 66(3A) modified by 2003 c. 6 s. 30(11)
> (as added) by **S.I. 2007/912 (N.I.)** Sch. 4 para. 4

That is legislation.gov.uk's amendment-tracking apparatus, and it is the most volatile text on the
page. `N.I.` therefore cannot distinguish "this section extends to Northern Ireland" from "a
footnote cites a Northern Ireland statutory instrument", which is not the promise the author made.

Replaced with the heading and the extent together, which occurs once and pins both:

- `ni-police-act-1998-s51` → `The Police Ombudsman for Northern Ireland. N.I.`
- `ni-police-act-1998-s55` → `Consideration of other matters by the Ombudsman. N.I.`

### Two department pages where the anchor was the page's own heading (2 REPLACE)

| Source                       | Anchor          | n   | whole | Verdict     |
| ---------------------------- | --------------- | --- | ----- | ----------- |
| `ni-courts-tribunals`        | `NICTS`         | 10  | 10    | VALID AS-IS |
| `ni-prisons-doj`             | `Prisons`       | 3   | 3     | **REPLACE** |
| `ew-judiciary-jurisdictions` | `Jurisdictions` | 1   | 1     | **REPLACE** |

`NICTS` is an acronym appearing ten times in substantive prose about the service's work. It stays.

`Prisons` is the page's heading on a department site whose topic pages are all of this shape, and
the record's companion anchor already carries the institutional claim. It was replaced with the
other thing the record's own note says it supports — the statutory instrument — so the anchor and
the note now assert the same thing:

- `ni-prisons-doj` → `Northern Ireland Prison and Young Offenders Rules 1995`

`Jurisdictions` is the page's heading **and its URL path**, occurring once, carrying no claim. The
record's note says the page presents the work as six jurisdictions; the replacement pins the last of
the six, so a shortened list fails:

- `ew-judiciary-jurisdictions` → `Coroners investigate certain deaths which are deemed to be unnatural`

### German federal instruments (2 anchors, both VALID AS-IS)

| Source           | Anchor           | n   | whole | Verdict     | Why                                                                                                                                                                                                                                                          |
| ---------------- | ---------------- | --- | ----- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `de-bpolg-1-2-6` | `Grenzschutz`    | 3   | **3** | VALID AS-IS | The substring hazard was checked and did not materialise: the Act's current title is Bundespolizeigesetz, so no `Bundesgrenzschutz` remains to swallow it. All three occurrences stand alone, and the first is the § 2 heading, which pins the cited section |
| `de-bpolzollv-1` | `Zollverwaltung` | 2   | 2     | VALID AS-IS | In the regulation's own title, which is what the record cites it for                                                                                                                                                                                         |

---

## 4. Result

| Verdict                 | Anchors |
| ----------------------- | ------- |
| VALID AS-IS             | **26**  |
| REPLACE                 | **4**   |
| ADD COMPANION           | 0       |
| REMOVE AFTER CORRECTION | 0       |
| CANNOT RE-READ          | 0       |

Single-word anchors: **30 → 26**. Every replacement was verified against the live page through the
repository's own normalizer before it was written, and resolved `scope-found`.

No anchor was removed without a replacement, and no record lost an anchor. A record with one anchor
instead of two asserts less, and the point of the audit was not to reduce the count.

---

## 5. Two things found while doing this that were not the subject

**The two Northern Ireland sections had moved.** Re-accepting their scopes surfaced a fingerprint
change on both — `a1ccc376…` → `9795b2f4…` and `f105dae7…` → `9ff3b260…`. An observation is not a
verification, so the claims were re-read rather than accepted on the fingerprint alone. Every
quotation both records rest on is still present verbatim:

- s51: "For the purposes of this Part there shall be a Police Ombudsman for Northern Ireland";
  "corporation sole"; "the efficiency, effectiveness and independence of the police complaints
  system"; "the confidence of the public and of members of the police force in that system"
- s55: "The Chief Constable shall refer to the Ombudsman any matter which appears to the Chief
  Constable to indicate that conduct of a member of the police force may have resulted in the death
  of some other person"

The change is in the surrounding editorial apparatus, not in the provisions.

**Which is itself a finding about the scope, not the anchors.** A `document` scope on
legislation.gov.uk includes the "Changes and effects yet to be applied" block. That block is
rewritten whenever the editorial team records a new effect anywhere in the Act — one page already
carries an effect from a 2026 Act — so these sources will report content changes that have nothing
to do with the provision cited. That is review noise generated by the scope, and it is recorded here
rather than fixed, because narrowing a scope is a different decision from auditing an anchor and
should be made on its own evidence.

---

## 6. What this audit does not establish

- Whether any anchor is the **best** available on its page. The question asked was whether each one
  does the job it claims, not whether a better string exists.
- Anything about multi-word anchors, which were counted but not judged.
- Anything about the twenty-two pages' content beyond the presence of the strings named here. The
  claims in each record were re-read only where a fingerprint had moved.
