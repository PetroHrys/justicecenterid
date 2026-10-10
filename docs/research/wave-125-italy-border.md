# Wave 125 — Italy, published on the third attempt

Twice declined, both times on condition 1, both times because the principal body could not be read.
This wave read it. Nothing about Italy changed; the route did.

---

## 1. What the two earlier attempts ran into

Wave 117 and Wave 120 both went to the Polizia di Stato. Wave 120 recorded the outcome exactly:

> The Polizia di Stato's site assembles its navigation in the browser and exposes no path to the
> frontier police. The customs agency and the Guardia di Finanza both serve — and building an
> Italian border from those two with its principal body missing is what condition 3 forbids.

That was the right decline. The frontier police is the body the Italian border turns on, and a
module written without it would have described Italy as its customs agency describes it.

Confirmed again this wave, and worth recording because it is the thing that did **not** change: a
direct request to a plausible frontier-police path on `poliziadistato.it` answers **HTTP 404**. That
proves nothing about the publisher — a guessed address that fails is a guess that failed — which is
precisely why the route had to change rather than be retried harder.

---

## 2. The materially different route

**Normattiva**, the state portal of law in force, published by the Presidency of the Council of
Ministers. Every fact below comes from consolidated primary law rather than from any agency's
account of itself.

The access route, recorded here and not in any reader-facing prose:

1. Each act is reached through its **NIR URN** — `/uri-res/N2Ls?urn:nir:stato:<type>:<date>;<number>`
   — which is the stable public identifier the portal publishes for every act, and which also
   establishes the session the portal issues to any visitor.
2. That page is the act's own index of articles, carrying the portal's **own** links to each
   article's text. Those links are read out of the page rather than constructed, so the version
   identifiers are the portal's and not a guess.
3. The article is fetched through that link, on the same session.

No access control was circumvented, and none was met. The session cookie is the one the portal hands
out unasked, and every URL followed is one the portal printed itself.

**One constraint this produced, and it shaped what could be cited.** The article links do **not**
work outside a session: the same URL fetched fresh returns **HTTP 500**. So an article URL is not a
citable address — a reader clicking it gets an error and the monitor fetching it gets an error. The
URN resolver is stable, public, and returns the act's official consolidated index. So each source
cites the **act**, observes the **index page**, and anchors on what that page carries; the article
text was read by following the portal's own navigation, which any reader can reproduce.

That is the corpus's existing distinction doing real work: citation destination, observation target
and evidence scope are three different things here, and collapsing them would have meant citing an
address that serves an error.

---

## 3. What was read

Five acts, each as consolidated law in force, each carrying the portal's own last-update date.

| Act                              | Read for                                         | Portal's last update |
| -------------------------------- | ------------------------------------------------ | -------------------- |
| d.lgs. 286/1998, artt. 11 and 12 | coordination of border control; powers at sea    | 01/07/2026           |
| legge 189/2002, art. 35          | the border-police authority itself               | 23/02/2005           |
| d.lgs. 300/1999, artt. 61 and 63 | the customs agency and its legal form            | 03/12/2025           |
| d.lgs. 68/2001, art. 2           | the Guardia di Finanza's frontier duties         | 31/12/2024           |
| d.lgs. 27/2021, art. 2           | sanitary and phytosanitary competent authorities | 28/02/2022           |

The provision that resolved two years of declines is **art. 35(1) of legge 189/2002**:

> È istituita, presso il Dipartimento della pubblica sicurezza del Ministero dell'interno, la
> Direzione centrale dell'immigrazione e della polizia delle frontiere con compiti di impulso e di
> coordinamento delle attività di polizia di frontiera e di contrasto dell'immigrazione clandestina,
> nonché delle attività demandate alle autorità di pubblica sicurezza in materia di ingresso e
> soggiorno degli stranieri.

A directorate, inside the Department of Public Security of the Ministry of the Interior, headed by a
prefect, holding border policing and the entry-and-stay functions together. The same article renames
the directorate that previously covered "road, railway, **frontier** and postal" policing so that
frontier work is no longer part of it — the statute visibly moving a function from one directorate
to another.

---

## 4. The gate, condition by condition

