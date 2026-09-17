import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ROUTED_TRAINING_INSTITUTIONS,
  TRAINING_INSTITUTIONS,
  getTrainingInstitution,
  trainingInstitutionPath,
} from '@/content/training-institutions';
import { getPoliceInstitution } from '@/content/police-institutions';
import { getSource } from '@/content/sources';
import { PUBLIC_ROUTES, PUBLIC_ROUTE_PATHS } from '@/content/public-routes';
import { TRAINING_FUNCTIONS } from '@/content/types';

/**
 * Wave 58 - the training-institution family, and the threshold that gates it.
 *
 * ---------------------------------------------------------------------------
 * THE THRESHOLD IS THE POINT, NOT THE FAMILY
 * ---------------------------------------------------------------------------
 * Wave 35 specified this family and refused to build it. Wave 43 re-ran the question and
 * refused again. Both recorded the same threshold: twelve or more institutions
 * content-confirmed on official sources, across at least six systems, each with canonical name,
 * operator, official URL, active status and at least one training function.
 *
 * A threshold that only ever gets checked by the wave that clears it is not a threshold. These
 * tests hold BOTH halves - the institution count and the system count - so that removing either
 * one fails, and so that the route family cannot go on existing if a later wave takes the
 * corpus below the bar that justified creating it.
 */

const OUT = 'out';
const hasBuild = existsSync(OUT);
const HUB = '/police-training-institutions';

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (entry.endsWith('.html')) out.push(path);
  }
  return out;
}

describe('Wave 58 - the publication threshold, both halves', () => {
  it('publishes at least twelve institutions', () => {
    expect(
      ROUTED_TRAINING_INSTITUTIONS.length,
      'the family exists only because twelve institutions cleared the bar; below that the route family must not exist',
    ).toBeGreaterThanOrEqual(12);
  });

  it('spans at least six distinct systems', () => {
    /*
     * The half most likely to be quietly dropped, because twelve institutions from three
     * countries would look like coverage in a count and would not be. Asserted separately so
     * that deleting either assertion fails a differently named test.
     */
    const systems = new Set(ROUTED_TRAINING_INSTITUTIONS.map((i) => i.countryCode));
    expect(
      systems.size,
      'twelve institutions concentrated in a few systems is not the coverage the threshold asked for',
    ).toBeGreaterThanOrEqual(6);
  });

  it('every published institution carries all five facts the threshold requires', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(i.officialName.trim().length, `${i.slug} has no canonical name`).toBeGreaterThan(
        0,
      );
      expect(i.operator.trim().length, `${i.slug} has no stated operator`).toBeGreaterThan(0);
      expect(i.officialUrl, `${i.slug} has no official URL`).toBeDefined();
      expect(i.status, `${i.slug} is published without being active`).toBe('active');
      expect(
        i.trainingFunctions.length,
        `${i.slug} states no training function`,
      ).toBeGreaterThan(0);
    }
  });

  it('the route family exists if and only if the threshold is met', () => {
    /*
     * The structural half of the gate. If a later wave empties the registry, this asserts that
     * the hub and its pages went with it rather than becoming an empty indexable route.
     */
    const detailRoutes = PUBLIC_ROUTES.filter((r) => r.path.startsWith(`${HUB}/`));
    if (ROUTED_TRAINING_INSTITUTIONS.length >= 12) {
      expect(PUBLIC_ROUTE_PATHS).toContain(HUB);
      expect(detailRoutes.length).toBe(ROUTED_TRAINING_INSTITUTIONS.length);
    } else {
      expect(PUBLIC_ROUTE_PATHS, 'a thin hub below threshold').not.toContain(HUB);
      expect(detailRoutes, 'detail routes below threshold').toEqual([]);
    }
  });
});

