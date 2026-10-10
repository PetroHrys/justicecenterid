/* Test-only extractor child: writes far more than a legitimate answer could be. */
import { writeSync } from 'node:fs';
for await (const chunk of process.stdin) void chunk;
const block = 'x'.repeat(1024 * 1024);
for (let i = 0; i < 64; i += 1) writeSync(3, block);
process.exit(0);
