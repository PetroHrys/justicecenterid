import { Callout } from '@/components/ui/Callout';
import { getSources } from '@/content/sources';
import { verifiedMonth } from '@/content/freshness';

/**
 * Truthful freshness, at the resolution the evidence actually supports.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS DELIBERATELY DOES NOT SAY
 * ---------------------------------------------------------------------------
 * Not "Updated today". Not "Current". Not a stale badge computed from elapsed time — an
 * alarmist label on a page whose facts have not changed is as misleading as a fresh one on a
 * page whose facts have.
 *
 * Two different dates, which are two different claims:
 *
 *   - FACTS VERIFIED — when a person read the sources and confirmed they say what this page
 *     says. Month precision, because a day-precise date on a static page reads as currency
 *     when what it records is when someone last read something.
 *   - SOURCES LAST CHECKED — when the URLs were last confirmed to still serve those documents.
 *     Shown only when it is LATER than the verification date, because that is the only case
 *     where it adds anything.
 *
 * ---------------------------------------------------------------------------
 * THE CAMPAIGN WARNING IS THE POINT
 * ---------------------------------------------------------------------------
 * Where a page rests on a source anchored to a named competition or intake, the reader is told
 * so and told what it was anchored to. An age window that closed at midnight on 8 February
 * 2024 is not a rule about Irish policing, and a reader deciding whether they are eligible has
 * to be able to see that.
 */
export function FreshnessNote({
  factsVerifiedOn,
  sourceIds,
}: {
  factsVerifiedOn?: string;
  sourceIds: readonly string[];
}) {
  const sources = getSources(sourceIds);
  const campaignSources = sources.filter(
    (s) => s.volatility === 'campaign' && s.campaignAnchor,
  );

  const checkedDates = sources
    .map((s) => s.accessedOn)
    .filter((d): d is string => Boolean(d))
    .sort();
  const lastChecked = checkedDates[checkedDates.length - 1];
  /*
   * Compared at MONTH resolution, because that is the resolution shown. A first version
   * compared the full ISO dates and rendered "Facts verified: September 2026 · Sources last
   * checked: September 2026" — two identical strings, which is noise pretending to be rigour.
   */
  const showChecked = Boolean(
    lastChecked &&
    factsVerifiedOn &&
    verifiedMonth(lastChecked) !== verifiedMonth(factsVerifiedOn) &&
    lastChecked > factsVerifiedOn,
  );

  if (!factsVerifiedOn && campaignSources.length === 0) return null;

  return (
    <div className="mt-6">
      {factsVerifiedOn ? (
        <div className="space-y-1 text-sm text-ink-subtle">
          <p>
            Facts verified:{' '}
            <time dateTime={factsVerifiedOn}>{verifiedMonth(factsVerifiedOn)}</time>
            {showChecked ? (
              <>
                {' · '}Sources last checked:{' '}
                <time dateTime={lastChecked}>{verifiedMonth(lastChecked!)}</time>
              </>
            ) : null}
          </p>
          <p>
            This is a static reference page, not a live feed — check anything you intend to act
            on with the official source.
          </p>
        </div>
      ) : null}

      {campaignSources.length > 0 ? (
        <div className="mt-4">
          <Callout variant="scope" title="Some of this rests on a dated recruitment campaign">
            <p>
              A recruitment competition sets rules for that competition. They are not standing
              law, and they change between campaigns — so nothing here should be read as a
              permanent entry requirement.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              {campaignSources.map((source) => (
                <li key={source.id}>
                  <span className="font-medium text-ink">{source.title}</span> is anchored to{' '}
                  {source.campaignAnchor}
                </li>
              ))}
            </ul>
          </Callout>
        </div>
      ) : null}
    </div>
  );
}
