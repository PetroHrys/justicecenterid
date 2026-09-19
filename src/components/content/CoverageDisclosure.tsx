import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import type { Comparison } from '@/content/comparisons';
import { getDossier } from '@/content/dossiers';

/**
 * Condition 6 of the comparison gate, rendered.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A COMPONENT AND NOT A SENTENCE IN EACH PAGE
 * ---------------------------------------------------------------------------
 * The sixth condition requires a comparison to declare the set it covers completely and to make
 * the limits of that set visible. A rule satisfied by a data field nobody renders is decorative,
 * and a rule satisfied by prose each page writes for itself drifts — one page says it carefully,
 * the next says it once, the third stops saying it.
 *
 * So the disclosure is one component, driven by the `universe` on the comparison record, and every
 * comparison page renders it. A comparison that forgets is a missing element on a rendered page,
 * which a guard can see.
 *
 * ---------------------------------------------------------------------------
 * WHY THE COUNT IS DERIVED AND NOT STORED
 * ---------------------------------------------------------------------------
 * A stored row count is a number that goes stale the first time a row is added — the exact defect
 * Wave 90 found on the countries hub, where the page said "35 of 34 countries". The caller passes
 * the rows it actually rendered.
 */
export function CoverageDisclosure({
  comparison,
  rows,
}: {
  comparison: Comparison;
  rows: number;
}) {
  const { declared, against, absentees } = comparison.universe;

  return (
    <Callout variant="scope" title="What this comparison covers, and what it does not">
      <p>
        This page compares <strong>{rows} systems</strong>. That is complete coverage of{' '}
        {declared}.
      </p>
      <p>
        Measure it against {against}. <strong>Inclusion here means published here</strong> — it
        is not a judgement that a system is important, representative, or worth comparing more
        than one that is absent.
      </p>
      {absentees.length > 0 && (
        <>
          <p>
            {absentees.length === 1
              ? 'One member of that set is'
              : 'Some members of that set are'}{' '}
            deliberately absent:
          </p>
          <ul>
            {absentees.map((absentee) => {
              const dossier = getDossier(absentee.slug);
              return (
                <li key={absentee.slug}>
                  <strong>
                    {dossier ? (
                      <Link href={`/countries/${absentee.slug}`}>{dossier.name}</Link>
                    ) : (
                      absentee.slug
                    )}
                  </strong>{' '}
                  — {absentee.reason}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Callout>
  );
}
