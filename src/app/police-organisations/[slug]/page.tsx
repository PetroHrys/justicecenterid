import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PoliceInstitutionPage } from '@/components/pages/PoliceInstitutionPage';
import {
  ROUTED_POLICE_INSTITUTIONS,
  getPoliceInstitution,
  policeInstitutionPath,
} from '@/content/police-institutions';
import { buildMetadata } from '@/lib/metadata';

/**
 * Only `active`, `fact-checked` organisations are routed. `dynamicParams = false` means a
 * slug outside that set is a 404 rather than a rendered page — so a body whose current
 * status is unresolved cannot be reached by guessing its URL.
 */
export const dynamicParams = false;

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ROUTED_POLICE_INSTITUTIONS.map((institution) => ({ slug: institution.slug }));
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const institution = getPoliceInstitution(slug);
  if (!institution) return {};

  return buildMetadata({
    title: `${institution.officialName} — ${institution.countryName}`,
    description: institution.summary,
    path: policeInstitutionPath(institution),
  });
}

export default async function Page({ params }: RouteParams) {
  const { slug } = await params;
  const institution = getPoliceInstitution(slug);
  if (!institution) notFound();

  return <PoliceInstitutionPage institution={institution} />;
}
