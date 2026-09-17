/**
 * Whether a URL — or a redirect target — may be requested at all.
 *
 * ---------------------------------------------------------------------------
 * WHY A CURATED REGISTRY IS NOT AN ANSWER
 * ---------------------------------------------------------------------------
 * Every URL this system fetches comes from a hand-written source record, so the obvious
 * objection is that server-side request forgery needs an attacker-controlled URL and there is
 * no such thing here. That is true of the FIRST hop and false of every one after it. A
 * publisher can change where their URL redirects, and a 302 to `http://169.254.169.254/` is
 * attacker-controlled input arriving through a trusted door.
 *
 * It is also true today and unknown tomorrow. The registry is edited by people, this code will
 * outlive the assumption, and the cost of the check is a function call.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS CANNOT DO
 * ---------------------------------------------------------------------------
 * It cannot close DNS rebinding. A hostname that resolves to a public address when checked and
 * to a loopback address when connected defeats any check made before the connection, and
 * closing that properly needs a custom agent that pins the socket to the address it validated.
 * `assessAddress` is therefore a mitigation, applied to every address the resolver returns
 * before the request and to every redirect hop, and the residual risk is recorded in
 * docs/monitoring/security-review.md rather than hidden here.
 *
 * Pure. No DNS, no network, no clock — the caller resolves and passes the addresses in, which
 * is what makes every branch testable offline.
 */

export interface SafetyVerdict {
  safe: boolean;
  /** A short, stable code. Used in reports, so it must not contain anything variable. */
  reason?: string;
}

const SAFE: SafetyVerdict = { safe: true };
const unsafe = (reason: string): SafetyVerdict => ({ safe: false, reason });

/**
 * Hostnames that never leave the machine or the local network, whatever DNS says.
 * `.local` is mDNS, `.internal` and `.home.arpa` are reserved for private naming.
 */
const LOCAL_SUFFIXES = ['.local', '.internal', '.home.arpa', '.localhost'];

/** Ports other than the default TLS port are refused: a publisher's document is on 443. */
const ALLOWED_PORTS = new Set(['', '443']);

function isIpv4(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}

/**
 * IPv4 ranges that must never be the destination of a monitoring request.
 *
 * The one that matters most is 169.254.169.254 — the cloud instance metadata endpoint, which
 * on an unprotected instance serves credentials to anything that asks. It is inside
 * link-local, which is why link-local is here as a range rather than that address as a special
 * case.
 */
function assessIpv4(host: string): SafetyVerdict {
  const parts = host.split('.').map(Number);
  if (parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return unsafe('malformed-ipv4');
  }
  const [a, b] = parts as [number, number, number, number];
  if (a === 0) return unsafe('unspecified-network');
  if (a === 10) return unsafe('private-network');
  if (a === 127) return unsafe('loopback');
  if (a === 169 && b === 254) return unsafe('link-local-or-metadata');
  if (a === 172 && b >= 16 && b <= 31) return unsafe('private-network');
  if (a === 192 && b === 168) return unsafe('private-network');
  /* Carrier-grade NAT. Not private, not routable on the public internet either. */
  if (a === 100 && b >= 64 && b <= 127) return unsafe('shared-address-space');
  if (a === 192 && b === 0) return unsafe('protocol-assignment');
  if (a >= 224) return unsafe('multicast-or-reserved');
  return SAFE;
}

function normalizeIpv6(host: string): string {
  return host.replace(/^\[/, '').replace(/\]$/, '').toLowerCase();
}

/**
 * Expand an IPv6 literal to eight 16-bit groups.
 *
 * Necessary because `new URL()` REWRITES the address it is given. `[::ffff:127.0.0.1]` comes
 * back as `[::ffff:7f00:1]`, so a check that only understood the dotted-quad spelling of an
 * IPv4-mapped address would pass loopback straight through — which is exactly what the first
 * version of this file did, and what the test caught.
 *
 * Returns null when the literal is not parseable, and the caller refuses those.
 */
