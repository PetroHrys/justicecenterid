# Source monitoring — operations

**INTERNAL. NOT PUBLISHED.** Wave 48 (2026-09-17).

---

## 1. What runs, when, and with what authority

|                        |                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| **Workflow**           | `.github/workflows/source-monitor.yml` — the only workflow in this repository             |
| **Schedule**           | `17 4 * * 1` — 04:17 UTC on Mondays                                                       |
| **Manual**             | `workflow_dispatch`, with inputs for scope, specific source ids, and a dry run            |
| **Permissions**        | `contents: read`. Nothing else. No secret is referenced                                   |
| **Concurrency**        | `source-monitor`, `cancel-in-progress: false`                                             |
| **Timeout**            | 20 minutes                                                                                |
| **Output**             | `monitoring-report.json` and `.txt` as an artifact, retained 30 days, plus a step summary |
| **What it never does** | Deploy, publish, build the site, write to the repository, or pass `--accept`              |

**Weekly, not daily.** The shortest freshness window in the corpus is 60 days. A daily run would
produce fifty-two times the reports for no additional signal, and would multiply the request
load on a hundred government publishers by seven.

**Why the workflow cannot write.** The baseline is a reviewed artefact: a person accepts a state
and commits it. A workflow able to write it could accept its own findings — and a robot that can
accept its own findings can decide a recruitment requirement changed and then decide it did not
matter. `contents: read` makes that impossible rather than merely forbidden.

---

## 2. Ownership

Whoever maintains the source register maintains this. There is no separate on-call: nothing here
is urgent, by design. A source that broke on Monday is no worse on Wednesday, and the report is
still there.

---

## 3. Exit codes

| Code | Meaning                              | What to do                                          |
| ---- | ------------------------------------ | --------------------------------------------------- |
| `0`  | The run completed. Findings are data | Read the report                                     |
| `1`  | Completed, and `--fail-on` matched   | Only the caller who opted in sees this. CI does not |
| `2`  | Bad arguments                        | Fix the command                                     |
| `3`  | **Stored state is unreadable**       | Stop. See §7                                        |
| `4`  | The runner itself failed             | A bug in our code, not in a publisher               |

**`0` on findings is deliberate and is the most important line in this table.** A scheduled job
that goes red because a publisher had a bad night teaches everyone to ignore it, and an ignored
monitor supplies the feeling of coverage without the fact of it. A publisher outage is data; a
corrupt store is a failure; only the second colours the run.

---

## 4. Triage — reading a report

Work top down. Most reports need nothing.

### 4a. `needsReview` — a difference, not a conclusion

`content-differs`, `content-and-destination-differ`, `destination-changed`.

1. Open the URL and read it against the source's `note` field, which records exactly what the
   source is cited for.
2. **If the cited facts still hold**: nothing changed that matters. Run
   `npm run monitor -- --source=<id> --accept` and commit the one-line diff. The noise stops.
3. **If the cited facts changed**: this is editorial work, not monitoring work. Update the
   claim, update `verifiedOn`, and accept the new state. If the source no longer supports the
   claim at all, set `health: 'content-changed'` — `reviewPriority` will mark it overdue until
   someone resolves it.
4. **If only the destination moved** and the document is the same, accept it. The entry records
   the new destination and the report goes quiet.

### 4b. `attention` — the document, not our access

`not-found` (404/410), `unreachable`, `rejected-unsafe-url`.

- **404/410** is the highest-value finding this system produces. The document has moved or gone.
  Find the replacement, content-confirm it, update the source record. Wave 46's first live run
  produced two of these — `ch-fedpol` and `cz-police`, the second four days after being re-read
  — and both were repaired the same day.
- **`unreachable`** on one run is usually nothing. On three consecutive runs it is a finding.
- **`rejected-unsafe-url`** means a redirect target failed the safety policy. Read the chain
  before anything else: a government URL now redirecting to a private address is either a
  publisher misconfiguration or something worse, and neither is a routine fix.

### 4c. `inconclusive` — our access, not the document

`access-blocked`, `rate-limited`, `timeout`, `unsupported-content`, `malformed-response`.

**These say nothing about the source and must never change its health.** If a host produces the
same inconclusive result on three consecutive runs, it is not noise, it is a standing
limitation: add the host to `KNOWN_ACCESS_LIMITATIONS` in `src/monitoring/policy.ts` with what
was observed and what an editor should do instead. Four entries got there exactly that way.

**Never work around a block.** No browser user agent, no headless browser, no proxy.

---

## 5. Running it by hand

```bash
npm run monitor:plan                          # what would be observed; no request
npm run audit:monitoring                      # the full state machine, offline
npm run audit:history                         # schema, retention, growth
npm run monitor                               # observe the classified set and compare
npm run monitor -- --due --as-of=2026-09-17   # only what the review queue says is due
npm run monitor -- --source=a,b --json
npm run monitor -- --accept                   # advance the baseline (a person does this)
npm run monitor -- --accept --prune           # and drop entries whose source is gone
```

From the Actions tab: **Run workflow** → pick a scope, or paste source ids, or tick **dry run**
to validate the configuration without making a request.

---

## 6. Adding, disabling and removing a source

