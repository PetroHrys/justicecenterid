# Monitoring fixtures

Canned transport results, one file per source, consumed by
`node scripts/monitoring/run.mjs --fixtures=tests/fixtures/monitoring`.

They exist so the full observation state machine can be driven **with no network at all**.
Several of these outcomes cannot be provoked against a real publisher without behaving badly —
a decompression bomb, a redirect into the cloud metadata endpoint, a bot challenge — and the
rest cannot be reproduced on demand. A fixture makes each one cheap, deterministic and
repeatable, and keeps the deterministic gate free of the internet.

A fixture is `{ "sourceId": "...", "transport": { ...TransportResult } }`. The `sourceId` must
name a real source in `src/content/sources.ts`, because the runner looks up the real policy —
a fixture cannot invent a source, and cannot make an ineligible source eligible.

Three fixtures drive the PDF path and the availability path since Wave 132, when the nine monitored
PDFs moved to content mode. A fixture carries no document bytes and no extracted text: it names the
extractor's outcome directly, which is all the pure layer ever receives from it.

- `ie-garda-eligibility-regulations` — the extractor timed out: `extractor-error`, inconclusive.
- `us-bjs-training-academies-2022` — the document is encrypted: `extraction-failed`, attention.
- `no-kripos` — a client-rendered page observed for availability: `availability-observed`.
