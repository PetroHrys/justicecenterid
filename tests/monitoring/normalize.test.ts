import { describe, expect, it } from 'vitest';
import {
  fingerprint,
  isNormalizable,
  normalizeHtml,
  NORMALIZER_VERSION,
} from '@/monitoring/normalize';

/**
 * Normalization: what counts as the same document.
 *
 * ---------------------------------------------------------------------------
 * THE TWO FAILURES, AND WHY ONE IS WORSE
 * ---------------------------------------------------------------------------
 * A false positive costs an editor two minutes reading a page that did not really change. A
 * false negative costs the platform the thing it claims to be — a recruitment requirement moved
 * and nobody was told. So these tests are written asymmetrically on purpose: the "unchanged"
 * cases are narrow and enumerated, and the "changed" cases include everything an over-eager
 * normalizer would be tempted to strip.
 */

const page = (body: string, head = '<title>Requirements</title>') =>
  `<!doctype html><html><head>${head}</head><body><main>${body}</main></body></html>`;

const fp = (html: string) => fingerprint(normalizeHtml(html).text);

describe('normalization treats transport differences as identical', () => {
  it('ignores whitespace and indentation', () => {
    expect(fp(page('<p>You must be 18.</p>'))).toBe(
      fp(page('\n    <p>\n      You must be 18.\n    </p>\n  ')),
    );
  });

  it('ignores HTML comments', () => {
    expect(fp(page('<p>You must be 18.</p>'))).toBe(
      fp(page('<!-- build 8841 --><p>You must be 18.</p><!-- end -->')),
    );
  });

  it('ignores script and style content, including a rotating nonce', () => {
    expect(fp(page('<p>You must be 18.</p>'))).toBe(
      fp(
        page(
          '<script nonce="a91f">window.__t=1737024000000</script><style>.a{color:red}</style><p>You must be 18.</p>',
        ),
      ),
    );
  });

  it('ignores noscript, inline svg and template furniture', () => {
    expect(fp(page('<p>You must be 18.</p>'))).toBe(
      fp(
        page(
          '<noscript>Enable JS</noscript><svg viewBox="0 0 1 1"><path d="M0 0"/></svg><template><i>x</i></template><p>You must be 18.</p>',
        ),
      ),
    );
  });

  it('handles nested same-tag elements without leaving a tail behind', () => {
    const nested = page('<svg><svg><circle/></svg></svg><p>You must be 18.</p>');
    expect(normalizeHtml(nested).text).toBe('You must be 18.');
  });

  it('decodes entities so a templating change is not a content change', () => {
    /*
     * Not cosmetic in this corpus. Official names are full of accented characters, and
     * publishers move between serving them as UTF-8 and as named entities when they change
     * CMS. Without the table that migration reports every affected page as changed at once.
     */
    expect(fp(page('<p>Garda Síochána — age 18</p>'))).toBe(
      fp(page('<p>Garda S&iacute;och&aacute;na &#8212; age 18</p>')),
    );
    /* Č has no Latin-1 name, so a Czech publisher emits it numerically. */
    expect(fp(page('<p>Policie České republiky</p>'))).toBe(
      fp(page('<p>Policie &#268;esk&eacute; republiky</p>')),
    );
    expect(fp(page('<p>Politihøgskolen</p>'))).toBe(fp(page('<p>Politih&oslash;gskolen</p>')));
  });

  it('decodes numeric references in both decimal and hexadecimal', () => {
    expect(fp(page('<p>é</p>'))).toBe(fp(page('<p>&#233;</p>')));
    expect(fp(page('<p>é</p>'))).toBe(fp(page('<p>&#xE9;</p>')));
    expect(fp(page('<p>é</p>'))).toBe(fp(page('<p>&#xe9;</p>')));
  });

  it('keeps case-sensitive named entities apart, because they are different letters', () => {
    expect(fp(page('<p>&Eacute;</p>'))).not.toBe(fp(page('<p>&eacute;</p>')));
    expect(normalizeHtml(page('<p>&Eacute;</p>')).text).toBe('É');
    expect(normalizeHtml(page('<p>&eacute;</p>')).text).toBe('é');
  });

  it('leaves an unrecognised entity exactly as written rather than guessing', () => {
    expect(normalizeHtml(page('<p>&notarealentity;</p>')).text).toBe('&notarealentity;');
  });
});

