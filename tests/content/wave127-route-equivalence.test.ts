import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { UNSCOPED_MONITORED_CEILING } from './wave114-evidence-scope-model.test';

/**
 * Wave 127 — the client-rendered residuals, and when a different address is the same document.
 *
 * ---------------------------------------------------------------------------
 * THE FINDING
 * ---------------------------------------------------------------------------
 * Fourteen residuals were recorded as client-rendered. Seven are now resolved, and SIX of those
 * seven needed no new route at all: their pages serve the claim as prose, and the recorded blocker
 * was either wrong when written or has been overtaken.
 *
 * That is a finding about this platform, not about any publisher. A residual is a claim — "the
 * served document does not carry this" — and six of them were not true. Two more were true about
 * what they saw and wrong about what it meant: an unanchored fragment list does not imply there is
 * no sentence elsewhere on the page, and unresolved localisation placeholders in the NAVIGATION do
 * not imply placeholders in the content.
 *
 * ---------------------------------------------------------------------------
 * THE GATE, AND WHY IT IS EIGHT CONDITIONS
 * ---------------------------------------------------------------------------
 * Only one source needed a different address, and a different address is not the same document
 * because it looks like one. The eight conditions are in the record, each drawn from a failure this
 * platform has recorded: a third-party mirror (Wave 124), a citation resting on a dropdown menu
 * (Wave 119), a guessed address (Wave 109), a link that serves HTTP 500 outside a session (Wave
 * 125).
 *
 * The guards below hold the two conditions that are checkable from the corpus — same publisher, and
 * the difference written down — plus the anchors that prove condition 4 was actually tested. The
 * rest are judgements a test cannot make, and the record makes them in writing instead.
 */

const RECORD = 'docs/research/wave-127-client-rendered-residuals.md';

/** Resolved by a scope alone: no route changed, because none was needed. */
const RESOLVED_BY_SCOPE = [
  'ro-politia-de-frontiera-atributii',
  'lv-policijas-koledza-par-mums',
  'uk-cnc-about',
  'nz-police-eligibility',
  'uk-scotland-police-recruitment-portal',
  'es-centro-fotografia-historica-guardia-civil',
] as const;

/** Still residual, with a blocker that now says what was measured. */
const STILL_RESIDUAL = [
  'ar-forces',
  'es-policia-nacional-home',
  'es-ertzaintza-home',
  'ie-garda-about-us',
  'au-victoria-police-about',
  'nz-police-about-us',
  'fi-polamk-site',
] as const;

describe('Wave 127 — the seven resolutions hold', () => {
  it('every resolved source now declares a scope that names something', () => {
    for (const id of [...RESOLVED_BY_SCOPE, 'au-afp-act']) {
      const source = getSource(id);
      expect(source, `${id} is no longer a source`).toBeDefined();
      const anchors = source!.evidenceScope?.anchors ?? [];
      expect(anchors.length, `${id} was resolved without naming anything`).toBeGreaterThan(0);
      for (const anchor of anchors) {
        expect(
          anchor.length,
          `${id} declares an anchor over the audit bound`,
        ).toBeLessThanOrEqual(200);
      }
    }
  });

  it('the six resolved by a scope kept the address they always cited', () => {
    /*
     * The load-bearing half of the finding. If any of these had also been re-pointed, "the blocker
     * was wrong" would be unprovable — a new address explains a new result on its own.
     */
    const addresses: Record<string, RegExp> = {
      'ro-politia-de-frontiera-atributii': /politiadefrontiera\.ro/,
      'lv-policijas-koledza-par-mums': /policijas\.koledza\.gov\.lv/,
      'uk-cnc-about': /gov\.uk\/government\/organisations\/civil-nuclear-constabulary/,
      'nz-police-eligibility': /newcops\.govt\.nz/,
      'uk-scotland-police-recruitment-portal': /scotland\.police\.uk/,
      'es-centro-fotografia-historica-guardia-civil': /guardiacivil\.es/,
    };
    for (const [id, pattern] of Object.entries(addresses)) {
      expect(getSource(id)!.url, `${id} was re-pointed rather than re-read`).toMatch(pattern);
    }
  });

  it('each of the six records that its own earlier reading was wrong or overtaken', () => {
    /*
     * A residual that disappears without explanation reads as work nobody did. Each note has to say
     * the previous reading did not hold, so a later wave can tell a correction from a quiet edit.
     */
    for (const id of RESOLVED_BY_SCOPE) {
      expect(
        getSource(id)!.note ?? '',
        `${id} resolved its residual without saying the earlier reading failed`,
      ).toMatch(/THE EARLIER READING/);
    }
  });

  it('the two that were right about the page and wrong about its meaning say which they were', () => {
    /*
     * These two are not the same class as the other four, and collapsing them would overstate how
     * often publishers changed. Both descriptions were accurate; both inferences were not.
     */
    expect(
      getSource('uk-scotland-police-recruitment-portal')!.note ?? '',
      'the Scottish record no longer distinguishes a wrong reading from a wrong inference',
    ).toMatch(/The criteria are indeed served as an unpunctuated fragment list/);
    expect(
      getSource('es-centro-fotografia-historica-guardia-civil')!.note ?? '',
      'the Spanish record no longer says where the placeholders actually were',
    ).toMatch(/in its NAVIGATION/);
  });
});

