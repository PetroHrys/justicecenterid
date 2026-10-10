import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { policyFor, CLIENT_RENDERED_HOSTS } from '@/monitoring/policy';
import { NORMALIZABLE_TYPES } from '@/monitoring/normalize';

/**
 * Wave 124 — the documents this monitor cannot read.
 *
 * ---------------------------------------------------------------------------
 * THE DECISION
 * ---------------------------------------------------------------------------
 * Fourteen sources are observed for availability only. All fourteen stay that way. What changed is
 * the REASON, because the one in the policy was false.
 *
 * It said official PDFs commonly embed a generation timestamp that changes the bytes without
 * changing the document — a claim about PDFs in general, applied by file extension, never measured
 * against the nine it governs. Measured: every one is byte-identical across successive fetches,
 * eight of nine serve an ETag, all nine serve a Last-Modified, and one of those is dated 2015. A
 * CloudFront MISS and a `cache-control: private` response both came back identical, so a cache does
 * not explain it. They are static files.
 *
 * ---------------------------------------------------------------------------
 * WHY THE MODE SURVIVES THE CORRECTION
 * ---------------------------------------------------------------------------
 * There is no PDF reader here. `NORMALIZABLE_TYPES` has no entry for it, so there is no text to
 * normalize and no anchor a record could declare. Fingerprinting the bytes instead would compare
 * reliably while naming nothing — which is the shape the observation-surface audit refuses
 * everywhere else, and the shape that once let five sources share the hash of an empty document.
 *
 * That is the load-bearing argument and it is an argument about CONSISTENCY, not about PDFs. A
 * fingerprint with nothing named is the defect `surface.ts` was written to fix; nine more of them
 * would be that defect reintroduced in a new form.
 *
 * ---------------------------------------------------------------------------
 * WHAT THESE GUARDS DO
 * ---------------------------------------------------------------------------
 * Hold the decision against the two ways it could rot: the false justification coming back, and
 * the fourteen quietly drifting into a mode nothing measured supports. They do NOT forbid a future
 * PDF reader — the record says plainly what would reopen this, and a guard that blocked it would
 * be this wave overreaching past its own evidence.
 *
 * ---------------------------------------------------------------------------
 * REOPENED, AS THE RECORD SAID IT COULD BE (Waves 130–132)
 * ---------------------------------------------------------------------------
 * Wave 130 approved a bounded PDF extractor in writing, Wave 131 built it, and Wave 132 read each of
 * the nine PDFs and gave it an evidence scope anchored on passages found in its extracted text. The
 * nine are content-monitored now; the five client-rendered sources are untouched and stay
 * availability-only for exactly the reason measured here. The guards below hold both halves: the
 * shells where this wave put them, the PDFs where Wave 132 put them, and the disproved timestamp
 * claim out of the policy for good. See docs/research/wave-132-pdf-evidence-migration.md.
 */

const RECORD = 'docs/research/wave-124-binary-monitoring-decision.md';

/** The nine whose URL ends .pdf, and the five reached by the client-rendered host rule. */
const PDF_SOURCES = [
  'jp-npa-police-of-japan-2020',
  'it-legge-121-1981',
  'pt-loic',
  'nz-policing-act',
  'ng-constitution',
  'ie-garda-trainee-booklet-2024',
  'us-bjs-training-academies-2022',
  'ie-garda-eligibility-regulations',
  'no-politiet-ressursanalyse-2024',
] as const;

const SHELL_SOURCES = [
  'no-kripos',
  'no-okokrim',
  'no-utrykningspolitiet',
  'no-nasjonalt-id-senter',
  'ua-supreme-court-about',
] as const;

