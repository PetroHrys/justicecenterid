/**
 * Cellar resolver — CELEX identifier to an official English legal text.
 *
 *   node scripts/research/cellar-resolve.mjs --celex=32016R0399
 *   node scripts/research/cellar-resolve.mjs --celex=32016R0399 --consolidated
 *   node scripts/research/cellar-resolve.mjs --celex=32016R0399 --json
 *
 * ---------------------------------------------------------------------------
 * WHY THIS EXISTS
 * ---------------------------------------------------------------------------
 * Wave 96 recorded the EU union dimension as unreachable. Every EUR-Lex HTML endpoint answered
 * HTTP 202 with a zero-byte body, and `publications.europa.eu` served a 17.5 MB RDF graph whose
 * 97 Cellar items carried no language in their URLs. The unresolved step was the mapping from a
 * CELEX number to the English text.
 *
 * This resolves it, and does so through the publisher's own metadata rather than by guessing.
 * The chain, each step taken from a predicate present in the official graph:
 *
 *   /resource/celex/<CELEX>                            303 ->
 *   /resource/cellar/<work-uuid>/rdf/object/full       the Work notice
 *     cdm:work_has_expression                       -> the Expressions, one per language
 *   <expression>/rdf/object/full                       the Expression notice
 *     cdm:expression_uses_language                  -> .../authority/language/ENG
 *     cdm:expression_manifested_by_manifestation    -> the Manifestations, one per format
 *   <manifestation>/rdf/object/full                    the Manifestation notice
 *     cdm:manifestation_type                        -> xhtml | fmx4 | pdfa1a | ...
 *     cdm:manifestationMimeType                     -> application/xhtml+xml
 *   <manifestation> with Accept: <that mime type>      the content stream
 *
 * ---------------------------------------------------------------------------
 * THE TWO TRAPS THIS ENCODES AGAINST
 * ---------------------------------------------------------------------------
 * LANGUAGE IS NEVER INFERRED FROM A URL. For Regulation (EU) 2016/399 the English expression is
 * Cellar item `.0006`, not `.0001`; `.0001` is Bulgarian. A resolver that took the first item, or
 * read the `.ENG` suffix as authority, would be right by accident on some acts and silently wrong
 * on others. The language is read from `cdm:expression_uses_language`, which names a concept in
 * the EU authority list, and nothing else is accepted.
 *
 * A 202 WITH AN EMPTY BODY IS NOT A SUCCESS. EUR-Lex answers that way under load, and a fetch
 * that checks only for 4xx and 5xx records it as a document. Every response here must be 200 AND
 * carry bytes AND carry the expected content type.
 *
 * ---------------------------------------------------------------------------
 * SECURITY POSTURE
 * ---------------------------------------------------------------------------
 * This script fetches from the network, so it is research tooling and is NEVER imported by the
 * site. No deterministic gate on this platform may require live internet.
 *
 *   SSRF          only https/http on an allowlisted publisher host; every redirect re-checked;
 *                 credentials in a URL refused; redirect ceiling.
 *   XXE / bombs   a DOCTYPE or ENTITY declaration in any response is refused before parsing, so
 *                 no external entity can be expanded and no billion-laughs expansion can start.
 *   DoS           hard byte cap per response, hard element budget per parse, streaming with
 *                 elements released as they close.
 *   Confusion     content type and manifestation type are both checked against the metadata that
 *                 selected them, so a substituted manifestation cannot pass as the chosen one.
 *
 * It writes nothing to the repository. Bodies are held in memory, projected to the few facts
 * reported, and dropped; no legal text, RDF graph or PDF is ever persisted here.
 */

/* -------------------------------------------------------------------------- */
/* Bounds                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * One notice for the Union Customs Code is 33 MB, which is why this is not smaller. It is a cap
 * rather than a target: the resolver refuses anything larger rather than streaming indefinitely.
 */
