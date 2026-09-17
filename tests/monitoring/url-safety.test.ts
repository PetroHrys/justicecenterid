import { describe, expect, it } from 'vitest';
import { assessAddress, assessRedirect, assessUrl } from '@/monitoring/url-safety';

/**
 * The safety layer, driven entirely offline.
 *
 * Every one of these cases is a request this system must refuse to make. The registry is
 * curated, so the first hop is unlikely to be hostile — but a redirect target is written by
 * the publisher, not by us, and 169.254.169.254 is one `Location:` header away from any URL in
 * the corpus.
 */

describe('monitoring URL safety — protocol and authority', () => {
  it('accepts an ordinary official HTTPS URL', () => {
    expect(assessUrl('https://www.garda.ie/en/careers/')).toEqual({ safe: true });
    expect(assessUrl('https://nabor.policie.gov.cz/pozadujeme-2')).toEqual({ safe: true });
  });

  it('refuses plain HTTP', () => {
    /*
     * Not pedantry. A monitor that accepts HTTP can have its "unchanged" answer written by
     * anyone on the path, which makes it a confident liar rather than a broken tool.
     */
    expect(assessUrl('http://www.garda.ie/')).toEqual({
      safe: false,
      reason: 'non-https-protocol',
    });
  });

  it('refuses non-HTTP protocols outright', () => {
    for (const url of ['file:///etc/passwd', 'ftp://example.com/x', 'gopher://example.com']) {
      expect(assessUrl(url).safe, url).toBe(false);
    }
  });

  it('refuses credentials embedded in the URL', () => {
    expect(assessUrl('https://user:pass@example.gov/x')).toEqual({
      safe: false,
      reason: 'credentials-in-url',
    });
  });

  it('refuses a non-standard port', () => {
    expect(assessUrl('https://example.gov:8080/x').reason).toBe('non-standard-port');
    expect(assessUrl('https://example.gov:443/x')).toEqual({ safe: true });
  });

  it('refuses an unparseable URL', () => {
    expect(assessUrl('not a url').reason).toBe('unparseable-url');
  });
});

describe('monitoring URL safety — local and private destinations', () => {
  it('refuses loopback by name and by address', () => {
    expect(assessUrl('https://localhost/x').reason).toBe('loopback');
    expect(assessUrl('https://127.0.0.1/x').reason).toBe('loopback');
    expect(assessUrl('https://127.9.9.9/x').reason).toBe('loopback');
    expect(assessUrl('https://[::1]/x').reason).toBe('loopback');
  });

  it('refuses the cloud instance metadata endpoint', () => {
    /*
     * The single most valuable SSRF target there is: on an unprotected instance it serves
     * credentials to anything that asks. It is refused as part of link-local rather than as a
     * special-cased address, because 169.254.169.254 is not the only address in that range.
     */
    expect(assessUrl('https://169.254.169.254/latest/meta-data/').reason).toBe(
      'link-local-or-metadata',
    );
    expect(assessUrl('https://169.254.1.1/x').reason).toBe('link-local-or-metadata');
  });

  it('refuses every private IPv4 range', () => {
    for (const host of [
      '10.0.0.1',
      '10.255.255.255',
      '172.16.0.1',
      '172.31.255.1',
      '192.168.1.1',
    ])
      expect(assessUrl(`https://${host}/x`).reason, host).toBe('private-network');
  });

  it('refuses shared address space, unspecified and multicast', () => {
    expect(assessUrl('https://100.64.0.1/x').reason).toBe('shared-address-space');
    expect(assessUrl('https://0.0.0.0/x').reason).toBe('unspecified-network');
    expect(assessUrl('https://239.255.255.250/x').reason).toBe('multicast-or-reserved');
  });

  it('refuses IPv4-mapped IPv6, which smuggles the whole IPv4 problem through a literal', () => {
    expect(assessUrl('https://[::ffff:127.0.0.1]/x').reason).toBe('loopback');
    expect(assessUrl('https://[::ffff:169.254.169.254]/x').reason).toBe(
      'link-local-or-metadata',
    );
  });

  it('refuses IPv6 unique-local and link-local', () => {
    expect(assessUrl('https://[fd00::1]/x').reason).toBe('unique-local');
    expect(assessUrl('https://[fc00::1]/x').reason).toBe('unique-local');
    expect(assessUrl('https://[fe80::1]/x').reason).toBe('link-local-or-metadata');
    expect(assessUrl('https://[febf::1]/x').reason).toBe('link-local-or-metadata');
    expect(assessUrl('https://[ff02::1]/x').reason).toBe('multicast-or-reserved');
  });

  it('refuses the NAT64 well-known prefix, which embeds an IPv4 address too', () => {
    expect(assessUrl('https://[64:ff9b::7f00:1]/x').reason).toBe('loopback');
    expect(assessUrl('https://[64:ff9b::a9fe:a9fe]/x').reason).toBe('link-local-or-metadata');
  });

  it('accepts a genuine public IPv6 literal, so the policy is not simply "no IPv6"', () => {
    expect(assessUrl('https://[2606:2800:220:1:248:1893:25c8:1946]/x')).toEqual({ safe: true });
  });

  it('refuses a malformed IPv6 literal rather than guessing', () => {
    expect(assessAddress('fd00::1::2').reason).toBe('malformed-ipv6');
    expect(assessAddress('12345::1').reason).toBe('malformed-ipv6');
  });

  it('refuses local naming suffixes and unqualified hosts', () => {
    expect(assessUrl('https://printer.local/x').reason).toBe('local-suffix');
    expect(assessUrl('https://wiki.internal/x').reason).toBe('local-suffix');
    expect(assessUrl('https://intranet/x').reason).toBe('unqualified-host');
  });

  it('assesses a resolved address independently of the hostname', () => {
    /*
     * This is the DNS-rebinding mitigation: the hostname can be entirely respectable while the
     * A record points inside. The runner checks EVERY address the resolver returns.
     */
    expect(assessAddress('93.184.216.34')).toEqual({ safe: true });
    expect(assessAddress('127.0.0.1').reason).toBe('loopback');
    expect(assessAddress('169.254.169.254').reason).toBe('link-local-or-metadata');
    expect(assessAddress('fd00::1').reason).toBe('unique-local');
    expect(assessAddress('not-an-address').reason).toBe('unrecognised-address');
  });
});

describe('monitoring URL safety — redirects', () => {
  it('applies the full URL policy to a redirect target', () => {
    expect(assessRedirect('https://169.254.169.254/x', 0, 5).reason).toBe(
      'link-local-or-metadata',
    );
    expect(assessRedirect('http://www.garda.ie/', 0, 5).reason).toBe('non-https-protocol');
  });

  it('enforces the hop ceiling before it inspects the target', () => {
    expect(assessRedirect('https://www.garda.ie/', 5, 5)).toEqual({
      safe: false,
      reason: 'too-many-redirects',
    });
    expect(assessRedirect('https://www.garda.ie/', 4, 5)).toEqual({ safe: true });
  });
});