function expandIpv6(ip: string): number[] | null {
  /* A trailing dotted quad is legal in any IPv6 literal, not only in ::ffff: form. */
  let text = ip;
  const dotted = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(text);
  if (dotted) {
    const octets = dotted[1]!.split('.').map(Number);
    if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const [a, b, c, d] = octets as [number, number, number, number];
    text = `${text.slice(0, dotted.index)}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }

  const halves = text.split('::');
  if (halves.length > 2) return null;
  const parse = (part: string): number[] | null => {
    if (part === '') return [];
    const groups: number[] = [];
    for (const piece of part.split(':')) {
      if (!/^[0-9a-f]{1,4}$/.test(piece)) return null;
      groups.push(Number.parseInt(piece, 16));
    }
    return groups;
  };

  const head = parse(halves[0] ?? '');
  const tail = halves.length === 2 ? parse(halves[1] ?? '') : [];
  if (head === null || tail === null) return null;

  if (halves.length === 1) return head.length === 8 ? head : null;
  const fill = 8 - head.length - tail.length;
  if (fill < 0) return null;
  return [...head, ...Array<number>(fill).fill(0), ...tail];
}

function assessIpv6(host: string): SafetyVerdict {
  const groups = expandIpv6(normalizeIpv6(host));
  if (groups === null) return unsafe('malformed-ipv6');

  const isZero = (from: number, to: number) => groups.slice(from, to).every((g) => g === 0);

  if (isZero(0, 8)) return unsafe('unspecified-network');
  if (isZero(0, 7) && groups[7] === 1) return unsafe('loopback');

  /*
   * IPv4-mapped (::ffff:0:0/96) and IPv4-compatible (::/96). Both carry a real IPv4 address in
   * the last two groups, so the IPv4 policy is the one that must decide — anything else lets
   * `[::ffff:a9fe:a9fe]` reach the metadata endpoint.
   */
  const mapped = isZero(0, 5) && groups[5] === 0xffff;
  const compatible = isZero(0, 6) && !(groups[6] === 0 && (groups[7] ?? 0) <= 1);
  /* NAT64 well-known prefix 64:ff9b::/96 embeds an IPv4 address the same way. */
  const nat64 = groups[0] === 0x64 && groups[1] === 0xff9b && isZero(2, 6);

  if (mapped || compatible || nat64) {
    const high = groups[6] ?? 0;
    const low = groups[7] ?? 0;
    return assessIpv4(`${high >> 8}.${high & 0xff}.${low >> 8}.${low & 0xff}`);
  }

  const first = groups[0] ?? 0;
  if ((first & 0xfe00) === 0xfc00) return unsafe('unique-local');
  if ((first & 0xffc0) === 0xfe80) return unsafe('link-local-or-metadata');
  if ((first & 0xff00) === 0xff00) return unsafe('multicast-or-reserved');

  return SAFE;
}

/** Whether one resolved IP address may be connected to. */
export function assessAddress(address: string): SafetyVerdict {
  if (address.includes(':')) return assessIpv6(address);
  if (isIpv4(address)) return assessIpv4(address);
  return unsafe('unrecognised-address');
}

/**
 * Whether a URL may be requested.
 *
 * HTTPS only, and that is not pedantry: a monitor that accepts plain HTTP can have its
 * "document unchanged" answer written by anyone on the path, which makes the whole system a
 * confident liar rather than a broken one.
 */
export function assessUrl(raw: string): SafetyVerdict {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return unsafe('unparseable-url');
  }

  if (url.protocol !== 'https:') return unsafe('non-https-protocol');
  if (url.username || url.password) return unsafe('credentials-in-url');
  if (!ALLOWED_PORTS.has(url.port)) return unsafe('non-standard-port');

  const host = url.hostname.toLowerCase();
  if (host === '') return unsafe('empty-host');
  if (host === 'localhost') return unsafe('loopback');
  if (LOCAL_SUFFIXES.some((suffix) => host.endsWith(suffix))) return unsafe('local-suffix');

  if (host.startsWith('[')) return assessIpv6(host);
  if (isIpv4(host)) return assessIpv4(host);

  /* A hostname with no dot is a local name on most resolvers. */
  if (!host.includes('.')) return unsafe('unqualified-host');

  return SAFE;
}

/**
 * Whether a redirect may be followed.
 *
 * Separate from `assessUrl` because a redirect has one extra failure mode: a chain that never
 * ends. The hop ceiling is enforced here rather than left to the HTTP client, so the limit is
 * a tested rule rather than a library default.
 */
export function assessRedirect(
  target: string,
  hopsSoFar: number,
  maxRedirects: number,
): SafetyVerdict {
  if (hopsSoFar >= maxRedirects) return unsafe('too-many-redirects');
  return assessUrl(target);
}
