# Wave 133 — legislation.gov.uk: what is evidence, and what is currency

**Decision: ADOPTED — the provision model.** Each legislation.gov.uk source is observed through the
publisher's own XML for the cited provision. The evidence fingerprint covers the provision's text,
its extent, its in-force status and the document's edition. Effects the publisher has recorded but
not yet applied to that provision become a separate, bounded **currency signal**, compared on its
own and never folded into the evidence. This record is committed before any source moves.

---

## 1. Inventory

Nineteen monitored sources cite legislation.gov.uk, every one at section level, every one in the
current revised text. All nineteen were content-monitored in document mode on the HTML page.

| Source                   | Provision                                             | Extent of the provision | Pending effects in the XML | HTML on 2026-10-10 |
| ------------------------ | ----------------------------------------------------- | ----------------------- | -------------------------: | ------------------ |
| `ew-pace-1984-s24`       | Police and Criminal Evidence Act 1984, s 24           | E+W                     |                         10 | differs            |
| `ew-cra-2005-s3`         | Constitutional Reform Act 2005, s 3                   | E+W+S+N.I.              |                         10 | differs            |
| `ew-police-act-1996-s1`  | Police Act 1996, s 1                                  | E+W                     |                          3 | unchanged          |
| `ew-pcc-act-2011-s1`     | Police Reform and Social Responsibility Act 2011, s 1 | E+W                     |                          0 | differs            |
| `ew-posa-1985-s3`        | Prosecution of Offences Act 1985, s 3                 | E+W                     |                          0 | unchanged          |
| `sc-pfra-2012-s1`        | Police and Fire Reform (Scotland) Act 2012, s 1       | S                       |                          6 | differs            |
| `sc-pfra-2012-s6`        | Police and Fire Reform (Scotland) Act 2012, s 6       | S                       |                          6 | differs            |
| `ni-police-act-2000-s1`  | Police (Northern Ireland) Act 2000, s 1               | N.I.                    |                          0 | unchanged          |
| `ni-police-act-2000-s2`  | Police (Northern Ireland) Act 2000, s 2               | N.I.                    |                          0 | unchanged          |
| `ni-police-act-2000-s3`  | Police (Northern Ireland) Act 2000, s 3               | N.I.                    |                          0 | unchanged          |
| `ni-police-act-2000-s32` | Police (Northern Ireland) Act 2000, s 32              | N.I.                    |                          0 | unchanged          |
| `ni-police-act-2000-s33` | Police (Northern Ireland) Act 2000, s 33              | N.I.                    |                          0 | unchanged          |
| `ni-police-act-1998-s51` | Police (Northern Ireland) Act 1998, s 51              | N.I.                    |                          1 | differs            |
| `ni-police-act-1998-s55` | Police (Northern Ireland) Act 1998, s 55              | N.I.                    |                          1 | differs            |
| `uk-rtsa-2003-s31`       | Railways and Transport Safety Act 2003, s 31          | E+W+S                   |                          0 | unchanged          |
| `uk-energy-act-2004-s56` | Energy Act 2004, s 56                                 | E+W+S                   |                          1 | differs            |
| `uk-cca-2013-s1`         | Crime and Courts Act 2013, s 1                        | E+W+S+N.I.              |                          0 | unchanged          |
| `uk-cca-2013-s5`         | Crime and Courts Act 2013, s 5                        | E+W+S+N.I.              |                          0 | unchanged          |
| `uk-cca-2013-s10`        | Crime and Courts Act 2013, s 10                       | E+W+S+N.I.              |                          0 | unchanged          |

"Pending effects in the XML" is how many `ukm:UnappliedEffect` entries the provision's XML carried;
some concern other provisions of the same Act (§3). "HTML on 2026-10-10" is the change class a live
run against the accepted HTML baselines produced. The extent column is the provision's own
`RestrictExtent`, which is narrower than the Act's.

---

## 2. What was measured

**The HTML page carries a sentence that moves on its own.** Where a provision has outstanding
effects, the page states that it "is up to date with all changes known to be in force on or before"
a date, and that date advances as the publisher re-checks — three pages fetched within minutes of
each other on 2026-10-10 gave 8, 9 and 10 October. Seven of the eight pages that differed carry that
sentence. A document-mode fingerprint of the page therefore changes without the law changing, and
`content-differs` is a revoking change class: the dependants of those sources would be pulled from
publication on the publisher's schedule, not the law's.

The eighth, `ew-pcc-act-2011-s1`, has no outstanding effects and no dated sentence, and still
differs from its September baseline. Why cannot be established: no source body is stored, so there
is nothing to compare against. That is a property of this monitor that the model below does not
change, and it is recorded rather than guessed at.

**The XML carries what the page shows, as data.** The provision's text, its `RestrictExtent`, a
`Status="Prospective"` and `Match="false"` on a provision not yet in force, `ukm:DocumentStatus`
`revised` for the current text and `final` for the text as enacted, and a `ukm:UnappliedEffects`
list. A repealed section keeps its number and replaces its text with a row of dots; it carries no
status attribute. No XML fetched carried a DOCTYPE or an entity declaration.

