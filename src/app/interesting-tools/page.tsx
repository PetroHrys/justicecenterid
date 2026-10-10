import type { Metadata } from 'next';
import { ContentPage } from '@/components/pages/ContentPage';
import { ToolCard } from '@/components/interesting-tools/ToolCard';
import { toolsByCategory } from '@/content/interesting-tools';
import { CURRENT_PRODUCT } from '@/lib/ecosystem';
import { buildMetadata } from '@/lib/metadata';
import { SITE } from '@/lib/site';

/**
 * /interesting-tools — the owner-curated directory of the HELPERG ecosystem.
 *
 * Statically exported and server-rendered: no client component, no state, no script of its
 * own. The decision behind it, including what it may and may not claim, is
 * docs/architecture/ecosystem-banner.md §6. Names and URLs come from the registry
 * (src/content/ecosystem.ts); summaries, order and relations from
 * src/content/interesting-tools.ts.
 */

const PATH = '/interesting-tools';
const DESCRIPTION =
  'Explore verified websites, knowledge platforms, business tools and mobile apps presented as part of the HELPERG ecosystem.';

export const metadata: Metadata = buildMetadata({
  title: `Interesting tools in the HELPERG ecosystem | ${SITE.name}`,
  absoluteTitle: true,
  description: DESCRIPTION,
  path: PATH,
});

export default function InterestingToolsPage() {
  const groups = toolsByCategory();

  return (
    <ContentPage
      path={PATH}
      eyebrow="HELPERG ecosystem"
      title="Interesting tools"
      lead="Websites, knowledge platforms, business tools and mobile apps presented as part of the HELPERG ecosystem, with what each one is and where its links lead."
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="space-y-10">
        <p className="max-w-measure text-ink-muted">
          You are reading {CURRENT_PRODUCT.name}, a reference on justice and public-safety
          institutions, which is also part of this ecosystem. It is where you already are, so it
          is not listed below.
        </p>

        <section
          aria-labelledby="about-this-directory"
          className="max-w-measure rounded-md border border-line-strong bg-surface-sunken p-6"
        >
          <h2 id="about-this-directory" className="text-lg font-semibold text-ink">
            About this directory
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-muted">
            <li>
              This is an owner-curated directory of products and projects presented as part of
              the HELPERG ecosystem.
            </li>
            <li>It is not an independent review, a ranking or a recommendation.</li>
            <li>
              A listing records the relationship the owner supplied and a destination that was
              checked. It does not mean the products share one operator.
            </li>
            <li>
              Availability and product details can change, so confirm them at the destination.
              Links open in a new tab.
            </li>
          </ul>
        </section>

        <nav aria-labelledby="directory-sections">
          <h2 id="directory-sections" className="text-sm font-semibold text-ink">
            Sections
          </h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {groups.map((group) => (
              <li key={group.category}>
                <a href={`#tools-${group.category}`} className="link-inline text-sm">
                  {group.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {groups.map((group) => (
          <section key={group.category} aria-labelledby={`tools-${group.category}`}>
            <h2 id={`tools-${group.category}`} className="text-2xl text-ink">
              {group.label}
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {group.tools.map((tool) => (
                <ToolCard key={tool.product.id} tool={tool} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </ContentPage>
  );
}
