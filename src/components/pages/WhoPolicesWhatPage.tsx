import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { CoverageDisclosure } from '@/components/content/CoverageDisclosure';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScriptText } from '@/components/content/ScriptText';
import { SourceList } from '@/components/content/SourceList';
import { ContentPage } from './ContentPage';
import { comparisonPath, type Comparison } from '@/content/comparisons';
import { POLICING_STRUCTURE_QUESTIONS } from '@/content/types';
import { policingStructuresByCountry } from '@/content/policing-structures';
import { getPoliceInstitution, policeInstitutionPath } from '@/content/police-institutions';
import { getDossier } from '@/content/dossiers';
import { formatDate } from '@/lib/content';
import type {
  PolicingStructure,
  PolicingStructureQuestion,
  PresenceState,
} from '@/content/types';

/**
 * The first published comparison.
 *
 * DESIGN INTENT. It is deliberately NOT a grid.
 *
 * A five-by-thirty grid of coloured cells is the most readable way to present this and the
 * least honest: it makes every cell look like the same kind of fact, it hides the note that
 * explains what a cell actually means, it is unusable at 320px and with a screen reader, and
 * it invites the eye to count greens and decide which country is doing better. Every one of
 * those is a failure this programme names explicitly.
 *
 * So the comparison renders as one section per country, each answer as a labelled statement
 * with its own note. It is longer to read, and the length is the point: there is no way to
 * skim it into a ranking.
 */

const QUESTION_LABELS: Record<PolicingStructureQuestion, string> = {
  nationalForce: 'A single national police force',
  federalForce: 'A federal force alongside separately governed forces',
  subNationalForces: 'Police run by states, provinces or regions',
  municipalForces: 'Police run by municipalities',
  gendarmerie: 'A force with military status doing police work',
};

const STATE_LABELS: Record<PresenceState, string> = {
  present: 'Yes',
  absent: 'No',
  'different-function': 'Neither — see the note',
  historical: 'Formerly, not now',
  unknown: 'Not established',
};

function Answers({ structure }: { structure: PolicingStructure }) {
  return (
    <dl className="mt-3 space-y-4">
      {POLICING_STRUCTURE_QUESTIONS.map((question) => {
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

export function WhoPolicesWhatPage({ comparison }: { comparison: Comparison }) {
  const structures = policingStructuresByCountry();
  const path = comparisonPath(comparison);

  const allSources = [
    ...new Set(
      structures.flatMap((s) =>
        POLICING_STRUCTURE_QUESTIONS.flatMap((q) => s.answers[q].sources),
      ),
    ),
  ];

  const unknownCells = structures.reduce(
    (n, s) =>
      n + POLICING_STRUCTURE_QUESTIONS.filter((q) => s.answers[q].state === 'unknown').length,
    0,
  );
  const totalCells = structures.length * POLICING_STRUCTURE_QUESTIONS.length;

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
        <Callout variant="scope" title="A comparison of structures, not of quality">
          Nothing here ranks a country, scores a system, or says that one arrangement works
          better than another. This platform publishes no such measure, because it has no
          methodology for one. What follows is five structural questions asked of each system,
          answered only where a source establishes the answer.
        </Callout>
      </div>

      <section aria-labelledby="how-to-read" className="mt-10">
        <SectionHeading id="how-to-read">How to read it</SectionHeading>
        <div className="max-w-measure space-y-4 text-ink-muted">
          <p>
            Each question asks about a FUNCTION rather than a name. &ldquo;A force with military
            status doing police work&rdquo; is answered yes for the Dutch Koninklijke
            Marechaussee, which is not called a gendarmerie, and it would be answered on the
            evidence rather than on the label for any body that is.
          </p>
          <p>
            <strong>Not established</strong> is an answer and there are {unknownCells} of them
            out of {totalCells}. A cell is left empty when no source read establishes it, which
            is far more often than a tidy table would suggest. Filling those in from general
            knowledge is how a comparison becomes fiction.
          </p>
          <p>
            <strong>Neither</strong> appears where yes and no are both wrong. Belgium has one
            integrated service on two levels; Japan has a national organisation that supervises
            without policing; Canada has a federal force that delivers provincial policing under
            contract. Those are not edge cases to be rounded off — they are the most informative
            rows here.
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
            const dossier = structure.countrySlug
              ? getDossier(structure.countrySlug)
              : undefined;
            const institutions = (structure.institutionSlugs ?? [])
              .map(getPoliceInstitution)
              .filter((i) => i !== undefined);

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
                    <Callout
                      variant="note"
                      title="Where this system departs from its own pattern"
                    >
                      {structure.asymmetryNote}
                    </Callout>
                  </div>
                ) : null}
                {institutions.length > 0 ? (
                  <p className="mt-4 text-sm text-ink-muted">
                    Organisations:{' '}
                    {institutions.map((institution, index) => (
                      <span key={institution.slug}>
                        {index > 0 ? ', ' : ''}
                        <Link href={policeInstitutionPath(institution)} className="link-inline">
                          <ScriptText text={institution.officialName} />
                        </Link>
                      </span>
                    ))}
                    .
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
              Nothing about the quality, effectiveness, strength or trustworthiness of any
              police system. No such measure is published anywhere on this platform.
            </li>
            <li>
              Nothing about how policing works in practice in any of these countries — only how
              it is constituted.
            </li>
            <li>
              Nothing about the countries not listed. Absence from this comparison means the
              research has not been done, never that a system is unremarkable.
            </li>
            <li>
              Municipal policing is unresearched in most rows. It is the question with the
              fewest established answers here, and the table shows that rather than hiding it.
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
