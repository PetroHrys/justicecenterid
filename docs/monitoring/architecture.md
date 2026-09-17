# Source monitoring — architecture

**INTERNAL. NOT PUBLISHED.** Wave 46 (2026-09-17).

---

## 1. What this is, and what it is deliberately not

It observes the URLs behind this platform's citations on a schedule, and reports what it found.

It does **not** verify anything. Verification means a person reading a document and confirming
it says what a citation claims, and this system cannot do that and never claims to. The word
`verified` does not appear in its outcome vocabulary, which is a design decision rather than an
omission: the single fastest way to destroy the credibility of a source register is to let a
successful HTTP request write a date into a field a reader interprets as "someone checked this".

What it can honestly say is narrower and still useful:

- the URL still answers, or it does not;
- where it answers **from**, after redirects;
- whether the document is byte-for-byte the same after normalization as the last time an editor
  accepted it;
- and, for everything else, that it could not tell.

---

## 2. Four layers, and why they are not one script

| Layer                           | Lives in                                           | May it read the clock? | The network? | The disk?  |
| ------------------------------- | -------------------------------------------------- | ---------------------- | ------------ | ---------- |
| **A. Pure domain**              | `src/monitoring/`                                  | No                     | No           | No         |
| **B. Observation**              | `scripts/monitoring/fetch.mjs`                     | No                     | **Yes**      | No         |
| **C. Persistence**              | `data/monitoring/`, `scripts/monitoring/store.mjs` | No                     | No           | **Yes**    |
| **D. Presentation / editorial** | the review queue and its report                    | No                     | No           | reads only |

The separation is not architectural taste. It is what makes the system testable at all:

- **A is pure**, so every rule it encodes can be asserted against frozen inputs. `observedAt` is
  a parameter of `buildObservation`, not a call to `Date.now()`, which is why the monitoring
  tests will give the same answers in 2036 as they do today.
- **B does I/O and decides nothing.** Every judgement it could make is returned as a value for A
  to classify. That is why the outcome vocabulary is exercised from fixtures rather than from
  the internet.
- **C is separate from B** so that an interrupted run cannot leave half a result where a whole
  one used to be.
- **D never writes a factual field.** A difference detected by a machine becomes a queue entry,
  not a published claim.

---

## 3. Data flow

```
src/content/sources.ts          the registry — the only source of URLs
        │
        ▼
policyFor(source)               PURE. eligible? which mode? what limits?
        │
        ├── mode: manual-only ──► not observed; the limitation is reported
        │
        ▼
observeUrl(url, policy, deps)   I/O. bounded, redirect-checked, size-capped
        │
        ▼  TransportResult
buildObservation(policy, url, result, observedAt)   PURE
        │
        ▼  Observation  { outcome, fingerprint?, signals?, diagnostic? }
        │
        ├──► run report (JSON / text)
        └──► comparison against the accepted baseline  [Wave 47]
```

Nothing in this flow writes to `src/content/sources.ts`. A source's `verifiedOn`, `accessedOn`
and `health` are edited by people, because each of them is a claim about what a person did.

---

## 4. Observation semantics

### 4a. The outcome vocabulary

Eleven mutually exclusive terminal states, declared in `src/monitoring/types.ts`.

| Outcome                 | Severity         | Means                                                   |
| ----------------------- | ---------------- | ------------------------------------------------------- |
| `content-observed`      | ok               | A comparable document was retrieved and fingerprinted   |
| `availability-observed` | ok               | The endpoint answered; policy forbids fingerprinting it |
| `not-found`             | attention        | 404 or 410 — the document is not at this URL            |
| `unreachable`           | attention        | DNS, connection, 5xx, or an unfollowable 3xx            |
| `access-blocked`        | **inconclusive** | 401/403/451, or a bot challenge                         |
| `rate-limited`          | **inconclusive** | 429 — our request rate, not their content               |
| `timeout`               | **inconclusive** | The deadline passed                                     |
| `unsupported-content`   | **inconclusive** | Not a media type this policy can compare                |
| `malformed-response`    | **inconclusive** | Undecodable, or the byte ceiling bit                    |
| `rejected-unsafe-url`   | attention        | The URL or a redirect target failed the safety policy   |
| `not-eligible`          | **inconclusive** | Policy excludes this source; not an error               |

### 4b. Severity is the load-bearing column

`inconclusive` means _we learned about our own access and nothing about the document_. Nothing
downstream may change a source's health on an inconclusive outcome.

This is not theoretical. `legifrance.gouv.fr` has answered 403 to automated requests since the
France pilot while serving the statute normally to a browser. A system that read that as
"unreachable" would delete the most authoritative French source in the corpus on the strength
of a header.

### 4c. `content-changed` is not an observation outcome

A single request has nothing to compare against. Change is a statement about two observations,
it lives in the comparison layer (`src/monitoring/history.ts`), and it refuses to answer when
the two are not comparable.

Wave 47 admitted `content-changed` to `SOURCE_HEALTH_STATES`, where it is written by a person
after reviewing a difference — never by the monitor. The conditions that made that honest are in
`docs/monitoring/observation-history.md` §7.

