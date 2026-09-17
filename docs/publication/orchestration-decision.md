# Orchestration: three architectures, one choice, one blocker

**INTERNAL. NOT PUBLISHED.** Wave 54 (2026-09-17). Rests on the evidence in
`docs/publication/hosting-architecture.md` — Netlify, repository-connected, `main` builds and
publishes `out/` atomically, no request-time logic, no deployment credential in the repository.

---

## 1. The problem in one line

The monitor can detect that evidence changed. Netlify only rebuilds when the repository changes.
The monitor holds `contents: read`. **Nothing connects them**, so a revocation never reaches a
reader.

## 2. The three architectures

### A. Monitor → manifest → verified build → atomic deploy _(selected)_

The monitor writes `data/publication/revocations.json`; the commit triggers Netlify; the build
consumes the manifest and renders the safe state.

|                                     |                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------- |
| **Fail-closed for evidence change** | Yes, within one build cycle                                                 |
| **Fail-closed for time**            | Only at build time — an expired lease is enforced when something builds     |
| **Scheduler failure**               | **Not covered.** No run, no commit, no build, old artefact stays            |
| **Build failure**                   | Not covered. Previous deploy stays online                                   |
| **Deploy failure**                  | Not covered. Same                                                           |
| **Least privilege**                 | Needs `contents: write`, which is the objection — answered in §3            |
| **Static-export compatible**        | Yes, natively                                                               |
| **Works without JavaScript**        | Yes — the safety is in the exported HTML                                    |
| **SEO**                             | No new routes, no status pages, no canonical churn                          |
| **Cost**                            | One extra workflow run a week                                               |
| **Lock-in**                         | None. Any host that builds from a repository works identically              |
| **Testable**                        | Fully, offline — `npm run rehearse:publication` proves it in four scenarios |

### B. Request-time safety gate at the edge

A Netlify Edge Function reads a lease table per request and rewrites or injects the safe state.

|                              |                                                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Fail-closed for time**     | **Yes, genuinely** — this is the only option that closes the time boundary without a build                                                                   |
| **Scheduler failure**        | Covered: expiry is evaluated per request                                                                                                                     |
| **Build/deploy failure**     | Covered for expiry; not for newly detected change                                                                                                            |
| **Least privilege**          | Worse: the function needs a data source, and something must write it                                                                                         |
| **Static-export compatible** | **No.** It ends "the site is a static export", which is the architectural commitment the CSP, the performance budget and three programmes of testing rest on |
| **Works without JavaScript** | Yes (server side)                                                                                                                                            |
| **Cost**                     | Per-request compute on every page view, forever, to guard three campaign sources                                                                             |
| **Lock-in**                  | **High.** Netlify-specific runtime                                                                                                                           |
| **Testable**                 | Partly. Edge behaviour is hard to rehearse offline                                                                                                           |

**Rejected**, and the reason is proportionality rather than difficulty. The measured exposure is
three campaign-anchored sources, all already presented as closed or cycle-anchored. Converting a
650-page static reference work into a request-time application to guard them would be the
largest architectural change the platform has ever made, in exchange for closing a boundary that
Tier 1 content semantics already keeps honest. **Revisit if, and only if, a live vacancy is ever
published** — at that point a positive claim really does decay between builds, and B becomes the
right answer.

### C. Time-limited publication lease with an independently enforced dead-man switch

The deploy carries an expiry; an independent watchdog takes the site down or swaps in a safe
build if the pipeline stops.

|                       |                                                                                                                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fail-closed**       | Yes, in principle — the only design that survives total pipeline failure                                                                                                            |
| **Scheduler failure** | Covered, _if the watchdog is independent of the scheduler_                                                                                                                          |
| **What enforces it**  | Nothing available. Netlify has no "expire this deploy" primitive, and a watchdog on the same GitHub Actions scheduler is not independent of it                                      |
| **Cost**              | A second, independently hosted component — which then needs its own monitoring                                                                                                      |
| **Honest assessment** | This is the architecture that would actually satisfy condition 10 in full, and it requires infrastructure this project does not have and has no reason to acquire for three sources |

