import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';

/**
 * Wave 155 — the site audit's one systematic finding, held.
 *
 * Ten dossiers still said, in the uncertainty a reader sees first, that "the forensic system" (and
 * in four, "border and customs arrangements", and in three, the oversight machinery) "have not been
 * researched" — after those modules had been published, in some cases many waves earlier. A page
 * that says a published section does not exist is wrong about itself. Each line now names only what
 * is still unresearched and points to the published pages, which carry their own limits.
 *
 * The guard is per topic and per dossier: a topic may be called unresearched only while its module
 * is unpublished.
 */

const TOPICS = [
  {
    moduleId: 'forensics',
    said: /\bforensic system\b[^.]*\bha(?:s|ve) not been researched\b/i,
  },
  {
    moduleId: 'border-and-customs',
    said: /\bborder and customs arrangements\b[^.]*\bha(?:s|ve) not been researched\b/i,
  },
  {
    moduleId: 'oversight',
    said: /\boversight machinery\b[^.]*\bha(?:s|ve) not been researched\b/i,
  },
] as const;

describe('Wave 155 — a dossier never calls a published section unresearched', () => {
  it('holds for every dossier and every guarded topic', () => {
    const offenders: string[] = [];
    for (const dossier of COUNTRY_DOSSIERS) {
      for (const { moduleId, said } of TOPICS) {
        const published = dossier.modules.some(
          (m) => m.moduleId === moduleId && m.status === 'published',
        );
        if (!published) continue;
        for (const line of dossier.uncertainty ?? []) {
          if (said.test(line))
            offenders.push(`${dossier.slug} (${moduleId}): ${line.slice(0, 90)}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('the guard can fail: it catches the sentence the ten dossiers used to carry', () => {
    const old =
      'The forensic system, border and customs arrangements, and institutional history have not been researched and are not described.';
    expect(TOPICS[0].said.test(old)).toBe(true);
    expect(TOPICS[1].said.test(old)).toBe(true);
  });
});
