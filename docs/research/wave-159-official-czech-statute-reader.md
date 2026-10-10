# Wave 159 — reading official Czech statutes from e-Sbírka's own document service

> **Correction, Wave 160 (2026-10-10).** The shapes in §§ 2–4 below were inferred, and two were
> wrong. Real histories list **eight** kinds of version, not three. A real fragment's own address
> is the edition **plus an anchor** (`…/2026-01-01#par_1-odst_2`), not the edition alone. On first
> contact with the live service, the reader as built here refused every real response. These were
> code defects. They are fixed under processing version `statute-fragments-2`, and
> `wave-160-official-czech-statute-monitoring.md` § 1 records the fix. The text below is left as
> it was written.

The Czech forensics and border pages cite statutes read through the official Collection of Laws,
e-Sbírka (Waves 151 and 154). Its pages are assembled in the browser, and the text arrives as JSON
from a document service on the same host. The monitor reads HTML, PDF and legislation.gov.uk XML. It
does not read this. This record fixes the model **before** the code.

It is a reader for **these documents**, not a JSON mode. A generic "fingerprint any JSON" mode would
hash whatever a server returned, including fields that mean nothing, and it would hash them in
whatever order they arrived. This reader validates and keeps only what the statute says.

---

## 1. Provenance of the endpoints

e-Sbírka's own front end is configured with `dasexApiCacheBasePath = https://e-sbirka.{domain}/sbr-cache`
(its `assets/configs/env.js`). Its generated client calls the paths below. All of them are on
`e-sbirka.gov.cz`, which is also the host of every citation. They answer without credentials and
were read on 2026-10-10.

| Request             | Path (`{v}` = URL-encoded version, `{a}` = URL-encoded act)  | Response                                                                                      |
| ------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Version detail      | `/sbr-cache/dokumenty-sbirky/{v}`                            | `staleUrl`, `typZneni`, `datumUcinnostiZneniOd/Do`, `zkracenaCitace`, `uplnaCitace`, `novely` |
| Version history     | `/sbr-cache/dokumenty-sbirky/{a}/historie`                   | `historie[]`: every version, newest first, with `staleUrl`, `typZneni`, dates, `cisloZneni`   |
| Fragments, page _n_ | `/sbr-cache/dokumenty-sbirky/{v}/fragmenty?cisloStranky={n}` | `seznam[]` of up to 1,000 fragments, and `pocetStranek`                                       |

**Narrower routes were looked for and do not exist.**

- The fragment endpoint's `odkazId` parameter takes a numeric fragment id and returns the same pages.
- The "selected provisions" endpoint takes no provision parameter.
- The table of contents gives fragment ids, but no text.

A provision is therefore selected from the version's full fragment pages.

## 2. Identity

| Identity        | Where it comes from                                                                         | Checked                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Act             | `/sb/{year}/{number}`, from the observation address                                         | the detail's `zkracenaCitace` names that act; every fragment ELI is that act's            |
| Version         | `/sb/{year}/{number}/{date}`: the **fixed edition** the record cites, pinned in the address | the detail's `staleUrl` equals it; every fragment's `staleUrl` equals it                  |
| Provision       | the record's `provisions` (e.g. `par_88`)                                                   | at least one fragment whose ELI has that path segment exactly (`par_88`, never `par_88a`) |
| Statutory order | the order the service serves fragments in                                                   | kept exactly; never sorted                                                                |

**Only these fields are read.** The JSON's property order, and every other field, cannot change
the evidence. That covers flags, links, ids and the error timestamp.

## 3. Evidence versus currency

The two are separate, as they are for UK provisions:

- **Evidence.** The selected fragments' text, in served order, each prefixed by its ELI path within
  the document. It is fingerprinted under `statute-fragments-1`, with the act, version and selectors.
- **Currency.** The version chain from the history: which version is in force (`AKTUALNI`), and which
  are listed as future (`BUDOUCI`), with their dates. It is a separate digest.

**This is fixed-edition monitoring, not current-law monitoring.** An unchanged fingerprint says the
cited edition's text is unchanged. It cannot say the edition is still the law. That question belongs
to the currency digest:

- **A new version comes into force.** The pinned edition becomes `MINULE` and a new `AKTUALNI`
  appears, so the digest changes. The run reports `currency-changed`, not `content-differs`, and a
  person decides whether to move the citation.
- **A further future version is listed.** The digest changes the same way.
- **The lease cannot renew while the currency is unreviewed.** The existing rule refuses renewal
  when the digest differs.

**Prospective text is never presented as operative.**

- **The pinned edition is listed as future (`BUDOUCI`).** The observation fails as
  `evidence-scope-missing`, with diagnostic `esbirka:prospective-edition`.
- **A selected fragment is marked not in force (`jeUcinny: false`).** The observation fails with
  `esbirka:provision-not-in-force`.

## 4. Supported shapes and failure behaviour

**What must hold before evidence is produced:**

- every response is HTTP 200 and `application/json`, decoded as strict UTF-8;
- the history is an object with an array `historie`;
- each fragment page is an object with an array `seznam` and an integer `pocetStranek`;
- each fragment has a numeric `id`, a string `eli` under the pinned version, and its `staleUrl`;
- every page reports the same `pocetStranek`.

Anything else is `extraction-failed` with an `esbirka:` diagnostic and **no fingerprint**. That
includes:

- a malformed body;
- a missing page;
- a page from another version;
- a duplicated fragment id;
- an unsupported shape.

A transport failure keeps the transport's own outcome, as it does for HTML. None of these can renew
a lease.

**The processing version is `statute-fragments-1`.** Any change to what is read or how it is joined
must bump it.

## 5. Bounds

| Bound                    | Value                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Hosts and paths          | `https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/` only; URLs inside payloads are never followed                   |
| Requests per observation | 2 + pages, at most 10                                                                                                 |
| Fragment pages           | at most 8                                                                                                             |
| Fragments                | at most 8,000                                                                                                         |
| Bytes per response       | at most 4 MiB, tighter than the monitor's general 8 MiB; the largest measured page was 2.4 MB, for the veterinary act |
| Traversal                | `JSON.parse` of a bounded body, then only the named fields, with no recursion over arbitrary structure                |
| Fragment markup          | tags removed and five entities decoded; never evaluated                                                               |
| Time                     | the transport's per-request timeout, and an overall deadline for the observation                                      |

The existing URL safety checks, redirect limits and address checks apply to every request, because
every request goes through the same transport.

## 6. What this does not do

- **It does not prove that a law is current.** It says whether the cited edition is still the
  version in force, and whether a successor is listed.
- **It does not read any other JSON service.**
- **It does not replace the citation.** Readers are still sent to the e-Sbírka page for the version.
- **It keeps processing details off the reader's page.** Readers see the edition, its effective
  dates and the authoritative source.
