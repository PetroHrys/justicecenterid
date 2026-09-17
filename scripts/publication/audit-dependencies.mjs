/**
 * Dependency-graph audit. Deterministic, offline, and part of the gate.
 *
 *   node scripts/publication/audit-dependencies.mjs
 *   node scripts/publication/audit-dependencies.mjs --json
 *   node scripts/publication/audit-dependencies.mjs --impact=ie-garda-trainee-booklet-2024
 *
 * Checks the invariants that make revocation trustworthy:
 *
 *   - every dependency names sources that exist;
 *   - every unit the completeness rule selects is declared;
 *   - no dependency rests only on evidence nothing observes;
 *   - no content id is declared twice;
 *   - every route is a published route;
 *   - the index agrees with the declarations.
 *
 * Exit codes follow the monitoring vocabulary: 0 clean, 1 findings, 2 usage.
 */
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));

const { SOURCES } = await import(pathToFileURL('./src/content/sources.ts').href);
const { PUBLIC_ROUTE_PATHS } = await import(
  pathToFileURL('./src/content/public-routes.ts').href
);
const { RECRUITMENT_DESTINATIONS } = await import(
  pathToFileURL('./src/content/recruitment-destinations.ts').href
);
const { PUBLISHED_DOSSIERS } = await import(
  pathToFileURL('./src/content/dossiers/index.ts').href
);
const { ALL_GUIDES } = await import(pathToFileURL('./src/content/guides/index.ts').href);
const { PUBLICATION_DEPENDENCIES, DEPENDANTS_BY_SOURCE } = await import(
  pathToFileURL('./src/publication/dependencies.ts').href
);
const { dependencyFindings } = await import(pathToFileURL('./src/publication/audit.ts').href);
const { impactOf } = await import(pathToFileURL('./src/publication/impact.ts').href);
const { policyFor } = await import(pathToFileURL('./src/monitoring/policy.ts').href);

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const impactFor = args.find((a) => a.startsWith('--impact='))?.slice(9);

/*
 * The invariants themselves live in src/publication/audit.ts as a pure function over an explicit
 * corpus. This script's job is to assemble the REAL corpus; a unit test assembles broken ones.
 * While the checks lived here they could only ever be run against a corpus that passes, which is
 * a demonstration rather than a test — a mutation battery showed every one of them could be
 * deleted without changing a single result.
 */
const candidates = [
  ...RECRUITMENT_DESTINATIONS.map((destination) => ({
    contentId: `destination:${destination.id}`,
    sourceIds: [],
    isRecruitmentSurface: true,
    /* A destination is a live application route by definition. Its sources do not get a vote. */
    always: true,
  })),
  ...PUBLISHED_DOSSIERS.flatMap((dossier) =>
    dossier.modules
      .filter((content) => content.status === 'published')
      .map((content) => ({
        contentId: `module:${dossier.slug}/${content.moduleId}`,
        sourceIds: content.sources,
        isRecruitmentSurface: content.moduleId === 'police-recruitment',
      })),
  ),
  ...ALL_GUIDES.filter((guide) => guide.status === 'published').map((guide) => ({
    contentId: `guide:${guide.slug}`,
    sourceIds: guide.sources,
    isRecruitmentSurface: false,
  })),
];

const findings = dependencyFindings({
  candidates,
  dependencies: PUBLICATION_DEPENDENCIES,
  index: DEPENDANTS_BY_SOURCE,
  observableSourceIds: new Set(SOURCES.filter((s) => policyFor(s).eligible).map((s) => s.id)),
  publishedRoutes: new Set(PUBLIC_ROUTE_PATHS),
  sourceIds: new Set(SOURCES.map((s) => s.id)),
});

const declaredEdges = PUBLICATION_DEPENDENCIES.reduce((n, d) => n + d.sourceIds.length, 0);

const count = (key) =>
  PUBLICATION_DEPENDENCIES.reduce((acc, d) => {
    acc[d[key]] = (acc[d[key]] ?? 0) + 1;
    return acc;
  }, {});

const report = {
  schema: 'publication-dependency-audit/1',
  dependencies: PUBLICATION_DEPENDENCIES.length,
  indexedSources: DEPENDANTS_BY_SOURCE.size,
  edges: declaredEdges,
  byClass: count('contentClass'),
  byFallback: count('fallback'),
  byMode: count('mode'),
  findings,
  impact: impactFor
    ? impactOf([{ sourceId: impactFor, reason: 'evidence-changed' }])
    : undefined,
};

const line = (o) =>
  Object.entries(o)
    .map(([k, v]) => `${k} ${v}`)
    .join('  ');

const text = asJson
  ? JSON.stringify(report, null, 2)
  : [
      'Publication dependency audit',
      `  declared:  ${report.dependencies}`,
      `  sources:   ${report.indexedSources}   edges: ${report.edges}`,
      `  by class:  ${line(report.byClass)}`,
      `  fallbacks: ${line(report.byFallback)}`,
      ...(report.impact
        ? [
            '',
            `Impact of ${impactFor} changing — ${report.impact.entries.length} unit(s) across ${report.impact.routes.length} route(s):`,
            ...report.impact.entries.map(
              (e) =>
                `  ${e.contentId.padEnd(58)} ${e.fallback.padEnd(18)} ${e.restorationRequirement}`,
            ),
          ]
        : []),
      findings.length === 0
        ? '\n✓ Every dependency is declared, resolvable and observable.'
        : '',
      ...findings.map((f) => `✖ ${f}`),
    ]
      .filter(Boolean)
      .join('\n');

process.stdout.write(`${text}\n`, () => process.exit(findings.length > 0 ? 1 : 0));
