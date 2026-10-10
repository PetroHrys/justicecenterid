# Wave 131 — the PDF extractor, built to the decision

Wave 130 approved one architecture and committed that approval on its own. This wave builds exactly
that and nothing more: Branch A, the extractor approved. No source changes mode here — every PDF
still has no evidence scope, so every PDF is still availability-only. Wave 132 decides, source by
source, which of them the extractor or an official alternate route should serve.

---

## 1. What exists now

| Piece                 | Where                                                 | What it may touch                                                 |
| --------------------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| The pure half         | `src/monitoring/pdf.ts`                               | nothing — functions over values                                   |
| The child             | `scripts/monitoring/pdf-extract-child.mjs`            | its stdin, file descriptor 3, the pdf.js package                  |
| The parent            | `scripts/monitoring/pdf-extract.mjs`                  | spawns the child; holds bytes and text in memory only             |
| A bounded binary read | `scripts/monitoring/fetch.mjs`                        | only for a policy that reads PDF text, only for `application/pdf` |
| The runner step       | `scripts/monitoring/run.mjs`                          | hands bytes to the parent and drops them                          |
| Observation semantics | `src/monitoring/observe.ts`, `history.ts`, `types.ts` | two outcomes and one change class added                           |

**The dependency.** `pdfjs-dist` 6.4.299, exact, development only. The lockfile gained thirteen
entries and changed none: `pdfjs-dist`, the optional `@napi-rs/canvas` 1.0.11, and that package's
eleven platform binaries. None declares an install script. The decision guard pins all of this.

---

## 2. The limits

| Limit                | Value                  | Where it is enforced                               | Exceeding it                            |
| -------------------- | ---------------------- | -------------------------------------------------- | --------------------------------------- |
| Bytes                | 8 MiB                  | transport, before the parser; again on the pipe    | `malformed-response` / `limit-exceeded` |
| Pages                | 400                    | child, against `numPages`, before any page is read | `limit-exceeded`                        |
| Extracted characters | 1,500,000              | child, as text accumulates                         | `limit-exceeded`                        |
| Wall clock           | 20 s                   | parent; SIGKILL                                    | `timeout`                               |
| Child heap           | 256 MiB                | `--max-old-space-size`                             | the child dies: `extractor-failed`      |
| Result size          | characters × 6 + 1 MiB | parent, on the result channel                      | SIGKILL, `limit-exceeded`               |

The corpus's nine PDFs run to 8–137 pages and at most 390,849 characters. A limit hit is never a
partial reading: a document over a cap is not read at all.

---

## 3. The outcomes

| Extraction outcome                  | Observation outcome      | Severity     | Change class                      | Reviewed           | Revokes            | Renews a lease    |
| ----------------------------------- | ------------------------ | ------------ | --------------------------------- | ------------------ | ------------------ | ----------------- |
| `text-extracted`, anchors found     | `content-observed`       | ok           | `unchanged` / `content-differs` … | as for any content | as for any content | only if unchanged |
| `text-extracted`, an anchor missing | `evidence-scope-missing` | attention    | `evidence-scope-missing`          | yes                | no                 | **no**            |
| `no-text-layer`                     | `extraction-failed`      | attention    | `evidence-unreadable`             | yes                | no                 | **no**            |
| `encrypted`                         | `extraction-failed`      | attention    | `evidence-unreadable`             | yes                | no                 | **no**            |
| `malformed`                         | `extraction-failed`      | attention    | `evidence-unreadable`             | yes                | no                 | **no**            |
| `limit-exceeded`                    | `extraction-failed`      | attention    | `evidence-unreadable`             | yes                | no                 | **no**            |
| `wrong-media-type`                  | `extraction-failed`      | attention    | `evidence-unreadable`             | yes                | no                 | **no**            |
| `timeout`                           | `extractor-error`        | inconclusive | `inconclusive`                    | no                 | no                 | **no**            |
| `extractor-unavailable`             | `extractor-error`        | inconclusive | `inconclusive`                    | no                 | no                 | **no**            |
| `extractor-failed`                  | `extractor-error`        | inconclusive | `inconclusive`                    | no                 | no                 | **no**            |

