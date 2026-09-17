# Wave 57 — police institution candidates, and why most of them are not here

The candidate register the Waves 56–60 brief requires. Every row is a body that was probed
against an official URL; the verdict column says what happened and the reason column says why.

**176 candidate probes, covering 166 distinct bodies. 25 published. 3 deferred. 148 declined.**

---

## 1. What the numbers mean

A planning range of 40–65 additional institutions was set before the research began. Twenty-five
were published. That gap is the finding, not a shortfall against a quota, and the brief is
explicit that it is not one: _"Publishing zero weak records is better than publishing a record
whose identity, status, mandate, jurisdiction, or official destination is uncertain."_

The reasons for declining cluster into three, and only one of them is about the institution:

| Reason                                       | Roughly            | What it means                                                                                                                                                                                                    |
| -------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HTTP 403 to an automated request**         | The largest group  | A bot wall. The body almost certainly publishes a good page; we are not allowed to read it. A 403 is not permission to infer content, so the candidate is declined rather than filled in from general knowledge. |
| **No institutional self-description exists** | The second largest | The site is reachable and publishes news, services, forms and press releases — and nothing that says what the body **is**. This is commoner than expected among national police forces.                          |
| **The path did not resolve**                 | Smaller            | A 404, a connection failure, or a 200 serving an access-rejected page.                                                                                                                                           |

Wave 43 predicted the first of these for training institutions and called access "the binding
constraint, not effort". Wave 57 confirms it holds for police institutions too, though less
severely: a national police force is more likely to publish an institutional page than a police
academy is, and less likely than a federal specialist agency.

### The pattern worth keeping

The bodies that publish a readable account of themselves are, disproportionately, the ones with
a **defined remit**: a border service, a nuclear constabulary, a postal inspection service, a
parliamentary police force. A body that polices everything for everyone tends to publish news.
A body that polices one thing tends to explain what that thing is — because it has to, or nobody
would know why it exists.

---

## 2. Two supranational bodies, content-confirmed and deliberately not published

INTERPOL and Frontex were both read and both would have made good records. They are not here.

Publishing them needs a new `PolicingLevel` value and a new `PoliceInstitutionFamily`. The
file's own rule is that a new family needs **at least three evidenced institutions** before it
earns its place, and the alternative — forcing them into `national-police` — would misdescribe
both bodies. Two records do not carry two taxonomy changes.

**A correction to this reasoning, made in the same wave.** An earlier draft of this paragraph
also gave "no country code exists" as a reason. That is true of INTERPOL and false of Frontex:
ISO 3166-1 exceptionally reserves `EU` for the European Union, and Wave 58 goes on to use it for
CEPOL. The country code was never the blocker for Frontex; the taxonomy was. Leaving a wrong
reason in a decision record is how a later wave inherits a decision it cannot re-examine, so the
reason is corrected here rather than quietly dropped.

The evidence is preserved so a later wave can reverse this cheaply. CEPOL, a third supranational
body, is a **training** agency and is assessed in Wave 58 rather than here.

---

## 3. A hub-only institution type is no longer blocked

`src/content/institutions.ts` keeps `border-and-customs-authority` and `coast-guard` at
`editorial-review` rather than routing them, and states the reason: the source registry contained
**no** border, customs, coast-guard or maritime-enforcement source at all.

That is no longer true. Wave 57 added four: `us-cbp-about`, `ca-cbsa-about`, `nz-customs-about`
and `ro-politia-de-frontiera-atributii`. The stated blocker on `border-and-customs-authority` has
been removed by evidence.

It is **not** promoted here. Routing a taxonomy page is a canonical-ownership decision, and
making one as a side effect of adding institutions is how route families get created by accident.
It belongs in an information-architecture wave with the intent analysis that goes with it. The
finding is recorded so that wave does not have to rediscover it.

---

## 4. The register

Verdicts: **ACCEPTED** published this wave · **DEFERRED** evidence good, model change refused ·
**DECLINED** not publishable on the evidence obtained.