**Rejected as disproportionate today. Recorded as the answer if a vacancy pilot ever proceeds.**

## 3. Why `contents: write` here is not acceptance authority

The obvious objection to A is that the monitor gains write access, and the whole programme rests
on automation being unable to grant trust.

The answer is that the artefact it can write **cannot express a grant**:

- `verifyManifest` accepts exactly two `state` values, `awaiting-review` and `unavailable`, and
  both reduce trust. `confirmed` is refused as _"which automation may not set"_.
- An editorial reason code — `editor-accepted`, `editor-restored` — in the manifest is a
  validation failure, not something to be tidied up.
- The workflow writes **one path** and a guard asserts it. It never touches
  `data/monitoring/baseline.json`, which is the only file a lease can begin from.
- `applyEvent` refuses an acceptance whose actor is not an editor, at runtime, because a
  manifest is JSON on disk and a type is a promise about code.

So the worst a compromised or buggy monitor can do is **revoke too much**. That is loud, visible,
reversible by an editor, and safe. It cannot make anything trusted.

This is what "automation may revoke, only a person may accept" looks like when it is enforced by
permissions and schema rather than asserted in prose.

## 4. Selected: A, with B named as the successor

Smallest architecture that genuinely satisfies the definition **for evidence change**, with the
time boundary carried by Tier 1 content semantics. It does not satisfy the definition for
scheduler, build or deploy failure, and §5 says so rather than implying otherwise.

## 5. The failure modes, answered without euphemism

| Failure                    | What happens                                                                                                                                                                            | Is stale positive output visible?    |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **Source changed**         | Manifest written, commit, build, safe state published                                                                                                                                   | No, after one cycle                  |
| **Monitor run fails**      | No manifest change. Existing revocations stand — the manifest is committed, not ephemeral                                                                                               | No new protection; nothing is lost   |
| **Monitor stops entirely** | Once a manifest exists, it goes stale after `MANIFEST_MAX_AGE_DAYS` (10) and **the next build degrades every declared dependant**. A genuine dead-man switch — _for builds that happen_ | Only until something builds          |
| **Scheduler never fires**  | Nothing runs, nothing commits, nothing builds                                                                                                                                           | **Yes.** Not covered                 |
| **Build fails**            | Netlify keeps the previous deploy                                                                                                                                                       | **Yes.** Not covered                 |
| **Deploy fails**           | Same                                                                                                                                                                                    | **Yes.** Not covered                 |
| **Netlify down**           | Site unreachable                                                                                                                                                                        | No — nobody is reading a stale claim |
| **Manifest corrupt**       | Build degrades every declared dependant                                                                                                                                                 | No                                   |
| **Manifest replayed**      | Same entries, same states; `applyEvent` is idempotent                                                                                                                                   | No                                   |

The three rows marked **Yes** are the residual boundary, and they are the same three named in
`fail-closed-definition.md` §6. No workflow engineering removes them on repository-triggered
static hosting; only architecture B or C does.

## 6. The activation blocker

The dead-man switch for _scheduler failure_ needs something that forces a build without a
repository change. On Netlify that is a **build hook** — a secret URL, held as a repository
secret, POSTed on a schedule.

**It cannot be created from here.** There is no Netlify CLI, no `NETLIFY_AUTH_TOKEN`, no site
id, and no dashboard access. The workflow therefore references
`secrets.NETLIFY_BUILD_HOOK_URL` by name, guards its absence, and **skips the step when it is
not set** — so the workflow is correct today and becomes stronger the moment an owner adds the
secret. Nothing in this branch invokes it.

**Activation requirement, precisely:**

1. In the Netlify dashboard, create a build hook on the production branch.
2. Add its URL as the repository secret `NETLIFY_BUILD_HOOK_URL`.
3. Nothing else. The workflow already does the rest, and the `periodic-sweep` job begins forcing
   a weekly rebuild, which is what makes lease expiry enforceable without a content change.

