import { Callout } from '@/components/ui/Callout';
import { verifiedMonth } from '@/content/freshness';
import type { ResolvedContent } from '@/publication/resolve';

/**
 * What a reader is shown when the evidence behind a claim is no longer good.
 *
 * ---------------------------------------------------------------------------
 * FOUR NOTICES, NOT ONE
 * ---------------------------------------------------------------------------
 * A universal "this may be out of date" banner is the worst possible design: it appears so
 * often that readers stop seeing it, and it says the same thing about a briefly unreachable
 * statute and a closed competition — which are not the same thing at all.
 *
 * So the notice is chosen by the dependency's declared fallback, and each one says something a
 * reader can act on:
 *
 *   bounded-caution   — the claim stands; one supporting document could not be re-checked.
 *   neutral-notice    — the claim is not being presented as current while it is re-read.
 *   render-historical — this was true of a stated past period and is presented as past.
 *   suppress-record   — nothing is rendered; the caller omits the record entirely.
 *
 * ---------------------------------------------------------------------------
 * WHAT IT NEVER SAYS
 * ---------------------------------------------------------------------------
 * Never that the institution is at fault. A publisher's server being unreachable, or their page
 * being reorganised, is a fact about our access to a document, not about the organisation — and
 * a reference work that implies otherwise is defaming its own sources. The wording below is
 * about THIS PLATFORM's confirmation, in every case.
 *
 * It also renders no date the monitor produced, no diagnostic, no source id and no status code.
 * A reader gets a month and a plain sentence.
 */
export function PublicationNotice({ state }: { state: ResolvedContent }) {
  if (state.presentable) return null;
  if (state.fallback === 'suppress-record') return null;

  const boundary = state.boundary ? verifiedMonth(state.boundary) : undefined;

  /*
   * The sentences are assembled as strings rather than as JSX fragments, and both reasons are
   * defects this file already had. JSX inserts whitespace between an expression and adjacent
   * punctuation, so the clause rendered with its semicolon orphaned on its own line. And
   * `boundary` is the date the confirmation LAPSED, not the date it was made — the first
   * wording said "dates from", which stated the wrong fact about our own evidence, on a page
   * whose entire purpose is not stating wrong facts.
   */
  const lapsed = boundary ? ` Our confirmation of it lapsed in ${boundary}.` : '';

  if (state.fallback === 'bounded-caution') {
    return (
      <Callout variant="note" title="One supporting document could not be re-checked">
        <p>
          {`What this page says still rests on the sources listed below, and nothing here has been found to be wrong. One of those documents could not be confirmed at its published address when we last looked.${lapsed} It is on the list to be read again.`}
        </p>
      </Callout>
    );
  }

  if (state.fallback === 'render-historical') {
    return (
      <Callout variant="scope" title="This describes a past competition">
        <p>
          {`The requirements below were set by a named competition that has closed. They are recorded here as a description of what that competition required, not as rules a reader can apply today.${lapsed} Anyone deciding whether they are eligible for a current competition must read the official page.`}
        </p>
      </Callout>
    );
  }

  /* neutral-notice and drop-claim share a presentation: the claim is simply not asserted. */
  return (
    <Callout variant="scope" title="Not being presented as current">
      <p>
        {`We are not presenting this as current while the document it rests on is read again. The page is unchanged and nothing on it has been found to be wrong.${lapsed} On this platform a lapsed confirmation means we stop vouching for a claim rather than leaving it standing unmarked. The official source linked below is authoritative.`}
      </p>
    </Callout>
  );
}
