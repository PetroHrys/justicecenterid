import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { WhoPolicesWhatPage } from '@/components/pages/WhoPolicesWhatPage';
import { WhoProsecutesPage } from '@/components/pages/WhoProsecutesPage';
import { WhoWatchesPage } from '@/components/pages/WhoWatchesPage';
import { WhoGuardsTheBorderPage } from '@/components/pages/WhoGuardsTheBorderPage';
import {
  PUBLISHED_COMPARISONS,
  getComparison,
  comparisonPath,
  type Comparison,
} from '@/content/comparisons';
import { buildMetadata } from '@/lib/metadata';

/** Every published comparison must name the component that renders it. */
const PAGES: Record<
  string,
  ((props: { comparison: Comparison }) => React.ReactElement) | undefined
> = {
  'who-polices-what': WhoPolicesWhatPage,
  'who-prosecutes': WhoProsecutesPage,
  'who-watches': WhoWatchesPage,
  'who-guards-the-border': WhoGuardsTheBorderPage,
};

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
   * The lookup the previous version of this file promised. It is an exhaustive map rather than a
   * default-plus-special-cases, so publishing a comparison without writing its page is a type
   * error at build time rather than a blank page at read time.
   */
  const Page = PAGES[comparison.slug];
  if (!Page) notFound();
  return <Page comparison={comparison} />;
}