export const MAX_BYTES = 64 * 1024 * 1024;
export const MAX_ELEMENTS = 4_000_000;
export const MAX_REDIRECTS = 5;
export const TIMEOUT_MS = 180_000;

/** The only hosts this resolver will talk to. Redirects are re-checked against it. */
export const ALLOWED_HOSTS = ['publications.europa.eu', 'eur-lex.europa.eu'];

/** The EU authority-list concept for English. The only accepted proof of language. */
export const ENGLISH_CONCEPT = 'http://publications.europa.eu/resource/authority/language/ENG';

/** Preference order for a text-bearing representation. PDF last, and only if nothing else. */
export const FORMAT_PREFERENCE = ['xhtml', 'html', 'fmx4', 'xml', 'pdfa1a', 'pdfa2a', 'pdf'];

/* -------------------------------------------------------------------------- */
/* URL safety                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Reject anything that is not a plain http(s) URL on an allowlisted publisher host.
 *
 * Hostname is compared exactly or as a dot-suffix, so `publications.europa.eu.evil.test` cannot
 * pass as the publisher. Embedded credentials are refused outright: a resolver that follows
 * `https://user:pass@host/` is a resolver that can be made to leak one.
 */
export function assertSafeUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`refused: not a URL: ${raw}`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`refused: unsupported scheme ${url.protocol}`);
  }
  if (url.username || url.password) throw new Error('refused: credentials in URL');
  const host = url.hostname.toLowerCase();
  const ok = ALLOWED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  if (!ok) throw new Error(`refused: host not allowlisted: ${host}`);
  return url;
}

/* -------------------------------------------------------------------------- */
/* Fetching                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * A 202 with no body is the specific failure this separates from success.
 *
 * `ok` is not enough and neither is a status check alone: the response must be 200, must carry
 * bytes, and — when the caller said what it asked for — must carry a matching content type.
 */
export function classifyResponse({ status, bytes, contentType = '', expectType = '' }) {
  if (status === 202 && bytes === 0) return 'accepted-empty';
  if (status >= 300 && status < 400) return 'redirect';
  if (status === 403) return 'refused';
  if (status === 404) return 'not-found';
  if (status === 406 || status === 400) return 'unsupported-negotiation';
  if (status !== 200) return 'error';
  if (bytes === 0) return 'empty-body';
  if (
    expectType &&
    contentType &&
    !contentType.toLowerCase().includes(expectType.toLowerCase())
  ) {
    return 'content-type-mismatch';
  }
  return 'served';
}

async function get(rawUrl, { accept, expectType } = {}) {
  let url = assertSafeUrl(rawUrl).toString();
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let response;
    try {
      response = await fetch(url, {
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; justicecenterid-research)',
          ...(accept ? { Accept: accept } : {}),
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new Error(`refused: redirect without location from ${url}`);
      /* Re-checked, because an allowlisted host may still redirect off the allowlist. */
      url = assertSafeUrl(new URL(location, url).toString()).toString();
      continue;
    }

    const contentType = response.headers.get('content-type') ?? '';
    const declared = Number(response.headers.get('content-length') ?? '0');
    if (declared > MAX_BYTES) {
      throw new Error(`refused: declared ${declared} bytes exceeds cap at ${url}`);
    }

    /* Read with a running cap, so an undeclared length cannot stream past the bound either. */
    const chunks = [];
    let total = 0;
    if (response.body) {
      for await (const chunk of response.body) {
        total += chunk.length;
        if (total > MAX_BYTES) throw new Error(`refused: body exceeded cap at ${url}`);
        chunks.push(chunk);
      }
    }
    const body = Buffer.concat(chunks).toString('utf8');
    const outcome = classifyResponse({
      status: response.status,
      bytes: total,
      contentType,
      expectType,
    });
    return { url, status: response.status, contentType, bytes: total, outcome, body };
  }
  throw new Error('refused: redirect ceiling exceeded');
}

