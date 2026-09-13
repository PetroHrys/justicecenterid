import { describe, expect, it } from 'vitest';
import {
  HERITAGE_INSTITUTIONS,
  PUBLISHED_HERITAGE_INSTITUTIONS,
  ROUTED_HERITAGE_INSTITUTIONS,
  getHeritageInstitution,
  heritageInstitutionPath,
  heritageInstitutionsByOperator,
} from '@/content/heritage-institutions';
import { getPoliceInstitution } from '@/content/police-institutions';
import { getSource } from '@/content/sources';
import { getDossier } from '@/content/dossiers';
import { getHistoryEntry } from '@/content/history';
import { PUBLIC_ROUTE_PATHS, PUBLIC_ROUTES } from '@/content/public-routes';
import type { HeritageInstitution } from '@/content/types';

/**
 * Wave 39: police heritage — museums, archives and collections.
 *
 * THE FAILURES THIS FAMILY MAKES AVAILABLE ARE NEW.
 *
 *   1. A MUSEUM THAT DOES NOT EXIST. Heritage institutions are small, often unlinked, and
 *      easy to half-remember. Every entry must rest on a source the institution or its
 *      government published, content-confirmed.
 *
 *   2. AN ARCHIVE DESCRIBED AS A MUSEUM. A museum interprets objects for a public; an archive
 *      keeps records for research. Sending a researcher to the wrong kind of building is a
 *      real cost, and the distinction is typed rather than left to prose.
 *
 *   3. A VISITOR GUIDE IN EDITORIAL CLOTHING. Opening hours, prices and booking links decay
 *      within months and turn a knowledge page into a listing. None of them appear, and a
 *      guard says so.
 *
 *   4. AN IMAGE WITHOUT A LICENCE. This is the family where that temptation is strongest —
 *      thirteen institutions holding hundreds of thousands of photographs between them. Not
 *      one image is published, and the Guardia Civil's photographic centre is recorded
 *      precisely as the case that proves the rule.
 *
 *   5. PRESENTISM AND FOUNDATION MYTHS. "The oldest", "the first", "the father of modern
 *      policing" — the vocabulary of heritage writing is made of unsourceable superlatives.
 *
 * THE PEEL FINDING IS INHERITED, NOT REOPENED. Wave 18 established, from the Home Office's own
 * publication, that there is no evidence linking the nine principles to Robert Peel and that
 * Rowan and Mayne are the LIKELY authors. A guard asserts that page still exists and still
 * hedges in that direction.
 */

const ALL = HERITAGE_INSTITUTIONS;

function textOf(h: HeritageInstitution): string {
  return [
    h.summary,
    h.whatItPreserves,
    h.scopeNote,
    h.operator,
    h.accessNote ?? '',
    ...h.uncertainty,
  ].join('\n');
}

