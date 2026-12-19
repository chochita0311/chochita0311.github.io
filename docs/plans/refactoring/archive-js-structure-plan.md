# Archive JS Structure Refactor Plan

**May 3, 2026 status.** The landing and search modules moved to their domain folders, and the archive controller delegated list rendering, view controls and tag handling. The plan records this as partial structural alignment and leaves deeper detail-route extraction as a possible later slice. [Controller split record](logs/2026-05-03_note-archive-controller-split-batch.md) · [Current runtime ownership](../../policies/project/architecture.md#javascript-ownership)

**December 10, 2026 follow-up.** The Notes index, rail and Home shell changes passed local verification. GitHub Pages delivery of the new modules and Safari and Firefox runtime checks remain open. [Notes shell and Home checkpoint](#december-10-2026-notes-shell-and-home-checkpoint)

**December 19, 2026 follow-up.** The [Notes search work](notes-search-plan.md) separated word lookup from ranking. The [local comparison](logs/2026-12-19_notes-search-merge-check.md) covers search behavior and response time.

## Purpose

Prepare the note archive runtime for continued growth by splitting the note browse/read controller into clearer ownership boundaries before the current orchestrator becomes too risky to extend.

## Refactor Type

- Primary type: Structural
- Secondary type: Interface
- Behavior target: Preserve current archive, landing, search, and detail behavior while introducing clearer JavaScript boundaries.

## Scope

- In scope:
  - JavaScript runtime structure for the archive entry page
  - Clearer ownership boundaries between landing lifecycle, archive orchestration, search control, and list/detail rendering
  - Script loading order updates needed to support new split files
  - Minimal documentation for the refactor track
- Initial verified targets:
  - `assets/js/note/archive-controller.js`
  - `index.html`
  - Any newly added archive runtime files under `assets/js/`
- Out of scope for this track:
  - Full behavioral redesign of landing, search, or list/detail flows
  - Replacing the static multi-script model with bundling or framework modules
  - CSS restructuring beyond what is required to keep runtime ownership clear

## Non-Goals

- Do not introduce a build step.
- Do not migrate the site to ESM-only loading if that complicates GitHub Pages compatibility.
- Do not change search semantics, route semantics, or landing rules as part of the structural split.
- Do not mix route-flash fixes from `prd-0008` into this track unless a split requires a tiny compatibility adjustment.

## Invariants

- Keep GitHub Pages compatible static delivery.
- Preserve current URL handling for root landing, canonical archive paths, grid/list view, and note detail.
- Preserve current landing behavior on desktop and bypass behavior on non-root or narrow widths.
- Preserve current topbar search behavior and landing search behavior.
- Preserve existing script-to-script global contracts such as `window.NoteDetailRenderer` and `window.IndexNoteDetail`.

## Planned Work

## Phase 1: Extract Landing Lifecycle

- Goal: Move landing-specific runtime logic out of the note archive controller into a dedicated archive landing module.
- Why this grouping: The landing logic is the clearest bounded slice and already has strong DOM and lifecycle cohesion.
- Guardrails:
  - Preserve the current landing DOM contract in `index.html`.
  - Keep the API small and explicit rather than moving unrelated archive logic into the new file.
  - Do not change landing visuals or route behavior intentionally.
- Targets:
  - `assets/js/note/archive-controller.js`
  - New `assets/js/main-landing.js`
  - `index.html`
- Validation:
  - `node --check` passes for touched JS files.
  - Desktop root still shows landing.
  - `/archive/` still bypasses landing.
  - Landing search controls still function.
- Exit gate:
  - Landing lifecycle code is no longer defined inline in the note archive controller, and the archive orchestrator depends on a clear landing API instead.
- Status:
  - Completed on 2026-04-19 through `assets/js/main-landing.js`.

## Phase 2: Split Search Orchestration

- Goal: Separate shared archive search orchestration from general archive page rendering.
- Why this grouping: Search behavior spans topbar and landing entry and should become independently maintainable after landing extraction.
- Guardrails:
  - Keep one canonical search logic path.
  - Avoid duplicating topbar and landing search implementations.
  - Preserve current debounce and manual-submit behaviors.
- Targets:
  - `assets/js/note/archive-controller.js`
  - New `assets/js/note/search.js`
- Validation:
  - Search still works from topbar and landing.
  - Route updates and search results remain unchanged.
- Exit gate:
  - Search control and search execution no longer live in the main archive orchestration file.
- Status:
  - Completed on 2026-04-19 through the search module, later moved to `assets/js/note/search.js`.

## Phase 3: Split Archive Routing And Rendering

- Goal: Reduce `assets/js/note/archive-controller.js` to a thin entry orchestrator with rendering and route-state concerns moved behind clearer file boundaries.
- Why this grouping: Rendering and route orchestration are the remaining heavy responsibilities once landing and search are separated.
- Guardrails:
  - Preserve current state model unless an explicit child track approves a change.
  - Keep rendering ownership understandable: list, detail handoff, pagination, and location sync should have explicit homes.
  - Avoid creating several new opaque files without clear purpose.
- Targets:
  - `assets/js/note/archive-controller.js`
  - `assets/js/note/list-renderer.js`
  - `assets/js/note/view-controls.js`
  - `assets/js/note/popular-tags.js`
- Validation:
  - List view, grid view, detail view, pagination, and category navigation still work.
  - Browser smoke checks cover representative archive flows.
- Exit gate:
  - `assets/js/note/archive-controller.js` acts mainly as boot/orchestration glue rather than the main implementation home for every note browse/read concern.
- Status:
  - Partial structural alignment completed on 2026-05-03 through the broader runtime-domain move.
  - The already split landing and search modules were moved to `assets/js/landing/main.js` and `assets/js/note/search.js`.
  - The former `assets/js/archive/content.js` moved to `assets/js/note/archive-controller.js` so archive-wide routing can stay separate from note-specific browse/search behavior.
  - Additional Phase 3 split completed on 2026-05-03:
    - `assets/js/note/list-renderer.js` owns note card markup, empty-state markup, and list page rendering.
    - `assets/js/note/view-controls.js` owns view mode, page-size, mobile list fallback, and pagination controls.
    - `assets/js/note/popular-tags.js` owns repeated-tag counting, tag chip rendering, and tag-filter click behavior.
  - `assets/js/note/archive-controller.js` now remains the state/data/location orchestration owner; deeper detail-route extraction can continue as a later smaller slice.

## Validation Gates

- `node --check` passes for every touched JS file in each phase.
- Script load order remains valid in `index.html`.
- Representative runtime smoke checks cover:
  - root landing
  - archive bypass
  - topbar search
  - landing search
  - category navigation
  - note detail open
- Documentation stays aligned with structural ownership changes when a new boundary becomes durable.

## Intentional Deltas

- Introduce dedicated archive runtime modules before the page logic grows further.
- Prefer explicit global APIs between static scripts over one continually expanding monolith.

## Risks / Open Questions

- Because the app is still plain browser scripts, poor API boundaries could replace one monolith with several tightly coupled files if the split is careless.
- Future phases should decide whether shared archive state also needs a dedicated owner module or whether orchestration can remain centralized.
- If route-flash work lands in parallel later, module boundaries may need minor follow-up adjustment.

## Exit Goal

The archive page runtime has clear growth-oriented JavaScript boundaries, starting with landing lifecycle extraction, while current behavior remains stable and GitHub Pages compatibility stays intact.

## December 10, 2026 Notes Shell and Home Checkpoint

The follow-up clarified ownership of Notes index rules, the rail, Home film controls and recent writing within the static site. The baseline was `d509eeb15ffea1d16297793be68c76f2be4eb357`. The path, mode and content manifest for the 19,567 tracked or nonignored untracked files verified before documentation closeout had SHA-256 `b3f0dada401c0105827bce3e508859da9d5450cb3c6e3b7924562c5d83cab78d`. The comparison covered changes from the original baseline and from the tree before the final repair. [Current ownership](../../policies/project/architecture.md#javascript-ownership)

### Decisions and repairs

- Keep classic script entry points for Notes and previously cached HTML. A failed module dependency had blocked Notes startup in an intermediate version. Keep Home recent writing as an optional native module and start it from `DOMContentLoaded`. Holding the earlier module graph, or holding the original deferred Home script, delayed the appearance button's pressed state and reproduced the drawer closing when document initialization finished. The film control and common shell can now finish while the recent writing import waits. The decision used MDN's script timing explanation and the script priority and conditional dependency guides in the Modern Web Guidance snapshot at `c32745e1`. [DOMContentLoaded](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event)
- Share the Notes index request and comparison rules. An initial attempt to pin the first request meant a delayed Home module could miss a successful menu retry. The final module reads the current retryable cache. The shared comparisons keep the existing distinction between browse index grouping and date-first list order. [Index rules](../../../assets/js/note/index-data.mjs) · [Dates and fallbacks](../../policies/archive/note/note-data-contract.md#frontmatter-contract) · [Published orders](../../policies/archive/note/note-data-contract.md#generated-data-contract)
- Add a shell-only generation command to keep film and rail edits separate from article and index writes. The intermediate full build assumed the shell directories already existed. Preparing them before writing Notes restored generation from a `NOTES/`-only output directory and caught blocked or unwritable parents. A later audit reproduced an actual shell file replacement denial that left changed HTML beside the old indexes. Complete shell publication and cleanup before updating the Notes outputs. [Generation order](../../policies/project/architecture.md#generated-runtime-data)
- Extend default lint from the template and Notes entrance to the generated pages and declared redirects. A generated Spring article with `defer` removed had passed lint and the URL check, then run the controller before `ArchiveTaxonomy` existed. Further checks reproduced missing and retargeted aliases, a script tag counted inside iframe fallback text, and a non-executable redirect script type that the checker missed when written as uppercase `TYPE`. For redirects, the checker compares the link, canonical URL, inline script and JavaScript-disabled fallback to the destination declared in frontmatter. It uses browser attribute semantics and accepts a decomposed directory name on macOS when its canonical NFC file path opens. Unmanaged companion HTML stays outside the generated-page contract. [Published shell check](../../../scripts/check-note-shell.mjs) · [HTML parsing rules](https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inbody)

### Verification

- **Change cost.** In isolated edits, changing film controls rewrote only the classic Home script and changing rail presentation rewrote only the classic Sidebar. Temporarily giving creation date priority changed the two classic index and rail entry scripts, seven Notes HTML files and browse index order, including the relative order of Spring articles 31 and 77. Search postings and sitemap bytes stayed the same. The search index's `generatedAt` refreshed. The date-priority experiment was confined to the fixture.
- **Regeneration.** The 98 articles, nine category and collection lists, and Notes entrance matched the baseline byte for byte in the working tree, as did both indexes and the sitemap. Full generation from a directory containing only `NOTES/` matched the baseline outputs apart from the search index's fresh `generatedAt`. Shell-only generation wrote three classic scripts and preserved the contents and modification times of all 111 protected outputs. A second run replaced zero scripts.
- **Shell replacement failures.** In an isolated macOS copy with writable parent directories, denying the bootstrap, Sidebar and classic Home renames in turn left Notes HTML, indexes and sitemap unchanged in both bytes and modification times. The three tests left zero, one and two earlier shell replacements in place, respectively. Temporary siblings were removed. Clearing the denial and retrying reached the clean-build result apart from `generatedAt`. The earlier ordering had changed or removed five fixture HTML files while both indexes and the sitemap kept their old contents. Later failures during Notes publication still have the generator's per-file effects.
- **Local runtime.** Chrome 156 at 390 pixels reproduced the baseline drawer closing after release of a held `landing/main.js`. With the new Home entry, Library and focus survived both a delayed module success and a module HTTP 503. Film play and pause worked during the hold. Current Home and older HTML with latest assets showed three recent articles and the Notes menu with one successful browse-index request. After an initial browse-index HTTP 503 or malformed JSON, a successful desktop menu retry also supplied the delayed recent writing module, with two requests total. An immediate mobile browse-index 503 produced two requests and recovered recent writing while collections stayed empty. The mobile Library trigger opens the drawer, and the desktop menu action initiates the tested retry. Delaying the baseline classic script reproduced that partial recovery too.
- **Notes and shared shell.** The Chrome comparison covered Home, About, Archive, direct Notes entry and Design. Search, tag and grid state survived the reader round trip, with focus restored to the initiating row. A failed Markdown request returned HTTP 503 and the reader's Try again loaded the note. The newer of two article requests kept the view and saved note after the older response arrived. Direct entry retained the article's static body and canonical URL after an index failure. Spring 31 and 77 had the same previous and next links as their static HTML, in the sequence 71, 31, 77, 80. A generated alias passed query and fragment to the canonical navigation, after which the reader applied its existing direct-entry URL normalization. Design rendered the Switch view and retained Library focus behavior.
- **Checks and review.** The required lint, shell, Notes URL, link, table and code checks, icon and Design checks, and `git diff --check` passed. Failure controls covered stale generated scripts, missing `defer`, undefined references in emitted JavaScript, and eleven published-HTML faults including wrong script URLs or order, stale or missing generated pages, and malformed redirects. The current corpus contains no declared aliases. The valid alias, uppercase attribute spelling, decomposed directory and unmanaged companion page checks used isolated fixtures. Independent source reviewers inspected runtime, publication and checker paths. Their findings were compared with direct browser and filesystem reproductions before corrective review. The code checks and isolated generation and rename-denial checks were rerun during closeout.

### Open verification

- The pre-push public Pages check returned HTTP 200 with baseline bytes for Home and the classic `landing/main.js`. The candidate `recent-notes.mjs` and `index-data.mjs` returned HTTP 404. Once Pages serves the new revision, compare the served files to it, confirm JavaScript MIME types and exercise Home in the browser.
- Safari and Firefox runtime checks remain open. Local verification detected Safari 27.2. The Chrome results apply to the paths and failures above.

## Original Handoff After Phase 1

- After Phase 1, continue with search and route/render splits only if the new boundaries remain meaningfully separate and do not reintroduce opaque cross-file coupling.
