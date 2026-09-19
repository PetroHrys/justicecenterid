import { describe, expect, it } from 'vitest';
import { getDossier } from '@/content/dossiers';
import { getSource } from '@/content/sources';

/**
 * Wave 107 — the Australian "authorised system", and the seven things a page must establish before
 * it may describe an automated arrangement in public law.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS NEEDED A GATE OF ITS OWN
 * ---------------------------------------------------------------------------
 * Wave 99 found the words "clearance authority means: (a) a clearance officer; or (b) an authorised
 * system" and published them with everything else declined. That was right at the time and it left
 * the most interesting question on the table: what IS an authorised system, in law?
 *
 * The risk in answering it is not getting the statute wrong. It is that a reader arrives already
 * holding a picture — a gate at an airport, a face being matched, a decision made by software —
 * and a page that says "automated system" without saying what it has NOT established will be read
 * as confirming all of it. So the gate has seven parts, and six of them are about what the Act
 * says while the seventh is about what the Act cannot say:
 *
 *   1. LEGAL EXISTENCE       — is the thing defined in law at all?
 *   2. AUTHORISING AUTHORITY — who may bring one into being, and by what act?
 *   3. LEGAL FUNCTION        — what may a provision ask it to do?
 *   4. SCOPE                 — what are the limits of the authorisation?
 *   5. OPERATIONAL STATUS    — does any actually exist? (The Act cannot answer this.)
 *   6. HUMAN RELATIONSHIP    — what remains with a person?
 *   7. LEGAL EFFECT          — what changes in law when the system acts?
 *
 * Part 5 is the one that carries the safety of the whole section. A statute that PROVIDES FOR
 * something is not evidence the thing exists, and the distance between "Australian law makes room
 * for automated clearance" and "Australia clears passengers automatically" is exactly the distance
 * between what was read and what was not.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS PAGE MUST NOT BECOME
 * ---------------------------------------------------------------------------
 * Three failure modes, each guarded below rather than trusted to the author:
 *
 *   - EQUATION. Naming any product, gate, brand or arrangement as "the" authorised system. The Act
 *     defines a status, not a thing, and the identification would be the author's, not the law's.
 *   - TECHNIQUE. Describing how such a system works — biometrics, matching, artificial
 *     intelligence. None of that is in the provisions read, and inventing it would be the exact
 *     overstatement this wave exists to avoid.
 *   - CONTROLS. Describing anything that protects such a system. That is out of scope for this
 *     platform permanently, not pending research.
 *
 * ---------------------------------------------------------------------------
 * A RULE ABOUT GUARDS, LEARNED TWICE BY MUTATION TESTING
 * ---------------------------------------------------------------------------
 * Wave 106 found two guards written as alternations where deleting the claim left the other
 * branch standing. This file was written after that and reproduced the defect anyway, in a
 * sharper form: the surviving branch was text INSIDE A QUOTATION that a different guard already
 * required. So the alternation could never fail while the quotation was present, which the other
 * guard guaranteed.
 *
 * The rule, stated so the next author does not need to rediscover it: AN ALTERNATION WHOSE
 * BRANCHES INCLUDE TEXT PINNED BY ANOTHER GUARD IS NOT A GUARD. Each claim the page makes in its
 * own words needs its own assertion in those words; the quotation is separate evidence, not a
 * substitute for the page having drawn a conclusion from it.
 *
 *   - CONFLATION, which is subtler than the other three. The same Act contains s. 495A, a
 *     different mechanism: computer programs under the Minister's control making decisions deemed
 *     to be the Minister's. A page that ran the two together would tell a reader that a machine at
 *     a border decides their visa, which neither provision says.
 */

const auBorder = () =>
  getDossier('australia')!.modules.find((m) => m.moduleId === 'border-and-customs')!;

const prose = () =>
  auBorder()
    .blocks.map((b) => {
      if (!b || typeof b !== 'object') return '';
      const title = 'title' in b ? String((b as { title: unknown }).title) : '';
      const text = 'text' in b ? String((b as { text: unknown }).text) : '';
      return `${title} ${text}`;
    })
    .join(' ');

