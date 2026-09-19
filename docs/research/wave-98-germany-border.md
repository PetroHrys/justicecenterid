# Wave 98 — the German border, published; the French border, declined

Two candidates researched, **one published**. The gate is about evidence, not about how interesting
a country is.

---

## 1. France — FAILS condition 1, on access

Every route to the body that actually performs French border checks refused an automated request.

| Host                                        | Result                                                      |
| ------------------------------------------- | ----------------------------------------------------------- |
| `legifrance.gouv.fr` — **root**             | **HTTP 403**                                                |
| `legifrance.gouv.fr/codes/...`              | HTTP 403                                                    |
| `api.legifrance.gouv.fr`                    | HTTP 403                                                    |
| `interieur.gouv.fr` — root                  | HTTP 403                                                    |
| `police-nationale.interieur.gouv.fr` — root | HTTP 403                                                    |
| `douane.gouv.fr` — root                     | HTTP 200 (navigation-dominated; ~7 k chars of visible text) |
| `ofpra.gouv.fr`                             | HTTP 200                                                    |

Testing the **host root** is what makes this a refusal rather than a wrong path — the lesson Wave 85
paid for. Légifrance refuses at its own root, on its code pages, and on its API. No bot protection
was bypassed.

The border police sits within the Police nationale, and nothing it publishes could be read. Customs
serves, and asylum serves — but **condition 3 forbids describing one body from another body's
account**, so a French module would have described the border with its principal body missing or
borrowed. That is precisely the single-agency collapse the module exists to prevent.

France is therefore not published, and no French border source was added to the registry to be
"used later".

---

## 2. Germany — passes all four, and is the first with a layer of law above the national one

### Condition 1 — four bodies, four constituting texts

| Body                                    | Read from        |
| --------------------------------------- | ---------------- |
| Bundespolizei                           | BPolG §§ 1, 2, 6 |
| Zollverwaltung (customs)                | ZollVG § 1       |
| Zollverwaltung, for border-police tasks | BPolZollV § 1    |
| Ausländerbehörden                       | AufenthG § 71    |

The route is `gesetze-im-internet.de`, reached through its **official alphabetical index** rather
than by guessing deep URLs. Worth recording: the Federal Police Act is filed under **`bgsg_1994`** —
its original name, the Bundesgrenzschutzgesetz — so a guessed `/bpolg/` path 404s and the index does
not. That 404 was my wrong path, not a refusal.

### Condition 2 — the union dimension, established from both directions

Wave 97 resolved Regulation (EU) 2016/399 and Regulation (EU) No 952/2013. What makes Germany
unusually strong is that **the German statutes cite them by number themselves**:

- `AufenthG § 71(3)(1a)` identifies an internal border "im Sinne des **Artikels 2 Nummer 1 der
  Verordnung (EU) 2016/399** (Binnengrenze)";
- `AufenthG § 71(1)(8)` speaks of the external border of "eines Mitgliedstaates, der den
  **Schengen-Besitzstand** vollständig anwendet";
- `ZollVG § 1(1)` defines "Zollkodex der Union" as "die **Verordnung (EU) Nr. 952/2013** … in der
  jeweils geltenden Fassung".

So the Union layer is not asserted by this platform and not inferred from membership. It is in the
national text.

### Condition 3 — no body described from another's account

Held per source. Each of the four is cited to the law that governs it.

### Condition 4 — everything unread is named

The BPolZollV annex; which Länder use the § 2(1) carve-out; the powers themselves; the BAMF; Land
police; the Zollkriminalamt; Schengen participation; the precise difference between the Schengen
area and the customs territory.

---

## 3. What the statutes show

### A federal competence that the statute itself qualifies

`BPolG § 1(1)`: the Bundespolizei "wird in bundeseigener Verwaltung geführt" and is "eine Polizei
des Bundes im Geschäftsbereich des Bundesministeriums des Innern".

`BPolG § 2(1)` gives it border-police protection of federal territory — **"soweit nicht ein Land im
Einvernehmen mit dem Bund Aufgaben des grenzpolizeilichen Einzeldienstes mit eigenen Kräften
wahrnimmt"**: except where a Land, by agreement with the Federation, does that work with its own
forces.

Dropping that clause would turn a qualified federal competence into an absolute one, which is the
specific way this page could be wrong while every other sentence held. **Which Länder use it was not
researched, and no Land is named.**

`BPolG § 2(2)` lists what Grenzschutz covers, including the border area to 30 km inland and 50 km
from the seaward boundary. `§ 6` covers the sea beyond the territorial sea, "unbeschadet der
Zuständigkeit anderer Behörden oder der Streitkräfte".

### The finding no agency page states

`BPolZollV § 1`: **"Unbeschadet der Aufgaben der Bundespolizei"**, the customs administration is
given the tasks of police surveillance of the borders, police control of cross-border traffic at the
crossing points listed in an annex _and outside them_, and the removal of disturbances and averting
of dangers to border security — **each cross-referenced to the subsection of `§ 2 Abs. 2 BPolG` that
creates it.**

So the same statutory border-police tasks are exercised by **two federal administrations at once**,
and "unbeschadet" means the Federal Police does not lose them. Neither body's website is obliged to
mention this; it is in a Verordnung.

_(The annex was not read, so which crossing points are listed is not established.)_

### Who decides who may stay is not a federal question

`AufenthG § 71(1)`: "Für aufenthalts- und passrechtliche Maßnahmen und Entscheidungen nach diesem
Gesetz … sind die **Ausländerbehörden** zuständig", with each Land determining which authority is
competent and designating a central body for removals.

`§ 71(3)` gives the authorities charged with police control of cross-border traffic competence for
refusal of entry and turning back at the border. **The BAMF is competent for neither** on this page,
and giving it an enforcement function because it administers migration matters is exactly the drift
the brief warned about. It is named as not described.

---

## 4. A fourth way to divide a border

| System        | The line it draws                                                                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canada        | by **organisation** — one agency at the ports, the federal police between them                                                                           |
| United States | the same line **inside one agency**; immigration split across three                                                                                      |
| Australia     | one force **inside a department**, customs + migration + maritime together; biosecurity outside                                                          |
| **Germany**   | by **statutory task** — the same tasks, created once in § 2(2) BPolG, exercised by two federal administrations; and who may remain is not federal at all |

Germany is also the first of the four with a supranational layer above it that its own statutes cite
by number.

---

## 5. What would change it

- Reading the BPolZollV annex would establish which crossing points customs works.
- Establishing which Länder use the § 2(1) carve-out would complete the picture of who polices the
  German border.
- If Légifrance or the Police nationale ever serve an automated request, France becomes researchable
  and is the obvious next European candidate — the Union layer is already established and reusable.
- The Union instruments now resolve in one command, so the next EU member state costs national
  research only.
