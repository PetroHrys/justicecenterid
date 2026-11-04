import { relationshipForRoute, type CommercialRelationship } from '@/content/commerce-boundary';

/**
 * The /travel page's outbound links, under the Travelpayouts relationship.
 *
 * ---------------------------------------------------------------------------
 * WHERE THIS MODULE SITS, AND WHY
 * ---------------------------------------------------------------------------
 * Outside src/content on purpose. Presentation may read facts; facts may not read presentation
 * (docs/research/wave-45-disclosure-architecture.md §5.2). This module imports the relationship
 * record from the content layer, and nothing in the content layer imports this module.
 *
 * ---------------------------------------------------------------------------
 * THE SELECTION METHOD, WRITTEN BEFORE THE LIST
 * ---------------------------------------------------------------------------
 * Commitment 4 of the disclosure architecture: a selection method must exist before a list is
 * published. This is it, and the page states it to the reader in the same words:
 *
 *   1. The company is available through the Travelpayouts programme for this site.
 *   2. It serves one of the practical needs below, which are the needs of someone travelling
 *      for training, a course, a conference, a secondment or an official mission.
 *   3. Within a need, companies are listed alphabetically. There is no ranking, no "best", and
 *      commission rates played no part in the order.
 *
 * Excluded on purpose: tickets for attractions and museums (the police-heritage family carries
 * no ticketing or travel by decision — docs/product/editorial-commercial-firewall.md §3), and
 * every category in PROHIBITED_COMMERCE_CATEGORIES.
 *
 * ---------------------------------------------------------------------------
 * THE LINKS
 * ---------------------------------------------------------------------------
 * Each `href` is a short link generated in the Travelpayouts dashboard for the JusticeCenterID
 * project, carrying the sub ID shown beside it so clicks are reported per need. A short link
 * resolves at Travelpayouts to the company's own site; nothing is loaded from Travelpayouts
 * while a reader is on this site. A summary states only what kind of service the company
 * offers — no price, no rating, no claim about quality.
 */

const RELATIONSHIP = relationshipForRoute('/travel');
if (!RELATIONSHIP) {
  throw new Error('travel-links: no commercial relationship is declared for /travel');
}
export const TRAVEL_RELATIONSHIP: CommercialRelationship = RELATIONSHIP;

export const TRAVEL_NEEDS = [
  {
    id: 'flights',
    label: 'Flights',
    note: 'Fare search across airlines and booking sites. If your employer has a travel desk or a contracted agency, official journeys usually have to be booked through it.',
  },
  {
    id: 'transfers',
    label: 'Airport and city transfers',
    note: 'A car and driver booked before you land, which matters most when you arrive late or need to reach a training centre outside the city.',
  },
  {
    id: 'car-rental',
    label: 'Car hire',
    note: 'Comparison of rental companies. Check whether your travel policy covers a hire car, and whether its insurance requirements differ from the rental offer.',
  },
  {
    id: 'mobile-data',
    label: 'Mobile data abroad',
    note: 'eSIM data plans for the country you are travelling to. If you carry a work phone, follow your organisation’s rules before installing anything on it.',
  },
  {
    id: 'passenger-rights',
    label: 'Delayed or cancelled flights',
    note: 'EU and UK passenger-rights rules can entitle you to compensation for some delays, cancellations and denied boarding. You can claim from the airline yourself at no cost; these companies pursue the claim for you and take a fee if it succeeds.',
  },
  {
    id: 'luggage',
    label: 'Luggage storage',
    note: 'Short-term storage for bags between checking out and a late departure.',
  },
] as const;

export type TravelNeedId = (typeof TRAVEL_NEEDS)[number]['id'];

export interface TravelLink {
  id: string;
  name: string;
  need: TravelNeedId;
  href: string;
  /** The sub ID the link was generated with, as reported in the Travelpayouts dashboard. */
  subId: string;
  summary: string;
}

/** ISO date the links were generated and their destinations checked. */
export const TRAVEL_LINKS_CHECKED_ON = '2026-11-04';