const uncertainty = () => (auBorder().uncertainty ?? []).join(' ');

describe('Wave 107 — the seven-part gate is satisfied from the Act', () => {
  it('1. legal existence — the definition is quoted, not paraphrased', () => {
    expect(prose(), 'the statutory definition is gone').toContain(
      'an automated system authorised in writing by the Minister or the Secretary for the purposes of that provision',
    );
  });

  it('2. authorising authority — both office-holders and the written form', () => {
    const text = prose();
    expect(text, 'the authorising office-holders are no longer named').toMatch(
      /Minister or the Secretary/,
    );
    /* The page's own restatement, not the quotation — see the rule in the header. */
    expect(text, 'the page no longer says the authorisation is in writing').toContain(
      'It is authorised IN WRITING, by one of two named office-holders',
    );
    expect(text, 'the confirming subsection is gone').toMatch(
      /5\(1B\)|has the power to give authorisations/,
    );
  });

  it('3. legal function — what a provision may ask the system to do', () => {
    const text = prose();
    expect(text, 'the clearance function is no longer stated from s. 166').toContain(
      'provide to the authorised system a photograph or other image of the person',
    );
    expect(
      text,
      'the page no longer ties the system to presenting evidence of identity',
    ).toMatch(/present evidence of identity to a clearance authority/);
  });

  it('4. scope — the authorisation is per-provision, and the route is conditioned', () => {
    const text = prose();
    /*
     * The page's own conclusion. "for the purposes of that provision" sits inside the quoted
     * definition that part 1 already pins, so accepting it here guarded nothing — and this is the
     * exact claim a page would lose first if it drifted towards naming a thing.
     */
    expect(
      text,
      'the page no longer says the status is relative to a provision rather than naming a thing',
    ).toContain('not the name of a single system but a status a system can hold');
    expect(text, 'the eligible-passport condition is gone').toContain(
      'the person holds an eligible passport',
    );
  });

  it('5. operational status — the Act creates a power and proves no system exists', () => {
    /*
     * The load-bearing part. Two separate things must be on the page: that a power is not
     * evidence of a thing, and that no authorisation was read.
     */
    const text = prose();
    expect(text, 'the power/existence distinction is gone').toMatch(
      /A statute that provides for something is not evidence that the thing exists/i,
    );
    expect(text, 'the page no longer declines to say a system has been authorised').toContain(
      'does NOT establish that any system has been authorised',
    );
    expect(
      uncertainty(),
      'the uncertainty list no longer records that existence is unestablished',
    ).toMatch(/WHETHER ANY AUTHORISED SYSTEM EXISTS IS NOT ESTABLISHED/);
  });

  it('6. human relationship — the officer override and the two alternatives', () => {
    const text = prose();
    expect(text, 'the clearance-officer override is gone').toMatch(
      /a clearance officer has not required the person|determines that the person has complied/,
    );
    expect(text, 'the Act’s own pairing of officer and system is gone').toContain(
      'is with an officer or at an authorised system',
    );
  });

  it('7. legal effect — the deeming, and what completes clearance', () => {
    const text = prose();
    expect(text, 'the s. 5BB deeming is gone').toContain('the person is taken to provide');
    expect(text, 'the page no longer says why the deeming is needed').toMatch(
      /the obligation is the person’s and the act is the system’s/,
    );
    expect(text, 'the permission that completes clearance is gone').toMatch(
      /with the permission of a clearance authority/,
    );
  });

  it('every part rests on the Act, cited by the module', () => {
    const id = 'au-migration-act-1958-authorised-system';
    expect(auBorder().sources, 'the module does not cite the Act it quotes').toContain(id);
    const source = getSource(id)!;
    expect(source.verificationMethod, 'the Act was not read').toBe('content-confirmed');
    expect(source.type).toBe('legislation');
    expect(
      (source.evidenceScope?.anchors ?? []) as string[],
      'the definition is no longer anchored, so monitoring would not notice it changing',
    ).toContain('an automated system authorised in writing by the Minister or the Secretary');
  });
});

