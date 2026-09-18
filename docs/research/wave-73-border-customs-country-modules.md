# Wave 73 — country border-and-customs modules: the gate, and who fails it

Thirty-two dossiers carry a `border-and-customs` module in `draft`. None has ever been published.
A test forbids any such route. This wave settles what the two mean together.

---

## 1. First, a correction

The Waves 72–80 plan described this as **a contradiction**: the dossier model has 32 deferred
border modules while Wave 63 forbids country border modules by test, and "one of the two is
wrong".

**That was wrong, and the mistake was mine.** The two do not conflict:

- the 32 modules are `status: 'draft'`, and a draft module produces **no route**;
- the Wave 63 guard checks `PUBLIC_ROUTE_PATHS` — it forbids a _published_ route, not a draft.

They agree. The module is deferred because the research was not done, and the guard stops one
being published without it. Nothing needed reconciling.

What WAS open is different, and worth more: the guard's own failure message says a module
"appeared below its own gate", and **nowhere did that gate exist**. A deferral with no stated
condition for ending it is indistinguishable from a permanent ban, and 32 of them had been sitting
that way since the country pilots.

---

## 2. The gate

Derived from the deferred reasons themselves rather than invented. All thirty-two name the same
failure in their own words, and the universal element is that **each one lists more than one body
at that border** — a customs administration and a border police, an immigration service and a
coast guard. France states it most fully:

> The division of competence between customs, border policing and maritime authorities has not
> been established from primary sources, and the Schengen and EU dimension has not been
> researched. Collapsing these into a single "border force" is precisely the error the module
> exists to prevent, so it is better absent than approximated.

So a country `border-and-customs` module may be published when **all four** hold:

1. **Every body at that border states its own role.** The division of competence between customs,
   immigration or border policing, and any maritime or biosecurity authority is established from
   each body's own primary source — not from one agency's description of another.
2. **The union dimension is established where one exists.** For a state in a customs union, a
   travel area or Schengen, that dimension is researched rather than omitted. A border module for
   an EU member that does not mention the external-border regime describes a border that does not
   exist.
3. **No body is described from another body's page.** The specific error the module exists to
   prevent is collapsing several authorities into a single "border force", and the commonest route
   to it is taking one agency's account of the whole border.
4. **Any body that cannot be read is named as unread**, and the module is not published while a
   body with a material border role is among them.

The guard is now this gate rather than a flat prohibition: a route may exist for a country whose
module satisfies conditions 1–4, and for no other.

---

## 3. Applying it to the three best-evidenced candidates

Wave 63 read primary sources for three systems while routing the institution type. Those are the
only countries where anything has been read at all, so they are the only candidates.

### United States — FAILS condition 1

`us-cbp-about` establishes that U.S. Customs and Border Protection places itself within the
Department of Homeland Security and combines customs, immigration inspection and border security
in one organisation. That is one agency's statement about itself.

Nothing read establishes the division between CBP and the other bodies at the same border —
Immigration and Customs Enforcement, the Coast Guard, or the state and tribal authorities on the
land borders. A module written now would describe the American border as CBP describes it, which
is the single-agency collapse the module exists to prevent.

### Canada — FAILS condition 1

`ca-cbsa-about` establishes that the Canada Border Services Agency stops prohibited goods and
determines who may enter or remain, and that it sits beside the RCMP rather than inside it.

That is a genuine two-body distinction and it is more than the American position. It is still not
a division of competence: nothing read establishes what the RCMP does at the border as against
the CBSA, and Immigration, Refugees and Citizenship Canada was not read at all.

### New Zealand — FAILS condition 4, and this wave tried

The most promising candidate: an island state with no land border, which removes the border-policing
question almost entirely, and a customs service that states its own role clearly.

This wave fetched the three agencies:

| Body                            | Result                                                                                                                                                                                  |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New Zealand Customs Service     | **Read.** States that it provides border services, promotes international trade, collects Crown revenue and enforces the law by identifying and seizing prohibited imports and exports. |
| Immigration New Zealand         | **Read.** States that it is "the operational processing arm of New Zealand's immigration system".                                                                                       |
| Ministry for Primary Industries | **Blocked.** `mpi.govt.nz` answers an automated request with an Incapsula interstitial rather than the page.                                                                            |

