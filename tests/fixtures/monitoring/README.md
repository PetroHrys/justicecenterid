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
