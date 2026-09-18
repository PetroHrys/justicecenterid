import Link from 'next/link';
import { Callout } from '@/components/ui/Callout';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ReviewMeta } from '@/components/content/ReviewMeta';
import { ScriptText } from '@/components/content/ScriptText';
import { SourceList } from '@/components/content/SourceList';
import { Connections } from '@/components/content/Connections';
import { RECRUITMENT_DESTINATIONS } from '@/content/recruitment-destinations';
import { ContentPage } from './ContentPage';
import { getDossier } from '@/content/dossiers';
import { getPoliceInstitution, policeInstitutionPath } from '@/content/police-institutions';
import { ROUTED_RANK_SYSTEMS, rankSystemPath } from '@/content/rank-systems';
import {
  ROUTED_HERITAGE_INSTITUTIONS,
  heritageInstitutionPath,
} from '@/content/heritage-institutions';
import { PUBLISHED_COMPARISONS, comparisonPath } from '@/content/comparisons';
import { getPolicingStructure } from '@/content/policing-structures';
import { unionName } from '@/content/types';
import type {
  JurisdictionKind,
  LegalSystem,
  PoliceBodyType,
  SystemScope,
} from '@/content/types';
import {
  ROUTED_TRAINING_INSTITUTIONS,
  trainingInstitutionPath,
} from '@/content/training-institutions';
import { getSource } from '@/content/sources';
import { formatDate } from '@/lib/content';
import type { PoliceInstitution } from '@/content/types';

/**
 * The page for one NAMED police organisation.
 *
 * DESIGN INTENT. Four things must be visible without scrolling past them, because they are
 * what separates a knowledge entry from a directory listing: the organisation's own name in
 * its own language, its current status, the level of government it belongs to, and the date
 * its facts were last checked. Everything else is prose.
 *
 * The page deliberately does NOT carry: ratings, rankings, staffing figures, salary data,
 * recruitment calls to action, or anything that would read as a commercial listing. The
 * editorial/commercial firewall documented in docs/product/ starts here, at the point where
 * a reader would first be able to tell the difference.
 */

const LEVEL_LABELS: Record<PoliceInstitution['level'], string> = {
  national: 'National',
  federal: 'Federal',
  state: 'State',
  provincial: 'Provincial',
  regional: 'Regional',
  municipal: 'Municipal',
  'special-jurisdiction': 'Special jurisdiction',
};

const FAMILY_LABELS: Record<PoliceInstitution['family'], string> = {
  'national-police': 'National police force',
  'federal-police': 'Federal police force',
  'state-police': 'State police force',
  'provincial-police': 'Provincial police force',
  'regional-police': 'Regional police force',
  'municipal-police': 'Municipal police force',
  gendarmerie: 'Gendarmerie-type force',
  'criminal-investigation-agency': 'Criminal investigation agency',
  'transport-police': 'Transport police force',
  'border-or-coast-enforcement': 'Border or coast enforcement body',
  'specialist-national-service': 'Specialist national service',
  'police-governance-body': 'Police governance body',
};

const STATUS_LABELS: Record<
  PoliceInstitution['status'],
  { label: string; tone: 'affirm' | 'neutral' | 'gold' }
> = {
  active: { label: 'Currently operating', tone: 'affirm' },
  historical: { label: 'Historical — no longer operating', tone: 'neutral' },
  renamed: { label: 'Renamed', tone: 'gold' },
  merged: { label: 'Merged into another body', tone: 'gold' },
  replaced: { label: 'Replaced by another body', tone: 'gold' },
  'status-not-established': { label: 'Current status not established', tone: 'gold' },
};

