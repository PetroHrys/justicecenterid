import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { getDossier } from '@/content/dossiers';
import { KNOWN_ACCESS_LIMITATIONS, accessLimitation, policyFor } from '@/monitoring/policy';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';

/**
 * Wave 85 — a re-verification pass that nearly recorded a living source as dead.
 *
 * ---------------------------------------------------------------------------
 * THE REFUSAL THAT DOES NOT ANNOUNCE ITSELF
 * ---------------------------------------------------------------------------
 * Fourteen sources in this corpus carry no `verificationMethod`; they are the oldest records on
 * the platform and re-reading them is freshness work. This wave started that work and got two
 * sources in before finding something more important than either.
 *
 * `unodc.org` answers **404** to an automated request. Every other declining host on this platform
 * answers 403, which a monitor recognises as a refusal. A 404 is indistinguishable from a page
 * that has been deleted — and the source in question supports published glossary entries, so
 * marking it unreachable would have propagated a false death into content.
 *
 * What settled it was fetching the SITE ROOT. `https://www.unodc.org/` returned 404 as well, and a
 * live site does not 404 its own root. That is now a standing test, written into the access
 * registry: before marking any source unreachable, try the host root.
 *
 * ---------------------------------------------------------------------------
 * AND THE SMALLER HALF
 * ---------------------------------------------------------------------------
 * Portugal's oversight page described its police inspectorate from a search result and said so —
 * the oversight comparison had listed it as one of four rows resting on secondary reading. It now
 * rests on the inspectorate's own page, which is what that comparison column was built to make
 * visible.
 */

const hostOf = (url?: string) => {
  try {
    return new URL(url!).hostname;
  } catch {
    return '';
  }
};

describe('Wave 85 — a 404 is not proof of death', () => {
  it('unodc.org is recorded as declining automation, not as missing', () => {
    const entry = accessLimitation('www.unodc.org');
    expect(entry, 'the UNODC access limitation is gone').toBeDefined();
    expect(entry!.behaviour, 'the behaviour no longer says it answers 404').toMatch(/404/);
    expect(
      entry!.behaviour,
      'the record no longer says the site root 404s, which is what proved it',
    ).toMatch(/site root/i);
  });

  it('the editorial action forbids marking a source there unreachable on a 404', () => {
    /*
     * The whole point. An entry that merely noted the behaviour would leave the next pass free to
     * do the damage this one avoided.
     */
    const entry = accessLimitation('www.unodc.org')!;
    expect(entry.editorialAction, 'the instruction not to mark it unreachable is gone').toMatch(
      /[Nn]ever mark a source on this host as unreachable/,
    );
  });

  it('no source on that host has been marked unreachable', () => {
    /*
     * The consequence, asserted on the data rather than on the instruction. These records support
     * published glossary entries; a false death here reaches a reader.
     */
    const onUnodc = SOURCES.filter((s) => hostOf(s.url).endsWith('unodc.org'));
    expect(
      onUnodc.length,
      'no source sits on that host, so this guard proves nothing',
    ).toBeGreaterThan(1);
    for (const source of onUnodc) {
      expect(
        source.health ?? 'healthy',
        `${source.id} was marked dead on the strength of a 404 from a host that 404s everything`,
      ).not.toBe('unreachable');
    }
  });

  it('a declining host still yields no automated monitoring signal', () => {
    /*
     * The existing machinery, checked against the new entry. A host that refuses automation must
     * not be producing observations that look like evidence about the publisher.
     */
    for (const source of SOURCES.filter((s) => hostOf(s.url).endsWith('unodc.org'))) {
      const policy = policyFor(source);
      expect(
        policy.eligible,
        `${source.id} is still monitored automatically on a host that refuses automated requests`,
      ).toBe(false);
    }
  });

  it('every declining host explains itself and says what to do instead', () => {
    for (const entry of KNOWN_ACCESS_LIMITATIONS) {
      expect(entry.behaviour.length, `${entry.host} records no behaviour`).toBeGreaterThan(20);
      expect(
        entry.editorialAction.length,
        `${entry.host} says what happened and not what to do`,
      ).toBeGreaterThan(20);
    }
  });
});

