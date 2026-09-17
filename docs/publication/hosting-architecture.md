# The production path, as it actually is

**INTERNAL. NOT PUBLISHED.** Wave 54 audit, performed 2026-09-17 before any architecture was
chosen. Every line below is an observation, not a recollection — the repository's own
`docs/deployment/first-production-launch-report.md` (2026-08-10) says _"No deployment was
performed. No Netlify site exists."_ **That is out of date.** The site is live.

---

## 1. What was observed

| Probe                              | Result                                                                 |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `host justicecenterid.com`         | `75.2.60.5` — a Netlify load-balancer address                          |
| `GET https://justicecenterid.com/` | **HTTP 200**, 85,908 bytes                                             |
| `server` header                    | `Netlify`                                                              |
| `x-nf-request-id`                  | present — a Netlify edge request id                                    |
| `content-security-policy`          | byte-identical to the policy in `netlify.toml`                         |
| `x-frame-options`                  | `DENY`, as in `netlify.toml`                                           |
| `strict-transport-security`        | `max-age=31536000` — **not** in `netlify.toml`; set at the provider    |
| `cache-control`                    | `public,max-age=0,must-revalidate`, as in `netlify.toml` for `/*.html` |
| `/methodology`                     | contains the Wave 49 monitoring disclosure                             |
| `/police-recruitment`              | **200** — the Wave 44 hub                                              |
| `/sitemap.xml`                     | 648 `<url>` entries                                                    |

The last three settle the important question. `/police-recruitment` and the monitoring
disclosure were merged into `main` as PR #51, and 648 URLs is exactly what the current `main`
builds. **The live artifact matches current `main`.**

## 2. The production path

```
push / merge to main
        │
        ▼
Netlify build  ──  command: npm run build   (from netlify.toml [build])
        │          publish: out/
        ▼
atomic publish of a new immutable deploy
        │
        ▼
https://justicecenterid.com  (apex; www 301s to apex per netlify.toml)
```

| Property                           | Finding                                                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Trigger**                        | Repository change on the production branch. Evidenced: PR #51 merged and the live site now carries its content                      |
| **Build environment**              | Netlify build image, `NODE_VERSION=22`, `NPM_FLAGS=--no-audit --no-fund`                                                            |
| **Artifact**                       | `out/` — a fully static export. No functions, no edge handlers, no SSR                                                              |
| **Deployment command**             | None in the repository. Netlify performs it                                                                                         |
| **Permissions**                    | Netlify's own repository integration. The repository holds **no** deployment credential                                             |
| **Secrets referenced by name**     | **None.** `grep -rn "secrets\." .github/` returns nothing                                                                           |
| **Atomicity**                      | Netlify deploys atomically — a deploy is published as a unit or not at all                                                          |
| **Rollback**                       | Netlify retains deploy history; rollback is a provider-side action                                                                  |
| **Preview support**                | Deploy previews on pull requests, per `docs/architecture/technical-architecture.md`. Not exercised here: this programme opens no PR |
| **Production activation boundary** | The provider dashboard. Not reachable from this environment                                                                         |

## 3. What this environment can and cannot do

|                     |                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------ |
| Netlify CLI         | **Not installed**                                                                    |
| Netlify credentials | **None** — no `NETLIFY_AUTH_TOKEN`, no `NETLIFY_SITE_ID`, nothing in the environment |
| Build hook URL      | **Not known and not discoverable** without dashboard access                          |
| DNS control         | None                                                                                 |
| `gh` CLI            | Installed, and deliberately unused for anything that writes                          |

**Consequence, stated plainly:** the mechanism that would let the monitor cause a rebuild — a
Netlify build hook held as a repository secret — cannot be created, configured or invoked from
here. It is an **activation blocker**, not an engineering gap, and Wave 54 treats it as one.

## 4. Why the current arrangement is fail-open for evidence change

The monitoring workflow holds `contents: read`. It cannot write to the repository, and a
repository change is the only thing that triggers a build. So:

> The monitor detects that a source changed, files a queue entry, uploads an artifact — and the
> published site continues to serve the previous claim until a person edits the repository.

That is the gap this programme exists to close, and §6 of the fail-closed definition explains
why it can be narrowed but not eliminated on this hosting.

## 5. One thing the audit changes about the threat model

The launch report's premise — nothing is deployed — was the reason earlier programmes could
treat stale production output as theoretical. It is not theoretical any more. There is a live
artifact, it is served from cache-control `must-revalidate` so readers get the current deploy
promptly, and it will be served indefinitely until a new deploy replaces it.

`docs/deployment/first-production-launch-report.md` is left untouched: it is an accurate record
of 2026-08-10 and this file records 2026-09-17. Correcting a dated report in place would destroy
the trail.