describe('Wave 58 - the hub states counts it derives', () => {
  it.skipIf(!hasBuild)('the hub reports the real institution and system counts', () => {
    /*
     * A hub that says "12 institutions across 12 systems" from a literal, or that groups by
     * the wrong field, tells a reader the family is broader than it is. Both are single-edit
     * changes and neither was caught: the counts are the only place on the page where the
     * threshold is visible to somebody who will never read a test.
     */
    const html = readFileSync(join(OUT, 'police-training-institutions.html'), 'utf8');
    const main = /<main[\s\S]*?<\/main>/.exec(html)?.[0] ?? '';
    const systems = new Set(ROUTED_TRAINING_INSTITUTIONS.map((i) => i.countryCode)).size;
    expect(
      main,
      `the hub does not state ${ROUTED_TRAINING_INSTITUTIONS.length} institutions across ${systems} systems`,
    ).toContain(
      `${ROUTED_TRAINING_INSTITUTIONS.length} institutions across ${systems} systems`,
    );
  });

  it.skipIf(!hasBuild)('the hub carries no application or fee call to action either', () => {
    /*
     * The per-page check below covered the twelve detail pages and not the hub, which is the
     * page a reader reaches first and the one most likely to acquire a call to action.
     */
    const main =
      /<main[\s\S]*?<\/main>/.exec(
        readFileSync(join(OUT, 'police-training-institutions.html'), 'utf8'),
      )?.[0] ?? '';
    const FORBIDDEN =
      /apply now|enrol now|enroll now|tuition|course fee|scholarship|book your place/gi;
    const affirmative = [...main.matchAll(FORBIDDEN)].filter((m) => {
      const before = main.slice(Math.max(0, m.index - 80), m.index);
      return !/\b(?:no|not|never|without)\b/i.test(before);
    });
    expect(
      affirmative.map((m) => m[0]),
      'the hub reads like a prospectus',
    ).toEqual([]);
  });
});

describe('Wave 58 - a provider is not a recruiting authority', () => {
  it('every record answers the recruitment question explicitly', () => {
    /*
     * Required rather than optional, because the default of an absent field is "the reader
     * assumes". This is the confusion that costs someone an application sent to a school.
     */
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(['no', 'yes-stated', 'not-established']).toContain(i.recruitingAuthority);
    }
  });

  it('a claimed recruiting role says what it rests on', () => {
    /*
     * Requiring a source was not enough: every record cites sources, so the check passed for a
     * mutation that simply flipped Denmark's school to `yes-stated`. A claim that an institution
     * recruits is the one claim on these pages that can send a person to the wrong place, so it
     * has to be explained in the record and not merely accompanied by a citation.
     */
    const claiming = ROUTED_TRAINING_INSTITUTIONS.filter(
      (i) => i.recruitingAuthority === 'yes-stated',
    );
    for (const i of claiming) {
      expect(
        i.sources.length,
        `${i.slug} claims a recruiting role with no source`,
      ).toBeGreaterThan(0);
      expect(
        i.admissionsNote,
        `${i.slug} claims a recruiting role without saying what the claim rests on`,
      ).toBeTruthy();
    }
  });

  it.skipIf(!hasBuild)(
    'every page states who runs the institution, in its exported HTML',
    () => {
      /*
       * `operator` is the field the threshold would not bend on — five reachable academies are
       * absent from this corpus because no page said who runs them. Requiring it in the record
       * and then not rendering it would make that refusal pointless: the reader would be in
       * exactly the position the missing five were rejected for.
       */
      for (const i of ROUTED_TRAINING_INSTITUTIONS) {
        const main =
          /<main[\s\S]*?<\/main>/.exec(
            readFileSync(join(OUT, `${trainingInstitutionPath(i).slice(1)}.html`), 'utf8'),
          )?.[0] ?? '';
        expect(main, `${i.slug} does not tell a reader who runs it`).toContain('Who runs it');
        /* And the operator's own words, not just the label. */
        const words = i.operator
          .replace(/[^A-Za-z ]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length > 5);
        expect(
          words.length,
          `${i.slug} has an operator with nothing to match on`,
        ).toBeGreaterThan(0);
        expect(main, `${i.slug} renders the label without the operator`).toContain(words[0]!);
      }
    },
  );

  it.skipIf(!hasBuild)('every page states the recruitment answer in its exported HTML', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      const file = join(OUT, `${trainingInstitutionPath(i).slice(1)}.html`);
      expect(existsSync(file), `${i.slug} was not exported`).toBe(true);
      const main = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'))?.[0] ?? '';
      /* Proved on the OUTPUT, not on the record: a field nobody renders protects nobody. */
      expect(main, `${i.slug} does not tell a reader whether it recruits`).toMatch(
        /Not a recruiting authority|States a role in recruitment|Not established/,
      );
    }
  });
});

