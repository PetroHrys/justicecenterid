import Link from 'next/link';
import { buildBreadcrumbs } from '@/lib/breadcrumbs';

/**
 * Trails are derived from the route registry, never hand-written.
 * The matching BreadcrumbList structured data is emitted by the page's JsonLd.
 */
export function Breadcrumbs({ path }: { path: string }) {
  const crumbs = buildBreadcrumbs(path);
  if (crumbs.length < 2) return null;

  return (
    /*
      `min-w-0` on each crumb and on the current page's name: as flex items they were otherwise
      at least as wide as their longest word, and one Finnish institution's single-word name at
      200% text was wider than a phone.
    */
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-subtle">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex min-w-0 items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className="min-w-0 text-ink-muted">
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="link-inline">
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
