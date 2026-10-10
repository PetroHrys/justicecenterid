import {
  CURRENT_PRODUCT_ID,
  PRODUCT_CATEGORIES,
  getProduct,
  type EcosystemProduct,
  type ProductCategory,
  type ProductType,
} from './ecosystem';

/**
 * The /interesting-tools directory: presentation only.
 *
 * ---------------------------------------------------------------------------
 * WHAT LIVES HERE, AND WHAT DOES NOT
 * ---------------------------------------------------------------------------
 * Names, URLs, product types and verification live in ./ecosystem and nowhere else. This
 * module refers to those records by id and adds only what the directory needs on top: the
 * display order, which services sit beneath which product, and one neutral sentence per
 * product with the evidence for it. A test refuses any name or URL from the registry
 * written here a second time.
 *
 * ---------------------------------------------------------------------------
 * THE EVIDENCE STANDARD FOR A SUMMARY
 * ---------------------------------------------------------------------------
 * docs/architecture/ecosystem-banner.md §6.6. Every summary is supported by the product's
 * own first-party material — its website's visible text and title, or its store listing —
 * and records which of the registry's destinations it came from (or, rarely, another page
 * on the product's own site) and the date it was checked. A summary claims nothing the
 * product's own material does not say: no launch date, no usage count, no ranking, no
 * availability claim, no claim about who owns or operates it. Where that standard cannot
 * be met, `summary` is omitted and the page shows a factual type label instead.
 *
 * Server-only by construction: imported by the page, never by a client component.
 */

/** Where a summary's wording comes from. The first three resolve to the registry's own URLs. */
export type SummarySource =
  | { kind: 'website' }
  | { kind: 'app-store' }
  | { kind: 'google-play' }
  /** Another page on the product's own website, e.g. its terms. Never a registry URL. */
  | { kind: 'page'; url: string };

export interface ToolSummary {
  /** One neutral sentence. */
  text: string;
  sources: readonly SummarySource[];
  /** ISO date the sources were read and the wording checked against them. */
  verifiedOn: string;
}

export interface RelatedTool {
  productId: string;
  summary?: ToolSummary;
}

export interface ToolEntry {
  productId: string;
  /** Display order within the directory. Unique; a category shows its entries in this order. */
  order: number;
  summary?: ToolSummary;
  /**
   * The name the product's website goes by, when it differs from the registry name — the
   * Fax record's website is faxB2B. Used only in that link's text.
   */
  websiteName?: string;
  /** Services the owner presents as part of this product, rendered beneath it. */
  related?: readonly RelatedTool[];
}

const CHECKED = '2026-10-10';
const site = [{ kind: 'website' }] as const;
const stores = [{ kind: 'app-store' }, { kind: 'google-play' }] as const;

