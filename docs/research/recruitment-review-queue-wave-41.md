# Recruitment review queue — Wave 41

**INTERNAL. NOT PUBLISHED.**

---

## How to run it

```
npm run audit:freshness                      # as of today, UTC
npm run audit:freshness -- --as-of=2027-01-15
npm run audit:freshness -- --tier=overdue
npm run audit:freshness -- --json
```

It prints a queue, most urgent first. **It is not part of the test gate**, and it never writes
to `src/content/`.

## Exit codes

| Code | Meaning                                                                                                             |
| ---: | ------------------------------------------------------------------------------------------------------------------- |
|    0 | Ran. There may be overdue items; staleness is not a failure.                                                        |
|    1 | A source record carries a **date defect** — no verification date, or a date in the future. Wrong on any as-of date. |
|    2 | `--as-of` was not `YYYY-MM-DD`.                                                                                     |

## The queue as of 2026-09-13

```
Windows: campaign 60d · procedural 365d · structural 1095d

SCHEDULED    procedural  7d   cz-police-recruitment-requirements
SCHEDULED    procedural  7d   de-bayern-polizei-ausbildung
SCHEDULED    procedural  7d   de-berlin-polizei-ausbildung
SCHEDULED    procedural  7d   de-berlin-polizei-studium
SCHEDULED    procedural  7d   ew-joining-police-entry-routes
SCHEDULED    procedural  7d   ew-police-eligibility-criteria
SCHEDULED    procedural  7d   ie-garda-educational-requirements
SCHEDULED    campaign    7d   ie-garda-eligibility-regulations
SCHEDULED    campaign    7d   ie-garda-trainee-booklet-2024
SCHEDULED    procedural  7d   nl-politie-opleidingsoverzicht
SCHEDULED    procedural  7d   nl-politie-toelatingseisen
SCHEDULED    procedural  7d   nl-politieacademie-basisopleidingen
SCHEDULED    campaign    7d   no-politihogskolen-opptakskrav
SCHEDULED    procedural  7d   nz-police-eligibility
SCHEDULED    structural  7d   us-bjs-training-academies-2022
SCHEDULED    procedural  7d   uk-ni-policing-board-psni-recruitment
SCHEDULED    procedural  7d   uk-scotland-police-recruitment-portal

scheduled: 17
```

## What happens next, and when

Without further work, and assuming nothing is re-verified:

| Date        | What the queue will say                                            |
| ----------- | ------------------------------------------------------------------ |
| ~2026-10-06 | The three campaign sources pass half their 60-day window → **due** |
| ~2026-11-05 | Those three pass the window → **overdue**                          |
| ~2027-03-06 | The thirteen procedural sources pass half their year → **due**     |
| ~2027-09-06 | Those thirteen pass the window → **overdue**                       |
| ~2029-09-06 | The BJS census passes half its three years → **due**               |

**That table is the operational commitment this wave makes.** A freshness system that produces
a queue nobody works is decoration, and the honest thing to record is that the first real test
of it falls in early November 2026, on three Irish and Norwegian sources.

## The maintenance workflow

1. `npm run audit:freshness` and read the top of the queue.
2. Open the source and read it. Not a diff, not a hash — the page.
3. If it still says what the citation claims: update `accessedOn`, leave `verifiedOn` alone.
   The fact has not been re-verified; the URL has been re-checked.
4. If it has changed: update the content, then `verifiedOn` and `accessedOn` together.
5. If it has moved or gone: set `health` and fix or defer the claim. An `archived` or
   `no-longer-the-cited-document` source cannot be cited by a published recruitment module —
   a guard enforces it.

Step 3 is the one that makes the two dates worth having. Most checks will end there.
