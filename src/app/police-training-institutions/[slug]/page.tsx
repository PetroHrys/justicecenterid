import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TrainingInstitutionPage } from '@/components/pages/TrainingInstitutionPage';
import {
  ROUTED_TRAINING_INSTITUTIONS,
  getTrainingInstitution,
  trainingInstitutionPath,
} from '@/content/training-institutions';
import { buildMetadata } from '@/lib/metadata';

/**
 * Only published records are routed, and `dynamicParams = false` means a slug outside that set
 * is a 404 rather than a rendered page — so an institution whose status is unresolved cannot be
 * reached by guessing its URL.
 */
export const dynamicParams = false;

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ROUTED_TRAINING_INSTITUTIONS.map((institution) => ({ slug: institution.slug }));
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const institution = getTrainingInstitution(slug);
  if (!institution) return {};

  return buildMetadata({
    title: `${institution.officialName} — ${institution.countryName}`,
    description: institution.summary,
    path: trainingInstitutionPath(institution),
  });
}

export default async function Page({ params }: RouteParams) {
  const { slug } = await params;
  const institution = getTrainingInstitution(slug);
  if (!institution) notFound();

  return <TrainingInstitutionPage institution={institution} />;
}
