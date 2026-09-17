/**
 * A minimal Node module-resolution hook so build tooling can import the TypeScript content
 * registry directly.
 *
 * Node 22.6+ strips TypeScript types natively, so `import('../src/content/public-routes.ts')`
 * executes — but Node's ESM resolver requires explicit file extensions, while the application
 * (bundled by Turbopack) imports extensionlessly. This hook bridges that one gap by trying
 * `.ts` and `/index.ts` for relative specifiers that have no extension.
 *
 * The alternative was to add `.ts` to every relative import across the content layer purely to
 * satisfy a validation script, which would have let tooling dictate application style. This
 * keeps the cost in the tooling, where it belongs.
 *
 * Deliberately narrow: only relative specifiers, only when the file actually exists, and it
 * defers to the default resolver in every other case.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HAS_EXTENSION = /\.[cm]?[jt]sx?$|\.json$/;

/**
 * The `@/` alias, resolved to `src/`.
 *
 * Added when a publication-safety audit script needed `src/lib/publication.ts`, which imports
 * `@/content/sources` the way every module under `src/` does. Without this the script could
 * only have worked by duplicating what that module does — two copies of the rule that decides
 * whether a claim is publishable, which is exactly the thing not to have two of.
 *
 * Mirrors the alias in `vitest.config.ts` and `tsconfig.json`, so a script, a test and the
 * application all resolve the same file.
 */
function resolveAlias(specifier) {
  if (!specifier.startsWith('@/')) return undefined;
  const base = new URL(`src/${specifier.slice(2)}`, pathToFileURL(`${process.cwd()}/`));
  for (const candidate of ['.ts', '.tsx', '/index.ts', '']) {
    const url = new URL(base.href + candidate);
    if (existsSync(fileURLToPath(url))) return url.href;
  }
  return undefined;
}

export async function resolve(specifier, context, nextResolve) {
  const aliased = resolveAlias(specifier);
  if (aliased) return nextResolve(aliased, context);

  if (specifier.startsWith('.') && !HAS_EXTENSION.test(specifier) && context.parentURL) {
    const base = new URL(specifier, context.parentURL);
    for (const candidate of ['.ts', '/index.ts', '.tsx']) {
      const url = new URL(base.href + candidate);
      if (existsSync(fileURLToPath(url))) {
        return nextResolve(url.href, context);
      }
    }
  }
  return nextResolve(specifier, context);
}
