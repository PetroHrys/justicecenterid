# Wave 130 — should the monitor parse untrusted remote PDFs?

An architecture decision record, written and committed before any extractor code exists, so that
"we evaluated it and adopted it" stays distinguishable from "we had already built it".

**Decision: APPROVED, on one architecture and no other.** Mozilla's PDF.js (`pdfjs-dist`,
Apache-2.0), pinned exactly, run only inside a separate Node process started under Node's
permission model, killed on a deadline, fed the bytes on a pipe and answering on another, with a
page cap, a character cap and a memory cap. Every other option below is rejected in writing, and
the reason is recorded next to it.

Base commit `b5fc16c`. Every figure was measured on 2026-10-10 unless the row says otherwise.

---

## 1. The use case

Nine monitored sources are PDFs. Wave 124 measured all of them byte-stable across successive
fetches and kept them availability-only because there was nothing here that could read one: no
text, so no anchor, so a fingerprint would compare reliably while asserting nothing.

| Source                             | Kind                            | Host                           | Hosting                                      | Duplicate of                      | What monitoring must protect                                    |
| ---------------------------------- | ------------------------------- | ------------------------------ | -------------------------------------------- | --------------------------------- | --------------------------------------------------------------- |
| `jp-npa-police-of-japan-2020`      | report (agency overview, 2020)  | npa.go.jp                      | official                                     | —                                 | stable content of a dated edition; no currentness claim         |
| `it-legge-121-1981`                | primary law                     | presidenza.governo.it          | official                                     | —                                 | **currentness** — a statute amended many times since 1981       |
| `pt-loic`                          | primary law (consolidated copy) | policiajudiciaria.pt           | official body, not the legislative publisher | —                                 | **currentness** — the copy is a December 2021 consolidation     |
| `nz-policing-act`                  | primary law                     | policehumanrightsresources.org | **mirror**                                   | —                                 | **currentness** — and a mirror cannot establish it              |
| `ng-constitution`                  | primary law (constitution)      | nigeriarights.gov.ng           | official body, not the legislative publisher | —                                 | **currentness** — the copy carries amendments only through 2011 |
| `ie-garda-trainee-booklet-2024`    | recruitment booklet             | garda.ie                       | official                                     | —                                 | stable content of a campaign document                           |
| `us-bjs-training-academies-2022`   | statistical tables (2022 data)  | bjs.ojp.gov                    | official                                     | —                                 | stable content of a dated statistical release                   |
| `ie-garda-eligibility-regulations` | recruitment booklet             | garda.ie                       | official                                     | **the same URL as the row above** | stable content of a campaign document                           |
| `no-politiet-ressursanalyse-2024`  | report (resource analysis 2024) | politiet.no                    | official                                     | —                                 | stable content of a dated report                                |

Four are primary law and every one of the four needs **currentness**, which no parser can supply:
extracting the text of an old copy proves what that copy says, not what the law says now. Wave 132
deals with that per source. The five reports and booklets need only stable content, which is what
extraction can genuinely add.

What extraction would add, measured rather than hoped for — the eight distinct documents run
through the prototype in §4, twice each, in memory:

| Source                            | Bytes     | Pages | Characters extracted | Identical on a second run |
| --------------------------------- | --------- | ----- | -------------------- | ------------------------- |
| `jp-npa-police-of-japan-2020`     | 5,008,572 | 68    | 123,525              | yes                       |
| `it-legge-121-1981`               | 161,148   | 55    | 178,406              | yes                       |
| `pt-loic`                         | 94,685    | 8     | 24,139               | yes                       |
| `nz-policing-act`                 | 1,112,977 | 99    | 199,914              | yes                       |
| `ng-constitution`                 | 775,326   | 137   | 390,849              | yes                       |
| `ie-garda-trainee-booklet-2024`   | 539,716   | 20    | 47,022               | yes                       |
| `us-bjs-training-academies-2022`  | 558,623   | 25    | 62,017               | yes                       |
| `no-politiet-ressursanalyse-2024` | 1,928,805 | 53    | 101,321              | yes                       |

Every one has a text layer. None is scanned, none is encrypted. Extraction took 0.13–0.42 s each.

---

## 2. Options

