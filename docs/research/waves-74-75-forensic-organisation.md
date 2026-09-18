# Waves 74–75 — forensic organisation: what was read, and what refused to be

The `forensics` module was deferred in all thirty-two dossiers. Every deferral gave the same
reason in its own wording: the institutional organisation of forensic services had not been read,
and forensics is a safety-sensitive section where an under-sourced description is specifically
forbidden.

These two waves did the reading. **Six of thirty-two are published.** This document records the
attempt, because the expensive part was not writing the pages — it was finding out which providers
publish a usable page at all, and that work should not be repeated by guesswork.

---

## 1. What the six show

The forensic function is comparable across them. The institutional home is not.

| System      | Where forensic science sits                                            |
| ----------- | ---------------------------------------------------------------------- |
| Netherlands | an agency of the Ministry of Justice and Security                      |
| Ireland     | an associated office of the Department of Justice                      |
| Portugal    | a State Laboratory acting within the administration of justice         |
| Singapore   | inside the health-products regulator, beside the national blood supply |
| New Zealand | a Crown research institute selling services to the police              |
| **Germany** | **inside the federal police itself**                                   |

The first five are the finding. A reader from a system where forensic science is a police function
would assume all of them are police laboratories, and not one is. Germany is published as the
counter-case, and it is the reason the observation is worth anything: with only the five, "forensic
science sits outside the police" would read as a general truth rather than as a difference between
systems.

Germany also carries the **only accreditation statement in the set** — DIN EN ISO/IEC 17025 as a
testing laboratory, 17020 as an inspection body. Every other published page states that
accreditation was not established for its system, and those statements are accurate rather than
formulaic: the providers' own pages did not carry it.

**Germany's page describes the federal institute only.** German policing is overwhelmingly a Land
matter and the Länder have their own institutes doing most of the casework. That limit is on the
page, because a federal page read as a national one would be the more damaging error.

---

## 2. The discovery record

Twenty-six candidate URLs were probed across four rounds. The hit rate was **9 of 26**, and only
7 of those carried a usable institutional statement rather than navigation.

### Usable

| Key                      | URL                                                                    |
| ------------------------ | ---------------------------------------------------------------------- |
| `nl-nfi-over`            | `forensischinstituut.nl/over-het-nfi`                                  |
| `ie-fsi-about`           | `forensicscience.ie/`                                                  |
| `pt-inmlcf-sobre`        | `inmlcf.mj.pt/`                                                        |
| `sg-hsa-about`           | `hsa.gov.sg/about-us`                                                  |
| `nz-phf-forensic`        | `esr.cri.nz/expertise/forensic-science/`                               |
| `de-bka-kriminaltechnik` | `bka.de/DE/UnsereAufgaben/Ermittlungsunterstuetzung/Kriminaltechnik/…` |

### Answered, but with navigation rather than a statement

`anzpaa.org.au/forensic-science`, `poliisi.fi/en/national-bureau-of-investigation`,
`policie.cz/clanek/kriminalisticky-ustav-praha.aspx` (an archived-site notice),
`nfs.go.kr/site/nfs/main.do`, `retsmedicin.ku.dk/english/`, `saps.gov.za/faqdetail.php?fid=13`,
`gob.mx/fgr`, `rcmp-grc.gc.ca/en/forensic-science-and-identification-services` (landed on the
force's homepage), `nfsu.ac.in/`.

### Declined an automated request

| Host                | Behaviour                                                             |
| ------------------- | --------------------------------------------------------------------- |
| `fbi.gov`           | HTTP 403                                                              |
| `interieur.gouv.fr` | HTTP 403 — already recorded in this platform's access-limitation list |
| `incc.fgov.be`      | HTTP 403                                                              |
| `astynomia.gr`      | HTTP 403                                                              |

No bot protection was bypassed, no proxy rotated, no browser spoofed, no CAPTCHA solved.

### Not found at the URL tried

`polisen.se` (three separate paths for the Nationellt forensiskt centrum), `mjusticia.gob.es`
(three paths for the INTCF), `clkp.policja.pl`, `poliziadistato.it`, `fedpol.admin.ch`,
`afp.gov.au`, `gov.br/pf`, `nrips.go.jp` (DNS failure).

**These are failed guesses, not refusals**, and the distinction matters for whoever tries next: a
404 here means this wave did not find the right path, not that the provider publishes nothing.
Sweden, Spain, Poland, Italy, Switzerland, Australia, Brazil and Japan are therefore live
candidates rather than closed ones.

---

## 3. Defects found in the sources, recorded rather than hidden

- **`forensicscience.ie`** serves three placeholder banners containing lorem ipsum text. That is a
  defect on the publisher's site, not editorial content, and nothing is drawn from them.
- **The New Zealand provider** presents itself as **PHF Science** while its address remains
  `esr.cri.nz`, the Institute of Environmental Science and Research. Both names appear on the
  material read. Neither is asserted here as having superseded the other, because nothing read
  establishes which.

---

## 4. What every published page refuses to say

Each of the six rests on a single source: the provider describing itself. That is enough to place
an institution and not enough for anything else, so each page states the same three absences:

1. the police's own technical capability, and where the boundary falls;
2. accreditation and quality standards (except Germany, which publishes them);
3. how a defence obtains an independent examination.

And none of them says anything about what a forensic technique can establish. A sentence about
accuracy, reliability or error rates would be a claim about evidence in criminal cases, and it
needs a different kind of source than an organisation's page about itself. A guard refuses that
vocabulary outright.

---

## 5. Twenty-six still deferred

Unchanged, with their reasons intact. The next batch has a shorter path than this one did: the
section above says which countries failed on a guessed URL rather than on a refusal, and those are
where to start.
