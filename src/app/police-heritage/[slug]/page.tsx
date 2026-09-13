import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { HeritageInstitutionPage } from '@/components/pages/HeritageInstitutionPage';
import {
  ROUTED_HERITAGE_INSTITUTIONS,
  getHeritageInstitution,
  heritageInstitutionPath,
} from '@/content/heritage-institutions';
import { buildMetadata } from '@/lib/metadata';

export const dynamicParams = false;

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ROUTED_HERITAGE_INSTITUTIONS.map((institution) => ({ slug: institution.slug }));
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const institution = getHeritageInstitution(slug);
  if (!institution) return {};

  return buildMetadata({
    title: `${institution.officialName} — ${institution.countryName}`,
    description: institution.summary,
    path: heritageInstitutionPath(institution),
  });
}

export default async function Page({ params }: RouteParams) {
  const { slug } = await params;
  const institution = getHeritageInstitution(slug);
  if (!institution) notFound();

  return <HeritageInstitutionPage institution={institution} />;
}
