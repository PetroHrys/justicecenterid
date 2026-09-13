# Global police discovery & commercial authority expansion — Waves 36–40 baseline

**INTERNAL. NOT PUBLISHED.** `docs/` is never routed or exported.

Measured on the merged tree at base SHA `bd758933509ba0464984fa7e4861ebc56b73eb69`
(`origin/main`, merge of PR #49, Wave 35), before any Wave 36 work.

---

## 1. Merge gate — Waves 31–35

Verified by artifact, not by branch name, PR title or ancestry.

| Wave | Representative artifact verified in merged main                                                                                                                                                                                                                                             | Result |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 31   | `tests/content/wave31-public-participation.test.ts`; lay-judge / jury distinction carried in `guides/courts.ts`, `guides/process.ts`, `lifecycle.ts`, `glossary.ts`; Austria **Article 91** resolution present in `dossiers/austria.ts` with the correction note naming the replaced source | PASS   |
| 32   | `tests/content/wave32-police-functions.test.ts`, `e2e/wave32-police-functions.spec.ts`; 61 `specialisation` occurrences in `guides/law-enforcement.ts`; rank/role/unit distinctions and operational-detail guards                                                                           | PASS   |
| 33   | `tests/content/wave33-police-mobility.test.ts`, `e2e/wave33-police-mobility.spec.ts`; 92 `vehicle` occurrences in `guides/law-enforcement.ts`; image policy enforced by `tests/content/image-policy.test.ts` rather than by document alone                                                  | PASS   |
| 34   | `tests/content/wave34-equipment-uniform.test.ts`, `e2e/wave34-equipment-uniform.spec.ts`; 169 `uniform` occurrences; internal commercial classification in `docs/`; editorial/commercial separation asserted in e2e                                                                         | PASS   |
| 35   | `tests/content/wave35-training-institutions.test.ts`, `e2e/wave35-training-institutions.spec.ts`; `docs/research/training-institution-architecture.md` (architecture decision + status model + B2B evaluation); Politieacademie and Politihøgskolen evidence in `guides/law-enforcement.ts` | PASS   |

Infrastructure checked and present: `src/content/public-routes.ts` route registry;
`out/sitemap.xml` build/export parity via `scripts/verify-output.mjs`; `src/content/sources.ts`
source registry with `verificationMethod`; `scripts/link-graph-audit.mjs`;
`tests/content/character-integrity.test.ts`; `tests/content/image-policy.test.ts`;
`src/content/types.ts` `ImageRecord` provenance model.

**Verdict: Waves 31–35 are substantively merged. Wave 36 may start.**

## 2. What Wave 35 handed to Wave 36

`docs/research/training-institution-architecture.md` established, and this program inherits:

- `/institutions` is a **type taxonomy** (17 categories), not a directory of named bodies, and
  must not be extended into one. A named organisation is genuinely a new entity family.
- The build threshold for that family: **12+ institutions content-confirmed on official sources
  across 6+ systems**, each with canonical name, operator, official URL, active status and at
  least one function.
- The status model to use: `active` / `historical` / `renamed` / `merged` / `replaced` /
  `status-not-established`, the last being **not publishable**.
- Freshness capability is part of the build decision, not a later concern.
- Hosts that returned 403/404 to automated requests in Waves 33–35: `npas.police.uk`,
  `hmicfrs.justiceinspectorates.gov.uk`, `ukas.com`, `911.gov`, `rijksoverheid.nl` (one path),
  `ris.bka.gv.at`.

## 3. Baseline metrics

| Metric                       | Baseline                                               |
| ---------------------------- | ------------------------------------------------------ |
| Public routes (registry)     | 554                                                    |
| Sitemap URLs                 | 554                                                    |
| Exported HTML pages          | 556                                                    |
| — guides                     | 203                                                    |
| — country modules            | 254                                                    |
| — countries (dossiers)       | 32                                                     |
| — institution types (routed) | 15 of 17                                               |
| — professions (routed)       | 8                                                      |
| — glossary terms (routed)    | 7                                                      |
| — history entries            | 7                                                      |
| — sections                   | 9                                                      |
| — hubs                       | 9                                                      |
| — platform pages             | 9                                                      |
| Source records               | 402                                                    |
| Glossary terms (total)       | 34                                                     |
| Scheduled changes            | 4                                                      |
| Vitest test files            | 93                                                     |
| Vitest tests                 | 9342                                                   |
| Playwright spec files        | 29                                                     |
| JS bytes (`out/_next`)       | 663,525                                                |
| CSS bytes (`out/_next`)      | 30,022                                                 |
| Image assets in `public/`    | 1                                                      |
| Image provenance records     | 0 rendered (model exists, no verified image published) |

## 4. Police-entity references already in the corpus

Named police organisations appear today only as **prose and country examples inside guides and
dossiers** — there is no entity, no route, no registry and no status field for any of them. That
is the gap Wave 36 addresses, and it is why an institution named in a guide today cannot be
searched for, linked to, or re-verified on a schedule.

`guides/law-enforcement.ts` is 11,005 lines and is by a wide margin the largest single content
file in the repository. Wave 36 must not grow it further with what belongs in an entity registry.

## 5. Known baseline limitations carried into this program

- `border-and-customs-authority` and `coast-guard` remain hub-only at `editorial-review`: the
  source registry contains no border, customs, coast-guard or maritime-enforcement source.
- One image asset in `public/`; the provenance model is built but unexercised by real imagery.
- No discovery layer beyond hubs: every entity family is reachable only from its own hub.
