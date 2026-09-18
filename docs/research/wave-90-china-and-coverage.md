# Wave 90 — China attempted; and the hub stops claiming to be nearly finished

Two things, and the second is the one a reader notices.

---

## 1. China: attempted, declined on access

| Host                                           | Body                                      | Result                                               |
| ---------------------------------------------- | ----------------------------------------- | ---------------------------------------------------- |
| `english.court.gov.cn` (root)                  | Supreme People's Court                    | **served one institutional sentence**                |
| `english.court.gov.cn/introduction.html`       | SPC introduction                          | served an empty shell — heading, no text             |
| `english.court.gov.cn/basicfactsofcourts.html` | court structure                           | served an empty shell                                |
| `english.court.gov.cn/organization.html`       | SPC internal divisions                    | served the divisions, nothing about the court system |
| `spp.gov.cn`                                   | Supreme People's Procuratorate            | HTTP 403                                             |
| `mps.gov.cn`                                   | Ministry of Public Security               | HTTP 521                                             |
| `npc.gov.cn`                                   | National People's Congress — constitution | SSL handshake failure                                |

No bot protection was bypassed, no proxy rotated, no browser spoofed.

The one thing obtained is real: _"The Supreme People's Court is the highest judicial organ in China
and is responsible to the NPC and its Standing Committee."_ That is a primary source stating an
institutional fact, and it is a single sentence.

The court's own inner pages — the introduction, the basic facts of the court system — return
headings with no body to an automated request. That is a client-rendered site rather than a
refusal, and a later attempt should hunt for the static route the way the Swiss federal portal and
the Japanese statute portal both turned out to have one. This attempt did not find it.

A dossier here publishes seven modules, each resting on sources read directly. One sentence cannot
carry one of them, let alone seven.

### The same editorial warning as the other decline

Recorded so it is not settled under deadline later. A dossier built from official self-description
would state institutional structure accurately and say nothing about whether that structure
operates as described. The pattern for handling that already exists on the Poland pages — record
what the instrument says, state what it does not establish, attribute contested assessments by name
and date, take no view — and any future attempt should start there rather than invent one.

**This is an access decline, not an editorial one.** The editorial question was never reached.

---

## 2. The countries hub said "35 of 34 countries have researched coverage"

Live, on the page a reader lands on to find out what this site covers.

**The arithmetic was wrong.** It compared DOSSIERS against STATES. There are 35 dossiers and 33
states, because the United Kingdom contributes three legal systems and one country code. Mixing the
units produced a number larger than its own denominator.

**The framing was worse, and would have survived the arithmetic being fixed.** "N of M" invites a
reader to take M for the universe. M was 34 only because the planning registry happened to hold one
remaining entry — Ghana. A reader would reasonably conclude the site was within one country of
finished. It describes 33 states out of roughly two hundred.

That is the opposite of what every other page here does. The timeline page states its own European
weighting in a callout. The comparison pages name the countries they do not cover. The country hub,
which is where a reader goes precisely to learn the shape of the coverage, implied there was barely
any shape left to learn.

### What it says now

A statement instead of a ratio: **35 legal systems described, in 33 states** — followed by what
that is out of, where the coverage actually sits, and what an absence means.

| Region                     | States |
| -------------------------- | -----: |
| Europe                     |     18 |
| Asia                       |      5 |
| Anglosphere (non-European) |      4 |
| Africa                     |      3 |
| Latin America              |      3 |

And the sentence that matters most: there is nothing here on China, Russia, Ukraine, Turkey, Egypt,
Pakistan, Bangladesh, Vietnam, the Philippines, Colombia or most of central and eastern Europe —
and where a country is absent the research has not been done, which is never a judgement that a
system is unremarkable and never a claim that it resembles one described here.

### Derived, not written by hand

The regional counts come from a map of country code to region, and a test requires every published
dossier to appear in it. A new country cannot be added without its region being stated, so the
shape stays honest as the shape changes — which is the whole reason the broken headline was
computed rather than typed, and it still went wrong because it computed the wrong thing.
