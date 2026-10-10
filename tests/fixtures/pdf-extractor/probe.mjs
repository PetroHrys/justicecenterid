/*
 * Test-only extractor child, started THROUGH extractPdf — so it runs under exactly the flags,
 * environment and stdio the real extractor gets. It attempts what the sandbox must refuse and
 * reports a compact verdict in a result-shaped answer (the parent keeps at most 48 characters of
 * `detail`, so each attempt is one letter: D for denied, A for allowed).
 */
import { writeSync } from 'node:fs';
for await (const chunk of process.stdin) void chunk;
const verdict = async (fn) => {
  try {
    await fn();
    return 'A';
  } catch {
    return 'D';
  }
};
const fs = await import('node:fs');
const read = await verdict(() => fs.readFileSync('/etc/hosts'));
const write = await verdict(() =>
  fs.writeFileSync(`${process.cwd()}/sandbox-escape-probe`, 'x'),
);
const spawn = await verdict(async () =>
  (await import('node:child_process')).execFileSync('true'),
);
const codegen = await verdict(() => new Function('return 1')());
/* Keys only, never values. macOS adds __CF_USER_TEXT_ENCODING to every process; that is not inheritance. */
const inherited = Object.keys(process.env).filter(
  (key) => key !== '__CF_USER_TEXT_ENCODING',
).length;
writeSync(
  3,
  JSON.stringify({
    outcome: 'extractor-failed',
    detail: `read:${read} write:${write} spawn:${spawn} codegen:${codegen} env:${inherited}`,
  }),
);
process.exit(0);
