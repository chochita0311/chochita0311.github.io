# PRD-0011 · Faster Design archive entry and specimen loading

| ID | Status | Owner | Created and updated |
| --- | --- | --- | --- |
| `prd-0011` | `approved` | Site owner (`human`) | 2026-12-03 |

**Approved scope and progress.** The owner approved improving the path from first Design entry to interacting with the selected item while preserving usability. The December 3 implementation was verified and deployed to GitHub Pages as `eed82747`. Follow-up candidates by page and numerical targets remain proposals. Final feature acceptance awaits owner review. [Approved feature](../feature/feat-0032-design-entry-and-specimen-loading.md) · [Run](../run/run-20261203-01-design-entry-loading.md) · [Measurements and coverage](../evaluation/eval-0032-functional-design-entry-loading.md)

## Request and product goal

A user reported that the Design page and individual items opened more slowly on GitHub Pages than locally. Visitors should be able to browse immediately on arrival, recognize the component they selected and use its live example. This applies to first visits from a shared link and to visitors already browsing the list. [Public Design archive](https://chochita0311.github.io/archive/design/)

**The initial comparison found long waits on first entry and direct links.** Opening a new Switch shared link took 5.25 s on deployed desktop and 16.67 s on simulated mobile before the example was ready. Reopening a previously viewed Switch in the same tab took 0.10 s and 0.18 s respectively. Check the effect of shared resources and time to first use across site Home, Notes lists, search and reading as well.

## Deployed baseline

These are medians of 3 runs per route on 2026-12-03 in Chrome 156. Desktop compared a local static HTTP server with the public HTTPS site on the same device at 1440×900 without connection throttling. Mobile emulation used the public site at 390×844, 1.6 Mbps down, 0.75 Mbps up, 120 ms latency and 4× CPU slowdown. Each journey started in light mode with an empty browser cache. The CDN was in its production state. Reopening retained the same document’s cache.

| Action → endpoint | Local desktop | Public desktop | Public simulated mobile |
| --- | ---: | ---: | ---: |
| Open Design → title and navigation links visible | 0.09 s | 3.16 s | 10.78 s |
| Open shared Switch link → detail title and default example area visible | — | 3.88 s | 12.29 s |
| Open the same shared link → default Switch usable | — | 5.25 s | 16.67 s |
| Click Switch on Design home → usable | 0.15 s | 0.51 s | 1.06 s |
| Same click → default source readable and copyable | 0.12 s | 0.78 s | 1.61 s |
| Change Switch from Demo to Description → new example visible and ready | 0.12 s | 0.23 s | 0.48 s |
| Return through home and reopen the same Switch → usable | 0.10 s | 0.10 s | 0.18 s |

Display times approximate a paint opportunity using successive animation frames after the title, link or control appeared. Live examples required both the selected frame’s ready signal and actual content. Home clicks waited for the Switch sample and fonts to be ready. The test toggled Switch on and off in the open detail. Example changes varied from 0.23 to 1.90 s across 3 desktop runs. A dash indicates no measurement. Field distributions, physical mobile devices and Safari require separate evaluation.

### Other pages

| Public desktop route | Endpoint and median |
| --- | --- |
| Components → Accordion → browser Back | Topic link **3.45 s** after direct Components entry. After the card click, detail title **0.63 s** and example ready **1.93 s**. List visible **0.05 s** after Back. |
| Open Design home → Typefaces → All items | Typeface names and links **0.06 s**, first card’s sample element **0.18 s**. Of 24 cards, 9 were visible. Two data bundles for the current page totaled about 171 KB compressed. The next All items page and the results for `switch` each appeared in **0.05 s**. |
| Direct color, Studio and Storybook links | Indigo copy control **3.60 s**, Studio Press button editable preview document set up and inspector visible **3.74 s**, first Astryx Storybook collection link **4.19 s**. |
| Direct Home and Notes entry | Design link on Home **0.73 s**, first note link on `/archive/` **1.33 s**, first note link on `/archive/note/` **0.92 s**, title and body on `/archive/note/?id=1` **1.48 s**. |

## Sources of delay in the earlier deployment

At revision `f566b9d9`, `archive/design/index.html` line 161 loaded the full index. In `archive/design/elements/library/catalog.js`, lines 273 and 737 requested per-card data and all detail providers respectively. Font declarations were in `assets/css/tokens.css` lines 15 and 21. Links below point to current file locations. Read the earlier content with `git show f566b9d9:<path>`.

1. **The title and navigation waited for the full catalog.** The Design body was initially empty. Before populating home, the browser fetched an index of 8,606 items and built the search data. Adding 33 Studio entries gave a displayed count of 8,639. The index was 3.81 MB uncompressed and about 471 KB in the deployed response body. On desktop, first content painted at 0.43 s and index receipt finished at 3.11 s. Simulated mobile took 0.60 s and 10.63 s respectively. The title and links followed shortly afterward. [Design entry](../../../archive/design/index.html) · [Catalog index](../../../archive/design/elements/library/index.js) · [List and search initialization](../../../archive/design/elements/library/catalog.js)
2. **Switch details waited for five providers.** The default example used shadcn. First visits fetched shadcn, Astryx, Base UI, Radix Primitives and Radix Themes before drawing the detail. The same tab reused loaded bundles. The first home click fetched about 114 KB across the five compressed responses. On direct entry the default example loaded another 69 resources inside the frame alone, roughly 374 KB of response bodies. After detail display the source reader loaded the file list and selected file bundle. [Detail and source selection](../../../archive/design/elements/library/catalog.js) · [Preview and readiness](../../../archive/design/elements/library/preview.js)
3. **Lists had different loading behavior.** Components already used posters and controlled playback for on-screen specimens. Standard preview lists requested a detail bundle per card on the current page. Search input redrew results. Storybook fetched its data on entry. Shared font responses measured 2.06 MB for Pretendard and 1.15 MB for Material Symbols. Their effect on content display required a separate comparison. [Cards and pagination](../../../archive/design/elements/library/catalog.js) · [Playback scope](../../../archive/design/elements/library/gallery.js) · [Search and Studio](../../../archive/design/elements/app.js) · [Fonts](../../../assets/css/tokens.css)

## Candidates and scope by page

The priorities and targets below are proposals for owner review. Pages that share data can have different completion points depending on the visitor’s first action.

| Priority and surface | First visitor task | Proposed approach |
| --- | --- | --- |
| 1 · Design home `/archive/design/`, `#/` | Read the title and choose a category or search | Start navigation with the names, counts and links needed for the first view. Prepare the full search index, palette tools and live home samples as needed. Give the first search its own timing target. |
| 1 · Individual item `#/asset/…`, direct link | Confirm name and source and use the specified example | Load the selected provider first. Compare ways to deliver the example’s code and styles with fewer requests. Prepare other providers and source reading independently. Use copy or download as the endpoint for colors and icons, and body text or the original link for guides and external references. |
| 1 · Change example, provider or source file | See the pending selection alongside the current example, then compare the next example and code | Identify the new selection while retaining the previous view. Replace the frame when ready. Prevent late responses from overriding newer selections. Copy and download the currently selected file. |
| 2 · All items, categories, topics, providers, search, filters, pagination and Saved | Open the first result and move to another or return to the original card | Show result names and links first. Prepare visible cards’ previews and type samples first. Omit live frames in name lists. Preserve play and pause choices and keep late results from replacing the latest query. |
| 2 · Motion, charts, blocks and templates | Identify a working specimen and open it for use | Start browsing with existing posters or descriptions and prioritize the selected specimen’s code and media. Show direct links immediately for source-only entries. |
| 2 · Studio `#/studio`, `#/s/…` | Use a specimen, then open Anatomy, Code and export, and Source | Prioritize the current example’s runnable HTML. Preserve inspection, HTML editing, standalone opening of the original example and export. |
| 2 · Palettes and tools, Storybook, Source notes and coverage | Copy a color, open a converter, read reference lists and content | Prioritize the data each view needs. Load converters and generators when opened and access external sites when the original source is selected. |
| Shared · Site Home and Notes lists, search and articles | Enter both libraries before the film loads and read the first note, search result or article | Show entry links independently of Home video and recent writing. Separate waits for the list, search index and selected Markdown. Compare font delivery by character range and limiting icon delivery to used symbols. |

## Proposed acceptance criteria

Measure five runs per route before and after under matched deployment conditions. Record the median and 75th percentile, the fourth of five sorted samples. The targets below apply to the **75th percentile**. Begin each first visit with an empty browser cache. For clicks and repeat visits, reproduce the starting view and cache state above. Compare releases using the same Chrome version, device, theme, viewport and network conditions.

| Interval | Proposed desktop maximum | Proposed simulated mobile maximum |
| --- | ---: | ---: |
| Direct Design home, collection or reference list → title and working links, or Indigo detail → color copy available | 1.5 s | 2.5 s |
| Select an item or example in the current view → selection shown or pending state with target name | 0.10 s | 0.20 s |
| First Switch or Accordion shared-link visit → use the specified default example | 2.5 s | 4.0 s |
| First Switch or Accordion selection from the open list or home → use example | 0.7 s | 1.0 s |
| Change example within a provider or reopen in the same tab → use selected example | 0.35 s | 0.60 s |
| Select a source file within detail → read and copy that code | 0.5 s | 1.0 s |
| Submit the first search just after entering home → openable result | 0.8 s | 1.5 s |
| Search, filter, paginate or go Back with data ready → correct results and focus | 0.20 s | 0.30 s |

- **Locate savings.** Record first response, item names and links, usable example or body, and when the selected source can be copied. Record request counts, compressed response bytes and cache hits separately for the parent page and frame. Check a multi-provider component, single-provider item, Studio example and source-only reference. The selected component’s default example must work while other providers and source files are delayed. Distinguish a pending search index from zero results.
- **Check selection and return.** Preserve the item, provider and example in shared URLs, default selection and guidance for invalid examples, older atlas and elements links, bookmarks, and filter, page, scroll and focus restoration on Back and Forward. After rapid A → B selection, B’s title, example and source must agree. If B fails, show local status and a recovery path while keeping other navigation usable.
- **Check shared pages.** Cover both themes, the narrow Library drawer, keyboard, reduced motion, Korean, English and icons. For Home entry links, the first row in each Notes list, first search result and article body, the proposed maximum increase is the greater of `100 ms` and `10%` of the baseline 75th percentile. Measure search before the change if a baseline is missing.

## Constraints and decisions for review

The release target is static HTML, CSS and JavaScript on GitHub Pages. Preserve access to the entire catalog, isolation of live examples, original code and licenses, locally saved bookmarks and theme. Changes to Form Archive indexes and examples must be reproducible on the next import through their source generator or this repository’s importer. This site owns the entry HTML and shared shell. Hosting changes, new servers, visual redesign and content removal are out of scope. [Catalog ownership and paths](../../policies/project/architecture.md#design-collection-runtime) · [Importer](../../../scripts/import-design-catalog.mjs) · [Site design rules](../../policies/design/design-constitution.md)

Use the proposed times as benchmarks. Public before-and-after measurements covered simulated mobile first visits to Design home, Switch and Accordion. Other deployed page comparisons and physical-device latency remain open. [Coverage and results](../evaluation/eval-0032-functional-design-entry-loading.md#verification-limits)

## Evidence and change history

- Representative journeys open the same Switch from home and directly in a new tab, or open Accordion from Components and return. [Direct Switch link](https://chochita0311.github.io/archive/design/#/asset/component-switch) · [Switch Description](https://chochita0311.github.io/archive/design/#/asset/component-switch?impl=shadcn%2Fbase&example=switch-description) · [Components](https://chochita0311.github.io/archive/design/#/browse/component)
- 2026-12-03 draft. Earlier deployment checks covered 46 Design directory locations in both themes and selected specimen behavior. This baseline sampled the journeys in the tables. Six deployed files matched content hashes at `f566b9d9` — the Design entry HTML, index, catalog router, app, frame loader and shared specimen runtime. [Earlier deployment check](../design/design-plan.md#library-pair-adoption) · [Shared link restoration](../../../assets/js/design/archive-controller.js) · [Notes search behavior](../../policies/archive/note/archive-search-contract.md)
- 2026-12-03 implemented the first-visit and specimen-opening changes and deployed `eed82747` to GitHub Pages. See the [evaluation](../evaluation/eval-0032-functional-design-entry-loading.md) for local comparisons by page and simulated mobile first visits to the public site.
