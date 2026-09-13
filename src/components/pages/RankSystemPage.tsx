import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ReviewMeta } from '@/components/content/ReviewMeta';
import { ScriptText } from '@/components/content/ScriptText';
import { SourceList } from '@/components/content/SourceList';
import { ContentPage } from './ContentPage';
import { getDossier } from '@/content/dossiers';
import { getPoliceInstitution, policeInstitutionPath } from '@/content/police-institutions';
import { rankSystemPath } from '@/content/rank-systems';
import { formatDate } from '@/lib/content';
import type { RankSystem } from '@/content/types';

/**
 * How ranks work in one system.
 *
 * DESIGN INTENT. The ordered list is rendered MOST JUNIOR FIRST, deliberately. A rank table
 * printed top-down reads as a chart of who is important; printed bottom-up it reads as a
 * description of a career, which is both what a reader is usually asking about and what the
 * underlying evidence actually supports.
 *
 * The scope callout is not decoration. Every rank page in existence invites the reader to
 * compare it with the last one they saw, and the comparison is almost always false. Saying so
 * at the top of the page is the only place it will be read.
 */
export function RankSystemPage({ system }: { system: RankSystem }) {
  const path = rankSystemPath(system);
  const institution = system.institutionSlug
    ? getPoliceInstitution(system.institutionSlug)
    : undefined;
  const dossier = system.countrySlug ? getDossier(system.countrySlug) : undefined;
  const hasLadder = system.ranks.length > 0;
  const ordered = [...system.ranks].sort((a, b) => a.order - b.order);

  return (
    <ContentPage
      path={path}
      eyebrow="Police ranks"
      title={system.title}
      lead={system.summary}
      description={system.summary}
      width="measure"
      meta={<ReviewMeta review={system.review} updatedOn={system.updatedOn} />}
    >
      <div className="max-w-measure">
        <Callout variant="scope" title="These ranks mean something only inside this system">
          A rank describes a position of authority in one organisation. Ranks that share a name
          across countries are not equivalents of each other, and nothing on this page maps a
          rank here onto a rank anywhere else. This platform publishes no such mapping, because
          none would be true.
        </Callout>
      </div>

      <section aria-labelledby="question" className="mt-10">
        <SectionHeading id="question">{system.question}</SectionHeading>
        <div className="max-w-measure text-ink-muted">
          <p>{system.structureNote}</p>
        </div>
      </section>

      {hasLadder ? (
        <section aria-labelledby="ranks" className="mt-10">
          <SectionHeading
            id="ranks"
            description={
              system.orderNote ??
              'Listed from the most junior rank upward, in the order this system itself gives them.'
            }
          >
            The ranks
          </SectionHeading>
          <ol className="max-w-measure space-y-5">
            {ordered.map((rank) => (
              <li key={rank.title}>
                <p className="font-semibold text-ink">
                  <ScriptText text={rank.title} />
                  {rank.englishGloss ? (
                    <span className="font-normal text-ink-subtle"> — {rank.englishGloss}</span>
                  ) : null}
                </p>
                {rank.group ? <p className="text-sm text-ink-subtle">{rank.group}</p> : null}
                {rank.note ? <p className="mt-1 text-ink-muted">{rank.note}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section aria-labelledby="no-ladder" className="mt-10">
          <SectionHeading id="no-ladder">There is no single ordered ladder here</SectionHeading>
          <div className="max-w-measure text-ink-muted">
            <p>{system.insteadOfALadder}</p>
          </div>
        </section>
      )}

      {system.designationsNote ? (
        <section aria-labelledby="designations" className="mt-10">
          <SectionHeading id="designations">Designations that are not ranks</SectionHeading>
          <div className="max-w-measure text-ink-muted">
            <p>{system.designationsNote}</p>
          </div>
        </section>
      ) : null}

      {system.postsNote ? (
        <section aria-labelledby="posts" className="mt-10">
          <SectionHeading id="posts">Posts are not ranks</SectionHeading>
          <div className="max-w-measure text-ink-muted">
            <p>{system.postsNote}</p>
          </div>
        </section>
      ) : null}

      {system.insigniaNote ? (
        <section aria-labelledby="insignia" className="mt-10">
          <SectionHeading id="insignia">Insignia</SectionHeading>
          <div className="max-w-measure text-ink-muted">
            <p>{system.insigniaNote}</p>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="connections" className="mt-10">
        <SectionHeading id="connections">Where this connects</SectionHeading>
        <div className="max-w-measure space-y-3 text-ink-muted">
          {institution ? (
            <p>
              The organisation:{' '}
              <Link href={policeInstitutionPath(institution)} className="link-inline">
                <ScriptText text={institution.officialName} />
              </Link>
              .
            </p>
          ) : null}
          {dossier ? (
            <p>
              The system it sits in:{' '}
              <Link href={`/countries/${dossier.slug}`} className="link-inline">
                {dossier.name}
              </Link>
              .
            </p>
          ) : null}
          <p>
            What a rank is, as against a role, a specialisation and an assignment:{' '}
            <Link href="/law-enforcement/rank-role-and-specialisation" className="link-inline">
              rank, role and specialisation
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="mt-10 max-w-measure">
        <Callout variant="uncertainty" title="What this page does not establish">
          <ul className="list-disc space-y-2 pl-6">
            {system.uncertainty.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Callout>
      </div>

      <p className="mt-8 max-w-measure text-sm text-ink-subtle">
        Facts last checked against sources on {formatDate(system.factsVerifiedOn)}.
      </p>

      <SourceList ids={system.sources} />
    </ContentPage>
  );
}