describe('Wave 124 — the fourteen are where the decision put them', () => {
  it('the five client-rendered sources are still availability-only', () => {
    for (const id of SHELL_SOURCES) {
      const source = getSource(id);
      expect(source, `${id} is no longer a source`).toBeDefined();
      expect(policyFor(source!).mode, `${id} left availability mode`).toBe('availability');
    }
  });

  it('the nine PDFs are read for content now, as PDFs, and nothing else changed mode', () => {
    for (const id of PDF_SOURCES) {
      const source = getSource(id);
      expect(source, `${id} is no longer a source`).toBeDefined();
      const policy = policyFor(source!);
      expect(policy.mode, `${id} is not read for content`).toBe('content');
      expect(policy.expectedContentTypes, `${id} is not read as a PDF`).toEqual([
        'application/pdf',
      ]);
    }
  });

  it('no shell acquired an evidence scope, and every PDF has one that names passages', () => {
    /*
     * The client-rendered five CAN acquire one, and that is the documented escape hatch: declaring
     * a scope moves a shell source into content mode. It would be wrong for these five, because
     * what was measured is that four serve their words in a different order each request and the
     * fifth serves navigation instead of its claim.
     *
     * The PDFs are the opposite case since Wave 132: each carries a scope in document mode, and
     * the scope names passages, because a PDF scope without anchors is refused by the audit.
     */
    for (const id of SHELL_SOURCES) {
      expect(
        getSource(id)?.evidenceScope,
        `${id} declares a scope on a document nothing can anchor against`,
      ).toBeUndefined();
    }
    for (const id of PDF_SOURCES) {
      const scope = getSource(id)?.evidenceScope;
      expect(scope?.mode, `${id} has no document-mode scope`).toBe('document');
      expect(scope?.anchors?.length ?? 0, `${id} names no passage`).toBeGreaterThan(0);
    }
  });

  it('the reason each of the two groups is here is still the reason recorded for it', () => {
    /*
     * Two different grounds reached the same mode, and conflating them is how a later wave would
     * "fix" the wrong one. A PDF was here because nothing named what its text must contain, and
     * is read now that something does; a shell source is here because of what its host serves.
     */
    for (const id of PDF_SOURCES) {
      expect(policyFor(getSource(id)!).limitation, `${id} still carries a limitation`).toBe(
        undefined,
      );
    }
    for (const id of SHELL_SOURCES) {
      expect(
        policyFor(getSource(id)!).limitation,
        `${id} is not here for a host-level reason`,
      ).not.toMatch(/^PDF\./);
    }
  });

  it('the corrected justification is in the policy and the disproved one is not', () => {
    /*
     * REVISITED IN WAVE 131, as this file said it should be. The Wave 124 sentence was "this monitor
     * has no PDF reader", and Wave 130 approved one in writing before Wave 131 built it — so the
     * sentence would now be false. What survives is the part of the argument that never depended on
     * the reader: a PDF nobody has declared anchors for still has nothing named, and a fingerprint of
     * it would still assert nothing. That is now the whole reason, and it is asserted as such.
     */
    /*
     * Since Wave 132 every PDF in the corpus that is monitored declares a scope, so the reason is
     * read from the same record with its scope taken away — the case the sentence is for.
     */
    const { evidenceScope: _scope, ...unscoped } = getSource('ng-constitution')!;
    const limitation = policyFor(unscoped).limitation ?? '';
    expect(policyFor(unscoped).mode, 'a PDF with no scope is no longer availability-only').toBe(
      'availability',
    );
    expect(limitation, 'the reason no longer turns on the missing evidence scope').toMatch(
      /no declared evidence scope/,
    );
    expect(
      limitation,
      'the reason no longer says what an anchor-less reading would need',
    ).toMatch(/names the passages it must contain/);
    expect(limitation, 'the retired premise is back in the policy').not.toMatch(
      /no PDF reader/,
    );
    expect(
      limitation,
      'the policy no longer says what a byte fingerprint would assert',
    ).toMatch(/asserting nothing about the document/);
    expect(limitation, 'the disproved claim is back').not.toMatch(/generation timestamp/);
  });

  it('the premise was revisited in writing before it changed, and the HTML path never learned PDF', () => {
    /*
     * This guard used to fail the moment a PDF reader appeared, so that the decision would be
     * revisited rather than silently kept. It was revisited: Wave 130 recorded the security and
     * maintenance decision, and Wave 131 built the reader behind a separate, sandboxed path. Two
     * things are asserted now. The record exists, because a reader with no decision behind it is
     * the failure this guard was for. And the HTML normalizer still does not claim PDF: PDF text is
     * read by a different process, under different limits, and must never be fed to a normalizer
     * that would treat its bytes as markup.
     */
    expect(
      readFileSync('docs/research/wave-130-pdf-extraction-decision.md', 'utf8'),
      'a PDF reader exists without the written decision that was the condition for one',
    ).toMatch(/\*\*Decision: APPROVED/);
    expect(
      NORMALIZABLE_TYPES as readonly string[],
      'the HTML normalizer now claims PDF, which would read a binary as markup',
    ).not.toContain('application/pdf');
  });

  it('a PDF in availability mode is never offered a text normalizer', () => {
    const policy = policyFor(getSource('jp-npa-police-of-japan-2020')!);
    expect(
      policy.expectedContentTypes,
      'a PDF source expects something other than a PDF',
    ).toEqual(['application/pdf']);
  });

  it('adds no dependency to reach this decision', () => {
    /*
     * Option 4 — a PDF text extractor — was refused for want of a written security and maintenance
     * decision, against a dependency budget this small. If one appears without that decision, the
     * refusal was ignored rather than revisited.
     */
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    const pdfLibraries = Object.keys(all).filter((name) => /\bpdf/i.test(name));
    /*
     * Exactly the one Wave 130 approved, and only as a development dependency. Anything else with
     * "pdf" in its name arrived without the written decision this guard exists to require.
     */
    expect(
      pdfLibraries,
      `a PDF library was added without the written decision Wave 124 required: ${pdfLibraries.join(', ')}`,
    ).toEqual(['pdfjs-dist']);
    expect(
      Object.keys(pkg.dependencies ?? {}),
      'the PDF library reached the runtime dependencies',
    ).not.toContain('pdfjs-dist');
    expect(
      Object.keys(pkg.dependencies ?? {}).length,
      'the runtime dependency budget this decision was weighed against has grown',
    ).toBeLessThanOrEqual(3);
  });

  it('the client-rendered host list still names both hosts the five depend on', () => {
    const hosts = CLIENT_RENDERED_HOSTS.map((h) => h.host);
    expect(hosts, 'politiet.no is no longer registered as client-rendered').toContain(
      'politiet.no',
    );
    expect(hosts, 'the Ukrainian court host is no longer registered').toContain(
      'supreme.court.gov.ua',
    );
  });

  it('the Ukrainian source is not here for byte-instability, and its reason says so', () => {
    /*
     * Measured byte-STABLE, unlike the four Norwegian pages. If a later wave reads the group as
     * "unstable bytes" it will reclassify this one on a property it never had.
     */
    const limitation = policyFor(getSource('ua-supreme-court-about')!).limitation ?? '';
    expect(limitation, 'the served-markup reason is gone').toMatch(
      /does not carry the institutional text a reader sees/,
    );
  });
});

