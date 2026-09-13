# Wave 38 — national and sub-national police systems: research findings

**INTERNAL. NOT PUBLISHED.** Research and publication date: 2026-09-13.

---

## 1. The architecture decision, and why no new country module was built

The brief's own rule decided it: _if an existing module owns the intent, expand or correct it
rather than building a rival_. Every published dossier already carries a `law-enforcement`
module — "which bodies enforce the law, under what legal status, and over what territory" —
and 32 of 32 are published. A `police-system` module would have duplicated all of them.

What no country page can do is show one country against another. So Wave 38 built **one
comparative surface**, not thirty-two pages:

- a `PolicingStructure` record per system, answering five fixed structural questions;
- one published comparison at `/comparisons/who-polices-what`;
- and the links that connect the three families — 29 country modules now reach their own
  named organisations and the comparison.

`/comparisons` had said since it was written that no comparison had been published, and set
out the rules one would have to satisfy. It is now a hub with a child, and those rules are
enforced by test rather than stated as intentions.

## 2. Scale

| Measure                                                          |                                                         Value |
| ---------------------------------------------------------------- | ------------------------------------------------------------: |
| Systems in the comparison                                        |                                                            30 |
| Structural questions                                             |                                                             5 |
| Cells                                                            |                                                           150 |
| Cells answered from a source                                     |                                                            92 |
| Cells left **not established**                                   |                                                      58 (39%) |
| Country modules newly linked to organisations and the comparison |                                                            29 |
| New source records                                               | 0 — the comparison rests entirely on sources already verified |

Thirty-nine per cent unknown is the most important number here. A guard fails if it ever drops
below twenty per cent, because a full table is a table someone filled in from memory.

## 3. Why it is not a grid

A five-by-thirty grid of coloured cells would read better and be less honest. It makes every
cell look like the same kind of fact; it drops the note that says what a cell means; it is
unusable at 320px and with a screen reader; and it invites the eye to count greens and decide
which country is better run. Every one of those is something this programme forbids by name.

The comparison renders as one section per system, each answer a labelled statement with its own
note. It is longer to read, and the length is the defence: there is no way to skim it into a
ranking. An e2e test asserts `main table` has zero matches, so the decision has to be argued for
rather than quietly reversed.

## 4. What the comparison establishes

**Federations do not imply sub-national police, and the two clearest cases are opposite.**
Nigeria's Constitution forbids any other force: "no other police force shall be established for
the Federation or any part thereof" — thirty-six states, one police force. India's Seventh
Schedule makes police an exclusive State subject — the states police India, not the Union. Both
are federations; the answers are inverted.

**Sharing a word is not sharing a structure.** Austria and Germany each have a Bundespolizei.
Austria's is the national police for the whole country and its nine Landespolizeidirektionen are
federal authorities; Germany's has a defined remit and commands none of the sixteen Land forces.
A guard asserts the two rows stay opposite.

**"Neither" is the most informative answer in the table.** Belgium has one integrated service on
two levels, which is neither a national force nor a set of local ones. Japan has a national
organisation that controls and supervises without policing. Canada has a federal force that
delivers provincial policing under contract — a service arrangement, not a transfer of
ownership. Rounding any of those to yes or no loses the whole fact.

**Municipal policing is the weakest column, and the table shows it.** Answered for six systems
out of thirty. It is the question this platform knows least about, and the comparison says so
rather than guessing.

## 5. Asymmetry preserved

`asymmetryNote` is set on eight rows and a guard requires it on each. What it holds:

- **Australia**: the Northern Territory runs its own force; the Australian Capital Territory does
  not, and the AFP polices it under an arrangement. Being a territory does not decide it.
- **Canada**: contract policing is a service arrangement — the Force stays federal and maintains
  national standards while delivering provincial and municipal policing.
- **Denmark**: the Faroe Islands and Greenland are self-governing and are each policed as a
  Danish police district.
- **Spain**: the autonomous-community tier exists where a community's statute provides for it,
  so "Spain has regional police" is true of the country and false of most of its territory.
- **United States**: ~17,500 separately governed agencies means nothing about one carries to
  another, and the NYPD is the least representative of them precisely because it is the largest.
- **Germany**: Berlin is a city-state, so nothing established there carries to the territorial
  Länder.
- **Switzerland**: twenty-six cantons, twenty-six police laws, none researched.
- **France**: how territory divides between the Police nationale and the Gendarmerie nationale
  was not established, and the row says so.
- **Scotland**: British Transport Police crosses the boundary the row is drawn around.

## 6. A gap this wave walked into and closed

`tests/content/links.test.ts` validated internal links **in guides only**. Wave 38 added 29
internal links to country law-enforcement modules, and nothing checked them: a later route
rename would have shipped a dead link on 29 pages. The test now covers country dossiers and
their modules, and a mutation proof renames a link target to confirm it.

## 7. Known limitations

- Mexico, Greece, South Korea and Colombia are absent. Mexico was deferred in Wave 36 on a
  current-status question; the others had no verifiable institution source.
- Brazil's sub-national row is `unknown`: the federal sources are explicit that they do not
  cover the state forces, and no state-force source was verified.
- Kenya's and South Africa's sub-national rows are `unknown` for the same reason — the
  constitutional sources in the registry do not cover the allocation of policing.
- The comparison covers structure only. Nothing here says how policing works in practice
  anywhere, and it never will from this data.
