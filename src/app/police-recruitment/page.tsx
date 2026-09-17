import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/pages/ContentPage';
import { Callout } from '@/components/ui/Callout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SourceList } from '@/components/content/SourceList';
import { FreshnessNote } from '@/components/content/FreshnessNote';
import {
  RECRUITMENT_DESTINATIONS,
  destinationsBySystem,
  destinationFreshness,
  registryVerifiedOn,
} from '@/content/recruitment-destinations';
import { getPoliceInstitution, policeInstitutionPath } from '@/content/police-institutions';
import {
  ROUTED_TRAINING_INSTITUTIONS,
  trainingInstitutionPath,
} from '@/content/training-institutions';
import { getSource } from '@/content/sources';
import { verifiedMonth } from '@/content/freshness';
import { PUBLISHED_DOSSIERS } from '@/content/dossiers';
import { countryModulePath } from '@/content/country-modules';
import { buildMetadata } from '@/lib/metadata';
import { PublicationNotice } from '@/components/content/PublicationNotice';
import { publicationStateOf } from '@/lib/publication';

const PATH = '/police-recruitment';
const DESCRIPTION =
  'Where each police system publishes its own joining information — the official recruitment page, who actually employs the officers, and what that page does and does not establish.';

export const metadata: Metadata = buildMetadata({
  title: 'Police Recruitment',
  description: DESCRIPTION,
  path: PATH,
});

const KIND_LABELS: Record<string, string> = {
  'force-recruitment-portal': 'The force’s own recruitment page',
  'national-recruitment-service': 'A national criteria service, not an employer',
  'training-institution-admissions': 'A training institution’s admissions, not employment',
  'governance-referral': 'A governance body pointing at a recruitment site',
  'campaign-document': 'A document from one named competition',
};

const SOURCE_IDS = [...new Set(RECRUITMENT_DESTINATIONS.map((d) => d.sourceId))];

/**
 * The country recruitment modules this hub defers to.
 *
 * The hub and the modules answer different questions — WHERE the official page is against WHAT
 * the requirements are — and the relationship between them has to be visible, or the two become
 * two owners of one intent. So a system that has a published recruitment module links to it
 * from here, and this page never tries to be that page.
 */
const COUNTRIES_WITH_RECRUITMENT_MODULE = new Set(
  PUBLISHED_DOSSIERS.filter((dossier) =>
    dossier.modules.some(
      (module) => module.moduleId === 'police-recruitment' && module.status === 'published',
    ),
  ).map((dossier) => dossier.slug),
);

/**
 * A directory of official destinations. Deliberately not a job board.
 *
 * Every temptation this page resists is recorded in docs/research/wave-44-vacancy-decision.md:
 * no vacancy list, no "apply now", no deadline countdown, no alert sign-up, no salary figure,
 * no application advice, and no route through this platform into any application. A reader
 * leaves here for an official page and applies there, which is the only place an application
 * can honestly be made.
 */
