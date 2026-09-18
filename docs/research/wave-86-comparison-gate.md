# Wave 86 — the fourth comparison, declined; and the rule the first three did not share

Three comparisons are published. The registry that holds them says, in its own header, that it "is
deliberately tiny" and that "a comparison is the most error-prone thing this platform does". What
it does not say is what a fourth would have to satisfy.

This wave writes that down, applies it to the best candidate on the board, and declines. It also
audits the three that exist against the rule they are supposed to follow, and finds that they
follow two.

---

## 1. The gate

A fourth comparison may be published when **all five** hold.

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
