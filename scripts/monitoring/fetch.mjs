/**
 * The observation layer: bounded HTTP, and nothing else.
 *
 * ---------------------------------------------------------------------------
 * WHY REDIRECTS ARE FOLLOWED BY HAND
 * ---------------------------------------------------------------------------
 * `fetch(url, { redirect: 'follow' })` is one line and would be wrong. It follows hops without
 * telling us where it went, it applies its own hop ceiling, and — the part that matters — it
 * gives no opportunity to check a redirect target against the safety policy before connecting
 * to it. A publisher's 302 is attacker-controlled input arriving through a trusted door.
 *
 * So `redirect: 'manual'`, one hop at a time, every hop validated, the chain recorded.
 *
 * ---------------------------------------------------------------------------
 * WHY THE BODY IS READ IN CHUNKS
 * ---------------------------------------------------------------------------
 * `response.text()` buffers whatever arrives. A content-length header is a claim, not a limit,
 * and a small gzip that expands to a gigabyte is a decompression bomb that arrives as a
 * perfectly ordinary 200. Reading through the stream and stopping at the ceiling makes the
 * limit real rather than advisory.
 *
 * This file performs I/O and therefore proves nothing on its own. Every decision it can make is
 * a value it returns to the pure layer, so the semantics are tested in vitest against fixtures
 * and the integration tests drive this code against a local server.
 */
import { lookup } from 'node:dns/promises';
import { decodeTextBody, textFamily } from '../../src/monitoring/decode.ts';

export const USER_AGENT =
  'JusticeCenterID-SourceMonitor/1.0 (+https://justicecenterid.com/methodology; source-freshness monitoring; contact via site)';

/**
 * Resolve a hostname and check every address it answers with.
 *
 * Every address, not the first: a host that answers with one public address and one loopback
 * address is exactly the shape of a rebinding attempt, and accepting it because the public one
 * came first would be a check that passes on the way in and fails on the way out.
 */
async function assertResolvableAndPublic(hostname, assessAddress) {
  let addresses;
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    return { ok: false, failure: 'dns' };
  }
  if (addresses.length === 0) return { ok: false, failure: 'dns' };
  for (const { address } of addresses) {
    const verdict = assessAddress(address);
    if (!verdict.safe) {
      return { ok: false, failure: 'unsafe-url', unsafeReason: `resolved-${verdict.reason}` };
    }
  }
  return { ok: true };
}

/**
 * Read a response body up to a hard ceiling, counting DECODED bytes, and return the BYTES.
 *
 * Every body is read this way. A PDF is binary and goes to the extractor as bytes; a text body is
 * decoded afterwards, once, by the rules of its declared encoding — never inside the read loop,
 * so a multi-byte character split across two network chunks is decoded whole. The ceiling counts
 * the bytes after content decoding, so a decompression bomb is refused here, before any decoder
 * or parser sees a byte of it.
 */
async function readBoundedBytes(response, maxBytes) {
  if (!response.body) return { bytes: new Uint8Array(0), truncated: false };
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return { truncated: true };
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => {});
    return { decodeError: true };
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { bytes: merged, truncated: false };
}

/**
 * One observation request.
 *
 * Returns a `TransportResult` for the pure layer. It never throws for a source-level problem:
 * a failure to reach a publisher is data, and turning it into an exception would make one bad
 * host end a whole run.
 */
