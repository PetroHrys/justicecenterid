# Wave 86 — the fourth comparison, declined; and the rule the first three did not share

Three comparisons are published. The registry that holds them says, in its own header, that it "is
deliberately tiny" and that "a comparison is the most error-prone thing this platform does". What
it does not say is what a fourth would have to satisfy.

This wave writes that down, applies it to the best candidate on the board, and declines. It also
audits the three that exist against the rule they are supposed to follow, and finds that they
follow two.

---

## 1. The gate

A comparison may be published when **all six** hold.

1. **One English word covers institutions that are not the same thing**, such that a reader who
   knows one will read the others wrongly. This is the test the three published comparisons were
   each argued on: "police", "prosecutor" and "oversight" each hide arrangements that are not
   variants of one another.
2. **The corpus already establishes the differences from primary sources.** A comparison that
   needs new research to fill its cells is a research programme wearing a table's clothes.
3. **Every filled cell restates a claim already published on that country's own pages**, citing a
   source those pages cite. A cell is a claim made in a new place; if it could cite anything in the
   registry it would be new research, and if it could cite nothing it would be assertion.
4. **The subject is not already published as a guide.** Two places for the same facts is two places
   for them to drift apart, and the guide will be the one that goes stale, because a comparison is
   audited per cell and a guide is not.
5. **No score, no rank, no index.** The comparison describes arrangements; whether an arrangement
   works is a claim of a different kind and needs different evidence.
6. **The comparison completely covers a declared, defensible universe, and makes the limits of that
   universe visible where the reader meets them.** Every member of the declared set is a row or a
   named absentee with a reason. The page states the rows it has and the larger population to
   measure them against, and says that inclusion means published here — not that a system is
   important, representative, or worth comparing more than one that is absent.

   _Added in Wave 102. See section 6 below for the options considered and why this one._

---

## 2. Applying it to the best candidate: who decides guilt

The strongest candidate on the board, and it was a genuinely good one. "Judge" hides the English
jury, the German Schöffengericht, the Japanese Saiban-in panel, the Austrian Laienrichter and the
Irish Special Criminal Court, which tries serious offences with no lay participation at all. That
is condition 1 satisfied about as well as any subject on this platform could satisfy it.

**It fails conditions 2, 3 and 4.**

### Condition 3, which is the decisive one

The corpus holds the primary sources: the Juries Act 1974 ss. 1 and 17, the Gerichtsverfassungs-
gesetz §§ 28–30 on the Schöffengericht, the Act on Criminal Trials with the Participation of
Saiban-in, the Austrian material on Laienrichter, and the Irish account of the Special Criminal
Court.

**None of them is cited by the `courts` module of the country it concerns.** England and Wales's
courts module cites the judiciary's own jurisdictions page and the Constitutional Reform Act.
Germany's cites the Basic Law. Austria's cites the constitutional law and the supreme court. The
jury and lay-judge sources are cited by the glossary and by a guide.

So every cell in this comparison would have to be sourced from outside the country pages — which
is the thing condition 3 exists to prevent, and which the second and third comparisons were
explicitly built to avoid.

### Condition 4

`lay-participation-in-judging` is already published as a guide, fact-checked and safety-cleared,
covering Germany, Japan and the United States on exactly these sources. A comparison would be a
second home for the same facts.

### Result

**Three comparisons published; one candidate assessed; zero added.** The registry stays tiny, which
is what it says it is for.

### What would change it

Not a new comparison — a change in the country pages. If the `courts` modules established, from
sources they themselves cite, who decides guilt in each system, conditions 2 and 3 would be
satisfied and the question could be asked across them. That is thirty-five readings of court
composition, and it is the kind of work that earns a comparison rather than the kind that borrows
one.

---

## 3. The audit: the three published comparisons follow two rules

Condition 3 above is stated as though all three comparisons satisfy it. Two do.

| Comparison         | Cells | Citing a source outside the country's dossier |
| ------------------ | ----: | --------------------------------------------: |
| `who-prosecutes`   |   161 |                                             0 |
| `who-watches`      |   107 |                                             0 |
| `who-polices-what` |   126 |                                            23 |

The first comparison predates the rule; the rule was invented for the second and never applied
backwards. Nothing anywhere said so.

### What the 23 actually are

Every one of them is real and none is invented. They are sources like `de-bundespolizei-home`,
`es-policia-nacional-home`, `it-carabinieri-compiti-funzioni-dipendenze` — **and all 23 are cited
by this platform's police-institution pages.**

So the first comparison does restate published, sourced claims. It restates them from a different
entity family: the police organisations rather than the country dossiers. For a comparison about
policing structure that is coherent, and arguably better than the alternative, because a force's
own page is the authority on what that force is.

### The resolution: state the rule as it is, and check it

Tightening the first comparison would mean re-sourcing 23 cells away from the forces' own pages
and onto country modules that say less about them. That would be worse work, done to satisfy a
rule written after the fact.

