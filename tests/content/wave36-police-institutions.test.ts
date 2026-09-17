import { describe, expect, it } from 'vitest';
import {
  POLICE_INSTITUTIONS,
  PUBLISHED_POLICE_INSTITUTIONS,
  ROUTED_POLICE_INSTITUTIONS,
  getPoliceInstitution,
  policeInstitutionPath,
  policeInstitutionsByCountry,
} from '@/content/police-institutions';
import { INSTITUTION_TYPES, getInstitutionType } from '@/content/institutions';
import { getProfession } from '@/content/professions';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTE_PATHS, PUBLIC_ROUTES } from '@/content/public-routes';
import { getDossier } from '@/content/dossiers';
import type { PoliceInstitution } from '@/content/types';

/**
 * Wave 36: named police organisations as first-class entities.
 *
 * THE RISK IS DIRECTORY INTEGRITY, AND IT IS DIFFERENT FROM EVERY RISK BEFORE IT.
 *
 * Until this wave the corpus described KINDS of body. Naming real organisations opens a set of
 * failures the rest of the site never faced: a body that does not exist, a defunct one presented
 * as operating, a renamed one counted twice, an invented parent, an official website that was
 * guessed rather than verified, a claim about one force presented as true of a country, or a
 * commercial listing wearing editorial clothes.
 *
 * Each of those is a test below, and each is written so that the guard survives the corpus
 * growing: nothing here enumerates the institutions it expects to find.
 *
 * TWO GUARDS ARE ABOUT WHAT A NAME DOES NOT TELL YOU.
 *
 *   - A federal force is not the national police force, and must not describe itself as one.
 *   - Two institutions sharing a name across two countries do not thereby share a family.
 *
 * Both of those failures are one careless copy-paste away, and both would be invisible on the
 * rendered page to anyone who did not already know the answer.
 */

const ALL = POLICE_INSTITUTIONS;

function textOf(i: PoliceInstitution): string {
  /*
   * The official name is part of the reader-facing text, and it was not here. A mutation that
   * appended "apply now, vacancies open, salary from BWP 60,000" to a name passed every guard
   * in this file, because every guard read the prose and none read the heading it sits under.
   */
  return [
    i.officialName,
    i.acronym ?? '',
    i.summary,
    i.whatItIs,
    i.jurisdictionNote,
    ...i.responsibilities,
    i.oversightNote ?? '',
    ...(i.uncertainty ?? []),
  ].join('\n');
}

describe('Wave 36 — the registry is structurally sound', () => {
  it('publishes a corpus rather than a token sample', () => {
    expect(ROUTED_POLICE_INSTITUTIONS.length).toBeGreaterThanOrEqual(40);
  });

  it('covers many systems, not one region', () => {
    const systems = new Set(ROUTED_POLICE_INSTITUTIONS.map((i) => i.countryCode));
    expect(systems.size).toBeGreaterThanOrEqual(20);
  });

  it('slugs are unique', () => {
    const slugs = ALL.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s carries the fields a named organisation cannot be published without',
    (_slug, i) => {
      expect(i.officialName.trim().length).toBeGreaterThan(0);
      expect(i.countryCode).toMatch(/^[A-Z]{2}(-[A-Z]{2,3})?$/);
      expect(i.countryName.trim().length).toBeGreaterThan(0);
      expect(i.summary.trim().length).toBeGreaterThan(0);
      expect(i.whatItIs.trim().length).toBeGreaterThan(0);
      expect(i.jurisdictionNote.trim().length).toBeGreaterThan(0);
      expect(i.responsibilities.length).toBeGreaterThan(0);
      expect(i.sources.length).toBeGreaterThan(0);
      /*
       * Stated rather than asserted through toMatch: an absent date made this fail with
       * "toMatch expects a string, but got undefined", which names neither the field nor the
       * record. A guard that cannot say what is missing costs whoever hits it an hour.
       */
      expect(
        i.factsVerifiedOn,
        `${i.slug} is published with no date on which its facts were verified`,
      ).toBeDefined();
      expect(i.factsVerifiedOn, `${i.slug} has a malformed facts-verified date`).toMatch(
        /^\d{4}-\d{2}-\d{2}$/,
      );
    },
  );
});

/* ---------------------------------------------------------------------- */
/* 1. A current institution must be source-supported                      */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — sourcing', () => {
  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s cites only sources that exist and were content-confirmed',
    (_slug, i) => {
      expect(i.sources.length).toBeGreaterThan(0);
      for (const id of i.sources) {
        const source = getSource(id);
        expect(source, `unresolved source ${id} on ${i.slug}`).toBeDefined();
        /*
         * HTTP 200 is not content verification, and a status probe is not evidence that a
         * document says what a citation claims. A named organisation rests only on sources
         * someone actually read.
         */
        expect(
          source!.verificationMethod,
          `${i.slug} cites ${id}, which is not content-confirmed`,
        ).toBe('content-confirmed');
      }
    },
  );

  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s cites at least one source whose jurisdiction matches its own system',
    (_slug, i) => {
      const expected = i.countryCode.split('-')[0]!;
      const jurisdictions = i.sources.map((id) => getSource(id)?.jurisdiction);
      expect(
        jurisdictions.some((j) => j === expected || j === i.countryCode),
        `${i.slug} (${i.countryCode}) cites no source scoped to its own jurisdiction: ${jurisdictions.join(', ')}`,
      ).toBe(true);
    },
  );
});