---

## 5. Normalization, and the temptation it resists

`src/monitoring/normalize.ts`, version `html-text-1`.

Removed, because it is not the document: HTML comments, `<script>`, `<style>`, `<noscript>`,
inline `<svg>`, `<template>`, markup structure, and whitespace runs. The editorial region is
`<main>` where the publisher marks one, `<body>` otherwise.

Decoded, so that a templating migration is not read as a content change: named HTML entities
(the full Latin-1, symbol and special sets) and numeric references in both bases. This matters
more than it sounds in a corpus of `Síochána`, `České`, `Politihøgskolen` and `Rendőrség`: a
publisher moving CMS would otherwise report every affected page as changed on the same night.

**Not removed, ever: dates, numbers, or any region on the grounds that it "changes often".** An
age limit is a number. A closing date is a date. Stripping the volatile parts of a recruitment
page removes precisely the thing the monitor exists to notice. A false positive costs an editor
two minutes; a false negative costs the platform the thing it claims to be.

### Versioning

`NORMALIZER_VERSION` is folded into the digest. Changing normalization therefore changes every
fingerprint it has ever produced — and because comparability _requires equal versions_, the
effect of a version bump is that old and new observations become **incomparable**, not
different. A normalizer upgrade produces silence and a rebaseline, rather than the loudest
possible false alarm.

---

## 6. Limits

Declared in `LIMITS` (`src/monitoring/policy.ts`) and carried on every policy, so the transport
cannot invent its own.

| Limit           | Value        | Why this number                                                                                                                                                                          |
| --------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Timeout         | 15 s         | Long enough for a slow government host, short enough that 100 sources finish                                                                                                             |
| Max bytes       | 8 MiB        | **Measured.** The first live run hit a 2 MiB ceiling on three sources; EUR-Lex for Directive 2014/41/EU is 5.49 MiB and the Spanish LECrim is 2.17 MiB. Those are documents, not attacks |
| Max redirects   | 5            | Every hop re-validated; the ceiling is enforced in the pure layer, not by a client default                                                                                               |
| Concurrency     | 4            | 8 MiB × 4 = 32 MiB peak, and a polite request rate against one publisher                                                                                                                 |
| Retries         | 1, after 2 s | Transport flakiness only. Never a 4xx — a 403 retried is a 403                                                                                                                           |
| Sources per run | 500          | Above the whole registry, so a deliberate `--all` is not silently truncated. The first live run was cut at 200 and reported a partial picture as a complete one                          |

---

## 7. Operating the monitor by hand

```bash
npm run monitor:plan                    # what would be observed; makes no request
npm run audit:monitoring                # the full state machine, offline, from fixtures
npm run monitor -- --due --as-of=2026-09-17
npm run monitor -- --source=ch-fedpol,cz-police --json
npm run monitor -- --all --limit=50
```

Exit codes: `0` completed · `1` completed and `--fail-on` matched · `2` bad arguments ·
`3` stored state unreadable · `4` runner failure.

**`0` on findings is deliberate.** A scheduled job that goes red because a publisher had a bad
night teaches everyone to ignore it, and an ignored monitor is worse than none — it supplies the
feeling of coverage without the fact. A publisher outage is data; a corrupt store is a failure.

---

## 8. Adding, disabling and removing a source

- **Adding**: add the source record to `src/content/sources.ts` with a `volatility`. That is the
  whole action — the monitored set is derived from the classified set, so nothing has to be
  registered twice.
- **Disabling**: if a publisher declines automated requests, add the host to
  `KNOWN_ACCESS_LIMITATIONS` with what was observed and what a person should do instead. The
  source stays cited and stays in the review queue; it stops being fetched.
- **Removing**: delete the source record. The monitor holds no separate list to fall out of step.

---

## 9. What this system is not allowed to do

- No browser automation, no browser user agent, no proxy, no anti-bot evasion. A publisher's
  403 is an answer. Four of the entries in `KNOWN_ACCESS_LIMITATIONS` exist because a live run
  received one and the response was to stop asking.
- No credentials, no cookies, no authenticated fetching.
- No storage of response bodies. A hash answers "did it change"; bounded signals answer "roughly
  how"; neither reconstructs the document.
- No personal data. The system reads institutional publications and stores numbers, a digest and
  a page title.
- No network access during `npm run build` or `npm test`.

---

## 10. Known limitations

1. **Availability mode cannot detect change.** Nine PDF sources are checked for reachability
   only, because official PDFs commonly embed a generation timestamp that changes the bytes
   without changing the document.
2. **Six sources are not observed at all**, by policy, because their publishers decline
   automated requests.
3. **A JavaScript-rendered site can be observed but not enumerated.** The Czech police site was
   rebuilt during this programme; its replacement page was read, but its navigation is rendered
   client-side, so sibling pages could not be discovered by an automated request.
4. **DNS rebinding is mitigated, not closed.** See `docs/monitoring/security-review.md`.
5. **A fingerprint change is not a semantic change.** It says the text differs. What differs,
   and whether it matters, is an editorial question and is routed to a person.