So condition 3 is stated as it is actually practised: **a cell must cite a source that the
country's own published pages cite — its dossier modules or its police-institution pages.** The
test now checks that for all three comparisons, and it names which family each comparison draws on,
so that a future comparison cannot quietly widen the set to "anything in the registry".

### One cell is an exception even to that, and it is named

`ie-garda-organisational-structure` supports Ireland's sub-national-forces cell, and it is cited by
the **rank-systems** registry — a third entity family, and by nothing else Ireland publishes.

Widening the rule to admit a third family would have turned it into "anything in the registry",
which is the rule the test exists to prevent. So the exception is a list of one: visible, bounded
by test, and closable. Citing that source on Ireland's police-institution page would end it, and
that is editorial work rather than a rule change.

### And one smaller thing the audit found

`PolicingStructure.countrySlug` is optional, where the equivalent field on the later two types is
required. Sixteen rows carry no country slug, and the nineteen cells on them therefore cannot be
traced to a dossier at all. They are not wrong; they are unauditable, which is a different problem and a
quieter one. The field stays optional — several rows describe systems that have no country page —
but the test now counts them and holds the count, so the untraceable set can shrink and cannot
grow.

---

## 6. Wave 102 — the sixth condition, and what it replaced

Wave 96 declined "who guards the border" although it satisfied all five conditions. The ground was
one the gate did not state:

> The five conditions test whether a comparison would be **wrong**. They do not test whether its
> coverage would **mislead by implication** — and a comparison is exactly the surface where sparse
> coverage reads as a claim about which cases matter.

That wave deliberately did not invent a number, on the reasoning that a threshold chosen to justify
one decision is the kind of guard-shaped number Wave 93 spent a section on. This is the repair.

### The options, and why each was rejected or kept

|     | Option                                                              | Verdict                                                                                                                                                                                                                                         |
| --- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Fixed minimum row count                                             | **Rejected.** Arbitrary at the edges; meaningless as the corpus grows; and it fires when a set SHRINKS, so withdrawing one page hands an unrelated wave a demand for new rows.                                                                  |
| B   | Fixed percentage of all dossiers                                    | **Rejected.** Same arbitrariness, plus it makes every comparison's validity depend on how many countries exist elsewhere in the corpus. A comparison of common-law systems should not become invalid because six civil-law dossiers were added. |
| C   | Completeness across every published instance of the relevant module | **Kept, as half the condition.** This is the real guarantee: no silent omissions.                                                                                                                                                               |
| D   | A declared universe with complete inclusion                         | **Kept, as the other half.** Completeness is only meaningful once the set is named.                                                                                                                                                             |
| E   | Explicit sparse-coverage disclosure                                 | **Kept, and made structural.** A declared universe nobody renders is decorative.                                                                                                                                                                |
| F   | Minimum diversity across materially different system types          | **Not made a condition, but it is the reason a sparse comparison can be worth publishing at all.** Diversity is a judgement; making it a rule invites arguing about how different is different enough.                                          |
| G   | Completeness + disclosure + diversity                               | **Adopted as C + D + E, with F as the editorial reason rather than the test.**                                                                                                                                                                  |

### Why it is semantic rather than numeric

**A row count measures the wrong thing.** What matters is not how many rows a comparison has but
whether a reader can tell what it is a comparison OF. A two-row comparison of a declared two-member
universe is honest; a forty-row comparison that quietly omits five is not.

### Applied retrospectively to the three that existed

The condition was tested against all three before being adopted, because a rule that invalidates
existing work without addressing it is not a rule, it is a complaint.

| Comparison       | Declared universe                                                               | Absentees                       | Verdict    |
| ---------------- | ------------------------------------------------------------------------------- | ------------------------------- | ---------- |
| who polices what | every jurisdiction whose policing structure is established from primary sources | Northern Ireland, with a reason | **passes** |
| who prosecutes   | every country dossier published here                                            | none                            | **passes** |
| who watches      | every dossier that publishes an oversight module                                | Ukraine, with a reason          | **passes** |

All three passed on completeness and absentee-naming, and **none of them disclosed its universe to
a reader**. That was the defect the condition exposed, and it was fixed rather than waived: the
`universe` field is now required on every comparison, and `CoverageDisclosure` renders it as the
first thing on every comparison page.

### And then the candidate

"Who guards the border" now covers **four** of the thirty-six dossiers — every one that publishes a
border-and-customs module, with no absentees. It is **published**.

The reason is not that four is enough. It is that **diversity, not count, is what makes a comparison
teach something**: a body corporate, an agency established in a department, a force within a
department, and a federal police force whose customs administration holds the same statutory tasks.
Four legal forms in four rows is more structural difference per row than the fifty-row policing
comparison carries, and a reader who knows any one of the four will read the other three wrongly.

What makes it _safe_ is the sixth condition — the universe is declared, complete, and disclosed at
the top of the page.
