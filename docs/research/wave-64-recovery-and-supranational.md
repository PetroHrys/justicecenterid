# Wave 64 — candidate recovery, and the supranational question

**INTERNAL. NOT PUBLISHED.**

Two decisions. **One institution recovered from sixty-four retries. Supranational bodies
declined — the family is not coherent.**

---

## Part A — bounded candidate recovery

### How the set was chosen

The Wave 57 register holds 148 declined candidates. Sixty-four were retried, chosen by:

1. **Likelihood the failure was transient** — connection errors, timeouts and 5xx first.
2. **Jurisdictional coverage** — 59 of the 64 are in systems this platform does not yet carry.
3. **Institutional distinctiveness.**

**Every candidate that returned HTTP 403 in Wave 57 was excluded.** Twenty-three of them. A bot
wall is a refusal, not a transient failure, and retrying one is hammering it. No bot protection
was bypassed, no proxy rotated, no browser spoofed, no CAPTCHA solved, no archived third-party
copy used as current proof.

Method per candidate: retry the original official URL, then the site root so the institution's
own navigation could be followed. No guessed deep paths.

### Result

| Classification                       | Count |
| ------------------------------------ | ----- |
| **Recovered and accepted**           | **1** |
| Recovered but insufficient           | 13    |
| Still access-blocked or unreachable  | 42    |
| Moved (path gone, replacement found) | 1     |
| Outside scope                        | 7     |

**The expectation was wrong, and that is the finding.** Twenty-five candidates were prioritised
because their failure looked transient — a connection error or a timeout. Almost all of them
failed again, identically. They were never transient; they are unreachable from here, and calling
them "transient" in Wave 57 was optimism rather than evidence.

The one that recovered did so for a different reason entirely: **the path had moved.** The
Botswana Police Service's own host did not answer, and the Government of Botswana's portal
carries a page about the service that quotes its establishing Act.

### The recovery: Botswana Police Service

Published. What the government's own page establishes:

- Official name, and the abbreviation **BPS**
- Established by Act of Parliament under **Section 6 of the Police Act, Cap. 21:01**
- The mandate **quoted from that Act**, not paraphrased: employed throughout Botswana to protect
  life and property, prevent and detect crime, repress internal disturbances, maintain security
  and public tranquility, apprehend offenders, bring offenders to justice, enforce the written
  laws with which it is directly charged, and generally maintain peace
- Its divisional and departmental structure

Two things it does **not** establish, and the record says so: the Police Act itself was not
fetched, so the section number and wording rest on the government's own citation; and the service
publishes no website of its own that could be verified — the only presence the page offers is a
social profile, which this platform does not treat as an official destination.

Botswana has no country dossier, so the institution joins the explicit dossier-less list, with a
policing-structure row in which almost every cell reads `unknown`.

---

## Part B — the supranational scope gate

**Verdict: DECLINED — FAMILY NOT COHERENT.**

The blocker is **taxonomy and family coherence, not evidence.** The evidence is the best in this
programme: two EU Regulations read directly from EUR-Lex, and INTERPOL's own constitutional
account.

### What the primary sources establish

| Body         | Instrument                                 | What it says                                                                                                                                                                                                                                                                                                                           |
| ------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Europol**  | Regulation (EU) 2016/794, read on EUR-Lex  | Article 4(5): **"Europol shall not apply coercive measures in carrying out its tasks."** Recital 1: it exists "to support and strengthen action by competent authorities of the Member States and their mutual cooperation"                                                                                                            |
| **Frontex**  | Regulation (EU) 2019/1896, read on EUR-Lex | A European Border and Coast Guard standing corps of 10,000 operational staff **"with executive powers, where applicable"**. European border management is "a shared responsibility of the Agency and the national authorities", and **"Member States retain the primary responsibility for the management of their external borders"** |
| **INTERPOL** | Its own account of itself                  | "Our full name is the International Criminal Police Organization and we are an inter-governmental organization… we help police in [196 member countries] to work together". National Central Bureaux are run by national police officials                                                                                              |

### Why that is a decline rather than a publication

The three are **not the same kind of body**, and the law is unusually explicit about it:

- **Europol is statutorily forbidden coercive measures.** Frontex's standing corps has executive
  powers where applicable. One regulation withholds exactly what the other grants. Filing them in
  one family would assert a similarity that EU law denies in terms.
- **INTERPOL is not in the EU legal order at all.** It is an inter-governmental organisation whose
  members are states. Europol and Frontex are agencies of a supranational legal order. "They are
  all international" is a statement about geography, not about institutions.
- **None of them is a police force.** INTERPOL is not an international police force; Europol is
  not an EU police force; Frontex is not equivalent to either. Hosting cooperation between police
  services does not create operational policing authority, and a standing corps does not make
  every parent agency a police service.

Gate criterion 1 asks for **three bodies that fit one coherent, accurately named family**. There
is no such name. "Supranational policing body" is false for Europol. "International police
cooperation body" is false for Frontex. "EU agency" is a legal-order category, not a policing
family — and it would put Frontex beside CEPOL, which this platform already publishes as a
_training_ institution in a different registry.

Gate criterion 2 asks whether existing families can represent them **without distortion**. They
cannot. `criminal-investigation-agency` is wrong for a body that does not investigate;
`police-governance-body` is wrong for a body that governs no police; `border-or-coast-enforcement`
holds national bodies that own their borders, which is the opposite of Frontex's relationship to
one.

### The model changes that were refused

Publishing any of them would need, at minimum:

- a `PolicingLevel` value for something that is not a tier of a state's government;
- a new family with fewer than three coherent members;
- a country identity for a body that has no country. ISO 3166-1 exceptionally reserves `EU`,
  which the training registry already uses for CEPOL — but **INTERPOL has no code at all**, and
  inventing one is forbidden. A fictional country record is forbidden. A nullable escape hatch
  added for two famous candidates is forbidden.

Each of those is a corpus-wide change made for two or three records. The `countryCode` field is
load-bearing for 91 institutions, 45 comparison rows and every country page; overloading it so
that three entries can mean something else would degrade all of them.

**No famous institution gets an exception.** The three-member family rule is not weakened. The
research is preserved here so a later wave can reverse the decision cheaply if a third genuinely
coherent member appears — or if the model gains a scope concept for reasons of its own.

### What would change the verdict

A `scope` or `legalOrder` concept designed for the **whole** corpus rather than for these
candidates — one that keeps country, territory, regional organisation, supranational legal order
and international organisation distinct, and that leaves the existing 91 institutions meaning
exactly what they mean now. That is a modelling programme, not a footnote to a research one.
