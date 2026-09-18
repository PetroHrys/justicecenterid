# Wave 92 — forensic science in two federations; and a monitoring check that could not fail

Two things. The first was the wave's intent. The second was found by trying to break the first, and
matters more.

---

## 1. Batch four: the shape the forensics set did not have

Eleven countries carried a published `forensics` module before this wave, and every one of them is
unitary or was described at a single level. The set had therefore produced a clean-looking
taxonomy — forensic science sits either **outside** the police (Netherlands, Ireland, Portugal,
Singapore, New Zealand, Spain) or **inside** it (Germany, Sweden, Poland since 1 April 2022) — and
that taxonomy was quietly wrong about how much of a country an answer covers.

Canada and Australia are federations. In both, the national force's forensic service covers part of
the country and not the rest, and in both the force says so on its own page.

### Canada

Forensic Science and Identification Services is, on the RCMP's own account, _"an integral part of
National Police Services, with a mandate to provide quality investigative support services for
frontline policing"_. So: inside the police.

The laboratory arm states its own boundary. National Forensic Laboratory Services _"provides
forensic services in biology, firearms, toxicology and trace evidence"_ — four named disciplines —
_"for police from across Canada, **excluding Ontario and Quebec who have their own public forensic
laboratories for provincial and municipal investigations**"_. It _"operates as a single public
laboratory system with 3 sites located in Ottawa, Edmonton and Surrey"_.

**The exclusion is the finding.** Between them, Ontario and Quebec hold most of Canada's population.
A page titled "forensic science in Canada" that described only the national laboratory would be
describing the smaller part of the country, and would be wrong about most Canadians. The national
service states the exclusion itself, so this is read rather than inferred — but the page has to
carry it to the top, not bury it, which is why it opens on a scope callout.

The two provincial laboratories were **not** researched. They are named here only because the
national service names them as outside its coverage.

### Australia

The AFP states that _"Forensics Command members support Australian Capital Territory, national and
international policing"_. Those three are the whole of the claim, and **the states are not among
them** — which follows from the constitutional position already described on Australia's other
pages, where the general police power stayed with the states at federation. The states do the great
majority of Australian policing, and their forensic arrangements were not researched.

**Limitation, stated on the page itself.** The only reachable institutional statement was in the
force's recruitment section; `afp.gov.au`'s own "what we do" section answered HTTP 403 to an
automated request. No bot protection was bypassed. So the page establishes what the command covers
and which disciplines it holds, and nothing about its legal basis, its governance, or its
accreditation. This is the same limitation Sweden's record carries, and the same obligation to
state it.

### What batch four changes about batches one to three

A third shape, beside inside and outside: **inside the police AND bounded by federalism**. "Who does
forensic work here" stops having one answer per country and starts depending on which part of the
country the investigation is in. The earlier batches are not wrong; they were describing systems
where the question happens to have one answer, and nothing on those pages said so.

---

## 2. The scope that narrowed the evidence and checked nothing

Every wave in this programme mutates its own guards to see whether they hold. One mutation emptied
the `anchors` array on a Canadian forensics source and expected the suite to go red.

The suite stayed green. Reading `normalizeScoped` explains why:

```ts
if (found !== declared.length) {
  return { outcome: 'anchor-missing', text: '', ... };
}
return { outcome: 'scope-found', ... };
```

With nothing declared, nothing is found, and the two zeroes agree. The function returns
`scope-found` — its single success value — having verified that the document contains none of the
things nobody said it must contain. The source is then fingerprinted whole, and its lease renews on
the strength of a check whose result was structurally guaranteed.

**This is the programme's recurring failure wearing a fifth costume.** The previous four were pages
recording the route that failed as though it were the only route to the fact — oversight three
times, forensics twice, the border once, Russia once. This one is a monitor recording a check that
was never performed as though it had passed. Same shape: an absence of evidence rendered as a
positive result.

### Why this is a corpus invariant and not a fifth outcome

`SCOPE_OUTCOMES` documents which of its four values the corpus can actually produce, and reasons
explicitly that an unreachable value is a value nobody maintains. An anchorless document scope is
not something a publisher can do to us at observation time — it is something an author writes into
`sources.ts` and nobody notices. So it is checked statically, where the data is, which is also the
only place it can be caught **before** a monitor has already renewed a lease on it.

Three guards, in `tests/monitoring/evidence-surface.test.ts`:

1. The trap itself, asserted rather than described, so a future author who deletes the corpus guard
   can see what it was holding shut — and so that if the root is ever fixed, this is the test that
   should be rewritten first.
2. Every `document`-mode scope in the corpus declares at least one anchor.
3. No declared anchor is blank, since every document contains the empty string.

**No source was in this state.** All sixty-nine document-mode sources already declared anchors. That
is precisely when to nail the door shut: the cost is one assertion, and the alternative is finding
out from a lease that renewed for a year on a check that could not fail.

---

## 3. Two guard weaknesses the mutations found

Both are the same mistake in different clothes, and it is one this programme has now made in six
waves: **a guard satisfied by a surface other than the one the reader is looking at.**

**The joined surfaces.** A mutation replaced the Australian callout's body — "the only reachable
institutional statement was in the force's recruitment section" — with "the force publishes an
institutional statement", leaving a callout headed _"This page rests on a recruitment page"_ above a
body saying the opposite. The guard concatenated title and body and searched the result, found the
phrase in the title, and passed. Joining the surfaces let one of them vouch for the other. Title and
body are now asserted separately.

**The verb that looked like a polity.** The guard for "Australia says the states are not covered"
matched `/states|state and territory/i`. `states` is also the verb in _"the Australian Federal
Police **states** that"_ — which appears in the same prose. The guard would have passed over a page
that said nothing at all about the state forces. It now requires an assertive form.

---

## 4. What would change any of this

- A provincial forensic laboratory in Ontario or Quebec publishing its own institutional position
  would let Canada's page describe the part of the country it currently excludes.
- `afp.gov.au`'s institutional section becoming reachable would let Australia's page rest on
  something other than a recruitment page, and would probably establish the legal basis and
  governance that page currently disclaims.
- If `normalizeScoped` is ever changed to refuse an anchorless document scope at the root, guard (1)
  above becomes the wrong test and should be rewritten before guards (2) and (3) are touched.
