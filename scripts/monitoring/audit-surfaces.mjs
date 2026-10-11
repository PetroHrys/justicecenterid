/**
 * The observation-surface audit.
 *
 * ---------------------------------------------------------------------------
 * WHAT IT IS FOR
 * ---------------------------------------------------------------------------
 * A declared evidence scope is a promise about what the monitor is looking at. Every way that
 * promise can be false is a way the monitor lies — quietly, because a scope that is wrong still
 * produces a fingerprint, and a fingerprint still compares.
 *
 * The defect that forced this file was of exactly that shape: `acceptObservation` did not
 * persist scope identity, so the first four migrated sources were written to the baseline with
 * a scope declared in data and ignored at runtime. Everything looked right. Nothing was.
 *
 * No network. This runs in the deterministic gate.
 */
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));

const { SOURCES } = await import(pathToFileURL('./src/content/sources.ts').href);
const { policyFor, monitoredSources, CLIENT_RENDERED_HOSTS } = await import(
  pathToFileURL('./src/monitoring/policy.ts').href
);
const {
  SCOPE_MODES,
  DEFAULT_SCOPE_MODE,
  EVIDENCE_SCOPE_REASON_KINDS,
  resolveTarget,
  scopeIdentity,
} = await import(pathToFileURL('./src/monitoring/surface.ts').href);
const { DEPENDANTS_BY_SOURCE } = await import(
  pathToFileURL('./src/publication/dependencies.ts').href
);

const problems = [];
const notes = [];
const fail = (id, message) => problems.push(`${id}: ${message}`);

const BASELINE = 'data/monitoring/baseline.json';
const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).entries : {};

const { parseEditionAddress } = await import(pathToFileURL('./src/monitoring/esbirka.ts').href);
const byId = new Map(SOURCES.map((s) => [s.id, s]));
const monitored = new Set(monitoredSources().map((s) => s.id));

let scoped = 0;
let anchored = 0;
let alternateTargets = 0;

