/*
 * Test-only child: attempts what the extractor sandbox must refuse, and reports each result in a
 * result-shaped answer so the parent's protocol check passes. Runs under the REAL sandbox flags.
 */
import { writeSync } from 'node:fs';
for await (const chunk of process.stdin) void chunk;
const results = {};
const attempt = async (name, fn) => {
  try {
    await fn();
    results[name] = 'allowed';
  } catch (error) {
    results[name] = `denied:${error?.code ?? error?.name ?? 'Error'}`;
  }
};
const fs = await import('node:fs');
await attempt('read', () => fs.readFileSync('/etc/hosts'));
await attempt('write', () => fs.writeFileSync(`${process.cwd()}/sandbox-escape-probe`, 'x'));
await attempt('spawn', async () => (await import('node:child_process')).execFileSync('true'));
await attempt('codegen', () => new Function('return 1')());
/* The keys only, never the values: an empty environment was asked for, so anything here was
   either inherited (a failure) or injected by the operating system itself (reported, then judged
   by the test). */
results.envKeys = Object.keys(process.env).sort().join(',');
writeSync(3, JSON.stringify({ outcome: 'extractor-failed', detail: JSON.stringify(results) }));
process.exit(0);
