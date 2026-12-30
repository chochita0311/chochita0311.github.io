# Project Architecture

## Purpose

- Map the runtime file ownership for the static GitHub Pages app.
- Keep package boundaries clear as notes, search, reading, and design surfaces grow.
- Route durable structure decisions to the owning policy docs instead of repeating them in plans.

## Runtime Entry Shells

- The site is a static web app built with HTML, CSS, and JavaScript.
- The [Home template](../../../scripts/templates/home.html) supplies `index.html` with Notes and Design entrances, search and recent writing. Its shared navigation links to About.
- The [About template](../../../scripts/templates/about.html) owns the English author profile and its page metadata at `/about/`. It shares the site's appearance, primary navigation, Library drawer and Notes search.
- The [Privacy template](../../../scripts/templates/privacy.html) supplies a static notice with controls for this browser’s analytics preference. It uses the same header and reading measure. This utility page is marked `noindex` and excluded from the content sitemap and page-view observer.
- The [Notes template](../../../scripts/templates/notes.html) supplies both generated entrances, the canonical archive at `archive/index.html` and Notes at `archive/note/index.html`. They share the first page of notes, category links for static browsing and the same reader controls. Each category, collection and article has its own HTML, canonical URL and Open Graph URL. The [note data contract](../archive/note/note-data-contract.md#runtime-use) describes how the reader handles incoming URLs.
- `archive/design/index.html` owns the `Design` collection archive surface at `/archive/design/`.
- The [Pages workflow](developer-guide.md#github-pages) publishes the built site and the original Markdown listed in the browse index. The reader fetches each note at its `NOTES/` path.
- The published shell no longer depends on Tailwind runtime output.

## Media sources

Keep originals in [sources/](../../../sources/) and the versions the site loads in [assets/](../../../assets/). Both directories are tracked in this public repository. The [Pages package](developer-guide.md#github-pages) excludes `sources/`. The build does not convert media, so update the served files explicitly when replacing an original.

- The [original mark](../../../sources/favicon.svg) embeds a PNG. The [served mark](../../../assets/cheetah-mark.svg) retains the 256-pixel photograph, circular crop and geometry with a quality-88 JPEG inside. Entry pages use it as the browser icon and a 25-pixel header mark.
- The Home film uses a [1280 × 720 web copy](../../../assets/home-nebula.mp4) of the [1920 × 1080 original](../../../sources/landing-entry-main.mp4). Its [poster](../../../assets/home-nebula.jpg) appears before playback. The [sharing image](../../../assets/og-cheetah.jpg) supplies link previews.

## Generated Runtime Data

The [generated pages and data](../archive/note/note-maintenance-workflow.md#generated-outputs) live at their public paths after a build and stay outside Git. The full directory, counts and tags are available before the first browse request returns. Building a fresh checkout requires only the tracked sources and locked development dependencies. Git still tracks the imported Design catalog and the three classic scripts below, which have no per-note content.

- `scripts/generate-archives-index.mjs` builds the browse and search indexes and invokes `scripts/generate-note-pages.mjs` to render each Markdown article using the Notes shell and reader renderer. The [Home generator](../../../scripts/generate-home.mjs) renders the directory once from the browse records. The About and Privacy templates reuse both menus. The Notes shell uses the desktop menu. Both generators use LinkeDOM.
- The Notes generator and browser share the comparison functions in `assets/js/note/index-data.mjs`. The [note data contract](../archive/note/note-data-contract.md#generated-data-contract) defines the browse index, article navigation and list orders. Generation and shell validation share `scripts/note-metadata.mjs` for frontmatter and the former article URLs declared in `aliases`.
- `scripts/generate-note-shell.mjs` writes the classic `assets/js/note/index-bootstrap.js` for Notes, Design and cached pages. It keeps a fallback index with the rail in `assets/js/shell/sidebar.js` and writes `assets/js/landing/main.js` for cached Home HTML. The Sidebar and legacy Home scripts keep the public URLs used by older HTML.
- Full Notes generation publishes the shell replacements before writing Notes HTML, Home or either index. A shell replacement failure stops the sitemap command and can leave earlier shell replacements in place. Rerunning the generator skips shell files whose contents already match. [Generation and verification commands](developer-guide.md#verification)
- `assets/generated/archives-index.json` is the generated runtime archive index derived from `NOTES/`.
- Analytics routes in `assets/generated/analytics-routes.json` map article URLs and aliases to stable positive IDs. Other eligible public pages have a null ID. `generate-note-pages.mjs` builds the map from current and former article paths. It retains both parent listings for historical visitors without regenerating retired HTML or sitemap entries. `generate-archives-index.mjs` writes the JSON. The build has no access to reporting credentials or counts. The [private job](developer-guide.md#analytics-totals) uses this map to query the production stream.
- `assets/generated/archives-search-index.json` is the generated reverse search index derived from Markdown title, tags, and body content.
- `sitemap.xml` is the generated crawl-discovery file. [URL and modification date rules](../archive/note/note-maintenance-workflow.md#generated-outputs)
- `robots.txt` is the crawl-entry file that keeps the published sitemap location discoverable to search crawlers.
- Future browse, search, tag, and bookmark flows should consume generated note data rather than hand-maintained UI-only data.

## JavaScript Ownership

- Routing:
  - `assets/js/archive/route.js` owns canonical archive path parsing and URL generation for the browser, generated articles and sitemap. Its browser helper checks the public path against the declared `og:url` and the visible reader or list.
- Shell:
  - `assets/js/shell/bootstrap.js` chooses the active appearance before paint and synchronizes explicit choices across tabs. Home, About, Privacy and Notes mark the selected button as soon as the header is parsed. Their static menus bind before the icon and rail scripts. The bootstrap remembers the last early menu activation until the control binds. Another click or key press cancels it.
  - `assets/js/shell/notes-rail.mjs` builds the Notes rail during generation, binds the existing branches in the browser, and coordinates category previews with the disclosure buttons. Visiting a new scope or successfully opening a different note reveals its category. Exploring another branch preserves the current selection.
  - `assets/js/shell/topbar.js` renders the Notes menu and collection links in the Library drawer. The generator includes the desktop menu in Home, Notes, About and Privacy. It also fills the mobile links in Home, About and Privacy. Notes moves its existing rail into the drawer. Design and older pages can still load the directory at runtime.
  - `assets/js/shell/library.js` places the current section’s directory in the mobile Library dialog and manages the compact search control. It passes the verified entry path, page type and start time to Privacy. If the currently valid grant was in force at entry, a slow import can count both the initial page and a different current article. It does not retain intermediate transitions while the import is pending.
  - The [analytics totals module](../../../assets/js/shell/analytics-totals.mjs) on production Home and Notes (including the `/archive/` entry) calls one fixed Apps Script endpoint per top-level document, independently of navigation and analytics consent. The public call omits credentials, referrer, article path and search terms. Google receives connection information even if analytics is off. The result is `null` or an object with inclusive Korea dates `from` and `through`, cumulative `visitors` and a `views` map keyed by article ID. The static generator and mounted reader set `data-note-id`. The module reapplies counts after committed openings and list replacements. It never loads the Google tag or requests a private report.
  - On top-level published and loopback pages, the shell imports [Privacy](../../../assets/js/shell/privacy.mjs). Home, Notes, About and Privacy link the prompt stylesheet in the head. Other pages request it when the prompt mounts. The measured prompt shortens the Notes rail without moving the popular tags. If the entry script or module fails on the settings page, the reserved controls area offers a reload. Choice handling does not depend on a stylesheet load event. The prompt stays available until a choice is saved. Only Home keeps a permanent settings link. Local storage holds the answer and selection time in `chocheetah:analytics:v1` on the published site and `chocheetah:analytics-preview:v1` on loopback. Either answer expires after 180 days. Browsing never extends it. Missing, malformed, expired and unreadable choices grant no permission. The controller synchronizes tabs and rechecks permission on navigation, page restoration, return to a visible tab and delivery. It also checks before handling automatic clicks and scrolls. A different grant ends the previous queue even if two cross-tab changes arrive together. As soon as it detects expiry, withdrawal or unreadable storage, it stops observation and measurement even if the timer or storage event is late.
  - `assets/js/shell/handoff.js` leaves links native until a Notes controller accepts the route, resets the Design index when reselected and leaves cross-document navigation to the browser.
  - The [page-view observer](../../../assets/js/shell/page-views.mjs) uses the verified visible route. The Notes controller emits `archive:page-shown` without a payload after committing a route or reconciling a cancelled history traversal. If Allow occurs while the address and the displayed page disagree, the first verified display counts once, including a list or a return to the still-mounted article. A new document, restored page or newly opened article qualifies once. Returning to a list ends the current article and updates the context of automatic events without adding another view. A grant from another tab applies to future openings only.
  - The [Google tag](../../../assets/js/shell/google-tag.mjs) loads after permission on an eligible opening on `https://chochita0311.github.io`. Manual views and automatic events use the public URL and path, with an empty referrer. The tag rechecks consent before delivering queued views. Withdrawal or expiry disables measurement, discards the queue and expires the site's prefixed analytics cookies. The Privacy page can clear cookies without loading the external script.
  - The [local simulation](developer-guide.md#local-analytics-preview) reuses the opening rules with a loopback guard. The browser emits a transient event without storing views, loading a tag or sending requests.
  - Only the [isolated test server](developer-guide.md#isolated-google-tag-check) supplies a [test adapter](../../../scripts/ga4-probe.mjs) to the same consent and navigation code. The normal site and preview have no import of that adapter.
- Landing:
  - The generator calls `showRecentNotes` from `assets/js/landing/recent-notes.mjs` to write the first three links in browse order. The links work without JavaScript. Cached Home documents can still import the module.
  - `assets/js/landing/film.js` manages muted [film playback](#media-sources), visibility, reduced motion and the pause control. The home search submits a GET request to Notes with the query in the URL.
- Notes:
  - `assets/js/note/index-data.mjs` owns the indexed records' normalization, sorting, grouping, labels and page-local request cache. The classic entry scripts expose an instance as `window.ArchiveTaxonomy` before the dependent Notes menu and archive controller scripts run. On cached Home pages the recent writing module and menu share an in-flight or successful request. A failed attempt can be retried through the same cache.
  - `assets/js/note/archive-controller.js` owns note archive state, data boot, location synchronization, sidebar handoff, Last opened storage and lookup, and list/detail orchestration. It tracks the mounted history entry while another note loads so a superseded request cannot change the view or its return destination. Within a document, each visited article entry can retain its verified source, scroll position and focused Previous or Next link. Returning restores them after native history traversal. A new route pushed after Back discards saved entries on the abandoned branch. The last readable note can also reopen from its list without another fetch. A fresh document loads Markdown again.
  - Direct entry keeps the user’s subsequent scrolling when the fragment already targets the static body. The interactive reader can still scroll to a [legacy heading alias](../archive/note/markdown-rendering.md) added after Markdown loads. Matching body nodes, footer links and initial cards keep their selection or keyboard focus. The archive controller checks [word spacing](../design/design-constitution.md#headings-and-reading-rhythm) as list and article text is replaced, resized or rendered with newly loaded fonts.
  - `assets/js/note/list-renderer.js` shares card markup and collection labels with the generator and renders headings, rows and empty states.
  - The Notes template checks the requested list during parsing. For older category and collection queries on the Notes entrance it uses generated rail labels until the index resolves the folder URL. Explicit folder paths take precedence over those query parameters. It includes the directory, popular tag counts and first-page controls. When the generated rows do not match the request, it hides them and starts a destination preview before deferred scripts run. `assets/js/note/list-loading.js` takes over the same timer and placeholder nodes across the browse and search requests. If that script fails, the list renderer still hides mismatched rows and clears the inline preview on completion. Lists and the reader share the delay and the [placeholder animation](../../../assets/css/note/list.css). [Motion rules](../design/design-constitution.md#motion)
  - `assets/js/note/view-controls.js` owns note archive view-mode, page-size, responsive list fallback, and pagination controls.
  - `assets/js/note/popular-tags.js` owns archive-wide popular-tag counts and shortcuts, plus the searchable tag picker and its counts within the current results.
  - `assets/js/note/search.js` controls search input, looks up candidate IDs and [ranks notes in the current scope](../archive/note/archive-search-contract.md#runtime-matching). It reuses the list of words while the loaded dictionary stays the same. The archive controller replaces the whole dictionary on load and owns request sharing and retries. Each search evaluates the current scope and tags again.
  - `assets/js/note/detail-renderer.js` owns Markdown parsing and body construction. The generator, pending reader and loaded reader use its heading, tag and breadcrumb formatting.
  - When the note reader displays a fenced code block, `assets/js/note/code-syntax.mjs` resolves its `data-code-language` label and loads the matching highlight.js grammars, including embedded languages. This module owns the Notes-specific [syntax rules](../archive/note/markdown-rendering.md#code-blocks). The source stays readable and copyable as the grammars load.
  - `assets/js/note/detail-controller.js` owns the pending reader, breadcrumb navigation, clipboard feedback, Contents focus and reference disclosures. It keeps the previous body available for recovery. While a new heading is visible without its body, the route verifier excludes the preview from page views. The reader makes overflowing code and tables keyboard reachable and keeps a compact leading row header visible while a table scrolls.
- Design:
  - `archive/design/elements/library/route-app.js` routes the Form Archive workspace, handles search submission and stores bookmarks. Its companion `route-catalog.js` renders the directory, search results, specimen variants and code views.
  - `assets/js/design/catalog-data.js` loads and caches the data needed for the selected route. `assets/js/design/archive-controller.js` owns pending and failed navigation, input-method composition, search recovery states, keyboard focus during loading, legacy atlas links, specimen appearance and the active directory marker.
- Shared:
  - `assets/js/shared/icons.js` owns the shared icon registry and Material Symbols rendering helper used by the runtime.

## CSS Ownership

- The entry HTML links directly to the five shared stylesheets after the appearance bootstrap, in this order — tokens, semantic roles, base, layouts and components. The browser can discover all five while parsing HTML. Page-specific styles follow, including `assets/css/home.css` on Home and `assets/css/about.css` on About.
- [app.css](../../../assets/css/app.css) retains the ordered imports for cached HTML. The [shell check](../../../scripts/check-note-shell.mjs) compares the shared URLs, versions and order in each entrance, the Notes template and all published Notes pages with these imports. [Updating shared styles](developer-guide.md#shared-styles)
- `assets/css/tokens.css` owns raw scales and reusable primitive values such as spacing, color bases, radius, typography scale, and shell dimensions.
- `assets/css/base.css` owns browser-base element styling and shared base utility classes such as icon class primitives.
- `assets/css/semantic.css` owns semantic variable mapping only, such as page-role colors and surfaces derived from tokens.
- The Notes entry points load `assets/css/code-one-dark.css` for fenced code blocks in both appearances. It maps highlight.js classes such as `hljs-keyword` and `hljs-string` to the JetBrains One Dark palette. Ship the [One Dark ISC license](../../../assets/vendor/one-dark-LICENSE) with the palette. Design source views use the catalog’s appearance styles.
- `assets/css/layouts.css` owns shell, page, and responsive layout structure, including shared archive canvas sizing and sticky shell regions.
- `assets/css/components.css` owns reusable UI selectors and shared component typography behavior.
- [Library fonts](../../../assets/css/library-fonts.css) give the preloaded text faces an optional display period on Home, Notes, About and Privacy so a late font leaves the first visible text in place. Home embeds the shared symbol subset and preloads the signature image. A partially received row waits for its final control or label before it becomes visible.
- [Privacy styles](../../../assets/css/privacy.css) apply to the notice and the choice controls. The settings page reserves the notice and control heights before reading the saved choice. The prompt’s measured height reserves room below the content, navigation rail and outline.
- [Analytics totals styles](../../../assets/css/analytics-totals.css) place optional figures in existing rows on Home, the article header, mobile lists and grid cards. The desktop list keeps its original markup.
- `assets/css/note/detail.css` owns note-detail-specific presentation and should not redefine shared archive shell layout.
- `assets/css/design/elements.css` maps the catalog’s controls, surfaces, type and navigation to site tokens. The importer scopes the original library styles to the Design workspace and keeps the shared navigation independent.
- `assets/css/design/cards.css` and `assets/js/design/cards.js` retain the historical orbital-card study. The [May implementation record](../../plans/run/run-20260502-02-rollable-design-card-browse.md) describes that browser.

## Design Collection Runtime

- `/archive/design/` mounts the site header, desktop directory and right workspace once. The shared Library dialog hosts the same directory on small screens.
- The snapshot’s native hash routes identify the home, collection, search, topic, page and specimen variant. The code reader selects files within that specimen. The catalog owns navigation and focus restoration. Direct links to the former elements entry and atlas hashes resolve to the library.
- `scripts/import-design-catalog.mjs` imports the sibling Form Archive build, including its working examples, external reference entries, code and notices. Resource URLs in the shell point to the snapshot under `archive/design/elements/`. Example documents retain their original relative assets and execute in their own preview frames.
- The site shell stores an explicit appearance in `chocheetah:appearance`. The catalog stores bookmarks in `chocheetah:design:saved`. Both use browser-local storage when available.
- The entry index contains item IDs grouped by category, component titles and the two records needed by the home samples (Switch and Orbit). The loader derives category counts from the ID lists. Category files retain the original positions, and each multi-provider item file contains all of that item's records in source order so the complete chooser can open in one request. The full upstream index remains in the snapshot. [Route data generator](../../../scripts/build-design-routes.mjs) · [Browser loader](../../../assets/js/design/catalog-data.js)
- While an unfiltered All items search is loading, it offers up to eight links matched by title, item ID or supported Korean aliases. Full-text results, counts and filters follow when their records arrive. The other titles can load on search focus or after the home Switch sample signals readiness while the page is visible and Data Saver is off. Palette creation and conversion load their editor on entry. The latest navigation owns the loading state, retry action and keyboard focus. [Design route controller](../../../assets/js/design/archive-controller.js)
- Catalog links are rendered for the full page. Generic preview tiles request their provider records when the tile is visible or within 160 pixels of the viewport. Component posters and their motion controls continue to use the component gallery.
- Official preview frames load common modules in one file. Each registration keeps its URL and module identity so example-specific imports can reuse it. If the combined file fails to load, the frame imports the standalone modules. The snapshot retains those modules and their notices. [Preview runtime generator](../../../scripts/build-design-runtime.mjs)
- The current archive and preview documents request their own entry scripts (`route-app.js`, `route-catalog.js` and `preview-entry.js`). The importer also keeps the scripts used by the previous HTML at their original URLs (`elements/app.js`, `library/catalog.js` and `library/preview.js`). A cached document can still render the directory and run its examples when GitHub Pages serves fresh scripts. [Catalog importer](../../../scripts/import-design-catalog.mjs)

## Content Shape

- `NOTES/` is the current durable Markdown archive.
- The verified content shape is `NOTES/<category>/<collection>/<note>.md`.
- Numeric frontmatter `id` values identify notes internally. Each public article URL follows the category and collection folders and ends in the note’s stable `slug`.
- Note metadata and generated static-index expectations are defined in [note-data-contract.md](../archive/note/note-data-contract.md).
- Markdown body rendering behavior is defined in [markdown-rendering.md](../archive/note/markdown-rendering.md).
- The published shell reads a generated note index plus Markdown source files at runtime.
- Search features should read the generated reverse index rather than scanning Markdown on demand in the browser.

## Main Paths

- Entry shells:
  - `index.html`
  - `about/index.html`
  - `privacy/index.html`
  - `archive/`
  - `archive/note/`
  - `archive/design/`
- Generated data and crawl support:
  - `assets/generated/archives-index.json`
  - `assets/generated/analytics-routes.json`
  - `assets/generated/archives-search-index.json`
  - `sitemap.xml`
  - `robots.txt`
- JavaScript:
  - `assets/js/archive/route.js`
  - `assets/js/design/archive-controller.js`
  - `assets/js/landing/film.js`
  - `assets/js/landing/recent-notes.mjs`
  - `assets/js/note/index-data.mjs`
  - `assets/js/note/archive-controller.js`
  - `assets/js/note/list-loading.js`
  - `assets/js/note/list-renderer.js`
  - `assets/js/note/view-controls.js`
  - `assets/js/note/popular-tags.js`
  - `assets/js/note/search.js`
  - `assets/js/note/detail-renderer.js`
  - `assets/js/note/detail-controller.js`
  - `assets/js/shared/icons.js`
  - `assets/js/shell/bootstrap.js`
  - `assets/js/shell/notes-rail.mjs`
  - `assets/js/shell/topbar.js`
  - `assets/js/shell/library.js`
  - `assets/js/shell/privacy.mjs`
  - `assets/js/shell/page-views.mjs`
  - `assets/js/shell/analytics-totals.mjs`
  - `assets/js/shell/google-tag.mjs`
  - `assets/js/shell/handoff.js`
- CSS:
  - `assets/css/app.css`
  - `assets/css/tokens.css`
  - `assets/css/semantic.css`
  - `assets/css/base.css`
  - `assets/css/layouts.css`
  - `assets/css/components.css`
  - `assets/css/note/list.css`
  - `assets/css/note/detail.css`
  - `assets/css/design/elements.css`
  - `assets/css/code-one-dark.css`
  - `assets/css/library-fonts.css`
  - `assets/css/home.css`
  - `assets/css/about.css`
  - `assets/css/privacy.css`
  - `assets/css/analytics-totals.css`
- Content and owner docs:
  - `NOTES/`
  - `docs/policies/archive/note/note-data-contract.md`
  - `docs/policies/archive/note/markdown-rendering.md`
  - `docs/policies/system/icon.md`

## Constraints

- Avoid introducing a build requirement for the published runtime.
- The self-hosted highlight.js modules ship under `assets/vendor/highlight/`. After updating the pinned `@highlightjs/cdn-assets` development dependency, run `node scripts/import-code-grammars.mjs` to refresh the versioned modules, alias registry and upstream BSD 3-Clause license. Run `node scripts/check-note-code.mjs` to verify the rendered source.
- Keep the visible archive model aligned to `NOTES/<category>/<collection>/<note>.md`.
- Treat Markdown files as the only durable note content source.
- Treat `assets/generated/archives-index.json` and `assets/generated/archives-search-index.json` as generated runtime output, not hand-edited source content.
- Edit the Design entrance in `archive/design/index.html`. For Home, About, Privacy and Notes, edit the corresponding template in `scripts/templates/` and rebuild the pages, including Archive, using the [note maintenance workflow](../archive/note/note-maintenance-workflow.md#core-workflow).
- Treat `sitemap.xml` as generated output aligned to the published URL shape, not hand-edited source content.
- Keep `robots.txt` minimal and stable unless crawl restrictions or sitemap location change.
- Keep the same Notes and Design destinations reachable through the desktop rail and the compact Library drawer. The [design constitution](../design/design-constitution.md) defines their responsive layout.
- Keep shared icon naming and rendering aligned to `assets/js/shared/icons.js` and [icon.md](../system/icon.md).

## Maintenance Flow

- Add or update notes under `NOTES/`.
- The browse and search indexes derive from the notes. The reader builds its outline from the opened Markdown file. The sitemap generator adds the static entrances and uses the browse index for Notes categories, collections, articles and article revision dates. After a note or its URL pattern changes, follow the [note maintenance workflow](../archive/note/note-maintenance-workflow.md#core-workflow) to rebuild and verify the static pages, indexes and sitemap together.
- Update `robots.txt` if the sitemap filename or published domain changes. Follow [sitemap operations](sitemap-operations.md) for deployment, submission and indexing checks.
- Keep the visible category and collection structure aligned with the archive tree.
- Verify the app against a local HTTP server before publishing.
