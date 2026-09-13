# Recruitment source health — Wave 41 audit

**INTERNAL. NOT PUBLISHED.** Every endpoint below was fetched and read on **2026-09-13**.

---

## Result: 17 classified, 17 healthy, 0 unreachable

| Source                                  | Volatility   | Health  | Note from the re-read                                                                                                                                            |
| --------------------------------------- | ------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cz-police-recruitment-requirements`    | procedural   | healthy | Still the requirements page. No dated campaign notice.                                                                                                           |
| `de-berlin-polizei-ausbildung`          | procedural   | healthy | Still states the 2½-year Vorbereitungsdienst. **Carries an intake notice: "Einstellung zum 01.03.2027".**                                                        |
| `de-berlin-polizei-studium`             | procedural   | healthy | Still states the three-year Studium and the B.A. **Intake notice: "Einstellung zum 01.04.2027".**                                                                |
| `de-bayern-polizei-ausbildung`          | procedural   | healthy | Still states "2,5 Jahre" in five sections. Still states no school qualification — the note already said so.                                                      |
| `ew-police-eligibility-criteria`        | procedural   | healthy | Age 17/18 split, right to work, three-year residency, Level 3, "you don't need a degree" all still present. Still does not mention Scotland or Northern Ireland. |
| `ew-joining-police-entry-routes`        | procedural   | healthy | PCDA route still described.                                                                                                                                      |
| `ie-garda-educational-requirements`     | procedural   | healthy | Leaving Certificate / Level 5 alternatives still present. No campaign year on the page.                                                                          |
| `ie-garda-eligibility-regulations`      | **campaign** | healthy | The 2024 booklet PDF still resolves.                                                                                                                             |
| `ie-garda-trainee-booklet-2024`         | **campaign** | healthy | Same PDF.                                                                                                                                                        |
| `nl-politie-toelatingseisen`            | procedural   | healthy | Age, nationality, diploma, licence-within-nine-months all still present.                                                                                         |
| `nl-politie-opleidingsoverzicht`        | procedural   | healthy | The mbo-4 route and the four hbo bachelors still listed.                                                                                                         |
| `nl-politieacademie-basisopleidingen`   | procedural   | healthy | Still the basic-training overview.                                                                                                                               |
| `no-politihogskolen-opptakskrav`        | **campaign** | healthy | **Carries a section addressed to 2026 applicants**, with deadlines anchored to 1 and 20 March.                                                                   |
| `nz-police-eligibility`                 | procedural   | healthy | Citizenship, age, licence, English, fitness still present. **Carries an intake notice for an Auckland wing starting 8 February 2027.**                           |
| `us-bjs-training-academies-2022`        | structural   | healthy | 2022 census PDF, unchanged.                                                                                                                                      |
| `uk-scotland-police-recruitment-portal` | procedural   | healthy | **New this wave.**                                                                                                                                               |
| `uk-ni-policing-board-psni-recruitment` | procedural   | healthy | **New this wave.**                                                                                                                                               |

## The finding

**Three of seventeen sources are campaign-anchored, and three more carry intake notices that
are not campaign-anchored but are dated.** Berlin advertises a March 2027 intake, Berlin again
an April 2027 intake, New Zealand an Auckland wing starting 8 February 2027.

None of those dates has ever been published on this site, and none may be. They are the
clearest illustration of why the volatility field exists: the page a fact came from is a
recruitment page, and a recruitment page mixes standing requirements with this quarter's
competition in the same layout, with nothing marking which is which.

## Hosts that refuse automated requests

Recorded so a later wave does not re-discover them:

- `psni.police.uk` — HTTP 403 on every path tried, including `/career-opportunities` and
  `/police-officer-recruitment`.
- `joinpsni.co.uk` — reachable, but the eligibility detail is not in the text served.
- `scotland.police.uk/jobs/...` — reachable, but the requirement pages serve navigation and
  rejection criteria rather than the eligibility list.
- `met.police.uk` — 403, unchanged since Wave 36.

## What was NOT done, and why

**No content-change detection.** A hash monitor over a recruitment page would fire on a cookie
banner, a news item and a rotated hero image, and would have to be silenced within a month. The
honest alternative is what this audit is: a person reading the page and recording what it says.

**No automatic refresh.** `npm run audit:freshness` never writes to `src/content/`. A guard
asserts the script contains no `writeFileSync`. Re-verifying a fact means reading the source.