export async function observeUrl(url, policy, deps) {
  const { assessUrl, assessRedirect, assessAddress } = deps;

  const first = assessUrl(url);
  if (!first.safe) return { failure: 'unsafe-url', unsafeReason: first.reason };

  let current = url;
  let redirects = 0;

  for (;;) {
    const hostCheck = await assertResolvableAndPublic(new URL(current).hostname, assessAddress);
    if (!hostCheck.ok) {
      return {
        failure: hostCheck.failure,
        unsafeReason: hostCheck.unsafeReason,
        finalUrl: current,
        redirects,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), policy.timeoutMs);
    let response;
    try {
      response = await fetch(current, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'user-agent': USER_AGENT,
          accept: 'text/html,application/xhtml+xml,application/pdf,text/plain;q=0.8,*/*;q=0.1',
          'accept-language': 'en,*;q=0.5',
        },
        /* No credentials, no cookie jar: undici does not persist cookies, and nothing here
           sets one. A monitor that carried a session would be observing a session. */
      });
    } catch (error) {
      clearTimeout(timer);
      const aborted = error && (error.name === 'AbortError' || error.name === 'TimeoutError');
      return {
        failure: aborted ? 'timeout' : 'connection',
        finalUrl: current,
        redirects,
      };
    }
    clearTimeout(timer);

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        return { status: response.status, finalUrl: current, redirects };
      }
      let target;
      try {
        target = new URL(location, current).href;
      } catch {
        return { failure: 'unsafe-url', unsafeReason: 'unparseable-redirect', redirects };
      }
      const verdict = assessRedirect(target, redirects, policy.maxRedirects);
      if (!verdict.safe) {
        return {
          failure: 'unsafe-url',
          unsafeReason: verdict.reason,
          finalUrl: current,
          redirects,
        };
      }
      redirects += 1;
      current = target;
      continue;
    }

    const contentType = response.headers.get('content-type') ?? undefined;
    const base = {
      status: response.status,
      contentType,
      finalUrl: response.url || current,
      redirects,
    };

    if (policy.mode === 'availability' || response.status >= 400) {
      /* Nothing downstream reads the body in these cases; draining it keeps the socket tidy
         and keeps a 4xx error page from counting against the byte budget. */
      await response.body?.cancel().catch(() => {});
      return base;
    }

    /*
     * A source content-monitored through its PDF text. The bytes are read ONLY when the server
     * says they are a PDF; anything else is left unread, and the pure layer reports the wrong
     * media type as a fact about the document. The bytes go back to the runner, which hands them
     * to the sandboxed extractor and drops them.
     */
    const expectsPdf = policy.expectedContentTypes?.includes('application/pdf');
    if (expectsPdf) {
      const media = contentType?.split(';')[0]?.trim().toLowerCase();
      if (media !== 'application/pdf') {
        await response.body?.cancel().catch(() => {});
        return base;
      }
      const read = await readBoundedBytes(response, policy.maxBytes);
      if (read.truncated) return { ...base, failure: 'too-large', truncated: true };
      if (read.decodeError) return { ...base, failure: 'decode' };
      return { ...base, bodyBytes: read.bytes };
    }

    /*
     * Text: bytes first, under the same ceiling, then decoded by the rules of the media type the
     * server declared (Wave 148). A body in a type this system reads as none of HTML, XML or plain
     * text is not decoded at all — the pure layer reports the type, and guessing an encoding for
     * bytes it will never normalize would be decoding for its own sake.
     *
     * A declared encoding that cannot be honoured, or bytes that are not legal in it, are a
     * `decode` failure carrying the reason. They are never decoded as something else, and never
     * repaired: a failure has no fingerprint, so it cannot become accepted evidence.
     */
    const family = textFamily(contentType);
    /*
     * JSON is read only for a policy that expects it — the official statute-fragment reader
     * (Wave 159). Any other source answering JSON is left unread, exactly like any other type it
     * did not expect: this transport has no general JSON mode.
     */
    const jsonUnexpected =
      family === 'json' && !policy.expectedContentTypes?.includes('application/json');
    if (!family || jsonUnexpected) {
      await response.body?.cancel().catch(() => {});
      return base;
    }
    const read = await readBoundedBytes(response, policy.maxBytes);
    if (read.truncated) return { ...base, failure: 'too-large', truncated: true };
    if (read.decodeError) return { ...base, failure: 'decode', decodeReason: 'stream' };
    const decoded = decodeTextBody(read.bytes, contentType);
    if (!decoded.ok) {
      return {
        ...base,
        failure: 'decode',
        decodeReason: `${decoded.reason}:${decoded.encoding}`,
        encodingSource: decoded.source,
      };
    }
    return {
      ...base,
      body: decoded.text,
      encoding: decoded.encoding,
      encodingSource: decoded.source,
    };
  }
}
