import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { CoverageDisclosure } from '@/components/content/CoverageDisclosure';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SourceList } from '@/components/content/SourceList';
import { ContentPage } from './ContentPage';
import { comparisonPath, type Comparison } from '@/content/comparisons';
import { BORDER_STRUCTURE_QUESTIONS } from '@/content/types';
import { BORDER_STRUCTURES, borderStructuresByCountry } from '@/content/border-structures';
import { getDossier } from '@/content/dossiers';
import { formatDate } from '@/lib/content';
import type { BorderStructure, BorderStructureQuestion, PresenceState } from '@/content/types';

/**
 * The fourth published comparison.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS ONE, AND WHY IT WAS DECLINED ONCE
 * ---------------------------------------------------------------------------
 * "Border agency" hides four unrelated things. Canada's is a body corporate with its own legal
 * personality. The United States' is an agency established in a department. Australia's is a force
 * WITHIN a department. Germany's is a federal police force — and its customs administration holds
 * the same statutory border-police tasks at the same time. A reader who knows one of these will
 * read the other three wrongly, which is the test every comparison here has to pass.
 *
 * Wave 96 declined this candidate when three modules were published, on a ground the gate did not
 * then state: sparse coverage reads as a claim about which cases matter. The sixth condition is the
 * repair, and it asks for a declared universe covered completely with its limits visible rather
 * than for a row count. This comparison is complete over its declared universe, and the disclosure
 * is the first thing on the page.
 *
 * ---------------------------------------------------------------------------
 * AND WHY IT IS NOT A GRID
 * ---------------------------------------------------------------------------
 * Same reason as the three before it. The notes carry the meaning here more than anywhere else —
 * `different-function` appears fourteen times across twenty-eight cells, and no cell colour can
 * express "the same tasks are held by two administrations at once" or "the Force is not on the
 * statutory list". One section per system, each answer a labelled statement with its own note.
 */

const QUESTION_LABELS: Record<BorderStructureQuestion, string> = {
  legalForm: 'What the principal border body legally is',
  customsBody: 'Who administers customs',
  immigrationAdministration: 'Who administers immigration',
  betweenPorts: 'Who holds the ground between the ports of entry',
  maritime: 'Who acts at sea',
  biosecurity: 'Where biosecurity sits',
  unionDimension: 'Whether a supranational layer applies',
};

const STATE_LABELS: Record<PresenceState, string> = {
  present: 'the same body',
  absent: 'no such arrangement',
  'different-function': 'a different arrangement',
  historical: 'historical',
  unknown: 'not researched',
};

function Answers({ structure }: { structure: BorderStructure }) {
  return (
    <dl className="mt-3 space-y-4">
      {BORDER_STRUCTURE_QUESTIONS.map((question) => {
        const answer = structure.answers[question];
        return (
          <div key={question}>
            <dt className="text-sm font-semibold text-ink">
              {QUESTION_LABELS[question]}:{' '}
              <span
                className={
                  answer.state === 'unknown' ? 'font-normal text-ink-subtle' : 'font-normal'
                }
              >
                {STATE_LABELS[answer.state]}
              </span>
            </dt>
            <dd className="mt-1 text-ink-muted">{answer.note}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function WhoGuardsTheBorderPage({ comparison }: { comparison: Comparison }) {
  const path = comparisonPath(comparison);
  const structures = borderStructuresByCountry();
  const sourceIds = [
    ...new Set(
      structures.flatMap((s) =>
        BORDER_STRUCTURE_QUESTIONS.flatMap((q) => s.answers[q].sources),
      ),
    ),
  ];
  const unknownCells = structures.reduce(
    (total, s) =>
      total + BORDER_STRUCTURE_QUESTIONS.filter((q) => s.answers[q].state === 'unknown').length,
    0,
  );
  const totalCells = structures.length * BORDER_STRUCTURE_QUESTIONS.length;

  return (
    <ContentPage
      path={path}
      eyebrow="Comparison"
      title={comparison.title}
      lead={comparison.summary}
      description={comparison.summary}
      width="measure"
    >
      <div className="max-w-measure">
        <CoverageDisclosure comparison={comparison} rows={structures.length} />

        <Callout variant="scope" title="A comparison of arrangements, not of effectiveness">
          Nothing here scores a border system, ranks one country against another, or says that
          one arrangement controls a border better than another. What kind of body exists and
          where it sits is a fact about institutional design. Whether a border is well
          administered is a claim of a different kind, needing evidence this platform does not
          hold — and nothing on these pages describes enforcement practice, detention, visa
          requirements or what happens to any person.
        </Callout>

        <Callout variant="note" title="Read the first question first">
          Ordinary speech calls each of these a border agency, and only one of them is an agency
          with its own legal personality. The others range from an agency established inside a
          department to a formation constituted by its own act and a general police force. That
          difference decides who directs the people doing the work, who answers for them, and
          whether the body can be given tasks by another minister — so it is asked first rather
          than last.
        </Callout>

        <p className="mt-6 text-ink-muted">
          {unknownCells} of {totalCells} cells read <em>not researched</em>. They are left
          visibly empty rather than filled with a plausible answer, because &ldquo;nobody
          looked&rdquo; and &ldquo;there is no such arrangement&rdquo; are different facts and a
          reader cannot tell them apart from a blank.
        </p>

        <SectionHeading
          id="systems"
          description={`${structures.length} systems, in alphabetical order. Order carries no meaning.`}
        >
          The systems
        </SectionHeading>

        {structures.map((structure) => {
          const dossier = getDossier(structure.countrySlug);
          return (
            <section key={structure.countrySlug} className="mt-8">
              <h3 className="text-lg font-semibold text-ink">
                <Link href={`/countries/${structure.countrySlug}/border-and-customs`}>
                  {structure.countryName}
                </Link>
              </h3>
              <p className="mt-1 text-ink-muted">{structure.summary}</p>
              <Answers structure={structure} />
              {structure.asymmetryNote && (
                <div className="mt-4">
                  <Callout variant="note" title="Where this frame does not fit">
                    {structure.asymmetryNote}
                  </Callout>
                </div>
              )}
              {dossier && (
                <p className="mt-3 text-sm text-ink-subtle">
                  Every answer above restates a claim published on{' '}
                  <Link href={`/countries/${structure.countrySlug}/border-and-customs`}>
                    {dossier.name}&rsquo;s border and customs page
                  </Link>
                  , which carries the quotations and the limits in full.
                </p>
              )}
            </section>
          );
        })}

        <SectionHeading
          id="sources"
          description="Every source cited below is already cited by the country page the cell restates."
        >
          Sources
        </SectionHeading>
        <SourceList ids={sourceIds} />

        <p className="mt-8 text-sm text-ink-subtle">
          Facts verified {formatDate(comparison.factsVerifiedOn)}. This comparison performs no
          research of its own: every cell restates a claim already published on that
          country&rsquo;s own pages, citing a source those pages cite.
        </p>
      </div>
    </ContentPage>
  );
}

export { BORDER_STRUCTURES };