describe('Wave 127 — the one source that went through the gate', () => {
  const afp = () => getSource('au-afp-act')!;

  it('cites the Register’s own static route, not the shell and not a third party', () => {
    /*
     * Conditions 1 and 6: same publisher, published format. The old address is the one that could
     * not work, so it must not come back.
     */
    expect(afp().url, 'the Australian Act is no longer cited to the Federal Register').toMatch(
      /^https:\/\/www\.legislation\.gov\.au\/C2004A02068\//,
    );
    expect(
      afp().url,
      'the Act is cited to the shell that assembles it in the browser',
    ).not.toMatch(/\/latest\/text$/);
    expect(afp().url, 'the Act is no longer cited to the Register’s static text').toMatch(
      /\/text\/original\/epub\/OEBPS\//,
    );
  });

  it('uses the same route as the Australian Acts already in the corpus', () => {
    /*
     * Not a new mechanism invented for one source. If the other two ever move off it, this one
     * should be reconsidered with them rather than left alone on a route nothing else uses.
     */
    const siblings = ['au-abf-act-2015', 'au-biosecurity-act-2015']
      .map((id) => getSource(id)?.url ?? '')
      .filter(Boolean);
    expect(siblings.length, 'the Australian sibling Acts are gone').toBe(2);
    for (const url of siblings) {
      expect(url, 'a sibling Australian Act no longer uses the static text route').toMatch(
        /\/text\/original\/epub\/OEBPS\//,
      );
    }
  });

  it('anchors on the section the record cites, not on the Act’s name alone', () => {
    /*
     * Condition 4. "Australian Federal Police" occurs 151 times in that document; on its own it
     * would prove only that the file is about the AFP.
     */
    const anchors = afp().evidenceScope?.anchors ?? [];
    expect(
      anchors,
      'the Australian record no longer anchors on the subsection it cites',
    ).toContain(
      'the provision of police services in relation to the Australian Capital Territory',
    );
  });

  it('records the route change, what the old address served, and the cost of the new one', () => {
    /*
     * Condition 8, plus the thing a later reader most needs: this address pins a COMPILATION. A
     * record that did not say so would read as citing the current Act.
     */
    const note = afp().note ?? '';
    expect(note, 'the route change is no longer recorded').toMatch(/ROUTE CHANGED/);
    expect(note, 'what the old address served is no longer stated').toMatch(
      /metadata panel and table of contents/,
    );
    expect(note, 'the record no longer says the link came from the Register itself').toMatch(
      /the one the Register ITSELF links to/,
    );
    expect(note, 'the compilation caveat is gone').toMatch(
      /pins a COMPILATION rather than the latest text/,
    );
  });
});

describe('Wave 127 — the seven that stay residual stay honest', () => {
  it('none of them quietly acquired a scope', () => {
    for (const id of STILL_RESIDUAL) {
      expect(
        getSource(id)?.evidenceScope,
        `${id} is still listed as a residual but now declares a scope`,
      ).toBeUndefined();
    }
  });

  it('every one is still monitored, so the residual is watched rather than abandoned', () => {
    for (const id of STILL_RESIDUAL) {
      expect(
        (getSource(id) as { monitored?: boolean } | undefined)?.monitored,
        `${id} stopped being monitored instead of being resolved`,
      ).toBe(true);
    }
  });

  it('the resolved ones left the residual list and the unresolved ones did not', () => {
    const residualFile = readFileSync('tests/content/wave116-residual-closure.test.ts', 'utf8');
    for (const id of [...RESOLVED_BY_SCOPE, 'au-afp-act']) {
      expect(
        residualFile,
        `${id} is resolved but still named as a content residual`,
      ).not.toContain(`'${id}':`);
    }
    for (const id of STILL_RESIDUAL) {
      expect(residualFile, `${id} left the residual list without being resolved`).toContain(
        `'${id}':`,
      );
    }
  });
});

