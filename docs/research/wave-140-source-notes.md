# Wave 140 — what a source note tells a reader

A source note is read by a member of the public deciding how far to trust a citation. Wave 132
found that some notes instead described how the platform had handled a file — "fetched as a PDF
and text-extracted", "read directly as a PDF after the summariser could not decode it". It cleaned
the nine notes it was migrating and left a ceiling: 21 other notes still did this. This wave
rewrote those 21. A reading of every exported page then found the same leak in two further
places, and those were rewritten too.

The rule applied to every passage:

- **Removed:** how a file was parsed, which tool decoded it, which request headers were tried, what a
  firewall did to a robot, "this session", and the platform's own working passes.
- **Kept:** the edition and its date, whether a translation is official, which text is
  authoritative, that a copy is held by someone other than the publisher, that an official host
  refused and what was read instead, what was never read, and that a draft was not used.

No source's URL, `verifiedOn`, `accessedOn`, `evidenceScope`, `retrievalRoute`, monitoring
membership or accepted baseline changed. The diff touches `note:` lines and reader prose only.

---

## 1. The 21 notes Wave 132 left

| Source                                | Removed                                                                                                                             | Kept for the reader                                                                                                                                                           |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `iccpr`                               | "text-extracted locally"; "timed out repeatedly this session and was not re-read"; "exhaustive search" of the text                  | The Article 4 material was read from the OHCHR's copy, not the Treaty Series copy linked, and nothing rests on the latter                                                     |
| `mandela-rules`                       | "read from the primary UNODC PDF, text-extracted locally"                                                                           | Read from the UNODC's published text                                                                                                                                          |
| `coe-space-i-2024`                    | "Figures extracted directly from the report PDF"; "column reading validated"                                                        | Figures are as printed in the report's tables                                                                                                                                 |
| `nl-constitution`                     | "fetched as a government.nl PDF and text-extracted"; "article by article"                                                           | Official English translation; the Dutch text is authoritative                                                                                                                 |
| `be-constitution`                     | "fetched as the House of Representatives PDF and text-extracted"                                                                    | Official English translation of the coordinated Constitution                                                                                                                  |
| `dk-rigsrevisionen-prisons`           | "fetched as a PDF and text-extracted"                                                                                               | —                                                                                                                                                                             |
| `no-prosecution`                      | "fetched as a PDF"; "in the verification pass"                                                                                      | The principles were corroborated against other sources, including the Norwegian Bar Association                                                                               |
| `se-constitution`                     | "fetched as the … PDF and text-extracted (confirmed by me and in the verification pass)"                                            | The Riksdag's official English edition, which carries no Swedish wording                                                                                                      |
| `fi-constitution`                     | "fetched as a PDF and text-extracted (confirmed by me and in the verification pass)"                                                | Ministry of Justice official English translation                                                                                                                              |
| `fi-autonomy-act`                     | "fetched as a PDF and text-extracted, confirmed verbatim in both the research and verification passes"                              | Ministry of Justice English translation                                                                                                                                       |
| `it-constitution`                     | "fetched as a PDF and text-extracted"; the passes; "the Senate's English PDF was bot-walled, so this Court edition was substituted" | The Constitutional Court's official English translation, October 2023 edition                                                                                                 |
| `pt-constitution`                     | "fetched as a PDF and text-extracted, confirmed verbatim in both passes"                                                            | Seventh revision (Constitutional Law 1/2005); read alongside the Portuguese text                                                                                              |
| `pt-cpp`                              | "fetched as a PDF and text-extracted"                                                                                               | A consolidated text                                                                                                                                                           |
| `cz-constitution`                     | "fetched as a PDF and text-extracted"                                                                                               | Act No. 1/1993 Coll., as amended to Act No. 98/2013                                                                                                                           |
| `cz-listina`                          | "Fetched as a PDF … and text-extracted, article by article"                                                                         | The Constitutional Court's English translation; the Czech text is authoritative                                                                                               |
| `cz-ec-rol-2024`                      | "fetched as a PDF and text-extracted"                                                                                               | —                                                                                                                                                                             |
| `gr-constitution`                     | "fetched as a PDF and text-extracted"; "re-confirmed by hand at authoring time"                                                     | UNOFFICIAL translation; the Parliament's official English text returned HTTP 403 and was not read; cross-checked against e-Justice; the Greek text is authoritative           |
| `nz-constitution-act`                 | "fetched as a PDF"; "behind an AWS WAF JavaScript challenge"; "text-extracted"; "re-confirmed verbatim in two passes"               | The copy is held by the UN FAO's FAOLEX because the official site refuses automated requests; a copy held elsewhere does not establish whether the Act has been amended since |
| `in-constitution`                     | "fetched and text-extracted"; "re-confirmed verbatim in two independent passes"                                                     | The Ministry of Law and Justice text "As on 1st May, 2024"                                                                                                                    |
| `nist-ir-8351-dna-mixtures`           | "retrieved as the primary PDF from the NIST publications server and text-extracted locally"; "was fetched first"                    | The FINAL report; the June 2021 draft is NOT used                                                                                                                             |
| `us-bjs-local-police-technology-2020` | "Read directly as a PDF after the summariser could not decode it"                                                                   | —                                                                                                                                                                             |

