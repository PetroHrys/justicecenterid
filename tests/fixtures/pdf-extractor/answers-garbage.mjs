/* Test-only extractor child: answers with something that is not a result. */
import { writeSync } from 'node:fs';
for await (const chunk of process.stdin) void chunk;
writeSync(3, '{"outcome":"text-extracted","pageTexts":"not an array"}');
process.exit(0);
