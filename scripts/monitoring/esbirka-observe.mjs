/**
 * Wave 159 — one observation of an official Czech statute edition.
 *
 * Makes the bounded requests the statute reader needs — the edition's detail, the act's version
 * history and the edition's fragment pages — through the transport the caller supplies (the
 * monitor's own, with every URL, redirect and address check it applies), and hands the parsed
 * responses to readStatute, which judges them. Nothing is followed from inside a payload: every
 * request is built from the observation address alone. Bodies are parsed and dropped; none is
 * written anywhere.
 */
import { classifyOutcome } from '../../src/monitoring/observe.ts';
import {
  ESBIRKA_LIMITS,
  parseEditionAddress,
  readStatute,
  requestUrls,
} from '../../src/monitoring/esbirka.ts';

/*
 * `observedAt` and `clock` are passed in by the runner shell, where every clock read in this system
 * happens; nothing in this file reads the time.
 */
export async function observeStatute(address, policy, transport, observedAt, clock) {
  const failed = (outcome, diagnostic, status) => ({
    sourceId: policy.sourceId,
    requestedUrl: address,
    observedAt,
    outcome,
    ...(status !== undefined ? { status } : {}),
    diagnostic,
  });
  const edition = parseEditionAddress(address);
  if (!edition) return failed('extraction-failed', 'esbirka:unsupported-address');
  const urls = requestUrls(edition);
  const deadline = clock() + ESBIRKA_LIMITS.deadlineMs;
  let requests = 0;

  const get = async (stage, url) => {
    if (requests >= ESBIRKA_LIMITS.maxRequests) {
      return { fail: failed('extraction-failed', `esbirka:${stage}:request-limit`) };
    }
    if (clock() > deadline) return { fail: failed('timeout', `esbirka:${stage}:deadline`) };
    requests += 1;
    const result = await transport(url, policy);
    const { outcome, diagnostic } = classifyOutcome(result, policy);
    if (outcome !== 'content-observed') {
      return {
        fail: failed(outcome, `esbirka:${stage}:${diagnostic ?? outcome}`, result.status),
      };
    }
    try {
      return { json: JSON.parse(result.body) };
    } catch {
      return { fail: failed('malformed-response', `esbirka:${stage}:not-json`, result.status) };
    }
  };

  const detail = await get('detail', urls.detail);
  if (detail.fail) return detail.fail;
  const history = await get('history', urls.history);
  if (history.fail) return history.fail;
  const first = await get('page-0', urls.page(0));
  if (first.fail) return first.fail;

  const pages = [first.json];
  const declared = first.json?.pocetStranek;
  /* An out-of-bounds count is not fetched; readStatute refuses it from page 0 itself. */
  if (Number.isInteger(declared) && declared > 1 && declared <= ESBIRKA_LIMITS.maxPages) {
    for (let n = 1; n < declared; n += 1) {
      const page = await get(`page-${n}`, urls.page(n));
      if (page.fail) return page.fail;
      pages.push(page.json);
    }
  }
  return readStatute(
    policy,
    address,
    { detail: detail.json, history: history.json, pages },
    observedAt,
  );
}
