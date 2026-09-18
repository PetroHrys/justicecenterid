import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { JURISDICTIONS } from '@/content/jurisdictions';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';

/**
 * Wave 77 — Scotland and Northern Ireland, completing the three.
 *
 * ---------------------------------------------------------------------------
 * THE POINT OF FINISHING THE SET
 * ---------------------------------------------------------------------------
 * England and Wales alone would have been the most dangerous possible state to leave this in. A
 * reader meeting one United Kingdom legal system on a platform that describes countries would
 * take it for the United Kingdom, and every claim on it would then be wrong about two thirds of
 * the state. The three exist together or the first one misleads.
 *
 * ---------------------------------------------------------------------------
 * AND THE POINT OF PUBLISHING THE THIN ONE
 * ---------------------------------------------------------------------------
 * Northern Ireland is the thinnest dossier on this platform. Two bodies central to the subject
 * decline automated requests — the police service and the police ombudsman — so the oversight
 * module is DEFERRED rather than written around the hole, and the police module describes a
 * statutory duty rather than a service.
 *
 * Publishing that is better than leaving a blank beside the other two. A blank teaches a reader
 * nothing; this teaches them that Northern Ireland is separate, and exactly where the record
 * stops.
 */

const SYSTEMS = ['england-and-wales', 'scotland', 'northern-ireland'];

/**
 * Every string a reader can see on a dossier's pages.
 *
 * Two mutation proofs on the first version of this file went green against text that a reader
 * would plainly have seen: a prison-establishment count placed in the dossier's `uncertainty`
 * array, and a staffing figure placed in the top-level scope callout. Both were invisible to
 * guards that walked `modules[].blocks[].text` and nothing else.
 *
 * A guard over reader-facing prose has to cover every surface that reaches a reader, or the next
 * edit finds the one it missed. This is that surface, in one place, so a new one cannot be added
 * to some scans and forgotten in others.
 */
const readerFacingProse = (dossier: {
  summary?: string;
  officialName?: string;
  uncertainty?: string[];
  blocks?: unknown[];
  modules: unknown[];
}): string => {
  const textOf = (blocks: unknown[] | undefined) =>
    (blocks ?? []).map((b) =>
      b && typeof b === 'object' && 'text' in b ? String((b as { text: unknown }).text) : '',
    );
  return [
    dossier.summary ?? '',
    dossier.officialName ?? '',
    ...(dossier.uncertainty ?? []),
    ...textOf(dossier.blocks),
    ...(dossier.modules as Array<Record<string, unknown>>).flatMap((m) => [
      String(m.title ?? ''),
      String(m.summary ?? ''),
      String(m.deferredReason ?? ''),
      ...((m.uncertainty as string[] | undefined) ?? []),
      ...textOf(m.blocks as unknown[] | undefined),
    ]),
  ].join(' ');
};

