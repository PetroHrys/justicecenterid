import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ReviewMeta } from '@/components/content/ReviewMeta';
import { ScriptText } from '@/components/content/ScriptText';
import { SourceList } from '@/components/content/SourceList';
import { ContentPage } from './ContentPage';
import { getDossier } from '@/content/dossiers';
import { getPoliceInstitution, policeInstitutionPath } from '@/content/police-institutions';
import { trainingInstitutionPath } from '@/content/training-institutions';
import { getSource } from '@/content/sources';
import { formatDate } from '@/lib/content';
import type { TrainingInstitution } from '@/content/types';

/**
 * The page for one NAMED police training institution.
 *
 * DESIGN INTENT. Three things have to be unmissable, because each is a way a reader can be
 * hurt by a page like this:
 *
 *   1. **Who runs it.** A police service's own school, a ministry's, and a university are
 *      different institutions with different answers to every other question.
 *   2. **What kind of training.** "Academy" covers an entry school and a mid-career university
 *      in this same family. Which one decides whether a reader is looking at the start of a
 *      career or the middle of one.
 *   3. **That it is not a recruiter.** This is the failure that would actually cost someone
 *      something: applying to an academy instead of to a police service.
 *
 * The page carries NO tuition, NO deadlines, NO acceptance rate, NO outcome data, NO ranking
 * and NO course list — see src/content/types.ts for why each was refused rather than deferred.
 */

const FUNCTION_LABELS: Record<TrainingInstitution['trainingFunctions'][number], string> = {
  'initial-training': 'Initial training — teaching that takes a person into the service',
  'in-service-training': 'In-service training — teaching for people already serving',
  'leadership-training': 'Leadership training — teaching aimed at command and senior roles',
  'specialist-training': 'Specialist training — a defined discipline, such as investigation',
  'academic-education': 'Academic education — teaching towards an academic qualification',
  research: 'Research — published by the institution as one of its own functions',
};

const DEGREE_LABELS: Record<
  TrainingInstitution['degreeAward'],
  { label: string; tone: 'affirm' | 'neutral' | 'gold'; note: string }
> = {
  'awards-degrees': {
    label: 'States that it awards degrees',
    tone: 'affirm',
    note: 'The institution describes its own degree-awarding status. That establishes nothing about how any qualification is recognised in another country.',
  },
  'does-not-award-degrees': {
    label: 'States that it does not award degrees',
    tone: 'neutral',
    note: 'The institution describes its teaching without claiming an academic qualification.',
  },
  'not-established': {
    label: 'Not established',
    tone: 'gold',
    note: 'The sources read do not state whether this institution awards academic qualifications in its own right. Naming a bachelor or master programme is not the same as stating a degree-awarding status, so nothing is claimed here.',
  },
};

const RECRUITING_LABELS: Record<
  TrainingInstitution['recruitingAuthority'],
  { label: string; tone: 'affirm' | 'neutral' | 'gold'; note: string }
> = {
  no: {
    label: 'Not a recruiting authority',
    tone: 'neutral',
    note: 'This institution trains. It does not decide who joins a police service. Applications to join are made to the service, not to the school.',
  },
  'yes-stated': {
    label: 'States a role in recruitment',
    tone: 'gold',
    note: 'The institution itself describes a role in recruitment. Read its own pages before drawing any conclusion about how to apply.',
  },
  'not-established': {
    label: 'Not established',
    tone: 'gold',
    note: 'Whether this body recruits, or receives people a service has already recruited, is NOT stated on the sources read. Nothing is inferred either way.',
  },
};

