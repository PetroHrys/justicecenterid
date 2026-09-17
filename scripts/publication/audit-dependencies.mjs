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
const { PUBLICATION_DEPENDENCIES, DEPENDANTS_BY_SOURCE, requiresDeclaration } = await import(
  pathToFileURL('./src/publication/dependencies.ts').href
);
const { impactOf } = await import(pathToFileURL('./src/publication/impact.ts').href);
const { policyFor } = await import(pathToFileURL('./src/monitoring/policy.ts').href);

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const impactFor = args.find((a) => a.startsWith('--impact='))?.slice(9);

const sourceIds = new Set(SOURCES.map((s) => s.id));
const routes = new Set(PUBLIC_ROUTE_PATHS);
const findings = [];

/* 1. Every declared source exists, and no dependency is empty. */
for (const dependency of PUBLICATION_DEPENDENCIES) {
  for (const id of dependency.sourceIds) {
    if (!sourceIds.has(id)) {
      findings.push(`${dependency.contentId} depends on unknown source ${id}`);
    }
  }
  if (dependency.sourceIds.length === 0) {
    findings.push(`${dependency.contentId} declares no sources at all`);
  }
}

/* 2. No duplicate content ids — a content unit has one policy, not two. */
const seen = new Set();
for (const dependency of PUBLICATION_DEPENDENCIES) {
  if (seen.has(dependency.contentId))
    findings.push(`${dependency.contentId} is declared twice`);
  seen.add(dependency.contentId);
}

/* 3. Every route is published. A dependency on a page that does not exist protects nothing,
      and hides the fact that it protects nothing. */
for (const dependency of PUBLICATION_DEPENDENCIES) {
  if (!routes.has(dependency.route)) {
    findings.push(
      `${dependency.contentId} names route ${dependency.route}, which is not published`,
    );
  }
}

/* 4. Completeness. The rule selects; the declarations must satisfy it. */
const declared = new Set(PUBLICATION_DEPENDENCIES.map((d) => d.contentId));
for (const destination of RECRUITMENT_DESTINATIONS) {
  if (!declared.has(`destination:${destination.id}`)) {
    findings.push(`recruitment destination ${destination.id} has no dependency declaration`);
  }
}
for (const dossier of PUBLISHED_DOSSIERS) {
  for (const content of dossier.modules) {
    if (content.status !== 'published') continue;
    const needed = requiresDeclaration({
      sourceIds: content.sources,
      isRecruitmentSurface: content.moduleId === 'police-recruitment',
    });
    const id = `module:${dossier.slug}/${content.moduleId}`;
    if (needed && !declared.has(id)) findings.push(`${id} requires a declaration and has none`);
  }
}
for (const guide of ALL_GUIDES) {
  if (guide.status !== 'published') continue;
  const needed = requiresDeclaration({ sourceIds: guide.sources, isRecruitmentSurface: false });
  const id = `guide:${guide.slug}`;
  if (needed && !declared.has(id)) findings.push(`${id} requires a declaration and has none`);
}

/* 5. A dependency resting ONLY on evidence nothing observes cannot be protected automatically.
      No revocation would ever fire for it, so the declaration would be a promise the system
      cannot keep — worse than no declaration, because it reads as coverage. */
for (const dependency of PUBLICATION_DEPENDENCIES) {
  const observable = dependency.sourceIds.filter((id) => {
    const source = SOURCES.find((s) => s.id === id);
    return source ? policyFor(source).eligible : false;
  }).length;
  if (observable === 0) {
    findings.push(
      `${dependency.contentId} rests only on evidence nothing observes — it cannot be protected automatically`,
    );
  }
}

/* 6. The index agrees with the declarations. */
let indexedEdges = 0;
for (const [, dependants] of DEPENDANTS_BY_SOURCE) indexedEdges += dependants.length;
const declaredEdges = PUBLICATION_DEPENDENCIES.reduce((n, d) => n + d.sourceIds.length, 0);
if (indexedEdges !== declaredEdges) {
  findings.push(
    `the index holds ${indexedEdges} edges but the declarations hold ${declaredEdges}`,
  );
}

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