describe('Wave 85 — the legacy records, and one of them re-read', () => {
  it('the unverified-method count shrank and did not grow', () => {
    /*
     * A ratchet, like the retrieval-route one beside it. Fourteen records predate the
     * `verificationMethod` field; this wave re-read one of them properly and found that most of
     * the rest sit behind PDFs or a declining host, which makes them re-verification work rather
     * than bookkeeping.
     */
    const missing = SOURCES.filter((s) => s.url && !s.verificationMethod);
    expect(
      missing.length,
      'the number of sources with no recorded verification method has grown',
    ).toBeLessThanOrEqual(13);
  });

  it('the one re-read this wave carries a method, a route and a fresh date', () => {
    const source = getSource('un-rule-of-law');
    expect(source, 'the re-verified source is gone').toBeDefined();
    expect(source!.verificationMethod).toBe('content-confirmed');
    expect(source!.retrievalRoute).toBe('automated');
    expect(source!.verifiedOn, 'the re-verification date was not recorded').toBe('2026-09-18');
  });

  it('nothing on a declining host was given an automated route while being re-read', () => {
    /*
     * The trap this wave walked up to. Two of the fourteen sit on unodc.org, and re-reading them
     * "successfully" would have meant recording an automated read of a host that refuses one.
     */
    for (const source of SOURCES.filter((s) => s.url && accessLimitation(hostOf(s.url)))) {
      expect(
        source.retrievalRoute === 'automated' &&
          source.verificationMethod === 'content-confirmed',
        `${source.id} claims an automated read of a declining host`,
      ).toBe(false);
    }
  });
});

describe('Wave 85 — Portugal stops resting on a search result', () => {
  it('the inspectorate has its own source, read directly', () => {
    const source = getSource('pt-igai-missao');
    expect(source, 'the IGAI source is gone').toBeDefined();
    expect(source!.verificationMethod).toBe('content-confirmed');
    expect(source!.url, 'the source no longer points at the inspectorate’s own site').toMatch(
      /igai\.pt/,
    );
  });

  it('the oversight module cites it and quotes the mission', () => {
    const oversight = getDossier('portugal')!.modules.find((m) => m.moduleId === 'oversight')!;
    expect(
      oversight.sources,
      'the module no longer cites the inspectorate’s own page',
    ).toContain('pt-igai-missao');
    const prose = oversight.blocks
      .flatMap((b) =>
        'items' in b
          ? ((b as { items: Array<{ description: string }> }).items ?? []).map(
              (i) => i.description,
            )
          : ['text' in b ? (b as { text: string }).text : ''],
      )
      .join(' ');
    expect(prose, 'the mission wording is gone').toMatch(
      /auditoria, inspeção e fiscalização de alto nível/,
    );
    expect(prose, 'the rights-violation trigger is gone').toMatch(
      /violação grave dos direitos fundamentais/,
    );
  });

  it('the page no longer says the inspectorate was reached through a search', () => {
    /*
     * The admission was correct when it was written and would be false now. A stale disclaimer is
     * a different failure from a missing one and is just as misleading.
     */
    const dossier = getDossier('portugal')!;
    const prose = dossier.modules
      .flatMap((m) => [
        ...((m as { uncertainty?: string[] }).uncertainty ?? []),
        ...m.blocks.map((b) => ('text' in b ? (b as { text: string }).text : '')),
        ...m.blocks.flatMap((b) =>
          'items' in b
            ? ((b as { items: Array<{ description: string }> }).items ?? []).map(
                (i) => i.description,
              )
            : [],
        ),
      ])
      .join(' ');
    expect(
      /IGAI\)?[^.]*reached through a search/i.test(prose),
      'the stale search-result disclaimer is still on the page',
    ).toBe(false);
  });

  it('the comparison cell moved to the primary source with it', () => {
    /*
     * The comparison's stated by-product is that it maps where the oversight corpus rests on
     * primary sources. If a row's evidence improves and the cell keeps citing the old record, the
     * map stops being true.
     */
    const row = OVERSIGHT_STRUCTURES.find((r) => r.countrySlug === 'portugal')!;
    const answer = row.answers.externalPoliceComplaints;
    expect(answer.sources, 'the comparison cell still cites the constitution').toContain(
      'pt-igai-missao',
    );
    expect(
      answer.note,
      'the cell still says the detail came from a search rather than a fetched page',
    ).not.toMatch(/reached through a search/i);
  });
});
