# Wave 148 — decoding text the way it was declared

Wave 141 found that the monitor reads every response as UTF-8, so a Belgian Justel page declared
as ISO-8859-1 arrived with 11,403 replacement characters. This record states the defect as
measured, the policy that replaces it, and what changing it does to the evidence already accepted.
It was written before the transport was changed.

---

## 1. The defect, reproduced through the real transport

`scripts/monitoring/fetch.mjs` reads a text body in bounded chunks and then decodes it with
`new TextDecoder('utf-8')` in its default, non-fatal mode. Three consequences follow, each
measured on 2026-10-10 across the 246 monitored sources that are read as text:

- **A declared legacy encoding is ignored.** Eleven sources declare an encoding other than UTF-8.
  Two Justel pages declare ISO-8859-1 in the HTTP header and the document; eight German federal
  statutes on gesetze-im-internet.de declare it only in the document; one Ukrainian court page
  declares windows-1251 in the header. The Justel police law decoded to 11,403 U+FFFD, the
  royal decree on the forensic institute to 163, and each German statute to between 5 and 8.
- **Malformed input is not a failure.** Any invalid sequence becomes U+FFFD, the text is
  normalized, and a fingerprint is produced and accepted as though it were the document.
- **Nothing distinguishes the two.** A literal U+FFFD that a publisher wrote and one the decoder
  invented are the same character in the fingerprinted text.

| Survey, 2026-10-10                            | Sources |
| --------------------------------------------- | ------: |
| Monitored sources read as text                |     246 |
| — answered HTTP 200                           |     230 |
| — HTTP 403 / 404                              |   6 / 1 |
| — connection failure / timeout                |   6 / 3 |
| — of those 230: declared UTF-8 only           |     213 |
| — declared a legacy encoding                  |      11 |
| — declared nothing (all HTML)                 |       6 |
| Bodies containing U+FFFD after UTF-8 decoding |      10 |

The 6 undeclared pages and every page declaring UTF-8 decoded without a single replacement
character. The eleventh legacy declaration, the Ukrainian court page, is monitored for
availability only: its body is never read, so its header cannot affect any evidence. (A first
draft of this record guessed at a byte-order mark to explain its clean reading; the reading was
clean because there was nothing to read.)

## 2. Where decoding sits

Bytes → **decode** (transport) → normalize (HTML text or the provision model) → resolve the
evidence scope → **fingerprint**, with the normalizer version hashed first. The version is also
part of comparability: two observations whose versions differ are not compared at all. A decoding
change therefore reaches every fingerprint downstream of it, and the version label is where that
must be stated.

The PDF path never decodes: the transport returns the bytes, and the sandboxed extractor reads
them. It is untouched by this wave.

## 3. The standards relied on

- **WHATWG Encoding Standard.** "Get an encoding" trims ASCII whitespace and matches labels
  ASCII case-insensitively, so `ISO-8859-1`, `latin1` and `iso_8859-1` all name windows-1252.
  Its "decode" algorithm lets a byte-order mark override the encoding it was given. In `fatal`
  mode a decoder returns an error rather than inserting U+FFFD. The `replacement` encoding (the
  labels for ISO-2022-KR, HZ-GB-2312 and others) and `x-user-defined` exist to neutralise or
  pass through content, not to read it.
- **HTML Standard, determining the character encoding.** BOM sniffing first; then the transport
  layer's encoding, "if … supported"; then an optional prescan of the byte stream, which user
  agents "are encouraged to only" run over "the first 1024 bytes", and in which a declared UTF-16
  becomes UTF-8 and `x-user-defined` becomes windows-1252; then tentative, implementation-defined
  defaults and optional autodetection.
- **XML media types (RFC 7303 §3.2) and XML 1.0 §4.3.3.** "A BOM … is authoritative if it is
  present"; otherwise "the charset parameter is authoritative if it is present"; otherwise the
  encoding declaration; otherwise UTF-8. XML makes bytes that are illegal in the determined
  encoding a fatal error.

## 4. The policy

One function, `decodeTextBody(bytes, contentType)`, applied by the transport to every text body.
It decides by media type, never by content statistics.

| Step | HTML (`text/html`)                        | XML (`application/xml`, `text/xml`, `application/xhtml+xml`) | Plain text     |
| ---- | ----------------------------------------- | ------------------------------------------------------------ | -------------- |
| 1    | BOM                                       | BOM                                                          | BOM            |
| 2    | HTTP `charset`                            | HTTP `charset`                                               | HTTP `charset` |
| 3    | `<meta>` prescan of the first 1,024 bytes | the XML declaration's `encoding`                             | —              |
| 4    | UTF-8                                     | UTF-8                                                        | UTF-8          |

- **Labels** are resolved by the runtime's own WHATWG label table (`TextDecoder`), so an alias
  is canonicalised exactly as the standard says.
- **Supported** is every encoding that table resolves to except `replacement` and
  `x-user-defined`; XML is further limited to UTF-8 and UTF-16, the two encodings every XML
  processor must read.
