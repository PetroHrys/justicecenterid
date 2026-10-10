# Wave 139 — shared mobile reflow at enlarged text

Wave 138 recorded that on a 412 px phone at 200% text the shared site chrome overflowed the
viewport on every page — about 35 px on `/about` and 14 px on `/interesting-tools`. This wave
reproduced it, traced every cause to the component that owns it, fixed each there, and added a
regression test that fails on the code before the fix.

---

## 1. Reproduction

Text enlargement was applied as a real root font size of 200%, not approximated by a narrower
viewport. Six page families were measured at four widths, at normal and enlarged text.

| Width  | Normal text | 200% text, before the fix                                     |
| ------ | ----------- | ------------------------------------------------------------- |
| 320 px | no overflow | every family overflowed: 106–145 px                           |
| 375 px | no overflow | every family overflowed: 51–90 px                             |
| 390 px | no overflow | every family overflowed                                       |
| 412 px | no overflow | every family overflowed, including `/about` (Wave 138's case) |

Normal text never overflowed. The defect is entirely one of enlarged text.

---

## 2. Root cause: five, not one

Measured by walking the rendered tree for boxes past the viewport, for elements whose content
exceeds their own width, and — where neither showed it — by hiding elements one at a time until the
overflow disappeared.

1. **The site header row could not wrap.** The wordmark and the Menu control sat in a row with no
   `flex-wrap`; at 200% text the Menu control ended past the viewport.
2. **The ecosystem bar's two groups could not wrap.** The identity ("HELPERG · Ecosystem") and
   the controls ("Interesting tools", "All products") were each wider than the bar at 320 px.
   The controls group was introduced by Wave 137.
3. **Single-column grids sized themselves to their longest word.** Twenty-two responsive grids
   declared columns only from the `sm:` breakpoint up, so on a phone each had one implicit `auto`
   column whose minimum width is the widest unbreakable word inside it — "Investigations",
   "Understanding" — at double size.
4. **Long single words could not break.** "JusticeCenterID" in a page heading, a German statute's
   name in a citation, a Finnish institution's one-word name.
5. **Flex items could not shrink below their longest word:** the current-page crumb in the
   breadcrumb, the citation list in the glossary, and the destination links on
   `/interesting-tools`.

---

## 3. The fix, at each owner

| Cause                        | Owner                    | Change                                                          |
| ---------------------------- | ------------------------ | --------------------------------------------------------------- |
| Header row                   | `SiteHeader`             | `flex-wrap`; the wordmark link may shrink (`min-w-0`)           |
| Wordmark wider than a column | `Wordmark`               | `wrap-anywhere`, so the one word may break when it cannot fit   |
| Ecosystem bar groups         | `EcosystemBar`           | both groups `flex-wrap` and `min-w-0`                           |
| Single-column grids          | twelve files, 22 grids   | an explicit `grid-cols-1` base: one column that may shrink      |
| Long words                   | base typography (`body`) | `overflow-wrap: break-word`, inherited, active only when needed |
| Breadcrumb                   | `Breadcrumbs`            | crumbs and the current page's name may shrink                   |
| Glossary citations           | glossary page            | the citation list may shrink                                    |
| Directory links              | `ToolCard`               | each link item may shrink                                       |

Nothing was hidden, clipped or made smaller: no document-level `overflow-x: hidden`, no reduced
text, no removed or off-screen control. Every control keeps its accessible name; wrapping engages
only when a row no longer fits, so ordinary rendering is unchanged at every breakpoint.

---

## 4. Measured result

- **Every route:** all 756 sitemap routes, at 320 px and at 412 px with 200% text — zero overflow.
- **The six families** (home, `/about`, `/interesting-tools`, a country dossier, a country module,
  a comparison) at 320, 375, 390 and 412 px, normal and 200% text — zero overflow.
- **At 320 px with 200% text:** the wordmark, "Interesting tools", "All products" and "Menu" are
  all inside the viewport and none overlaps another; the Menu control shows a focus outline,
  opens and closes by keyboard, and returns focus; the ecosystem drawer opens and closes without
  overflow; the sticky chrome stays at the top and does not cover the page heading.
- **Payload:** CSS +122 bytes (30,527 → 30,649). No JavaScript from the fix.

`e2e/mobile-reflow.spec.ts` holds these checks on both Playwright projects. Run against a build
of the code before this wave, 27 of its 28 checks failed — every overflow check, the control
overlap check, the menu check and the drawer check; only the sticky-chrome check passed, which
was never broken.

---

## 5. JusticeCenterID's own ecosystem record

The registry still described the current site as `unverified`, a reason that was true when the
domain did not resolve before launch. On 2026-10-10 the canonical origin answered HTTP 200 and
served its own title, "JusticeCenterID — Understanding Justice Worldwide". The record is now
`content-confirmed` with that title. Its URL still comes only from `SITE.origin`, it is still the
current site, and no ecosystem surface links to it. Recording the title adds 76 bytes to the
client chunk the drawer already imports the registry into.