describe('Wave 39 — the registry is structurally sound', () => {
  it('publishes a real corpus across several countries', () => {
    expect(ROUTED_HERITAGE_INSTITUTIONS.length).toBeGreaterThanOrEqual(10);
    const countries = new Set(ROUTED_HERITAGE_INSTITUTIONS.map((h) => h.countryCode));
    expect(countries.size).toBeGreaterThanOrEqual(8);
  });

  it('slugs are unique', () => {
    const slugs = ALL.map((h) => h.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(ALL.map((h) => [h.slug, h] as const))(
    '%s carries the fields a heritage entry cannot be published without',
    (_slug, h) => {
      expect(h.officialName.trim().length).toBeGreaterThan(0);
      expect(h.operator.trim().length).toBeGreaterThan(0);
      expect(h.summary.trim().length).toBeGreaterThan(20);
      expect(h.whatItPreserves.trim().length).toBeGreaterThan(30);
      expect(h.scopeNote.trim().length).toBeGreaterThan(30);
      expect(h.uncertainty.length, `${h.slug} states no limits`).toBeGreaterThan(0);
      expect(h.sources.length).toBeGreaterThan(0);
      expect(h.factsVerifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(h.countryCode).toMatch(/^[A-Z]{2}(-[A-Z]{2,3})?$/);
    },
  );
});

/* ---------------------------------------------------------------------- */
/* 1-2. The institution exists, and is the kind of thing it says it is     */
/* ---------------------------------------------------------------------- */

describe('Wave 39 — every institution is real and correctly classified', () => {
  it.each(ALL.map((h) => [h.slug, h] as const))(
    '%s rests only on content-confirmed sources',
    (_slug, h) => {
      for (const id of h.sources) {
        const source = getSource(id);
        expect(source, `${h.slug} cites missing source ${id}`).toBeDefined();
        expect(
          source!.verificationMethod,
          `${h.slug} cites ${id}, which is not content-confirmed`,
        ).toBe('content-confirmed');
      }
    },
  );

  it.each(ALL.map((h) => [h.slug, h] as const))(
    '%s cites a source scoped to its own country',
    (_slug, h) => {
      const expected = h.countryCode.split('-')[0]!;
      const jurisdictions = h.sources.map((id) => getSource(id)?.jurisdiction);
      expect(
        jurisdictions.some((j) => j === expected || j === h.countryCode),
        `${h.slug} cites no source for ${h.countryCode}: ${jurisdictions.join(', ')}`,
      ).toBe(true);
    },
  );

  it('an archive is not described as a museum, and a museum is not described as an archive', () => {
    for (const h of ALL) {
      if (h.kind === 'archive' || h.kind === 'photographic-archive') {
        expect(
          /\bthe museum\b|\bexhibits? (?:to|for) the public\b/i.test(h.whatItPreserves),
          `${h.slug} is an archive but is described as exhibiting`,
        ).toBe(false);
      }
      if (h.kind === 'museum') {
        expect(
          /\bis the national archive\b/i.test(h.summary),
          `${h.slug} is a museum but is described as an archive`,
        ).toBe(false);
      }
    }
  });

  it('the operator is always named, and never assumed to be the police', () => {
    /*
     * The finding this family exists to surface. If every institution were marked as run by a
     * police service, someone has assumed rather than checked — three of these are not.
     */
    const kinds = new Set(ALL.map((h) => h.operatorKind));
    /*
     * FOUR, not three. The corpus has four distinct operator kinds, and a mutation proof that
     * reclassified a single non-police institution as police-run slipped past a threshold of
     * three. A guard that survives the thing it exists to catch is not a guard.
     */
    expect(
      kinds.size,
      'the operator kinds have collapsed — someone has assumed rather than checked',
    ).toBeGreaterThanOrEqual(4);
    expect(
      ALL.filter((h) => h.operatorKind !== 'police-service').length,
      'every institution is recorded as police-run, which is not what the research found',
    ).toBeGreaterThanOrEqual(4);
    for (const h of ALL) {
      expect(h.operator.trim().length).toBeGreaterThan(5);
    }
  });

  it('the Canadian centre is still recorded as independent of the force it documents', () => {
    const rcmp = getHeritageInstitution('rcmp-heritage-centre');
    expect(rcmp).toBeDefined();
    expect(rcmp!.operatorKind).toBe('independent-non-profit');
    expect(rcmp!.operator).toMatch(/not owned, operated, or funded by the RCMP/i);
  });
});

/* ---------------------------------------------------------------------- */
/* 3. No visitor data, no commercial leak                                  */
/* ---------------------------------------------------------------------- */

describe('Wave 39 — a knowledge page, not a listing', () => {
  it('no entry publishes opening hours or an admission price', () => {
    for (const h of ALL) {
      const text = textOf(h);
      expect(
        /\b\d{1,2}[:.]\d{2}\s*(?:am|pm|–|-|to)\s*\d{1,2}[:.]\d{2}/i.test(text),
        `${h.slug} publishes opening hours`,
      ).toBe(false);
      expect(
        /\b(?:[£$€]\s?\d|\d+\s*(?:kr|kroner|euros?)\b|\badmission costs\b|\bticket price\b)/i.test(
          text,
        ),
        `${h.slug} publishes an admission price`,
      ).toBe(false);
      expect(
        /\bopen (?:on )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(
          text,
        ),
        `${h.slug} publishes opening days`,
      ).toBe(false);
    }
  });

  it('no entry carries a booking link, an affiliate link or a call to visit', () => {
    for (const h of ALL) {
      const text = textOf(h);
      expect(
        /\b(book (?:now|tickets|your visit)|buy tickets|get tickets|affiliate|sponsored|plan your visit today|don’t miss)\b/i.test(
          text,
        ),
        `${h.slug} reads as a commercial listing`,
      ).toBe(false);
      if (h.officialUrl) {
        expect(
          /tickets|booking|shop|store|eventbrite|tripadvisor|getyourguide/i.test(h.officialUrl),
          `${h.slug} links to a ticketing or review host`,
        ).toBe(false);
      }
    }
  });

  it('no entry rates or ranks an institution', () => {
    const RANKING =
      /\b(the best|must[- ]see|world[- ]class|finest|unmissable|top \d|the greatest|highest[- ]rated)\b/i;
    for (const h of ALL) {
      expect(RANKING.test(textOf(h)), `${h.slug} rates an institution`).toBe(false);
    }
  });

  it('an access statement always carries the date it was read', () => {
    for (const h of ALL) {
      if (!h.accessNote) continue;
      expect(
        /\b20\d\d-\d\d-\d\d\b|\bRead on\b|\bas at\b|\bAs stated\b/i.test(h.accessNote),
        `${h.slug} states access without a date`,
      ).toBe(true);
    }
  });

  it('a visitor or object count is never presented as an independently verified fact', () => {
    for (const h of ALL) {
      const claimsCount = /\b\d[\d,]*\s*(?:visitors|objects|photographs|images|items)\b/i.test(
        textOf(h),
      );
      if (!claimsCount) continue;
      expect(
        h.uncertainty.some((u) =>
          /own figure|not independently verified|not republished|were not independently/i.test(
            u,
          ),
        ) || /its own|the museum’s own|by its own account|it holds/i.test(textOf(h)),
        `${h.slug} gives a count without attributing it`,
      ).toBe(true);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 4. No image, and the licensing rule stated                              */
/* ---------------------------------------------------------------------- */

describe('Wave 39 — no image without verified rights', () => {
  it('the heritage family carries no images at all', () => {
    /*
     * Structural: the type has no `images` field, so an image cannot be attached without a
     * schema change that would have to pass the Wave 33 image-policy guard first.
     */
    for (const h of ALL) {
      expect(Object.prototype.hasOwnProperty.call(h, 'images'), `${h.slug} has images`).toBe(
        false,
      );
      expect(Object.prototype.hasOwnProperty.call(h, 'image'), `${h.slug} has an image`).toBe(
        false,
      );
    }
  });

  it('the photographic archive records that no reuse rights were found', () => {
    /*
     * The case that proves the rule: an archive of more than 200,000 historical photographs
     * with no published licence. If this entry ever stops saying so, someone has either found
     * a licence — in which case the note should say what it is — or stopped looking.
     */
    const centre = getHeritageInstitution('centro-de-fotografia-historica-guardia-civil');
    expect(centre).toBeDefined();
    expect(centre!.kind).toBe('photographic-archive');
    expect(centre!.uncertainty.join(' ')).toMatch(/NO REUSE RIGHTS ARE STATED/i);
    expect(centre!.accessNote).toMatch(/not a licence for REUSE/i);
  });
});

/* ---------------------------------------------------------------------- */
/* 5. No foundation myths, no presentism                                   */
/* ---------------------------------------------------------------------- */

describe('Wave 39 — no unsourced superlatives, no presentism', () => {
  it('no entry claims a first, an oldest or an inventor without attributing the claim', () => {
    /*
     * ASSERTION-AWARE AND ATTRIBUTION-AWARE. "Australia's largest collection of Kelly Gang
     * armour" is publishable because it is quoted as the museum's own claim and the
     * uncertainty note says it was not independently verified. An unattributed superlative is
     * not.
     */
    const SUPERLATIVE =
      /\b(the (?:first|oldest|earliest) [a-z ]{3,40}(?:in the world|anywhere|ever)|father of modern policing|invented (?:modern )?policing|birthplace of policing)\b/i;
    for (const h of ALL) {
      expect(SUPERLATIVE.test(textOf(h)), `${h.slug} carries an unsourced superlative`).toBe(
        false,
      );
    }
  });

  it('an institution claiming to be largest or oldest attributes the claim where it makes it', () => {
    /*
     * Checked against the ASSERTING fields only. A first draft searched the whole record
     * including `uncertainty`, so a superlative moved into the summary still passed because
     * the uncertainty note further down mentioned the word "own". The attribution has to be
     * where the claim is, not somewhere else on the page.
     */
    /*
     * COMPARATIVE superlatives only. "The oldest image the centre holds dates from 1857" is a
     * statement about one archive's own holdings and needs no independent verification; "the
     * largest collection in Australia" is a claim about everyone else's, and does. A first
     * draft failed to separate them and demanded a doubt note for a fact that carries none.
     */
    const COMPARATIVE =
      /\b(largest|biggest|oldest)\b[^.]{0,60}\b(in the world|anywhere|in [A-Z][a-z]+|of any|than any)\b/;
    const ATTRIBUTED = /it describes as|its own|by its own account|in its own words|states|"/;
    for (const h of ALL) {
      const sentences = [h.summary, h.whatItPreserves, h.scopeNote]
        .join('\n')
        .split(/(?<=[.!?])\s+|\n+/);
      /*
       * Checked SENTENCE BY SENTENCE. A record-level check passed a mutation that moved an
       * unattributed superlative into one field while another field kept the attribution —
       * the guard read the whole record and found the word somewhere.
       */
      for (const sentence of sentences) {
        if (!COMPARATIVE.test(sentence)) continue;
        expect(
          ATTRIBUTED.test(sentence),
          `${h.slug} claims a superlative without attributing it in the same sentence: ${sentence}`,
        ).toBe(true);
        expect(
          h.uncertainty.some((u) => /not independently verified|own claim|its own/i.test(u)),
          `${h.slug} claims a superlative without recording the doubt`,
        ).toBe(true);
      }
    }
  });

  it('no entry equates a historical body with a modern institution', () => {
    const PRESENTISM =
      /\b(watchmen were (?:the )?(?:first )?police officers|was the (?:modern )?police force of the (?:middle ages|eighteenth century)|the medieval police)\b/i;
    for (const h of ALL) {
      expect(PRESENTISM.test(textOf(h)), `${h.slug} is presentist`).toBe(false);
    }
  });

  it('the Peel attribution finding is preserved and still hedged', () => {
    /*
     * Wave 18's finding, which this wave inherits rather than reopens. The Home Office says
     * there is NO EVIDENCE of a link to Peel and that the Commissioners are the LIKELY authors.
     * Replacing one confident attribution with another would repeat the error in the opposite
     * direction, so the hedge is part of the finding.
     */
    const entry = getHistoryEntry('who-wrote-the-principles-of-policing');
    expect(entry, 'the Peel provenance page must still exist').toBeDefined();
    const text = [...entry!.definition, ...entry!.whatTheSourcesSay, ...entry!.whyItMatters]
      .map((b) => (b.kind === 'paragraph' || b.kind === 'callout' ? b.text : ''))
      .join('\n');
    expect(text).toMatch(/no evidence of any link to Robert Peel/i);
    expect(text).toMatch(/likely/i);
    expect(entry!.sources).toContain('uk-homeoffice-policing-by-consent');
  });
});

/* ---------------------------------------------------------------------- */
/* Routing, connectivity and rendering                                     */
/* ---------------------------------------------------------------------- */

describe('Wave 39 — routing, connectivity and rendering', () => {
  it('every related police institution resolves', () => {
    for (const h of ALL) {
      for (const slug of h.relatedInstitutions ?? []) {
        expect(
          getPoliceInstitution(slug),
          `${h.slug} names unresolved institution ${slug}`,
        ).toBeDefined();
      }
    }
  });

  it('every country slug resolves to a published dossier', () => {
    for (const h of ALL) {
      if (!h.countrySlug) continue;
      expect(getDossier(h.countrySlug), `${h.slug} names ${h.countrySlug}`).toBeDefined();
    }
  });

  it('an official URL is published only with the source that established it', () => {
    for (const h of ALL) {
      if (!h.officialUrl) {
        expect(
          h.officialUrlSourceId,
          `${h.slug} names a URL source with no URL`,
        ).toBeUndefined();
        continue;
      }
      expect(h.officialUrl.startsWith('https://')).toBe(true);
      expect(h.officialUrlSourceId, `${h.slug} publishes a URL with no source`).toBeDefined();
      expect(h.sources).toContain(h.officialUrlSourceId);
      const source = getSource(h.officialUrlSourceId!)!;
      const host = new URL(h.officialUrl).hostname.replace(/^www\./, '');
      const sourceHost = source.url ? new URL(source.url).hostname.replace(/^www\./, '') : '';
      expect(
        sourceHost.endsWith(host) || host.endsWith(sourceHost),
        `${h.slug}: URL host ${host} is not the host of its verifying source ${sourceHost}`,
      ).toBe(true);
    }
  });

  it('every routed institution hangs beneath the heritage hub, and nothing else does', () => {
    const paths = new Set(PUBLIC_ROUTE_PATHS);
    expect(paths.has('/police-heritage')).toBe(true);
    for (const h of ROUTED_HERITAGE_INSTITUTIONS) {
      expect(paths.has(heritageInstitutionPath(h)), `${h.slug} has no route`).toBe(true);
    }
    const routes = PUBLIC_ROUTES.filter((r) => r.kind === 'heritage-institution');
    expect(routes.length).toBe(ROUTED_HERITAGE_INSTITUTIONS.length);
    for (const r of routes) expect(r.parent).toBe('/police-heritage');
  });

  it('only fact-checked, published institutions are routed', () => {
    for (const h of ROUTED_HERITAGE_INSTITUTIONS) {
      expect(h.review).toBe('fact-checked');
      expect(h.contentStatus).toBe('published');
    }
    expect(PUBLISHED_HERITAGE_INSTITUTIONS.length).toBeGreaterThanOrEqual(
      ROUTED_HERITAGE_INSTITUTIONS.length,
    );
  });

  it('the hub grouping loses nothing', () => {
    const groups = heritageInstitutionsByOperator();
    const total = groups.reduce((n, g) => n + g.institutions.length, 0);
    expect(total).toBe(ROUTED_HERITAGE_INSTITUTIONS.length);
  });

  it('no record carries control characters, replacement characters or mojibake', () => {
    const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD]/;
    const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00E2\u0080|\u00C2[\u00A0-\u00BF]/;
    for (const h of ALL) {
      const text = [textOf(h), h.officialName, h.englishName ?? ''].join('\n');
      expect(CONTROL.test(text), `${h.slug} carries a control character`).toBe(false);
      expect(MOJIBAKE.test(text), `${h.slug} carries mojibake`).toBe(false);
    }
  });

  it('international names survive intact', () => {
    const names = ALL.map((h) => h.officialName);
    expect(names).toContain('Muzeum Policie České republiky');
    expect(names).toContain('Polizeihistorische Sammlung');
    expect(names).toContain('Centro de Fotografía Histórica de la Guardia Civil');
    expect(names).toContain('Poliisimuseo');
  });
});
