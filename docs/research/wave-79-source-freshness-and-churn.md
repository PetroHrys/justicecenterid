# Wave 79 — source freshness, and what the churn data can and cannot say

Two questions were asked of the re-verification programme. The first had an answer nobody
expected. The second has no answer yet, and this document is mostly about why, because the
tempting thing to do with the data that exists is exactly the wrong thing.

---

## 1. The freshness programme was reporting clean while covering a third of the corpus

`npm run audit:freshness` printed a queue, ended with `scheduled: 195`, and said "This is a
queue, not a failure." Every source in it was inside its window. Nothing was overdue.

**The corpus had 544 sources. 349 of them were not in that queue.**

The cause is one line. `reviewQueue()` defaulted its input to `CLASSIFIED_SOURCES`, which is
`SOURCES.filter((s) => s.volatility)`. A source with no `volatility` has no window, so it has no
schedule, so nobody is ever told to read it again — and because the queue filtered it out before
assessing it, the report could not mention it. The denominator of the coverage report was the set
of sources that had already been dealt with.

The `unclassified` tier existed in `reviewPriority()` from the first day of the programme, fully
documented, with its rule written out: "No volatility classification -> `unclassified`. It cannot
be scheduled." It was unreachable. Every path to it went through a filter that removed its inputs.

That is a worse failure than a stale source, because a stale source is visible and this was not.
The programme's own report was the thing hiding it.

### What changed

- `reviewQueue()` now defaults to the whole of `SOURCES`.
- The audit prints `coverage: N of M sources classified` and **exits non-zero** when any source is
  unclassified, on the same footing as a missing or future verification date: wrong today, and
  wrong on any as-of date.
- A test asserts the count at zero, so this cannot come back quietly.
- The command is no longer called the _recruitment_ freshness audit. It had not been that for a
  long time, and a name that undersells what a check covers is how a check stops being read.

---

## 2. A fourth volatility, because three windows could not describe this corpus

Classifying the 349 immediately produced a category the vocabulary could not express.

The three existing classes are all windows — a number of days after which somebody should read the
source again. But a large part of this corpus establishes facts that cannot change, because the
source _is_ a dated instance: a judgment of a named court on a named day, a statistical release for
a stated period, a treaty as adopted, a classical text. Article I of the Twelve Tables will not be
amended. Scheduling it for re-verification in 1095 days is a fake appointment, and a queue full of
appointments nobody should keep is a queue nobody keeps.

So `fixed` was added, with a `null` window rather than a very large number. The distinction it
does **not** make is equally important: `fixed` says the facts do not change, not that the URL will
keep working. A `fixed` source whose `health` stops being `healthy` is overdue like any other,
because a link that no longer serves the cited document cannot support a claim however permanent
the document is.

### The assignment rule, and why it leans one way

The two errors are not symmetric:

- calling a maintained page `fixed` removes it from the queue **for ever**, and a real change goes
  unnoticed;
- calling a fixed publication `structural` costs somebody a re-read that finds nothing.

So anything arguable is `structural`. A consolidated statute is `structural` even where it has not
been amended in decades, because the page is maintained to reflect amendment. A gazette PDF of an
Act as enacted is a genuinely harder call and is `structural` too, under the same rule.

`fixed` was assigned by naming every source individually rather than by matching a type or a URL
pattern, because it is the answer that switches a source off, and no pattern should be able to
reach it.

### The result

| Volatility       | Sources | What it means                                                       |
| ---------------- | ------: | ------------------------------------------------------------------- |
| `structural`     |     481 | who does what, how a body is constituted — changes when law changes |
| `fixed`          |      33 | a dated instance; the facts cannot change                           |
| `procedural`     |      27 | revised on a policy or data cycle                                   |
| `campaign`       |       3 | anchored to a named competition or intake                           |
| **unclassified** |   **0** | —                                                                   |

The 11 `procedural` additions are the World Prison Brief country profiles, which are maintained and
whose figures are revised.

The `fixed` sources are listed here in full, because a list nobody can see is not a decision anybody can
argue with:

**Instruments as adopted** — `udhr`, `iccpr`, `rome-statute`, `echr-convention`,
`coe-cybercrime-convention`, `coe-cybercrime-second-protocol`, `un-code-of-conduct-1979`,
`un-prosecutors-guidelines`, `mandela-rules`, `un-hrc-general-comment-29`. Note what is _not_
here: the consolidated EU instruments on EUR-Lex are `structural`, because a consolidated text is
maintained to reflect amendment.

