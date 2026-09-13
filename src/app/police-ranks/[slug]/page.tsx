import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { RankSystemPage } from '@/components/pages/RankSystemPage';
import { ROUTED_RANK_SYSTEMS, getRankSystem, rankSystemPath } from '@/content/rank-systems';
import { buildMetadata } from '@/lib/metadata';

export const dynamicParams = false;

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ROUTED_RANK_SYSTEMS.map((system) => ({ slug: system.slug }));
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const system = getRankSystem(slug);
  if (!system) return {};

  return buildMetadata({
    title: system.title,
    description: system.summary,
    path: rankSystemPath(system),
  });
}

export default async function Page({ params }: RouteParams) {
  const { slug } = await params;
  const system = getRankSystem(slug);
  if (!system) notFound();

  return <RankSystemPage system={system} />;
}