describe('Wave 58 - "academy" and "university" are not applied to everything', () => {
  it('the honest degree value is actually used', () => {
    /*
     * The UI renders `degreeAward`, and the vocabulary has three values precisely so that
     * "the page does not say" cannot collapse into "no". This asserts the honest value is
     * actually used, so the distinction is not decorative.
     */
    const notEstablished = ROUTED_TRAINING_INSTITUTIONS.filter(
      (i) => i.degreeAward === 'not-established',
    );
    expect(
      notEstablished.length,
      'every institution suddenly has a resolved degree status, which the sources do not support',
    ).toBeGreaterThan(0);
  });

  it('a record that claims to award degrees says so in its own prose', () => {
    /*
     * `degreeAward` is a three-value field and the honest value is the common one. What was not
     * checked is the other direction: a record could be flipped to `awards-degrees` without a
     * word of its prose supporting it, and the page would then render a badge saying the
     * institution states its own degree-awarding status when it states nothing of the kind.
     *
     * Only one record claims it, and it earns the claim precisely: the DHPol describes itself
     * as a university whose status was made explicit in North Rhine-Westphalian higher
     * education law, and names the master's degree it exists to run.
     */
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      if (i.degreeAward !== 'awards-degrees') continue;
      const prose = `${i.summary} ${i.whatItIs}`;
      expect(
        /\b(?:degree|university|master|bachelor|doctoral|Hochschule|universit)\w*/i.test(prose),
        `${i.slug} claims to award degrees and its own description never mentions one`,
      ).toBe(true);
    }
  });

  it('no record asserts degree equivalence across jurisdictions', () => {
    const EQUIVALENCE =
      /equivalent to|equivalen(?:ce|t) (?:in|with|across)|recognised across|recognized across|same as a degree/i;
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      const prose = [
        i.summary,
        i.whatItIs,
        i.admissionsNote ?? '',
        ...(i.uncertainty ?? []),
      ].join('\n');
      expect(EQUIVALENCE.test(prose), `${i.slug} asserts degree equivalence`).toBe(false);
    }
  });

  it('the family is not routed as "police academies"', () => {
    /*
     * The naming decision, asserted. "Academy" is wrong for the German police university and
     * for CEPOL, and a URL is the hardest thing in this codebase to change later.
     */
    expect(PUBLIC_ROUTE_PATHS).toContain(HUB);
    for (const path of PUBLIC_ROUTE_PATHS) {
      expect(path, 'a police-academies route family appeared').not.toMatch(
        /^\/(?:police-)?academies/,
      );
    }
  });
});

describe('Wave 58 - no course modelling, and no commerce', () => {
  it('the model has no field for tuition, deadlines, outcomes or rankings', () => {
    const types = readFileSync('src/content/types.ts', 'utf8');
    const model = /export interface TrainingInstitution \{[\s\S]*?\n\}/.exec(types)?.[0] ?? '';
    expect(model.length, 'the TrainingInstitution interface was not found').toBeGreaterThan(0);
    for (const forbidden of [
      'tuition',
      'fee',
      'deadline',
      'acceptanceRate',
      'employmentRate',
      'salary',
      'ranking',
      'rating',
      /*
       * `reviews`, not `review`. Every content record in this corpus carries an editorial
       * `review: ReviewStatus` field, so the bare word matched the model's own provenance
       * field and reported it as a student-review feature. A guard that fires on the thing it
       * is supposed to protect is a guard that gets deleted.
       */
      'reviews',
      'studentReviews',
      'courses',
      'intake',
    ]) {
      expect(
        new RegExp(`^\\s*${forbidden}\\??:`, 'im').test(model),
        `the model grew a ${forbidden} field`,
      ).toBe(false);
    }
  });

  it.skipIf(!hasBuild)(
    'the exported output emits no Course or commerce structured data',
    () => {
      const types = new Set<string>();
      for (const file of walk(OUT)) {
        for (const match of readFileSync(file, 'utf8').matchAll(
          /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
        )) {
          let parsed: unknown;
          try {
            parsed = JSON.parse(match[1]!.replace(/&quot;/g, '"'));
          } catch {
            continue;
          }
          const collect = (node: unknown): void => {
            if (Array.isArray(node)) node.forEach(collect);
            else if (node && typeof node === 'object') {
              const value = (node as Record<string, unknown>)['@type'];
              if (typeof value === 'string') types.add(value);
              if (Array.isArray(value)) value.forEach((v) => types.add(String(v)));
              Object.values(node as Record<string, unknown>).forEach(collect);
            }
          };
          collect(parsed);
        }
      }
      expect(types.size, 'no structured data was parsed at all').toBeGreaterThan(0);
      for (const forbidden of [
        'Course',
        'CourseInstance',
        'EducationalOccupationalProgram',
        'JobPosting',
        'Product',
        'Offer',
        'AggregateRating',
        'Review',
      ]) {
        expect(types, `the output declares ${forbidden}`).not.toContain(forbidden);
      }
    },
  );

  it.skipIf(!hasBuild)('no training page carries an application or fee call to action', () => {
    /*
     * Matched AFFIRMATIVELY. The first version of this guard fired on every page, because each
     * one carries a disclaimer saying it publishes "no ranking, rating, endorsement, tuition
     * figure or admission advice" — the guard read the page's statement of its own correctness
     * and reported it as the violation. That is the fourth time a guard in this repository has
     * done that, so the fix here is structural: a match only counts when the words immediately
     * before it do not negate it.
     */
    const FORBIDDEN =
      /apply now|enrol now|enroll now|tuition|course fee|scholarship|book your place/gi;
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      const file = join(OUT, `${trainingInstitutionPath(i).slice(1)}.html`);
      const main = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'))?.[0] ?? '';
      const affirmative = [...main.matchAll(FORBIDDEN)].filter((m) => {
        const before = main.slice(Math.max(0, m.index - 80), m.index);
        return !/\b(?:no|not|never|without)\b/i.test(before);
      });
      expect(
        affirmative.map((m) => m[0]),
        `${i.slug} reads like a prospectus`,
      ).toEqual([]);
    }
  });
});

