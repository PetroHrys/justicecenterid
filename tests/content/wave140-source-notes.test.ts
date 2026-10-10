import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getSource, SOURCES } from '@/content/sources';

/**
 * Wave 140 — source notes say what a document is and supports, not how it was retrieved.
 *
 * Wave 132 cleaned nine notes and left a ceiling of 21 others that still described how a file was
 * parsed ("fetched as a PDF and text-extracted", "read directly as a PDF after the summariser could
 * not decode it"). A wider reading found a second kind of the same leak: notes that spoke of
 * "this session", a browser user-agent, a firewall, "search retrieval" and walls a robot met. All
 * of it is the platform's working method. None of it tells a reader how to interpret a citation.
 *
 * What a reader DOES need was kept, and the second half of this file holds it there: the edition,
 * that a translation is unofficial, that a copy is held by someone other than the publisher, that
 * an official host refused and what was read instead, and that a draft was not used. Removing the
 * mechanics must not be satisfiable by deleting the honesty next to it.
 *
 * The removed wording is recorded in docs/research/wave-140-source-notes.md.
 */

const MECHANICS =
  /text-extract|fetched as a PDF|summari[sz]er|extracted directly from the report PDF|downloaded as the full official PDF|PDF mirror|pdftotext|this session|user-agent|\bWAF\b|search retrieval|bot-wall|every fetch method|confirmed by me|re-fetched in verification/i;

describe('Wave 140 — no note describes how its document was retrieved or parsed', () => {
  it('in the data', () => {
    const offenders = SOURCES.filter((s) => MECHANICS.test(s.note ?? '')).map(
      (s) => `${s.id}: “${(s.note ?? '').match(MECHANICS)![0]}”`,
    );
    expect(offenders, 'notes describing retrieval mechanics').toEqual([]);
  });

  const OUT = 'out';
  const walk = (dir: string, files: string[] = []): string[] => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full, files);
      // robots.txt is a crawler directive file whose `User-Agent:` lines are its syntax, not prose.
      else if (/\.(?:html|txt)$/.test(entry) && entry !== 'robots.txt') files.push(full);
    }
    return files;
  };

  it.skipIf(!existsSync(OUT))('in the exported pages and their payloads', () => {
    /*
     * The whole file, not only its visible text: a note travels in the page's serialised payload
     * too, and that payload reaches every reader's browser.
     */
    const leaks: string[] = [];
    for (const file of walk(OUT)) {
      const found = readFileSync(file, 'utf8').match(MECHANICS);
      if (found) leaks.push(`${file}: “${found[0]}”`);
    }
    expect(leaks, 'exported files carrying retrieval mechanics').toEqual([]);
  });
});

describe('Wave 140 — what a reader needs to interpret a citation stays', () => {
  const note = (id: string) => getSource(id)!.note ?? '';

  it.each([
    ['it-constitution', /official English translation \(October 2023 edition\)/],
    ['pt-constitution', /seventh revision, Constitutional Law 1\/2005/],
    ['cz-constitution', /as amended to Act No\. 98\/2013/],
    ['in-constitution', /"As on 1st May, 2024"/],
    ['gr-constitution', /UNOFFICIAL translation[^.]*Greek text is authoritative/],
    ['cz-listina', /The Czech text is authoritative/],
    ['nl-constitution', /the Dutch text is authoritative/],
    [
      'nz-constitution-act',
      /FAOLEX[\s\S]*does not establish whether the Act has been amended since/,
    ],
    [
      'iccpr',
      /ohchr\.org\/sites\/default\/files\/ccpr\.pdf[\s\S]*nothing in this addition rests on that copy/,
    ],
    ['nist-ir-8351-dna-mixtures', /draft \(NISTIR 8351-DRAFT\) is NOT used/],
    ['echr-convention', /HTTP 403 to an automated request, and IT WAS NEVER READ/],
    [
      'us-18usc-2703-stored-communications',
      /timed out[\s\S]*HTTP 502[\s\S]*Legal Information Institute/,
    ],
    ['fr-cc-etats-exception', /legifrance\.gouv\.fr refuses automated requests/],
    ['ie-courts-service', /copy of the page rather than directly/],
    ['jp-courts-judicial-system', /copy of the official page rather than directly/],
  ])('%s', (id, kept) => {
    expect(note(id), `${id} lost a fact a reader needs`).toMatch(kept);
  });
});
