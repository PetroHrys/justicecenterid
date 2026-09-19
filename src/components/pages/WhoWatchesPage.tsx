import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { CoverageDisclosure } from '@/components/content/CoverageDisclosure';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SourceList } from '@/components/content/SourceList';
import { ContentPage } from './ContentPage';
import { comparisonPath, type Comparison } from '@/content/comparisons';
import { OVERSIGHT_QUESTIONS } from '@/content/types';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';
import { getDossier } from '@/content/dossiers';
import { formatDate } from '@/lib/content';
import type { OversightQuestion, OversightStructure, PresenceState } from '@/content/types';

/**
 * The third published comparison.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS ONE
 * ---------------------------------------------------------------------------
 * "Oversight" hides more than "police" or "prosecutor" did. A French inspection générale is a
 * directorate inside the force it examines. A Danish complaints authority is independent of the
 * police AND of the prosecution. A Brazilian constitutional council can order a judge's removal.
 * A German right of petition is a right held by every person, with no dedicated body behind it at
 * all. One English word, four unrelated categories.
 *
 * ---------------------------------------------------------------------------
 * WHY THE SCOPE COLUMN COMES FIRST ON THE PAGE
 * ---------------------------------------------------------------------------
 * Eight oversight modules had been deferred and seven gave the same reason: oversight in that
 * country is not national. A comparison that asked only "is there a body" would answer yes for a
 * federal inspector general and yes for a national ombudsman, and present a federal slice of one
 * country beside the whole of another as though they were the same answer. So the reach of each
 * arrangement is asked as a question of its own, and it is the one the page tells a reader to read
 * first.
 *
 * ---------------------------------------------------------------------------
 * AND WHY IT IS NOT A GRID
 * ---------------------------------------------------------------------------
 * Same reasons as the two before it, and more forcefully. A grid makes every cell look like the
 * same kind of fact, hides the note that says what a cell means, is unusable at 320px and with a
 * screen reader, and invites the eye to count greens and decide which country is better governed.
 * Here the notes carry most of the meaning — several say "researched and not found", which is a
 * different thing from "not researched", and no cell colour can express that difference. One
 * section per system, each answer a labelled statement with its own note.
 */

const QUESTION_LABELS: Record<OversightQuestion, string> = {
  externalPoliceComplaints: 'A body outside the police that takes complaints about it',
  generalOmbudsman: 'A general ombudsman over the administration',
  judicialCouncil: 'A council governing or disciplining the judiciary',
  coversWholeState: 'The arrangement described covers the whole state',
};

const STATE_LABELS: Record<PresenceState, string> = {
  present: 'Yes',
  absent: 'No',
  'different-function': 'Neither — see the note',
  historical: 'Formerly, not now',
  unknown: 'Not established here',
};

function Answers({ structure }: { structure: OversightStructure }) {
  return (
    <dl className="mt-3 space-y-4">
      {OVERSIGHT_QUESTIONS.map((question) => {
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

export function WhoWatchesPage({ comparison }: { comparison: Comparison }) {
  const structures = [...OVERSIGHT_STRUCTURES].sort((a, b) =>
    a.countryName.localeCompare(b.countryName),
  );
  const path = comparisonPath(comparison);

  const allSources = [
    ...new Set(
      structures.flatMap((s) => OVERSIGHT_QUESTIONS.flatMap((q) => s.answers[q].sources)),
    ),
  ];

  const unknownCells = structures.reduce(
    (n, s) => n + OVERSIGHT_QUESTIONS.filter((q) => s.answers[q].state === 'unknown').length,
    0,
  );
  const totalCells = structures.length * OVERSIGHT_QUESTIONS.length;
  const partialScope = structures.filter(
    (s) => s.answers.coversWholeState.state !== 'present',
  ).length;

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
        <Callout variant="scope" title="A comparison of arrangements, not of accountability">
          Nothing here scores an oversight system, ranks one country against another, or says
          that one arrangement produces better accountability. The existence of an oversight
          body is a fact about institutional design; whether oversight works is a claim of a
          different kind needing evidence of a different kind, and not one line of this page
          addresses it.
        </Callout>
      </div>

      <section aria-labelledby="how-to-read" className="mt-10">
        <SectionHeading id="how-to-read">How to read it</SectionHeading>
        <div className="max-w-measure space-y-4 text-ink-muted">
          <p>
            <strong>Read the last question first.</strong> In {partialScope} of{' '}
            {structures.length} systems, the arrangement described does not cover the whole
            state. Sometimes that is federalism — German police complaints are a matter for the
            Länder, Swiss policing is cantonal, the Canadian commission covers one force out of
            many. Sometimes it is a limit written into the institution&rsquo;s own statute, as
            in Spain, where the ombudsman must hand on anything about the administration of
            justice. Comparing &ldquo;is there a body&rdquo; without comparing how far it
            reaches would put a federal slice of one country beside the whole of another and
            call them the same answer.
          </p>
          <p>
            <strong>Not established here</strong> appears {unknownCells} times out of{' '}
            {totalCells}, and the notes distinguish two very different reasons for it. Some say
            the question was never researched. Others say it was researched and nothing was
            found — Singapore records that it has no general ombudsman, no national human-rights
            institution and no independent police-complaints body, and that is a finding rather
            than a gap.
          </p>
          <p>
            A cell is filled only where the country&rsquo;s own oversight page cites a source
            that carries the claim. Several of the earlier country pages name their oversight
            bodies accurately while citing one constitution for a page that also describes a
            human-rights commission and an anti-corruption agency, and say plainly that those
            were reached through secondary reading. Restating such a sentence inside a
            comparison would launder it into something that looks exactly like the
            primary-sourced answer beside it. So the cell stays empty and the note says where
            the page got it — which makes this page, as a by-product, a map of where the
            oversight corpus rests on primary sources.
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
              <div key={structure.countrySlug} className="max-w-measure">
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
                {structure.scopeNote ? (
                  <div className="mt-4">
                    <Callout variant="note" title="How far this actually reaches">
                      {structure.scopeNote}
                    </Callout>
                  </div>
                ) : null}
                {dossier ? (
                  <p className="mt-4 text-sm text-ink-muted">
                    <Link href={`/countries/${dossier.slug}/oversight`} className="link-inline">
                      Oversight in {structure.countryName}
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
              Nothing about whether any oversight body is effective, independent in practice, or
              trusted. The questions ask how a body is constituted and how far it reaches.
            </li>
            <li>
              Nothing about how to complain. Several systems here route a complaint differently
              depending on which force employs the officer and which part of the country they
              serve in, and no row should be read as advice.
            </li>
            <li>
              Nothing about the sub-national bodies. Where the scope answer is not
              &ldquo;yes&rdquo; it is usually because Land, state, provincial, cantonal or
              community arrangements exist and were not researched — never because they do not
              exist.
            </li>
            <li>
              Nothing about the three systems whose oversight pages are not yet written.
              Northern Ireland, Japan and Australia are absent from this page because their
              modules are deferred, each for a reason its dossier records.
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
