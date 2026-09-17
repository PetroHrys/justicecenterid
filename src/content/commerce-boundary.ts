import type { ProhibitedCommerceCategory } from './types';

/**
 * What this platform will never sell, recommend, rank, review, or link to for purchase.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS PUBLISHED AND NOT INTERNAL
 * ---------------------------------------------------------------------------
 * Every other commercial document in this repository is internal, and correctly so: an
 * opportunity rating is strategy, and a reader has no use for it. This one is the opposite. A
 * refusal a reader cannot see is a refusal they cannot hold the platform to, and the categories
 * below are precisely the ones where a reference site quietly becomes a shop — because that is
 * where the money is.
 *
 * So the list renders on the editorial policy page, and the guards treat it as a contract.
 *
 * ---------------------------------------------------------------------------
 * THE TWO ENTRIES THAT LOOK OVER-CAUTIOUS AND ARE NOT
 * ---------------------------------------------------------------------------
 * BODY ARMOUR is lawful for a civilian to own in many places, and a buying guide for it would
 * be popular. It is excluded because a purchasing recommendation here is a statement about what
 * will stop what, made by a publication with no testing capability, to a reader who may be
 * relying on it. The standards regime exists for that reason and this platform is not part of
 * it.
 *
 * UNIFORM AND INSIGNIA is excluded even though a shirt is not a weapon. Anything that helps
 * someone assemble the appearance of a police officer is an impersonation risk regardless of
 * the legality of each component, and impersonation is the one harm on this list that this
 * platform's own subject matter makes easier.
 *
 * Both were settled in Wave 26 (docs/research/police-equipment-commercial-boundary.md). Wave 45
 * moved them from prose into the type system so they can be enforced rather than remembered.
 */
export const PROHIBITED_COMMERCE_CATEGORIES: readonly ProhibitedCommerceCategory[] = [
  {
    id: 'firearms',
    label: 'Firearms, ammunition, components and silencers',
    ground: 'weapon',
    reason:
      'Regulated lethal equipment. No page here recommends, compares, prices or links to any of it, and no editorial page about police firearms may acquire a purchase route.',
  },
  {
    id: 'less-lethal-weapons',
    label: 'Batons, tasers, pepper spray and other incapacitants',
    ground: 'weapon',
    reason:
      'Weapons whose legality varies by jurisdiction and whose use requires training this platform does not provide. Describing that a service issues one is institutional fact; selling one is not.',
  },
  {
    id: 'weapon-accessories',
    label: 'Weapon-mounted lights, sights and firearm accessories',
    ground: 'weapon',
    reason:
      'An accessory configured for a weapon is part of the weapon. A general-purpose torch is a different product and is not made into this category by being sold beside one.',
  },
  {
    id: 'restraints',
    label: 'Handcuffs and other restraints',
    ground: 'restraint',
    reason:
      'Equipment for restraining a person, whose lawful use depends on a power of arrest the reader is unlikely to hold.',
  },
  {
    id: 'body-armour',
    label: 'Body armour and protective equipment',
    ground: 'protective-equipment',
    reason:
      'A buying guide here is a claim about what will stop what, made without testing capability to a reader who may be relying on it. The protection-standards regime exists for that, and this platform is not part of it.',
  },
  {
    id: 'covert-surveillance',
    label: 'Covert surveillance devices, interception equipment and spyware',
    ground: 'surveillance',
    reason:
      'Equipment whose ordinary use is watching or listening to a person without their knowledge. No lawful-purpose framing changes what the product does.',
  },
  {
    id: 'counter-surveillance',
    label: 'Counter-surveillance and detection products',
    ground: 'surveillance',
    reason:
      'Sold as protection, bought as a way to find out whether an investigation is under way. The platform has no means of telling those readers apart.',
  },
  {
    id: 'entry-tools',
    label: 'Breaching tools and lock-bypass equipment',
    ground: 'entry-and-bypass',
    reason:
      'Equipment for getting into a place the holder cannot open lawfully. Excluded regardless of how it is marketed.',
  },
  {
    id: 'uniform-and-insignia',
    label: 'Police uniform, insignia, badges and identification',
    ground: 'impersonation',
    reason:
      'Anything that helps assemble the appearance of a police officer is an impersonation risk whatever the legal status of each component — and impersonation is the one harm this platform’s own subject matter makes easier.',
  },
  {
    id: 'assessment-materials',
    label: 'Recruitment test material, answer keys and vetting preparation',
    ground: 'assessment-integrity',
    reason:
      'Leaked or reconstructed assessment material, answer keys, and anything framed as helping a candidate present themselves as other than they are. This platform publishes no application coaching of any kind.',
  },
] as const;

export function prohibitedCommerceCategory(id: string): ProhibitedCommerceCategory | undefined {
  return PROHIBITED_COMMERCE_CATEGORIES.find((category) => category.id === id);
}

/**
 * The vocabulary that would mark a paid relationship, and the reason it appears nowhere.
 *
 * Exported as a single source for the guard that asserts its absence from published output.
 * Wave 45 introduces no commercial relationship of any kind, so every one of these labels would
 * currently be false — and a false disclosure is worse than a missing one, because it teaches a
 * reader that the label carries no information.
 */
export const COMMERCIAL_RELATIONSHIPS_EXIST = false;