| #   | Option                                                    | Verdict                                               |
| --- | --------------------------------------------------------- | ----------------------------------------------------- |
| 1   | A maintained Node PDF text-extraction library, in-process | **REJECTED** in-process                               |
| 2   | A WASM-based extractor                                    | **REJECTED**                                          |
| 3   | An external system binary (`pdftotext`)                   | **REJECTED**                                          |
| 4   | An isolated child-process parser                          | **ADOPTED**, with option 1's library inside it        |
| 5   | A separate sandbox or service                             | **REJECTED**                                          |
| 6   | Official HTML/XML alternate routes                        | **ADOPTED per source**, preferred where it exists     |
| 7   | Keep availability-only                                    | **RETAINED** for any source neither 4 nor 6 can serve |

**1, in-process.** Parsing an attacker-shaped binary in the monitor's own process puts the parser's
bugs, memory and CPU next to the code that writes the baseline. A hung parse cannot be stopped from
inside the event loop it is hanging, so the timeout requirement cannot be met. Rejected as an
architecture; the library is kept and moved behind option 4.

**2, WASM.** `mupdf` is AGPL-3.0-or-later — a licence this repository will not take on for a
monitoring tool. `@embedpdf/pdfium` (MIT wrapper, PDFium BSD-3-Clause) is a viewer toolkit's low-level
binding with manual memory management and no text-extraction contract of its own; WASM's memory
isolation is real, but it would still need a process boundary to be killable, so it buys nothing
option 4 does not and costs a less-trodden API.

**3, `pdftotext`.** Not on this machine, and not supplied by the lockfile: making it available in CI
means a workflow installing a system package, which is a change to workflow authority this
programme does not have. Its output would also depend on whichever Poppler the runner image ships,
so two runs could disagree about the same bytes for reasons that are not in the repository — the
parser-version comparability requirement cannot be met by a version nobody pins.

**4, isolated child process.** Adopted. §5 states exactly what the boundary is and §4 shows each
property measured, not assumed.

**5, a sandbox service.** A new deployed service, with its own credentials, availability and cost,
for nine documents. Out of proportion and out of this programme's authority.

**6, official alternates.** Adopted wherever one exists, and preferred to parsing: an official HTML
or XML text carries the same authority without a parser in the path. It cannot apply to the
reports, which are PDFs by nature. Wave 132 checks each source.

**7, availability-only.** Retained as the honest outcome for a source that neither route can
serve. Not retained as a blanket.

---

## 3. Dependency assessment

Every candidate was checked against its registry entry and its repository on 2026-10-10.
Advisories were read from the GitHub Advisory Database.

| Package            | Version | Licence                   | Licence reviewed                                               | Released / last push             | Node           | Required deps  | Size (unpacked)    | Module  | Known advisories                                                                             | Verdict      |
| ------------------ | ------- | ------------------------- | -------------------------------------------------------------- | -------------------------------- | -------------- | -------------- | ------------------ | ------- | -------------------------------------------------------------------------------------------- | ------------ |
| `pdfjs-dist`       | 6.4.299 | Apache-2.0                | yes — permissive, compatible with a private tooling dependency | 2026-10-03; monthly releases     | ≥22.13 or ≥24  | 0 (1 optional) | 34.9 MB, 554 files | ESM     | CVE-2024-4367 (≤4.1.392), CVE-2026-16633 (≥5.6.83 <6.2.108); **6.4.299 affected by neither** | **SELECTED** |
| `unpdf`            | 1.8.1   | MIT                       | yes                                                            | 2026-08-13                       | ≥22            | 0              | 2.1 MB             | ESM/CJS | none listed — **but it bundles pdf.js 6.1.200, inside CVE-2026-16633's affected range**      | REJECTED     |
| `pdf-parse`        | 2.4.5   | Apache-2.0                | yes                                                            | 2025-10-29; last push 2026-05-04 | ≥20.16 / ≥22.3 | 2, one native  | 21.3 MB            | ESM     | none listed — pins `pdfjs-dist` 5.4.296 exactly                                              | REJECTED     |
| `pdf2json`         | 4.1.0   | Apache-2.0                | yes                                                            | 2026-09-11                       | ≥22.23.2       | 0              | 11.9 MB            | ESM     | none listed — runs its own fork of pdf.js                                                    | REJECTED     |
| `mupdf`            | 1.28.1  | AGPL-3.0-or-later         | yes — **refused**                                              | 2026-09-06                       | —              | 0              | 14.3 MB (WASM)     | ESM     | none listed                                                                                  | REJECTED     |
| `@embedpdf/pdfium` | 2.15.1  | MIT (PDFium BSD-3-Clause) | yes                                                            | 2026-09-16                       | —              | 0              | 7.6 MB (WASM)      | ESM     | none listed                                                                                  | REJECTED     |

