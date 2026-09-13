# Wave 36 — named police organisations: research findings

**INTERNAL. NOT PUBLISHED.**

Research and publication date: 2026-09-13. Branch:
`feat/global-police-discovery-expansion-waves-36-40`.

---

## 1. What was built, and why it is a new entity family

Wave 35 specified this family and declined to build it on two verified institutions. The
threshold it set — twelve or more institutions content-confirmed on official sources across
six or more systems — is cleared here by **56 institutions across 30 systems**.

`/institutions` remains a taxonomy of 17 kinds of body. `/police-organisations` is the
directory of named ones. The separation is asserted by test, not merely documented: a guard
fails if an `InstitutionType` ever grows an `officialUrl`.

## 2. Corpus

| Measure                   | Value |
| ------------------------- | ----: |
| Institutions researched   |    56 |
| Institutions published    |    56 |
| Systems represented       |    30 |
| Institution families used |    12 |
| New source records        |    21 |
| Existing sources reused   |    25 |

Families: national police 19, specialist national service 7, gendarmerie 6, federal police 6,
criminal investigation agency 5, state police 4, police governance body 3, regional police 2,
and one each of municipal, provincial, transport and border/coast.

Systems: AT, AR, AU, BE, BR, CA, CH, CZ, DE, DK, ES, FI, FR, GB, GB-SCT, ID, IE, IT, JP, KE,
NG, NL, NO, NZ, PL, PT, SE, SG, US, ZA.

## 3. What the research established that the corpus did not already know

**A name never tells you what a body does.** Germany and Austria each have a Bundespolizei and
a Bundeskriminalamt, and in each pair the two are different kinds of body. The German
Bundespolizei polices borders, railways and aviation and commands none of the sixteen Land
forces; the Austrian Bundespolizei is the general national police for the whole country, and
its nine Landespolizeidirektionen are federal authorities rather than Land forces. Both pages
now say so, because a guard demanded it.

**"Federal" is not one thing.** In Belgium the Federal Police is one of two levels of a single
integrated service — the Law of 7 December 1998 puts it in those words. In Brazil the Polícia
Federal holds the Union's judicial-police function exclusively. In Switzerland fedpol states
outright that "Switzerland does not have a national police force" and that it "is not a
superordinate authority".

**Some of the most important bodies in a policing system do not police.** Japan's National
Public Safety Commission supervises the National Police Agency, which coordinates and sets
standards while prefectural forces carry out the policing. Finland's National Police Board
directs operational activity without being a force. A `police-governance-body` family exists
because flattening these into "national police" would misdescribe both systems, and a guard
fails if a governance body is ever described as patrolling or arresting.

**A police force need not be defined by a place.** British Transport Police polices an estate
across three legal systems under the Department for Transport. Brazil's Polícia Rodoviária
Federal polices a road network. Denmark gives a national investigative unit the same
constitutional position in its organisation as a geographical district — "the 15th police
district is the Special Crime Unit".

**Indonesia is the outlier on accountability.** Every other national force in the registry
answers to a minister or a commission. Article 8 of Law No. 2 of 2002 puts POLRI under the
President, with the Kapolri responsible to the President directly.

**Nigeria states the federation rule in the strongest terms anywhere in the corpus.** Section
214(1): "there shall be a police force for Nigeria … no other police force shall be
established for the Federation or any part thereof." Thirty-six states, one police force.

## 4. Candidate classification

