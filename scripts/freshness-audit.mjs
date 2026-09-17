/**
 * Recruitment freshness audit — the maintenance command.
 *
 *   node scripts/freshness-audit.mjs                    # as of today, UTC
 *   node scripts/freshness-audit.mjs --as-of=2027-01-15 # as of an explicit date
 *   node scripts/freshness-audit.mjs --tier=overdue     # only one tier
 *   node scripts/freshness-audit.mjs --json
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A COMMAND AND NOT A TEST
 * ---------------------------------------------------------------------------
 * A freshness assertion inside the test suite fails when the clock moves, not when the commit
 * changes. That trains a team to ignore a red branch, which costs more than stale data does.
 *
 * So the split is absolute: `reviewPriority()` in src/content/freshness.ts is pure and is
 * tested against frozen dates; this script reads the clock, prints a queue, and is not part of
 * the gate. It exits 0 unless something is a DATA error — a source classified as volatile with
 * no verification date, or a verification date in the future — because those are wrong today
 * and would be wrong on any as-of date.
 *
 * It never mutates content. Re-verifying a fact means a person reading the source.
 */
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register(new URL('./ts-resolve-hook.mjs', import.meta.url), pathToFileURL('./'));

const { reviewQueue, FRESHNESS_WINDOW_DAYS } = await import('../src/content/freshness.ts');

const args = process.argv.slice(2);
const arg = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];

const asOf = arg('as-of') ?? new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) {
  console.error(`✖ --as-of must be YYYY-MM-DD, got "${asOf}"`);
  process.exit(2);
}
const onlyTier = arg('tier');
const asJson = args.includes('--json');

const queue = reviewQueue(asOf).filter((e) => !onlyTier || e.assessment.tier === onlyTier);

/*
 * A data error is distinct from staleness. Staleness is expected and is what the queue is for;
 * a missing or future verification date is a defect in the record itself, and is the only
 * thing this command fails on.
 */
const dataErrors = queue.filter(
  (e) =>
    e.assessment.reason === 'no verification date' ||
    e.assessment.reason === 'verification date is in the future',
);

if (asJson) {
  console.log(
    JSON.stringify(
      {
        asOf,
        windows: FRESHNESS_WINDOW_DAYS,
        classified: queue.length,
        entries: queue.map((e) => ({
          id: e.source.id,
          url: e.source.url,
          volatility: e.source.volatility,
          health: e.source.health,
          verifiedOn: e.source.verifiedOn,
          accessedOn: e.source.accessedOn,
          campaignAnchor: e.source.campaignAnchor,
          ...e.assessment,
        })),
      },
      null,
      2,
    ),
  );
} else {
  console.log(`Recruitment freshness, as of ${asOf} (UTC)`);
  console.log(
    `Windows: campaign ${FRESHNESS_WINDOW_DAYS.campaign}d · procedural ${FRESHNESS_WINDOW_DAYS.procedural}d · structural ${FRESHNESS_WINDOW_DAYS.structural}d`,
  );
  console.log('');

  const counts = {};
  for (const e of queue) counts[e.assessment.tier] = (counts[e.assessment.tier] ?? 0) + 1;

  for (const e of queue) {
    const pad = (s, n) => String(s).padEnd(n);
    console.log(
      `${pad(e.assessment.tier.toUpperCase(), 12)} ${pad(e.source.volatility, 11)} ${pad(
        `${e.assessment.ageDays}d`,
        6,
      )} ${pad(e.source.id, 38)} ${e.assessment.reason}`,
    );
    if (e.source.campaignAnchor) {
      console.log(`${' '.repeat(13)}anchored to: ${e.source.campaignAnchor}`);
    }
  }

  console.log('');
  console.log(
    Object.entries(counts)
      .map(([tier, n]) => `${tier}: ${n}`)
      .join(' · ') || 'nothing classified',
  );
  console.log('');
  console.log('This is a queue, not a failure. Re-verifying a fact means reading the source.');
}

if (dataErrors.length > 0) {
  console.error('');
  console.error(`✖ ${dataErrors.length} source record(s) carry a date defect:`);
  for (const e of dataErrors) console.error(`  ${e.source.id}: ${e.assessment.reason}`);
  process.exit(1);
}
