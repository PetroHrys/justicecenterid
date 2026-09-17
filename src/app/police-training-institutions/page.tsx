import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/pages/ContentPage';
import { Callout } from '@/components/ui/Callout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScriptText } from '@/components/content/ScriptText';
import {
  ROUTED_TRAINING_INSTITUTIONS,
  trainingInstitutionPath,
  trainingInstitutionsBySystem,
} from '@/content/training-institutions';
import { buildMetadata } from '@/lib/metadata';

const PATH = '/police-training-institutions';
const DESCRIPTION =
  'Bodies that train police officers — who runs each one, what kind of training it provides, whether it awards degrees, and the official source each fact was checked against.';

export const metadata: Metadata = buildMetadata({
  title: 'Police Training Institutions',
  description: DESCRIPTION,
  path: PATH,
});

/**
 * The hub for police training institutions.
 *
 * WHY THIS ROUTE EXISTS, AND WHAT IT DOES NOT OWN. Wave 59's intent analysis ran before the
 * route was created, against every hub it could have cannibalised:
 *
 *   /institutions          owns "what KIND of body is this" — a taxonomy, not a directory.
 *   /police-organisations  owns "what is this named FORCE".
 *   /police-recruitment    owns "who decides whether I can join".
 *   the degree guide       owns "does police training lead to a degree", across systems.
 *
 * This hub owns one question the others do not answer: **which bodies train police officers,
 * and what is each one**. The degree guide keeps the comparative degree question, and this page
 * sends readers there rather than answering it a second time more thinly.
 */
export default function PoliceTrainingInstitutionsPage() {
  const groups = trainingInstitutionsBySystem();

  return (
    <ContentPage
      path={PATH}
      eyebrow="Reference"
      title="Police training institutions"
      lead={DESCRIPTION}
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="max-w-measure">
        <p className="text-ink-muted">
          These bodies <em>train</em> police officers. With one exception, none of them{' '}
          <em>recruits</em> them — an application to join a police service goes to the service,
          and{' '}
          <Link href="/police-recruitment" className="link-inline">
            where each system publishes its joining information
          </Link>{' '}
          is a separate question with a separate answer.
        </p>
        <p className="mt-4 text-ink-muted">
          The word “academy” does not travel well, which is why it is not in the name of this
          page. Germany’s police university teaches nobody at entry and exists for a master’s
          degree taken mid-career; Denmark’s police school is where a career begins; Norway’s
          college teaches more continuing students than new ones. Each page says which kind of
          institution it is describing rather than assuming a reader already knows.
        </p>
        <p className="mt-4 text-ink-muted">
          Whether any of this leads to an academic qualification is a different question again,
          and it is answered in{' '}
          <Link
            href="/law-enforcement/does-police-training-lead-to-a-degree"
            className="link-inline"
          >
            does police training lead to a degree?
          </Link>
        </p>
        <div className="mt-6">
          <Callout variant="scope" title="What this is not">
            No tuition figures, no application deadlines, no acceptance rates, no employment
            outcomes, no rankings, no ratings, no reviews and no course lists. This is not a
            prospectus and not a way to apply for anything. Several of those figures also decay
            faster than this platform could re-check them, and publishing a stale one would be
            worse than publishing none.
          </Callout>
        </div>
      </div>

      <div className="mt-12">
        <SectionHeading
          id="by-system"
          description={`${ROUTED_TRAINING_INSTITUTIONS.length} institutions across ${groups.length} systems, grouped by the system each belongs to.`}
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
                      <Link href={trainingInstitutionPath(institution)} className="link-inline">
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
