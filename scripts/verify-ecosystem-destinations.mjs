/**
 * Live check of every ecosystem destination — separate from the deterministic test suite.
 *
 *   node scripts/verify-ecosystem-destinations.mjs            # print the table
 *   node scripts/verify-ecosystem-destinations.mjs --json     # machine-readable
 *
 * The normal tests never touch the network: they would otherwise depend on thirty-odd
 * external hosts. This script does, on demand, and records for each URL only what a reviewer
 * needs — the requested URL, the final URL after redirects, the HTTP status, the title the
 * page served, the date, and whether it matched the registry. It records no cookie, no header,
 * no request id, no address and no response body.
 *
 * App Store pages commonly answer an automated request with HTTP 429. When they do, the
 * listing's title is read from Apple's own lookup service instead, and the row says so.
 */
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));
const { ECOSYSTEM_PRODUCTS } = await import(pathToFileURL('./src/content/ecosystem.ts').href);

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Safari/537.36';
const TODAY = new Date().toISOString().slice(0, 10);
const asJson = process.argv.includes('--json');

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();

async function observe(url) {
  try {
    const response = await fetch(url, {
      headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' },
      redirect: 'follow',
      signal: AbortSignal.timeout(30_000),
    });
    const body = await response.text();
    const title = decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(body)?.[1] ?? '');
    return { status: response.status, finalUrl: response.url, title, via: 'page' };
  } catch (error) {
    return { status: 0, finalUrl: '', title: '', via: `error:${error?.name ?? 'Error'}` };
  }
}

async function appleLookup(url) {
  const id = /id(\d+)/.exec(url)?.[1];
  if (!id) return undefined;
  try {
    const response = await fetch(`https://itunes.apple.com/lookup?id=${id}`, {
      signal: AbortSignal.timeout(30_000),
    });
    const result = (await response.json()).results?.[0];
    return result?.trackName;
  } catch {
    return undefined;
  }
}

/** The part of a store title that names the product, without the store's own suffix. */
const core = (title) => title.replace(/\s+-\s+Apps on Google Play$/, '').trim();

const rows = [];
for (const product of ECOSYSTEM_PRODUCTS) {
  if (product.status !== 'listed') continue;
  for (const [kind, url] of [
    ['website', product.canonicalUrl],
    ['app-store', product.iosUrl],
    ['google-play', product.androidUrl],
  ]) {
    if (!url) continue;
    const seen = await observe(url);
    let title = seen.title;
    let via = seen.via;
    if (kind === 'app-store' && (seen.status === 429 || !title)) {
      const listing = await appleLookup(url);
      if (listing) {
        title = listing;
        via = 'apple-lookup';
      }
    }
    const matched =
      Boolean(title) && (product.confirmedTitle ?? '').includes(core(title).split(' | ')[0]);
    rows.push({
      id: product.id,
      kind,
      requestedUrl: url,
      finalUrl: seen.finalUrl,
      status: seen.status,
      title,
      via,
      checkedOn: TODAY,
      matched,
    });
    await new Promise((r) => setTimeout(r, 400));
  }
}

if (asJson) {
  process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
} else {
  for (const r of rows) {
    console.log(
      `${r.matched ? 'MATCH ' : 'DIFFER'} ${r.status} ${r.id} ${r.kind} ${r.requestedUrl} -> ${r.finalUrl} [${r.via}] "${r.title}"`,
    );
  }
  const differ = rows.filter((r) => !r.matched).length;
  console.log(
    `\n${rows.length} destinations checked on ${TODAY}; ${differ} did not match the registry.`,
  );
}
