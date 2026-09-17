/**
 * Canonical and sitemap integrity, checked on the exported output.
 *
 *   node scripts/canonical-audit.mjs
 *   node scripts/canonical-audit.mjs --json
 *
 * `verify-output.mjs` already checks that the sitemap advertises exactly the registered routes.
 * This checks the other half, which nothing did: that every exported page declares exactly one
 * canonical URL, that no two INDEXED pages claim the same one, and that every sitemap entry
 * points at a page whose canonical is itself.
 *
 * Why that last one matters: a page in the sitemap whose canonical points elsewhere is asking to
 * be crawled and then asking not to be indexed. It is the quietest way to lose a route, because
 * nothing on the page looks wrong.
 *
 * Deterministic and offline. Exit codes: 0 clean, 1 findings, 2 no build to check.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out';
const asJson = process.argv.includes('--json');

if (!existsSync(OUT)) {
  process.stderr.write('✖ out/ is absent — run npm run build first\n');
  process.exit(2);
}

const walk = (dir, acc = []) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, acc);
    else if (entry.endsWith('.html')) acc.push(path);
  }
  return acc;
};

const findings = [];
const pages = walk(OUT);
/** Pages that are not part of the indexed surface and are exempt from uniqueness. */
const NOT_INDEXED = new Set(['out/404.html', 'out/_not-found.html']);

const canonicalOf = new Map();
const claimedBy = new Map();

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const tags = [...html.matchAll(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/g)].map(
    (m) => m[1],
  );
  if (tags.length === 0) {
    findings.push(`${file} declares no canonical URL`);
    continue;
  }
  if (tags.length > 1) {
    findings.push(`${file} declares ${tags.length} canonical URLs`);
  }
  canonicalOf.set(file, tags[0]);
  if (NOT_INDEXED.has(file)) continue;
  const list = claimedBy.get(tags[0]) ?? [];
  list.push(file);
  claimedBy.set(tags[0], list);
}

for (const [url, files] of claimedBy) {
  if (files.length > 1) {
    findings.push(
      `${files.length} indexed pages claim the canonical ${url}: ${files.join(', ')}`,
    );
  }
}

/* Every sitemap URL must resolve to a page whose canonical is itself. */
let sitemapUrls = [];
const sitemapPath = join(OUT, 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  findings.push('sitemap.xml is absent');
} else {
  const xml = readFileSync(sitemapPath, 'utf8');
  sitemapUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const origin = new URL(sitemapUrls[0] ?? 'https://justicecenterid.com').origin;
  for (const url of sitemapUrls) {
    const path = url.replace(origin, '') || '/';
    const file = path === '/' ? join(OUT, 'index.html') : join(OUT, `${path.slice(1)}.html`);
    if (!existsSync(file)) {
      findings.push(`sitemap lists ${path}, which was not exported`);
      continue;
    }
    const canonical = canonicalOf.get(file);
    if (!canonical) continue;
    const canonicalPath = canonical.replace(origin, '') || '/';
    if (canonicalPath !== path) {
      findings.push(
        `sitemap lists ${path} but that page's canonical is ${canonicalPath} — crawl me, do not index me`,
      );
    }
  }
}

const report = {
  schema: 'canonical-audit/1',
  pages: pages.length,
  indexedPages: pages.length - [...NOT_INDEXED].filter((f) => existsSync(f)).length,
  sitemapUrls: sitemapUrls.length,
  distinctCanonicals: claimedBy.size,
  findings,
};

const text = asJson
  ? JSON.stringify(report, null, 2)
  : [
      'Canonical and sitemap audit',
      `  pages exported:      ${report.pages}`,
      `  indexed pages:       ${report.indexedPages}`,
      `  sitemap URLs:        ${report.sitemapUrls}`,
      `  distinct canonicals: ${report.distinctCanonicals}`,
      findings.length === 0
        ? '\n✓ One canonical per page, no indexed page shares one, and every sitemap URL is self-canonical.'
        : '',
      ...findings.map((f) => `✖ ${f}`),
    ]
      .filter(Boolean)
      .join('\n');

process.stdout.write(`${text}\n`, () => process.exit(findings.length > 0 ? 1 : 0));
