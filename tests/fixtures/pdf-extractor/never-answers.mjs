/* Test-only extractor child: reads its input and then never answers. Proves the parent kills. */
for await (const chunk of process.stdin) void chunk;
setInterval(() => {}, 1_000);
