import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { PRIMARY_NAV } from '@/lib/navigation';
import { SiteNav } from './SiteNav';
import { Wordmark } from './Wordmark';

/*
 * Positioning moved to the shared sticky wrapper in SiteShell, which now carries both this
 * header and the ecosystem bar as one block. Keeping `sticky top-0` here as well would pin
 * the header to the top of that wrapper — i.e. underneath the bar — instead of below it.
 * `relative z-nav` keeps the mobile disclosure panel above page content without
 * reintroducing a second sticky context.
 */
export function SiteHeader() {
  return (
    <header className="relative z-nav border-b border-line bg-surface/95 backdrop-blur">
      <Container width="shell">
        {/*
          `flex-wrap`: at 200% text on a narrow phone the wordmark and the Menu control do not
          fit on one line, and an unwrappable row pushed the Menu control past the viewport. The
          row wraps only when it must, so ordinary rendering is unchanged. `min-w-0` lets the
          wordmark link shrink and break rather than force the row wider than the screen.
        */}
        <div className="relative flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <Link
            href="/"
            className="inline-flex min-h-11 min-w-0 items-center rounded-sm"
            aria-label={`JusticeCenterID — home`}
          >
            <Wordmark />
          </Link>
          {/*
            PRIMARY_NAV is resolved here, in a server component, and handed to the client
            island as a prop. If SiteNav imported it directly it would pull
            lib/navigation → content/sections into the client bundle.
          */}
          <SiteNav items={PRIMARY_NAV} />
        </div>
      </Container>
    </header>
  );
}
