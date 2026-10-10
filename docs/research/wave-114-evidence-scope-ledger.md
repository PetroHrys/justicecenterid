# Wave 114 — evidence-scope inventory ledger

Every monitored source that carried no `evidenceScope` at the start of Waves 114–120, with the
state of its re-read. Each source ID is individually accountable here; the status column is
updated as later waves close entries.

Source bodies are never stored. This ledger records what a re-read found, not what it fetched.

## Starting set

**141 monitored sources with no evidence scope**, of which **56**
feed a comparison row directly.

## Re-read triage

| Class                     | Count | What it means                                                                                       |
| ------------------------- | ----- | --------------------------------------------------------------------------------------------------- |
| CANDIDATE-IN-DOCUMENT     | 53    | A claim-bearing phrase from the note survives in the `<main>` region. Scope directly.               |
| QUOTATIONS-ABSENT         | 49    | The note quotes text the served page does not carry. Address, page or claim must be re-established. |
| NOTE-CARRIES-NO-QUOTATION | 32    | The note states its propositions in prose. An anchor must be chosen from the document.              |
| CANDIDATE-IN-BODY-ONLY    | 5     | The evidence sits outside `<main>`. Body mode, argued in the note.                                  |
| HTTP-403                  | 1     | The publisher refuses an automated request.                                                         |
| FETCH-FAILED              | 1     | No response. Retry later; not a statement about the document.                                       |

## Ledger

Status: RESOLVED · CORRECTED · RECLASSIFIED · WITHDRAWN · RESIDUAL · PENDING.

Wave 132 closed the nine PDFs that Wave 124 had reclassified as availability-only: each now has an
evidence scope read against its extracted text. Three are CORRECTED because their records
misstated the edition they cite. See `docs/research/wave-132-pdf-evidence-migration.md`.
`C` marks a source feeding a comparison row. `R` marks a redirect observed on re-read.

