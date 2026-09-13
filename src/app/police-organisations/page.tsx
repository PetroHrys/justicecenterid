import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/pages/ContentPage';
import { Callout } from '@/components/ui/Callout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScriptText } from '@/components/content/ScriptText';
import {
  ROUTED_POLICE_INSTITUTIONS,
  policeInstitutionPath,
  policeInstitutionsByCountry,
} from '@/content/police-institutions';
import { buildMetadata } from '@/lib/metadata';

const PATH = '/police-organisations';
const DESCRIPTION =
  'Named police organisations around the world — what each one is, the level of government it belongs to, what it covers, and the official source each fact was checked against.';

export const metadata: Metadata = buildMetadata({
  title: 'Police Organisations',
  description: DESCRIPTION,
  path: PATH,
});

/**
 * The hub is an INDEX grouped by system, not a copy of the pages beneath it.
 *
 * Grouping by country rather than by family is deliberate. A reader arriving here is far more
 * likely to be asking "what police organisations exist in Spain" than "show me every
 * gendarmerie", and the country grouping is also the honest one: it makes the coverage of each
 * system visible, including where this platform has one organisation from a country that has
 * several.
 */
export default function PoliceOrganisationsPage() {
  const groups = policeInstitutionsByCountry();

  return (
    <ContentPage
      path={PATH}
      eyebrow="Reference"
      title="Police organisations"
      lead={DESCRIPTION}
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="max-w-measure">
        <p className="text-ink-muted">
          These are <em>named organisations</em>. For the kinds of body they are instances of —
          what a gendarmerie is, how a municipal force differs from a national one —{' '}
          <Link href="/institutions" className="link-inline">
            the institution types
          </Link>{' '}
          answer a different question and are kept separate for that reason.
        </p>
        <p className="mt-4 text-ink-muted">
          Every entry is written from the organisation’s own official publications or from
          legislation, and every page states the date its facts were last checked. Where an
          official source could not be read, the page says so rather than filling the gap.
        </p>
        <div className="mt-6">
          <Callout variant="scope" title="What this is not">
            No rankings, no ratings, no reviews, no comparison of forces by quality,
            effectiveness or strength. This platform publishes no such measure because it has no
            methodology for one, and a directory that ranked institutions would be worth less to
            the people who use it, not more.
          </Callout>
        </div>
      </div>

      <div className="mt-12">
        <SectionHeading
          id="by-system"
          description={`${ROUTED_POLICE_INSTITUTIONS.length} organisations across ${groups.length} systems, grouped by the system each belongs to.`}
        >
          Browse by system
        </SectionHeading>
        <div className="space-y-10">
          {groups.map((group) => (
            <div key={group.countryCode}>
              <h3 className="text-lg font-semibold text-ink">
                {group.countrySlug ? (
                  <Link href={`/countries/${group.countrySlug}`} className="link-inline">
                    {group.countryName}
                  </Link>
                ) : (
                  group.countryName
                )}
              </h3>
              <dl className="mt-3 max-w-measure space-y-4">
                {group.institutions.map((institution) => (
                  <div key={institution.slug}>
                    <dt className="font-semibold">
                      <Link href={policeInstitutionPath(institution)} className="link-inline">
                        <ScriptText text={institution.officialName} />
                      </Link>
                      {institution.acronym ? (
                        <span className="text-ink-subtle"> ({institution.acronym})</span>
                      ) : null}
                    </dt>
                    <dd className="mt-1 text-ink-muted">{institution.summary}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </ContentPage>
  );
}