export const INTERESTING_TOOLS: readonly ToolEntry[] = [
  {
    productId: 'helperg',
    order: 1,
    summary: {
      text: 'Company site presenting mobile apps and digital products, alongside data tools and articles.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'petro-hrys',
    order: 2,
    summary: {
      text: 'Personal site about building and researching search systems, AI architectures, automation and independent digital products.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'webmasterid',
    order: 3,
    summary: {
      text: 'Privacy-first, first-party website analytics with a focus on visibility in AI-driven search.',
      sources: site,
      verifiedOn: CHECKED,
    },
    related: [
      {
        productId: 'webmasterid-signal',
        summary: {
          text: 'Publishing infrastructure for planning, approving and scheduling posts, where nothing goes out without a human approving it.',
          sources: site,
          verifiedOn: CHECKED,
        },
      },
      {
        productId: 'webmasterid-models',
        summary: {
          text: 'A reference that tracks AI models, providers, pricing and benchmarks.',
          sources: site,
          verifiedOn: CHECKED,
        },
      },
      {
        productId: 'webmasterid-agent',
        summary: {
          text: 'A companion for analysing analytics data and preparing operator-approved actions, working with Claude through MCP.',
          sources: site,
          verifiedOn: CHECKED,
        },
      },
    ],
  },
  {
    productId: 'cash-workspace',
    order: 4,
    summary: {
      text: 'Finance workspaces built from templates, covering invoices, expenses, forecasts, documents, fiscal folders and accountant-ready exports.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'twin-phone',
    order: 5,
    summary: {
      text: 'Browser-based calls to mobile and landline numbers, and a second-phone-number app with United States or Canadian numbers for iPhone and Android.',
      sources: [...site, ...stores],
      verifiedOn: CHECKED,
    },
    related: [
      {
        productId: 'twin-phone-enterprise',
        summary: {
          text: 'A shared business phone line that a whole team answers from a browser, with call logs and optional recording.',
          sources: site,
          verifiedOn: CHECKED,
        },
      },
    ],
  },
  {
    productId: 'talent-partner-id',
    order: 6,
    summary: {
      text: 'A Czech-language staffing site for employers filling production, warehouse, logistics and specialist roles.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'hr-helperg',
    order: 7,
    summary: {
      text: 'HR resources for employers and HR professionals, including hiring guides, workforce insights, CV guidance and HR templates.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'geobusinessiq',
    order: 8,
    summary: {
      text: 'Country-by-country business information for founders, covering taxation, banking, company formation and comparisons.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'global-city-intelligence',
    order: 9,
    summary: {
      text: 'City and country data on affordability, air quality, energy, resilience, public safety and healthcare.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'socialsporthub',
    order: 10,
    summary: {
      text: 'Guides to sports, health, nutrition, healthy habits and sports clubs.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'agricultureid',
    order: 11,
    summary: {
      text: 'Reference material on crops, soils, plant diseases, pests, livestock and agricultural systems.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'faunahub',
    order: 12,
    summary: {
      text: 'Pet care guides, animal facts and wildlife explainers.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'builddesignhub',
    order: 13,
    summary: {
      text: 'Guides and planning resources for construction, architecture, renovation, interior design and landscape design.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'printer-archive',
    order: 14,
    summary: {
      text: 'Reference articles on printing, fax, scanning, document workflows and the history of printing technology.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'virtue-and-power',
    order: 15,
    summary: {
      text: 'Writing on classical philosophy, virtue, leadership, statecraft and the ancient world.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'asteria-star',
    order: 16,
    summary: {
      text: 'Articles on astronomy, space, the night sky and celestial events, with astrology treated as a separate cultural tradition.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'pdf-edit-convert',
    order: 17,
    summary: {
      text: 'A website about editing, converting, signing and scanning PDFs on a phone, with apps for iOS and Android.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'esimky',
    order: 18,
    summary: {
      text: 'Travel eSIM rental: compare prepaid data plans for a destination and receive the QR code by email.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'university4students',
    order: 19,
    summary: {
      text: 'Guides and research about universities, student life and the transition to adulthood.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'logisticid',
    order: 20,
    summary: {
      text: 'Road freight forwarding within Europe, arranging full-load, part-load, express and pallet shipments with third-party carriers.',
      sources: site,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-zip',
    order: 21,
    summary: {
      text: 'An app for opening, extracting and creating ZIP, RAR, 7Z and other archives.',
      sources: stores,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-printer',
    order: 22,
    summary: {
      text: 'An app for printing and scanning documents from a phone.',
      sources: stores,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-fax',
    order: 23,
    websiteName: 'faxB2B',
    summary: {
      text: 'An online fax service for business teams on the faxB2B website, and a separate mobile app for sending and receiving faxes from a phone, each under its own terms.',
      sources: [...site, { kind: 'page', url: 'https://faxb2b.com/legal/terms' }, ...stores],
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-pdf-editor',
    order: 24,
    summary: {
      text: 'An app for scanning, signing, converting and editing PDF documents on a phone.',
      sources: stores,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-cv-builder',
    order: 25,
    summary: {
      text: 'An iPhone app for creating a resume.',
      sources: [{ kind: 'app-store' }],
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-invoice-maker',
    order: 26,
    summary: {
      text: 'An app for creating, sending and managing invoices and estimates.',
      sources: stores,
      verifiedOn: CHECKED,
    },
  },
  {
    productId: 'app-pocket-manager',
    order: 27,
    summary: {
      text: 'An app for tracking income and expenses with custom categories.',
      sources: stores,
      verifiedOn: CHECKED,
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Resolution                                                                  */
/* -------------------------------------------------------------------------- */

/** Reader-facing names for the registry's categories, in the registry's own order. */
export const TOOL_CATEGORY_LABELS: Record<ProductCategory, string> = {
  core: 'Core and company',
  'web-data': 'Web and data products',
  telecom: 'Communication and connectivity',
  business: 'Business tools',
  knowledge: 'Knowledge platforms',
  'mobile-apps': 'Mobile apps',
};

/** The factual label shown when a product has no sourced summary. */
export const TOOL_TYPE_LABELS: Record<ProductType, string> = {
  company: 'Company website',
  'personal-site': 'Personal website',
  'knowledge-platform': 'Knowledge platform',
  saas: 'Web platform',
  'data-platform': 'Data platform',
  'web-app': 'Web app',
  'content-site': 'Website',
  'mobile-app': 'Mobile app',
};

export type ToolLinkKind = 'website' | 'app-store' | 'google-play';

export interface ToolLink {
  kind: ToolLinkKind;
  href: string;
  /** Descriptive anchor text naming the product and the destination. */
  label: string;
}

export interface ResolvedRelated {
  product: EcosystemProduct;
  summary?: ToolSummary;
  links: ToolLink[];
}

export interface ResolvedTool {
  entry: ToolEntry;
  product: EcosystemProduct;
  links: ToolLink[];
  related: ResolvedRelated[];
}

/**
 * The links a product may render: none for an unverified record or for this site, and
 * otherwise one per destination the registry holds, each saying where it leads.
 */
export function toolLinks(product: EcosystemProduct, websiteName?: string): ToolLink[] {
  if (product.status !== 'listed' || product.id === CURRENT_PRODUCT_ID) return [];
  const links: ToolLink[] = [];
  if (product.canonicalUrl) {
    links.push({
      kind: 'website',
      href: product.canonicalUrl,
      label: `Visit ${websiteName ?? product.name}`,
    });
  }
  if (product.iosUrl) {
    links.push({
      kind: 'app-store',
      href: product.iosUrl,
      label: `Download ${product.name} on the App Store`,
    });
  }
  if (product.androidUrl) {
    links.push({
      kind: 'google-play',
      href: product.androidUrl,
      label: `Get ${product.name} on Google Play`,
    });
  }
  return links;
}

function resolve(id: string): EcosystemProduct {
  const product = getProduct(id);
  if (!product)
    throw new Error(`Interesting tools refers to "${id}", which is not in the registry.`);
  return product;
}

/** Every directory entry resolved against the registry, in display order. */
export function resolvedTools(): ResolvedTool[] {
  return [...INTERESTING_TOOLS]
    .sort((a, b) => a.order - b.order)
    .map((entry) => {
      const product = resolve(entry.productId);
      return {
        entry,
        product,
        links: toolLinks(product, entry.websiteName),
        related: (entry.related ?? []).map((r) => {
          const relatedProduct = resolve(r.productId);
          return {
            product: relatedProduct,
            summary: r.summary,
            links: toolLinks(relatedProduct),
          };
        }),
      };
    });
}

/** The directory grouped by the registry's categories, empty groups dropped. */
export function toolsByCategory(): {
  category: ProductCategory;
  label: string;
  tools: ResolvedTool[];
}[] {
  const tools = resolvedTools();
  return PRODUCT_CATEGORIES.map((category) => ({
    category,
    label: TOOL_CATEGORY_LABELS[category],
    tools: tools.filter((t) => t.product.category === category),
  })).filter((group) => group.tools.length > 0);
}
