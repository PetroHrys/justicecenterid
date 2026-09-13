import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { WhoPolicesWhatPage } from '@/components/pages/WhoPolicesWhatPage';
import { PUBLISHED_COMPARISONS, getComparison, comparisonPath } from '@/content/comparisons';
import { buildMetadata } from '@/lib/metadata';

export const dynamicParams = false;

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PUBLISHED_COMPARISONS.map((comparison) => ({ slug: comparison.slug }));
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const comparison = getComparison(slug);
  if (!comparison) return {};

  return buildMetadata({
    title: comparison.title,
    description: comparison.summary,
    path: comparisonPath(comparison),
  });
}

export default async function Page({ params }: RouteParams) {
  const { slug } = await params;
  const comparison = getComparison(slug);
  if (!comparison) notFound();

  /*
   * One comparison, one component. When a second is published this becomes a lookup; building
   * the lookup now would be architecture for a page that does not exist.
   */
  return <WhoPolicesWhatPage comparison={comparison} />;
}
