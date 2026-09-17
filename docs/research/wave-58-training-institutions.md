# Wave 58 — the training-institution threshold, and the wave that met it

Wave 35 specified this family and refused to build it. Wave 43 re-ran the question and refused
again. Wave 58 ran it a third time and the threshold was met, so the family is published.

**57 candidate probes covering 54 distinct bodies, across 47 systems. 12 published. 45 declined.**

---

## 1. The threshold, unchanged

From `docs/research/training-institution-architecture.md`, written in Wave 35 and restated
verbatim in Wave 43:

> Build the entity family when **12 or more institutions are content-confirmed on official
> sources**, across at least 6 systems, each with: canonical name, operator, official URL,
> active status, and at least one training function.

Nothing in it was relaxed. It is worth being explicit about what was _not_ done, because each
would have produced a family a wave or two earlier:

- The **operator** requirement was not dropped. It is the reason five reachable, plainly genuine
  training academies are not here — Canada's Canadian Police College, Estonia's Academy of
  Security Sciences, Slovakia's Police Force Academy, Serbia's Criminalistic-Police University
  and India's SVP National Police Academy. Every one of them exists, every one of them trains
  police officers, and on the pages that could be read none of them says who runs it. "Probably
  the national police" is not a source.
- The **six-system** half was not quietly replaced by the twelve-institution half. Both are
  asserted, in separately named tests, so that deleting either one fails.
- **Commercial and advisory bodies were excluded rather than counted.** Canada's CPKN is a
  not-for-profit learning partner; ANZPAA is an advisory agency; Hungary's Ludovika is a
  public-service university with a law-enforcement faculty. Counting any of the three would have
  cleared the bar sooner and would have made the family mean less.

## 2. The twelve

| #   | Institution                              | System         | What establishes the operator                                                                                         |
| --- | ---------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Politieacademie                          | Netherlands    | Part of the police since 2017, a `zbo`, directly under the Ministry of Justice and Security                           |
| 2   | Politihøgskolen                          | Norway         | "politiets utdanningsinstitusjon" — the police's own education institution                                            |
| 3   | Deutsche Hochschule der Polizei          | Germany        | Borne by the interior ministries and interior senators of the federation and the Länder                               |
| 4   | Valsts policijas koledža                 | Latvia         | Founded in 2006 by the Cabinet of Ministers, subordinate to the State Police                                          |
| 5   | Institut Suisse de Police                | Switzerland    | Under a Conseil de fondation with parity across the three main national regions                                       |
| 6   | CEPOL                                    | European Union | An agency of the European Union                                                                                       |
| 7   | Sicherheitsakademie                      | Austria        | The education and research body for staff of the Federal Ministry of the Interior, under the Sicherheitspolizeigesetz |
| 8   | Poliisiammattikorkeakoulu                | Finland        | Named by the police as one of its own national units                                                                  |
| 9   | Home Team Academy                        | Singapore      | "a department of the Ministry of Home Affairs (MHA)"                                                                  |
| 10  | Federal Law Enforcement Training Centers | United States  | Transferred from Treasury to the Department of Homeland Security on 1 March 2003                                      |
| 11  | Academia Nacional de Polícia             | Brazil         | Published by the Polícia Federal as part of its own composition                                                       |
| 12  | Politiskolen                             | Denmark        | Published by the Danish police on politi.dk as its school                                                             |

Twelve institutions across twelve systems. The threshold asked for twelve across six.

## 3. What the family turned out to be about

Wave 35 guessed that the interesting thing would be the degree question. It is not — or rather,
it is downstream of something more basic.

**"Police academy" names at least three unrelated institutions.** Germany's DHPol teaches nobody
at entry: its central task is a two-year master's degree taken mid-career by serving officers,
and its students are already police. Denmark's Politiskolen is where a career begins. Norway's
Politihøgskolen publishes more continuing and post-qualification students than bachelor students,
so the largest part of its teaching is for people who are already officers. Three institutions,
one English word, and a reader who applies the word's ordinary meaning gets two of them wrong.

That is why `trainingFunctions` is a set rather than a type, and why the route family is named
**police training institutions** and not police academies. A URL is the hardest thing here to
change later.

