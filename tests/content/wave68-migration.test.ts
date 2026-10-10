import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { getPolicingStructure } from '@/content/policing-structures';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';
import { policyFor } from '@/monitoring/policy';

/**
 * Wave 68 — the migration, held to the evidence that justified it.
 *
 * ---------------------------------------------------------------------------
 * WHY A MIGRATION NEEDS TESTS AT ALL
 * ---------------------------------------------------------------------------
 * A migration is a set of decisions that look like configuration afterwards. Six months on, the
 * five at-bmi records read as five ordinary sources, and the four manual-only Norwegian ones
 * read as four sources somebody could not be bothered to monitor. Both readings invite the
 * change that undoes the work — "why are these split? let me merge them", "why is this manual?
 * let me point it at the page".
 *
 * So the decisions are asserted with their reasons, and a reader who wants to reverse one has
 * to argue with the evidence rather than with a preference.
 */

const RECORD = 'docs/monitoring/evidence-surfaces.md';
const prose = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

const AT_BMI_FAMILY = [
  'at-bmi',
  'at-bmi-bundespolizei',
  'at-bmi-bundeskriminalamt',
  'at-bmi-dsn',
  'at-bmi-cobra',
];

describe('Wave 68 — at-bmi is resolved by evidence, not by deleting news', () => {
  it('cites a page that states its subject, not the ministry front door', () => {
    /*
     * The defect in one line. https://www.bmi.gv.at/ has a news feed where the structure was
     * assumed to be, and the bodies this citation named were in the site's dropdown navigation.
     * A menu is not a statement.
     */
    for (const id of AT_BMI_FAMILY) {
      const source = getSource(id)!;
      expect(source, `${id} is gone`).toBeDefined();
      expect(source.url, `${id} points back at the ministry front door`).not.toBe(
        'https://www.bmi.gv.at/',
      );
      expect(source.url).toMatch(/^https:\/\/www\.bmi\.gv\.at\/\d{3}\/start\.html$/);
      expect(source.verificationMethod, `${id} was not read`).toBe('content-confirmed');
    }
  });

  it('each record in the family anchors on its own subject', () => {
    /*
     * An anchor is the smallest proof that the region found is the region meant. These are the
     * body names the citations rest on: if the ministry stops naming one on its own page, the
     * anchor fails and an editor is told, instead of a news feed being compared.
     */
    const required: Record<string, string> = {
      'at-bmi': 'Sicherheitsbehörde',
      'at-bmi-bundespolizei': 'neun Landespolizeidirektionen',
      'at-bmi-bundeskriminalamt': 'Bundeskriminalamt',
      'at-bmi-dsn': 'Direktion Staatsschutz und Nachrichtendienst',
      'at-bmi-cobra': 'Einsatzkommando Cobra',
    };
    for (const [id, anchor] of Object.entries(required)) {
      const scope = getSource(id)!.evidenceScope;
      expect(scope, `${id} declares no evidence scope`).toBeDefined();
      expect(scope!.anchors ?? [], `${id} no longer anchors on ${anchor}`).toContain(anchor);
    }
  });

  it('no publisher-specific news rule was added to generic code', () => {
    /*
     * The forbidden shortcut. Deleting elements whose class is "Aktuelles", "news", "teaser" or
     * "carousel" would have quietened at-bmi in one line and would have deleted the fact being
     * monitored on some other page.
     */
    for (const file of [
      'src/monitoring/normalize.ts',
      'src/monitoring/surface.ts',
      'src/monitoring/observe.ts',
      'src/monitoring/policy.ts',
    ]) {
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ');
      expect(
        /Aktuelles|bmi\.gv\.at|['"]news['"]|carousel|teaser|['"]promo['"]/i.test(code),
        `${file} carries a publisher-specific rule`,
      ).toBe(false);
    }
  });

  it('the structural claims cite the page that states them', () => {
    const austria = getPolicingStructure('AT')!;
    for (const question of ['nationalForce', 'federalForce', 'subNationalForces'] as const) {
      expect(
        austria.answers[question].sources,
        `the ${question} answer no longer cites the page that states it`,
      ).toContain('at-bmi-bundespolizei');
    }
    const bka = ROUTED_POLICE_INSTITUTIONS.find(
      (i) => i.slug === 'bundeskriminalamt-osterreich',
    )!;
    expect(bka.sources, 'the Bundeskriminalamt cites the front door again').toContain(
      'at-bmi-bundeskriminalamt',
    );
  });
});

describe('Wave 68 — politiet.no is split by evidence, not uniformly', () => {
  it('the organisation page is observed on the body, with unit anchors', () => {
    /*
     * The one of the five that CAN be monitored: its cited claim is a list of organisational
     * units, and that list arrives in the response as the site's own navigation.
     */
    const scope = getSource('no-politiet-organisasjonen')!.evidenceScope;
    expect(scope?.mode, 'the organisation page went back to the empty main region').toBe(
      'body',
    );
    for (const unit of ['Kripos', 'Økokrim', 'Utrykningspolitiet', 'Politidirektoratet']) {
      expect(scope!.anchors ?? [], `the anchor for ${unit} is gone`).toContain(unit);
    }
  });

  it('every unit page is observed for availability, on a measured reason', () => {
    /*
     * WAVE 71 CORRECTED WAVE 68 TWICE, which is worth more than either decision.
     *
     * Wave 68 made these manual-only because politiet.no "never serves" their text. False: each
     * page renders its prose in custom elements outside the streamed, empty `<main>`, and the
     * conclusion came from fetching ONE page and generalising its shape to four nobody fetched.
     *
     * Wave 71's first answer — body scope with anchors — was right about that and wrong about
     * comparability. Four fetches of each page yield two distinct fingerprints of identical
     * length: the site streams chrome and content in whichever order resolves first.
     *
     * Availability keeps what is true of both: the page is fetched, so a disappearance is
     * caught, and nothing is claimed about content that cannot be honestly compared.
     */
    for (const id of [
      'no-kripos',
      'no-okokrim',
      'no-utrykningspolitiet',
      'no-nasjonalt-id-senter',
    ]) {
      const source = getSource(id)!;
      expect(source, `${id} is gone`).toBeDefined();
      expect(policyFor(source).mode, `${id} is being compared again`).toBe('availability');
    }
  });

  it('an ordinary PDF on the same host is still observed', () => {
    /*
     * The mistake an earlier version of the rule made. The limitation is about pages assembled
     * in a browser, not about the host, and applying it host-first demoted a perfectly ordinary
     * PDF — a rule broader than its evidence, which is this wave's own defect in miniature.
     */
    /*
     * Since Wave 132 that PDF declares an evidence scope and is read for its text, so "observed"
     * now means content mode. What this guards is unchanged: the host rule must not demote it to
     * manual-only, and must not treat it as a client-rendered page.
     */
    const policy = policyFor(getSource('no-politiet-ressursanalyse-2024')!);
    expect(policy.mode).toBe('content');
    expect(policy.eligible).toBe(true);
    expect(policy.expectedContentTypes).toEqual(['application/pdf']);
  });
});

describe('Wave 68 — the baseline moved by the amount it was supposed to', () => {
  const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
    entries: Record<string, { fingerprint?: string; scopeIdentity?: string }>;
  };

  it('no entry holds the fingerprint of an empty document', () => {
    /* The five that did are the reason this programme happened. */
    for (const [id, entry] of Object.entries(baseline.entries)) {
      expect(entry.fingerprint, `${id} still holds the fingerprint of nothing`).not.toBe(
        'd33522d1172cf75fa7cfd66afb2d28b89623366bc8d32097171f6e57e6015984',
      );
    }
  });

  it('no two sources with different URLs share a fingerprint', () => {
    const byDigest = new Map<string, string[]>();
    for (const [id, entry] of Object.entries(baseline.entries)) {
      if (!entry.fingerprint) continue;
      byDigest.set(entry.fingerprint, [...(byDigest.get(entry.fingerprint) ?? []), id]);
    }
    for (const [digest, ids] of byDigest) {
      if (ids.length < 2) continue;
      const urls = new Set(ids.map((id) => getSource(id)?.url));
      expect(
        urls.size,
        `${ids.join(', ')} share ${digest.slice(0, 12)}… across different URLs`,
      ).toBe(1);
    }
  });

  it('every source that declares a scope has that scope recorded in its accepted entry', () => {
    /*
     * The "declared in data, ignored at runtime" check, on the stored state rather than on the
     * code. An entry accepted under a scope must carry it, or comparability is blind.
     */
    for (const source of SOURCES) {
      if (!source.evidenceScope) continue;
      const entry = baseline.entries[source.id];
      if (!entry) continue;
      expect(
        entry.scopeIdentity,
        `${source.id} declares a scope its accepted baseline does not record`,
      ).toBeDefined();
    }
  });
});

