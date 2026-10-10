/* Test-only extractor child: dies without answering. */
for await (const chunk of process.stdin) void chunk;
process.exit(70);
