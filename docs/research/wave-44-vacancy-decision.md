# LIVE VACANCY PILOT DECLINED

**INTERNAL. NOT PUBLISHED.** Wave 44 (2026-09-14).

---

## 0. The decision, first

**LIVE VACANCY PILOT DECLINED.**

Zero live vacancies were published. Zero `JobPosting` structured-data blocks were added. The
content model has no field that can express an opening, and adding one would be a visible
schema change rather than a quiet content edit.

What was built instead is a registry of **official recruitment destinations** — 13 of them
across 9 systems — and a public hub at `/police-recruitment` that answers "where does this
system publish its joining information" without ever claiming to know what is open.

The brief anticipated this outcome and named it a valid successful one. This document records
why it is the correct one rather than the easy one.

---

## 1. W44.1 — the vacancy entity decision

The brief required seven things to be kept apart. They are genuinely seven different things,
and the ordinary way a jobs directory goes wrong is by treating the last six as the first.

| Thing                          | What it actually is                                                                         | Does it imply anything is open?                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Live vacancy**               | A named, dated opening with an employer, a closing condition and an application destination | Yes — that is its entire content                                                                             |
| **Standing recruitment page**  | An employer's permanent page about joining                                                  | **No.** Nábor Policie ČR has stated the conditions of service for years                                      |
| **Recruitment campaign**       | One named, dated competition                                                                | Only while it runs. The 2024 Garda Trainee competition closed at midnight on 8 February 2024                 |
| **General career information** | "What a police officer does", published by anyone                                           | No                                                                                                           |
| **Talent pool**                | A register of interest, often open permanently                                              | No — an expression of interest is not an application to a post                                               |
| **Trainee intake**             | A cohort with a start date                                                                  | Sometimes, and the intake date is not the application window                                                 |
| **Academy application**        | Admission to a training institution                                                         | **No, and not even to the employer.** Politihøgskolen admits students; the Norwegian police employs officers |

The last row is the one that matters most and is the easiest to get wrong, because the two
things use the same verb. A reader who is "accepted" by Politihøgskolen has been accepted onto
a degree. The registry encodes this as a `kind` on every destination, so the distinction cannot
be lost by an author writing prose carelessly:

- `force-recruitment-portal` — the employer's own page
- `national-recruitment-service` — publishes criteria, employs nobody (England and Wales)
- `training-institution-admissions` — admits students, employs nobody (Politihøgskolen,
  Politieacademie)
- `governance-referral` — oversees the police and points at its recruitment (NI Policing Board)
- `campaign-document` — one named competition, historical the moment it closes

**Decision: a first-class `Job`/`Vacancy` record is NOT justified.** Not "not yet justified on
evidence" — not justified _by this architecture_, for the reason in §3.

---

## 2. W44.2 — what the destination registry stores, and what it refuses to

`src/content/recruitment-destinations.ts`. The brief listed nine candidate fields; five were
adopted directly, three were rejected as duplication, and one was made structural.

| Candidate field     | Decision                                                                                                                                                                          |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| institution ID      | Adopted as `institutionSlug`, resolved through the institution registry so a broken reference renders no link rather than a link to nothing                                       |
| system              | Adopted as `countryCode` + `countryName`, with `countrySlug` only where a country page exists                                                                                     |
| URL                 | **Rejected as a field.** The URL lives on the source record, which is where the verification dates and health state already live. A second copy could drift from the verified one |
| destination type    | Adopted as `kind`, and made the structural carrier of the training/employer distinction                                                                                           |
| factsVerifiedOn     | **Derived, not stored** — read from the source via `destinationFreshness()`                                                                                                       |
| sourceLastCheckedOn | **Derived, not stored** — `accessedOn` on the source                                                                                                                              |
| sourceHealth        | **Derived, not stored** — `health` on the source                                                                                                                                  |
| campaignSpecific    | **Already exists** as `volatility: 'campaign'` plus `campaignAnchor` on the source (Wave 41)                                                                                      |
| notes               | Split into `whatItCovers`, `employerNote` and `limits[]`, because one free-text field is where scope qualifications go to be ignored                                              |