describe('normalization refuses to hide a real change', () => {
  it('ignores invisible formatting, which cannot express anything', () => {
    /*
     * A live run found five soft hyphens inside German compounds on a Berlin recruitment page,
     * inserted by the CMS for hyphenation. They are a hint about where a word may break; no
     * requirement, age, date or qualification can be expressed by one — which is the test every
     * rule in this file has to pass before it may strip anything.
     */
    expect(fp(page('<p>Berufsbildungsreife</p>'))).toBe(
      fp(page('<p>Berufs\u00ADbildungs\u00ADreife</p>')),
    );
    expect(fp(page('<p>You must be 18.</p>'))).toBe(
      fp(page('\uFEFF<p>You\u200B must be\u2060 18.</p>')),
    );
  });

  it('does NOT ignore a visible hyphen, which can change a word', () => {
    /*
     * Both directions. Comparing only against the SPACED form proves the hyphen is not turned
     * into a space; it does not prove the hyphen is still there, and a rule that deleted it
     * outright passed this test until a mutation said so.
     */
    expect(fp(page('<p>2-jährige Ausbildung</p>'))).not.toBe(
      fp(page('<p>2 jährige Ausbildung</p>')),
    );
    expect(
      fp(page('<p>2-jährige Ausbildung</p>')),
      'the visible hyphen was deleted rather than kept',
    ).not.toBe(fp(page('<p>2jährige Ausbildung</p>')));
  });

  it('a changed age limit changes the fingerprint', () => {
    expect(fp(page('<p>You must be 18.</p>'))).not.toBe(fp(page('<p>You must be 19.</p>')));
  });

  it('a changed date changes the fingerprint', () => {
    /*
     * The single most tempting thing to strip, and the single worst thing to strip: a closing
     * date IS the content on a recruitment page.
     */
    expect(fp(page('<p>Applications close on 8 February 2024.</p>'))).not.toBe(
      fp(page('<p>Applications close on 8 March 2024.</p>')),
    );
  });

  it('a removed sentence changes the fingerprint', () => {
    expect(fp(page('<p>You must be 18.</p><p>You must hold a licence.</p>'))).not.toBe(
      fp(page('<p>You must be 18.</p>')),
    );
  });

  it('a case change is a change, because official wording is quoted', () => {
    expect(fp(page('<p>You must be 18.</p>'))).not.toBe(fp(page('<p>YOU MUST BE 18.</p>')));
  });

  it('numbers are not normalized away anywhere', () => {
    const text = normalizeHtml(page('<p>at least three years and 2 referees</p>')).text;
    expect(text).toContain('three years');
    expect(text).toContain('2 referees');
  });
});

describe('the editorial region', () => {
  it('prefers <main>, so a changed footer is not a changed requirement', () => {
    const withFooterA = `<!doctype html><html><body><main><p>Age 18.</p></main><footer>© 2026</footer></body></html>`;
    const withFooterB = `<!doctype html><html><body><main><p>Age 18.</p></main><footer>© 2027</footer></body></html>`;
    expect(fp(withFooterA)).toBe(fp(withFooterB));
  });

  it('falls back to <body> when the publisher marks no main region', () => {
    const noMain = `<!doctype html><html><body><p>Age 18.</p></body></html>`;
    expect(normalizeHtml(noMain).text).toBe('Age 18.');
  });

  it('still produces text when there is no body element at all', () => {
    expect(normalizeHtml('<p>Age 18.</p>').text).toBe('Age 18.');
  });
});

describe('signals explain a change without storing the page', () => {
  it('reports bounded structural counts and a title', () => {
    const { signals } = normalizeHtml(
      page('<h1>Entry</h1><h2>Age</h2><p>18</p><a href="/x">Apply</a>'),
    );
    expect(signals.headingCount).toBe(2);
    expect(signals.linkCount).toBe(1);
    expect(signals.title).toBe('Requirements');
    expect(signals.textLength).toBeGreaterThan(0);
  });

  it('truncates a hostile title rather than storing it whole', () => {
    const long = 'x'.repeat(5_000);
    const { signals } = normalizeHtml(page('<p>a</p>', `<title>${long}</title>`));
    expect(signals.title!.length).toBe(200);
  });

  it('carries no field that could reconstruct the document', () => {
    const { signals } = normalizeHtml(page('<p>secret text that must not be stored</p>'));
    const serialized = JSON.stringify(signals);
    expect(serialized).not.toContain('secret text');
    expect(Object.keys(signals).sort()).toEqual([
      'headingCount',
      'linkCount',
      'textLength',
      'title',
    ]);
  });
});

describe('the fingerprint is versioned', () => {
  it('folds the normalizer version into the digest', () => {
    /*
     * Without this, improving the normalizer would look like every monitored source changing
     * on the same night — the loudest possible false alarm. With it, a version bump makes old
     * and new observations INCOMPARABLE rather than different, which is the honest result.
     */
    expect(fingerprint('same text', 'v1')).not.toBe(fingerprint('same text', 'v2'));
  });

  it('is stable for identical input', () => {
    expect(fingerprint('same text')).toBe(fingerprint('same text'));
    expect(fingerprint('same text')).toMatch(/^[0-9a-f]{64}$/);
  });

  it('names a version that is not empty, and one that has actually been bumped', () => {
    expect(NORMALIZER_VERSION).toMatch(/\S/);
    /*
     * The version is part of the digest, so any change to normalization MUST change it —
     * otherwise old and new fingerprints are silently compared and every affected source reports
     * a change it did not make. This asserts the bump that accompanied the invisible-formatting
     * rule actually happened.
     */
    expect(NORMALIZER_VERSION).toBe('html-text-2');
  });
});

describe('content types', () => {
  it('accepts the three text types and rejects everything else', () => {
    expect(isNormalizable('text/html; charset=utf-8')).toBe(true);
    expect(isNormalizable('application/xhtml+xml')).toBe(true);
    expect(isNormalizable('text/plain')).toBe(true);
    expect(isNormalizable('application/pdf')).toBe(false);
    expect(isNormalizable('image/png')).toBe(false);
    expect(isNormalizable(undefined)).toBe(false);
  });
});
