# Future employer product — architecture and firewall

**INTERNAL. NOT PUBLISHED.** Wave 44 (2026-09-14). W44.9.

**Nothing described here is built. No paid feature exists. No commercial relationship exists
with any organisation named anywhere on this platform.** This document specifies the boundaries
a future employer product would have to respect, written now, while nobody is paying for
anything, because that is the only time such rules can be written honestly.

---

## 1. The three firewall rules

The brief states them; this section says what each one forbids in code, because a principle
that cannot be violated concretely cannot be defended by a test.

### PAID PROFILE ENHANCEMENT ≠ FACTUAL STATUS

An organisation that pays may gain **presentation**: a longer description, a logo, a contact
route, its own page ordering within a section it already belongs to.

It may never gain a **fact**. Specifically it may never change:

- whether the organisation is `active` or historical;
- its level of government, jurisdiction, or what it covers;
- `verifiedOn`, `accessedOn`, `health`, or `volatility` on any source;
- which sources support a claim, or a claim's `claimType`;
- whether it is a recruiting authority, a training institution, or neither — the
  `RecruitmentDestination.kind` distinction in particular is not for sale, because it is the
  field a reader relies on to know who can actually hire them;
- whether a vacancy exists.

Structurally: a paid record must live in a **separate file with a separate type** that the
factual registries do not import. The dependency must point one way — presentation may read
facts; facts may not read presentation. A commercial module that the content layer imports has
already lost this argument.

### SPONSORSHIP ≠ ENDORSEMENT

A sponsor's presence must not be renderable as approval, recommendation, ranking, rating,
"featured", "recommended", "trusted", "verified partner", or any adjacent word. Sponsored
placement must be visible as sponsorship at the point of display, not disclosed in a footer or
a policy page.

This platform publishes no ranking of police organisations and has no methodology for one. A
sponsored organisation appearing above an unsponsored one in a list that reads as merit-ordered
would manufacture exactly the ranking the platform refuses to publish. Consequence: **sponsored
items must not be interleaved into a factual list.** They go in a labelled block, or nowhere.

### ADVERTISEMENT ≠ OFFICIAL SOURCE

Advertising copy is not evidence. It cannot be cited, cannot become a `SourceRecord`, and
cannot support a claim. `SourceRecord.type` has no `advertisement` value and must not gain one;
a paid description sits on the commercial record and is labelled as the organisation's own
words about itself.

---

## 2. Verified employer profile

**What it would be:** a claim by an organisation that a page about it is theirs, with the
ability to supply material the platform could not otherwise obtain.

**What verification would have to mean:** proof of control of the organisation's official
domain — a reply from an address on it, or a token served on it. Nothing weaker. A logo, a
letterhead or a phone call proves nothing, and an impersonated police service is the single
worst failure mode available to this platform.

**What a verified employer could contribute:** its own description, its own current recruitment
URL, corrections to facts (which enter the normal corrections process and are checked against
sources like any other correction — a claimant's assertion is not a source).

**What it could never contribute:** removal of a sourced fact it dislikes, suppression of a
historical status, or a status change for a vacancy.

**Open problem, unsolved:** a claim mechanism is an impersonation surface. Until the domain
proof above is implemented and tested, no claiming should exist at all. This is why Wave 46
candidate G is listed as high-risk rather than high-value.

---

## 3. Recruitment campaign profile

A campaign is the one entity here that is **intrinsically dated**, and Wave 41 already models
its evidence: `volatility: 'campaign'` plus `campaignAnchor` naming what the source is anchored
to. The 2024 Garda Trainee booklet is the worked example — a document whose age window closed
at midnight on 8 February 2024 and which must never be restated as a rule of Irish policing.

A paid campaign profile therefore carries the entire live-vacancy problem in a smaller package,
and inherits its blocker: a campaign that has ended must stop being presented as open, which on
a statically exported site with no scheduled rebuild cannot be guaranteed. **A paid campaign
profile is blocked behind the same condition 10 as a vacancy** (see the vacancy decision, §3).

Additional rule if it is ever built: a campaign profile must display its anchor — the named
competition and its dates — in the same visual unit as anything it claims, so a reader cannot
see the claim without seeing its expiry.

---

## 4. Official job feed

The preferred future input, and the only one that would move conditions 2, 4 and 7 of the pilot
gate. Requirements:

- publicly documented and permitted for this use, or covered by written permission;
- served by the employer or its official recruitment service, not an aggregator;
- carrying an explicit status and an explicit closing condition — a feed of URLs is not a feed
  of vacancies;
- polled by a **build-time** process, never by client JavaScript;
- failing **closed**: a feed that cannot be read means listings disappear, not persist.

No such feed was found for any of the nine systems researched. That absence is a finding, not a
gap in the search: these are government recruitment sites, and the machine-readable interface
this product would want mostly does not exist.

---

## 5. Sponsored employer visibility

The lowest-risk commercial surface and the lowest-value one, in that order.

Permitted shape, if ever built: a labelled block, visually distinct, outside the factual list,
carrying the word "Sponsored" adjacent to the content rather than in a footnote, excluded from
the sitemap's factual priority tiers, and `rel="sponsored"` on outbound links.

Forbidden shapes: interleaving into a factual list; sorting a factual list by payment; any
sponsored item on a page where a reader is deciding whether they are eligible for something —
which is most of the recruitment corpus.

---

## 6. What must be true before any of this is built

1. The editorial layer contains no import from any commercial module (enforced by a guard).
2. A disclosure component exists and is rendered from a typed relationship, never hand-written
   into prose — so that the label cannot appear where the relationship does not.
3. A real, signed relationship exists. Until then the disclosure vocabulary itself must not
   appear on any published page, because a page showing "Sponsored" with no sponsor is a lie in
   the other direction.
4. Corrections to a claimed page remain the platform's decision, not the claimant's.

Rules 1–3 are what Wave 45 builds for products. The same shape applies here.
