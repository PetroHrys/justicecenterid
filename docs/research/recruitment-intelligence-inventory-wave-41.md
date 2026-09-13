# Recruitment inventory — Wave 41

**INTERNAL. NOT PUBLISHED.** Measured from `src/content/`, not from documentation, on
2026-09-13 at base SHA `98a6899`.

---

## Coverage

**7 published recruitment modules**, all verified 2026-09-06, resting on **15 official
endpoints**. Two further endpoints were added this wave for the UK constituent systems.

| Country       | Recruiting authority as cited       | Endpoints | Facts verified | Campaign-anchored?                    |
| ------------- | ----------------------------------- | --------: | -------------- | ------------------------------------- |
| Czechia       | Policie ČR recruitment portal       |         1 | 2026-09-06     | no                                    |
| Germany       | Berlin (×2) and Bavaria, separately |         3 | 2026-09-06     | no, but two carry 2027 intake notices |
| Ireland       | An Garda Síochána / publicjobs      |         3 | 2026-09-06     | **yes — two of three**                |
| Netherlands   | Politie / Politieacademie           |         3 | 2026-09-06     | no                                    |
| New Zealand   | New Zealand Police (newcops)        |         1 | 2026-09-06     | no, but carries a 2027 intake notice  |
| Norway        | Politihøgskolen                     |         1 | 2026-09-06     | **yes — cycle-anchored**              |
| United States | BJS academy census                  |         1 | 2026-09-06     | no — structural                       |

## What the inventory found

**1. Germany is not a recruitment jurisdiction.** Three endpoints, two Länder, and the Bavarian
page does not state a school qualification at all. The module's own note already said so. There
is no German recruitment fact on this platform, and there cannot be one from these sources.

**2. Ireland rests substantially on a closed competition.** Two of three endpoints are the same
PDF: the information booklet for the 2024 Garda Trainee competition. The source note already
warned that the age window "must never be restated as a standing rule" — in prose, inside a
field nothing enforced. That is now `campaignAnchor`, and a guard requires it.

**3. The United States entry is structural, not recruitment.** It is the 2022 BJS census of
training academies. It supports what academy training consists of; it supports nothing about
how to apply anywhere. Classified `structural` accordingly.

**4. Norway is cycle-anchored rather than campaign-anchored, and the distinction matters.** The
requirements are stable; the DEADLINES are not, and the page addresses one admission year at a
time. Classified `campaign` because the deadlines are what a reader would act on.

**5. No module carries a `restrictedClaims` entry.** Recruitment content has so far avoided
pay, staffing and success-rate claims entirely — which is why there is nothing to harden there.

## Volatility distribution

| Volatility   | Count | Window    |
| ------------ | ----: | --------- |
| `structural` |     1 | 1095 days |
| `procedural` |    13 | 365 days  |
| `campaign`   |     3 | 60 days   |

## The review queue as of 2026-09-13

All 17 `scheduled`. Nothing overdue, nothing due, nothing unclassified — which is what a queue
should look like seven days after a verification pass, and is the baseline against which the
next run means something.

## What this inventory does not cover

- Professions and institution pages carry `factsVerifiedOn` but no volatility classification.
  Waves 42 and 43 extend the model to them; doing it here would have been scale before the
  thing being scaled was proven.
- Scotland and Northern Ireland have endpoints but no requirement facts, because none could be
  content-confirmed. See `uk-policing-recruitment-architecture.md`.