| #   | Source ID                                      | J      | Type                       | Vol        | C   | R   | Host                           | Re-read                   | Status       |
| --- | ---------------------------------------------- | ------ | -------------------------- | ---------- | --- | --- | ------------------------------ | ------------------------- | ------------ |
| 1   | `ar-forces`                                    | AR     | government                 | structural | Y   |     | www.argentina.gob.ar           | NOTE-CARRIES-NO-QUOTATION | RESIDUAL     |
| 2   | `au-afp-act`                                   | AU     | legislation                | structural | Y   |     | www.legislation.gov.au         | QUOTATIONS-ABSENT         | RESOLVED     |
| 3   | `au-nt-police`                                 | AU     | institutional              | structural | Y   |     | pfes.nt.gov.au                 | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 4   | `au-victoria-police-about`                     | AU     | institutional              | structural | Y   |     | www.police.vic.gov.au          | NOTE-CARRIES-NO-QUOTATION | RESIDUAL     |
| 5   | `be-police-law-1998`                           | BE     | legislation                | structural | Y   |     | www.ejustice.just.fgov.be      | QUOTATIONS-ABSENT         | RESOLVED     |
| 6   | `br-pf-competencias`                           | BR     | institutional              | structural | Y   |     | www.gov.br                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 7   | `br-prf-competencias`                          | BR     | institutional              | structural | Y   |     | www.gov.br                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 8   | `bt-royal-bhutan-police-home`                  | BT     | institutional              | structural | Y   |     | rbp.gov.bt                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 9   | `bw-police-gov`                                | BW     | government                 | structural | Y   |     | www.gov.bw                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 10  | `ca-rcmp-act`                                  | CA     | legislation                | structural | Y   |     | laws-lois.justice.gc.ca        | QUOTATIONS-ABSENT         | CORRECTED    |
| 11  | `ca-rcmp-contract`                             | CA     | institutional              | structural | Y   |     | rcmp.ca                        | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 12  | `ch-fedpol`                                    | CH     | institutional              | structural | Y   |     | www.fedpol.admin.ch            | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 13  | `cz-police`                                    | CZ     | government                 | structural | Y   |     | policie.gov.cz                 | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 14  | `de-bka-home`                                  | DE     | institutional              | structural | Y   |     | www.bka.de                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 15  | `de-bundespolizei-home`                        | DE     | institutional              | structural | Y   | Y   | www.bundespolizei.de           | CANDIDATE-IN-DOCUMENT     | CORRECTED    |
| 16  | `de-polizei-berlin-dienststellen`              | DE     | institutional              | structural | Y   |     | www.berlin.de                  | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 17  | `dk-politi`                                    | DK     | government                 | structural | Y   |     | politi.dk                      | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 18  | `ee-politsei-piirivalveamet`                   | EE     | institutional              | structural | Y   |     | www.politsei.ee                | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 19  | `es-ertzaintza-home`                           | ES     | institutional              | structural | Y   | Y   | www.ertzaintza.euskadi.eus     | NOTE-CARRIES-NO-QUOTATION | RESIDUAL     |
| 20  | `es-guardia-civil-naturaleza-militar`          | ES     | institutional              | structural | Y   |     | web.guardiacivil.es            | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 21  | `es-lofcs`                                     | ES     | legislation                | structural | Y   |     | www.boe.es                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 22  | `es-policia-nacional-home`                     | ES     | institutional              | structural | Y   | Y   | www.policia.es                 | CANDIDATE-IN-DOCUMENT     | RESIDUAL     |
| 23  | `fi-intermin-police`                           | FI     | government                 | structural | Y   |     | intermin.fi                    | QUOTATIONS-ABSENT         | RESOLVED     |
| 24  | `uk-police-scotland-about`                     | GB-SCT | institutional              | structural | Y   |     | www.scotland.police.uk         | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 25  | `gi-royal-gibraltar-police-organisation`       | GI     | institutional              | structural | Y   |     | www.police.gi                  | QUOTATIONS-ABSENT         | RESOLVED     |
| 26  | `hu-rendorseg-feladata`                        | HU     | government                 | structural | Y   |     | www.police.hu                  | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 27  | `hu-rendorseg-szervezete`                      | HU     | government                 | structural | Y   |     | www.police.hu                  | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 28  | `ie-garda-about-us`                            | IE     | institutional              | structural | Y   |     | www.garda.ie                   | QUOTATIONS-ABSENT         | RESIDUAL     |
| 29  | `ie-garda-act-2005`                            | IE     | legislation                | structural | Y   |     | www.irishstatutebook.ie        | NOTE-CARRIES-NO-QUOTATION | CORRECTED    |
| 30  | `ie-garda-organisational-structure`            | IE     | institutional              | structural | Y   |     | www.garda.ie                   | QUOTATIONS-ABSENT         | RESOLVED     |
| 31  | `it-carabinieri-compiti-funzioni-dipendenze`   | IT     | institutional              | structural | Y   |     | www.carabinieri.it             | QUOTATIONS-ABSENT         | RESOLVED     |
| 32  | `it-interno-pubblica-sicurezza`                | IT     | government                 | structural | Y   |     | www.interno.gov.it             | QUOTATIONS-ABSENT         | RESOLVED     |
| 33  | `it-legge-121-1981`                            | IT     | legislation                | structural | Y   |     | presidenza.governo.it          | QUOTATIONS-ABSENT         | RESOLVED     |
| 34  | `jm-jcf-home`                                  | JM     | institutional              | structural | Y   |     | jcf.gov.jm                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 35  | `jp-npa-police-of-japan-2020`                  | JP     | government                 | structural | Y   |     | www.npa.go.jp                  | QUOTATIONS-ABSENT         | RESOLVED     |
| 36  | `ke-nps-act-cap84-iau`                         | KE     | legislation                | structural | Y   |     | new.kenyalaw.org               | QUOTATIONS-ABSENT         | RESOLVED     |
| 37  | `li-landespolizei-organisation`                | LI     | institutional              | structural | Y   |     | www.landespolizei.li           | QUOTATIONS-ABSENT         | RESOLVED     |
| 38  | `lu-police-about`                              | LU     | institutional              | structural | Y   |     | police.public.lu               | QUOTATIONS-ABSENT         | RESOLVED     |
| 39  | `lv-valsts-policija-mission`                   | LV     | institutional              | structural | Y   |     | www.vp.gov.lv                  | QUOTATIONS-ABSENT         | RESOLVED     |
| 40  | `ng-constitution`                              | NG     | legislation                | structural | Y   |     | nigeriarights.gov.ng           | QUOTATIONS-ABSENT         | CORRECTED    |
| 41  | `nl-gov-police`                                | NL     | government                 | structural | Y   | Y   | www.government.nl              | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 42  | `nl-marechaussee-defensie`                     | NL     | government                 | structural | Y   |     | www.defensie.nl                | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 43  | `nz-police-structure`                          | NZ     | government                 | structural | Y   |     | www.police.govt.nz             | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 44  | `nz-policing-act`                              | NZ     | legislation                | structural | Y   |     | policehumanrightsresources.org | QUOTATIONS-ABSENT         | CORRECTED    |
| 45  | `pg-rpngc-about`                               | PG     | institutional              | structural | Y   |     | rpngc.gov.pg                   | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 46  | `pl-police`                                    | PL     | legislation                | structural | Y   |     | api.sejm.gov.pl                | QUOTATIONS-ABSENT         | RESOLVED     |
| 47  | `pt-gnr-missao`                                | PT     | institutional              | structural | Y   |     | www.gnr.pt                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 48  | `pt-loic`                                      | PT     | legislation                | structural | Y   |     | www.policiajudiciaria.pt       | QUOTATIONS-ABSENT         | CORRECTED    |
| 49  | `se-polisen`                                   | SE     | government                 | structural | Y   |     | polisen.se                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 50  | `sg-spf`                                       | SG     | government                 | structural | Y   |     | www.police.gov.sg              | QUOTATIONS-ABSENT         | RESOLVED     |
| 51  | `tt-ttps-about`                                | TT     | institutional              | structural | Y   |     | ttps.gov.tt                    | QUOTATIONS-ABSENT         | RESOLVED     |
| 52  | `ug-police-history`                            | UG     | institutional              | structural | Y   |     | upf.go.ug                      | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 53  | `us-bjs-csllea-2018`                           | US     | government                 | structural | Y   |     | bjs.ojp.gov                    | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 54  | `us-nypd-about`                                | US     | institutional              | structural | Y   |     | www.nyc.gov                    | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 55  | `za-gov-police-portfolio`                      | ZA     | government                 | structural | Y   |     | www.gov.za                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 56  | `zm-police-about`                              | ZM     | institutional              | structural | Y   |     | zambiapolice.gov.zm            | QUOTATIONS-ABSENT         | RESOLVED     |
| 57  | `at-sicherheitsakademie`                       | AT     | government                 | structural |     | Y   | www.bmi.gv.at                  | QUOTATIONS-ABSENT         | RESOLVED     |
| 58  | `au-afp-actpolicing`                           | AU     | institutional              | structural |     | Y   | www.afp.gov.au                 | QUOTATIONS-ABSENT         | RESOLVED     |
| 59  | `au-tasmania-police-about`                     | AU     | institutional              | structural |     |     | www.police.tas.gov.au          | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 60  | `au-victoria-police-museum`                    | AU     | museum                     | structural |     |     | www.police.vic.gov.au          | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 61  | `be-comite-p-home`                             | BE     | institutional              | structural |     |     | comitep.be                     | HTTP-403                  | RESOLVED     |
| 62  | `br-anp-institucional`                         | BR     | government                 | structural |     |     | www.gov.br                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 63  | `ca-cbsa-about`                                | CA     | government                 | structural |     |     | www.canada.ca                  | QUOTATIONS-ABSENT         | RESOLVED     |
| 64  | `ca-ircc-mandate`                              | CA     | government                 | structural |     |     | www.canada.ca                  | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 65  | `ca-opp-who-we-are`                            | CA     | institutional              | structural |     |     | www.opp.ca                     | FETCH-FAILED              | RESOLVED     |
| 66  | `ca-rcmp-heritage-centre-national-museum`      | CA     | government                 | structural |     |     | www.canada.ca                  | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 67  | `ch-institut-suisse-police-organisation`       | CH     | institutional              | structural |     |     | www.institut-police.ch         | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 68  | `cz-muzeum-policie-historie`                   | CZ     | museum                     | structural |     |     | www.muzeumpolicie.cz           | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 69  | `cz-police-recruitment-requirements`           | CZ     | government                 | procedural |     |     | nabor.policie.gov.cz           | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 70  | `de-bayerische-polizei-about`                  | DE     | institutional              | structural |     |     | www.polizei.bayern.de          | QUOTATIONS-ABSENT         | RESOLVED     |
| 71  | `de-bayern-polizei-ausbildung`                 | DE     | government                 | procedural |     |     | team.polizei.bayern.de         | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 72  | `de-berlin-polizei-ausbildung`                 | DE     | government                 | procedural |     |     | 110prozent.berlin.de           | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 73  | `de-berlin-polizei-studium`                    | DE     | government                 | procedural |     |     | 110prozent.berlin.de           | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 74  | `de-dhpol-die-hochschule`                      | DE     | government                 | structural |     |     | www.dhpol.de                   | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 75  | `de-polizeihistorische-sammlung-berlin`        | DE     | museum                     | structural |     |     | www.berlin.de                  | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 76  | `dk-politimuseet-historie`                     | DK     | museum                     | structural |     |     | politi.dk                      | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 77  | `dk-politiskolen`                              | DK     | government                 | structural |     |     | politi.dk                      | QUOTATIONS-ABSENT         | RESOLVED     |
| 78  | `es-centro-fotografia-historica-guardia-civil` | ES     | archive                    | structural |     |     | web.guardiacivil.es            | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 79  | `es-lo-9-2015-regimen-personal`                | ES     | legislation                | structural |     |     | www.boe.es                     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 80  | `es-mossos-desquadra`                          | ES     | institutional              | structural |     |     | mossos.gencat.cat              | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 81  | `es-museo-guardia-civil`                       | ES     | museum                     | structural |     |     | web.guardiacivil.es            | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 82  | `eu-cepol-mission`                             | EU     | international-organization | structural |     |     | www.cepol.europa.eu            | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 83  | `fi-polamk-bachelor`                           | FI     | institutional              | procedural |     |     | polamk.fi                      | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 84  | `fi-polamk-in-brief`                           | FI     | institutional              | structural |     |     | polamk.fi                      | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 85  | `fi-polamk-site`                               | FI     | institutional              | structural |     |     | polamk.fi                      | QUOTATIONS-ABSENT         | RESIDUAL     |
| 86  | `fi-poliisi-tasks-and-activities`              | FI     | government                 | structural |     |     | poliisi.fi                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 87  | `fi-poliisimuseo-in-brief`                     | FI     | museum                     | structural |     |     | poliisimuseo.fi                | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 88  | `ew-joining-police-entry-routes`               | GB     | government                 | procedural |     |     | www.joiningthepolice.co.uk     | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 89  | `ew-police-eligibility-criteria`               | GB     | government                 | procedural |     |     | www.joiningthepolice.co.uk     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 90  | `tna-police-records`                           | GB     | archive                    | structural |     |     | www.nationalarchives.gov.uk    | QUOTATIONS-ABSENT         | RESOLVED     |
| 91  | `uk-btp-what-makes-us-different`               | GB     | government                 | structural |     |     | careers.btp.police.uk          | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 92  | `uk-cnc-about`                                 | GB     | institutional              | structural |     |     | www.gov.uk                     | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 93  | `uk-nca-who-we-are`                            | GB     | institutional              | structural |     |     | www.nationalcrimeagency.gov.uk | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 94  | `uk-ni-policing-board-psni-recruitment`        | GB-NIR | government                 | procedural |     |     | www.nipolicingboard.org.uk     | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 95  | `uk-police-scotland-pay-grading`               | GB-SCT | institutional              | procedural |     |     | www.scotland.police.uk         | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 96  | `uk-scotland-police-recruitment-portal`        | GB-SCT | institutional              | procedural |     |     | www.scotland.police.uk         | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 97  | `id-bnn-profil`                                | ID     | institutional              | structural |     |     | bnn.go.id                      | QUOTATIONS-ABSENT         | RESOLVED     |
| 98  | `ie-garda-educational-requirements`            | IE     | government                 | procedural |     |     | www.garda.ie                   | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 99  | `ie-garda-eligibility-regulations`             | IE     | government                 | campaign   |     |     | www.garda.ie                   | QUOTATIONS-ABSENT         | RESOLVED     |
| 100 | `ie-garda-museum-dublin-castle`                | IE     | museum                     | structural |     |     | www.garda.ie                   | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 101 | `ie-garda-trainee-booklet-2024`                | IE     | government                 | campaign   |     |     | www.garda.ie                   | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 102 | `it-poliziadistato-organizzazione`             | IT     | institutional              | structural |     |     | www.poliziadistato.it          | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 103 | `lv-policijas-koledza-par-mums`                | LV     | government                 | structural |     |     | www.policijas.koledza.gov.lv   | QUOTATIONS-ABSENT         | RESOLVED     |
| 104 | `nl-fiod-what`                                 | NL     | institutional              | structural |     |     | www.fiod.nl                    | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 105 | `nl-politie-opleidingsoverzicht`               | NL     | government                 | procedural |     |     | kombijde.politie.nl            | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 106 | `nl-politie-toelatingseisen`                   | NL     | government                 | procedural |     |     | kombijde.politie.nl            | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 107 | `nl-politieacademie-basisopleidingen`          | NL     | government                 | procedural |     |     | www.politieacademie.nl         | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 108 | `nl-politieacademie-organisatiestructuur`      | NL     | government                 | structural |     |     | www.politieacademie.nl         | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 109 | `nl-politieacademie-over-ons`                  | NL     | institutional              | structural |     |     | www.politieacademie.nl         | QUOTATIONS-ABSENT         | RESOLVED     |
| 110 | `no-kripos`                                    | NO     | institutional              | structural |     |     | www.politiet.no                | CANDIDATE-IN-BODY-ONLY    | RECLASSIFIED |
| 111 | `no-nasjonalt-id-senter`                       | NO     | institutional              | structural |     |     | www.politiet.no                | CANDIDATE-IN-BODY-ONLY    | RECLASSIFIED |
| 112 | `no-okokrim`                                   | NO     | institutional              | structural |     |     | www.politiet.no                | CANDIDATE-IN-BODY-ONLY    | RECLASSIFIED |
| 113 | `no-politiet-ressursanalyse-2024`              | NO     | government                 | structural |     |     | www.politiet.no                | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 114 | `no-politihogskolen-om-oss`                    | NO     | government                 | structural |     |     | www.politihogskolen.no         | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 115 | `no-politihogskolen-om-oss-2026`               | NO     | government                 | structural |     |     | www.politihogskolen.no         | QUOTATIONS-ABSENT         | RESOLVED     |
| 116 | `no-politihogskolen-opptakskrav`               | NO     | government                 | campaign   |     |     | www.politihogskolen.no         | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 117 | `no-utrykningspolitiet`                        | NO     | institutional              | structural |     |     | www.politiet.no                | CANDIDATE-IN-BODY-ONLY    | RECLASSIFIED |
| 118 | `nz-customs-about`                             | NZ     | institutional              | structural |     |     | www.customs.govt.nz            | QUOTATIONS-ABSENT         | RESOLVED     |
| 119 | `nz-police-about-us`                           | NZ     | institutional              | structural |     |     | www.police.govt.nz             | CANDIDATE-IN-BODY-ONLY    | RESIDUAL     |
| 120 | `nz-police-eligibility`                        | NZ     | government                 | procedural |     |     | www.newcops.govt.nz            | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 121 | `nz-police-insignia-history`                   | NZ     | institutional              | structural |     |     | www.police.govt.nz             | QUOTATIONS-ABSENT         | RESOLVED     |
| 122 | `nz-police-museum-about`                       | NZ     | museum                     | structural |     |     | www.police.govt.nz             | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 123 | `nz-police-whats-in-a-rank`                    | NZ     | institutional              | structural |     |     | www.police.govt.nz             | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 124 | `pt-policia-judiciaria-missao`                 | PT     | institutional              | structural |     |     | www.policiajudiciaria.pt       | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 125 | `ro-politia-de-frontiera-atributii`            | RO     | institutional              | structural |     |     | www.politiadefrontiera.ro      | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 126 | `se-polismuseet-om`                            | SE     | museum                     | structural |     |     | polismuseet.se                 | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 127 | `se-polismuseet-samlingar`                     | SE     | museum                     | structural |     |     | polismuseet.se                 | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 128 | `sg-home-team-academy-about`                   | SG     | government                 | structural |     |     | www.hta.gov.sg                 | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 129 | `sg-police-career-roadmap`                     | SG     | institutional              | procedural |     |     | www.police.gov.sg              | QUOTATIONS-ABSENT         | RESOLVED     |
| 130 | `ua-supreme-court-about`                       | UA     | government                 | structural |     |     | supreme.court.gov.ua           | NOTE-CARRIES-NO-QUOTATION | RECLASSIFIED |
| 131 | `us-bjs-training-academies-2022`               | US     | government                 | structural |     |     | bjs.ojp.gov                    | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 132 | `us-capitol-police-mission`                    | US     | institutional              | structural |     |     | www.uscp.gov                   | QUOTATIONS-ABSENT         | RESOLVED     |
| 133 | `us-cbp-about`                                 | US     | institutional              | structural |     |     | www.cbp.gov                    | QUOTATIONS-ABSENT         | RESOLVED     |
| 134 | `us-chp-about`                                 | US     | institutional              | structural |     |     | www.chp.ca.gov                 | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 135 | `us-fletc-about`                               | US     | government                 | structural |     |     | www.fletc.gov                  | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 136 | `us-fletc-history`                             | US     | government                 | structural |     |     | www.fletc.gov                  | NOTE-CARRIES-NO-QUOTATION | RESOLVED     |
| 137 | `us-nleomf-museum-collections`                 | US     | museum                     | structural |     |     | nleomf.org                     | QUOTATIONS-ABSENT         | RESOLVED     |
| 138 | `us-ny-state-police`                           | US     | institutional              | structural |     |     | troopers.ny.gov                | CANDIDATE-IN-DOCUMENT     | RESOLVED     |
| 139 | `us-park-police-about`                         | US     | institutional              | structural |     |     | www.nps.gov                    | QUOTATIONS-ABSENT         | RESOLVED     |
| 140 | `us-postal-inspection-about`                   | US     | institutional              | structural |     |     | www.uspis.gov                  | QUOTATIONS-ABSENT         | RESOLVED     |
| 141 | `us-secret-service-about`                      | US     | institutional              | structural |     |     | www.secretservice.gov          | QUOTATIONS-ABSENT         | RESOLVED     |