**Why `unpdf` is rejected, which is the finding of this section.** It looks like the safer choice —
MIT, no dependencies, a fifth of the size. It vendors a build of pdf.js inside itself, and the build
it vendors today is 6.1.200. The advisory for CVE-2026-16633 names the package `pdfjs-dist` and the
range `>= 5.6.83, < 6.2.108`; it does not name `unpdf`, so `npm audit` reports `unpdf` clean while it
carries code in the affected range. The vulnerable path is pdf.js's scripting viewer, which text
extraction does not load — but the point is not this one advisory. A vendored copy is invisible to
advisory tooling and puts a second maintainer between Mozilla's fix and this repository. That is
the opposite of the CVE-response property this decision needs.

**`pdf-parse`** pins `pdfjs-dist` 5.4.296 exactly and makes the native `@napi-rs/canvas` a
_required_ dependency: native code for a capability text extraction does not use, and an old
pdf.js whose upgrade depends on a third party. **`pdf2json`** maintains its own pdf.js fork, so
Mozilla's advisories do not map onto it. **`mupdf`** fails on licence. **`@embedpdf/pdfium`** is
rejected in §2.

### `pdfjs-dist` against every question

| Question                              | Answer, with evidence                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maintenance activity                  | Mozilla's PDF.js, the reader inside Firefox. Releases 5.5.207 (2026-03-01) through 6.4.299 (2026-10-03), one a month; repository pushed 2026-10-10.                                                                                                                                                                                                        |
| Latest release, supported Node        | 6.4.299; `engines` `>=22.13.0 \|\| >=24`. CI runs Node 22 from `.nvmrc`; this machine runs 24.15.0.                                                                                                                                                                                                                                                        |
| Licence                               | Apache-2.0, reviewed: permissive, no copyleft obligation on this repository, notice retained in the package.                                                                                                                                                                                                                                               |
| Transitive dependencies               | None required. One optional: `@napi-rs/canvas` 1.0.11 (MIT), which npm resolves to one platform binary package out of eleven. Neither declares an install script — nothing executes at install.                                                                                                                                                            |
| Package size                          | 34.9 MB unpacked, 554 files. Tooling only; it never reaches a browser.                                                                                                                                                                                                                                                                                     |
| ESM / CommonJS                        | ESM only. The monitoring scripts are ESM.                                                                                                                                                                                                                                                                                                                  |
| Known advisories                      | CVE-2024-4367 (fixed 4.2.67) and CVE-2026-16633 (fixed 6.2.108). The pinned version is outside both ranges.                                                                                                                                                                                                                                                |
| Page, byte, character and time limits | Pages: `numPages` is known before any page is parsed. Characters: counted as text arrives. Bytes: enforced by the transport before the parser sees anything. Time: none inside the library — supplied by the process boundary.                                                                                                                             |
| Encrypted and malformed documents     | `PasswordException` for a document that needs a password; `InvalidPDFException` for broken structure. Both reach the caller as named errors. A document encrypted with an empty user password is decrypted transparently, which is correct: it is readable.                                                                                                |
| Scanned / image-only documents        | Text extraction returns no items. Detected as zero extracted characters, never fingerprinted.                                                                                                                                                                                                                                                              |
| Can parsing be terminated?            | Not from inside the library. **Yes from outside: the parent kills the child process with SIGKILL on the deadline.** This is why option 1 in-process is rejected.                                                                                                                                                                                           |
| Native code, WASM, dynamic code       | Native: the optional canvas package — **blocked at runtime** by the permission model (§4). WASM: image decoders are shipped and never loaded, because `wasmUrl` is not set and text extraction decodes no image. Dynamic code: no `eval` or `new Function` in 6.4.299's builds (searched); the child also runs with code generation from strings disabled. |
| Stays out of the client bundle?       | Yes. A development dependency, imported by exactly one file under `scripts/monitoring/`; a guard fails if any file under `src/` imports it, and the built client chunks are scanned for it.                                                                                                                                                                |
| Upgrade and CVE-response burden       | One exact pin. The extractor's identity, including the pdf.js version, is part of comparability, so an upgrade makes old and new observations not comparable rather than "changed" — the upgrade costs a re-acceptance, never a false alarm.                                                                                                               |