describe('Wave 124 — the disproved claim was retired everywhere, not only where a guard looked', () => {
  /*
   * The measurement disproved one sentence, and that sentence had been copied into four other
   * explanatory comments across the monitoring core — including one asserting it of a SPECIFIC
   * document ("an Irish PDF whose bytes carry a generation timestamp") that was measured
   * byte-identical with a fixed ETag, and one in `types.ts` that had it exactly backwards, naming
   * a PDF as the worked example of byte-instability when the only measured instance in this
   * corpus is politiet.no.
   *
   * Correcting the one the guard checked and leaving four copies is how a disproved claim gets
   * reasoned from again three waves later.
   */
  const MONITORING_SOURCE = [
    'src/monitoring/policy.ts',
    'src/monitoring/history.ts',
    'src/monitoring/types.ts',
    'src/monitoring/normalize.ts',
    'src/monitoring/observe.ts',
    'src/monitoring/surface.ts',
  ];

  it('no monitoring source asserts the generation-timestamp claim as fact', () => {
    const offenders: string[] = [];
    for (const file of MONITORING_SOURCE) {
      const text = readFileSync(file, 'utf8');
      for (const [index, line] of text.split('\n').entries()) {
        if (!/generation timestamp/i.test(line)) continue;
        /*
         * One occurrence is allowed and is the point: the note recording that the claim was
         * measured and found false. It is identifiable by what surrounds it, not by its line
         * number, so moving the comment does not silently widen the exception.
         */
        const context = text
          .split('\n')
          .slice(Math.max(0, index - 2), index + 8)
          .join(' ');
        if (/used to say/.test(context) && /it is false of every one of them/.test(context)) {
          continue;
        }
        offenders.push(`${file}:${index + 1}: ${line.trim().slice(0, 80)}`);
      }
    }
    expect(
      offenders,
      `the disproved generation-timestamp claim is asserted as fact: ${offenders.join(' | ')}`,
    ).toEqual([]);
  });

  it('the note recording the disproof is still there', () => {
    /*
     * The other direction. Deleting the note would satisfy the guard above and lose the reason,
     * leaving a policy whose limitation nobody can trace to a measurement.
     */
    const policy = readFileSync('src/monitoring/policy.ts', 'utf8');
    expect(policy, 'the disproof is no longer recorded at the decision').toMatch(
      /The limitation here used to say that official PDFs commonly embed a generation timestamp/,
    );
    expect(policy, 'the measurement behind the disproof is gone').toMatch(
      /all nine are\s*\n?\s*\*\s*byte-identical across successive fetches/,
    );
  });

  it('the mode is now described by what it is for, in every place that describes it', () => {
    for (const file of ['src/monitoring/types.ts', 'src/monitoring/history.ts']) {
      expect(
        readFileSync(file, 'utf8'),
        `${file} no longer says what availability mode is actually for`,
      ).toMatch(/a fingerprint\s*\n?\s*\*?\s*cannot say anything useful about/);
    }
  });

  it('the one measured instance of byte-instability is named as such', () => {
    /*
     * types.ts used to name a PDF as the worked example of bytes changing between fetches. The
     * measured instance is politiet.no, and the corrected comment has to say which is which or
     * the next reader inherits the same inversion.
     */
    expect(
      readFileSync('src/monitoring/policy.ts', 'utf8'),
      'the corpus no longer records which sources actually have unstable bytes',
    ).toMatch(/ONLY measured instance of byte-instability/);
  });
});