**The XML also carries things that move on their own.** `dc:modified`, `dct:valid`, the `Row` and
`Modified` attributes of each effect, and the Atom links all change independently of the law; two
fetches of the same provision an hour apart differed in length by eight characters. None of them is
read by the model.

---

## 3. Approaches considered

| #   | Approach                                                       | Verdict      | Why                                                                                                                                                                        |
| --- | -------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Keep the HTML page in document mode                            | REJECTED     | Measured: the dated sentence makes seven of nineteen differ without any change in law, and every difference revokes.                                                       |
| B   | Strip the dated sentence with a rule for this host             | REJECTED     | Host-specific behaviour inside a general normalizer, and the pending effects the sentence announces would vanish from the evidence without a replacement signal.           |
| C   | HTML anchors only, no fingerprint                              | REJECTED     | Detects removal but not amendment: an operative change that keeps the anchors would be invisible.                                                                          |
| D   | The publisher's HTML snippet (`/data.html`)                    | REJECTED     | Carries the text but no pending effects and almost no extent information, and is served with a DOCTYPE.                                                                    |
| E   | Akoma Ntoso (`/data.akn`)                                      | NOT SELECTED | Carries the same facts in a second vocabulary. Nothing measured favours it over the publisher's native format, and supporting both would mean two readers.                 |
| F   | The as-enacted or a point-in-time version                      | REJECTED     | Stable, and wrong for these citations: every one of the nineteen supports a claim about the law in force, not as enacted. A historical claim could use it; none here does. |
| G   | **The provision's CLML (`/data.xml`), with a currency signal** | **ADOPTED**  | Operative text, extent, status and edition as data; pending effects separable from evidence; no host rule needed.                                                          |
| H   | Availability-only or manual-only                               | RETAINED     | The fallback for a source the model cannot read. It asserts less, and says so.                                                                                             |

---

## 4. The model

### What is evidence

A source opts in by declaring, in its record, an evidence scope in **`provision` mode** and an
observation URL on the publisher's `data.xml` route. Nothing else in the record is behaviour: the
scope is a mode, a version and anchor strings, exactly as for every other scope. There is no
selector, path expression, pattern or callback.

The reader is a CLML reader, not a legislation.gov.uk reader. It applies to a document because the
scope says `provision` and the document's root element is `Legislation` in the CLML namespace —
never because of the host name.

