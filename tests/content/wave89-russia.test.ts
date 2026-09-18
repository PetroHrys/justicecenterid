import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { BLOCKED_READINGS } from '@/content/blocked-readings';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 89 — Russia attempted, and declined on access.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A WAVE AND NOT A GAP
 * ---------------------------------------------------------------------------
 * Eight official hosts were tried. One served — the Supreme Court — and it publishes plenum
 * decisions and statistics rather than the Constitution or the federal constitutional laws on the
 * judicial system. A dossier here publishes seven modules and every one must rest on sources read
 * directly; one readable institution cannot carry six of them.
 *
 * Publishing anyway would mean describing a justice system from its supreme court's own account of
 * itself, which is the single-source failure this platform refuses everywhere, and would be least
 * defensible in this instance.
 *
 * ---------------------------------------------------------------------------
 * AND THE ENTRY THAT WAS CAUGHT BEFORE IT SHIPPED
 * ---------------------------------------------------------------------------
 * The prosecution service was about to be registered as a wall on the strength of a 404. A guard
 * refused it, the host root was tested, and the root loads — so the 404 was a guessed path and the
 * office may be perfectly readable. Three programmes in a row have made that mistake; this is the
 * first time a test caught it before it reached the record.
 */

const RECORD = 'docs/research/wave-89-russia-attempted.md';
const doc = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

describe('Wave 89 — nothing about Russia was published', () => {
  it('there is no Russia dossier and no Russia route', () => {
    expect(
      COUNTRY_DOSSIERS.map((d) => d.slug),
      'a Russia dossier was published without the sources to support one',
    ).not.toContain('russia');
    expect(
      PUBLIC_ROUTE_PATHS.filter((p) => p.startsWith('/countries/russia')),
      'a Russia route exists',
    ).toEqual([]);
  });

  it('the readings that would change that are registered', () => {
    const russian = BLOCKED_READINGS.filter((b) => b.id.startsWith('ru-'));
    expect(russian.length, 'the Russian blocked readings are gone').toBeGreaterThanOrEqual(3);
    for (const entry of russian) {
      expect(entry.unblocks.join(' '), `${entry.id} unblocks nothing in Russia`).toMatch(
        /russia\//,
      );
      expect(
        entry.alternativesConsidered.length,
        `${entry.id} names no alternative route to the same fact`,
      ).toBeGreaterThan(0);
    }
  });

  it('the prosecution service is NOT registered as blocked', () => {
    /*
     * The specific thing this wave got wrong and then fixed. Its host root loads; only the path was
     * wrong. Registering it would tell the next attempt not to try a door that is open, which is
     * the exact harm the register is supposed to prevent.
     */
    expect(
      BLOCKED_READINGS.map((b) => b.host),
      'the prosecution service was registered as a wall although its host is live',
    ).not.toContain('epp.genproc.gov.ru');
    expect(doc(), 'the record no longer says the host is live and the path was wrong').toMatch(
      /path wrong, host is live|The root loads/i,
    );
  });
});

describe('Wave 89 — the record is the deliverable', () => {
  it('names every host tried and what each did', () => {
    /*
     * The expensive part of the next attempt is discovering which doors are shut. If the table goes,
     * somebody repeats nine fetches to learn what is already known.
     */
    const text = doc();
    for (const host of [
      'vsrf.ru',
      'ksrf.ru',
      'constitution.ru',
      'kremlin.ru',
      'pravo.gov.ru',
      'sledcom.ru',
      'duma.gov.ru',
    ]) {
      expect(text, `${host} is no longer in the access table`).toContain(host);
    }
  });

  it('records the refusal to route around any of it', () => {
    expect(doc(), 'the refusal to bypass is gone').toMatch(/No bot protection was bypassed/);
    expect(doc(), 'the refusal to use republishers is gone').toMatch(
      /third-party republication|does not treat a republisher/i,
    );
  });

  it('states what is NOT concluded', () => {
    /*
     * The half that keeps the decline honest. "Unreachable from here, on one day, by an automated
     * request" is a different claim from "unreachable", and the second would be wrong.
     */
    const text = doc();
    expect(text, 'the limits of the finding are gone').toMatch(/What is NOT concluded/);
    expect(text, 'the record now claims the documents do not exist').toMatch(
      /That the documents do not exist/,
    );
  });

  it('carries the editorial warning forward rather than settling it', () => {
    /*
     * The decline is on ACCESS. The harder question — that official self-description establishes
     * structure and not independence in practice — was never reached, and the record says so and
     * names the pattern a later attempt should start from.
     */
    const text = doc();
    expect(text, 'the editorial question is no longer recorded').toMatch(
      /establishes structure and not independence in practice/i,
    );
    expect(text, 'the decline is no longer identified as one about access').toMatch(
      /This is an access decline, not an editorial one/,
    );
  });
});