**Added in Wave 97** — `eu-sbc-2016-399-oj` and `eu-ucc-952-2013-oj`, the Schengen Borders Code and
the Union Customs Code **as published in the Official Journal**. These are the first sources where
this distinction is carried by two records of the same instrument rather than by a note. The
Official Journal text is `fixed` and unmonitored because a published OJ text does not change; the
consolidated text — `eu-sbc-2016-399-consolidated`, `eu-ucc-952-2013-consolidated` — is
`structural` and monitored, because it is maintained to reflect amendment and says so of itself:
"This text is meant purely as a documentation tool and has no legal effect."

That is the paragraph above applied rather than restated. What is new is that the authentic act is
now cited beside the maintained one, so a reader can see which warranty each carries.

**Added in Wave 132** — `ng-constitution-third-alteration-2010` and
`ng-constitution-fifth-alteration-15-2023`, two altering Acts of the Nigerian Constitution as
enacted. An enacted altering Act does not change; a later alteration is a new Act, not a revision
of this one. They were added because the constitution copy the Nigeria dossier cites predates
both, and two of its claims had been altered by them.

**Added in Wave 146** — `ar-dnu-58-2025`, the original text of the Argentine decree that renamed
the Ministry of Security the Ministry of National Security. It is cited as the instrument that made
the change, not as the current Ley de Ministerios, and a later change would be a new decree.

**Added in Wave 152** — `pl-cudzoziemcy-zmiana-2025-1794`, the Polish act of 21 November 2025
amending the Act on Foreigners, as published in the Dziennik Ustaw, and `pl-mp-2026-370`, the
interior minister's communiqué that dated one of its provisions. Both are cited for the change they
made and when, not as the current law: an amending act as published does not change, and a later
change would be a new act. The consolidated Act on Foreigners stays `structural`.

**Added in Wave 162** — `ng-reuters-state-police-bill-2026`, a dated Reuters report of the stage
the Nigerian state-police amendment had reached on 17 September 2026. It is cited for that date
only; a later stage is a new report, not a revision of this one.

**Judgments and decisions** — `pl-cjeu-c204-21`, `nz-ellis-v-r`, `nz-borrowdale-2020`,
`cz-usoud-nouzovy-stav`, `es-tc-estados-excepcionales`, `fr-cc-etats-exception`.

**Dated reports, releases and statements** — `coe-space-i-2024`, `cz-ec-rol-2024`,
`pl-ec-rol-2025`, `br-sisdepen-2s2024`, `dk-rigsrevisionen-prisons`, `nist-ir-8351-dna-mixtures`,
`us-bjs-local-police-technology-2020`, `nas-forensic-2009`, `mx-iachr-2024`, `mx-oas-eom-2025`,
`ng-hrw-sharia`, `kr-koreaherald-prosecution-2025`.

**Historical and classical texts, and archive exhibitions of them** — `cicero-pro-cluentio-146`,
`perseus-aristotle-athenian-constitution`, `avalon-twelve-tables`, `tna-magna-carta`,
`loc-magna-carta`.

The classification was applied by a one-off script, which was deliberately **not** kept in the
repository. It inserted a field into every unclassified record; run twice it would insert the field
twice, and a migration that is dangerous to re-run should not sit next to the maintenance commands
that are safe to re-run. The rule is above, the list is here, and the result is in the records.

---

## 3. The slow-churn study: the data cannot answer the question, and here is the arithmetic

The windows — 60, 365 and 1095 days — are described in the code as "editorial judgements, not
measurements". The obvious next step is to turn them into measurements, because the platform has
been fingerprinting sources and keeping history rings for several waves. This wave tried.

**It cannot be done from the data that exists, and the shortfall is not marginal.**

### What the baseline actually contains

- 189 entries; 176 with a content fingerprint, 13 availability-only.
- 93 entries carry a history ring. Of those, 91 hold one prior observation and 2 hold two.
- **95 recorded transitions between fingerprints.**
- Of those 95, **95 were self-inflicted** — the normalizer version moving from `html-text-1` to
  `html-text-2`. **Publisher-caused changes: zero.**
- Earliest observation in the store: 2026-09-17T18:03:38Z. Latest: 2026-09-18T07:16:34Z.

### The corpus-wide observation window is 0.55 days

Thirteen hours. The longest single history ring spans 0.221 days — a little over five hours. The
median spans 0.028 days, which is forty minutes.

To estimate how often a `structural` source changes, and thereby to test a 1095-day window, one
would need observations spanning some appreciable fraction of that window. Half a day is 0.05% of
it. There is no statistical technique that recovers a three-year interval from thirteen hours of
observation, and there is no honest summary of these 95 transitions that says anything at all about
publishers, because not one of them was caused by a publisher.