- **Decoding is fatal.** Bytes that are not legal in the determined encoding are a decoding
  failure. A literal U+FFFD encoded correctly still decodes as U+FFFD; only a decoder-introduced
  one is refused.
- **A failure is an observation, not evidence.** The transport reports `decode` with a reason —
  malformed in a named encoding, or an unsupported label — which classifies as
  `malformed-response`. That outcome has no fingerprint, cannot be accepted as a baseline, and
  cannot renew a lease.
- **The effective encoding is recorded** with the observation's version (section 5).

### Deliberate restrictions relative to a browser

- **No autodetection and no locale default.** A browser may fall back to windows-1252 for an
  undeclared page that is not valid UTF-8; this policy refuses it instead. A guess is not evidence.
- **An unsupported declaration is a failure, not a fall-through.** The HTML Standard skips an
  unsupported transport encoding and carries on; this policy reports it, because the alternative
  is silently reading a page in an encoding its publisher did not name.
- **The prescan is the only in-document step.** A `<meta>` declaration after the first 1,024
  bytes, which a browser can act on by re-parsing, is not read.
- **A conflict follows the standard's precedence.** When the header and the document disagree,
  the header wins for HTML and XML, as it does in a browser — a reader sees what the header says.

## 5. Versioning and comparison

The obvious change — a new normalizer version for everything — would make every one of the
roughly 230 HTML baselines incomparable on the next run, although almost none of their text
changes. The decision is narrower and states its invariant:

- **When the effective encoding is UTF-8 and decoding succeeds, the version is unchanged.** For
  any byte sequence that fatal UTF-8 decoding accepts, the old non-fatal decoder produced the
  identical string. The fingerprint, and so the comparison with every existing baseline, is
  exactly what it was. The cases where the two differ — malformed input — now produce no
  fingerprint at all, so the old label is never attached to text the old pipeline would not have
  produced.
- **When the effective encoding is anything else, the version names it**: `html-text-2+windows-1252`.
  Observations under that label are incomparable with any baseline made under `html-text-2`,
  which is exactly true — the same bytes now produce different text — and with an observation
  under a different encoding, which is also true. The label is set by the decoding path, never by
  what the text turned out to contain, so a later edit can never flip it.
- **The provision model** follows the same rule with its own label.

## 6. What this does to accepted evidence

Every source whose effective encoding is not UTF-8 moves to a new version and stops being
comparable with its baseline. Each must be read again and accepted individually (Wave 149); until
then its comparison reports `not-comparable` and it cannot renew a lease. A source whose bytes are
not valid UTF-8 and that declares nothing becomes a decoding failure. Every UTF-8 source keeps its
version, its fingerprint and its comparison. The inventory in Wave 149 records which is which,
from the real transport after the change.

---

## 7. Implementation and measured result

- `src/monitoring/decode.ts` holds the policy as pure functions: BOM sniffing, the `charset`
  parameter, the HTML prescan (comments skipped, attributes stepped over so a quoted `>` cannot
  end a tag, only the first 1,024 bytes), the XML declaration, label resolution through the
  runtime's WHATWG table, fatal decoding, and `processingVersion`.
- `scripts/monitoring/fetch.mjs` reads every body as bytes under the existing ceiling — so a
  character split across network chunks is decoded whole, and a decompression bomb is still
  refused before any decoder runs — and decodes text once, after the read. A body in a media type
  outside HTML, XML and plain text is not decoded at all. Redirects, address checks, timeouts,
  cancellation and the PDF byte path are unchanged; the PDF test still compares bytes exactly.
- `src/monitoring/observe.ts` reports a decoding failure as `malformed-response` with its reason,
  and stamps the HTML and provision fingerprints with the encoding-aware version.

**Tests.** 39 unit cases on synthetic bytes (accented European text, Belgian- and German-style
legacy pages, aliases, BOM over header, header over `<meta>`, missing declarations, malformed
sequences, unsupported labels, the prescan's edge cases, the XML path, a literal versus an
invented U+FFFD, and the UTF-8 invariant over 3,000 seeded byte sequences) and 17 integration
cases through the real transport and a loopback server. Run against the transport as it was
before this wave, 11 of the 17 integration cases fail.

**The corrected transport, on every monitored text source** (2026-10-10, same day as section 1):

| Effective encoding and where it came from | Sources |
| ----------------------------------------- | ------: |
| UTF-8 from the HTTP header                |     190 |
| UTF-8 from the document's `<meta>`        |      17 |
| UTF-8 from a byte-order mark              |       8 |
| UTF-8 by default, nothing declared        |       6 |
| windows-1252 from the HTTP header         |       2 |
| windows-1252 from the document's `<meta>` |       8 |
| Not decoded: availability-only            |       5 |
| Not decoded: did not answer               |      10 |

No source failed to decode, and no decoded body contains U+FFFD. The eight byte-order-mark pages
are all on the Austrian interior ministry's site; the old decoder removed the same mark, so their
text is unchanged. The ten windows-1252 sources — two Justel texts and eight German federal
statutes — are the whole of the version change, and Wave 149 migrates them one at a time.
