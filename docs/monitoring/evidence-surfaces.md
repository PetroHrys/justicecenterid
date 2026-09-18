# Evidence surfaces — what the monitor looks at, and why

Waves 66–68. This is the decision record for the observation-surface model: the shape it has,
the shapes it deliberately does not have, and the two live defects that forced it.

---

## 1. The assumption that was wrong

Until Wave 66 the system treated one thing as four:

```
source URL = citation destination = fetched document = evidence region
```

Both halves of that failed in production, in opposite directions.

### 1a. The loud one: `at-bmi`

`at-bmi` cited `https://www.bmi.gv.at/` — the Austrian interior ministry's front door — for the
structure of Austrian policing: that the Bundespolizei, the Bundeskriminalamt, the DSN, Cobra and
the nine Landespolizeidirektionen all sit within the ministry.

Its `<main>` element contains a rotating news feed, a social-media block and an events list, and
nothing else. Every body the citation named was in the site's **dropdown navigation**, outside
`<main>` entirely.

Two separate problems, and Wave 65 only noticed the first:

- the monitor was fingerprinting the news, so it reported a difference on nearly every run;
- the citation rested on a **menu**, which is the same class of evidence as a breadcrumb — the
  thing this platform already refuses as proof of legal control.

Wave 65 inspected a difference and concluded the cited facts were still present. They were —
as incidental words in news headlines ("Gipfel zur Vernetzung im Bundeskriminalamt",
"Landespolizeidirektion Wien"), not as the statement the citation rested on. The conclusion was
right by accident.

### 1b. The silent one: five sources on politiet.no

Five sources pointed at `politiet.no`, which is a streamed React application. The server sends a
`<main>` holding `<template>` placeholders; the content arrives later, in a browser.

Normalizing that produces the **empty string**, and the empty string has a perfectly stable hash.
All five carried the same accepted fingerprint in the committed baseline:

```
d33522d1172cf75fa7cfd66afb2d28b89623366bc8d32097171f6e57e6015984
  = sha256("html-text-2" + "\n" + "")
```

They had been comparing nothing to nothing and reporting `unchanged`, and they would have gone on
doing so for ever — including on the day politiet.no deleted every page.

The first defect is annoying. The second is the one that makes a monitor a lie.

---

## 2. Four concepts where there was one

| Concept                  | What it is                                                               |
| ------------------------ | ------------------------------------------------------------------------ |
| **Citation destination** | `source.url`. Where the reader is sent. Monitoring never changes it.     |
| **Observation target**   | What monitoring fetches. Equal to the citation unless declared, and why. |
| **Evidence scope**       | The bounded region whose text supports the cited use.                    |
| **Evidence anchors**     | Strings that must be in that region for it to count as found.            |

An alternate observation target must be HTTPS, pass the full SSRF policy, carry no credentials,
be on the same site as the citation or a subdomain of it, and state a reason. A target failing
any of those makes the source manual-only rather than quietly falling back to fetching the
citation URL under a scope written for a different page.

---

## 3. Two scope modes, because the corpus has two cases

| Mode       | Rule                                 | Why it exists                                                 |
| ---------- | ------------------------------------ | ------------------------------------------------------------- |
| `document` | `<main>` when present, else `<body>` | The pre-existing behaviour. 133 sources.                      |
| `body`     | ignore `<main>`, read `<body>`       | A publisher who marks a `<main>` and streams nothing into it. |

**Modes considered and not built**: heading-bounded sections, element-by-id, CSS selectors,
anchored text ranges.