describe('Wave 58 - every fact is sourced', () => {
  it('the operator of every institution cites a content-confirmed source', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      const source = getSource(i.operatorSourceId);
      expect(
        source,
        `${i.slug} operator source ${i.operatorSourceId} does not resolve`,
      ).toBeDefined();
      expect(
        source!.verificationMethod,
        `${i.slug} rests its operator on a source that was not content-confirmed`,
      ).toBe('content-confirmed');
    }
  });

  it('every official URL is backed by a content-confirmed source on the same host', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      if (!i.officialUrl) continue;
      expect(i.officialUrl.startsWith('https://')).toBe(true);
      expect(i.officialUrlSourceId, `${i.slug} publishes a URL with no source`).toBeDefined();
      const source = getSource(i.officialUrlSourceId!);
      expect(source, `${i.slug} URL source does not resolve`).toBeDefined();
      expect(source!.verificationMethod).toBe('content-confirmed');
      const host = new URL(i.officialUrl).hostname.replace(/^www\./, '');
      const sourceHost = source!.url ? new URL(source!.url).hostname.replace(/^www\./, '') : '';
      expect(
        sourceHost.endsWith(host) || host.endsWith(sourceHost),
        `${i.slug}: official URL host ${host} is not the host of its verifying source ${sourceHost}`,
      ).toBe(true);
    }
  });

  it('every acronym appears in a source the institution cites', () => {
    const unsupported: string[] = [];
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      if (!i.acronym) continue;
      const cited = [...i.sources, i.operatorSourceId]
        .map((id) => getSource(id))
        .map((s) => `${s?.title ?? ''}\n${s?.note ?? ''}\n${s?.publisher ?? ''}`)
        .join('\n');
      if (!cited.includes(i.acronym)) unsupported.push(`${i.slug} (${i.acronym})`);
    }
    expect(unsupported, 'acronyms that appear in none of their sources').toEqual([]);
  });

  it('an operator is an operating relation, not an accreditation or a supervision', () => {
    /*
     * The seven relations Wave 62 required this corpus to keep apart:
     *
     *   established by · operated by · supervised by · funded by · attached to ·
     *   academically accredited by · recruits supplied by
     *
     * They are not synonyms, and the two that most easily pass for ownership are accreditation
     * and supervision. The Netherlands academy is a case in point: the NVAO judges the quality
     * of its higher education and the Inspectie judges its courses, and NEITHER of them runs
     * it — it is part of the police and answers to a ministry. A record that named the NVAO as
     * its operator would be wrong in a way no other field would catch.
     *
     * So an operator statement that reaches for accreditation, supervision, funding or
     * affiliation language must ALSO say what the operating relation is. Today none of them
     * does, which is why the family was publishable at all.
     */
    const NOT_OPERATION =
      /\b(?:accredit\w*|supervis\w*|inspect\w*|audit\w*|fund(?:ed|s|ing)?|affiliat\w*|recognis\w*|recogniz\w*|quality[- ]assur\w*)\b/i;
    const OPERATION =
      /\b(?:part of|belong\w*|borne(?: jointly)? by|subordinate to|department of|agency of|unit of|division of|operated by|established by|founded|constitut\w*|transferred|composition|runs|whose staff|under the)\b/i;

    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(i.operator.trim().length, `${i.slug} has an empty operator`).toBeGreaterThan(10);
      if (NOT_OPERATION.test(i.operator)) {
        expect(
          OPERATION.test(i.operator),
          `${i.slug} describes an accreditation, supervision or funding relationship as if it were the operator, and says nothing about who actually runs the institution`,
        ).toBe(true);
      }
    }
  });

  it('every operatorInstitutionSlug resolves to a published police organisation', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      if (!i.operatorInstitutionSlug) continue;
      expect(
        getPoliceInstitution(i.operatorInstitutionSlug),
        `${i.slug} names operator ${i.operatorInstitutionSlug}, which does not resolve`,
      ).toBeDefined();
    }
  });

  it('slugs are unique and do not collide with the organisation family', () => {
    const slugs = TRAINING_INSTITUTIONS.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(getTrainingInstitution(slug), `${slug} does not resolve`).toBeDefined();
      expect(
        getPoliceInstitution(slug),
        `${slug} is both a training institution and a police organisation`,
      ).toBeUndefined();
    }
  });

  it('every training function used is in the declared vocabulary', () => {
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      for (const fn of i.trainingFunctions) {
        expect(TRAINING_FUNCTIONS, `${i.slug} uses unknown function ${fn}`).toContain(fn);
      }
    }
  });
});

