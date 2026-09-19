import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { CoverageDisclosure } from '@/components/content/CoverageDisclosure';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SourceList } from '@/components/content/SourceList';
import { ContentPage } from './ContentPage';
import { comparisonPath, type Comparison } from '@/content/comparisons';
import { PROSECUTION_QUESTIONS } from '@/content/types';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { getDossier } from '@/content/dossiers';
import { formatDate } from '@/lib/content';
import type { PresenceState, ProsecutionQuestion, ProsecutionStructure } from '@/content/types';

/**
 * The second published comparison.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS ONE, AND WHY IT LOOKS LIKE THE FIRST
 * ---------------------------------------------------------------------------
 * The word "prosecutor" hides more than almost any other term on this site. An Italian
 * magistrate-prosecutor, a Portuguese autonomous service, an Austrian service at the end of a
 * chain of instruction, a Polish Prosecutor-General who IS the Minister of Justice, and an
 * elected county attorney in the United States are five different institutions sharing one
 * English noun — and a reader who knows one of them will read the other four wrongly.
 *
 * The presentation deliberately copies the first comparison rather than improving on it. It is
 * NOT a grid, for the same reasons: a grid makes every cell look like the same kind of fact,
 * hides the note that says what a cell means, is unusable at 320px and with a screen reader, and
 * invites the eye to count greens and decide which country is doing better. One section per
 * system, each answer a labelled statement with its own note. It is longer to read, and the
 * length is the point.
 *
 * ---------------------------------------------------------------------------
 * THE THREE OVERLAPPING QUESTIONS
 * ---------------------------------------------------------------------------
 * "Inside the judiciary", "under a justice ministry" and "constitutionally autonomous" are not
 * mutually exclusive here, and that is the design. Austria's service is constitutionally an
 * organ of the ordinary judiciary AND sits at the end of a chain of instruction terminating in
 * the executive; a single enumerated placement field would force that into a lie. Three
 * questions let a system answer yes to more than one, and "Neither" carries the rest.
 */

const QUESTION_LABELS: Record<ProsecutionQuestion, string> = {
  singleNationalService: 'One national prosecution service',
  insideJudiciary: 'Part of the judiciary',
  underJusticeMinistry: 'Under a justice ministry',
  constitutionallyAutonomous: 'Constitutionally autonomous body',
  directsInvestigation: 'The prosecutor directs the investigation',
};

const STATE_LABELS: Record<PresenceState, string> = {
  present: 'Yes',
  absent: 'No',
  'different-function': 'Neither — see the note',
  historical: 'Formerly, not now',
  unknown: 'Not established',
};

function Answers({ structure }: { structure: ProsecutionStructure }) {
  return (
    <dl className="mt-3 space-y-4">
      {PROSECUTION_QUESTIONS.map((question) => {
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

export function WhoProsecutesPage({ comparison }: { comparison: Comparison }) {
  const structures = [...PROSECUTION_STRUCTURES].sort((a, b) =>
    a.countryName.localeCompare(b.countryName),
  );
  const path = comparisonPath(comparison);

  const allSources = [
    ...new Set(
      structures.flatMap((s) => PROSECUTION_QUESTIONS.flatMap((q) => s.answers[q].sources)),
    ),
  ];

  const unknownCells = structures.reduce(
    (n, s) => n + PROSECUTION_QUESTIONS.filter((q) => s.answers[q].state === 'unknown').length,
    0,
  );
  const totalCells = structures.length * PROSECUTION_QUESTIONS.length;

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
        <Callout variant="scope" title="A comparison of arrangements, not of independence">
          Nothing here scores a prosecution service, ranks one country against another, or says
          that one arrangement produces better decisions. There is no independence index on this
          platform, because there is no methodology for one that this platform is willing to
          stand behind. What follows is five structural questions asked of each system, answered
          only where a source establishes the answer.
        </Callout>
      </div>

      <section aria-labelledby="how-to-read" className="mt-10">
        <SectionHeading id="how-to-read">How to read it</SectionHeading>
        <div className="max-w-measure space-y-4 text-ink-muted">
          <p>
            The three placement questions <strong>overlap on purpose</strong>. Austria&rsquo;s
            prosecutors are constitutionally organs of the ordinary judiciary <em>and</em> sit
            at the end of a chain of instruction that terminates in the executive; both answers
            are yes, and a single &ldquo;where does it sit&rdquo; field would have forced one of
            them to be false.
          </p>
          <p>
            <strong>Not established</strong> is an answer and there are {unknownCells} of them
            out of {totalCells}. Most cluster on two questions: whether a minister may instruct
            in an individual case, and who directs the investigation. Those are the most
            contested facts in this subject, several dossiers say in terms that they did not
            research them, and inferring them from the general shape of a system is exactly the
            invention this platform exists not to commit.
          </p>
          <p>
            Every answer here restates a claim already published in that country&rsquo;s
            prosecution page, citing the same source. This comparison contains{' '}
            <strong>no new research and no new claims</strong> — it is the existing corpus in a
            shape that can be read across.
          </p>
        </div>
      </section>

      <section aria-labelledby="systems" className="mt-12">
        <SectionHeading
          id="systems"
          description={`${structures.length} systems, in alphabetical order. Order carries no meaning.`}
        >
          The systems
        </SectionHeading>
        <div className="space-y-10">
          {structures.map((structure) => {
            const dossier = getDossier(structure.countrySlug);
            return (
              <div key={structure.countryCode} className="max-w-measure">
                <h3 className="text-lg font-semibold text-ink">
                  {dossier ? (
                    <Link href={`/countries/${dossier.slug}`} className="link-inline">
                      {structure.countryName}
                    </Link>
                  ) : (
                    structure.countryName
                  )}
                </h3>
                <p className="mt-1 text-ink-muted">{structure.summary}</p>
                <Answers structure={structure} />
                {structure.asymmetryNote ? (
                  <div className="mt-4">
                    <Callout variant="note" title="What this row does not settle">
                      {structure.asymmetryNote}
                    </Callout>
                  </div>
                ) : null}
                {dossier ? (
                  <p className="mt-4 text-sm text-ink-muted">
                    <Link
                      href={`/countries/${dossier.slug}/prosecution`}
                      className="link-inline"
                    >
                      Prosecution in {structure.countryName}
                    </Link>{' '}
                    sets out the same facts in full, with the sources.
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-12 max-w-measure">
        <Callout variant="uncertainty" title="What this comparison does not establish">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              Nothing about whether any prosecution service is in fact independent in practice.
              The questions ask how a service is constituted, which is a different thing from
              how it behaves.
            </li>
            <li>
              Nothing about whether a minister has ever instructed a prosecutor, or with what
              effect. Where the power exists, its existence is recorded and its use is not.
            </li>
            <li>
              Nothing about the countries not listed. Absence means the research has not been
              done, never that a system is unremarkable.
            </li>
            <li>
              Nothing about pending reform. Austria has a draft law, Poland a stated intention,
              South Korea an enacted abolition not yet in force; each is noted on its own row
              and none of them changes the arrangement described.
            </li>
          </ul>
        </Callout>
      </div>

      <p className="mt-8 max-w-measure text-sm text-ink-subtle">
        Facts last checked against sources on {formatDate(comparison.factsVerifiedOn)}.
      </p>

      <SourceList ids={allSources} />
    </ContentPage>
  );
}
