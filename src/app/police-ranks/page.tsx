import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/pages/ContentPage';
import { Callout } from '@/components/ui/Callout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  ROUTED_RANK_SYSTEMS,
  rankSystemPath,
  rankSystemsByShape,
} from '@/content/rank-systems';
import { buildMetadata } from '@/lib/metadata';

const PATH = '/police-ranks';
const DESCRIPTION =
  'How police ranks work, one system at a time — including the systems that have no rank ladder at all, and why a rank in one country is not the equivalent of the same word in another.';

export const metadata: Metadata = buildMetadata({
  title: 'Police Ranks',
  description: DESCRIPTION,
  path: PATH,
});

/**
 * The hub splits the systems by SHAPE rather than listing them alphabetically.
 *
 * That split is the most useful thing this family has to say. A reader who has only ever seen
 * one police service assumes a rank ladder is what a police service has; three of the systems
 * here do not have one, and putting them in a section of their own makes the point before any
 * of the individual pages get a chance to.
 */
export default function PoliceRanksPage() {
  const { withLadder, withoutLadder } = rankSystemsByShape();

  return (
    <ContentPage
      path={PATH}
      eyebrow="Reference"
      title="Police ranks"
      lead={DESCRIPTION}
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="max-w-measure">
        <p className="text-ink-muted">
          A police rank is a position of authority inside one organisation. It is not the same
          thing as a role, a specialisation or an assignment —{' '}
          <Link href="/law-enforcement/rank-role-and-specialisation" className="link-inline">
            those four come apart
          </Link>{' '}
          — and it is not comparable across countries.
        </p>
        <div className="mt-6">
          <Callout variant="scope" title="No equivalence tables here, and none coming">
            There is no chart on this site matching a rank in one country to a rank in another,
            and the data model has no field that could hold one. Two services can use the same
            English word for positions with different authority, different routes in and
            different places in the organisation. A table would make that invisible, which is
            the whole reason such tables are popular.
          </Callout>
        </div>
      </div>

      <div className="mt-12">
        <SectionHeading
          id="with-ladder"
          description="Systems that publish an ordered list of ranks. The order shown on each page is that system’s own."
        >
          Systems with a rank ladder
        </SectionHeading>
        <dl className="max-w-measure space-y-5">
          {withLadder.map((system) => (
            <div key={system.slug}>
              <dt className="text-lg font-semibold">
                <Link href={rankSystemPath(system)} className="link-inline">
                  {system.title}
                </Link>
                <span className="text-ink-subtle"> — {system.ranks.length} ranks</span>
              </dt>
              <dd className="mt-1 text-ink-muted">{system.summary}</dd>
            </div>
          ))}
        </dl>
      </div>

      {withoutLadder.length > 0 ? (
        <div className="mt-14">
          <SectionHeading
            id="without-ladder"
            description="A rank ladder is not what every police service has, and these are not gaps in the research."
          >
            Systems without one
          </SectionHeading>
          <dl className="max-w-measure space-y-5">
            {withoutLadder.map((system) => (
              <div key={system.slug}>
                <dt className="text-lg font-semibold">
                  <Link href={rankSystemPath(system)} className="link-inline">
                    {system.title}
                  </Link>
                </dt>
                <dd className="mt-1 text-ink-muted">{system.summary}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <p className="mt-14 max-w-measure text-sm text-ink-subtle">
        {ROUTED_RANK_SYSTEMS.length} systems researched. Coverage is limited by what police
        services publish in text: several forces publish their rank structure only as an image,
        and a rank list read off a picture is not a sourced rank list.
      </p>
    </ContentPage>
  );
}