function Facts({ institution }: { institution: PoliceInstitution }) {
  const dossier = institution.countrySlug ? getDossier(institution.countrySlug) : undefined;
  const status = STATUS_LABELS[institution.status];
  const urlSource = institution.officialUrlSourceId
    ? getSource(institution.officialUrlSourceId)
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
              {institution.englishName} — a rendering in common use, not the organisation’s own
              name.
            </dd>
          </div>
        ) : null}
        {institution.formerNames && institution.formerNames.length > 0 ? (
          <div>
            <dt className="text-sm font-semibold text-ink">Formerly named</dt>
            <dd className="text-ink-muted">
              {institution.formerNames.join('; ')} — the same organisation under an earlier
              name, not a separate body.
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
          <dt className="text-sm font-semibold text-ink">Level of government</dt>
          <dd className="text-ink-muted">{LEVEL_LABELS[institution.level]}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-ink">Kind of body</dt>
          <dd className="text-ink-muted">{FAMILY_LABELS[institution.family]}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-ink">Status</dt>
          <dd className="mt-1">
            <Badge tone={status.tone}>{status.label}</Badge>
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
              — confirmed against the organisation’s own pages on{' '}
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

function RelatedOrganisations({ slugs }: { slugs?: readonly string[] }) {
  const resolved = (slugs ?? [])
    .map(getPoliceInstitution)
    .filter((i): i is PoliceInstitution => Boolean(i));
  if (resolved.length === 0) return null;

  return (
    <section aria-labelledby="related-organisations" className="mt-10">
      <SectionHeading id="related-organisations">Other organisations to compare</SectionHeading>
      <ul className="max-w-measure list-disc space-y-2 pl-6 text-ink-muted">
        {resolved.map((other) => (
          <li key={other.slug}>
            <Link href={policeInstitutionPath(other)} className="link-inline">
              <ScriptText text={other.officialName} />
            </Link>{' '}
            — {other.countryName}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The other families that have something to say about this organisation.
 *
 * Added by Wave 40 after a crawl of the exported site found that every rank page and every
 * heritage page had exactly one inbound link from outside its own family — its own hub. The
 * institution pages were the natural place to close that loop: a reader on An Garda Síochána is
 * one step from how Irish police ranks work and from the force's own museum, and before this
 * they had no way to get to either.
 *
 * Everything here is derived. A rank system, a heritage institution or a comparison row appears
 * only if it actually names this organisation or its system, so the section empties itself
 * rather than advertising pages that do not exist.
 */
function AcrossTheCorpus({ institution }: { institution: PoliceInstitution }) {
  /*
   * Training institutions this organisation OPERATES, resolved from the training registry's own
   * `operatorInstitutionSlug` rather than from a list kept here. A force that gains a school
   * gains the link; a school that changes hands loses it, without anyone remembering to edit
   * this component.
   */
  const trainedBy = ROUTED_TRAINING_INSTITUTIONS.filter(
    (t) => t.operatorInstitutionSlug === institution.slug,
  );
  const ranks = ROUTED_RANK_SYSTEMS.filter((s) => s.institutionSlug === institution.slug);
  const heritage = ROUTED_HERITAGE_INSTITUTIONS.filter((h) =>
    (h.relatedInstitutions ?? []).includes(institution.slug),
  );
  /*
   * Wave 44/45 graph hardening. An organisation page that describes a force says nothing about
   * where that force publishes its joining information, and the recruitment hub had exactly
   * ONE inbound link from outside its own family — the Wave 40 failure repeating. This edge is
   * the institution-to-recruitment half of the graph the programme requires, and it is drawn
   * only where a verified destination for this organisation actually exists.
   */
  const destination = RECRUITMENT_DESTINATIONS.find(
    (d) => d.institutionSlug === institution.slug,
  );
  const structure = getPolicingStructure(institution.countryCode);
  const comparison = structure ? PUBLISHED_COMPARISONS[0] : undefined;

  if (ranks.length === 0 && heritage.length === 0 && !comparison && !destination) return null;

  return (
    <section aria-labelledby="across-the-corpus" className="mt-10">
      <SectionHeading id="across-the-corpus">Elsewhere on this site</SectionHeading>
      <ul className="max-w-measure list-disc space-y-2 pl-6 text-ink-muted">
        {ranks.map((system) => (
          <li key={system.slug}>
            <Link href={rankSystemPath(system)} className="link-inline">
              {system.title}
            </Link>
          </li>
        ))}
        {heritage.map((h) => (
          <li key={h.slug}>
            <Link href={heritageInstitutionPath(h)} className="link-inline">
              <ScriptText text={h.officialName} />
            </Link>{' '}
            — the museum, archive or collection that holds this organisation’s history
          </li>
        ))}
        {comparison ? (
          <li>
            <Link href={comparisonPath(comparison)} className="link-inline">
              {comparison.title}
            </Link>{' '}
            — how {institution.countryName} is structured, against other systems
          </li>
        ) : null}
        {destination ? (
          <li>
            <Link href="/police-recruitment" className="link-inline">
              Official police recruitment destinations
            </Link>{' '}
            — where this organisation publishes its own joining information, and what that page
            does and does not establish. It is not a list of vacancies.
          </li>
        ) : null}
        {trainedBy.map((school) => (
          <li key={school.slug}>
            <Link href={trainingInstitutionPath(school)} className="link-inline">
              <ScriptText text={school.officialName} />
            </Link>{' '}
            — the training institution this organisation runs. It trains; it does not decide who
            joins.
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PoliceInstitutionPage({ institution }: { institution: PoliceInstitution }) {
  const path = policeInstitutionPath(institution);

  return (
    <ContentPage
      path={path}
      eyebrow="Police organisation"
      title={institution.officialName}
      lead={institution.summary}
      description={institution.summary}
      width="measure"
      meta={<ReviewMeta review={institution.review} updatedOn={institution.updatedOn} />}
    >
      <div className="max-w-measure">
        <Callout variant="scope" title="Not affiliated with this organisation">
          JusticeCenterID is an independent educational knowledge centre. It is not a government
          agency, not a police service, and has no relationship with the organisation described
          here. This page is written from the organisation’s own official publications and from
          legislation, and it carries no ranking, rating or endorsement of any kind.
        </Callout>
      </div>

      <Facts institution={institution} />

      <section aria-labelledby="what-it-is" className="mt-10">
        <SectionHeading id="what-it-is">What it is</SectionHeading>
        <div className="max-w-measure text-ink-muted">
          <p>{institution.whatItIs}</p>
        </div>
      </section>

      <section aria-labelledby="jurisdiction" className="mt-10">
        <SectionHeading id="jurisdiction">What it covers</SectionHeading>
        <div className="max-w-measure text-ink-muted">
          <p>{institution.jurisdictionNote}</p>
        </div>
      </section>

      {institution.systemScope ? <CrossSystemScope scope={institution.systemScope} /> : null}

      <section aria-labelledby="responsibilities" className="mt-10">
        <SectionHeading id="responsibilities">Broad responsibilities</SectionHeading>
        <ul className="max-w-measure list-disc space-y-2 pl-6 text-ink-muted">
          {institution.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {institution.oversightNote ? (
        <section aria-labelledby="oversight" className="mt-10">
          <SectionHeading id="oversight">Who it answers to</SectionHeading>
          <div className="max-w-measure text-ink-muted">
            <p>{institution.oversightNote}</p>
          </div>
        </section>
      ) : null}

      <AcrossTheCorpus institution={institution} />
      <RelatedOrganisations slugs={institution.relatedInstitutions} />
      <Connections
        institutions={institution.relatedInstitutionTypes}
        professions={institution.relatedProfessions}
      />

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

/**
 * A body whose jurisdiction is not a place, or is not one legal system.
 *
 * Rendered only where the record declares it. The section exists because the ordinary shape of
 * this page — one country, one territory, one row in the comparison — is actively misleading for
 * three United Kingdom bodies, and a reader who is not told so will read "United Kingdom" as
 * "everywhere, on the same terms". It is not.
 */
function CrossSystemScope({ scope }: { scope: SystemScope }) {
  const KIND: Record<JurisdictionKind, string> = {
    territorial: 'a territory',
    estate: 'an estate',
    site: 'sites and the material held at them',
    'subject-matter': 'a subject matter',
  };
  const BODY: Record<PoliceBodyType, string> = {
    'police-force': 'a police force',
    'specialist-constabulary': 'a specialist constabulary',
    'crime-agency': 'a crime agency, not a police force',
  };
  const SYSTEM: Record<LegalSystem, string> = {
    'england-and-wales': 'England and Wales',
    scotland: 'Scotland',
    'northern-ireland': 'Northern Ireland',
  };

  return (
    <section aria-labelledby="cross-system" className="mt-10">
      <SectionHeading id="cross-system">Jurisdiction across legal systems</SectionHeading>
      <div className="max-w-measure text-ink-muted">
        <p>
          This body is {BODY[scope.bodyType]}, and its jurisdiction is defined by{' '}
          {KIND[scope.kind]} rather than by a territory. It operates in{' '}
          {unionName(scope.systems)}, which for this purpose means{' '}
          {scope.systems.map((system) => SYSTEM[system]).join(', ')}.
        </p>
        <p className="mt-3">{scope.definedBy}</p>
        <p className="mt-3">
          <span className="font-semibold text-ink">Statutory basis:</span>{' '}
          {scope.statutoryBasis}.{' '}
          <span className="font-semibold text-ink">Extent of that provision:</span>{' '}
          {scope.statutoryExtent}.
        </p>
      </div>
      <dl className="mt-6 max-w-measure space-y-5">
        {scope.systemNotes.map((entry) => (
          <div key={`${entry.system}-${entry.note.slice(0, 24)}`}>
            <dt className="font-semibold text-ink">
              {entry.system === 'all' ? 'In every system listed' : SYSTEM[entry.system]}
            </dt>
            <dd className="mt-1 text-ink-muted">{entry.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