function Facts({ institution }: { institution: TrainingInstitution }) {
  const dossier = institution.countrySlug ? getDossier(institution.countrySlug) : undefined;
  const urlSource = institution.officialUrlSourceId
    ? getSource(institution.officialUrlSourceId)
    : undefined;
  const operatorInstitution = institution.operatorInstitutionSlug
    ? getPoliceInstitution(institution.operatorInstitutionSlug)
    : undefined;

  return (
    <section aria-labelledby="facts" className="mt-10">
      <SectionHeading id="facts">At a glance</SectionHeading>
      <dl className="max-w-measure space-y-4">
        <div>
          <dt className="text-sm font-semibold text-ink">Official name</dt>
          <dd className="text-ink-muted">
            <ScriptText text={institution.officialName} />
            {institution.acronym ? ` (${institution.acronym})` : null}
          </dd>
        </div>
        {institution.englishName ? (
          <div>
            <dt className="text-sm font-semibold text-ink">Commonly rendered in English as</dt>
            <dd className="text-ink-muted">
              {institution.englishName} — a rendering in common use, not necessarily the
              institution’s own name.
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-sm font-semibold text-ink">System</dt>
          <dd className="text-ink-muted">
            {dossier ? (
              <Link href={`/countries/${dossier.slug}`} className="link-inline">
                {institution.countryName}
              </Link>
            ) : (
              institution.countryName
            )}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-ink">Who runs it</dt>
          <dd className="text-ink-muted">
            {institution.operator}
            {operatorInstitution ? (
              <>
                {' '}
                <Link href={policeInstitutionPath(operatorInstitution)} className="link-inline">
                  <ScriptText text={operatorInstitution.officialName} />
                </Link>{' '}
                has a page of its own.
              </>
            ) : null}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-ink">Does it recruit officers?</dt>
          <dd className="mt-1">
            <Badge tone={RECRUITING_LABELS[institution.recruitingAuthority].tone}>
              {RECRUITING_LABELS[institution.recruitingAuthority].label}
            </Badge>
            <p className="mt-2 text-ink-muted">
              {RECRUITING_LABELS[institution.recruitingAuthority].note}
            </p>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-ink">Does it award degrees?</dt>
          <dd className="mt-1">
            <Badge tone={DEGREE_LABELS[institution.degreeAward].tone}>
              {DEGREE_LABELS[institution.degreeAward].label}
            </Badge>
            <p className="mt-2 text-ink-muted">{DEGREE_LABELS[institution.degreeAward].note}</p>
          </dd>
        </div>
        {institution.officialUrl && urlSource ? (
          <div>
            <dt className="text-sm font-semibold text-ink">Official website</dt>
            <dd className="text-ink-muted">
              <a
                href={institution.officialUrl}
                className="link-inline break-all"
                rel="noopener nofollow"
              >
                {institution.officialUrl}
              </a>{' '}
              — confirmed against the institution’s own pages on{' '}
              {formatDate(urlSource.verifiedOn ?? institution.factsVerifiedOn)}.
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-sm font-semibold text-ink">Facts last checked against sources</dt>
          <dd className="text-ink-muted">{formatDate(institution.factsVerifiedOn)}</dd>
        </div>
      </dl>
    </section>
  );
}

export function TrainingInstitutionPage({ institution }: { institution: TrainingInstitution }) {
  const path = trainingInstitutionPath(institution);

  return (
    <ContentPage
      path={path}
      eyebrow="Police training institution"
      title={institution.officialName}
      lead={institution.summary}
      description={institution.summary}
      width="measure"
      meta={<ReviewMeta review={institution.review} updatedOn={institution.updatedOn} />}
    >
      <div className="max-w-measure">
        <Callout variant="scope" title="Not affiliated with this institution">
          JusticeCenterID is an independent educational knowledge centre. It is not a government
          agency, not a police service, not a school, and has no relationship with the
          institution described here. This page carries no ranking, rating, endorsement, tuition
          figure or admission advice, and it is not a route to apply for anything.
        </Callout>
      </div>

      <Facts institution={institution} />

      <section aria-labelledby="what-it-is" className="mt-10">
        <SectionHeading id="what-it-is">What it is</SectionHeading>
        <div className="max-w-measure text-ink-muted">
          <p>{institution.whatItIs}</p>
        </div>
      </section>

      <section aria-labelledby="functions" className="mt-10">
        <SectionHeading
          id="functions"
          description="Taken from the institution’s own account of what it does. A body can carry out several of these, and most do."
        >
          What kind of training it provides
        </SectionHeading>
        <ul className="max-w-measure list-disc space-y-2 pl-6 text-ink-muted">
          {institution.trainingFunctions.map((fn) => (
            <li key={fn}>{FUNCTION_LABELS[fn]}</li>
          ))}
        </ul>
      </section>

      {institution.admissionsNote ? (
        <section aria-labelledby="admissions" className="mt-10">
          <SectionHeading id="admissions">Who decides admission</SectionHeading>
          <div className="max-w-measure text-ink-muted">
            <p>{institution.admissionsNote}</p>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="across" className="mt-10">
        <SectionHeading id="across">Where to go next</SectionHeading>
        <ul className="max-w-measure list-disc space-y-2 pl-6 text-ink-muted">
          <li>
            <Link
              href="/law-enforcement/does-police-training-lead-to-a-degree"
              className="link-inline"
            >
              Does police training lead to a degree?
            </Link>{' '}
            — the comparative question across systems, which this page deliberately does not
            answer on its own.
          </li>
          <li>
            <Link href="/police-recruitment" className="link-inline">
              Official police recruitment destinations
            </Link>{' '}
            — where each system publishes its own joining information. That is where an
            application goes, not here.
          </li>
          <li>
            <Link href="/police-organisations" className="link-inline">
              Police organisations
            </Link>{' '}
            — the named forces themselves, which are separate bodies from the institutions that
            train them.
          </li>
        </ul>
      </section>

      {institution.uncertainty && institution.uncertainty.length > 0 ? (
        <div className="mt-10 max-w-measure">
          <Callout variant="uncertainty" title="What this page does not establish">
            <ul className="list-disc space-y-2 pl-6">
              {institution.uncertainty.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Callout>
        </div>
      ) : null}

      <SourceList ids={institution.sources} />
    </ContentPage>
  );
}