describe('Wave 58 - nothing operational, nothing personal', () => {
  it('no record names a serving individual', () => {
    /* Directors and chief executives appear on the sources. None is published. */
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      const prose = `${i.summary}\n${i.whatItIs}\n${i.operator}`;
      expect(prose, `${i.slug} names an individual`).not.toMatch(
        /\b(?:Chief Executive|Director|Rector|Commissioner|Kommandant)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/,
      );
    }
  });

  it('no record carries a ranking, rating or superlative', () => {
    const SUPERLATIVE =
      /\b(?:best|leading|top|world-class|most (?:respected|prestigious)|largest provider|oldest|finest|premier)\b/i;
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      const prose = [i.summary, i.whatItIs, i.operator, i.admissionsNote ?? ''].join('\n');
      expect(SUPERLATIVE.test(prose), `${i.slug} carries a superlative`).toBe(false);
    }
  });

  it('the training names survive intact', () => {
    /*
     * The same canary discipline the institution registry keeps, for the family that carries a
     * Norwegian slashed O, a Latvian caron and a Portuguese acute. A mojibake check catches a
     * replacement character; it does not catch a name quietly stripped of its marks.
     */
    const names = ROUTED_TRAINING_INSTITUTIONS.map((i) => i.officialName);
    expect(names).toContain('Politih\u00f8gskolen');
    expect(names).toContain('Valsts policijas koled\u017ea');
    expect(names).toContain('Academia Nacional de Pol\u00edcia');
  });

  it('no record carries a control or replacement character', () => {
    const CONTROL = new RegExp('\\uFFFD|[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F]');
    for (const i of ROUTED_TRAINING_INSTITUTIONS) {
      expect(CONTROL.test(JSON.stringify(i)), `${i.slug} carries mojibake`).toBe(false);
    }
  });
});

describe('Wave 58 - the decision record keeps its verdict', () => {
  /*
   * Wave 35 and Wave 43 both refused to build this family, and both wrote down why. A reader
   * who finds those refusals and no record of the threshold being met has to re-derive the
   * whole question. The same guard shape as the condition 10 verdict in Wave 55, for the same
   * reason: a verdict with no test is a sentence somebody deletes while tidying.
   */
  const prose = (path: string) => readFileSync(path, 'utf8').replace(/\s+/g, ' ');

  it('the architecture record says the threshold was met and the family built', () => {
    const text = prose('docs/research/training-institution-architecture.md');
    expect(text, 'the architecture record no longer says the threshold was met').toMatch(
      /Wave 58: the threshold was met, and the family is built/,
    );
    expect(text, 'the count that cleared it is gone').toMatch(
      /Twelve institutions across twelve systems/,
    );
  });

  it('the threshold itself is still written down, unchanged', () => {
    const text = prose('docs/research/training-institution-architecture.md');
    expect(text).toMatch(/12 or more institutions are content-confirmed on official sources/);
    expect(text).toMatch(/across at least 6 systems/);
  });

  it('the wave record states what was refused rather than only what was published', () => {
    const text = prose('docs/research/wave-58-training-institutions.md');
    expect(text, 'the operator requirement is no longer recorded as the binding one').toMatch(
      /The \*\*operator\*\* requirement was not dropped/,
    );
  });
});
