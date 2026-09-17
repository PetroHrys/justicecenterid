# Production activation — publication safety

Wave 56. What was verified, what was changed, and the one thing that is blocked.

---

## 1. Verdict

| Item                                  | State                                                                 |
| ------------------------------------- | --------------------------------------------------------------------- |
| Site live on Netlify                  | **Yes**, verified against the deployed artefact                       |
| Deployed artefact matches `main`      | **Yes**, sitemap and `<main>` fingerprints identical to a local build |
| Publication-safety code deployed      | **Yes** — merged in PR #52 and auto-deployed                          |
| `publication-safety.yml` has ever run | **No**                                                                |
| `NETLIFY_BUILD_HOOK_URL` secret       | **Absent** — confirmed by name, value never requested                 |
| Netlify build hook                    | **Not created** — no Netlify credential exists in this environment    |
| Controlled hook invocations performed | **0**                                                                 |
| **Activation status**                 | **BLOCKED BY OWNER ACCESS**                                           |

The blocker is narrow and it is not a code defect. Every part of the mechanism that can be
proved without a Netlify credential has been proved. What cannot be done here is create a build
hook, because doing so requires authenticated owner access to the Netlify site, and this
environment has none: no `netlify` CLI, no `NETLIFY_AUTH_TOKEN`, no `~/.netlify` state, and no
site id in the repository.

GitHub access _is_ available (`gh`, authenticated, `repo` + `workflow` scopes), so the secret
could be stored the moment a hook URL exists. The missing half is the hook itself.

---

## 1a. Wave 61 — rechecked, and the workflow run for the first time

Nothing had changed on the owner-access side, and that was verified rather than assumed:

| Check                       | Method                                                                 | Result                                                                           |
| --------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Netlify credentials         | CLI, `NETLIFY_AUTH_TOKEN`, `~/.netlify`, `./.netlify`, site id in repo | **None of them exist**                                                           |
| `NETLIFY_BUILD_HOOK_URL`    | `gh secret list` (names only)                                          | **Absent** — the list is empty                                                   |
| Repository variables        | `gh variable list`                                                     | Empty                                                                            |
| Environments                | GitHub API                                                             | Zero                                                                             |
| A previous owner activation | GitHub Actions run history                                             | **Zero runs, ever** — both workflows registered and active, neither had executed |

So: still **BLOCKED BY OWNER ACCESS**, still zero hooks, still zero invocations, and no one had
activated the sweep since the last report.

**The workflow was then run for the first time**, in dry mode, against `main`. This is safe by
construction and was checked before dispatch rather than assumed:

- the `sweep` job carries `if: ${{ github.event_name == 'schedule' }}`, so a `workflow_dispatch`
  **cannot** invoke the build hook;
- `dry_run` defaults to `true`, which skips the commit step entirely;
- `main` was green, no revocation manifest existed, the publication audit was clean, and no other
  run was pending.

It completed successfully: 141 sources observed live, 19 revocations generated, 693 pages built,
the manifest reported present and usable, 16 dependants not presentable, and every one of them
carrying its notice in the exported HTML. The commit step was skipped. **Nothing was committed
and nothing was deployed.**

Reading the nineteen rather than admiring them found a real defect — nine were false positives
that would have recurred on every scheduled run. It is described in
`docs/publication/condition-10-verdict.md` and fixed.

**Production separately confirmed the deploy path works without any hook.** The merge of PR #53
auto-deployed: the live sitemap and a local build of `main` have identical URL sets, `<main>` is
byte-identical on ten representative routes, and the Waves 56–60 routes are live. What is missing
is not the deploy path. It is the scheduled trigger.

## 2. What was verified, and how

All checks below were run against the deployed site, not against configuration.

| Check                          | Method                                                  | Result                                                        |
| ------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------- |
| Host is Netlify                | `dig`, response headers                                 | `75.2.60.5`, `server: Netlify`, `x-nf-request-id` present     |
| Corresponds to this repo       | Live `sitemap.xml` vs local `npm run build`             | 648 URLs, **identical sets**, zero difference either way      |
| Output is reproducible         | `<main>` of 8 representative routes, live vs local      | **Byte-identical on all 8**                                   |
| Build config                   | `netlify.toml`                                          | `npm run build` → `out`, `NODE_VERSION=22`, matching `.nvmrc` |
| CSP                            | Response header vs `netlify.toml`                       | **Byte-identical**                                            |
| Canonical behaviour            | Exported output, 650 pages                              | One canonical each, no duplicates                             |
| Revocation manifest            | `data/publication/revocations.json`                     | **Absent** — Tier 2 silent, leases govern                     |
| Unexpected publication notices | Six live routes searched for all three notice sentences | **None**                                                      |

One header appears live that the repository does not set: `strict-transport-security:
max-age=31536000`. Netlify adds HSTS itself once a custom domain has HTTPS. It is not a
regression and not a repository change; `tests/unit/csp.test.ts` correctly asserts that
`netlify.toml` does not set it.

---

## 3. The activation requirement, precisely

Two steps, both requiring Netlify owner access to the site serving `justicecenterid.com`.

1. **Create one build hook** on the production branch.
   Netlify UI: Site configuration → Build & deploy → Build hooks → Add build hook.
   Name it `publication-safety-sweep`. Branch: the production branch.
   Exactly one hook is needed. Do not create a second.

2. **Store its URL as a GitHub Actions repository secret named `NETLIFY_BUILD_HOOK_URL`.**
   Either through the GitHub UI (Settings → Secrets and variables → Actions → New repository
   secret), or, from a shell that already holds the URL in a variable:

   ```sh
   # The URL must never be typed into a chat, a commit, a log, or a test fixture.
   gh secret set NETLIFY_BUILD_HOOK_URL --repo hrhelperg/justicecenterid --body "$HOOK_URL"
   ```

No code changes. `publication-safety.yml` already reads the secret, already skips its `sweep`
job cleanly while the secret is unset, and already logs only the HTTP status.

### What must not be done instead

- Do not put the URL in a repository **variable**. Variables are readable by anyone with read
  access and are printed in logs.
- Do not add a plaintext fallback, a committed default, or a fixture containing a real hook.
- Do not relax the workflow so it "works without the hook". It already works without the hook:
  the sweep is skipped and says so. That is the correct behaviour, not a degraded one.
- Do not paste the URL into a conversation with an agent.

---

## 4. What the missing hook does and does not cost

**Does not cost anything in Tier 1.** Evidence leases are content semantics. Every build
enforces them, and builds happen on every commit to the production branch. A claim whose lease
has expired stops presenting as current the next time anything ships.

**Costs exactly one thing in Tier 2.** The sweep is the partial dead-man switch: it forces a
rebuild on a schedule so that a lease boundary crossed during a quiet week is enforced _that
week_, rather than whenever the next unrelated commit happens to land. Without it, lease expiry
is enforced only on builds that occur for other reasons.

This is the fourth leg of the condition 10 assessment, and it remains **NOT MET**. See
`docs/publication/condition-10-verdict.md`. Nothing in Wave 56 changed that verdict in either
direction.

---

## 5. Why no controlled invocation was performed

The brief authorised at most one. Zero were performed, because there is no hook to invoke. A
hook invocation was not simulated, and no deploy was triggered by any other means.

Destructive scenarios — a corrupt manifest, an expired lease, a targeted revocation — are
rehearsed offline by `npm run rehearse:publication`, which builds twice and reads the exported
HTML. No revocation was manufactured against a real institution to demonstrate the system.