1. **Parse**, within hard bounds: a byte ceiling (the transport's 8 MiB), an element budget, a depth
   cap and an attribute cap. A DOCTYPE or an entity declaration is refused outright, so no entity is
   ever expanded and nothing is ever fetched; only the five predefined entities and numeric
   character references are decoded. Anything else is a parse failure.
2. **Find the provision** by identity, not by position: the element whose `DocumentURI` is the
   citation URL. The scheme is ignored (CLML identifiers use `http:`), nothing else is.
3. **Read the unit**: the provision with its heading, its number and its text, without commentary
   references. Unicode NFC, whitespace collapsed.
4. **Read the facts around it**: the nearest `RestrictExtent` from the provision outwards; a
   `Status` and a `Match` on the provision or its group; whether the text is only the dots that
   stand for a repeal; and the document's `ukm:DocumentStatus`.
5. **Fingerprint** the edition, the extent, the status facts and the text together, under the
   model's own version, `clml-provision-1`. The anchors are matched against the text alone.

### What is currency

Unapplied effects are not evidence: the text the citation supports is the text in force today, and
a recorded but unapplied amendment has not changed it. They are, however, exactly the warning a
person maintaining the claim needs. So they are a signal of their own.

- An effect belongs to the signal when its `AffectedProvisions` names the cited provision or one of
  its subdivisions ("s. 24(1)(b)" for "s. 24", but not "s. 24A"), when it names the whole Act or a
  Part that contains the provision, or when it cannot be classified at all. Ambiguity resolves
  toward review, never toward silence.
- An effect that clearly names a different provision is counted and reported, but not in the
  signal. The publisher includes, in each provision's XML, effects that insert whole new provisions
  elsewhere in the Act; those are not a warning about this one.
- Each effect in the signal contributes its identifier, type, affected provisions, whether it
  requires application, and its in-force entries. The `Row` and `Modified` attributes do not.
- The signal is a digest and a count, bounded by an effect ceiling; a document over the ceiling is
  reported as such rather than truncated.

### How it is compared

| What changed                                    | Change class                 | Reviewed | Revokes | Renews a lease |
| ----------------------------------------------- | ---------------------------- | -------- | ------- | -------------- |
| Nothing                                         | `unchanged`                  | no       | no      | yes            |
| Only the currency signal                        | `currency-changed` (new)     | yes      | no      | **no**         |
| The provision's text, extent, status or edition | `content-differs`            | yes      | yes     | no             |
| The model version                               | `normalizer-version-differs` | yes      | no      | no             |
| The provision is no longer in the document      | `evidence-scope-missing`     | yes      | no      | no             |
| The XML could not be read                       | `evidence-unreadable`        | yes      | no      | no             |

A parse failure carries no fingerprint, so it can never be `unchanged`. A missing provision is
`scope-missing`, never a fingerprint of nothing. A currency change does not revoke, because the
evidence has not changed; it does stop a lease renewing on its own, because a person should look at
an amendment that is on its way.

### What it does not do

It does not decide whether a pending effect matters to the claim; a person does. It does not call
a provision current because its XML is stable: "current" comes from the edition the publisher
states (`revised`), and the record says what that edition was on the date it was read. It runs only
in the monitor, on the server; nothing under `src/` that the site renders imports it, and no client
script grows.

---

## 5. The observation route

The citation stays the HTML page a reader is sent to. The observation target is the same provision's
`data.xml`, which passes the eight route-equivalence conditions from Wave 127:

| Condition                                    | Holds because                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| Same publisher                               | Both are legislation.gov.uk, The National Archives.                             |
| Same document                                | The same provision of the same Act, same edition; the XML is its source format. |
| The publisher's own link                     | The cited page links to `data.xml` itself.                                      |
| Carries the claim, shown by anchors          | The anchors are matched in the provision's text.                                |
| Served to a direct request without a session | Measured: HTTP 200, `application/xml`, no cookie.                               |
| A published format                           | Listed by the publisher among the formats for every provision.                  |
| A reader can get there                       | From the cited page, one link.                                                  |
| The difference is written down               | Each record's `observationUrlReason` states it.                                 |

The runner must fetch the observation target. It does not today: it fetches the citation URL even
when a target is declared, a dormant defect because no source has declared one. That is fixed, with
a test, before any source declares one.

---

## 6. Threats

| Threat                                                 | Mitigation                                                                               |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Entity expansion ("billion laughs"), external entities | DOCTYPE and ENTITY declarations refused; only predefined and numeric references decoded. |
| Deep nesting exhausting the stack                      | Depth cap; the reader is iterative.                                                      |
| An enormous document                                   | The transport's byte ceiling, and an element budget in the reader.                       |
| An effect list grown to flood the signal               | An effect ceiling, reported as exceeded rather than truncated.                           |
| A page or error document served as XML                 | Root element and namespace must be CLML; otherwise unreadable.                           |
| The wrong provision                                    | Identity by `DocumentURI` equal to the citation; anchors on its text.                    |
| A malformed document read as unchanged                 | No fingerprint on any failure.                                                           |
| Reader vocabulary reaching readers                     | Model names, outcomes and the XML route stay in monitoring code and research records.    |

---

## 7. Decision gate

| Requirement                                              | Result |
| -------------------------------------------------------- | ------ |
| Declarative: no selector, expression or callback in data | PASS   |
| Bounded parse of an official structure                   | PASS   |
| Missing and unchanged distinguished                      | PASS   |
| Current and enacted distinguished                        | PASS   |
| Extent markers preserved in the evidence                 | PASS   |
| Model version in comparability                           | PASS   |
| A parse failure is never unchanged                       | PASS   |
| Pending effects never disappear silently                 | PASS   |
| No host-specific behaviour                               | PASS   |
| Server-only, no client script                            | PASS   |

Wave 134 migrates the nineteen, one at a time, under this model.

---

## 8. As built

| Piece                           | Where                                                              |
| ------------------------------- | ------------------------------------------------------------------ |
| The bounded parser and model    | `src/monitoring/clml.ts`                                           |
| The policy route                | `src/monitoring/policy.ts` (`provision` mode)                      |
| Observation, evidence, currency | `src/monitoring/observe.ts`                                        |
| `currency-changed`              | `src/monitoring/history.ts`                                        |
| No renewal on a currency change | `src/publication/lease.ts`                                         |
| The runner fetches the target   | `scripts/monitoring/run.mjs`, `observationAddress` in `surface.ts` |
| Not in the client bundle        | `scripts/verify-output.mjs`                                        |

| Limit                  | Value                          |
| ---------------------- | ------------------------------ |
| Bytes                  | 8 MiB, the transport's ceiling |
| Elements               | 200,000                        |
| Depth                  | 256                            |
| Attributes per element | 64                             |
| Unapplied effects      | 5,000                          |

Read live on 2026-10-10, every one of the nineteen provision documents parsed, found its provision,
and produced the same fingerprint and the same currency signal on two reads. One carries a pending
effect on the cited provision itself: PACE s 24, where a word substitution in s 24(1)(b) is recorded
and not yet in force. Every other pending effect in the nineteen documents — 37 in all — concerns a
different provision of the same Act, and is counted rather than compared. Two of those needed a
refinement to classify, found by reading the live lists: "s. 50(3)(c) and word" and
"s. 53B-53D and cross-heading", where the words after "and" qualify the reference before them.

The tests are `tests/monitoring/clml.test.ts`, on documents built by
`tests/monitoring/clml-fixtures.ts`; no publisher's XML is committed. The runner's target defect
has its own test, `tests/monitoring/observation-target-runner.test.ts`, written before the fix and
seen to fail.

Four older guards moved with the model, each with its reason in a comment: the scope vocabulary
now has three modes; the change-class reachability test reaches `currency-changed`; the purity
test follows the runner's new address variable; and the reason kind for the new mode is added in
Wave 134, with the first records that use it, because a kind no record uses is refused.
