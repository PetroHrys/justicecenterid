/**
 * Source freshness audit — the maintenance command.
 *
 * It was called the RECRUITMENT freshness audit, because that is the corpus it was built for.
 * The name outlived the truth: the queue it printed had long since covered every classified
 * source on the platform, and — worse — its denominator was the classified sources alone, so a
 * source with no volatility could never appear in it. 349 of 544 sources were in that position,
 * and the command reported a clean queue throughout. The denominator is now the whole corpus and
 * the name says what it audits.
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

const { reviewQueue, FRESHNESS_WINDOW_DAYS, UNCLASSIFIED_SOURCES } =
  await import('../src/content/freshness.ts');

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

/*
 * An unclassified source is a defect of the same kind, and for a while it was an invisible one.
 * A source with no volatility has no window, so it has no schedule, so nobody will ever be told
 * to read it again — and because the old queue filtered it out before assessing it, nothing said
 * so. It fails the command for the same reason a missing date does: it is wrong today and would
 * be wrong on any as-of date.
 */
const unclassified = UNCLASSIFIED_SOURCES;

if (asJson) {
  console.log(
    JSON.stringify(
      {
        asOf,
        windows: FRESHNESS_WINDOW_DAYS,
        sources: queue.length,
        unclassified: unclassified.length,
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
  console.log(`Source freshness, as of ${asOf} (UTC)`);
  console.log(
    `Windows: campaign ${FRESHNESS_WINDOW_DAYS.campaign}d · procedural ${FRESHNESS_WINDOW_DAYS.procedural}d · structural ${FRESHNESS_WINDOW_DAYS.structural}d · fixed: no schedule`,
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
  console.log(
    `coverage: ${queue.length - unclassified.length} of ${queue.length} sources classified`,
  );
  console.log('');
  console.log('This is a queue, not a failure. Re-verifying a fact means reading the source.');
}

if (unclassified.length > 0) {
  console.error('');
  console.error(
    `✖ ${unclassified.length} source record(s) carry no volatility, so nothing will ever schedule them:`,
  );
  for (const s of unclassified.slice(0, 20)) console.error(`  ${s.id}`);
  if (unclassified.length > 20) console.error(`  … and ${unclassified.length - 20} more`);
}

if (dataErrors.length > 0) {
  console.error('');
  console.error(`✖ ${dataErrors.length} source record(s) carry a date defect:`);
  for (const e of dataErrors) console.error(`  ${e.source.id}: ${e.assessment.reason}`);
}

if (dataErrors.length > 0 || unclassified.length > 0) process.exit(1);