- **Add**: add the record to `src/content/sources.ts` with a `volatility`. That is all — the
  monitored set is derived from the classified set.
- **Disable**: add the host to `KNOWN_ACCESS_LIMITATIONS`. The source stays cited and stays in
  the review queue; it stops being fetched.
- **Remove**: delete the record, then `npm run monitor -- --accept --prune` to drop the orphaned
  baseline entry. `npm run audit:history` reports orphans until you do.

---

## 7. Recovery

### The baseline is corrupt (exit 3)

**Do not delete it.** An empty baseline is indistinguishable from a first run: every source
would report `first-observation`, every change in flight would be forgotten, and the next report
would say "nothing to see" with complete confidence.

```bash
git checkout -- data/monitoring/baseline.json
npm run audit:history
```

If the committed copy is itself bad, walk it back: `git log --oneline -- data/monitoring/baseline.json`
and check out the last good revision. The cost of losing it entirely is one accept cycle —
every source reports `first-observation` once, and nothing false is published meanwhile.

### A run was interrupted mid-write

Nothing to do. Writes go to a temporary file in the same directory and are renamed over the
target, so the previous state is intact. A leftover `.baseline.<pid>.tmp` is harmless and the
next write ignores it.

### The workflow is failing

Check which step. `audit:monitoring` or `audit:history` failing is **our code or our stored
state** and is a real regression. The `Observe` step failing is unusual — it exits 0 on findings
— and means a runner-level fault, not a publisher problem.

---

## 8. Upgrading the normalizer

Changing anything in `src/monitoring/normalize.ts` changes every fingerprint it has ever
produced.

1. Bump `NORMALIZER_VERSION`.
2. Run `npm run monitor`. Every comparable source will report `not-comparable` with the reason
   _"the normalizer changed … re-accept the baseline"_. **This is correct and is not a hundred
   changes.**
3. Spot-check a handful of sources by hand, because the whole corpus is about to be rebaselined
   against the new normalizer and nothing will be comparable across the boundary.
4. `npm run monitor -- --accept` and commit.

The version is folded into the digest precisely so that this produces silence rather than the
loudest possible false alarm.

---

## 9. Emergency shutdown

In order of severity:

1. **Stop the schedule**: comment out the `schedule:` block, or disable the workflow from the
   Actions tab. Manual dispatch still works.
2. **Stop observing one publisher**: add the host to `KNOWN_ACCESS_LIMITATIONS`. Takes effect on
   the next run, and is the right answer if a publisher objects.
3. **Stop everything**: delete `.github/workflows/source-monitor.yml`. The monitor remains fully
   usable by hand; nothing else in the repository depends on the workflow.

Nothing here can affect the published site. The workflow has no deployment path, no write
permission, and the site build does not read anything the monitor produces.

---

## 10. If a publisher gets in touch

The user agent identifies the system and links to `/methodology`. If a publisher asks us to
stop, the answer is yes, immediately — add the host to `KNOWN_ACCESS_LIMITATIONS` with what they
said, and the source stays cited from a person's reading instead. This platform cites their
work with attribution; it is not entitled to poll it.

---

## 11. Scaling — measured, not assumed

Run cost was measured against the real corpus (102 sources, concurrency 4, 15 s timeout) and
extrapolated. The baseline is ~450 bytes per entry.

| Scope              | Sources | Baseline | Expected run | Worst case | Peak memory |
| ------------------ | ------- | -------- | ------------ | ---------- | ----------- |
| Classified (today) | 102     | 46 KB    | ~1.5 min     | 6 min      | ≤ 32 MB     |
| All eligible       | 439     | ~200 KB  | ~6.6 min     | 27 min     | ≤ 32 MB     |
| 1,000 sources      | 1,000   | ~455 KB  | ~15 min      | **63 min** | ≤ 32 MB     |

**The worst case is the number that matters**, and at scale it exceeds the 20-minute workflow
timeout. That failure mode is the bad one: the runner is killed mid-flight, **no artifact is
uploaded at all**, and the run looks like an infrastructure fault rather than the coverage
shortfall it is.

So the runner stops itself first. `LIMITS.runDeadlineSeconds` (600 s) bounds the whole run, and
the report carries `coverage: { requested, observed, abandonedForTime, complete }`. A partial
report that knows it is partial is worth far more than a complete one that never arrives.

### What to change, and when

| Corpus size  | Action                                                                                                                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Up to ~200   | Nothing. The weekly `classified` scope finishes in under two minutes                                                                                                                                                  |
| ~200–500     | Keep the weekly full sweep; watch `coverage.complete` in the artifact                                                                                                                                                 |
| Above ~500   | **Switch the schedule to `--due`** and run a full `--all` sweep monthly. Monitoring effort should follow the review schedule, not the corpus size — `--due` observes only what `reviewPriority` says needs looking at |
| Above ~1,000 | As above, and raise the workflow timeout in step with `runDeadlineSeconds`. Do **not** raise concurrency past 8: the constraint there is politeness to publishers, not our own throughput                             |

Memory does not scale with the corpus — it is bounded by `maxBytes × concurrency` — so the only
two quantities that grow are wall-clock and the committed baseline, and both are linear and
both are visible.