### What a churn figure derived from this would have been

It is worth stating the number that was available, so that nobody derives it later and thinks it
was overlooked. 95 transitions across 93 sources over 0.55 days is, taken naïvely, a change rate of
roughly 1.9 changes per source per day. It would have been the single most wrong number ever
published on this platform. Every one of those transitions was this repository changing its own
normalizer, and the monitoring model already has a name for that — `SELF_INFLICTED` — and a rule
that it must never revoke a publication. The same rule applies to inference: a change this
repository caused is evidence about this repository, not about the source.

### What would have to be true to answer the question

1. **Observations spread over time rather than over one afternoon.** The history rings were all
   written during the normalizer migration, so the store records one moment, twice.
2. **A ring deep enough to hold more than one prior observation.** Ninety-one of the ninety-three
   rings hold exactly one. A ring of depth one cannot show an interval; it can only show that the
   last two observations differed.
3. **Transitions attributable to a publisher.** Until one occurs, the denominator of any churn
   estimate is zero.
4. **A stable normalizer.** Every normalizer change resets every fingerprint in the corpus, which
   destroys comparability across the boundary. Two such changes have already happened.

Condition 4 is the one worth acting on, because the other three are just time. The repository
should expect to wait at least one further normalizer-stable year before any churn figure is worth
computing, and this document exists so that the wait is a decision rather than an oversight.

### Superseded in part: the list above was incomplete

A later wave ran monitoring again across the whole enrolled set and found **seven publisher-caused
differences**, under the same normalizer version — the first of their kind. It wrote none of them,
because the run observes and reports and only a person's acceptance writes to the store.

So the four conditions above are not sufficient, and the missing one comes first: **somebody has to
read the changed pages.** The churn clock runs on ACCEPTANCE, not on observation. A year of
diligent observation with nobody reading would leave the history rings exactly as empty as they
were when this study was written — which is also why this study found only self-inflicted
transitions. The only acceptances that had ever happened were the normalizer migration, which
touched every entry at once.

The arithmetic below stands. What changes is that the measurement depends on editorial capacity
rather than on elapsed time.

### What the study does establish

Something small and real: **no source in this corpus has been observed to change in a way its
publisher caused.** That is a statement about 93 sources over thirteen hours and it should be
read as exactly that. It is consistent with the earlier finding that retired the high-frequency
watchlist — 0 of 137 sources showed high-frequency churn — and it extends it by no more than an
afternoon.

The windows therefore remain editorial judgements. They were honest when written and they are
honest now; what has changed is that the reason they are not measurements is written down, with
the arithmetic, instead of being a thing everyone assumed somebody would get to.

---

## 4. A coupling the classification exposed: `volatility` was doing two jobs

Classifying the 349 broke the test suite in a way that was more interesting than the fix.

`monitoredSources()` — the function that decides which sources the content-monitoring programme
fetches — read `sources.filter((s) => Boolean(s.volatility))`. Enrolment in monitoring was keyed
on being classified for freshness. That worked for as long as the two sets coincided, and they
coincided only because the same wave introduced both: a source got a volatility when somebody
started watching it.

Classifying the rest of the corpus broke the coincidence, and the consequence was immediate:
**337 sources became eligible for monitoring as a side effect of a bookkeeping edit**, and the
baseline-acceptance guard failed demanding accepted baselines for all of them.

The guard was right, and so was the failure. The two decisions are not the same size:

- classifying a source for freshness costs nothing and should apply to every source in the corpus;
- enrolling a source in monitoring costs a recurring HTTPS fetch, an accepted baseline, and a place
  in the fail-closed publication check.

Keying the expensive decision off the free one means any widening of the free one silently widens
the expensive one. An earlier wave had already written the right words for this, in a test comment
that survived intact: _"eligibility says a source COULD be observed, membership says someone
decided it should be."_ Classification had quietly become a third thing standing in for membership.

### What changed

`SourceRecord` now carries `monitored?: true`, and `monitoredSources()` reads it. **The enrolled
set is unchanged** — it is exactly the 189 sources that already held an accepted baseline, which
is to say the ones a person had fetched, read and accepted. Writing that set onto the records
turns it from a consequence of another field into a stated decision, and `unmonitoredSources()`
exists so the 355 that are not enrolled can be counted rather than inferred.

No source was added to or removed from the monitoring programme by this wave. That was the point:
a wave about bookkeeping should not be able to enrol a third of the corpus in a network programme,
and now it cannot.
