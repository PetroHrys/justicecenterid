import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { JURISDICTIONS } from '@/content/jurisdictions';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { RECRUITMENT_DESTINATIONS } from '@/content/recruitment-destinations';

/**
 * Wave 76 — England and Wales, and the guard it superseded.
 *
 * ---------------------------------------------------------------------------
 * THE DECISION THIS WAVE OVERTURNED, AND ON WHAT GROUND
 * ---------------------------------------------------------------------------
 * Wave 25.5 asserted that no dossier existed for England and Wales, and said why: "England and
 * Wales is never described as a sovereign state — that is the whole reason it has no dossier,
 * and the reason the entity model was not bent to give it one."
 *
 * The absence WAS the protection. This wave replaces it with a stronger one: the page exists and
 * says what it is. A dossier that states in its summary that England and Wales "is a legal system
 * rather than a state", whose jurisdiction record carries `level: 'legal-system'` under a `gb`
 * parent, and which is labelled on the countries hub as "a legal system, not a state", protects
 * the same thing by saying it rather than by leaving a hole that says nothing.
 *
 * What did NOT change: there is no United Kingdom dossier and there should not be. A page about
 * "UK justice" would be wrong about at least two of the three legal systems in every sentence
 * about policing, prosecution, courts or prisons.
 *
 * ---------------------------------------------------------------------------
 * THE DISCIPLINE EVERY MODULE INHERITS
 * ---------------------------------------------------------------------------
 * Every statutory citation names a PROVISION and records its EXTENT. Four of the five extend to
 * England and Wales and no further; the fifth extends to the whole United Kingdom and disapplies
 * its own duty in Scotland. That is the fact that keeps three legal systems apart, and a wave
 * that cited Act names could not have carried it.
 */

const EW = () => getDossier('england-and-wales')!;

const STATUTES = [
  'ew-police-act-1996-s1',
  'ew-pcc-act-2011-s1',
  'ew-posa-1985-s3',
  'ew-pace-1984-s24',
  'ew-cra-2005-s3',
];

describe('Wave 76 — it is a legal system, and everything says so', () => {
  it('is published, routed, and carries the state’s own country code', () => {
    const dossier = EW();
    expect(dossier.status).toBe('published');
    expect(dossier.countryCode, 'an invented country code was used').toBe('GB');
    expect(PUBLIC_ROUTE_PATHS).toContain('/countries/england-and-wales');
  });

  it('its jurisdiction record is a legal system with the state as parent', () => {
    /*
     * The structural half of the protection. If this record were `country`, every downstream
     * reader of the registry would be entitled to treat England and Wales as a state.
     */
    const jurisdiction = JURISDICTIONS.find((j) => j.id === 'gb-ew');
    expect(jurisdiction, 'the England and Wales jurisdiction record is gone').toBeDefined();
    expect(jurisdiction!.level, 'England and Wales was upgraded to a country').toBe(
      'legal-system',
    );
    expect(jurisdiction!.parentJurisdictionId, 'it lost its parent state').toBe('gb');

    const uk = JURISDICTIONS.find((j) => j.id === 'gb');
    expect(uk, 'the United Kingdom record is gone').toBeDefined();
    expect(
      uk!.legalSystemScope,
      'the United Kingdom was given a legal system of its own, which it does not have',
    ).toBe('none');
  });

  it('never claims sovereignty, anywhere in the dossier', () => {
    const dossier = EW();
    const prose = [
      dossier.summary,
      dossier.officialName ?? '',
      ...(dossier.uncertainty ?? []),
      ...dossier.modules.flatMap((m) =>
        m.blocks.map((b) => ('text' in b ? (b as { text: string }).text : '')),
      ),
    ].join(' ');
    for (const sovereign of [
      /England and Wales is an? (?:sovereign |independent )?(?:country|state|nation)\b/i,
      /the country of England and Wales/i,
    ]) {
      expect(sovereign.test(prose), `the dossier claims sovereignty: ${sovereign}`).toBe(false);
    }
    expect(dossier.summary, 'the summary no longer says what it is').toMatch(
      /legal system rather than a state/i,
    );
  });

  it('no United Kingdom dossier was created alongside it', () => {
    const slugs = COUNTRY_DOSSIERS.map((d) => d.slug);
    expect(slugs).not.toContain('united-kingdom');
    expect(slugs).not.toContain('great-britain');
    expect(slugs).not.toContain('britain');
  });

  it('the three recruitment systems are untouched', () => {
    /*
     * The distinction this dossier was supposed to serve, not erode. If publishing England and
     * Wales had quietly made it stand for the United Kingdom, this is where it would show.
     */
    const names = RECRUITMENT_DESTINATIONS.map((d) => d.countryName);
    expect(names).toContain('England and Wales');
    expect(names).toContain('Scotland');
    for (const collapsed of ['United Kingdom', 'UK', 'Great Britain', 'Britain']) {
      expect(names, `${collapsed} appeared as a single recruitment system`).not.toContain(
        collapsed,
      );
    }
  });
});

