# Source monitoring — security and legal review

**INTERNAL. NOT PUBLISHED.** Wave 46 (2026-09-17).

A monitoring system is the first component of this platform that makes outbound requests to
addresses it did not choose, stores data derived from third-party documents, and runs
unattended. Each of those is a new class of exposure for a repository that previously had none.

Every finding below is either mitigated with an executable guard or recorded as residual risk.
Nothing is listed as "handled" because it seemed unlikely.

---

## 1. Server-side request forgery

**The exposure.** The obvious objection is that SSRF needs an attacker-controlled URL and every
URL here comes from a hand-written source record. That is true of the **first hop** and false of
every hop after it: a redirect target is written by whoever controls the publisher's server, and
a `302` to `http://169.254.169.254/` is attacker-controlled input arriving through a trusted
door.

**Mitigation.** `src/monitoring/url-safety.ts`, applied to the initial URL and re-applied to
every redirect target before connecting:

| Refused                                           | Reason                                                       |
| ------------------------------------------------- | ------------------------------------------------------------ |
| Anything but `https:`                             | A plain-HTTP answer can be written by anyone on the path     |
| Credentials in the URL                            | `https://user:pass@host/`                                    |
| Ports other than 443                              | A publisher's document is on the default port                |
| `localhost`, `127.0.0.0/8`, `::1`                 | Loopback                                                     |
| `10/8`, `172.16/12`, `192.168/16`                 | Private networks                                             |
| `169.254/16`, `fe80::/10`                         | Link-local — this is where the cloud metadata endpoint lives |
| `100.64/10`                                       | Carrier-grade NAT                                            |
| `0/8`, `224/4`, `ff00::/8`                        | Unspecified, multicast, reserved                             |
| `fc00::/7`                                        | IPv6 unique-local                                            |
| `.local`, `.internal`, `.home.arpa`, `.localhost` | Private naming                                               |
| Unqualified hostnames                             | A name with no dot is a local name on most resolvers         |

**One finding worth naming.** The first version parsed IPv6 with a regex for the dotted-quad
form of an IPv4-mapped address. `new URL()` _rewrites_ the literal it is given —
`[::ffff:127.0.0.1]` becomes `[::ffff:7f00:1]` — so the check passed loopback straight through.
A test caught it, and the parser now expands the address properly and routes mapped,
IPv4-compatible and NAT64-prefixed addresses through the IPv4 policy.

## 2. Redirect-based SSRF and redirect loops

Redirects are followed **manually**, one hop at a time. `fetch(url, { redirect: 'follow' })`
would have been one line and gives no opportunity to inspect a target before connecting to it,
applies its own hop ceiling, and does not report where it went. The ceiling lives in the pure
layer (`assessRedirect`) so it is a tested rule rather than a library default.

Guarded by integration tests: an endless chain, a redirect to the metadata endpoint, a redirect
to `file://`, and a `3xx` with no `Location`.

## 3. DNS rebinding — **residual risk, accepted and recorded**

Before each hop the hostname is resolved and **every** returned address is checked, so a host
answering with one public and one loopback address is refused. This does not close rebinding:
between the check and the connection, a resolver can return a different address, and closing
that properly needs a custom agent that pins the socket to the address it validated.

**Accepted**, because: the destination set is a curated register of government and institutional
publishers; a successful rebind yields a response body that is hashed, not executed, and never
published; and the process holds no credentials, no cookies and no tokens worth exfiltrating.
**Revisit if** the monitor ever runs somewhere with an instance-metadata endpoint that grants
privileges, or if user-supplied URLs are ever accepted.

## 4. Decompression bombs and oversized documents

`response.text()` buffers whatever arrives; a `content-length` header is a claim, not a limit.
The body is read through the stream and **decoded** bytes are counted against an 8 MiB ceiling,
so a 40 KB gzip that expands to 40 MB is refused at the ceiling rather than at the end. Driven
by an integration test that serves exactly that.

The outcome is `malformed-response`, never a fingerprint over a truncated body — a stable-looking
hash of a document nobody read is worse than no hash.

## 5. Malformed encodings and unsafe parsing