for (const source of SOURCES) {
  const {
    id,
    evidenceScope: scope,
    evidenceScopeReason: reason,
    observationUrl,
    observationUrlReason,
  } = source;

  /* ---------------------------------------------------------------- */
  /* A scope that names nothing, or a mode this build cannot honour    */
  /* ---------------------------------------------------------------- */
  if (scope) {
    scoped += 1;
    if (!SCOPE_MODES.includes(scope.mode)) {
      fail(id, `declares an unknown scope mode "${scope.mode}"`);
    }
    if (!Number.isInteger(scope.version) || scope.version < 1) {
      fail(id, 'declares a scope with no usable version');
    }
    /*
     * A declared extent (Wave 134) is data compared for equality with what a provision document
     * states. It has a meaning only for the provision model, and only in the publisher's own
     * notation; anything else is a typo that would fail every run.
     */
    if (scope.extent !== undefined) {
      if (scope.mode !== 'provision') {
        fail(id, `declares an extent under the ${scope.mode} region, which cannot read one`);
      }
      if (
        typeof scope.extent !== 'string' ||
        !/^(?:E|W|S|N\.I\.)(?:\+(?:E|W|S|N\.I\.))*$/.test(scope.extent)
      ) {
        fail(id, `declares the extent "${scope.extent}", which is not an extent`);
      }
    }
    /*
     * Declared provisions (Wave 159) select a fixed statute edition's fragments for the official
     * Czech reader, and mean nothing anywhere else. Each is one whole ELI segment.
     */
    if (scope.provisions !== undefined && scope.mode !== 'statute-fragments') {
      fail(id, `declares provisions under the ${scope.mode} region, which cannot select one`);
    }
    if (scope.mode === 'statute-fragments') {
      const provisions = Array.isArray(scope.provisions) ? scope.provisions : [];
      if (provisions.length === 0)
        fail(id, 'reads a statute edition without naming a provision');
      if (new Set(provisions).size !== provisions.length)
        fail(id, 'declares a provision twice');
      for (const p of provisions) {
        if (typeof p !== 'string' || !/^[a-z]+_[0-9]+[a-z]?$/.test(p)) {
          fail(id, `declares the provision "${p}", which is not one ELI segment`);
        }
      }
      const edition = source.observationUrl
        ? parseEditionAddress(source.observationUrl)
        : undefined;
      if (!edition) {
        fail(id, 'reads a statute edition without the document service address of one edition');
      } else if (source.url !== `https://e-sbirka.gov.cz${edition.edition}`) {
        fail(id, `observes ${edition.edition} but cites ${source.url}, a different edition`);
      }
      if (reason && reason.kind !== 'official-statute-fragments') {
        fail(id, `reads a statute edition under the scope-reason kind "${reason.kind}"`);
      }
    }
    if (scope.anchors) {
      anchored += 1;
      if (scope.anchors.length === 0) {
        fail(id, 'declares an empty anchor list, which asserts nothing');
      }
      const seen = new Set();
      for (const anchor of scope.anchors) {
        if (typeof anchor !== 'string' || anchor.trim().length === 0) {
          fail(id, 'declares a blank anchor');
          continue;
        }
        if (anchor.length > 200) fail(id, 'declares an anchor longer than the bound');
        if (seen.has(anchor)) fail(id, `declares the anchor "${anchor}" twice`);
        seen.add(anchor);
      }
    }
    /*
     * A scope on a source nothing observes is configuration nobody will ever read again, and it
     * will be trusted by the next person who greps for one.
     */
    const policy = policyFor(source);
    if (policy.mode === 'availability') {
      fail(id, 'declares an evidence scope but is observed for availability only');
    }
    if (!monitored.has(id)) {
      fail(id, 'declares an evidence scope but is in no monitoring programme');
    }
    /*
     * A non-default region includes navigation and chrome by construction, so it has to be
     * argued for. This rule used to demand the argument in the source NOTE, and require the
     * literal string `<main>` in it — because matching /body/i alone was satisfied by ordinary
     * prose ("the police's specialist body for developing methods") and proved nothing.
     *
     * That was a correct rule enforced on the wrong surface. Notes render: they reach
     * /sources, thirteen country pages, the feeds and llms.txt. So the audit was requiring a
     * DOM selector to appear in text written for readers, while a second rule forbade exactly
     * that. The rationale now lives in `evidenceScopeReason`, which is monitoring metadata and
     * is never rendered, and the note is free to say only what a reader needs.
     *
     * The KIND is what makes this checkable. Prose alone would leave the audit matching words
     * again; a closed set means a scope has to name WHICH real pattern it met, and a pattern
     * that is neither of the two known ones cannot be smuggled in as an adjective.
     */
    if (scope.mode !== DEFAULT_SCOPE_MODE && !reason) {
      fail(id, `uses the ${scope.mode} region with no recorded reason for leaving the default`);
    }
    /*
     * Body mode without anchors would be the worst of both: the widest possible region, and
     * nothing that has to be in it. The fingerprint would then move whenever the chrome moved.
     */
    if (scope.mode !== DEFAULT_SCOPE_MODE && (!scope.anchors || scope.anchors.length === 0)) {
      fail(id, `uses the ${scope.mode} region without naming anything that must be present`);
    }
    /*
     * A PDF read as text (Wave 131). Extraction proves the bytes held text, not that the text is
     * the cited provision, so a PDF scope must name what the text has to contain — and only the
     * whole-document region means anything for a PDF.
     */
    if (policy.expectedContentTypes.includes('application/pdf')) {
      if (!scope.anchors || scope.anchors.length === 0) {
        fail(id, 'reads a PDF as text without naming anything the text must contain');
      }
      if (scope.mode !== DEFAULT_SCOPE_MODE) {
        fail(id, `reads a PDF under the ${scope.mode} region, which has no meaning for a PDF`);
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* The rationale is a reason, not configuration                      */
  /* ---------------------------------------------------------------- */
  if (reason) {
    if (!scope) {
      fail(id, 'explains a scope region it does not declare');
    } else if (scope.mode === DEFAULT_SCOPE_MODE) {
      fail(id, 'explains why it left the default region while using the default region');
    }
    if (!EVIDENCE_SCOPE_REASON_KINDS.includes(reason.kind)) {
      fail(id, `declares the unknown scope-reason kind "${reason.kind}"`);
    }
    const detail = typeof reason.detail === 'string' ? reason.detail : '';
    if (detail.trim().length < 40) {
      fail(id, 'declares a scope reason too short to be an explanation');
    }
    /*
     * The rationale must stay a sentence a person reads. The moment it carries a selector, a
     * regex or a callback, someone will make the engine execute it, and the field stops being
     * a record of a judgement and becomes an untested second configuration surface.
     */
    if (
      /<[a-z][^>]*>|=>|function\s*\(|querySelector|\$\(|\/[^\s/]{2,}\/[gimsuy]*\s*$/i.test(
        detail,
      )
    ) {
      fail(
        id,
        'declares a scope reason containing executable configuration rather than a reason',
      );
    }
  }

  /* ---------------------------------------------------------------- */
  /* Alternate observation targets                                     */
  /* ---------------------------------------------------------------- */
  if (observationUrl) {
    alternateTargets += 1;
    const verdict = resolveTarget(source);
    if (!verdict.target)
      fail(id, `declares an observation target that is refused: ${verdict.rejected}`);
    if (!observationUrlReason)
      fail(id, 'declares an observation target with no documented relationship');
    if (observationUrl === source.url)
      fail(id, 'declares an observation target identical to its citation');
  }
  if (observationUrlReason && !observationUrl) {
    fail(id, 'explains an observation target it does not declare');
  }
}

/* -------------------------------------------------------------------------- */
/* The scope is honoured at runtime, not merely declared                      */
/* -------------------------------------------------------------------------- */
for (const [id, entry] of Object.entries(baseline)) {
  const source = byId.get(id);
  if (!source) {
    fail(id, 'has an accepted baseline but no source record');
    continue;
  }
  const declared = scopeIdentity(source.evidenceScope);
  const stored = entry.scopeIdentity ?? scopeIdentity(undefined);
  if (declared !== stored) {
    /*
     * Not necessarily a defect — a scope may have been changed and not yet re-accepted, which is
     * exactly the `not-comparable` state the model is designed to produce. It IS a finding,
     * because the alternative reading is a scope that runtime never saw.
     */
    notes.push(
      `${id}: declared scope "${declared}" differs from the accepted baseline's "${stored}" — re-accept after review`,
    );
  }
  /* The defect this file was written for: a fingerprint of nothing. */
  if (
    entry.fingerprint === 'd33522d1172cf75fa7cfd66afb2d28b89623366bc8d32097171f6e57e6015984'
  ) {
    fail(id, 'holds the fingerprint of an empty document, which is not evidence of anything');
  }
}

/* -------------------------------------------------------------------------- */
/* Duplicate fingerprints across different sources                            */
/* -------------------------------------------------------------------------- */
const byFingerprint = new Map();
for (const [id, entry] of Object.entries(baseline)) {
  if (!entry.fingerprint) continue;
  const list = byFingerprint.get(entry.fingerprint) ?? [];
  list.push(id);
  byFingerprint.set(entry.fingerprint, list);
}
for (const [digest, ids] of byFingerprint) {
  if (ids.length < 2) continue;
  const urls = new Set(ids.map((id) => byId.get(id)?.url));
  /* Two records citing the SAME url legitimately share a digest. Different urls do not. */
  if (urls.size > 1) {
    fail(
      ids.join(', '),
      `share one fingerprint (${digest.slice(0, 12)}…) across different URLs, which means at least one is not fingerprinting its own document`,
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */
const withDependants = SOURCES.filter((s) => (DEPENDANTS_BY_SOURCE.get(s.id) ?? []).length > 0);

console.log('Observation-surface audit');
console.log(`  sources:                 ${SOURCES.length}`);
console.log(`  in a monitoring programme: ${monitored.size}`);
console.log(`  declaring an evidence scope: ${scoped}`);
console.log(`  of those, with anchors:  ${anchored}`);
console.log(`  alternate observation targets: ${alternateTargets}`);
console.log(`  client-rendered hosts recorded: ${CLIENT_RENDERED_HOSTS.length}`);
console.log(`  sources carrying publication dependants: ${withDependants.length}`);
console.log(`  accepted baseline entries: ${Object.keys(baseline).length}`);

if (notes.length > 0) {
  console.log('\nFindings (not failures):');
  for (const note of notes) console.log(`  · ${note}`);
}

if (problems.length > 0) {
  console.error('\n✖ Observation-surface problems:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log('\n✔ Every declared surface is usable, justified, and honoured at runtime.');