describe('Wave 76 — every statute is cited by provision, with its extent', () => {
  it('cites a section, never an Act alone', () => {
    for (const id of STATUTES) {
      const source = getSource(id);
      expect(source, `${id} is gone`).toBeDefined();
      expect(source!.title, `${id} cites an Act without a provision`).toMatch(
        /,\s*section\s*\d/i,
      );
      expect(source!.verificationMethod, `${id} was not read`).toBe('content-confirmed');
    }
  });

  it('anchors on the extent marker it relies on', () => {
    /*
     * The same rule Wave 71 established for the cross-system bodies. This dossier's central
     * claim is that four of these provisions stop at England and Wales; if the marker stopped
     * being watched, a change of extent would compare clean.
     */
    const expected: Record<string, string> = {
      'ew-police-act-1996-s1': 'E+W',
      'ew-pcc-act-2011-s1': 'E+W',
      'ew-posa-1985-s3': 'E+W',
      'ew-pace-1984-s24': 'E+W',
      'ew-cra-2005-s3': 'U.K.',
    };
    /*
     * Wave 134: these sections are read by the provision model, whose scope declares the extent
     * in the publisher's own data notation ("U.K." on the page is "E+W+S+N.I." in the data) and
     * fails when the provision is read with any other. An HTML-anchored scope still counts.
     */
    for (const [id, marker] of Object.entries(expected)) {
      const scope = getSource(id)!.evidenceScope;
      const watched =
        scope?.mode === 'provision'
          ? scope.extent === (marker === 'U.K.' ? 'E+W+S+N.I.' : marker)
          : (scope?.anchors ?? []).includes(marker);
      expect(watched, `${id} no longer watches the extent it relies on`).toBe(true);
    }
  });

  it('states in the dossier that a UK extent is not a uniform UK rule', () => {
    /*
     * The single most useful thing in this dossier, and the easiest to lose in an edit that
     * tidies a long sentence. Section 3 of the Constitutional Reform Act 2005 extends to the
     * whole United Kingdom and then carves Scotland out inside itself.
     */
    const prose = EW()
      .modules.flatMap((m) =>
        m.blocks.map((b) => ('text' in b ? (b as { text: string }).text : '')),
      )
      .join(' ');
    expect(prose, 'the Scottish carve-out inside a UK-extent section is gone').toMatch(
      /legislative competence of the Scottish Parliament/i,
    );
  });
});

describe('Wave 76 — what the dossier refuses to say', () => {
  it('publishes no statistical claim of any kind', () => {
    /*
     * No statistical source was obtained for England and Wales, so no figure may appear. Prison
     * population, capacity, staffing and crime levels are restricted claims on this platform and
     * each needs a dated official source with its own scope and limitation recorded.
     */
    const prose = EW()
      .modules.flatMap((m) =>
        m.blocks.map((b) => ('text' in b ? (b as { text: string }).text : '')),
      )
      .join(' ');
    for (const figure of [
      /\b\d[\d,]*\s*(?:prisoners|people in custody|officers|staff|forces)\b/i,
      /\b43 forces\b/i,
      /\bprison population\b(?!\s*,\s*capacity)/i,
    ]) {
      expect(figure.test(prose), `the dossier publishes a figure: ${figure}`).toBe(false);
    }
  });

  it('says that Scotland and Northern Ireland are not described', () => {
    expect(
      (EW().uncertainty ?? []).join(' '),
      'the dossier stopped saying which systems it does not describe',
    ).toMatch(/Scotland.*Northern Ireland|Northern Ireland.*Scotland/i);
  });

  it('records the two sites that declined an automated request', () => {
    const sources = EW().modules.find((m) => m.moduleId === 'sources')!;
    expect(
      (sources as { uncertainty?: string[] }).uncertainty?.join(' ') ?? '',
      'the refused sources are no longer recorded',
    ).toMatch(/declined an automated request/i);
  });

  it('holds both the prosecution service’s self-description and the statute that qualifies it', () => {
    /*
     * The service says it is independent of government. The statute says its Director acts under
     * the superintendence of a government law officer. Keeping only one of those would make a
     * simpler page and a false one, in whichever direction the edit went.
     */
    const prosecution = EW().modules.find((m) => m.moduleId === 'prosecution')!;
    const prose = prosecution.blocks
      .map((b) => ('text' in b ? (b as { text: string }).text : ''))
      .join(' ');
    expect(prose, 'the service’s claim of independence is gone').toMatch(
      /independent of police and the government/i,
    );
    expect(prose, 'the superintendence provision is gone').toMatch(
      /under the superintendence of the Attorney General/i,
    );
    expect(prosecution.sources).toContain('ew-posa-1985-s3');
    expect(prosecution.sources).toContain('ew-cps-about');
  });
});