Decoding is `TextDecoder('utf-8')` in non-fatal mode: an invalid byte becomes U+FFFD, which is
stable and comparable, rather than an exception that loses a whole observation.

**No HTML parser is used.** Normalization is regex-based over a string, which cannot execute
script, cannot resolve an external entity, and cannot be induced to fetch anything. A DOM parser
would be more accurate on pathological markup and would add a dependency with a parsing attack
surface to a process whose only job is to produce a digest. The trade is recorded here rather
than assumed.

## 6. Command and log injection

No shell is invoked anywhere in the monitoring path — no `exec`, no `spawn`, no template
interpolation into a command.

Everything written to a report is bounded and from a fixed set: an outcome from an eleven-value
union, a short diagnostic code, an integer status, a lower-cased media type, a hex digest, and a
title truncated to 200 characters. **No exception message is ever logged**, because exception
messages carry hostnames and filesystem paths.

## 7. Secret leakage

The monitor uses no secret. It sends no `Authorization` header and no cookie — asserted by an
integration test that inspects the headers a real request arrives with. There is nothing in the
process for a workflow to leak.

## 8. Denial of service — against us, and by us

Against us: bounded timeout, bounded body, bounded redirects, bounded retries, bounded sources
per run. A run cannot be made unbounded by a hostile response.

**By us** is the more important direction, because it is the one where this platform would be at
fault. Concurrency is capped at 4 across the whole run, so no publisher receives a burst;
retries are limited to one, on transport failure only; and a 429 is never retried — it is
recorded as `rate-limited` and the source is left alone.

## 9. Third-party terms, robots, and being a good citizen

The user agent identifies the system, its purpose and its origin, and is not a browser string.

A publisher's refusal is **honoured, never worked around**. There is no browser automation, no
browser user agent, no proxy rotation and no challenge solving — asserted by a guard over the
transport source. Six sources are consequently `manual-only`, four of them added because a live
run received a reproducible 403 and the response was to stop asking.

**Not yet implemented: `robots.txt`.** The requests are low-volume, identified, and directed at
specific documents already cited publicly with attribution — but this is a gap and is recorded
as one. See §13.

## 10. Copyright

The system stores: a SHA-256 digest, four integers, a truncated title, a URL, a media type and a
status. **It stores no response body.** That is a deliberate architectural boundary rather than
a storage optimisation: keeping copies of other people's pages would make this an archive, with
the reproduction exposure that implies, and the system does not need one — a hash answers "did
it change" and the signals answer "roughly how".

A page title is the same class of fact as the source titles this repository already publishes
with attribution.

## 11. Personal data and GDPR

The corpus is institutional publications: legislation, government pages, police organisation
pages, recruitment criteria. None is a personal profile.

- **Minimisation**: the smallest record that can establish a change — no body, no headers beyond
  the media type, no IP addresses, no request logs.
- **No collection from readers**: the monitor reads publishers; it never touches a site visitor.
  This programme adds no form, no email capture and no account.
- **Retention**: bounded per source, and the policy is in
  `docs/monitoring/observation-history.md`.
- **Incidental personal data** — a named press officer in a page title, say — is possible. It is
  bounded to 200 characters, is already public on the publisher's own site, and is removed with
  the entry when history is compacted.

## 12. False claims of verification, and impersonation

Two risks specific to this platform's subject matter:

1. **A successful fetch presented as verification.** Refused structurally: `verified` is not in
   the outcome vocabulary, the monitor never writes `verifiedOn`, and the public pages continue
   to show what a person confirmed and when.
2. **Impersonating a police service.** The monitor reads police sites; it must never look like
   one or act on one's behalf. It sends no form, follows no application flow, and identifies
   itself in every request.

## 13. Open items

| Item                    | Status                                                                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `robots.txt` compliance | **Not implemented.** Low-volume identified requests to specific cited documents; should be added before the monitored set grows much beyond the classified corpus |
| DNS rebinding           | Mitigated, not closed. Residual risk accepted; see §3                                                                                                             |
| HTML parsing accuracy   | Regex-based by choice; pathological markup may normalize imperfectly. It fails towards a false positive, which is the safe direction                              |
| Publisher notification  | The user agent carries a URL; there is no published contact page describing the monitor. Worth adding if a publisher ever asks                                    |
