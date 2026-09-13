import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/pages/ContentPage';
import { Callout } from '@/components/ui/Callout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScriptText } from '@/components/content/ScriptText';
import {
  ROUTED_HERITAGE_INSTITUTIONS,
  heritageInstitutionPath,
  heritageInstitutionsByOperator,
} from '@/content/heritage-institutions';
import { buildMetadata } from '@/lib/metadata';
import type { HeritageInstitution } from '@/content/types';

const PATH = '/police-heritage';
const DESCRIPTION =
  'Museums, archives and collections that keep the history of police institutions — what each preserves, who runs it, and why the answer to that second question is more varied than it looks.';

export const metadata: Metadata = buildMetadata({
  title: 'Police Heritage',
  description: DESCRIPTION,
  path: PATH,
});

const OPERATOR_HEADINGS: Record<HeritageInstitution['operatorKind'], string> = {
  'police-service': 'Kept by a police service',
  'government-body': 'Kept by a government body',
  'training-institution': 'Kept by a police training institution',
  'independent-non-profit': 'Kept by an independent non-profit',
  'status-not-established': 'Operator not established',
};

/**
 * The hub groups by OPERATOR, which is the finding this family exists to surface.
 *
 * Grouping by country would have been the obvious choice and would have said nothing. Grouping
 * by who runs the institution puts the question in front of the reader before they open a
 * single page: whose account of a police force's history are you about to read, and does that
 * body answer to the force it is describing?
 */
export default function PoliceHeritagePage() {
  const groups = heritageInstitutionsByOperator();

  return (
    <ContentPage
      path={PATH}
      eyebrow="Reference"
      title="Police heritage"
      lead={DESCRIPTION}
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="max-w-measure">
        <p className="text-ink-muted">
          Every institution here was confirmed on its own official page, or on a government page
          about it, on 13 September 2026. Several plausible candidates were dropped because the
          only evidence for them was a search result.
        </p>
        <div className="mt-6">
          <Callout variant="scope" title="No opening hours, no tickets, no images">
            These pages carry no admission prices, no opening times and no booking links — those
            change without notice and this platform has no way to keep them true. They also
            carry no photographs. The Guardia Civil’s historical photography centre alone holds
            more than 200,000 images and publishes no statement of reuse rights, which is the
            rule rather than the exception: a collection you may look at is not a collection you
            may reproduce.
          </Callout>
        </div>
        <p className="mt-6 text-ink-muted">
          The grouping below is by <em>who keeps the material</em>, because that turns out to be
          the least predictable thing about a police museum. Canada’s RCMP Heritage Centre is,
          in the Government of Canada’s own words, &ldquo;not owned, operated, or funded by the
          RCMP&rdquo;. Denmark’s Politimuseet was transferred <em>to</em> the national police in
          2013. Finland’s belongs to a police university college.
        </p>
      </div>

      <div className="mt-12 space-y-12">
        {groups.map((group) => (
          <div key={group.operatorKind}>
            <SectionHeading id={group.operatorKind}>
              {OPERATOR_HEADINGS[group.operatorKind]}
            </SectionHeading>
            <dl className="max-w-measure space-y-5">
              {group.institutions.map((institution) => (
                <div key={institution.slug}>
                  <dt className="text-lg font-semibold">
                    <Link href={heritageInstitutionPath(institution)} className="link-inline">
                      <ScriptText text={institution.officialName} />
                    </Link>
                    <span className="text-ink-subtle"> — {institution.countryName}</span>
                  </dt>
                  <dd className="mt-1 text-ink-muted">{institution.summary}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <p className="mt-14 max-w-measure text-sm text-ink-subtle">
        {ROUTED_HERITAGE_INSTITUTIONS.length} institutions across{' '}
        {new Set(ROUTED_HERITAGE_INSTITUTIONS.map((i) => i.countryCode)).size} countries. The
        coverage is thin by design rather than by ambition: an entry was written only where an
        official page could be read.
      </p>
    </ContentPage>
  );
}