/* ---------------------------------------------------------------------- */
/* 2. Official URL verified                                               */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — official web presence', () => {
  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s publishes an official URL only with the source that established it',
    (_slug, i) => {
      if (!i.officialUrl) {
        expect(
          i.officialUrlSourceId,
          `${i.slug} names a URL source without a URL`,
        ).toBeUndefined();
        return;
      }

      expect(i.officialUrl.startsWith('https://')).toBe(true);
      expect(i.officialUrlSourceId, `${i.slug} publishes a URL with no source`).toBeDefined();

      const source = getSource(i.officialUrlSourceId!);
      expect(source, `${i.slug} URL source does not resolve`).toBeDefined();
      expect(source!.verificationMethod).toBe('content-confirmed');
      expect(i.sources).toContain(i.officialUrlSourceId);

      /*
       * The verifying source must be about the same host. A domain that looks right is not a
       * verified official presence, and this is the guard that stops one being pasted in.
       */
      const host = new URL(i.officialUrl).hostname.replace(/^www\./, '');
      const sourceHost = source!.url ? new URL(source!.url).hostname.replace(/^www\./, '') : '';
      expect(
        sourceHost.endsWith(host) || host.endsWith(sourceHost),
        `${i.slug}: official URL host ${host} is not the host of its verifying source ${sourceHost}`,
      ).toBe(true);
    },
  );

  it('no institution links a social profile as its official presence', () => {
    const social = /(facebook|twitter|x\.com|instagram|linkedin|youtube|tiktok)\./i;
    for (const i of ALL) {
      if (!i.officialUrl) continue;
      expect(social.test(i.officialUrl), `${i.slug} uses a social profile as official`).toBe(
        false,
      );
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 3-6. Status, aliases, renames, historical bodies                       */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — status and identity', () => {
  it('a historical, renamed, merged or replaced body is never routed as current', () => {
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      expect(i.status, `${i.slug} is routed but its status is ${i.status}`).toBe('active');
    }
  });

  it('a body whose current status is not established is never published', () => {
    for (const i of PUBLISHED_POLICE_INSTITUTIONS) {
      expect(i.status).not.toBe('status-not-established');
    }
  });

  it('a former name never becomes a second entity', () => {
    const slugs = new Set(ALL.map((i) => i.slug));
    const officialNames = new Map(ALL.map((i) => [i.officialName.toLowerCase(), i.slug]));

    for (const i of ALL) {
      for (const former of i.formerNames ?? []) {
        const asSlug = former
          .toLowerCase()
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        expect(
          slugs.has(asSlug),
          `${i.slug}: former name ${former} also exists as a slug`,
        ).toBe(false);

        const owner = officialNames.get(former.toLowerCase());
        expect(
          owner ?? i.slug,
          `${i.slug}: former name ${former} is another entity's official name`,
        ).toBe(i.slug);
      }
    }
  });

  it('a renamed, merged or replaced record names the body that now carries it', () => {
    for (const i of ALL) {
      if (i.status === 'renamed' || i.status === 'merged' || i.status === 'replaced') {
        expect(i.successorSlug, `${i.slug} is ${i.status} with no successor`).toBeDefined();
        expect(getPoliceInstitution(i.successorSlug!)).toBeDefined();
      } else {
        expect(
          i.successorSlug,
          `${i.slug} names a successor but is ${i.status}`,
        ).toBeUndefined();
      }
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 7-11. A name is not a function                                          */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — a name is not a function', () => {
  it('a federal force never describes itself as the national police force', () => {
    for (const i of ALL) {
      if (i.level !== 'federal') continue;
      const text = textOf(i).toLowerCase();
      expect(
        /\bthe (single |sole )?national police (force|service)\b/.test(text),
        `${i.slug} is federal but describes itself as the national police force`,
      ).toBe(false);
    }
  });

  it('institutions sharing a name across systems do not thereby share a family', () => {
    const byName = new Map<string, PoliceInstitution[]>();
    for (const i of ALL) {
      const key = i.officialName.toLowerCase();
      const list = byName.get(key);
      if (list) list.push(i);
      else byName.set(key, [i]);
    }

    const shared = [...byName.values()].filter((list) => list.length > 1);
    /*
     * Germany and Austria each have a Bundespolizei and a Bundeskriminalamt, and those pairs
     * are the whole point of this guard. If it ever finds nothing, it has stopped guarding
     * anything and should be revisited rather than left passing vacuously.
     */
    expect(shared.length).toBeGreaterThan(0);

    for (const list of shared) {
      const countries = new Set(list.map((i) => i.countryCode));
      expect(countries.size, `duplicate name ${list[0]!.officialName} inside one system`).toBe(
        list.length,
      );

      for (const i of list) {
        const others = list.filter((o) => o.slug !== i.slug);
        const namesTheOther = others.some((o) => i.whatItIs.includes(o.countryName));
        expect(
          namesTheOther,
          `${i.slug} shares a name with an institution in another system and must say so`,
        ).toBe(true);
      }
    }
  });

  it('a municipal, state, provincial or regional force never claims the whole country', () => {
    const local: PoliceInstitution['level'][] = [
      'municipal',
      'state',
      'provincial',
      'regional',
    ];
    for (const i of ALL) {
      if (!local.includes(i.level)) continue;
      const j = i.jurisdictionNote.toLowerCase();
      expect(
        /\b(the whole( of the)? (country|nation)|nationwide|across the country|whole national territory)\b/.test(
          j,
        ),
        `${i.slug} is ${i.level} but its jurisdiction note claims national reach`,
      ).toBe(false);
    }
  });

  it('a governance body is never described as doing the policing', () => {
    for (const i of ALL) {
      if (i.family !== 'police-governance-body') continue;
      const text = textOf(i).toLowerCase();
      expect(
        /\bpatrols\b|\bmakes arrests\b|\bresponds to emergency calls\b/.test(text),
        `${i.slug} is a governance body but is described as operational`,
      ).toBe(false);
    }
  });

  it('an institution is not a profession and is not an institution type', () => {
    const typeSlugs = new Set(INSTITUTION_TYPES.map((t) => t.slug));
    for (const i of ALL) {
      expect(typeSlugs.has(i.slug), `${i.slug} collides with an institution TYPE slug`).toBe(
        false,
      );
      expect(
        getProfession(i.slug),
        `${i.slug} collides with a profession slug`,
      ).toBeUndefined();
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 12-13. No invented acronym, no invented parent                          */
/* ---------------------------------------------------------------------- */

describe('Wave 57 — a territorial family names its own level', () => {
  /*
   * Six of the twelve families are named after a tier of government, and for those the family
   * and the level are the same fact stated twice. The other six — gendarmerie, border or coast
   * enforcement, criminal investigation, specialist national service, transport police,
   * governance body — legitimately span levels, and forcing them into this rule would be
   * asserting something false about Germany's Bundespolizei and Ireland's Garda alike.
   *
   * Found by a mutation that moved the Ontario Provincial Police to `level: 'national'` while
   * leaving `family: 'provincial-police'`. Every other guard passed, and the page would have
   * told a reader that a provincial service polices Canada.
   */
  const TERRITORIAL: Record<string, string> = {
    'national-police': 'national',
    'federal-police': 'federal',
    'state-police': 'state',
    'provincial-police': 'provincial',
    'regional-police': 'regional',
    'municipal-police': 'municipal',
  };

  it('covers a real share of the corpus, so the rule is not vacuous', () => {
    const covered = ALL.filter((i) => TERRITORIAL[i.family]);
    expect(covered.length, 'no institution is in a territorial family').toBeGreaterThan(30);
  });

  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s does not claim a level its family contradicts',
    (_slug, i) => {
      const expected = TERRITORIAL[i.family];
      if (!expected) return;
      expect(
        i.level,
        `${i.slug} is a ${i.family} at level ${i.level}, which says two different things about the same body`,
      ).toBe(expected);
    },
  );
});

describe('Wave 57 — a body that supervises the police is not filed as one', () => {
  /*
   * The distinction Japan's National Public Safety Commission and Finland's National Police
   * Board forced into the model, asserted from the records' own prose rather than from a list.
   * A mutation refiled Belgium's Comité P — which describes itself as the external oversight
   * body for the police services — as `national-police`, and nothing objected.
   */
  const OVERSIGHT =
    /\b(?:external (?:oversight|control) body|oversight body|monitoring committee|supervises the police|complaints? body)\b/i;

  it('at least one record describes itself in oversight terms, so the rule bites', () => {
    const described = ALL.filter((i) => OVERSIGHT.test(`${i.summary} ${i.whatItIs}`));
    expect(described.length, 'no record describes itself as an oversight body').toBeGreaterThan(
      0,
    );
  });

  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s is filed as a governance body if it describes itself as one',
    (_slug, i) => {
      if (!OVERSIGHT.test(`${i.summary} ${i.whatItIs}`)) return;
      expect(
        i.family,
        `${i.slug} describes itself as an oversight body but is filed as ${i.family}`,
      ).toBe('police-governance-body');
    },
  );
});

describe('Wave 36 — nothing invented', () => {
  it('an acronym is short and alphabetic, never a coined label', () => {
    for (const i of ALL) {
      if (!i.acronym) continue;
      expect(i.acronym.length).toBeLessThanOrEqual(8);
      expect(/^\p{L}{2,8}$/u.test(i.acronym), `${i.slug} acronym ${i.acronym}`).toBe(true);
    }
  });

  it('a stated oversight relationship always has a source behind it', () => {
    for (const i of ALL) {
      if (!i.oversightNote) continue;
      expect(i.sources.length, `${i.slug} states oversight with no source`).toBeGreaterThan(0);
    }
  });

  it('every related organisation, type and profession resolves', () => {
    for (const i of ALL) {
      for (const slug of i.relatedInstitutions ?? []) {
        expect(
          getPoliceInstitution(slug),
          `${i.slug} relates to unresolved organisation ${slug}`,
        ).toBeDefined();
        expect(slug, `${i.slug} relates to itself`).not.toBe(i.slug);
      }
      for (const slug of i.relatedInstitutionTypes ?? []) {
        expect(
          getInstitutionType(slug),
          `${i.slug} relates to unresolved institution type ${slug}`,
        ).toBeDefined();
      }
      for (const slug of i.relatedProfessions ?? []) {
        expect(
          getProfession(slug),
          `${i.slug} relates to unresolved profession ${slug}`,
        ).toBeDefined();
      }
    }
  });

  it('a country slug, where given, resolves to a published dossier', () => {
    for (const i of ALL) {
      if (!i.countrySlug) continue;
      expect(
        getDossier(i.countrySlug),
        `${i.slug} names dossier ${i.countrySlug}`,
      ).toBeDefined();
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 14. No rankings, no commerce                                            */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — no ranking, no commercial leak', () => {
  const RANKING =
    /\b(the best|the worst|top \d|strongest|most powerful|most effective|highest[- ]rated|ranked (first|second|third|\d))\b/i;
  const COMMERCE =
    /\b(buy now|shop now|purchase|affiliate|sponsored|discount|promo code|our partner|book a tour|tickets from)\b/i;
  const FAKE_METRIC =
    /\b(\d+(\.\d+)?\s*(stars?|\/5|out of 5)|aggregate rating|user reviews?)\b/i;
  /*
   * Vacancies are out of scope for this platform, and the boundary is easier to cross by
   * accident than the commercial one: an institution's own page about itself is often half a
   * recruitment advert, and copying its framing brings the advert along. Describing that a
   * body recruits is reference material; telling a reader to apply is not.
   */
  const VACANCY =
    /\b(vacanc(?:y|ies)|apply now|applications? (?:are )?(?:open|now open)|now recruiting|job opening|hiring now|salary from|closing date|interviews? (?:are )?scheduled|submit your application)\b/i;

  it.each(ALL.map((i) => [i.slug, i] as const))('%s carries no ranking language', (_s, i) => {
    expect(RANKING.test(textOf(i)), `${i.slug} ranks an institution`).toBe(false);
  });

  it.each(ALL.map((i) => [i.slug, i] as const))(
    '%s carries no commercial language',
    (_s, i) => {
      expect(COMMERCE.test(textOf(i)), `${i.slug} reads as commercial`).toBe(false);
    },
  );

  it.each(ALL.map((i) => [i.slug, i] as const))('%s carries no rating or review', (_s, i) => {
    expect(FAKE_METRIC.test(textOf(i)), `${i.slug} carries a rating`).toBe(false);
  });

  it.each(ALL.map((i) => [i.slug, i] as const))('%s advertises no vacancy', (_s, i) => {
    expect(VACANCY.test(textOf(i)), `${i.slug} advertises a vacancy`).toBe(false);
  });

  it('no institution publishes staffing, budget or salary figures', () => {
    const NUMBERS =
      /\b\d[\d,.]*\s*(officers|staff|employees|personnel|euros?|dollars?|pounds?)\b/i;
    for (const i of ALL) {
      expect(NUMBERS.test(textOf(i)), `${i.slug} publishes a staffing or money figure`).toBe(
        false,
      );
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 15. Safety                                                              */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — nothing operational', () => {
  /*
   * Assertion-aware. The patterns match an instruction or a described method, not a page
   * saying that it does not publish one. Every institution page states its own limits, and a
   * naive keyword guard would fail on exactly the pages being most careful.
   */
  const OPERATIONAL = [
    /\bhow to (evade|avoid|defeat|disable|intercept|jam)\b/i,
    /\b(room clearing|forced entry|stack formation|breaching technique)\b/i,
    /\bpursuit tactics\b/i,
    /\b(deployment|patrol) (pattern|schedule|route)s?\b/i,
    /\bofficers are (positioned|deployed) (at|in|near)\b/i,
    /\bradio (frequenc|channel)/i,
  ];

  it.each(ALL.map((i) => [i.slug, i] as const))('%s publishes nothing operational', (_s, i) => {
    const text = textOf(i);
    for (const pattern of OPERATIONAL) {
      expect(pattern.test(text), `${i.slug} matches operational pattern ${pattern}`).toBe(
        false,
      );
    }
  });

  it('no institution names a serving individual officer', () => {
    /*
     * Institutional structure only. A named post-holder is personnel data with a shelf life,
     * and the registry has no freshness architecture that could keep one current.
     */
    for (const i of ALL) {
      expect(
        /\b(Commissioner|Chief Constable|Inspector-General|Kapolri)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/.test(
          textOf(i),
        ),
        `${i.slug} names an individual office-holder`,
      ).toBe(false);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 16-17. Character integrity, routing and canonical ownership            */
/* ---------------------------------------------------------------------- */

describe('Wave 36 — rendering and routing integrity', () => {
  it('no record carries control characters, replacement characters or mojibake', () => {
    const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD]/;
    const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00E2\u0080|\u00C2[\u00A0-\u00BF]/;
    for (const i of ALL) {
      const text = [
        textOf(i),
        i.officialName,
        i.englishName ?? '',
        ...(i.formerNames ?? []),
      ].join('\n');
      expect(CONTROL.test(text), `${i.slug} carries a control or replacement character`).toBe(
        false,
      );
      expect(MOJIBAKE.test(text), `${i.slug} carries mojibake`).toBe(false);
    }
  });

  it('international names survive intact', () => {
    /*
     * Names carrying diacritics and non-Latin-1 marks from across the corpus. If a bad
     * encoding pass ever damages the registry, these are where it shows first.
     */
    const names = ALL.map((i) => i.officialName);
    expect(names).toContain('An Garda S\u00edoch\u00e1na');
    expect(names).toContain('Policie \u010cesk\u00e9 republiky');
    expect(names).toContain('S\u00fbret\u00e9 du Qu\u00e9bec');
    expect(names).toContain('Pol\u00edcia Judici\u00e1ria');
    expect(names).toContain('Gendarmer\u00eda Nacional Argentina');
    expect(names).toContain('Kepolisian Negara Republik Indonesia');
    /*
     * Wave 57's additions. A canary list only works if it grows with the corpus: a mutation
     * that stripped the diacritics from Poliția de Frontieră Română passed every check here,
     * because the guard was watching six names chosen in Wave 36 and the registry had since
     * more than doubled.
     */
    expect(names).toContain('Poli\u021bia de Frontier\u0103 Rom\u00e2n\u0103');
    expect(names).toContain('Landespolizei');
    expect(names).toContain('Bayerische Polizei');
    expect(names).toContain('Fiscale Inlichtingen- en Opsporingsdienst');
    expect(names).toContain('Comit\u00e9 permanent de contr\u00f4le des services de police');
    /*
     * Wave 65's additions. A canary list that stops growing stops working: Wave 57's diacritics
     * slipped past a six-name list chosen in Wave 36, and the corpus has grown twice since.
     * These add the marks the existing entries did not cover — a Hungarian double acute, a
     * Norwegian slashed O, a Danish ligature, and a right single quotation mark inside a name,
     * which is the one most likely to be mangled by a careless quote-normalising edit.
     */
    expect(names).toContain('Rend\u0151rs\u00e9g');
    expect(names).toContain('\u00d8kokrim');
    expect(names).toContain('National enhed for S\u00e6rlig Kriminalitet');
    expect(names).toContain('Policia de la Generalitat - Mossos d\u2019Esquadra');
  });

  it('every routed institution has a registry route, and nothing else does', () => {
    const paths = new Set(PUBLIC_ROUTE_PATHS);
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      expect(paths.has(policeInstitutionPath(i)), `${i.slug} has no route`).toBe(true);
    }
    const unrouted = ALL.filter((i) => !ROUTED_POLICE_INSTITUTIONS.includes(i));
    for (const i of unrouted) {
      expect(paths.has(policeInstitutionPath(i)), `${i.slug} is routed but should not be`).toBe(
        false,
      );
    }
  });

  it('the hub exists and every institution route hangs beneath it', () => {
    expect(PUBLIC_ROUTE_PATHS).toContain('/police-organisations');
    const routes = PUBLIC_ROUTES.filter((r) => r.kind === 'police-institution');
    expect(routes.length).toBe(ROUTED_POLICE_INSTITUTIONS.length);
    for (const r of routes) {
      expect(r.parent).toBe('/police-organisations');
    }
  });

  it('the route family does not collide with the institution TYPE family', () => {
    const typePaths = new Set(
      PUBLIC_ROUTES.filter((r) => r.kind === 'institution').map((r) => r.path),
    );
    for (const i of ROUTED_POLICE_INSTITUTIONS) {
      expect(typePaths.has(policeInstitutionPath(i))).toBe(false);
    }
  });

  it('/institutions remains a TYPE taxonomy — no named organisation leaked into it', () => {
    /*
     * The Wave 35 architecture decision, asserted rather than merely documented. If a later
     * wave starts hanging websites and operating statuses off institution types, this fails
     * before the taxonomy quietly becomes a directory.
     */
    for (const type of INSTITUTION_TYPES) {
      expect(
        Object.prototype.hasOwnProperty.call(type, 'officialUrl'),
        `${type.slug} has grown an officialUrl — the taxonomy is being used as a directory`,
      ).toBe(false);
      expect(type.temporalScope).toBeDefined();
    }
  });

  it('the hub groups by system and loses nothing', () => {
    const groups = policeInstitutionsByCountry();
    const total = groups.reduce((n, g) => n + g.institutions.length, 0);
    expect(total).toBe(ROUTED_POLICE_INSTITUTIONS.length);
    expect(new Set(groups.map((g) => g.countryCode)).size).toBe(groups.length);
  });
});
