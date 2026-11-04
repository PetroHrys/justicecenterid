import type { Metadata } from 'next';
import Link from 'next/link';
import { AffiliateLink } from '@/components/commerce/AffiliateLink';
import { ContentPage } from '@/components/pages/ContentPage';
import {
  TRAVEL_LINKS_CHECKED_ON,
  TRAVEL_NEEDS,
  TRAVEL_RELATIONSHIP,
  travelLinksFor,
} from '@/commerce/travel-links';
import { buildMetadata } from '@/lib/metadata';
import { SITE } from '@/lib/site';

/**
 * /travel — the platform's one commercial page.
 *
 * A platform route, never an editorial or entity one (docs/product/editorial-commercial-
 * firewall.md rule 1), statically exported, with no script of its own and nothing loaded from
 * a third party. Every outbound link goes through AffiliateLink, which takes its label from the
 * relationship record. The decision behind the page is docs/research/wave-164-travel-affiliate-
 * layer.md.
 */

const PATH = '/travel';
const DESCRIPTION =
  'Practical travel services for police officers, security and protective staff, and civil servants travelling for training, courses, conferences or official missions — every link labelled as an affiliate link.';

export const metadata: Metadata = buildMetadata({
  title: `Travel for public-service work | ${SITE.name}`,
  absoluteTitle: true,
  description: DESCRIPTION,
  path: PATH,
});

export default function TravelPage() {
  const relationship = TRAVEL_RELATIONSHIP;

  return (
    <ContentPage
      path={PATH}
      eyebrow="Practical"
      title="Travel for public-service work"
      lead="Services for the practical parts of a work trip — flights, transfers, car hire, mobile data, disrupted flights and luggage — for people in policing, security and the civil service."
      description={DESCRIPTION}
      schemaType="CollectionPage"
    >
      <div className="space-y-10">
        <section
          aria-labelledby="how-this-page-earns"
          className="max-w-measure rounded-md border border-line-strong bg-surface-sunken p-6"
        >
          <h2 id="how-this-page-earns" className="text-lg font-semibold text-ink">
            This page contains affiliate links
          </h2>
          <p className="mt-3 text-ink-muted">{relationship.statement}</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-muted">
            <li>
              Every outbound link on this page is marked {relationship.label}, next to the link
              and before it.
            </li>
            <li>
              No company here offers a discount or special terms for public servants through
              this page, and none is endorsed by any police service or government body.
            </li>
            <li>
              Companies are included if they are available through the {relationship.party}{' '}
              programme and serve one of the needs below. Within a need they are listed
              alphabetically. Commission played no part in the order.
            </li>
            <li>
              Links were generated and checked on {TRAVEL_LINKS_CHECKED_ON}. Prices, terms and
              availability are set by each company, so confirm them at the destination. Links
              open in a new tab.
            </li>
          </ul>
        </section>

        <section aria-labelledby="who-this-is-for" className="max-w-measure">
          <h2 id="who-this-is-for" className="text-2xl text-ink">
            Who this page is for
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-muted">
            <li>
              <span className="font-medium text-ink">Police and law-enforcement officers</span>{' '}
              travelling to training, specialist courses, exchanges, secondments or conferences.
            </li>
            <li>
              <span className="font-medium text-ink">
                Security and protective services staff
              </span>{' '}
              on assignments away from their home base.
            </li>
            <li>
              <span className="font-medium text-ink">Civil servants</span> on official missions,
              study visits and international meetings.
            </li>
          </ul>
          <p className="mt-4 text-ink-muted">
            It is just as usable for leave and personal travel. Nothing here asks who you are or
            where you work.
          </p>
        </section>

        <section aria-labelledby="before-you-book" className="max-w-measure">
          <h2 id="before-you-book" className="text-2xl text-ink">
            Before you book a work trip
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-muted">
            <li>
              Most public bodies have a travel policy, and many require official journeys to be
              booked through a travel desk or a contracted agency. Booking privately can mean
              the cost is not reimbursed. Check the policy first.
            </li>
            <li>
              A booking under your own name shares your itinerary with the company you book
              with. If your role comes with guidance on travel and personal security, follow it
              before using any commercial service.
            </li>
            <li>
              For the official entry and travel advice for a destination, use your own
              government’s travel-advice service, not a booking site.
            </li>
          </ul>
        </section>

        <nav aria-labelledby="travel-sections">
          <h2 id="travel-sections" className="text-sm font-semibold text-ink">
            Sections
          </h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {TRAVEL_NEEDS.map((need) => (
              <li key={need.id}>
                <a href={`#travel-${need.id}`} className="link-inline text-sm">
                  {need.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {TRAVEL_NEEDS.map((need) => (
          <section key={need.id} aria-labelledby={`travel-${need.id}`}>
            <h2 id={`travel-${need.id}`} className="text-2xl text-ink">
              {need.label}
            </h2>
            <p className="mt-2 max-w-measure text-ink-muted">{need.note}</p>
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {travelLinksFor(need.id).map((link) => (
                <li
                  key={link.id}
                  className="min-w-0 rounded-md border border-line bg-surface p-5"
                >
                  <h3 className="text-lg font-semibold break-words text-ink">{link.name}</h3>
                  <p className="mt-2 text-ink-muted">{link.summary}</p>
                  <AffiliateLink
                    relationship={relationship}
                    href={link.href}
                    name={link.name}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="max-w-measure text-sm text-ink-subtle">
          How this arrangement fits the rest of the site is set out in the{' '}
          <Link href="/editorial-policy#commerce" className="link-inline">
            editorial policy
          </Link>
          , and what happens when you follow a link is in the{' '}
          <Link href="/privacy#third-party" className="link-inline">
            privacy notice
          </Link>
          .
        </p>
      </div>
    </ContentPage>
  );
}