The reasoning is the same for each. Every additional mode brings an ambiguity rule ("what if it
matches twice?"), a boundary rule ("where does the section end?") and, for anything
selector-shaped, an HTML parser. No source in this corpus needs one: `at-bmi` resolved to stable
sub-pages that state their subject in prose, and the politiet.no shape needed only the choice
between two regions the existing extractor already produces.

**That is also the parser decision.** No parser dependency was added, and none is needed while
the mode list is region-level: a parser would add a supply chain, a licence, a version, an
entity-expansion surface, a DOM-depth and node-count budget, and a class of denial-of-service
failure, to support modes that no evidence requires. The decision is revisited when a source
needs a mode that cannot be expressed without one — and the ambiguity rules are the price of
admission.

---

## 4. Anchors

Declarative strings. Not selectors, not patterns, not expressions.

- **Matched against the normalized text, never the markup.** Normalization has already removed
  scripts, styles, `<noscript>`, inline SVG, templates, comments and every attribute before an
  anchor is looked for, so an anchor cannot be satisfied by markup a reader never sees. A
  publisher cannot keep an anchor alive in a `<script>` while deleting the sentence it stands
  for.
- **Case-sensitive, on Unicode NFC.** Case folding is locale-dependent — Turkish dotless i is the
  standard example — and this corpus is multilingual. An exact comparison behaves the same
  everywhere; a convenient one does not. NFC means composition alone never fails a match.
- **All of them must be present.** One anchor out of three is `anchor-missing`.
- **Duplication is reported, not fatal.** An anchor asks whether the evidence is present, and
  present twice is present. The count goes to diagnostics for the author.

---

## 5. Scope outcomes, and what each one does

| Outcome             | Meaning                                | Consequence                              |
| ------------------- | -------------------------------------- | ---------------------------------------- |
| `scope-found`       | region located, anchors present        | fingerprint, compare normally            |
| `scope-missing`     | region resolved to nothing             | no fingerprint; `evidence-scope-missing` |
| `anchor-missing`    | region found, declared evidence absent | no fingerprint; `evidence-scope-missing` |
| `unsupported-scope` | mode unknown to this build             | no fingerprint; stop rather than guess   |

`scope-ambiguous` is **not** in the vocabulary: neither mode can match twice, so a value for it
would be unreachable, and an unreachable value is a value nobody maintains.

### What a scope failure does, and does not, do

- It is **never `unchanged`**. That is the whole point.
- It does **not revoke**. A technical extraction failure is not a factual change, and taking
  pages down for a selector would be the mirror of the defect being fixed.
- It is **not `inconclusive`**. The request succeeded; what is missing is the evidence. Filing it
  as a fact about our own access puts it in the pile nobody reads.
- It **cannot renew a lease**. `mayAutoRenew` requires a resolved scope, so trust decays on the
  ordinary expiry path, in front of an editor, without a robot deciding anything.

---

## 6. Scope identity is part of comparability

Comparability now requires the same source, normalizer version, content type, outcome **and
scope identity** — where identity is mode, version and the sorted anchor set.

A fingerprint is a digest **of a region**. Two digests of different regions are not entitled to be
compared, and reporting a corrected scope as a content change would file a review for every
affected source at once. This is the same protection the normalizer version already gives, for
the same reason.

**An absent identity means the default scope**, which is what all 142 pre-existing entries were in
fact observed under. That is what makes the migration safe: nothing rebaselines, and only a real
change of region breaks a comparison.

---

## 7. The corpus audit

All 133 content-monitored sources were fetched once and measured. This is an internal operational
finding, not a public badge, and no page text was stored.

| Finding                                                   | Count |
| --------------------------------------------------------- | ----- |
| Fetched and normalizable                                  | 132   |
| Fetch failed at audit time                                | 1     |
| **Evidence region resolved to nothing**                   | **5** |
| `<main>` excludes cited terms the whole document contains | 31    |

The 31 are a watchlist, not a defect list: the measure is word overlap between a source's `note`
and its normalized region, and an English note against a German or Romanian page scores low for
reasons that have nothing to do with monitoring. The five are unambiguous, because an empty
region is language-independent.

---

## 8. What was migrated, and what was not

### `at-bmi` → five records, one per body

One citation that rested on a menu became five that each rest on the ministry's own page for
their subject. Each of those pages states its subject in editorial prose and carries the
ministry's own "Letzte Aktualisierung" date.

| Source                     | URL               | Covers                                                                                                                                                  |
| -------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `at-bmi`                   | `/102/start.html` | the ministry itself: security authority of third instance, responsible for the organisation of the Bundespolizei's operational service                  |
| `at-bmi-bundespolizei`     | `/202/start.html` | the force, its 2005 formation, and its attachment to the security authorities led by the ministry — "in erster Linie den neun Landespolizeidirektionen" |
| `at-bmi-bundeskriminalamt` | `/206/start.html` | the BK under the Generaldirektion für die öffentliche Sicherheit (Sektion II) within the ministry                                                       |
| `at-bmi-dsn`               | `/205/start.html` | the DSN as both police state-protection authority and civilian domestic intelligence service                                                            |
| `at-bmi-cobra`             | `/207/start.html` | EKO Cobra/DSE as an organisational unit within the ministry                                                                                             |

Every cited claim is now covered by a page that states it. **The claim that the nine
Landespolizeidirektionen are authorities under the ministry rather than Land forces is the one
that mattered**, and it is now quoted from the ministry rather than inferred from a menu. The
constitutional citation (`at-bvg`, Articles 78a–78b) that carried the legal weight is unchanged.

The news feed that caused the churn is outside every one of these scopes, and a change to any of
the five bodies is still detectable — the anchors are the bodies' own names.

### politiet.no

| Source                       | Wave 68 outcome  | Wave 71 outcome       |
| ---------------------------- | ---------------- | --------------------- |
| `no-politiet-organisasjonen` | `body` + anchors | unchanged             |
| `no-kripos`                  | manual-only      | **availability-only** |
| `no-okokrim`                 | manual-only      | **availability-only** |
| `no-utrykningspolitiet`      | manual-only      | **availability-only** |
| `no-nasjonalt-id-senter`     | manual-only      | **availability-only** |

**Wave 68 stated the wrong reason, and Wave 71 corrected this.** The recorded reasoning was that
those four cite quoted Norwegian sentences "from pages whose text is never served". That is false,
and it was reached by fetching ONE page — the organisation index, whose served body really is only
navigation — and **generalised from that one page to four others without fetching them**.

Every unit page serves its own prose, in custom elements (`<sds-text>`, `<sds-heading>`) outside
the streamed and empty `<main>`. Under `body` mode each yields between 1,038 and 2,537 characters
containing the exact sentence its citation quotes.

**So Wave 71 moved all four to `body` with anchors — and then measured, and moved them again.**
The served body is not ordered deterministically. Four consecutive fetches of each page produced
**two distinct fingerprints of identical length**, because the site streams its chrome and its
content in whichever order resolves first: one response begins "Nødnummer 112 Kontakt politiet Søk
Meny Økokrim" and the next begins "Økokrim - Politiet.no Nødnummer 112". A fingerprint over that
region is a coin flip, and all four reported `content-differs` against baselines accepted minutes
earlier.

The outcome is **availability-only**, which is neither of the two things tried before it:

- It is not manual-only, which means never fetched. That discards the one thing a shell still
  proves — that the URL resolves — and a moved or deleted page is the commonest failure a monitor
  exists to catch.
- It is not content monitoring, because the content cannot honestly be compared.

This is the existing mode's justification applied to a new instance rather than a new idea.
`availability` was built for documents whose bytes change on every fetch for reasons that are not
editorial; a PDF carrying a generation timestamp was the worked example, and non-deterministic DOM
ordering is the same thing with different mechanics.

`no-politiet-organisasjonen` is unchanged, and was re-measured: four fetches, one fingerprint. Its
served body is pure navigation, which the site emits deterministically, and its claim really is
that navigation list.

**Three wrong answers preceded the right one**, and what separated them was never reasoning — it
was fetching the page and counting.

`politiet.no` is recorded in `CLIENT_RENDERED_HOSTS` — a list separate from
`KNOWN_ACCESS_LIMITATIONS`, because answering 200 with a shell is a different limitation from
refusing with a 403, and the two fail in opposite directions. The rule is applied **after** the
availability branch: a PDF served from the same domain is an ordinary PDF, and an earlier version
of this rule demoted one, which would have been the same mistake in miniature — a rule broader
than its evidence.

### Baseline effect

| Change                                                             | Entries |
| ------------------------------------------------------------------ | ------- |
| Added (`at-bmi-*`)                                                 | +4      |
| Removed (four empty-fingerprint politiet.no)                       | −4      |
| Re-accepted after rescope (`at-bmi`, `no-politiet-organisasjonen`) | 2       |
| Unrelated entries modified                                         | **0**   |
| Total                                                              | 142     |

Every rescope produced `not-comparable` first, as it must. Each acceptance was one source at a
time, after the page was read. The four removals were guarded programmatically: the script
refused to delete an entry whose fingerprint was not the empty-document hash.

**Nothing was mass-rebaselined**, and no source was migrated merely because the field now exists.

---

## 9. Limitations

1. **An anchor is an evidence signal, not a semantic checker.** It proves a name is on the page.
   It cannot prove the sentence around it still says what it said.
2. **`body` mode includes navigation and chrome** by construction. It is acceptable for
   `no-politiet-organisasjonen` because the cited claim IS a list of unit names; it would not be
   acceptable for a claim about what a body does, and the audit checks that a `body`-mode source
   says why.
3. **The 31-source watchlist is not a defect list.** Word overlap between an English note and a
   non-English page is a weak signal, and following it up is research rather than a migration.
4. **Two stable runs are evidence of technical behaviour, not a promise.** A page that did not
   change twice may change tomorrow.
5. **The anchors on the at-bmi family are body names.** A ministry that reorganised while keeping
   the names would not trip them. That is the honest ceiling of a presence check.

---

## 10. Two bounded live runs

Taken after the deterministic gate and reported separately, because no deterministic gate may
require the internet. The interval between them was the mutation work of this programme rather
than a sleep.

| Run | Sources | `scope-found` | `unchanged` | `content-differs` | scope failures | revocations |
| --- | ------- | ------------- | ----------- | ----------------- | -------------- | ----------- |
| 1   | 11      | 11            | 11          | 0                 | 0              | 0           |
| 2   | 15      | 15            | 14          | 1                 | 0              | 0           |

Run 2 added four unscoped control sources — `ie-garda-about-us`, `ch-fedpol`, `se-polisen`,
`dk-politi` — so the migrated set could be read against something.

### What the runs establish

**`at-bmi` is quiet, and quiet for the right reason.** It reported a difference on nearly every
run before this programme. It reported `unchanged` twice here, because the citation now points at
a page that states the fact instead of a page that carries a news feed. No news class was deleted
to achieve that.

**Every scoped source resolved its region.** Eleven anchors sets, twice, `scope-found` each time.
That is the mechanism working, not a promise about the pages.

**The one difference is in the control group.** `dk-politi` is unscoped and reported
`content-differs`, which entered the review queue and was not accepted. That is the system
behaving exactly as it did before this programme, on a source this programme did not touch.

### What they do NOT establish

Two stable runs are evidence of technical behaviour, not proof that a page will not change
tomorrow. Eleven sources over two runs is a convenience sample, and **no false-positive rate is
claimed from it** — the honest statement is that the source which used to differ every run did
not differ twice, and that nothing which should have been detected went undetected in a set where
nothing changed.

### Precision, stated as counts rather than as a rate

| Measure                               | Run 1 | Run 2 |
| ------------------------------------- | ----- | ----- |
| Sources observed                      | 11    | 15    |
| Of those, scoped                      | 11    | 11    |
| Document-level differences            | 0     | 1     |
| Evidence-level differences (in-scope) | 0     | 0     |
| Outside-scope-only differences        | 0     | 0     |
| Missing or ambiguous scopes           | 0     | 0     |
| Inconclusive                          | 0     | 0     |
| Revocations generated                 | 0     | 0     |
| Editorial findings                    | 0     | 1     |

The outside-scope-only row is zero **by construction rather than by luck**: content outside a
declared evidence scope never reaches a fingerprint, so there is nothing for such a difference to
be counted from. That is the guarantee; the row exists to say so.

---

## 11. Wave 71 — the sweep, and what it retired

Waves 66–70 left three recommendations. All three were worked, and the most useful result was
that one of them was wrong and one of the earlier decisions was wrong too.

### 11a. The 31-source watchlist: RETIRED, not worked

Wave 68 produced a watchlist of 31 sources whose `<main>` excluded terms the whole document
contained, and called it "a watchlist, not a defect list". Wave 71 measured it two independent
ways and found nothing behind it.

**Measurement one — high-frequency probing.** Every content-monitored source was fetched, its
declared evidence region normalized and fingerprinted, and the whole set fetched again after the
rest of this wave's work. A region that differs between two observations minutes apart is
churning by definition: no editorial change is plausible in that window.

| Result                                      | Count |
| ------------------------------------------- | ----- |
| Sources probed twice                        | 138   |
| Comparable both times (`scope-found` twice) | 137   |
| **Differed between the two probes**         | **0** |

**Measurement two — the committed history.** Each baseline entry keeps a ring of up to four
superseded fingerprints. If publishers were churning, the rings would show it.

| History depth | Entries |
| ------------- | ------- |
| 0 superseded  | 58      |
| 1 superseded  | 87      |
| 2 superseded  | 2       |

The 87 single-entry rings are the `html-text-1` → `html-text-2` normalizer upgrade, which moved
every fingerprint at once. **The only two entries with deeper rings are `at-bmi` and
`no-politiet-organisasjonen` — both artefacts of this platform's own migrations, not of any
publisher.** In the whole committed record, no monitored source has changed twice for reasons of
its own.

**Conclusion: the watchlist was an artefact of its measure.** It ranked sources by word overlap
between an English `note` and a page often written in German, Romanian or Norwegian, which
measures translation, not volatility. It is retired rather than carried forward, and the
reasoning is recorded here so that nobody reconstructs it from the same proxy.

**What this does NOT establish.** Two probes minutes apart rule out per-request volatility —
session tokens, timestamps, rotating carousels — which is the class that guarantees a weekly
false positive. They say nothing about a page that changes once a month. That question needs
elapsed time, and accumulating it is what the baseline is for.

**A limitation of the probe itself, stated because it affects the count.** One source,
`ca-opp-who-we-are`, failed both probes while being perfectly reachable: the probe sent only a
user-agent, and that server wants an `Accept` header, which the real transport layer sends. The
runner observes it normally. Coverage was therefore 137 of 138, and the failure was in the
research script rather than in the corpus.

### 11b. `legislation.gov.uk` content-only views: DECLINED

The five UK legislation sources are observed on pages that are roughly 9,600 normalized
characters, of which the provision is about 1,300. The site offers three narrower official
representations of the same section, on the same host:

| Representation | Bytes  | Normalized | Carries the provision | Carries the extent |
| -------------- | ------ | ---------- | --------------------- | ------------------ |
| the page       | 38,270 | 9,604      | yes                   | **yes**, as text   |
| `/data.html`   | 8,172  | 1,271      | yes                   | **no**             |
| `/data.xml`    | 14,171 | —          | yes                   | not evaluated      |
| `/data.akn`    | 9,549  | —          | yes                   | not evaluated      |

`/data.html` is exactly what an `observationUrl` is for: same authority, same section, HTTPS,
seven times less noise, and it even carries the commencement and modification annotations.

**It was still declined,** because of the last column. On the page the extent is visible text —
`31 Jurisdiction E+W+S` — and in `/data.html` it is an attribute, `data-x-extent="E+W+S"`, which
normalization strips along with every other attribute. Three of the four claims this platform
makes about British Transport Police, the Civil Nuclear Constabulary and the National Crime
Agency turn on that extent.

Migrating would therefore have bought a quieter monitor by **removing the monitored status of the
fact the claims rest on**. That is precisely the trade Wave 66 forbade: never choose a narrower
scope because it produces fewer changes.

### 11c. The extent was asserted and never watched

Following that finding to its end: the corpus has asserted `E+W+S` and `U.K.` as evidence since
Wave 69, and **nothing checked that either was still there.** The anchors were provision text
only.

The extent markers are now anchors on all five sources. Each appears exactly once in the
normalized text, immediately after the section heading, so a section whose extent changed would
fail its anchor and reach an editor instead of being compared as though nothing had happened.

### 11d. Net effect on the baseline

| Change                                                   | Entries |
| -------------------------------------------------------- | ------- |
| Re-accepted after the extent anchors (five UK sections)  | 5       |
| Recovered from manual-only to availability (politiet.no) | +4      |
| Unrelated entries modified                               | **0**   |
| Total                                                    | 151     |

The four recovered entries carry **no fingerprint**, by design: an availability observation
records that the document answered and nothing else.

Every rescope produced `not-comparable` first. Each acceptance was one source at a time, after
the page had been read.

### 11e. The run that settled it

After the gate, over everything this wave touched:

| Source                       | Mode         | Result                   | Review |
| ---------------------------- | ------------ | ------------------------ | ------ |
| five UK legislation sections | content      | `unchanged`              | no     |
| `no-politiet-organisasjonen` | content      | `unchanged`              | no     |
| the four unit pages          | availability | `availability-confirmed` | no     |

The four that reported `content-differs` against baselines minutes old now report exactly what
can be established about them: the document still answers, and nothing is claimed about its
content. The five UK sections compare clean with the extent inside the region being compared.

**No editorial review was generated by anything this wave changed**, which is the point: before
it, four sources produced a review every run for a reason that was an artefact of how the page is
assembled, and five asserted an extent nobody was watching.
