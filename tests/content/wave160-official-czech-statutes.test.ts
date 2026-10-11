import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSource, SOURCES } from '@/content/sources';
import { getInstitutionType } from '@/content/institutions';
import { getGuide } from '@/content/guides';
import { TIMELINE } from '@/content/timeline';
import { monitoredSources } from '@/monitoring/policy';
import { parseEditionAddress, STATUTE_FRAGMENTS_VERSION } from '@/monitoring/esbirka';
import { scopeIdentity } from '@/monitoring/surface';

/**
 * Wave 160 — official Czech statutes, monitored as fixed editions.
 *
 * Seven statutes cited by the forensic, border and oversight pages are enrolled, each read from the
 * official Collection of Laws through the statute reader and accepted on its own. The General
 * Inspection Act, until now cited from an unofficial consolidation, is cited from its official
 * edition, and every claim resting on it was re-read there; four sentences that said more than the
 * Act does were corrected, and the prosecution half of the account now rests on the Criminal
 * Procedure Code, which says it, rather than on the Act, which does not.
 */

const ENROLLED = [
  'cz-zdravotni-sluzby-372-2011',
  'cz-policie-273-2008',
  'cz-ochrana-hranic-191-2016',
  'cz-pobyt-cizincu-326-1999',
  'cz-celni-sprava-17-2012',
  'cz-act-341-2011-consolidated',
  'cz-trestni-rad-141-1961',
] as const;

/* Cited, read and current, but not enrolled: the recorded cost decision (docs/research/wave-160-…). */
const DEFERRED = [
  'cz-azyl-325-1999',
  'cz-veterinarni-166-1999',
  'cz-rostlinolekarska-326-2004',
];

type Entry = {
  normalizerVersion?: string;
  scopeIdentity?: string;
  acceptedOn?: string;
  url?: string;
  fingerprint?: string;
  currencyDigest?: string;
};
const entries = (
  JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
    entries: Record<string, Entry>;
  }
).entries;

const pageText = (o: unknown): string => JSON.stringify(o);