The three "derived, not stored" rows are the same decision made three times: **a destination is
exactly as fresh as the source behind it**, and storing a second date invites the two to
disagree. The review queue built in Wave 41 already tracks the source; making the destination
read from it means the destination is in the queue for free.

`limits[]` is an array rather than a sentence because every entry is a separate refusal and a
reader should be able to see each one. Police Scotland's entry carries the limit that the
qualification, age, nationality and fitness requirements are **not** established — the landing
page does not state them, and the further pages could not be content-confirmed.

---

## 3. W44.4 — the pilot gate, condition by condition

Ten conditions. All ten must be robust. Assessed honestly:

| #   | Condition                                       | Status                      | Assessment                                                                                                                                                                                                                                                                                                     |
| --- | ----------------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Official primary source                         | **MET**                     | Every destination is the publisher's own page, content-confirmed, no aggregator and no archive host                                                                                                                                                                                                            |
| 2   | Explicit opening                                | **NOT MET**                 | Of 13 destinations, the number stating a specific open post with an employer and an application window is **zero**. They state conditions of service, not openings. The two dated things observed — a Berlin intake and a New Zealand recruit wing — are cohort start dates, which are not application windows |
| 3   | Explicit employer                               | **PARTIALLY MET**           | Met for the six force portals. **Structurally unmeetable** for England and Wales, where the criteria are published nationally and the employer is one of 43 forces the national page does not enumerate                                                                                                        |
| 4   | Explicit current status                         | **NOT MET**                 | No destination publishes a machine-readable or even consistently-worded status. "We are recruiting" appears as page copy that is not distinguishable from evergreen copy                                                                                                                                       |
| 5   | Official application destination                | **MET**                     | Each force portal links its own application route                                                                                                                                                                                                                                                              |
| 6   | Observed/verified timestamp                     | **MET**                     | Wave 41 built exactly this: `verifiedOn`, `accessedOn`, `health`, `volatility`, normalised to UTC                                                                                                                                                                                                              |
| 7   | Reliable closing/status semantics               | **NOT MET**                 | The only closing date verified anywhere in the corpus is the 2024 Garda one — from a PDF, for a competition already closed. There is no source that publishes a closing condition in a form that can be read reliably                                                                                          |
| 8   | Refresh workflow                                | **PARTIALLY MET**           | `npm run audit:freshness` produces a prioritised review queue. It is a queue for a **human**, run on demand. There is no scheduled job and nothing runs unattended                                                                                                                                             |
| 9   | Expiration/removal workflow                     | **NOT MET**                 | There is no mechanism to remove anything. Removal is a person editing a file and rebuilding                                                                                                                                                                                                                    |
| 10  | **A stale listing cannot remain silently open** | **NOT MET, AND UNMEETABLE** | See below                                                                                                                                                                                                                                                                                                      |

### Condition 10 is the one that settles it

This platform is a **static export with no scheduled rebuild**. Pages change when a person
edits a file, runs a build, and deploys. Nothing on the server knows what time it is.

A vacancy published as open would therefore stay open — visibly, confidently, with a checked
date and a source link making it look verified — until a human noticed and rebuilt. There is no
expiry, no TTL, no revalidation, no cron. Condition 10 is not _currently unmet pending effort_;
it is **unmeetable by this architecture**, and the only honest ways to meet it are:

1. a scheduled rebuild pipeline that re-reads every vacancy source and fails closed (Wave 46
   candidate B — recruitment monitoring automation); or
2. client-side fetching of live status, which this platform forbids (strict CSP, no client JS
   added by content waves, and a third-party fetch would leak readers to another host); or
3. a build-time expiry that hides any listing older than N days — which converts a stale listing
   into a _missing_ one rather than a correct one, and still requires a build to run.

Option 1 is real work with a real dependency, and it is the right Wave 46 proposal. Until it
exists, the answer to "what must JusticeCenterID know before it may truthfully call something a
live vacancy" is: **it must know that the statement will stop being made when it stops being
true.** It does not know that. So it does not make the statement.

### Four conditions fail before the architecture is even reached