export const TRAVEL_LINKS: readonly TravelLink[] = [
  {
    id: 'aviasales',
    name: 'Aviasales',
    need: 'flights',
    href: 'https://aviasales.tpm.li/zTY1AhpM',
    subId: 'travel-flights',
    summary: 'Flight search that compares fares from airlines and booking sites.',
  },
  {
    id: 'gettransfer',
    name: 'GetTransfer',
    need: 'transfers',
    href: 'https://gettransfer.tpm.li/6O38nBPq',
    subId: 'travel-transfers',
    summary: 'Marketplace for booking a car and driver for airport and intercity transfers.',
  },
  {
    id: 'kiwitaxi',
    name: 'Kiwitaxi',
    need: 'transfers',
    href: 'https://kiwitaxi.tpm.li/Cbwlrz99',
    subId: 'travel-transfers',
    summary: 'Pre-booked airport and intercity transfers.',
  },
  {
    id: 'welcome-pickups',
    name: 'Welcome Pickups',
    need: 'transfers',
    href: 'https://tpm.li/OJZj3LrG',
    subId: 'travel-transfers',
    summary: 'Pre-booked airport pickups and transfers.',
  },
  {
    id: 'autoeurope',
    name: 'Auto Europe',
    need: 'car-rental',
    href: 'https://autoeurope.tpm.li/bso1JD3d',
    subId: 'travel-car-rental',
    summary: 'Car hire comparison across international rental companies.',
  },
  {
    id: 'economybookings',
    name: 'Economybookings.com',
    need: 'car-rental',
    href: 'https://economybookings.tpm.li/msvCZkT1',
    subId: 'travel-car-rental',
    summary: 'Car hire comparison across rental companies.',
  },
  {
    id: 'localrent',
    name: 'Localrent',
    need: 'car-rental',
    href: 'https://localrent.tpm.li/tg32klw5',
    subId: 'travel-car-rental',
    summary: 'Car hire from local rental companies.',
  },
  {
    id: 'airalo',
    name: 'Airalo',
    need: 'mobile-data',
    href: 'https://airalo.tpm.li/xwpDIQbD',
    subId: 'travel-esim',
    summary: 'eSIM mobile data plans for travel abroad.',
  },
  {
    id: 'saily',
    name: 'Saily',
    need: 'mobile-data',
    href: 'https://saily.tpm.li/Tk2sR4oF',
    subId: 'travel-esim',
    summary: 'eSIM mobile data plans for travel abroad.',
  },
  {
    id: 'yesim',
    name: 'Yesim',
    need: 'mobile-data',
    href: 'https://yesim.tpm.li/GA5E21fe',
    subId: 'travel-esim',
    summary: 'eSIM mobile data plans for travel abroad.',
  },
  {
    id: 'airhelp',
    name: 'AirHelp',
    need: 'passenger-rights',
    href: 'https://airhelp.tpm.li/7iK5yxkh',
    subId: 'travel-passenger-rights',
    summary:
      'Pursues compensation claims for disrupted flights, for a fee if the claim succeeds.',
  },
  {
    id: 'compensair',
    name: 'Compensair',
    need: 'passenger-rights',
    href: 'https://compensair.tpm.li/vmdurzti',
    subId: 'travel-passenger-rights',
    summary:
      'Pursues compensation claims for disrupted flights, for a fee if the claim succeeds.',
  },
  {
    id: 'radical-storage',
    name: 'Radical Storage',
    need: 'luggage',
    href: 'https://radicalstorage.tpm.li/LVJhKnxt',
    subId: 'travel-luggage',
    summary: 'Short-term luggage storage at shops and hotels in cities.',
  },
] as const;

export function travelLinksFor(need: TravelNeedId): readonly TravelLink[] {
  return TRAVEL_LINKS.filter((link) => link.need === need).toSorted((a, b) =>
    a.name.localeCompare(b.name, 'en'),
  );
}