Until step 2, lease expiry is enforced **only on builds that happen for other reasons** — which,
on a repository-connected host, means whenever anyone merges anything.

## 7. What is deliberately not built

- No production deploy from this branch, no PR, no merge, no DNS, no hook invocation.
- No vacancy entity, page, schema or alert. This programme is publication safety only.
- No second component, no external watchdog, no cryptographic signing. Signatures were
  considered and rejected: the manifest travels inside the repository, whose integrity is
  already GitHub's commit authentication, and adding a key would mean owning a trust root,
  rotation and revocation to protect a file that cannot grant trust in the first place.

---

## 8. Operating it

```bash
npm run monitor -- --json > monitoring-report.json   # observe
npm run publication:manifest -- --report=monitoring-report.json --dry-run
npm run publication:manifest -- --report=monitoring-report.json
npm run build && npm run audit:publication           # verify BEFORE committing
npm run rehearse:publication                         # four safety rehearsals, offline
```

**Verify before committing, always.** A manifest that would degrade the whole site is a code
failure, not a publishing decision, and the workflow runs the build and the audit before `git
add` for exactly that reason.

### Rollback

Three levels, cheapest first:

1. **Undo a revocation**: `git revert` the manifest commit. Netlify rebuilds; the claim returns.
2. **Disable Tier 2**: delete `data/publication/revocations.json` and commit. Leases still run —
   safety drops to Tier 1, which is where it was before this programme.
3. **Roll back the site**: publish a previous deploy from the Netlify dashboard. Provider-side,
   not available from here, and it is the only one that touches production directly.

### Kill switch

Disable the **Publication safety** workflow in the Actions tab. Revocations stop being
generated; existing ones remain in force because the manifest is committed rather than
ephemeral. Nothing else in the repository depends on the workflow, and the site keeps building
from `main` as it always has.

To go further, delete `.github/workflows/publication-safety.yml`. The whole mechanism remains
usable by hand.

### Concurrency and atomicity

- **Two monitor runs** cannot overlap: `concurrency: publication-safety`, no cancel-in-progress.
- **A manifest write** is atomic — temporary file in the same directory, fsynced, renamed — so a
  build never reads a fragment.
- **A deploy** is atomic: Netlify publishes a deploy as a unit.
- **A racing commit** is handled by git: a push that is not a fast-forward fails, the run exits
  non-zero, and the next scheduled run regenerates from fresh observations. Nothing is lost,
  because the manifest is derived rather than accumulated.

## 9. Budgets, and what they are at scale

| Quantity                 | Now                   | At 1,000 sources   | At 10,000 dependencies | Bound                                      |
| ------------------------ | --------------------- | ------------------ | ---------------------- | ------------------------------------------ |
| Dependencies declared    | 30                    | ~300               | 10,000                 | Linear in declared units                   |
| Manifest entries per run | 0–37                  | ~400 worst case    | ~2,000 worst case      | One per affected dependency                |
| Manifest size            | 0 B                   | ~120 KB worst case | ~600 KB worst case     | ~300 B per entry                           |
| Impact lookup            | O(1)                  | O(1)               | O(1)                   | Indexed, not scanned                       |
| Build-time resolution    | 30 units              | 300                | 10,000                 | O(dependencies), once per build            |
| Repository growth        | One file, overwritten | Same               | Same                   | The manifest is replaced, never appended   |
| Workflow runtime         | ~4 min                | ~12 min            | ~12 min                | Dominated by observation, bounded at 600 s |
| Artifact retention       | 30 days               | Same               | Same                   | Fixed                                      |
| Deployment attempts      | ≤1 per week           | Same               | Same                   | One commit per run at most                 |

**No O(sources × pages) scan exists.** Resolution walks the declared dependencies once per
build, and impact is answered from an index built once. The quantity that grows with the corpus
is the number of declared dependencies, and that grows only when someone declares one.