describe('Wave 124 — the record carries the measurement, not just the conclusion', () => {
  it('states the result in one line, both halves of it', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the decision is no longer stated plainly').toMatch(
      /the behaviour does not change\. The stated justification does, because it is false of every\s*\n?document it was written about/i,
    );
  });

  it('keeps the measurement table and the two facts that rule out a cache', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the byte-stability result is gone').toMatch(
      /\*\*Every one is byte-identical across two fetches/,
    );
    expect(record, 'the CloudFront miss is no longer recorded').toMatch(
      /x-cache: Miss from cloudfront/,
    );
    expect(record, 'the private-cache response is no longer recorded').toMatch(
      /`cache-control: private`, which no shared cache may store/,
    );
    expect(record, 'the decisive date is gone').toMatch(/\*\*20 November 2015\*\*/);
  });

  it('records that the nine PDFs and the four shells measured differently', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the politiet.no instability result is gone').toMatch(
      /All four differ between two immediate fetches/,
    );
    expect(record, 'the independence of the two properties is no longer stated').toMatch(
      /\*\*Byte-stability and carrying the evidence are independent properties\*\*/,
    );
    expect(record, 'the Ukrainian navigation measurement is gone').toMatch(
      /all 3,071 are the site's navigation menu/,
    );
  });

  it('refuses six options in writing, including the one it came closest to taking', () => {
    const record = readFileSync(RECORD, 'utf8');
    for (const option of [
      /\*\*1\. Change nothing, including the justification\.\*\* Refused/,
      /\*\*2\. Treat PDFs as content, by blanket rule\.\*\* Refused/,
      /\*\*3\. Fingerprint the bytes, per source, where stability is measured\.\*\* This is the serious/,
      /\*\*4\. Add a PDF text extractor\.\*\* Refused for this wave/,
      /\*\*5\. Compare the publisher's validators instead of the document\.\*\* Refused/,
      /\*\*6\. Move them to `manual-only`\.\*\* Refused/,
      /\*\*7\. Re-point each to an HTML equivalent\.\*\* Refused as a blanket/,
    ]) {
      expect(record, `an option is no longer argued: ${option}`).toMatch(option);
    }
  });

  it('keeps the consistency argument that decided it', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(
      record,
      'the audit rule the byte option would contradict is no longer cited',
    ).toMatch(/declares an empty anchor list, which asserts nothing/);
    expect(record, 'the defect it would reintroduce is no longer named').toMatch(
      /precisely the defect `surface\.ts` was written to fix/,
    );
    expect(record, 'the unactionability argument is gone').toMatch(
      /reports that\s*\n?something changed and cannot say what/,
    );
  });

  it('gives a final state for all fourteen', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the per-source table is gone').toMatch(/## 5\. Per-source final state/);
    for (const id of [...PDF_SOURCES, ...SHELL_SOURCES]) {
      /* Wave 124's own table, which records the state this wave left them in. */
      expect(record, `${id} has no recorded final state`).toMatch(
        new RegExp(`\\|\\s*\`${id}\`\\s*\\|\\s*availability-only\\s*\\|`),
      );
    }
  });

  it('records the two findings that were not the question', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the duplicate-document finding is gone').toMatch(
      /\*\*Two source records cite one document\.\*\*/,
    );
    expect(record, 'the reason the audit cannot see it is no longer explained').toMatch(
      /availability mode stores no fingerprint for either/,
    );
    expect(record, 'the mirror finding is gone').toMatch(
      /\*\*A mirror's stability says nothing about currency\.\*\*/,
    );
  });

  it('says what would reopen the decision instead of closing it for good', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the reopening condition is gone').toMatch(/## 7\. What would reopen this/);
    expect(record, 'the record no longer says what argues FOR the refused option').toMatch(
      /Nothing measured in this wave argues against it/,
    );
  });
});

describe('Wave 124 — the corpus did not drift while this was decided', () => {
  it('no source outside the fourteen quietly became availability-only', () => {
    /*
     * The decision is about fourteen named documents. If the count moves, either a source was
     * added to a mode nothing measured supports, or one left without the record saying so.
     */
    const availability = SOURCES.filter(
      (s) => (s as { monitored?: boolean }).monitored && policyFor(s).mode === 'availability',
    ).map((s) => s.id);
    /* Wave 132 moved the nine PDFs to content mode; the five shells are the whole set now. */
    const known = new Set<string>(SHELL_SOURCES);
    const unexpected = availability.filter((id) => !known.has(id));
    expect(
      unexpected,
      `availability-only sources Wave 124 never measured: ${unexpected.join(', ')}`,
    ).toEqual([]);
    expect(availability.length, 'a measured source left availability mode').toBe(known.size);
  });
});