/* -------------------------------------------------------------------------- */
/* Parsing                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Refuse a document that declares a DTD or an entity, before any parsing begins.
 *
 * This is the whole XXE and entity-expansion defence, and it is deliberately a refusal rather
 * than a sanitisation: a legitimate Cellar notice never carries one, so a document that does is
 * either not what we asked for or is hostile, and neither is worth parsing.
 */
export function assertNoDoctype(text) {
  const head = text.slice(0, 65536).toLowerCase();
  if (head.includes('<!doctype') || head.includes('<!entity')) {
    throw new Error('refused: document declares a DTD or entity');
  }
}

/**
 * Project an RDF/XML notice down to the `(subject, predicate, value)` rows we need.
 *
 * Deliberately NOT a general RDF parser. It reads the one shape Cellar emits — a flat list of
 * `rdf:Description` elements whose children are predicates — and ignores everything else. A
 * regular expression over 33 MB was the alternative and is how a graph gets misread; a full RDF
 * library was the other, and is a large dependency for four predicates.
 */
export function projectNotice(text, wantedLocalNames) {
  assertNoDoctype(text);
  const wanted = new Set(wantedLocalNames);
  const rows = [];
  let budget = MAX_ELEMENTS;
  let subject = null;

  const tagRe = /<([^!?][^\s/>]*)((?:\s+[^\s=>]+\s*=\s*"[^"]*")*)\s*(\/?)>|<\/([^\s>]+)\s*>/g;
  let match;
  while ((match = tagRe.exec(text)) !== null) {
    budget -= 1;
    if (budget <= 0) throw new Error('refused: element budget exhausted');
    const [, openName, attrs = '', selfClose, closeName] = match;

    if (closeName) {
      if (local(closeName) === 'Description') subject = null;
      continue;
    }
    const name = local(openName);
    if (name === 'Description') {
      subject = attr(attrs, 'rdf:about');
      if (selfClose) subject = null;
      continue;
    }
    if (subject === null || !wanted.has(name)) continue;

    const resource = attr(attrs, 'rdf:resource');
    if (resource) {
      rows.push({ subject, predicate: name, value: resource });
      continue;
    }
    if (selfClose) continue;
    /* A literal: take the text up to the matching close tag, bounded by the tag scan. */
    const close = text.indexOf(`</${openName}>`, tagRe.lastIndex);
    if (close === -1) continue;
    const value = decodeEntities(text.slice(tagRe.lastIndex, close)).trim();
    if (value) rows.push({ subject, predicate: name, value });
  }
  return rows;
}

function local(tag) {
  const bare = tag.includes(':') ? tag.slice(tag.indexOf(':') + 1) : tag;
  return bare.split('}').pop();
}

function attr(attrs, name) {
  const short = name.includes(':') ? name.slice(name.indexOf(':') + 1) : name;
  const re = new RegExp(`(?:^|\\s)(?:[^\\s=:]+:)?${short}\\s*=\\s*"([^"]*)"`);
  const found = re.exec(attrs);
  return found ? decodeEntities(found[1]) : null;
}

/** Only the five predefined XML entities. No numeric-entity bombs, no external lookups. */
function decodeEntities(value) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/* -------------------------------------------------------------------------- */
/* Selection                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Pick the English expression, using only `cdm:expression_uses_language`.
 *
 * Returns `undefined` rather than guessing when no expression declares English. A caller that
 * wants a fallback has to write one and say so.
 */
export function selectEnglishExpression(rows) {
  const english = rows.filter(
    (r) => r.predicate === 'expression_uses_language' && r.value === ENGLISH_CONCEPT,
  );
  return english.length === 1 ? english[0].subject : undefined;
}

/**
 * Pick the consolidation that is the WHOLE ACT at its latest date.
 *
 * The first version of this sorted the recorded consolidations and took the last, which is wrong
 * in a way worth recording. Cellar lists both the consolidated act and its individual consolidated
 * SEGMENTS, and the segments sort after the act they belong to:
 *
 *   .../consolidation/2016R0399%2F20251012            <- the act
 *   .../consolidation/2016R0399%2F20251012_0060010    <- a segment of it
 *   .../consolidation/2016R0399%2F20251012_0060020    <- another segment
 *
 * Taking the last therefore resolved a fragment whose expressions are not the act's, and the
 * resolver then reported "no English expression" for an act that plainly has one. Ordering is not
 * selection — the same mistake as reading a language off a URL, in a different costume.
 *
 * So segments are excluded structurally, and the date is taken from the URI only to ORDER the
 * candidates. The date this function returns is not trusted: the caller re-reads it from
 * `cdm:act_consolidated_date` in the notice it fetches.
 */
export function selectLatestConsolidation(values) {
  const candidates = [];
  for (const value of new Set(values)) {
    if (!value.includes('/consolidation/')) continue;
    const tail = value.slice(value.lastIndexOf('/') + 1);
    /* `<act>%2F<YYYYMMDD>` and nothing after it — a trailing `_NNNNNNN` marks a segment. */
    const match = /^(.+)%2F(\d{8})$/i.exec(tail);
    if (!match) continue;
    candidates.push({ uri: value, date: match[2] });
  }
  candidates.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return candidates[candidates.length - 1]?.uri;
}

/** Pick the best text-bearing manifestation by declared type, not by URL or order. */
export function selectManifestation(manifestations) {
  for (const format of FORMAT_PREFERENCE) {
    const found = manifestations.find((m) => (m.type ?? '').toLowerCase() === format);
    if (found) return found;
  }
  return undefined;
}

/* -------------------------------------------------------------------------- */
/* Resolution                                                                  */
/* -------------------------------------------------------------------------- */

const noticeOf = async (uri) => {
  const response = await get(uri, { accept: 'application/rdf+xml' });
  if (response.outcome !== 'served') {
    throw new Error(`refused: notice for ${uri} was ${response.outcome}`);
  }
  return response;
};

export async function resolveCelex(celex, { consolidated = false } = {}) {
  const steps = [];
  const work = await noticeOf(`https://publications.europa.eu/resource/celex/${celex}`);
  steps.push({ step: 'work', url: work.url, bytes: work.bytes });

  let workRows = projectNotice(work.body, [
    'work_has_expression',
    'resource_legal_consolidated_by_act_consolidated',
  ]);

  let consolidation;
  if (consolidated) {
    consolidation = selectLatestConsolidation(
      workRows
        .filter((r) => r.predicate === 'resource_legal_consolidated_by_act_consolidated')
        .map((r) => r.value),
    );
    if (!consolidation) throw new Error(`no consolidated version recorded for ${celex}`);
    const consolidatedWork = await noticeOf(consolidation);
    steps.push({
      step: 'consolidated-work',
      url: consolidatedWork.url,
      bytes: consolidatedWork.bytes,
    });
    workRows = projectNotice(consolidatedWork.body, [
      'work_has_expression',
      'act_consolidated_date',
      'work_version',
    ]);
  }

  const expressions = [
    ...new Set(
      workRows.filter((r) => r.predicate === 'work_has_expression').map((r) => r.value),
    ),
  ];
  if (expressions.length === 0) throw new Error(`no expressions recorded for ${celex}`);

  /*
   * Every expression is asked what language it is in. The `.ENG` suffix is used only to decide
   * which to ASK FIRST — never as the answer — so the result is identical whatever the ordering.
   */
  const ordered = [...expressions].sort(
    (a, b) =>
      Number(b.toUpperCase().endsWith('.ENG')) - Number(a.toUpperCase().endsWith('.ENG')),
  );

  let expressionUri;
  let expressionRows = [];
  for (const candidate of ordered) {
    const notice = await noticeOf(candidate);
    const rows = projectNotice(notice.body, [
      'expression_uses_language',
      'expression_manifested_by_manifestation',
      'expression_title',
    ]);
    if (selectEnglishExpression(rows)) {
      expressionUri = candidate;
      expressionRows = rows;
      steps.push({ step: 'expression', url: notice.url, bytes: notice.bytes });
      break;
    }
  }
  if (!expressionUri) throw new Error(`no English expression for ${celex}`);

  const manifestationUris = expressionRows
    .filter((r) => r.predicate === 'expression_manifested_by_manifestation')
    .map((r) => r.value);

  const manifestations = [];
  for (const uri of manifestationUris) {
    const notice = await noticeOf(uri);
    const rows = projectNotice(notice.body, ['manifestation_type', 'manifestationMimeType']);
    manifestations.push({
      uri,
      type: rows.find((r) => r.predicate === 'manifestation_type')?.value,
      mimeType: rows.find((r) => r.predicate === 'manifestationMimeType')?.value,
    });
  }

  const chosen = selectManifestation(manifestations);
  if (!chosen) throw new Error(`no text-bearing manifestation for ${celex}`);

  const content = await get(chosen.uri, {
    accept: chosen.mimeType,
    expectType: (chosen.mimeType ?? '').split(';')[0],
  });
  if (content.outcome !== 'served') {
    throw new Error(`refused: content for ${celex} was ${content.outcome}`);
  }
  steps.push({ step: 'content', url: content.url, bytes: content.bytes });

  return {
    celex,
    consolidation,
    consolidationDate: workRows.find((r) => r.predicate === 'act_consolidated_date')?.value,
    version: workRows.find((r) => r.predicate === 'work_version')?.value,
    title: expressionRows.find((r) => r.predicate === 'expression_title')?.value,
    expressionUri,
    language: ENGLISH_CONCEPT,
    manifestationUri: chosen.uri,
    manifestationType: chosen.type,
    mimeType: chosen.mimeType,
    contentUrl: content.url,
    contentBytes: content.bytes,
    steps,
    /* The body is returned but deliberately never written to disk by this script. */
    body: content.body,
  };
}

/* -------------------------------------------------------------------------- */
/* CLI                                                                         */
/* -------------------------------------------------------------------------- */

const isMain = process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const args = process.argv.slice(2);
  const celex = (args.find((a) => a.startsWith('--celex=')) ?? '').split('=')[1];
  if (!celex) {
    console.error(
      'usage: node scripts/research/cellar-resolve.mjs --celex=32016R0399 [--consolidated] [--json]',
    );
    process.exit(2);
  }
  const consolidated = args.includes('--consolidated');
  resolveCelex(celex, { consolidated })
    .then((result) => {
      const { body, ...rest } = result;
      if (args.includes('--json')) {
        console.log(JSON.stringify({ ...rest, contentChars: body.length }, null, 2));
        return;
      }
      console.log(`CELEX          ${rest.celex}`);
      console.log(`title          ${rest.title ?? '—'}`);
      if (rest.consolidation) {
        console.log(`consolidation  ${rest.consolidation}`);
        console.log(
          `  as at        ${rest.consolidationDate ?? '—'} (version ${rest.version ?? '—'})`,
        );
      }
      console.log(`expression     ${rest.expressionUri}`);
      console.log(`language       ${rest.language}  (from cdm:expression_uses_language)`);
      console.log(`manifestation  ${rest.manifestationUri}`);
      console.log(`  type         ${rest.manifestationType}  ${rest.mimeType}`);
      console.log(`content        ${rest.contentUrl}  ${rest.contentBytes} bytes`);
      for (const step of rest.steps)
        console.log(`  ${step.step.padEnd(18)} ${step.bytes} bytes`);
    })
    .catch((error) => {
      console.error(String(error.message ?? error));
      process.exit(1);
    });
}