**Condition 1 — every body states its own role, from its own primary source.** The border-police
authority from legge 189/2002 art. 35. The customs agency from d.lgs. 300/1999 artt. 61 and 63 — its
legal personality and its competence. The Guardia di Finanza from d.lgs. 68/2001 art. 2, which names
"diritti doganali, **di confine**" among its own functions. The coordinating duties from d.lgs.
286/1998 art. 11; the powers at sea from art. 12; the sanitary and plant-health authorities from
d.lgs. 27/2021 art. 2.

**Condition 2 — the union dimension.** Cited inside the Italian statutes themselves, on both sides of
the border. For persons, art. 11(1-bis) has the Interior Minister coordinate with the European
authorities competent for immigration control "ai sensi dell'Accordo di Schengen, ratificato ai sensi
della legge 30 settembre 1993, n. 388" — the Agreement named together with its ratifying statute. For
goods, art. 63(1) has the customs agency operate in close connection with the organs of the Union and
hold functions exercised "in base ai trattati dell'Unione europea", while d.lgs. 68/2001 art. 2(2)(b)
names Union own resources and Union budget expenditure directly.

**Condition 3 — no body described from another body's page.** Every body is described from the
statute that constitutes it, which is a stronger form of the same rule.

**Condition 4 — nothing material left unread.** Two limits are recorded rather than closed, and they
are stated in the row, in the module and in the asymmetry note:

- **No maritime body is named anywhere in what was read.** Art. 12(9-bis) gives the power to "la nave
  italiana in servizio di polizia" — a ship in police service, not a service. Art. 12(9-quinquies)
  leaves the manner of naval intervention to an interministerial decree of four ministers (Interior,
  Defence, Economy and Finance, Infrastructure and Transport). That decree was not read.
- **Nothing read names a border control post.** D.lgs. 27/2021 allocates the sanitary and
  phytosanitary function between two ministries and a devolved health administration, and says
  nothing about which office is present at any crossing.

---

## 5. What the row says, and why two columns fit badly

Italy has **no border agency**, and no Italian instrument gathers the bodies that meet at its
frontier. Four different legal natures: a directorate inside a ministerial department, a public-law
legal person, a corps with statutory functions of its own, and — between crossings — a prefect
coordinating others.

Two of the comparison's seven columns fit Italy worse than they fit the other six, in opposite
directions, and the asymmetry note says so rather than the cells pretending otherwise:

- **maritime** asks which body holds the sea. The statute answers with a **capacity** — any Italian
  ship in police service — and leaves which service crews it to a decree not read here.
- **betweenPorts** asks which force watches the ground between crossings. The statute answers with an
  **office-holder**: prefects of the land-border provinces and of the maritime-frontier regional
  capitals, coordinating the questori, the heads of the border-police zones, and the maritime and
  military authorities.

Neither is an absence. Both are allocations this comparison has no column shaped for.

**Biosecurity is answered.** Spain and Germany both carry `unknown — NOT RESEARCHED` there. Italy
carries `different-function` with a source, which is more than either — and still stops short of the
crossing, because nothing read reaches it.

---

## 6. Two defects found while publishing, neither of them Italian

**Two modules stored a count of their peers in prose.** The Netherlands module said "All five systems
described here", Spain's said "All six" — and the Netherlands one was **already wrong before this
wave**, because Spain's publication had made it six. Every publication silently falsified every
earlier module. Both now say "Every system described here", and the Netherlands module no longer
claims to be "the first of the five". This is the same defect Wave 122 found on the comparisons page,
in a place Wave 122 did not look.

**A guard asserted a row count as a literal.** `renders the row count from the data rather than
storing it` required a literal `6` in the rendered page — so the guard proving the page does not
store a count was itself a stored count, needing an edit from every wave that publishes a row. It now
computes the expected number from `BORDER_STRUCTURES`, and Wave 125 took it from six to seven without
touching the assertion.

---

## 7. What is still not established

- Which service crews an Italian ship in police service, and what the four-minister decree says.
- Which office is present at any Italian border crossing for sanitary or plant-health control.
- Anything the Polizia di Stato says about its own border police. This page describes that authority
  as the statute constitutes it, which is a narrower thing than how it describes itself — and the
  narrower thing is the one that could be evidenced.
- Enforcement practice, rescue at sea, detention, asylum decisions and visa requirements, none of
  which this platform claims about any country.