describe('Wave 127 — the ratchet came down, and came down to the ledger', () => {
  it('the unscoped ceiling is the ledger’s own open-row count', () => {
    const ledger = readFileSync('docs/research/wave-114-evidence-scope-ledger.md', 'utf8');
    const rows = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`[a-z0-9-]+`.*\|\s*([A-Z-]+)\s*\|\s*$/gm),
    ];
    const open = rows.filter((m) => m[1] === 'RESIDUAL' || m[1] === 'RECLASSIFIED').length;
    expect(rows.length, 'the ledger no longer accounts for every starting offender').toBe(141);
    expect(
      UNSCOPED_MONITORED_CEILING,
      'the ceiling was loosened rather than lowered to the ledger',
    ).toBeLessThanOrEqual(open);
  });

  it('the corpus is actually at the ceiling, not merely under it', () => {
    /*
     * A ceiling far above the real number would pass while meaning nothing. This asserts the two
     * agree, so the next wave inherits a ratchet that still bites.
     */
    const unscoped = SOURCES.filter(
      (s) => (s as { monitored?: boolean }).monitored && !s.evidenceScope,
    ).length;
    expect(unscoped, 'the unscoped set grew past the ceiling').toBeLessThanOrEqual(
      UNSCOPED_MONITORED_CEILING,
    );
    expect(
      UNSCOPED_MONITORED_CEILING - unscoped,
      'the ceiling has drifted above the corpus and stopped measuring anything',
    ).toBeLessThanOrEqual(2);
  });

  it('the seven moved to RESOLVED in the ledger rather than disappearing from it', () => {
    const ledger = readFileSync('docs/research/wave-114-evidence-scope-ledger.md', 'utf8');
    for (const id of [...RESOLVED_BY_SCOPE, 'au-afp-act']) {
      const row = new RegExp(`\\|\\s*\\d+\\s*\\|\\s*\`${id}\`.*\\|\\s*RESOLVED\\s*\\|`);
      expect(ledger, `${id} is resolved in the corpus but not in the ledger`).toMatch(row);
    }
  });
});

describe('Wave 127 — the record states the gate and what it refused', () => {
  it('states all eight conditions, each tied to a recorded failure', () => {
    const record = readFileSync(RECORD, 'utf8');
    for (const condition of [
      /1\. \*\*Same publisher\.\*\*/,
      /2\. \*\*Same document, not a related one\.\*\*/,
      /3\. \*\*The publisher's own link\.\*\*/,
      /4\. \*\*It carries the claim\.\*\*/,
      /5\. \*\*It serves that to a direct request, without a session\.\*\*/,
      /6\. \*\*It is a published format, not an internal endpoint\.\*\*/,
      /7\. \*\*A reader can get there\.\*\*/,
      /8\. \*\*The difference is written down\.\*\*/,
    ]) {
      expect(record, `a gate condition is gone: ${condition}`).toMatch(condition);
    }
    expect(record, 'the conditions are no longer tied to recorded failures').toMatch(
      /each drawn\s*\n?from a failure this platform has actually recorded/,
    );
  });

  it('says how many met the gate, needed it, and failed it', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the gate result is no longer stated').toMatch(
      /\*\*One source met all eight\.\*\* Six others never needed the gate, and seven could not pass it\./,
    );
  });

  it('keeps the finding that six residuals were simply not true', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the main finding is gone').toMatch(
      /\*\*Six of the seven needed no new route at all\.\*\*/,
    );
    expect(record, 'the record no longer says whose failure this was').toMatch(
      /a\s*\n?finding about this platform rather than about any publisher/,
    );
  });

  it('distinguishes a wrong reading from a wrong inference', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the two-class distinction is gone').toMatch(
      /They were wrong about what that meant/,
    );
  });

  it('records the cost of the one route it accepted', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the compilation caveat is gone from the record').toMatch(
      /It pins a \*\*compilation\*\* rather than the latest text/,
    );
    expect(record, 'the record no longer calls that a cost rather than a defect').toMatch(
      /a cost\s*\n?of the route, not a defect of it/,
    );
  });

  it('states what it does not establish, starting with the list it just shortened', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the limits section is gone').toMatch(
      /## 5\. What this wave does not establish/,
    );
    expect(record, 'the record no longer doubts its own surviving list').toMatch(
      /reason to re-read the rest rather than to trust this list/,
    );
    expect(record, 'the record now claims to know why the pages changed').toMatch(
      /cannot be told apart from here/,
    );
  });
});