**The degree question stays where it was.** `degreeAward` is `not-established` on nine of the
twelve records, and that is the honest answer rather than a gap: naming a bachelor programme is
not the same as stating a degree-awarding status. Only the DHPol states its own status plainly,
and it does so by pointing at a specific statute — inclusion in North Rhine-Westphalian higher
education law in December 2016. No field in this model can express recognition of a
qualification in another jurisdiction, and none ever should.

**A consortium that deliberately is not a merger.** Latvia's college entered a 2022 consortium
with two universities and the Interior Ministry, establishing an Internal Security Academy — and
states explicitly that this shares resources _without creating a new legal person_. An
arrangement that looks like a merger and says it is not one is exactly the thing a directory
would flatten, and the distinction decides which body awards what.

## 4. The rule that protects a reader

A training provider is not a recruiting authority. `recruitingAuthority` is required on every
record and reads `no` on eleven of twelve. The twelfth is Brazil's ANP, where the Polícia Federal
calls its own academy the entry point to the force — and even there the value is
`not-established` rather than `yes`, because whether the academy decides admission or receives
people the force has already recruited is not stated, and inferring it either way would be a
guess about the thing that matters most.

Every published page states the answer in its exported HTML, and a test asserts that on the
output rather than on the record: a field nobody renders protects nobody.

## 5. The register

