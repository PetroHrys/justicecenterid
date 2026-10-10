import {
  TOOL_TYPE_LABELS,
  type ResolvedRelated,
  type ResolvedTool,
  type ToolLink,
} from '@/content/interesting-tools';

/**
 * One directory entry. A SERVER component: static HTML, no client state, no script.
 *
 * It renders only what is substantiated — the name, the sourced summary or a factual type
 * label, the destinations the registry holds, and any related services — and nothing that
 * would make it read as an advertisement: no logo, no badge, no image, no price, no rating,
 * no button styling. Every destination is an ordinary link to the product's own clean URL.
 */
export function ToolCard({ tool }: { tool: ResolvedTool }) {
  const { product, entry, links, related } = tool;

  return (
    <li className="min-w-0 rounded-md border border-line bg-surface p-5">
      <h3 className="text-lg font-semibold break-words text-ink">{product.name}</h3>
      {entry.summary ? (
        <p className="mt-2 text-ink-muted">{entry.summary.text}</p>
      ) : (
        <p className="mt-2 text-sm text-ink-subtle">{TOOL_TYPE_LABELS[product.productType]}</p>
      )}
      <DestinationLinks links={links} owner={product.name} />

      {related.length > 0 ? (
        <div className="mt-5 border-t border-line pt-3">
          <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
            Related services
          </p>
          <ul className="mt-3 space-y-4">
            {related.map((item) => (
              <RelatedService key={item.product.id} item={item} />
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

function RelatedService({ item }: { item: ResolvedRelated }) {
  return (
    <li>
      <h4 className="text-base font-semibold break-words text-ink">{item.product.name}</h4>
      {item.summary ? (
        <p className="mt-1 text-sm text-ink-muted">{item.summary.text}</p>
      ) : (
        <p className="mt-1 text-sm text-ink-subtle">
          {TOOL_TYPE_LABELS[item.product.productType]}
        </p>
      )}
      <DestinationLinks links={item.links} owner={item.product.name} />
    </li>
  );
}

/**
 * The destinations, as ordinary links.
 *
 * `target="_blank"` with `rel="noopener noreferrer"`: the destination can neither script this
 * page nor learn which page sent the reader. Those two tokens are about security and privacy,
 * not about endorsement — no qualifying value is added, because none describes an unpaid
 * destination the owner supplied (docs/architecture/ecosystem-banner.md §6.5). The visually
 * hidden suffix tells assistive technology the link opens a new tab; the page also says so in
 * its disclosure. Each label names the product and where the link leads, so no two links
 * read the same out of context.
 */
function DestinationLinks({ links, owner }: { links: ToolLink[]; owner: string }) {
  if (links.length === 0) return null;
  return (
    <ul aria-label={`Links for ${owner}`} className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
      {links.map((link) => (
        <li key={link.href} className="min-w-0">
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            data-destination={link.kind}
            className="link-inline text-sm font-medium break-words"
          >
            {link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
