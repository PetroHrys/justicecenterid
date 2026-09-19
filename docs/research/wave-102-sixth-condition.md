# Wave 102 — the sixth comparison condition, and the border verdict

Wave 96 declined "who guards the border" **although it satisfied all five conditions of the
comparison gate**, on a ground the gate did not state, and deliberately did not invent a number to
fix it. This is the repair, and then the verdict.

---

## 1. The hole the first five left

> The five conditions test whether a comparison would be **wrong**. They do not test whether its
> coverage would **mislead by implication** — and a comparison is exactly the surface where sparse
> coverage reads as a claim about which cases matter.

---

## 2. The options, and why each was rejected or kept

|     | Option                                                     | Verdict                                                                                                                                                                                           |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Fixed minimum row count                                    | **Rejected.** Arbitrary at the edges; meaningless as the corpus grows; and it **fires when a set shrinks**, handing an unrelated wave a demand for new rows because one page was withdrawn.       |
| B   | Fixed percentage of all dossiers                           | **Rejected.** Makes a comparison's validity depend on how many countries exist elsewhere. A comparison of common-law systems should not become invalid because six civil-law dossiers were added. |
| C   | Completeness across every published instance of the module | **Kept** — half the condition. The real guarantee: no silent omissions.                                                                                                                           |
| D   | A declared universe with complete inclusion                | **Kept** — the other half. Completeness is meaningless until the set is named.                                                                                                                    |
| E   | Explicit sparse-coverage disclosure                        | **Kept, and made structural.** A declared universe nobody renders is decorative.                                                                                                                  |
| F   | Minimum diversity across system types                      | **Not a condition.** It is the editorial _reason_ a sparse comparison can be worth publishing; making it a rule invites arguing about how different is different enough.                          |
| G   | Completeness + disclosure + diversity                      | **Adopted as C + D + E, with F as the reason rather than the test.**                                                                                                                              |

### Condition 6, as adopted

> **The comparison completely covers a declared, defensible universe, and makes the limits of that
> universe visible where the reader meets them.** Every member of the declared set is a row or a
> named absentee with a reason. The page states the rows it has and the larger population to measure
> them against, and says that inclusion means published here.

**Why semantic and not numeric.** What matters is not how many rows a comparison has but whether a
reader can tell what it is a comparison **of**. A two-row comparison of a declared two-member
universe is honest; a forty-row comparison that quietly omits five is not.

---

## 3. Applied retrospectively — and what it found

A rule that invalidates existing work without addressing it is not a rule, it is a complaint. So the
condition was tested against all three before adoption.

| Comparison       | Declared universe                                                               | Absentees                       | Completeness |
| ---------------- | ------------------------------------------------------------------------------- | ------------------------------- | ------------ |
| who polices what | every jurisdiction whose policing structure is established from primary sources | Northern Ireland, with a reason | passes       |
| who prosecutes   | every country dossier published here                                            | none                            | passes       |
| who watches      | every dossier that publishes an oversight module                                | Ukraine, with a reason          | passes       |

All three passed on completeness and on naming their absentees. **None of them disclosed its universe
to a reader.**

That defect was **fixed, not waived**. `universe` is now required on every comparison record, and a
single `CoverageDisclosure` component renders it as the first thing on every comparison page — one
component rather than a sentence each page writes for itself, because prose written four times
drifts and a guard can see a missing element.

The row count in that disclosure is **derived from the rows actually rendered**, never stored. A
stored count is the defect Wave 90 found on the countries hub, where the page said "35 of 34
countries".

---

## 4. The verdict: published

"Who guards the border" covers **four** of the thirty-six dossiers — every one that publishes a
border-and-customs module, with **no absentees**.

**The reason is not that four is enough.** It is that _diversity, not count, is what makes a
comparison teach something_:

| System        | What the principal border body legally **is**                                                                           |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Canada        | a **body corporate** with its own legal personality                                                                     |
| United States | an **agency established in** a department                                                                               |
| Australia     | a **force within** a department                                                                                         |
| Germany       | a **federal police force** — whose customs administration holds the same statutory border-police tasks at the same time |

Four legal forms in four rows is more structural difference per row than the fifty-row policing
comparison carries, and a reader who knows any one of them will read the other three wrongly. That
is the test every comparison here has to pass.

What makes it **safe** is condition 6: the universe is declared, complete, and disclosed at the top
of the page.

### Seven questions, and one that comes first

`legalForm` · `customsBody` · `immigrationAdministration` · `betweenPorts` · `maritime` ·
`biosecurity` · `unionDimension`

Every one is answerable from what the four modules already publish. **None asks what a body does** —
only what exists and where it sits — because those pages establish institutional structure and
refuse enforcement practice.

`legalForm` is asked first because it is the question a reader does not know they need.

**Three of twenty-eight cells read _not researched_** and are left visibly empty, because "nobody
looked" and "there is no such arrangement" are different facts.

---

## 5. Connectivity, guarded before the defect rather than after

Wave 93 spent a whole wave finding that seven jurisdictions published a police page, were absent
from the policing comparison, and were the only seven not linking to it — a gap every consistency
check agreed with because it was self-consistent in both directions.

So all four border modules link to this comparison **in the same wave that publishes it**, each
sentence saying what that country's row shows rather than offering a bare "see also". A guard
asserts it.

---

## 6. What would change it

- A fifth border module joins the comparison automatically and is caught by the completeness guard
  if it does not.
- If the border set ever grows large enough that four-row-era wording reads oddly, the disclosure
  changes with the data — the count is derived.
- The sixth condition applies to every future candidate. The next one has to declare what it is a
  comparison **of** before anything else about it matters.