The NZ note gained one sentence: the currency limit that was implicit in "mirror" is now stated in
words a reader can act on. No note gained a factual claim about its document.

## 2. Seventeen further notes with retrieval markers

Wave 132's pattern looked for parsing words only. A wider pattern — "this session", "user-agent",
"WAF", "search retrieval", "bot-walled", "every fetch method", "re-fetched in verification" —
found these:

| Source                                                                                 | Was                                                                         | Now                                                                                                                           |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `us-18usc-2703-stored-communications`, `us-18usc-3127-pen-register`                    | "unreachable in this session"                                               | "unreachable when the text was read" (the timeout and HTTP 502 stay)                                                          |
| `ie-courts-service`, `ie-gov-pscsa-2024`, `ie-citizensinfo-scc`, `ie-citizensinfo-gfa` | "obtained by search retrieval … (WAF-blocked to direct fetch)"              | read through a web search service's copy of the page rather than directly, because the site refuses direct automated requests |
| `ie-garda-act-2005`                                                                    | "described the content as obtained by search retrieval"                     | "… as read through a web search service's copy of the page"                                                                   |
| `jp-courts-judicial-system`                                                            | "obtained by search retrieval … (courts.go.jp truncates automated fetches)" | read through a search copy rather than directly, because the site returns incomplete pages to automated requests              |
| `au-afp-act`, `au-hcourt`, `au-cdpp`                                                   | "obtained by search retrieval"; "blocks automated fetching"                 | read through a web search service's copy; "refuses automated requests"                                                        |
| `pl-cjeu-c204-21`, `kr-koreaherald-prosecution-2025`, `fr-cc-etats-exception`          | "bot-walled" / "bot-walls"; "re-fetched in verification"                    | "refused automated requests" / "refuses automated requests"                                                                   |
| `gr-state-dept-2022`                                                                   | "HTTP 403 to every fetch method"                                            | "HTTP 403 to automated requests"                                                                                              |
| `echr-convention`                                                                      | "… and to a direct request with a browser user-agent"                       | "HTTP 403 to an automated request, and IT WAS NEVER READ" (unchanged limitation)                                              |
| `coe-cybercrime-convention`                                                            | "to automated requests in this session"                                     | "to automated requests"                                                                                                       |

The search-copy provenance stays because it matters: those facts were not read on the publisher's
own live page, so their currency is as uncertain as the copy's.

## 3. Thirty-five passages of page prose

The exported-output check (below) found the same wording outside source notes: in the "how this
was researched" blocks of eighteen country dossiers, their uncertainty lines, the Greek
policing-structure note and the Korean scheduled change. "Fetched as … PDF and text-extracted"
became "read in the official English translation"; "bot-walled", "WAF-walled" and "every fetch
method" became "refused automated requests"; "search retrieval" became "read from a search-engine
copy of the official page"; the Brazilian block's request-header detail was dropped and the fact
that the texts were read in full on the official site kept. Every access refusal, every unread
body, every unofficial translation and every secondary-source attribution in those passages
remains.

## 4. What was deliberately not changed

- **HTTP status codes in access notes.** "returned HTTP 403" is this corpus's established way of
  telling a reader that a host refused and what follows from it; several tests require that the
  corpus can still say so. It names an outcome, not a method.
- **Verification attestations** — "confirmed verbatim in two independent passes", "re-confirmed by
  hand", "in the verification pass" — remain in about thirty notes. They describe how a claim was
  checked, not how a file was retrieved or parsed, so they fall outside this wave's target. Whether
  a reader gains anything from them is a fair question for a later wave; rewriting them here would
  have meant judging each attestation's value one by one under a heading that did not cover it.
- **"PDF" as a format and "fetched" as an ordinary verb**, where nothing else in the sentence is
  mechanics: the brief is explicit that a limitation is not removed merely because it names a file
  format or a publisher interface.

## 5. The guards

- `tests/monitoring/wave132-pdf-migration.test.ts` — the ceiling of notes describing parsing
  mechanics falls from 21 to 0.
- `tests/content/wave140-source-notes.test.ts` — the wider pattern, against every note in the data
  and against every exported HTML file and serialised payload in `out/` (`robots.txt` excepted:
  its `User-Agent:` lines are directive syntax). A second group holds fifteen reader facts in
  place, so the first group cannot be satisfied by deleting the honesty next to the mechanics.
  Run against the content before this wave, the data check, the exported-output check and the
  Wave 132 ceiling all fail.

Exported leaks of this vocabulary: before, in pages for at least 18 countries, one comparison and
the source registers; after, zero.