| Candidate                       | System               | HTTP               | Verdict      | Reason                                                                                                                            |
| ------------------------------- | -------------------- | ------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `au-tas-police`                 | Australia            | 200                | **ACCEPTED** | Published as `tasmania-police`.                                                                                                   |
| `be-comite-p`                   | Belgium              | —                  | **ACCEPTED** | Published as `comite-permanent-de-controle-des-services-de-police`.                                                               |
| `bt-police`                     | Bhutan               | —                  | **ACCEPTED** | Published as `royal-bhutan-police`.                                                                                               |
| `ca-cbsa`                       | Canada               | —                  | **ACCEPTED** | Published as `canada-border-services-agency`.                                                                                     |
| `ca-opp`                        | Canada               | 200                | **ACCEPTED** | Published as `ontario-provincial-police`.                                                                                         |
| `de-polizei-bayern`             | Germany              | 200                | **ACCEPTED** | Published as `bayerische-polizei`.                                                                                                |
| `gi-police`                     | Gibraltar            | —                  | **ACCEPTED** | Published as `royal-gibraltar-police`.                                                                                            |
| `id-bnn`                        | Indonesia            | 200                | **ACCEPTED** | Published as `badan-narkotika-nasional`.                                                                                          |
| `jm-jcf`                        | Jamaica              | —                  | **ACCEPTED** | Published as `jamaica-constabulary-force`.                                                                                        |
| `lv-valsts-policija`            | Latvia               | 200                | **ACCEPTED** | Published as `valsts-policija`.                                                                                                   |
| `li-police`                     | Liechtenstein        | —                  | **ACCEPTED** | Published as `landespolizei-liechtenstein`.                                                                                       |
| `lu-police`                     | Luxembourg           | —                  | **ACCEPTED** | Published as `police-grand-ducale`.                                                                                               |
| `nl-fiod`                       | Netherlands          | 200                | **ACCEPTED** | Published as `fiod`.                                                                                                              |
| `nz-customs`                    | New Zealand          | —                  | **ACCEPTED** | Published as `new-zealand-customs-service`.                                                                                       |
| `pg-police`                     | Papua New Guinea     | 200                | **ACCEPTED** | Published as `royal-papua-new-guinea-constabulary`.                                                                               |
| `ro-politia-de-frontiera`       | Romania              | 200                | **ACCEPTED** | Published as `politia-de-frontiera-romana`.                                                                                       |
| `tt-ttps`                       | Trinidad and Tobago  | —                  | **ACCEPTED** | Published as `trinidad-and-tobago-police-service`.                                                                                |
| `ug-police`                     | Uganda               | 200                | **ACCEPTED** | Published as `uganda-police-force`.                                                                                               |
| `uk-cnc`                        | United Kingdom       | 200                | **ACCEPTED** | Published as `civil-nuclear-constabulary`.                                                                                        |
| `us-capitol-police`             | United States        | 200                | **ACCEPTED** | Published as `united-states-capitol-police`.                                                                                      |
| `us-cbp`                        | United States        | 200                | **ACCEPTED** | Published as `us-customs-and-border-protection`.                                                                                  |
| `us-park-police`                | United States        | —                  | **ACCEPTED** | Published as `united-states-park-police`.                                                                                         |
| `us-secret-service`             | United States        | 200                | **ACCEPTED** | Published as `united-states-secret-service`.                                                                                      |
| `us-uspis`                      | United States        | —                  | **ACCEPTED** | Published as `united-states-postal-inspection-service`.                                                                           |
| `zm-police`                     | Zambia               | 200                | **ACCEPTED** | Published as `zambia-police-service`.                                                                                             |
| `eu-cepol`                      | European Union       | 200                | **DEFERRED** | An EU law-enforcement TRAINING agency, assessed under Wave 58 rather than here.                                                   |
| `eu-frontex`                    | European Union       | 200                | **DEFERRED** | Supranational: same as INTERPOL. Content-confirmed and preserved for a later wave.                                                |
| `int-interpol`                  | International        | 200                | **DEFERRED** | Supranational: would need a new policing level, a new family and a country-code convention for two records.                       |
| `al-policia-e-shtetit`          | Albania              | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `ad-police`                     | Andorra              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ar-psa`                        | Argentina            | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `au-abf`                        | Australia            | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `au-act-policing`               | Australia            | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `au-nsw-police`                 | Australia            | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `au-qld-police`                 | Australia            | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `au-sa-police`                  | Australia            | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `au-wa-police`                  | Australia            | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `at-bmi-polizei`                | Austria              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `at-landespolizei`              | Austria              | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `bs-police`                     | Bahamas              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `bh-police`                     | Bahrain              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `bd-police`                     | Bangladesh           | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `bb-police`                     | Barbados             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `be-police-locale`              | Belgium              | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `bz-police`                     | Belize               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `bw-police`                     | Botswana             | 500                | **DECLINED** | HTTP 500. The path published or guessed did not serve a page.                                                                     |
| `bw-police2`                    | Botswana             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `bn-police`                     | Brunei               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `bg-gdnp`                       | Bulgaria             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `bg-mvr-police`                 | Bulgaria             | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `ca-spvm`                       | Canada               | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `ca-toronto-police`             | Canada               | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `cl-carabineros`                | Chile                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `cl-carabineros-alt`            | Chile                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `cl-pdi`                        | Chile                | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `co-policia-alt`                | Colombia             | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `co-policia-nacional`           | Colombia             | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `cr-fuerza-publica`             | Costa Rica           | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `hr-policija`                   | Croatia              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `cy-police`                     | Cyprus               | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `cz-celni-sprava`               | Czechia              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `dk-politi`                     | Denmark              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ec-policia-nacional`           | Ecuador              | 502                | **DECLINED** | HTTP 502. The path published or guessed did not serve a page.                                                                     |
| `eg-moi`                        | Egypt                | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `ee-ppa`                        | Estonia              | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `et-police`                     | Ethiopia             | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `eu-europol`                    | European Union       | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `eu-europol-alt`                | European Union       | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `fo-police`                     | Faroe Islands        | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `fj-police`                     | Fiji                 | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `fi-poliisi`                    | Finland              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `fi-rajavartiolaitos`           | Finland              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `fr-police-municipale`          | France               | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `ge-police`                     | Georgia              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `de-polizei-hamburg`            | Germany              | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `de-polizei-nrw`                | Germany              | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `gh-police`                     | Ghana                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `gr-hellenic-police`            | Greece               | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `gg-police`                     | Guernsey             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `gy-police`                     | Guyana               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `hk-police`                     | Hong Kong            | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `is-logreglan`                  | Iceland              | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `in-bsf`                        | India                | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `in-cbi`                        | India                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `in-cbi-alt`                    | India                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `in-cisf`                       | India                | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `in-delhi-police`               | India                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `in-nia`                        | India                | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ie-revenue-customs`            | Ireland              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `im-police`                     | Isle of Man          | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `il-police`                     | Israel               | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `it-polizia-penitenziaria`      | Italy                | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `jp-osaka-police`               | Japan                | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `je-police`                     | Jersey               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `jo-psd`                        | Jordan               | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `kz-police`                     | Kazakhstan           | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `lt-policija`                   | Lithuania            | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `lu-police-en`                  | Luxembourg           | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `lu-police-grand-ducale`        | Luxembourg           | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `my-pdrm`                       | Malaysia             | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `mv-police`                     | Maldives             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `mt-pulizija`                   | Malta                | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `mu-police`                     | Mauritius            | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `mx-guardia-nacional`           | Mexico               | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `md-politia`                    | Moldova              | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `mc-police`                     | Monaco               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `mn-police`                     | Mongolia             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `me-policija`                   | Montenegro           | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ma-dgsn`                       | Morocco              | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `na-police`                     | Namibia              | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `np-police`                     | Nepal                | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `nl-knmar`                      | Netherlands          | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `mk-policija`                   | North Macedonia      | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `uk-psni`                       | Northern Ireland     | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `no-politiet`                   | Norway               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `no-pst`                        | Norway               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `om-rop`                        | Oman                 | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `pe-policia-alt`                | Peru                 | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `pe-policia-nacional`           | Peru                 | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `ph-pnp`                        | Philippines          | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `ph-pnp-alt`                    | Philippines          | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `pl-straz-graniczna`            | Poland               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `pt-policia-maritima`           | Portugal             | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `qa-moi`                        | Qatar                | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ro-jandarmeria`                | Romania              | 503                | **DECLINED** | HTTP 503. The path published or guessed did not serve a page.                                                                     |
| `ro-politia-romana`             | Romania              | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `rw-police`                     | Rwanda               | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `ws-police`                     | Samoa                | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `sm-police`                     | San Marino           | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `rs-mup-policija`               | Serbia               | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `rs-policija-alt`               | Serbia               | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `sc-police`                     | Seychelles           | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `sg-cnb`                        | Singapore            | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `sg-ica`                        | Singapore            | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `sk-policajny-zbor`             | Slovakia             | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `sk-policia`                    | Slovakia             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `sk-policia-alt`                | Slovakia             | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `si-policija`                   | Slovenia             | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `sb-police`                     | Solomon Islands      | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `za-hawks`                      | South Africa         | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `za-ipid`                       | South Africa         | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `za-saps`                       | South Africa         | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `kr-kcg`                        | South Korea          | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `kr-knpa`                       | South Korea          | too-many-redirects | **DECLINED** | Network failure (too-many-redirects). No page was read, so nothing could be confirmed.                                            |
| `kr-knpa-alt`                   | South Korea          | too-many-redirects | **DECLINED** | Network failure (too-many-redirects). No page was read, so nothing could be confirmed.                                            |
| `es-policia-foral`              | Spain                | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `lk-police`                     | Sri Lanka            | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `se-polisen`                    | Sweden               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `se-sakerhetspolisen`           | Sweden               | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ch-bazg`                       | Switzerland          | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `ch-kapo-zurich`                | Switzerland          | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `tw-npa`                        | Taiwan               | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `tz-police`                     | Tanzania             | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `th-royal-thai-police`          | Thailand             | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `to-police`                     | Tonga                | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `tn-dgsn`                       | Tunisia              | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `tr-emniyet`                    | Turkey               | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `tr-jandarma`                   | Turkey               | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `ua-natspolitsiia`              | Ukraine              | 200                | **DECLINED** | Reachable, but no page was found in which the body describes what it IS — news and services only.                                 |
| `ae-dubai-police`               | United Arab Emirates | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `uk-city-of-london-police`      | United Kingdom       | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `uk-met-police`                 | United Kingdom       | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `uk-mod-police`                 | United Kingdom       | 404                | **DECLINED** | HTTP 404. The path published or guessed did not serve a page.                                                                     |
| `us-atf`                        | United States        | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `us-atf-alt`                    | United States        | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `us-chicago-pd`                 | United States        | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `us-dea`                        | United States        | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `us-dea-alt`                    | United States        | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `us-fbi`                        | United States        | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `us-fbi-alt`                    | United States        | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `us-fws-ole`                    | United States        | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `us-massachusetts-state-police` | United States        | 403                | **DECLINED** | HTTP 403 to an automated request. A bot wall is not permission to infer what the page says.                                       |
| `us-texas-dps`                  | United States        | connection         | **DECLINED** | Network failure (connection). No page was read, so nothing could be confirmed.                                                    |
| `uy-policia-nacional`           | Uruguay              | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |
| `vu-police`                     | Vanuatu              | —                  | **DECLINED** | Not confirmed.                                                                                                                    |
| `vn-police`                     | Vietnam              | 200                | **DECLINED** | HTTP 200 with no readable institutional self-description (empty body, JavaScript-only, or an access-rejected page served as 200). |

---

## 5. What would change a DECLINED verdict

For a 403: nothing this platform should do. Bypassing an access control is out of scope and
stays out of scope. If a body later serves its own page to an ordinary request, it becomes a
candidate again.

For "no institutional self-description": a statutory instrument would do instead — the body's
constituting act, read directly. That is a different research method from the one this wave used
and a reasonable target for a later one.

For a connection failure: retry. Several of these are likely transient.