Biosecurity is not a marginal part of the New Zealand border — it is one of the things that border
is most distinctively organised around. A module describing who does what at the New Zealand
border, with the biosecurity authority unread, would be a module with a hole exactly where the
country is most unusual.

**No bot protection was bypassed**, no proxy rotated, no browser spoofed. The wall is recorded as
a limitation, which is this platform's standing response to being declined.

One further finding, from doing the work rather than reading the deferral. New Zealand's own
`deferredReason` says the border "involve[s] the New Zealand Customs Service and Immigration New
Zealand" — **two bodies**. It does not mention biosecurity at all. The deferral under-counted the
authorities at the border it was deferring, which is a small illustration of why the gate asks for
each body's own source rather than for a list somebody wrote from memory.

---

## 4. Result

**0 of 32 country border-and-customs modules are published. 0 of 3 candidates pass the gate.**

That is the same outcome as before this wave, and it is not the same situation. Before, 32 modules
were deferred indefinitely against an unstated condition and a guard that read as a prohibition.
Now the condition is written down, machine-checked, and has been tried against every country where
anything has been read — with a different, specific reason for each failure.

A gate nobody has passed is only a ban if nobody has attempted it. This one was attempted.

---

## 5. Second attempt: Canada passes, and both missing facts were available all along

Canada was recorded above as failing condition 1 — the border agency's own page had been read, and
"nothing read establishes what the RCMP does at the border as against the CBSA, and Immigration,
Refugees and Citizenship Canada was not read at all."

Both facts existed. Neither was on an "about" page.

- **The police role** is on the force's own border pages. The earlier attempt reached
  `rcmp-grc.gc.ca/en/forensic-science-and-identification-services` and "landed on the force's
  homepage" — the whole site now redirects to `rcmp.ca`, and the border pages are there. The force
  states that it "is primarily responsible for border security between official ports of entry",
  that it and the Agency "share the responsibility of securing Canada's borders at and between
  ports of entry … in all domains: air, land, maritime and the Arctic", and that at ports of entry
  it acts "when investigations are referred to us by CBSA".

- **The immigration division** is not on any agency page, and could not have been. Section 4 of the
  Immigration and Refugee Protection Act makes the Minister of Citizenship and Immigration
  responsible for administering the Act, and then gives the Minister of Public Safety "examinations
  at ports of entry" and "the enforcement of this Act, including arrest, detention and removal".
  That is why the immigration department's mandate page can describe its work without mentioning
  the border: the border half belongs to a different minister. A page built from agency pages alone
  would have had to guess it.

Condition 4 needed two more things and got them without a new agency:

- **Biosecurity** is resolved by the Agency's own Act, whose definition of "program legislation"
  includes the agricultural and food-safety statutes. At the border, that is the Agency's work.
- **The maritime enforcement role** is resolved from two directions. The police claim the maritime
  domain expressly. The Coast Guard's own page describes safety, the marine environment and
  presence, states no law-enforcement role, and does not mention the RCMP. Neither statement alone
  settles it; together they do.

Condition 2 is satisfied because Canada is in no customs union, travel area or common
external-border regime of the kind the condition contemplates. The bilateral arrangements with the
United States are a different thing, were not researched, and the page says so.

**1 of 32 country border-and-customs modules is now published.** The gate has been passed.

### The lesson, which is the same one two other waves learned

The first attempt recorded the route that failed as though it were the only route to the fact — a
homepage redirect read as "nothing establishes the police role", an agency page's silence read as
"the department was not read". The oversight programme made this mistake three times in one wave
and the forensics programme twice. It is the commonest failure mode in this whole research method,
and the countermeasure is now written into the blocked-reading register as a required field: say
what else was considered.

---

## 6. What would change it

For **New Zealand**, the least distance to travel: a reading of the Ministry for Primary
Industries' own account of its border role, obtained the way this platform obtains anything behind
a wall — by a person, in a browser, recorded with `verificationMethod: 'content-confirmed'` and a
date. Conditions 1, 2 and 4 would then be satisfied; condition 2 is satisfied trivially, as New
Zealand is in no customs union or travel area of the relevant kind.

