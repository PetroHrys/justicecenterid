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
import { heritageInstitutionPath } from '@/content/heritage-institutions';
import { getSource } from '@/content/sources';
import { formatDate } from '@/lib/content';
import type { HeritageInstitution } from '@/content/types';

/**
 * One museum, archive or collection.
 *
 * WHAT THIS PAGE DELIBERATELY DOES NOT CARRY: opening hours, admission prices, a ticket link,
 * a rating, a "must-see", a visitor count presented as current, or an image. The first five
 * turn a heritage page into a listing; the sixth would be the easiest possible way to break
 * the image policy Wave 33 made enforceable, because a museum's own photographs are exactly
 * the material that looks free and is not.
 *
 * `accessNote` carries the date it was read, and the page says so. The Garda Museum closed to
 * the public in June 2026; a page asserting "open to the public" with no date would have been
 * wrong within months.
 */

const KIND_LABELS: Record<HeritageInstitution['kind'], string> = {
  museum: 'Museum',
  archive: 'Archive',
  collection: 'Collection',
  'photographic-archive': 'Photographic archive',
};

const OPERATOR_LABELS: Record<HeritageInstitution['operatorKind'], string> = {
  'police-service': 'Run by a police service',
  'government-body': 'Run by a government body',
  'training-institution': 'Run by a police training institution',
  'independent-non-profit': 'Run by an independent non-profit',
  'status-not-established': 'Operator not established',
};

export function HeritageInstitutionPage({ institution }: { institution: HeritageInstitution }) {
  const path = heritageInstitutionPath(institution);
  const dossier = institution.countrySlug ? getDossier(institution.countrySlug) : undefined;
  const related = (institution.relatedInstitutions ?? [])
    .map(getPoliceInstitution)
    .filter((i) => i !== undefined);
  const urlSource = institution.officialUrlSourceId
    ? getSource(institution.officialUrlSourceId)
    : undefined;

  return (
    <ContentPage
      path={path}
      eyebrow="Police heritage"
      title={institution.officialName}
      lead={institution.summary}
      description={institution.summary}
      width="measure"
      meta={<ReviewMeta review={institution.review} updatedOn={institution.updatedOn} />}
    >
      <div className="max-w-measure">
        <Callout variant="scope" title="Not a visitor guide, and not affiliated">
          JusticeCenterID has no relationship with this institution. This page carries no
          opening hours, no admission prices, no booking link and no rating, because those
          change without notice and this platform has no way to keep them true. Check anything
          you intend to act on with the institution itself.
        </Callout>
      </div>

      <section aria-labelledby="facts" className="mt-10">
        <SectionHeading id="facts">At a glance</SectionHeading>
        <dl className="max-w-measure space-y-4">
          <div>
            <dt className="text-sm font-semibold text-ink">Name</dt>
            <dd className="text-ink-muted">
              <ScriptText text={institution.officialName} />
              {institution.englishName ? (
                <span className="text-ink-subtle"> — {institution.englishName}</span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">Kind</dt>
            <dd className="mt-1">
              <Badge tone="neutral">{KIND_LABELS[institution.kind]}</Badge>{' '}
              <Badge tone="accent">{OPERATOR_LABELS[institution.operatorKind]}</Badge>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">Operator</dt>
            <dd className="text-ink-muted">{institution.operator}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">Where</dt>
            <dd className="text-ink-muted">
              {institution.location ? `${institution.location}, ` : null}
              {dossier ? (
                <Link href={`/countries/${dossier.slug}`} className="link-inline">
                  {institution.countryName}
                </Link>
              ) : (
                institution.countryName
              )}
            </dd>
          </div>
          {institution.officialUrl && urlSource ? (
            <div>
              <dt className="text-sm font-semibold text-ink">Official page</dt>
              <dd className="text-ink-muted">
                <a
                  href={institution.officialUrl}
                  className="link-inline break-all"
                  rel="noopener nofollow"
                >
                  {institution.officialUrl}
                </a>{' '}
                — read on {formatDate(urlSource.verifiedOn ?? institution.factsVerifiedOn)}.
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-sm font-semibold text-ink">
              Facts last checked against sources
            </dt>
            <dd className="text-ink-muted">{formatDate(institution.factsVerifiedOn)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="preserves" className="mt-10">
        <SectionHeading id="preserves">What it preserves</SectionHeading>
        <div className="max-w-measure text-ink-muted">
          <p>{institution.whatItPreserves}</p>
        </div>
      </section>

      <section aria-labelledby="scope" className="mt-10">
        <SectionHeading id="scope">Its police-history scope</SectionHeading>
        <div className="max-w-measure text-ink-muted">
          <p>{institution.scopeNote}</p>
        </div>
      </section>

      {institution.accessNote ? (
        <section aria-labelledby="access" className="mt-10">
          <SectionHeading id="access">Public access, as officially stated</SectionHeading>
          <div className="max-w-measure">
            <Callout variant="note" title="Dated, and not a substitute for checking">
              {institution.accessNote}
            </Callout>
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section aria-labelledby="related" className="mt-10">
          <SectionHeading id="related">Whose history this holds</SectionHeading>
          <ul className="max-w-measure list-disc space-y-2 pl-6 text-ink-muted">
            {related.map((organisation) => (
              <li key={organisation.slug}>
                <Link href={policeInstitutionPath(organisation)} className="link-inline">
                  <ScriptText text={organisation.officialName} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-10 max-w-measure">
        <Callout variant="uncertainty" title="What this page does not establish">
          <ul className="list-disc space-y-2 pl-6">
            {institution.uncertainty.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Callout>
      </div>

      <SourceList ids={institution.sources} />
    </ContentPage>
  );
}
