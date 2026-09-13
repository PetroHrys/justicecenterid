import { describe, expect, it } from 'vitest';
import { ALL_GUIDES } from '@/content/guides';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { HISTORY_ENTRIES } from '@/content/history';
import type { Block } from '@/content/types';
import { extractInternalLinks } from '@/lib/content';
import { isKnownRoute } from '@/lib/routes';

/** Rule 11: every internal link in content resolves to a route in the registry. */

function allBlocks(): { slug: string; blocks: Block[] }[] {
  return ALL_GUIDES.map((guide) => ({
    slug: guide.slug,
    blocks: [
      ...guide.definition,
      ...guide.whyItExists,
      ...guide.howItWorks,
      ...guide.variation,
      ...guide.rightsAndAccountability,
      ...(guide.furtherReading ?? []),
    ],
  }));
}

/**
 * Country dossiers and their modules, added by Wave 38.
 *
 * A gap this wave walked straight into: `allBlocks()` covered guides only, so the 29 internal
 * links Wave 38 added to country law-enforcement modules were validated by nothing. A link
 * into a route family that later gets renamed would have shipped a dead link on 29 pages.
 */
function allCountryBlocks(): { slug: string; blocks: Block[] }[] {
  return COUNTRY_DOSSIERS.flatMap((dossier) => [
    { slug: dossier.slug, blocks: dossier.blocks },
    ...dossier.modules.map((module) => ({
      slug: `${dossier.slug}/${module.moduleId}`,
      blocks: module.blocks,
    })),
  ]);
}

/**
 * History entries, added by Wave 39 — the same gap as the country content, found the same way.
 */
function allHistoryBlocks(): { slug: string; blocks: Block[] }[] {
  return HISTORY_ENTRIES.map((entry) => ({
    slug: entry.slug,
    blocks: [
      ...entry.definition,
      ...entry.whatTheSourcesSay,
      ...entry.whyItMatters,
      ...(entry.furtherReading ?? []),
    ],
  }));
}

describe('internal links', () => {
  it.each(allHistoryBlocks().map((entry) => [entry.slug, entry.blocks] as const))(
    'every internal link in history entry %s resolves to a known route',
    (slug, blocks) => {
      for (const href of extractInternalLinks(blocks)) {
        const path = href.split('#')[0] ?? href;
        expect(isKnownRoute(path), `${slug} links to unknown route: ${href}`).toBe(true);
      }
    },
  );

  it.each(allCountryBlocks().map((entry) => [entry.slug, entry.blocks] as const))(
    'every internal link in country content %s resolves to a known route',
    (slug, blocks) => {
      for (const href of extractInternalLinks(blocks)) {
        const path = href.split('#')[0] ?? href;
        expect(isKnownRoute(path), `${slug} links to unknown route: ${href}`).toBe(true);
      }
    },
  );

  it('country modules actually contain internal links', () => {
    const total = allCountryBlocks().reduce(
      (count, entry) => count + extractInternalLinks(entry.blocks).length,
      0,
    );
    expect(total).toBeGreaterThan(0);
  });

  it.each(allBlocks().map((entry) => [entry.slug, entry.blocks] as const))(
    'every internal link in guide %s resolves to a known route',
    (slug, blocks) => {
      for (const href of extractInternalLinks(blocks)) {
        const path = href.split('#')[0] ?? href;
        expect(isKnownRoute(path), `${slug} links to unknown route: ${href}`).toBe(true);
      }
    },
  );

  it('guides actually contain internal links', () => {
    const total = allBlocks().reduce(
      (count, entry) => count + extractInternalLinks(entry.blocks).length,
      0,
    );
    expect(total).toBeGreaterThan(0);
  });
});