describe('Wave 68 — the migration record survives', () => {
  it('keeps the decision and the numbers behind it', () => {
    const text = prose();
    expect(text, 'the migration record is gone').toMatch(/## 8\. What was migrated/);
    expect(text, 'the no-bulk-rebaseline statement is gone').toMatch(
      /\*\*Nothing was mass-rebaselined\*\*/,
    );
    expect(text, 'the empty-document digest is no longer named').toMatch(
      /d33522d1172cf75fa7cfd66afb2d28b89623366bc8d32097171f6e57e6015984/,
    );
    expect(text, 'the count of empty evidence regions is gone').toMatch(
      /Evidence region resolved to nothing\*\* \| \*\*5\*\*/,
    );
  });

  it('records that Wave 68 got politiet.no wrong, and what was wrong about it', () => {
    /*
     * A reversed decision is the easiest thing in a corpus to quietly tidy away, and tidying
     * this one away would delete the most useful sentence in the record: that a shape was
     * generalised from one page to four without fetching them.
     */
    const text = prose();
    expect(text, 'the correction to the politiet.no decision is gone').toMatch(
      /Wave 71 corrected this/,
    );
    expect(text, 'the ordering measurement behind the final answer is gone').toMatch(
      /two distinct fingerprints of identical length/,
    );
    /*
     * Both halves of the correction, because either one alone is misleading. "The prose is
     * served" without the ordering finding invites somebody to re-enable comparison; the
     * ordering finding without "the prose is served" reads as a restatement of Wave 68's
     * original, false, reason.
     */
    expect(text, 'the record no longer says the prose IS served').toMatch(
      /serves its own prose/,
    );
    expect(text, 'the record no longer says why it cannot be compared').toMatch(
      /not ordered deterministically/,
    );
    expect(text, 'the record no longer says what the mistake actually was').toMatch(
      /generalised .{0,80}without fetching/,
    );
    for (const id of [
      'no-kripos',
      'no-okokrim',
      'no-utrykningspolitiet',
      'no-nasjonalt-id-senter',
    ]) {
      expect(text, `${id} is no longer in the politiet.no table`).toMatch(
        new RegExp(`\\\`${id}\\\``),
      );
    }
  });

  it('keeps every member of the at-bmi family in the resolution table', () => {
    const text = prose();
    for (const id of AT_BMI_FAMILY) {
      expect(text, `${id} is no longer in the resolution table`).toMatch(
        new RegExp(`\\\`${id}\\\``),
      );
    }
  });
});