Conditions 2, 4, 7 and 9 would fail on a dynamically rendered site too, because they are
failures of **available evidence**, not of infrastructure. Official police recruitment pages in
the systems researched publish _conditions_, not _openings_. Building a vacancy record would
therefore have meant inferring openness from the existence of a recruitment page — which is
precisely the fabrication the brief names first in its list of mutations to defend against.

---

## 4. W44.5 — the lifecycle that was not built

`OPEN / CLOSED / EXPIRED / STATUS UNKNOWN`, with no permanent `OPEN` and no countdown without
explicit closing semantics.

Not implemented, because there is nothing for it to describe. It is recorded here so a future
wave inherits the design rather than reinventing a weaker one — and with one observation the
gate assessment produced: **`STATUS UNKNOWN` would be the honest state of essentially every
destination in the registry today.** A lifecycle whose only reachable state is "unknown" is a
lifecycle that should not ship, and that is a useful result rather than a disappointing one.

The countdown rule needs no implementation to be enforced: `/police-recruitment` renders no
date arithmetic of any kind, and a guard asserts the page contains no countdown vocabulary.

---

## 5. W44.6 — JobPosting

**Zero new `JobPosting` blocks.** The hub uses `CollectionPage`, which is what it is.

Forbidden, per the brief, on generic recruitment pages, career guides, institution pages,
training programmes and employer profiles — that is, on every page this platform currently
publishes. A guard parses the JSON-LD **structurally** (`@type` compared as a value after
`JSON.parse`, never as a substring of the page text) and fails if `JobPosting` appears anywhere
in the exported output.

---

## 6. W44.7 — how the destinations were obtained

Every destination was read by direct HTTPS request to the publisher's own public page, or from
an official PDF at an official URL. No CAPTCHA was bypassed. No stealth browser was used. No
anti-bot measure was evaded. No authenticated area was accessed. No rate limit was circumvented.

Where a host refused automated requests, **that is recorded as a limit and the claim is not
made**. `psni.police.uk` returns HTTP 403 to automated requests; the consequence is that
Northern Ireland's entry is a `governance-referral` establishing no eligibility requirement at
all, rather than a portal entry with requirements taken from somewhere less reliable. A 403 is
a publisher's decision and is treated as one.

No official job feed or API was found for any system researched. Had one existed, it would have
been preferred — but a feed would only have addressed conditions 2, 4 and 7, and condition 10
would still have been unmet.

---

## 7. W44.8 — trust UX, and the line this page must not cross

The hub shows, for every destination: the institution, the system, the official destination as
an outbound link to the publisher, the date the source was checked, and what the destination
does and does not establish.

**It must not mimic an official government application portal.** Concretely, the page has:

- no application form, and no field that collects anything from a reader;
- no "Apply now" button — the outbound links are the publisher's page title, and land on the
  publisher's own page;
- no account, login, saved search, or upload;
- no branding, crest, colour scheme or typography borrowed from any force;
- an explicit statement that this platform is not affiliated with any of the publishers listed.

That last one is load-bearing. A directory of official destinations that looks official is
worse than no directory, because the reader's mistake is invisible to them. The scope callout
at the top of the page says what the page is not before it says what it is.

---

## 8. What a reader actually gets

Honest version: less than a job board promises, and more than a job board delivers.

- Which body publishes the joining information for each system — and, separately, which body
  employs the officers, because in England and Wales, Norway, the Netherlands and Northern
  Ireland those are different bodies.
- What each official page does establish, stated at the level the source supports.
- What it does **not** establish, stated explicitly — including Scotland, where the eligibility
  requirements are genuinely not established by the page that was read.
- When each was last checked, at the resolution the evidence supports.

And, unambiguously, that nothing here tells them whether anyone is hiring today.

---

## 9. Consequences for later waves

- **Wave 45** inherits the same firewall shape: a paid or commercial relationship cannot alter a
  factual field, exactly as a recruitment destination cannot acquire a status it has not
  earned.
- **Wave 46 candidate C (real vacancy pilot)** is blocked behind candidate B (recruitment
  monitoring automation). Condition 10 is an infrastructure prerequisite, and doing C first
  would ship the failure mode this wave exists to prevent.