For **Canada**, two readings: the RCMP's own account of its border role, and IRCC's.

For the **United States**, at least three, and the land-border and maritime dimensions besides.

For the **European members**, none of this is the hard part. The Schengen external-border regime
is the hard part, and it is a research programme rather than a module.

---

## 7. Third attempt: the United States passes, and the wall was never the only route

The first attempt failed the United States on condition 1, and the reason given was exact:

> Nothing read establishes the division between CBP and the other bodies at the same border —
> Immigration and Customs Enforcement, the Coast Guard, or the state and tribal authorities on the
> land borders. A module written now would describe the American border as CBP describes it.

That was right, and it stayed right for as long as the only thing read was an agency's about page.
What changed is not that the agencies became more forthcoming. It is that **the statutes were read
instead**, from the Government Publishing Office's own service, which serves the United States Code
as static HTML.

### Condition 1 — every body states its own role, from its own primary source

| Body                                      | Read from                                       |
| ----------------------------------------- | ----------------------------------------------- |
| U.S. Customs and Border Protection        | 6 U.S.C. § 211, and the agency's own about page |
| U.S. Immigration and Customs Enforcement  | 6 U.S.C. § 252, and the agency's own about page |
| U.S. Citizenship and Immigration Services | 6 U.S.C. § 271                                  |
| United States Coast Guard                 | 14 U.S.C. §§ 102 and 522                        |

The division the first attempt could not establish is stated by the statute itself. Section
211(c)(8) directs CBP to act "in coordination with U.S. Immigration and Customs Enforcement and
United States Citizenship and Immigration Services" in enforcing and administering all immigration
laws — three named agencies, one function, written into the law rather than inferred from an
organisation chart.

### Condition 2 — the union dimension

The United States is in no customs union, no common travel area and no shared external-border
regime. The module says so rather than omitting it. The bilateral arrangements with Canada and
Mexico were not researched, and the page says that too.

### Condition 3 — no body described from another body's page

Held per source. Each of the four is cited to its own statute or its own page, and the module
describes none of them from another's account.

### Condition 4 — and the wall that turned out not to be load-bearing

`uscg.mil` answers an automated request with HTTP 403. No bot protection was bypassed.

The first draft of this wave recorded that and left the maritime dimension unestablished — which
would have failed condition 4, correctly, because a body with a material border role would have
been among the unread. **The Code was already open on the same publisher for the other three
agencies.** 14 U.S.C. § 102 gives the Coast Guard's primary duties and § 522 its law-enforcement
authority, and together they establish the maritime role without any need for the service's own
site.

What the service says ABOUT ITSELF is still unread, and the module says so. That is the difference
between a fact established by another route and a fact abandoned.

### The lesson, which is now the fifth wave to learn it

Recording the route that failed as though it were the only route to the fact. Oversight made this
mistake three times, forensics twice, the border once, Russia once, and South Korea's page carried
it until Wave 93 withdrew the claims that rested on it. Here it was caught inside the wave rather
than after it, which is the first time that has happened.

### What the statutes turned up that no agency page states

Two of the three Homeland Security bodies are codified under names neither of them uses. Section
252(a)(1) establishes ICE as "a bureau to be known as the Bureau of Border Security"; § 271(a)(1)
establishes USCIS as "the Bureau of Citizenship and Immigration Services", and refers to the
enforcement agency as "the Bureau of Border Security" throughout. Both names are from the 2002 Act.
Section 211, amended later, uses the operating name.

And § 522(b)(1) resolves the maritime question in one clause: Coast Guard officers enforcing a
federal law "shall be deemed to be acting as agents of the particular executive department or
independent establishment charged with the administration of the particular law". At sea, the
service enforces whoever's law it is, as that department's agent — a fourth way of dividing a
border, after function, geography and ministerial responsibility.

### Still unread, and named as unread

- What the Coast Guard says about itself. `uscg.mil` returns HTTP 403.
- The Office of Field Operations, which works the ports of entry, is named on CBP's pages and not
  in § 211, so it is not described.
- Whether the reporting line in § 252 is the current one.
- State and tribal authorities on the land borders. Border enforcement is a federal function and
  these are not border authorities, but the first attempt named them and the module records that
  their involvement was not researched.
