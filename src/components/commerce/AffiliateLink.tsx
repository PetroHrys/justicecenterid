import type { CommercialRelationship } from '@/content/commerce-boundary';

/**
 * An outbound link under a commercial relationship. A SERVER component: static HTML, no script.
 *
 * This is the disclosure component docs/research/wave-45-disclosure-architecture.md §6 said
 * would be written on the day the first relationship was signed, and it follows §3 point by
 * point:
 *
 *   1. The label sits in the same visual unit as the link, not in a footer.
 *   2. It comes BEFORE the link in reading order, so the reader knows what the link is first.
 *   3. It is text, not a colour or an icon.
 *   4. It is rendered from the relationship record — the component has no label of its own, so
 *      it cannot produce one without a relationship to read it from.
 *   5. The link carries rel="sponsored" for machines as well as the visible label for people,
 *      plus nofollow, and noopener/noreferrer so the destination cannot script this page.
 */
export function AffiliateLink({
  relationship,
  href,
  name,
}: {
  relationship: CommercialRelationship;
  href: string;
  name: string;
}) {
  return (
    <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span
        data-disclosure={relationship.kind}
        className="text-xs font-semibold tracking-wide text-ink-subtle uppercase"
      >
        {relationship.label}
      </span>
      <a
        href={href}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        data-relationship={relationship.id}
        className="link-inline text-sm font-medium break-words"
      >
        Visit {name}
        <span className="sr-only">
          {' '}
          ({relationship.label.toLowerCase()}, opens in a new tab)
        </span>
      </a>
    </p>
  );
}