| Candidate                     | System         | Verdict       | Reason                                                                                                                                                             |
| ----------------------------- | -------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `at-sipo-akademie`            | Austria        | **PUBLISHED** | Published as `sicherheitsakademie`.                                                                                                                                |
| `br-anp`                      | Brazil         | **PUBLISHED** | Published as `academia-nacional-de-policia`.                                                                                                                       |
| `dk-politiskolen`             | Denmark        | **PUBLISHED** | Published as `politiskolen`.                                                                                                                                       |
| `eu-cepol`                    | European Union | **PUBLISHED** | Published as `cepol`.                                                                                                                                              |
| `fi-polamk`                   | Finland        | **PUBLISHED** | Published as `poliisiammattikorkeakoulu`.                                                                                                                          |
| `de-dhpol`                    | Germany        | **PUBLISHED** | Published as `deutsche-hochschule-der-polizei`.                                                                                                                    |
| `lv-koledza`                  | Latvia         | **PUBLISHED** | Published as `valsts-policijas-koledza`.                                                                                                                           |
| `nl-politieacademie`          | Netherlands    | **PUBLISHED** | Published as `politieacademie`.                                                                                                                                    |
| `no-phs`                      | Norway         | **PUBLISHED** | Published as `politihogskolen`.                                                                                                                                    |
| `sg-home-team-academy`        | Singapore      | **PUBLISHED** | Published as `home-team-academy`.                                                                                                                                  |
| `ch-hochschule`               | Switzerland    | **PUBLISHED** | Published as `institut-suisse-de-police`.                                                                                                                          |
| `us-fletc`                    | United States  | **PUBLISHED** | Published as `federal-law-enforcement-training-centers`.                                                                                                           |
| `au-aipm`                     | Australia      | **DECLINED**  | Not reachable (timeout). Nothing was read, so nothing could be confirmed.                                                                                          |
| `au-anzpaa`                   | Australia      | **DECLINED**  | ANZPAA is a policing advisory agency, not a training institution.                                                                                                  |
| `be-anpa`                     | Belgium        | **DECLINED**  | Returned almost no content.                                                                                                                                        |
| `bt-police-training`          | Bhutan         | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `bg-akademia-mvr`             | Bulgaria       | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `ca-canadian-police-college`  | Canada         | **DECLINED**  | Reachable and clearly a training body, but its operator is not stated on the pages read. Operator is a required fact; DECLINED rather than assumed to be the RCMP. |
| `ca-cpc`                      | Canada         | **DECLINED**  | The Canadian Police Knowledge Network is a not-for-profit learning partner rather than a state training institution. Out of family.                                |
| `ca-cpc-about`                | Canada         | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `hr-policijska-akademija`     | Croatia        | **DECLINED**  | The academy path resolved to the ministry news page.                                                                                                               |
| `cz-policejni-akademie`       | Czechia        | **DECLINED**  | The site served an encoding-broken page with no readable institutional content.                                                                                    |
| `dk-politiskolen-about`       | Denmark        | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `ee-sisekaitse-about`         | Estonia        | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `ee-sisekaitseakadeemia`      | Estonia        | **DECLINED**  | Reachable and plainly a training academy, but no page was found stating who operates it. Operator is required; DECLINED.                                           |
| `fr-ensp`                     | France         | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `ge-police-academy`           | Georgia        | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `hu-nke`                      | Hungary        | **DECLINED**  | Ludovika University of Public Service is a public-service university with a law-enforcement faculty, not a police training institution. Out of family.             |
| `in-svpnpa`                   | India          | **DECLINED**  | Reachable; pages read describe IPS training and postings without establishing the academy’s own name, operator and status together.                                |
| `ie-garda-college`            | Ireland        | **DECLINED**  | No Garda College page resolved; the paths tried returned nothing readable.                                                                                         |
| `it-scuola-polizia`           | Italy          | **DECLINED**  | Reachable; no institutional account of a named school.                                                                                                             |
| `jm-police-academy`           | Jamaica        | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `jp-police-academy`           | Japan          | **DECLINED**  | No academy page resolved from the National Police Agency site.                                                                                                     |
| `ke-kenya-police-college`     | Kenya          | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `lt-mokykla`                  | Lithuania      | **DECLINED**  | The candidate resolved to a general university rather than a police training institution.                                                                          |
| `lt-vsat-mokykla`             | Lithuania      | **DECLINED**  | No police-school page resolved.                                                                                                                                    |
| `my-pdrm-academy`             | Malaysia       | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `nl-politieacademie-about`    | Netherlands    | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `nz-police-college`           | New Zealand    | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `ph-pnpa`                     | Philippines    | **DECLINED**  | Reachable; the site publishes news and recruitment promotion rather than an institutional account.                                                                 |
| `pl-wspol`                    | Poland         | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `pt-isccp`                    | Portugal       | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `ro-academia-politie`         | Romania        | **DECLINED**  | Reachable; the page describes faculties rather than establishing the academy’s operator and status.                                                                |
| `rs-kpu`                      | Serbia         | **DECLINED**  | Reachable; operator not stated on the page read.                                                                                                                   |
| `sk-akademia`                 | Slovakia       | **DECLINED**  | Reachable and states university status, but no page stating its operator resolved. DECLINED on the operator requirement.                                           |
| `sk-apz-about`                | Slovakia       | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `si-policijska-akademija`     | Slovenia       | **DECLINED**  | The academy path resolved to the general police site rather than to an academy page.                                                                               |
| `za-police-academy`           | South Africa   | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `za-saps-academy`             | South Africa   | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `kr-knpu`                     | South Korea    | **DECLINED**  | Returned almost no readable content.                                                                                                                               |
| `es-escuela-nacional-policia` | Spain          | **DECLINED**  | Returned almost no content.                                                                                                                                        |
| `se-polisutbildning`          | Sweden         | **DECLINED**  | The police site returned a 404 page for every training path tried.                                                                                                 |
| `tr-polis-akademisi`          | Turkey         | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `ug-police-training`          | Uganda         | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |
| `ua-police-academy`           | Ukraine        | **DECLINED**  | Not reachable (connection failure). Nothing was read, so nothing could be confirmed.                                                                               |
| `uk-college-of-policing`      | United Kingdom | **DECLINED**  | HTTP 403 to an automated request.                                                                                                                                  |
| `us-fbi-academy`              | United States  | **DECLINED**  | Reachable, but no page established the five facts the threshold requires.                                                                                          |

---

## 6. What Wave 43 got right

Wave 43 recorded that the binding constraint was "not research effort but that police training
institutions largely do not publish institutional pages about themselves in a form that can be
read". That held. What changed between Wave 43 and Wave 58 is not that the institutions started
publishing — it is that the search went wider (54 bodies rather than 12) and followed each
institution's own navigation rather than guessing paths.

The access pattern Wave 43 measured also held: of the bodies that could not be used, roughly a
third failed at the network rather than on their content.

## 7. What would add to the family

The five declined on the operator requirement are the nearest. Each needs one page, stating who
runs the institution. An enabling statute read directly would do as well, and is probably the
more reliable route: a police academy's constituting instrument says who operates it in terms,
where the academy's own website often assumes the reader knows.