| Decision                             | Count | Examples                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------ | ----: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PUBLISH                              |    56 | see registry                                                                                                                                                                                                                                                                                                                                                    |
| DEFER — host unreachable             |    14 | Metropolitan Police Service, PSNI, Police nationale (official site), Gendarmerie nationale (official site), Polícia de Segurança Pública (own site), Mossos d'Esquadra, Ontario Provincial Police, Toronto Police Service, Queensland Police Service, NSW Police Force, Hellenic Police, Nigeria Police Force (own site), Kenya NPS (own site), SAPS (own site) |
| DEFER — status unresolved            |     1 | Guardia Nacional (Mexico): the only official page read is dated 2019 and describes the body as attached to the SSPC under civil command. A 2024 constitutional reform is widely reported to have changed that. The current position could not be verified from an official source reachable here, so nothing is published rather than something stale.          |
| DEFER — sourced only by name         |     1 | Policía Nacional de Colombia: the official site confirmed the name but not the ministry or mandate, and Colombia has no country dossier.                                                                                                                                                                                                                        |
| ALIAS, not a second entity           |     1 | Cuerpo Nacional de Policía → Policía Nacional (Spain)                                                                                                                                                                                                                                                                                                           |
| NOT AN ENTITY — a family, not a body |     2 | Belgium's local police zones; Germany's sixteen Land forces as a group                                                                                                                                                                                                                                                                                          |

Four institutions named in the Norwegian police's own organisation page — Kripos, Økokrim,
Utrykningspolitiet and the others — were deliberately **not** given pages. The page lists the
units without describing what any of them does, and four entity pages saying only "this is a
special agency of the Norwegian police" would be the thin-page failure the programme forbids.
They are named inside the Politiet entry instead.

## 5. Blocked and unreachable hosts

Recorded so a later wave does not re-discover them.

**HTTP 403 to automated requests:** `met.police.uk`, `psni.police.uk`,
`police-nationale.interieur.gouv.fr`, `gendarmerie.interieur.gouv.fr`, `legifrance.gouv.fr`,
`fbi.gov`, `npf.gov.ng`, `astynomia.gr`, `police.be`, `mypolice.qld.gov.au`,
`police.nsw.gov.au`, `police.uk`, `torontopolice.on.ca`.

**Connection refused from this network:** `psp.pt`, `diputados.gob.mx`,
`nationalpolice.go.ke`, `cbi.gov.in`, `carabineros.cl`.

**TLS certificate unverifiable:** `saps.gov.za`.

**Redirect loop:** `police.go.kr` (English organisation pages).

**Pages returning navigation only:** `opp.ca`, `politiet.no` (Kripos subpage).

This is close to half of the official hosts attempted. It is the binding constraint on the
size of this corpus, and Wave 35 predicted exactly that.

## 6. Schema decisions

- **`PoliceInstitution` is a new interface**, not an extension of `InstitutionType`. The Wave
  35 reasoning is unchanged and is now enforced by test.
- **`countryCode` is the primary geographic key, `countrySlug` is optional.** The United
  Kingdom has no country dossier, and Police Scotland exists regardless. Keying the family to
  dossier slugs would have made publishable institutions unpublishable for an unrelated reason.
- **`officialUrlSourceId` is required whenever `officialUrl` is set**, and a guard checks the
  two share a host. A domain that looks right is not a verified official presence.
- **No `parentInstitution` field was added.** It was drafted and removed: the real cases are
  `oversightNote` (a ministry, which is not an institution in this registry) and containment
  within a service (Kenya), and a generic parent-child graph would have invited exactly the
  inferred-from-naming relationships the programme forbids.
- **No `establishedOn` field.** Only two sources gave a founding date, and a field present on
  two records of 56 invites being filled from memory.

## 7. Known limitations carried forward

- France's two national forces are published from legislation and the shared code of ethics
  only. No official URL is published for either, because no official page could be read.
- The territorial division of work between Police nationale and Gendarmerie nationale, and
  between Policía Nacional and Guardia Civil, is **not established** on any page here.
- Twelve institutions are published without an official URL for the same reason.
- Several entries establish existence, placement and name but not mandate — the four Argentine
  federal forces, the Guardia di Finanza, the Finnish agencies. Each says so on the page.
- No image, no logo and no insignia appears on any institution page. That is Wave 39's problem,
  and publishing a force's badge without a licence would have been the easiest way to break the
  image policy Wave 33 made enforceable.
