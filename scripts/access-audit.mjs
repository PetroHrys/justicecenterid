/**
 * Access audit — who declines us, what it costs, and what has not been recorded.
 *
 *   node scripts/access-audit.mjs
 *   node scripts/access-audit.mjs --json
 *
 * ---------------------------------------------------------------------------
 * WHAT IT FAILS ON, AND WHAT IT ONLY REPORTS
 * ---------------------------------------------------------------------------
 * It FAILS on a record that is false rather than incomplete: a source claiming
 * `content-confirmed` by an `automated` route on a host this repository documents as refusing
 * automated requests. That combination cannot have happened, whatever the date says.
 *
 * It REPORTS, without failing, the count of sources whose retrieval route is unrecorded. That
 * number cannot be reconstructed for records written before the field existed, and guessing it
 * would be worse than not knowing. A test bounds it so it can shrink and cannot grow.
 *
 * It never fetches anything. No deterministic check on this platform requires live internet.
 */
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register(new URL('./ts-resolve-hook.mjs', import.meta.url), pathToFileURL('./'));

const { SOURCES } = await import('../src/content/sources.ts');
const { KNOWN_ACCESS_LIMITATIONS, CLIENT_RENDERED_HOSTS } =
  await import('../src/monitoring/policy.ts');
const { BLOCKED_READINGS } = await import('../src/content/blocked-readings.ts');

const asJson = process.argv.includes('--json');

const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

const limited = (url) =>
  KNOWN_ACCESS_LIMITATIONS.find((entry) => hostOf(url).endsWith(entry.host));

const onLimitedHost = SOURCES.filter((source) => source.url && limited(source.url));

const impossible = onLimitedHost.filter(
  (source) =>
    source.verificationMethod === 'content-confirmed' && source.retrievalRoute === 'automated',
);

const unrecorded = SOURCES.filter(
  (source) => source.url && (source.retrievalRoute ?? 'unrecorded') === 'unrecorded',
);

const unrecordedOnLimited = onLimitedHost.filter(
  (source) => (source.retrievalRoute ?? 'unrecorded') === 'unrecorded',
);

if (asJson) {
  console.log(
    JSON.stringify(
      {
        limitedHosts: KNOWN_ACCESS_LIMITATIONS.map((entry) => entry.host),
        clientRenderedHosts: CLIENT_RENDERED_HOSTS.map((entry) => entry.host),
        blockedReadings: BLOCKED_READINGS.length,
        sourcesOnLimitedHosts: onLimitedHost.length,
        unrecordedRoute: unrecorded.length,
        unrecordedOnLimitedHosts: unrecordedOnLimited.length,
        impossible: impossible.map((source) => source.id),
      },
      null,
      2,
    ),
  );
} else {
  console.log('Access audit');
  console.log('');
  console.log(`  hosts declining automation:     ${KNOWN_ACCESS_LIMITATIONS.length}`);
  console.log(`  hosts serving a shell:          ${CLIENT_RENDERED_HOSTS.length}`);
  console.log(`  blocked readings registered:    ${BLOCKED_READINGS.length}`);
  console.log('');
  console.log(`  sources on a declining host:    ${onLimitedHost.length}`);
  console.log(`    of those, route unrecorded:   ${unrecordedOnLimited.length}`);
  console.log(`  sources with no route recorded: ${unrecorded.length} of ${SOURCES.length}`);
  console.log('');
  console.log('A blocked reading is a wall, never a failed guess. A 404 on a path this');
  console.log(
    'repository guessed is work that has not been done, and belongs nowhere near here.',
  );
}

if (impossible.length > 0) {
  console.error('');
  console.error(
    `✖ ${impossible.length} source(s) claim an automated read of a host that refuses automated requests:`,
  );
  for (const source of impossible) console.error(`  ${source.id} — ${hostOf(source.url)}`);
  process.exit(1);
}