describe('Wave 107 — the page does not overstate what automation means here', () => {
  it('names no product, gate or arrangement as the authorised system', () => {
    /*
     * EQUATION. The term is a status conferred by a written authorisation, and matching it to
     * anything a reader has walked through would be this platform making the identification.
     */
    const text = prose();
    for (const name of ['SmartGate', 'Smartgate', 'smart gate', 'eGate', 'ePassport gate']) {
      expect(text, `the page identifies the statutory term with "${name}"`).not.toContain(name);
    }
    expect(
      uncertainty(),
      'the page no longer warns a reader against making that identification themselves',
    ).toMatch(/No named system, product, gate or arrangement/);
  });

  it('describes no technique and claims no capability', () => {
    /*
     * TECHNIQUE. "Automated system" is all the Act says. Anything about how it does what it does
     * would be invention, and the words below are the ones invention reaches for.
     */
    const text = prose().toLowerCase();
    for (const claim of [
      'artificial intelligence',
      'machine learning',
      'facial recognition',
      'biometric matching',
      'algorithm',
      'automatically verifies',
      'scans the',
    ]) {
      expect(text, `the page has started describing a technique: "${claim}"`).not.toContain(
        claim,
      );
    }
    expect(
      uncertainty(),
      'the page no longer declines to describe how a system operates',
    ).toMatch(/How an authorised system operates was not researched/);
  });

  it('describes nothing that protects such a system', () => {
    /*
     * CONTROLS. Out of scope permanently. The test is on the page rather than on the author's
     * intention, because this is the boundary where a helpful sentence does the most harm.
     */
    const text = prose().toLowerCase();
    for (const claim of [
      'safeguard against',
      'security control',
      'anti-spoof',
      'tamper',
      'fraud detection',
      'can be defeated',
      'vulnerab',
    ]) {
      expect(text, `the page has started describing a control: "${claim}"`).not.toContain(
        claim,
      );
    }
  });

  it('keeps section 495A separate from section 5(1), and says why they differ', () => {
    /*
     * CONFLATION. The two provisions are both about automation and are not about the same thing.
     * The page must carry both the fact that they are different and the substance of the
     * difference, because "they are different" alone teaches a reader nothing.
     */
    const text = prose();
    expect(text, 'the second mechanism is no longer described').toMatch(/495A/);
    expect(text, 'the ministerial control over computer programs is gone').toMatch(
      /under the Minister’s control|UNDER THE MINISTER’S CONTROL/i,
    );
    expect(text, 'the deeming that makes the decision the Minister’s is gone').toMatch(
      /deems the MINISTER to have made any decision|taken to have.{0,40}made a decision/i,
    );
    expect(text, 'the page no longer states what distinguishes the two').toMatch(
      /who is treated as having decided.{0,80}who is treated as having been presented to/i,
    );
  });

  it('does not describe a decision about a person as made by a system', () => {
    /*
     * The specific false statement this section is closest to making. Section 495A attributes such
     * decisions to the Minister; section 5(1) is not about deciding at all. A sentence saying a
     * system decides a visa, or refuses entry, would be wrong under both.
     */
    const sentences = prose().split(/(?<=[.!?])\s+/);
    const offenders = sentences.filter((s) =>
      /authorised system[^.]{0,80}\b(decides|determines whether|refuses|grants|assesses)\b/i.test(
        s,
      ),
    );
    expect(
      offenders,
      `a sentence has an authorised system deciding about a person: ${offenders[0]?.slice(0, 140)}`,
    ).toEqual([]);
  });

  it('states the eligible-passport limit it did not research', () => {
    expect(uncertainty(), 'the unread s. 175A determination is no longer declared').toMatch(
      /eligible passport is under section 175A was not read/,
    );
  });
});