---

## 4. The prototype, and what it proved

Built outside the repository, against the published tarball, before anything was committed here.

**The boundary works.** The child was started with `--permission`, read access to the pdf.js
package directory and the child script only, and `--disallow-code-generation-from-strings`. Probed
directly, under exactly those flags, against an unsandboxed control:

| Attempt from inside the child     | Sandboxed         | Control |
| --------------------------------- | ----------------- | ------- |
| read `/etc/hosts`                 | ERR_ACCESS_DENIED | allowed |
| write a file                      | ERR_ACCESS_DENIED | allowed |
| spawn a process                   | ERR_ACCESS_DENIED | allowed |
| load a native addon               | ERR_ACCESS_DENIED | allowed |
| `new Function(...)` / `eval(...)` | EvalError         | allowed |

And pdf.js's own attempt to load the native canvas package at import was refused by the same rule
— "Access to this API has been restricted" — and extraction proceeded without it, because text
extraction never needed it.

**Extraction works inside it**, on all eight distinct documents, deterministically (§1).

**Node's permission model does not govern the network.** That gap is closed differently: the
document is handed over as bytes on a pipe, so pdf.js never receives a URL to fetch; the only paths
it is given are the package's own font-map directory; and the child replaces `fetch` and refuses the
network modules before pdf.js is imported. §5 records this as a limitation rather than calling it
equivalent.

---

## 5. Threat model

| Threat                            | What it would do here                                                        | Mitigation                                                                                                                                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parser vulnerability              | Code execution with the monitor's privileges                                 | Separate process, no inherited environment, permission model: no file writes, no reads outside the package, no processes, no workers, no addons, no code generation from strings. A pinned version outside both known advisories. |
| Decompression bomb                | A small stream that inflates without bound                                   | Transport byte ceiling before parsing; child heap capped; deadline kill. A crashed or killed child is a named failure, never a result.                                                                                            |
| Oversized page tree               | Unbounded work per document                                                  | Page cap checked against `numPages` before any page is parsed; over the cap is `limit-exceeded`, not a truncated reading.                                                                                                         |
| Deeply nested objects             | Stack or heap exhaustion                                                     | Heap cap and deadline; the parent survives whatever the child does.                                                                                                                                                               |
| Malformed cross-reference table   | Misparse, or recovery into a different document                              | `stopAtErrors`, so a recoverable error is reported instead of papered over; `malformed` is a named outcome. A recovered parse still needs every anchor.                                                                           |
| Embedded files                    | Content that is not the document                                             | Never requested: only page text content is read. Attachments are never opened.                                                                                                                                                    |
| JavaScript and actions in the PDF | Execution of publisher script                                                | The scripting sandbox is never loaded; code generation from strings is disabled in the child; no viewer exists.                                                                                                                   |
| External references               | The document making the monitor fetch something                              | No URL is given to pdf.js; `fetch` and the network modules are refused in the child; font maps come only from the package directory.                                                                                              |
| Encrypted document                | Unreadable, or read wrongly                                                  | `encrypted` is a named outcome and never renews a lease.                                                                                                                                                                          |
| Font and encoding attacks         | Pathological glyph programs, or text that renders differently from its bytes | System fonts and font faces disabled; no rendering happens; extracted text is only ever compared against an author's anchors, never trusted as a statement.                                                                       |
| Infinite or pathological parsing  | A run that never ends                                                        | Wall-clock deadline in the parent and SIGKILL. Tested with a child that never answers.                                                                                                                                            |
| CPU exhaustion                    | A run that starves the others                                                | Deadline per document; one document at a time per child; children are not reused.                                                                                                                                                 |
| Memory exhaustion                 | The monitor killed by the operating system                                   | The child has its own heap ceiling; exhausting it ends the child, not the monitor.                                                                                                                                                |
| Temporary-file safety             | Bodies left on disk, or paths chosen by a publisher                          | No temporary file at all: bytes go in on a pipe, text comes back on a pipe. The child cannot write anywhere.                                                                                                                      |
| Source-body retention             | Copies of other people's documents in Git or on disk                         | The body and the extracted text exist only in memory; the stored observation keeps a digest, counts and an outcome.                                                                                                               |
| Log leakage                       | Document text in CI logs                                                     | The child's standard output and error are discarded; the parent logs only a source id, an outcome code and counts.                                                                                                                |
| Licence and supply-chain risk     | An obligation, or a compromised release                                      | Apache-2.0 reviewed; one exact pin, recorded in the lockfile; no install scripts in the resolved tree; the native optional package cannot load at runtime.                                                                        |