describe('Wave 77 — three legal systems, and three only', () => {
  it('all three are published, routed, and none is a state', () => {
    for (const slug of SYSTEMS) {
      const dossier = getDossier(slug);
      expect(dossier, `${slug} is gone`).toBeDefined();
      expect(dossier!.countryCode, `${slug} carries an invented country code`).toBe('GB');
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/${slug}`);

      const jurisdiction = JURISDICTIONS.find((j) => dossier!.jurisdictionIds?.includes(j.id));
      expect(jurisdiction?.level, `${slug} is not recorded as a legal system`).toBe(
        'legal-system',
      );
      expect(jurisdiction?.parentJurisdictionId, `${slug} lost its parent state`).toBe('gb');
    }
  });

  it('still no United Kingdom dossier, and the state has no legal system of its own', () => {
    const slugs = COUNTRY_DOSSIERS.map((d) => d.slug);
    for (const invented of ['united-kingdom', 'great-britain', 'britain']) {
      expect(slugs, `a ${invented} dossier was created`).not.toContain(invented);
    }
    expect(
      JURISDICTIONS.find((j) => j.id === 'gb')!.legalSystemScope,
      'the United Kingdom was given a legal system it does not have',
    ).toBe('none');
  });

  it('each says which systems it does not describe', () => {
    /*
     * The rule that makes three separate dossiers safe. Each one has to disclaim the other two,
     * or a reader who lands on one will generalise from it — which is the exact failure
     * publishing all three was meant to prevent.
     */
    for (const slug of SYSTEMS) {
      const text = (getDossier(slug)!.uncertainty ?? []).join(' ');
      const others = SYSTEMS.filter((s) => s !== slug).map((s) =>
        s === 'england-and-wales'
          ? 'England and Wales'
          : s === 'scotland'
            ? 'Scotland'
            : 'Northern Ireland',
      );
      for (const other of others) {
        expect(text, `${slug} does not say it excludes ${other}`).toContain(other);
      }
    }
  });

  it('Northern Ireland also disclaims Ireland, which is a different state', () => {
    /*
     * The confusion this platform has guarded against since the Ireland pilot, now from the
     * other side. Ireland is a sovereign state; Northern Ireland is part of the United Kingdom.
     */
    const prose = readerFacingProse(getDossier('northern-ireland')!);
    expect(prose, 'Northern Ireland no longer distinguishes itself from Ireland').toMatch(
      /Ireland,? which is a separate sovereign state|is not Ireland/i,
    );
  });

  it('all three appear in the prosecution comparison, on their own sources', () => {
    for (const slug of SYSTEMS) {
      const row = PROSECUTION_STRUCTURES.find((s) => s.countrySlug === slug);
      expect(row, `${slug} is missing from the comparison`).toBeDefined();
      expect(
        row!.asymmetryNote,
        `${slug} does not say what its row leaves unsettled`,
      ).toBeDefined();
    }
  });
});

describe('Wave 77 — Scotland', () => {
  const scotland = () => getDossier('scotland')!;

  it('cites Acts of the Scottish Parliament by section, extending to Scotland', () => {
    for (const id of ['sc-pfra-2012-s1', 'sc-pfra-2012-s6']) {
      const source = getSource(id);
      expect(source, `${id} is gone`).toBeDefined();
      expect(source!.title, `${id} cites an Act without a provision`).toMatch(
        /,\s*section\s*\d/i,
      );
      expect(source!.note, `${id} no longer records its extent`).toMatch(
        /extending to Scotland/i,
      );
    }
  });

  it('keeps the two facts that make it unlike England and Wales', () => {
    /*
     * One national service rather than dozens of territorial forces, and a prosecution service
     * that is also the death investigation authority. Lose either and Scotland reads as England
     * and Wales with different names.
     */
    const prose = readerFacingProse(scotland());
    expect(prose, 'the single national service is no longer stated').toMatch(
      /single service|one national police service|Police Service of Scotland/i,
    );
    expect(prose, 'the death investigation role is gone').toMatch(
      /death investigation authority|investigates? all sudden, suspicious/i,
    );
  });

  it('publishes no figure from a page that carries several', () => {
    /*
     * The Scottish Prison Service's own page states an establishment count and a staffing
     * figure. Both are restricted-claim categories here, and a page that is an organisational
     * self-description is not a statistical source. Neither is republished.
     *
     * Every rendered surface is scanned, not just the blocks. A mutation proof on the first
     * version of this guard put an establishment count into the dossier's `uncertainty` array and
     * the guard passed — and `uncertainty` reaches a reader exactly as a block does. A figure
     * smuggled into a sentence about what is uncertain is still a figure on the page.
     */
    const prose = readerFacingProse(scotland());
    for (const figure of [/\bseventeen\b/i, /\b5,?000 staff\b/i, /\bsixteen\b/i]) {
      expect(figure.test(prose), `Scotland publishes a figure: ${figure}`).toBe(false);
    }
  });
});

describe('Wave 77 — Northern Ireland, and what it refuses to write', () => {
  const ni = () => getDossier('northern-ireland')!;

  it('publishes oversight from the statute, the ombudsman’s site still being unreadable', () => {
    /*
     * SUPERSEDED, and the reasoning is worth keeping because the half that was right is still
     * right.
     *
     * This test used to assert that oversight was DEFERRED, on the ground that the Police
     * Ombudsman answers HTTP 403 and that "an accountability page that omitted the body which
     * investigates the police would describe police accountability by leaving out its centre".
     * That danger was real and the conclusion did not follow: the office is created by statute,
     * the statute is published by The National Archives, and the provisions that matter most were
     * never on the ombudsman's website. The deferral had recorded the route that failed as though
     * it were the only route to the fact.
     *
     * So the assertion inverts, and what it now holds is that the page exists, rests on the Act,
     * and still says the office's own account could not be obtained — because a reader who is not
     * told that will take the absence of the institution's voice for an editorial choice.
     */
    const oversight = ni().modules.find((m) => m.moduleId === 'oversight');
    expect(oversight, 'the oversight module is gone entirely').toBeDefined();
    expect(oversight!.status, 'oversight stopped being published').toBe('published');
    expect(PUBLIC_ROUTE_PATHS).toContain('/countries/northern-ireland/oversight');

    expect(
      oversight!.sources,
      'the oversight page no longer rests on the Act that creates the office',
    ).toContain('ni-police-act-1998-s51');

    const uncertainty = (oversight as { uncertainty?: string[] }).uncertainty ?? [];
    expect(
      uncertainty.join(' '),
      'the page stopped saying the ombudsman’s own account could not be obtained',
    ).toMatch(
      /policeombudsman\.org answers HTTP 403|own account of its work could not be obtained/i,
    );
    expect(uncertainty.join(' '), 'the refusal to bypass the wall is gone').toMatch(
      /No bot protection was bypassed/i,
    );
  });

  it('never uses anything from the two bodies that declined', () => {
    const dossier = ni();
    for (const source of dossier.modules.flatMap((m) => m.sources)) {
      const record = getSource(source);
      expect(record, `${source} does not exist`).toBeDefined();
      expect(
        record!.url ?? '',
        `${source} comes from a host that declined an automated request`,
      ).not.toMatch(/psni\.police\.uk|policeombudsman\.org/);
    }
  });

  it('describes a statutory duty rather than a service it could not read', () => {
    const police = ni().modules.find((m) => m.moduleId === 'law-enforcement')!;
    const prose = police.blocks
      .map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    expect(prose, 'the general duty is no longer the basis of the page').toMatch(
      /to protect life and property/i,
    );
    expect(prose, 'the page stopped saying the service could not be read').toMatch(
      /could not be read|returns HTTP 403/i,
    );
  });

  it('republishes no serving office-holder’s name', () => {
    /*
     * The PPS page names its Director and Deputy Director. A name is the fastest thing on such a
     * page to go out of date, and none of the institutional facts depends on it.
     */
    const prose = readerFacingProse(ni());
    for (const name of ['Stephen Herron', 'Michael Agnew']) {
      expect(prose.includes(name), `a serving office-holder is named: ${name}`).toBe(false);
    }
  });
});