describe('Wave 160 — the enrolled statutes are fixed editions, observed and accepted one by one', () => {
  it.each(ENROLLED)('%s', (id) => {
    const s = getSource(id)!;
    expect(s.monitored, id).toBe(true);
    expect(s.evidenceScope?.mode).toBe('statute-fragments');
    expect(s.evidenceScopeReason?.kind).toBe('official-statute-fragments');
    expect(s.evidenceScope?.provisions?.length ?? 0).toBeGreaterThan(0);
    /* The observation address names exactly the edition the reader is sent to. */
    const edition = parseEditionAddress(s.observationUrl!);
    expect(edition, `${id} observes something other than one edition`).toBeDefined();
    expect(s.url).toBe(`https://e-sbirka.gov.cz${edition!.edition}`);
    /* Accepted under the corrected reader, with the scope the record declares. */
    const e = entries[id]!;
    expect(e, `${id} was enrolled without an accepted observation`).toBeDefined();
    expect(e.acceptedOn).toBe('2026-10-10');
    expect(e.normalizerVersion).toBe(STATUTE_FRAGMENTS_VERSION);
    expect(e.scopeIdentity).toBe(scopeIdentity(s.evidenceScope));
    expect(e.fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(e.currencyDigest).toMatch(/^[0-9a-f]{64}$/);
  });

  it('enrols these seven and no other statute-fragments source, and defers three by recorded cost', () => {
    const readers = SOURCES.filter((s) => s.evidenceScope?.mode === 'statute-fragments').map(
      (s) => s.id,
    );
    expect(readers.toSorted()).toEqual([...ENROLLED].toSorted());
    for (const id of DEFERRED) {
      const s = getSource(id)!;
      expect(new URL(s.url!).hostname).toBe('e-sbirka.gov.cz');
      expect(s.monitored, `${id} was enrolled without a capacity decision`).not.toBe(true);
    }
  });

  it('stays under the 275 ceiling without raising it', () => {
    expect(monitoredSources(SOURCES).length).toBe(270);
  });

  it('keeps reading and decoding detail out of what readers see', () => {
    for (const id of [...ENROLLED, ...DEFERRED]) {
      const s = getSource(id)!;
      const reader = `${s.title} ${s.note}`;
      expect(reader, `${id} shows processing detail to readers`).not.toMatch(
        /JSON|fragment|sbr-cache|decod|assembled in the browser|statute-fragments|fingerprint/i,
      );
      /* What readers do see: the edition and where it comes from. */
      expect(s.note, id).toMatch(/version in force from/);
      expect(s.note, id).toMatch(/official Collection of Laws/);
    }
  });
});

describe('Wave 160 — the General Inspection Act, from its official edition', () => {
  const act = getSource('cz-act-341-2011-consolidated')!;
  const code = getSource('cz-trestni-rad-141-1961')!;

  it('cites the official edition, not an unofficial consolidation', () => {
    expect(act.url).toBe('https://e-sbirka.gov.cz/sb/2011/341/2026-01-01');
    expect(act.publisher).toMatch(/Sbírka zákonů \(e-Sbírka/);
    expect(act.verifiedOn).toBe('2026-10-10');
    /* The Collection's own promulgation date, as every other e-Sbírka record gives it. */
    expect(act.publishedOn).toBe('2011-11-23');
    expect(act.note).toMatch(/replaces an unofficial consolidation/);
  });

  it('records the alert as the Act words it — a reply only when asked, a review only for its own staff', () => {
    expect(act.note).toMatch(/if the person asks, tells them within 30 days/);
    expect(act.note).toMatch(/may ask a superior to review how an alert was handled/);
    expect(act.note).not.toMatch(/reply within 30 days/);
  });

  it('cites the transitional sections that actually carry each transfer', () => {
    expect(act.note).toMatch(/§§ 69-71/);
    expect(act.note).not.toMatch(/§§ 68-70/);
  });

  it('separates detecting from investigating for the inspection’s own members', () => {
    expect(act.note).toMatch(/but not by its own members or staff/);
    expect(code.note).toMatch(/§ 161\(4\)/);
    expect(code.note).toMatch(/koná státní zástupce/);
  });

  it('rests the indictment on the Criminal Procedure Code, which says it', () => {
    expect(act.note).not.toMatch(/státní zástupce decides the prosecution question/);
    expect(code.note).toMatch(/státní zástupce podá obžalobu/);
    const investigative = getInstitutionType('independent-police-investigative-body')!;
    const stages = getGuide('police-complaints-vs-criminal-investigation')!;
    for (const page of [investigative, stages]) {
      expect(page.sources).toContain('cz-trestni-rad-141-1961');
    }
  });

  it('records that the cited provisions read identically in every listed future version', () => {
    expect(act.note).toMatch(/1 January 2027 and 1 July 2027 \(compared on 2026-10-10\)/);
    expect(code.note).toMatch(/1 January 2027 \(compared on 2026-10-10\)/);
  });
});

describe('Wave 160 — consumers say what the Act says, and no more', () => {
  const investigative = pageText(getInstitutionType('independent-police-investigative-body'));
  const complaints = pageText(getInstitutionType('independent-police-complaints-body'));

  it('no longer says Czechia must turn away non-criminal matters — the Act requires it to accept alerts', () => {
    expect(investigative).not.toMatch(/both are required to turn away/);
    expect(investigative).toMatch(/Norway’s body is required to turn away/);
  });

  it('no longer says the predecessor was judged too close, or that the whole staff and budget moved', () => {
    expect(investigative).not.toMatch(/judged too close/);
    expect(investigative).not.toMatch(/whole staff and budget/);
    expect(investigative).toMatch(/its police officers unless either side declined/);
  });

  it('says who takes a case to court, and does not say the inspection never opens a prosecution', () => {
    expect(investigative).toMatch(/the state prosecutor files the indictment/);
    expect(investigative).not.toMatch(/It does not prosecute —/);
  });

  it('limits the no-complaints statement to the forces the inspection investigates', () => {
    expect(complaints).toMatch(/provides none for the forces it investigates/);
  });

  it('keeps the timeline entry, which the Act’s own amendment of the procedure code supports', () => {
    const entry = TIMELINE.find((t) => t.id === 'czechia-gibs-2011')!;
    expect(entry.sources).toEqual(['cz-act-341-2011-consolidated']);
    expect(entry.displayDate).toBe('6 November 2011');
    expect(getSource('cz-act-341-2011-consolidated')!.note).toMatch(
      /§ 72, which amended the Criminal Procedure Code/,
    );
  });
});

describe('Wave 160 — currency notes match the editions the service lists', () => {
  it('records the undated future version of the Aliens Act instead of saying none is listed', () => {
    const s = getSource('cz-pobyt-cizincu-326-1999')!;
    expect(s.note).not.toMatch(/no later version is listed/);
    expect(s.note).toMatch(/listed with no effective date set/);
  });

  it('compares the autopsy provision with both listed future versions', () => {
    expect(getSource('cz-zdravotni-sluzby-372-2011')!.note).toMatch(
      /1 January 2027 and 1 January 2028/,
    );
  });

  it('compares the customs provision with both listed future versions', () => {
    expect(getSource('cz-celni-sprava-17-2012')!.note).toMatch(
      /1 January 2027 and 1 July 2027/,
    );
  });
});
