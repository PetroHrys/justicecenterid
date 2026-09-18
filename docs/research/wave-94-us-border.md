# Wave 94 — the United States border, and the wall that was never the only route

The `border-and-customs` module has been deferred in thirty-two dossiers since the country pilots
and published in exactly one. This wave publishes the second, for the country whose deferral gave
the most precise reason of the thirty-two:

> The federal border, customs, immigration and coast functions are carried by several distinct
> agencies whose statutory roles have not been researched. Collapsing customs, immigration
> enforcement, border policing and maritime security into one description is the specific error
> this module exists to prevent, so it is better absent than approximated.

Wave 73 then built a gate for these modules and failed the United States on condition 1:

> Nothing read establishes the division between CBP and the other bodies at the same border …
> A module written now would describe the American border as CBP describes it.

Both were right. Both stayed right for exactly as long as the only thing read was an agency's
about page.

---

## 1. What changed: the route, not the agencies

The Government Publishing Office serves the **United States Code as static HTML** at govinfo.gov.
The statutes establish each body, and — decisively — they state the division between the bodies
that no agency page states.

### A detour worth recording: the soft 404

The obvious granule URLs on govinfo answer **HTTP 200 with a page reading "Page Not Found"**.

A soft 404 is worse than a hard one. A fetch that checks the status code believes it has the
section, and nothing in the response says otherwise. The documented link service —
`govinfo.gov/link/uscode/6/211?link-type=html` — resolves to the correct granule, and that is the
route every record in this wave was read through.

---

## 2. The four bodies, each from its own primary source

| Body                                      | Read from                                       |
| ----------------------------------------- | ----------------------------------------------- |
| U.S. Customs and Border Protection        | 6 U.S.C. § 211, and the agency's own about page |
| U.S. Immigration and Customs Enforcement  | 6 U.S.C. § 252, and the agency's own about page |
| U.S. Citizenship and Immigration Services | 6 U.S.C. § 271                                  |
| United States Coast Guard                 | 14 U.S.C. §§ 102 and 522                        |

### The sentence that turned a failed condition into a passed one

§ 211(c)(8) directs CBP to —

> in coordination with U.S. Immigration and Customs Enforcement and United States Citizenship and
> Immigration Services, enforce and administer all immigration laws

Three named agencies, one function, **written into the law**. The division Wave 73 could not
establish is not an inference from an organisation chart; it is a statutory instruction, and
describing it is reading rather than reconstruction.

### One agency, an internal border

§ 211(e)(1): _"There is established in U.S. Customs and Border Protection the U.S. Border Patrol."_
So the Border Patrol is an office inside the agency, not a separate force — and its statutory
responsibility is interdiction _"at a place other than a designated port of entry"_ (§ 211(e)(3)(A)).

**The ports/between-ports line is internal to one organisation.** A reader from a system where those
are two different bodies will get this wrong unless the page says so.

### What distinguishes ICE from CBP is where, not what

ICE's own account: it _"was created in 2003 through a merger of the **investigative and interior
enforcement** elements of the former U.S. Customs Service and the Immigration and Naturalization
Service"_. Both agencies enforce customs and immigration law. The border is the division between
them, and that word — _interior_ — is on ICE's page and in neither section of the Code.

---

## 3. Condition 4 nearly caught this wave, and should have

`uscg.mil` answers an automated request with **HTTP 403**. No bot protection was bypassed.

The first draft of this module recorded that and left the maritime dimension unestablished. That
would have **failed condition 4** — "the module is not published while a body with a material border
role is among [the unread]" — and it would have been right to.

**The Code was already open on the same publisher for the other three agencies.**

14 U.S.C. § 102(1) requires the Coast Guard to _"enforce or assist in the enforcement of all
applicable Federal laws on, under, and over the high seas and waters subject to the jurisdiction of
the United States"_ — a duty defined by **place** rather than by subject matter, which is the
opposite of how the three Homeland Security agencies are defined.

And § 522(b)(1) resolves the whole maritime question in one clause. Coast Guard officers enforcing a
federal law under that section —

> shall be deemed to be acting as agents of the particular executive department or independent
> establishment charged with the administration of the particular law

**At sea the service enforces whoever's law it is, as that department's agent.** It does not hold a
border mandate of its own alongside the others. That is a fourth way of dividing a border — after
function, geography, and ministerial responsibility.

What the service says _about itself_ is still unread, and the module says so. That is the difference
between a fact established by another route and a fact abandoned.

### The lesson, for the fifth time

**Recording the route that failed as though it were the only route to the fact.** Oversight made
this mistake three times, forensics twice, the border once, Russia once, and South Korea's page
carried it until Wave 93 withdrew the claims resting on it.

This is the first time it was caught _inside_ the wave rather than after it.

---

## 4. What the statutes turned up that no agency page states

**Two of the three Homeland Security bodies are codified under names neither of them uses.**

- § 252 is headed "U.S. Immigration and Customs Enforcement", and every provision after the first
  uses that name — but § 252(a)(1) itself establishes _"a bureau to be known as the Bureau of Border
  Security"_.
- § 271(a)(1) establishes _"the Bureau of Citizenship and Immigration Services"_, and refers to the
  enforcement agency as _"the Bureau of Border Security"_ throughout, including in the provision
  setting the Director's pay.

Both names come from the 2002 Act. § 211, amended later, uses the operating name. This is worth
stating plainly, because **a reader searching the Code for the agency they have heard of will not
find the sentence that creates it.**

---

## 5. The contrast, which is the useful part

Two published border modules is the first point at which this subject can be compared at all.

|                      | Canada                                                                           | United States                                                           |
| -------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Ports of entry       | One agency doing customs, immigration examination and food safety together       | One agency's field operations                                           |
| Between the ports    | The federal police — a **different organisation**                                | The Border Patrol — **inside the same agency**                          |
| Immigration function | Split between two ministers, by statute                                          | Split across **three agencies**, by statute                             |
| At sea               | The police claim the maritime domain; the coast guard claims no enforcement role | The Coast Guard enforces as **agent of the department whose law it is** |

Both countries split the border. They split it along different axes — and **neither has a single
body that both guards the border and decides who may stay.**

---

## 6. Named as unread

- What the Coast Guard says about itself. `uscg.mil` returns HTTP 403.
- The Office of Field Operations, which works the ports of entry, is named on CBP's pages and not in
  § 211, so it is not described.
- Whether the reporting line in § 252 is the current one. The section states a chain of command as
  enacted; a codified reporting relationship is evidence of what was enacted, not proof of a present
  organisation chart.
- How the Coast Guard's maritime role and Air and Marine Operations' maritime role fit together.
  Both are stated from their own statutes; nothing read says which acts where.
- State and tribal authorities on the land borders. Border enforcement is a federal function and
  these are not border authorities, but Wave 73 named them and the module records that their
  involvement was not researched. In a system where most policing is state and local, that is a
  substantial absence rather than a minor one.

Staffing figures appear on both agency pages and are **not published**. A workforce number is a
claim about the present that decays without notice, and neither page carries a dated series behind
it.

---

## 7. What would change it

- A reachable `uscg.mil` would let the service's own account of itself be used, and would probably
  settle how its maritime role and Air and Marine Operations' fit together.
- Reading the statutory basis of the Office of Field Operations would complete the description of
  who works the ports of entry.
- Researching state and local involvement in immigration enforcement would close the largest named
  absence on the page — and is the one most likely to matter to a reader.
- Thirty-one dossiers still defer this module. The route used here — read the statute where the
  agency will not serve — is the first thing to try for each of them.