No failure carries a fingerprint, so no failure can be compared, classified `unchanged`, accepted
into the baseline, or used to renew a lease. An empty extraction is never fingerprinted even if it
arrives labelled a success.

**Comparability.** The normalizer version of a PDF fingerprint is `pdf-text-1/pdfjs-dist@<version>`,
taken from the library the child actually loaded. An upgrade therefore produces
`normalizer-version-differs` — incomparable, re-accepted by a person, never reported as a content
change, and already treated by the publication manifest as a comparison we broke rather than one the
publisher did.

---

## 4. Evidence

Every document in the tests is built byte by byte in `tests/monitoring/pdf-fixtures.ts`; no
official PDF is committed and none is fetched by a test.

| Property                                                                         | Test                                                     |
| -------------------------------------------------------------------------------- | -------------------------------------------------------- |
| extraction of every page, deterministic twice                                    | `pdf-extract.integration.test.ts`                        |
| metadata and annotations never reach the text                                    | `pdf-extract.integration.test.ts`                        |
| no text layer, encrypted, truncated, non-PDF bytes                               | `pdf-extract.integration.test.ts`                        |
| page, character and byte caps                                                    | `pdf-extract.integration.test.ts`                        |
| a child that never answers is killed at the deadline                             | `pdf-extract.integration.test.ts` (`never-answers.mjs`)  |
| the real extractor killed mid-parse                                              | `pdf-extract.integration.test.ts`                        |
| a dying, a lying and a flooding child                                            | `pdf-extract.integration.test.ts`                        |
| the real flags refuse read, write, spawn, code generation; nothing inherited     | `pdf-extract.integration.test.ts` (`probe.mjs`)          |
| the real child closes `fetch` and the network built-ins before the library loads | `pdf-extract.integration.test.ts` (`fake-pdfjs/pdf.mjs`) |
| the bytes reach the extractor untouched by decoding                              | `transport.integration.test.ts`                          |
| an HTML answer at a PDF address is a wrong media type                            | `transport.integration.test.ts`, `pdf.test.ts`           |
| every failure: no fingerprint, no acceptance, no lease, the right review         | `pdf.test.ts`                                            |
| an anchor missing after a clean extraction                                       | `pdf.test.ts`                                            |
| a pdf.js upgrade is incomparable, not changed                                    | `pdf.test.ts`                                            |
| nothing under `src/` imports the parser                                          | `pdf.test.ts`                                            |
| no parser code in the built client                                               | `scripts/verify-output.mjs`                              |

One measured surprise. The sandbox probe found a single environment variable in a child started
with an empty environment: `__CF_USER_TEXT_ENCODING`, which macOS's CoreFoundation adds to every
process it starts. It is the operating system rather than inheritance and carries no credential;
the test now asserts that nothing else is present, rather than asserting an absolute emptiness the
platform does not deliver.

Two guards were blind on their first version, and the mutation proofs found both. The sandbox probe
was spawned by the test with its own copy of the spawn options, so a mutation that made the real
call inherit the environment passed; the probe now runs through `extractPdf` itself. The
import guard matched only `from '…'`, so a bare side-effect `import '…'` of the extractor passed;
it now matches every import form. A third check was added while fixing the first: the permission
model in Node 24 does not govern the network, so the child closes it itself, and a stand-in for the
library, loaded by the real child, now observes that closure from the outside.

---

## 5. What changed in three older guards

Wave 124 wrote a tripwire for exactly this moment — "the whole argument is 'there is no PDF reader'.
If one is ever added, this fails — and it SHOULD, because the decision would then be due for
revisiting rather than silently kept." It fired. The decision was revisited in writing (Wave 130)
before the reader was built (this wave), so the three assertions that pinned the sentence "this
monitor has no PDF reader" were revised rather than deleted:

- the policy's limitation for a PDF with no scope now gives the reason that never depended on the
  reader — nothing has been named that its text must contain — and the retired sentence is asserted
  absent;
- the Wave 124 premise check now requires the Wave 130 decision record, and still requires that the
  HTML normalizer never claims PDF;
- the Wave 124 dependency check now admits exactly `pdfjs-dist`, and never as a runtime dependency.
