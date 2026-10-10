import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { SOURCES, getSource } from '@/content/sources';
import { TRAINING_INSTITUTIONS } from '@/content/training-institutions';

/**
 * Wave 153 — Finland's access problems classified, and its pinned statute editions read for what
 * they contain.
 *
 * The record's edition table is held against the source records in both directions: every pinned
 * Finlex open-data source is in the table, and a row that names an amendment not yet in force has a
 * note that names it and says the cited wording is in force now. The refusal classification is held
 * against the reader-facing text: a refusal is described as a refusal of the requests made, never
 * as a property of the page.
 */

const RECORD = 'docs/research/wave-153-finland-access-and-editions.md';
const section = (heading: string) =>
  readFileSync(RECORD, 'utf8').split(heading)[1]!.split('\n## ')[0]!;

const editionRows = () =>
  [
    ...section('## 4. The pinned Finlex editions').matchAll(
      /^\|\s*`([a-z0-9-]+)`\s*\|\s*(\d{8})\s*\|[^|]*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*$/gm,
    ),
  ].map((m) => ({ id: m[1]!, pin: m[2]!, newer: m[3]!, pending: m[4]!, affected: m[5]! }));

describe('Wave 153 — the pinned Finlex editions', () => {
  it('every pinned open-data source is in the record, at the pin its URL carries', () => {
    const pinned = SOURCES.filter((s) => s.url?.startsWith('https://opendata.finlex.fi/'));
    const rows = editionRows();
    expect(rows.map((r) => r.id).sort()).toEqual(pinned.map((s) => s.id).sort());
    for (const row of rows) {
      expect(getSource(row.id)!.url, row.id).toMatch(new RegExp(`fin@${row.pin}$`));
      expect(row.newer, `${row.id} has a newer edition the record accepts`).toBe('none');
    }
  });

  it('a pending amendment is named in the note, with the cited wording said to be in force now', () => {
    const rows = editionRows();
    const pending = rows.filter((r) => r.pending !== 'none');
    expect(pending.map((r) => r.id).sort()).toEqual([
      'fi-maahanmuuttovirasto-156-1995',
      'fi-poliisin-hallinto-110-1992',
      'fi-poliisin-hallinto-asetus-158-1996',
      'fi-tullilaki-304-2016',
    ]);
    for (const row of pending) {
      const act = /^(\d+\/\d{4})/.exec(row.pending)![1]!;
      const note = getSource(row.id)!.note!;
      expect(row.affected, row.id).toMatch(/^no\b/);
      expect(note, `${row.id} does not name ${act} as pending`).toMatch(
        new RegExp(`${act.replace('/', '\\/')}\\. That (Act|Decree) takes effect on`),
      );
      expect(note, row.id).toMatch(/relied on here is in force now/);
    }
    for (const row of rows.filter((r) => r.pending === 'none')) {
      expect(getSource(row.id)!.note!, row.id).not.toMatch(/takes effect on/);
    }
  });
});

describe('Wave 153 — refusals described as refusals of requests', () => {
  it('no Finnish page or note says a host refused "an automated request"', () => {
    const fi = COUNTRY_DOSSIERS.find((d) => d.slug === 'finland')!;
    const text = JSON.stringify(fi);
    expect(text).not.toMatch(/HTTP 403 to an automated request/);
    expect(text).toMatch(
      /raja\.fi, tulli\.fi and migri\.fi each answered HTTP 403 to the requests made/,
    );
    for (const s of SOURCES.filter((x) => x.id.startsWith('fi-'))) {
      expect(s.note ?? '', s.id).not.toMatch(/HTTP 403 to an automated request/);
    }
  });

  it('the monitored pages say what the check from elsewhere found, and claim no re-reading', () => {
    for (const id of [
      'fi-polamk-in-brief',
      'fi-polamk-bachelor',
      'fi-polamk-site',
      'fi-poliisimuseo-in-brief',
    ]) {
      expect(getSource(id)!.note, id).toMatch(/found its text unchanged since it was read/);
    }
    for (const id of ['fi-poliisi-tasks-and-activities', 'fi-intermin-police']) {
      const note = getSource(id)!.note!;
      expect(note, id).toMatch(/CHANGED SINCE READ/);
      expect(note, id).toMatch(/What changed is not known/);
      expect(getSource(id)!.verifiedOn, `${id} was re-dated without being re-read`).toBe(
        '2026-09-19',
      );
    }
  });
});

describe('Wave 153 — equivalence is claim-specific', () => {
  it('the College’s operator rests on the statute that states the claim', () => {
    const college = TRAINING_INSTITUTIONS.find((i) => i.slug === 'poliisiammattikorkeakoulu')!;
    expect(college.operatorSourceId).toBe('fi-poliisin-hallinto-110-1992');
    expect(getSource('fi-poliisin-hallinto-110-1992')!.note).toContain(
      '"Poliisihallituksen alaisia valtakunnallisia yksikköjä ovat keskusrikospoliisi ja Poliisiammattikorkeakoulu"',
    );
    expect(college.sources).toContain('fi-poliisi-tasks-and-activities');
    expect(college.factsVerifiedOn, 'the other facts were not re-read').toBe('2026-09-17');
  });

  it('the interior ministry page, whose claims the statute does not state, was not substituted', () => {
    const fi = COUNTRY_DOSSIERS.find((d) => d.slug === 'finland')!;
    const cited = fi.modules.flatMap((m) => m.sources);
    expect(cited).toContain('fi-intermin-police');
    expect(section('## 3. Equivalence, claim by claim')).toMatch(
      /Rejected: the interior ministry/,
    );
  });
});