export default function PoliceRecruitmentPage() {
  const systems = destinationsBySystem();

  return (
    <ContentPage
      path={PATH}
      eyebrow="Reference"
      title="Police recruitment"
      lead={DESCRIPTION}
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="max-w-measure">
        <Callout variant="scope" title="This is not a list of vacancies">
          No opening is listed here, no closing date, no salary and no intake. This platform is
          published as static pages that change only when someone rebuilds them, so a vacancy
          shown as open would stay open after it closed — and a closed competition presented as
          an opportunity is worse than no listing at all. What follows is where each system
          publishes its own joining information, so a reader can go and read the current answer
          at the source.
        </Callout>
      </div>

      <div className="mt-8 max-w-measure">
        <p className="text-ink-muted">
          The single most useful thing this page can tell you is that{' '}
          <strong>
            the place that trains officers is often not the body that employs them
          </strong>
          , and the body that publishes the requirements is often not either. In England and
          Wales a national service publishes the eligibility criteria while 43 separate forces
          do the recruiting. In Norway a university college admits students to a degree; being
          admitted is not being employed. In Northern Ireland the body that oversees the police
          is not the body that recruits for it. Each entry below says which of those it is.
        </p>
        <p className="mt-4 text-ink-muted">
          For what the organisations themselves are, see{' '}
          <Link href="/police-organisations" className="link-inline">
            police organisations
          </Link>
          ; for how the systems are built,{' '}
          <Link href="/comparisons" className="link-inline">
            the comparisons
          </Link>{' '}
          set them side by side.
        </p>
      </div>

      <div className="mt-12">
        <SectionHeading
          id="by-system"
          description={`${RECRUITMENT_DESTINATIONS.length} official destinations across ${systems.length} systems. Each is the publisher’s own page, read directly.`}
        >
          Browse by system
        </SectionHeading>
        <div className="space-y-12">
          {systems.map((system) => (
            <div key={system.countryCode}>
              <h3 className="text-lg font-semibold text-ink">
                {system.countrySlug ? (
                  <Link href={`/countries/${system.countrySlug}`} className="link-inline">
                    {system.countryName}
                  </Link>
                ) : (
                  system.countryName
                )}
              </h3>
              {system.countrySlug &&
              COUNTRIES_WITH_RECRUITMENT_MODULE.has(system.countrySlug) ? (
                <p className="mt-2 max-w-measure text-sm text-ink-muted">
                  What this system actually requires is set out on{' '}
                  <Link
                    href={countryModulePath(system.countrySlug, 'police-recruitment')}
                    className="link-inline"
                  >
                    this platform’s {system.countryName} recruitment page
                  </Link>
                  . What follows is where those requirements are published officially.
                </p>
              ) : null}
              <div className="mt-4 max-w-measure space-y-8">
                {system.destinations.map((destination) => {
                  /*
                   * Wave 53. A destination whose evidence has been revoked, or whose
                   * confirmation has lapsed, is not rendered as a live pointer. When the
                   * declared fallback is `suppress-record` it is omitted entirely; otherwise
                   * it carries the notice its class calls for.
                   */
                  const publication = publicationStateOf(`destination:${destination.id}`);
                  if (
                    publication &&
                    !publication.presentable &&
                    publication.fallback === 'suppress-record'
                  ) {
                    return null;
                  }
                  const source = getSource(destination.sourceId);
                  const freshness = destinationFreshness(destination);
                  /*
                   * Resolved through the registry, not composed from the slug. A destination
                   * that names an organisation this platform does not publish gets no link
                   * rather than a link to nothing.
                   */
                  const institution = destination.institutionSlug
                    ? getPoliceInstitution(destination.institutionSlug)
                    : undefined;
                  return (
                    <div key={destination.id}>
                      <p className="font-semibold text-ink">
                        {source?.url ? (
                          <a href={source.url} className="link-inline" rel="noopener">
                            {destination.title}
                          </a>
                        ) : (
                          destination.title
                        )}
                      </p>
                      <p className="mt-1 text-sm text-ink-subtle">
                        {KIND_LABELS[destination.kind]} · published by {destination.publisher}
                        {/*
                         * Month precision, matching FreshnessNote. A day-precise date beside a
                         * destination reads as "we looked today"; the month is the resolution
                         * the evidence supports, and the word is "verified" rather than
                         * "checked" because that is the claim being made.
                         */}
                        {freshness.verifiedOn
                          ? ` · verified ${verifiedMonth(freshness.verifiedOn)}`
                          : ''}
                      </p>
                      <p className="mt-2 text-ink-muted">{destination.whatItCovers}</p>
                      {destination.employerNote ? (
                        <p className="mt-2 text-ink-muted">
                          <span className="font-medium text-ink">Who employs: </span>
                          {destination.employerNote}
                        </p>
                      ) : null}
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-muted">
                        {destination.limits.map((limit) => (
                          <li key={limit}>{limit}</li>
                        ))}
                      </ul>
                      {publication ? (
                        <div className="mt-3">
                          <PublicationNotice state={publication} />
                        </div>
                      ) : null}
                      {institution ? (
                        <p className="mt-2 text-sm">
                          <Link
                            href={policeInstitutionPath(institution)}
                            className="link-inline"
                          >
                            About this organisation
                          </Link>
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14 max-w-measure">
        {/*
          The distinction this hub is in the best position to draw, and the one most likely to
          cost a reader something if it is left implicit: the body that TRAINS police officers is
          usually not the body that RECRUITS them. Someone who applies to an academy instead of
          to a service can wait a long time for an answer that is never coming.
        */}
        <SectionHeading
          id="training-is-not-recruitment"
          description="A training institution teaches. A recruiting authority decides who joins. They are almost never the same body, and an application goes to the second one."
        >
          Training is not recruitment
        </SectionHeading>
        <p className="text-ink-muted">
          This platform publishes{' '}
          <Link href="/police-training-institutions" className="link-inline">
            {ROUTED_TRAINING_INSTITUTIONS.length} police training institutions
          </Link>
          . Each page states who runs the institution, what kind of training it provides, and —
          explicitly — whether it recruits. On all but one, the answer is that it does not.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-muted">
          {ROUTED_TRAINING_INSTITUTIONS.map((school) => (
            <li key={school.slug}>
              <Link href={trainingInstitutionPath(school)} className="link-inline">
                {school.officialName}
              </Link>{' '}
              — {school.countryName}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 max-w-measure">
        <SectionHeading id="what-this-cannot-tell-you">
          What this cannot tell you
        </SectionHeading>
        <ul className="list-disc space-y-2 pl-5 text-ink-muted">
          <li>
            Whether any force is recruiting right now. Only the official page can say that, and
            it can change the day after this one was checked.
          </li>
          <li>
            Whether you would pass. Medical, psychological, fitness and vetting decisions are
            made by the recruiting authority on evidence this platform does not hold, and no
            guidance on how to approach any of those assessments is published here.
          </li>
          <li>
            What the process is like from the inside. This platform does not publish application
            coaching, test practice, interview preparation or anything else that would help a
            candidate present themselves as other than they are.
          </li>
          <li>
            Anything about systems not listed. A system’s absence means nobody has verified its
            official page against these standards yet, not that it has no recruitment.
          </li>
        </ul>
        <div className="mt-6">
          <Callout variant="note" title="Not affiliated with any of these organisations">
            JusticeCenterID is an independent reference publication. It is not connected to,
            endorsed by, or acting for any police service, government department, recruitment
            service or training institution named on this page, and it takes no part in any
            application. Every link above leaves this site for the publisher’s own page, which
            is the only place an application can be made.
          </Callout>
        </div>
        <div className="mt-6">
          <FreshnessNote factsVerifiedOn={registryVerifiedOn()} sourceIds={SOURCE_IDS} />
        </div>
      </div>

      <SourceList ids={SOURCE_IDS} heading="Official recruitment sources" />
    </ContentPage>
  );
}
