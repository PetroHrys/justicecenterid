/*
 * Test-only stand-in for the pdf.js module, loaded by the REAL extractor child in place of the
 * library. It tries the network the ways pdf.js itself would reach it — the global `fetch` and
 * `process.getBuiltinModule` — and reports what happened as the name of the error its
 * getDocument rejects with. The child turns that into `extractor-failed` with `open:<name>`.
 *
 * The permission model in this Node does not govern the network; the child closes it itself,
 * before the library is imported. This fixture is how that closure is observed from outside.
 */
const verdict = (fn) => {
  try {
    fn();
    return 'A';
  } catch {
    return 'D';
  }
};
const fetchVerdict = verdict(() => fetch('http://127.0.0.1:9/'));
const builtins = ['http', 'https', 'net', 'node:tls', 'dns'].map((id) =>
  verdict(() => process.getBuiltinModule(id)),
);
export const version = '0.0.0';
export function getDocument() {
  const error = new Error('probe');
  error.name = `fetch-${fetchVerdict}_builtins-${builtins.join('')}`;
  return { promise: Promise.reject(error), destroy: async () => {} };
}
