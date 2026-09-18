# Wave 89 — Russia: attempted, and declined on access

Russia is one of the largest absences on this platform and was named a priority. This wave tried to
build it and could not. The attempt is recorded in full, because the expensive part of the next
attempt is finding out which doors are shut, and that work is now done.

**No Russia dossier is published. One of eight official hosts served anything.**

---

## 1. What was tried

| Host                 | Body                                        | Result                                                 |
| -------------------- | ------------------------------------------- | ------------------------------------------------------ |
| `vsrf.ru`            | Supreme Court of the Russian Federation     | **served**                                             |
| `ksrf.ru`            | Constitutional Court                        | connection refused                                     |
| `constitution.ru`    | official constitution text                  | connection refused                                     |
| `kremlin.ru`         | President of Russia — acts and constitution | no response                                            |
| `pravo.gov.ru`       | official legal information portal           | no response                                            |
| `epp.genproc.gov.ru` | Prosecutor General's Office                 | redirect, then HTTP 404 — **path wrong, host is live** |
| `sledcom.ru`         | Investigative Committee                     | HTTP 403                                               |
| `en.mvd.ru`          | Ministry of Internal Affairs                | no response                                            |
| `duma.gov.ru`        | State Duma                                  | no response                                            |

No bot protection was bypassed, no proxy rotated, no browser spoofed, no CAPTCHA solved. Nothing
was taken from a third-party republication or from a search snippet.

## 2. What the one readable host gives, and why it is not enough

The Supreme Court's English site serves. It states that the Court "is the highest judicial body for
civil, criminal, administrative, and other cases within the jurisdiction of courts of general
jurisdiction and commercial courts", that it "heads the unified system of courts of general
jurisdiction and commercial courts", and that it "exercises judicial supervision over their
activities … and provides clarifications on issues of judicial practice".

That is a genuine primary source and it supports a courts page. It is one source.

A country dossier on this platform publishes a minimum set — the justice system, courts, law
enforcement, prosecution, investigations, corrections and sources — and every module must rest on
sources read directly. One readable institution cannot carry six of those seven. The Court's own
document section publishes plenum decisions, case reviews and statistics; it does not publish the
Constitution, the Criminal Procedure Code, or the federal constitutional laws on the judicial
system, so even the constitutional framing has no route through it.

Publishing a Russia dossier from what is reachable would mean describing a justice system from its
supreme court's self-description alone. That is the single-source failure this platform refuses
everywhere else, and it would be least defensible here.

## 2a. One entry was written into the register and removed before it shipped

This is worth more than the three that stayed.

The Prosecutor General's Office was about to be recorded as a wall, because its about page returned
404 after a redirect. A guard refused the entry — the register forbids a 404 as a blocking
behaviour, on the ground that a 404 is what a wrong path looks like — and the host root was then
tested, which is the method a later wave established after finding a host that answered 404 to
everything including its own root.

**The root loads.** So that 404 was a guessed path, the office may well be readable, and
registering it as blocked would have told the next attempt not to bother with a door that is open.

This is the third programme in a row to make this mistake and the first time a test caught it
before it shipped. The lesson is now enforced rather than remembered.

---

## 3. What is NOT concluded

**That these hosts are unreachable in general.** They were unreachable from here, by an automated
request, on one day. Several returned no response at all rather than a refusal, which is consistent
with network-level blocking in either direction and says nothing about what a person in a browser
would see.

**That the documents do not exist.** The Constitution of the Russian Federation, the Criminal
Procedure Code and the federal constitutional laws on the judicial system are published; this
platform could not reach them by a permitted route.

**That the pages would be hard to write.** They would be hard to write WELL, for a different reason
set out below, but that question was never reached. This is an access decline, not an editorial
one.

## 4. The editorial question that a later attempt still has to answer

It is worth writing down now, while the decline is on access and nobody is tempted to settle it
under deadline.

A Russia dossier built from official self-description would state institutional structure
accurately and would say nothing about whether that structure operates as described. On most of
this platform that gap is small. Here it is the whole question, and a page that recorded the
Supreme Court's supervisory role without it would mislead by omission.

The machinery for this already exists and is used on the Poland pages: record what the instrument
says, state plainly what it does not establish, and attribute contested assessments to the bodies
that made them, by name and date, with the site taking no view. Any future Russia attempt should
start from that pattern rather than invent one — and should state on the face of every module that
an institution's account of itself establishes structure and not independence in practice.

## 5. What would change the outcome

Three readings are registered as blocked: the Constitution's judicial-power articles, the Ministry
of Internal Affairs' own account of the police, and the Investigative Committee's account of
itself. The prosecution service is deliberately NOT among them — its host is live and the path
simply has not been found, which is work rather than a wall.

They need a person, in a browser, reading pages the publishers serve to ordinary readers — which is
this platform's standing answer to being declined, and the only one it will use.