---

## 6. Decision gate

| Requirement                                            | Result                             | How it is met                                                                                                                                                 |
| ------------------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing transport byte cap                            | PASS                               | The existing 8 MiB ceiling applies before parsing; the child refuses more than that on its pipe.                                                              |
| Hard parsing timeout, with termination                 | PASS                               | Parent deadline and SIGKILL; a child that never answers is killed and reported as `timeout`.                                                                  |
| Hard page cap                                          | PASS                               | Checked against `numPages` before parsing pages.                                                                                                              |
| Hard extracted-character cap                           | PASS                               | Counted as text arrives; exceeding it ends the extraction as `limit-exceeded`.                                                                                |
| Deterministic output                                   | PASS                               | Same bytes, same version, same text — measured twice on eight documents.                                                                                      |
| Parser-version comparability                           | PASS                               | The pdf.js version is part of the normalizer version; an upgrade makes observations incomparable.                                                             |
| No remote execution or network fetch from the document | PASS, with the limitation in §4    | Permission model, code generation disabled, no URL given, network refused in the child.                                                                       |
| No persistent body storage                             | PASS                               | Pipes and memory only.                                                                                                                                        |
| Explicit failure outcomes                              | PASS                               | `no-text-layer`, `encrypted`, `malformed`, `limit-exceeded`, `timeout`, `wrong-media-type`, `extractor-unavailable`, `extractor-failed`. None renews a lease. |
| Server and tooling only                                | PASS                               | Development dependency, one importer under `scripts/monitoring/`, guarded.                                                                                    |
| Synthetic fixtures proving failure behaviour           | PASS (to be delivered by Wave 131) | Hand-built PDFs, generated in the tests; no official document committed.                                                                                      |
| Acceptable maintenance ownership                       | PASS                               | §7.                                                                                                                                                           |

---

## 7. Maintenance ownership

The owner is **whoever maintains `scripts/monitoring/` in this repository** — the same people who
already own the transport, the baseline and the publication-safety workflow. Concretely:

- **Advisories.** pdf.js advisories are published on `mozilla/pdf.js` and in the GitHub Advisory
  Database under `pdfjs-dist`. Any advisory whose range includes the pin is handled by bumping the
  exact pin, rerunning the extractor's tests, and re-accepting each PDF baseline individually.
- **Upgrades.** Not automatic. A version change changes the extractor identity, so every PDF
  observation becomes not comparable until re-accepted. That is deliberate: an upgrade costs a
  review, never a false content change.
- **The Node floor.** The extractor needs a Node with the permission model (22.13 or later). On an
  older Node it reports `extractor-unavailable` and observes nothing; it does not fall back to an
  unsandboxed parse.
- **Exit.** If pdf.js stops being maintained, or an advisory cannot be fixed by a bump, the nine
  sources return to availability-only by removing their evidence scopes. Nothing else depends on
  the extractor.

---

## 8. What this decision does not do

It approves exactly one package, `pdfjs-dist` at `6.4.299`, with its optional `@napi-rs/canvas`
1.0.11 and that package's platform binaries as they appear in the lockfile, as a development
dependency. It approves no other dependency, no runtime dependency, no browser-side PDF code, no
rendering, and no change to any workflow. It does not decide that any particular PDF is current —
that is a property of law and of publishers, and Wave 132 records it source by source.
