# Developer Guide

## Local Run
Follow the [local preview instructions](../../../README.md#run-locally).

## Change Approach
- Read the touched files first.
- Prefer small, focused changes.
- Reuse existing project patterns before introducing new abstractions.
- Do not treat sandbox tool issues as repository failures without checking the environment context.
- Use `docs/policies/project/policy.md` for scope decisions and `docs/policies/project/architecture.md` for structure details.
- When a repeatable visual or interaction rule emerges, move it to the owning policy layer instead of leaving it as one-off memory.
- Use `docs/policies/design/design-evaluation.md` for reusable visual evaluation rules.
- Use `docs/policies/experience/interaction-evaluation.md` for reusable interaction-quality evaluation rules.

## Shared styles

When one of the five stylesheets imported by `app.css` changes URL or version, update the imports in [app.css](../../../assets/css/app.css) and the corresponding links in [the Home template](../../../scripts/templates/home.html), [About](../../../scripts/templates/about.html), [Privacy](../../../scripts/templates/privacy.html), [Design](../../../archive/design/index.html) and the [Notes template](../../../scripts/templates/notes.html). Keep the [cascade order](architecture.md#css-ownership) and [rebuild Home, Notes and Archive](../archive/note/note-maintenance-workflow.md#core-workflow). Run `node scripts/check-note-shell.mjs` to compare the links with the imports used by cached HTML.

Check [Library fonts](../../../assets/css/library-fonts.css) separately. Its URL must match across the Home and Notes templates, About and Privacy. It is outside the five shared imports and the Design page. Rebuild after template changes. Check both appearances at narrow and wide widths in the local preview.

## Icon Changes
Follow the shared icon workflow from registry update and font subset regeneration through markup, accessibility and verification. The policy defines its scope for site-owned controls and imported Design specimens. [Icon change workflow](../system/icon.md#change-workflow) · [Approved source and scope](../system/icon.md#approved-source)

## Note Content Updates
- Add durable note content under `NOTES/` using the current pattern `NOTES/<category>/<collection>/<note>.md`.
- Follow the [note maintenance workflow](../archive/note/note-maintenance-workflow.md#core-workflow) for additions, revisions, imports and moves. It gives the rebuild order and the checks for each generated artifact.
- Use the [note data contract](../archive/note/note-data-contract.md) when adding or normalizing frontmatter.
- Use the [Markdown rendering rules](../archive/note/markdown-rendering.md) for supported body syntax. For editorial changes under `NOTES/Technology/`, follow the [technical note writing standard](../archive/note/technical-note-writing-standard.md).
- Keep folders and filenames searchable and understandable.
- After a change to a note URL, the article template, Markdown rendering or a shared rule that affects Notes HTML or index data, use the [full Notes rebuild and URL check](../archive/note/note-maintenance-workflow.md#core-workflow).
- Update the visible archive shell and owner docs when the category structure changes.

## GitHub Pages

The [Pages workflow](../../../.github/workflows/pages.yml) builds from a fresh checkout with Node.js 24.15.0 and the lockfile. A pull request targeting `master` runs the same build, checks and packaging as a release. Only a push or manual workflow run on `master` uploads the site and runs the dependent deploy job. The build has read access to source. Only the deploy job has Pages and identity-token write permissions.

The [packaging script](../../../scripts/package-pages.mjs) checks that the build leaves no unstaged changes or unignored new files and that Git tracks nothing excluded by the repository's `.gitignore`. If it fails, inspect the listed paths. Keep Markdown and illustrations tracked. Rebuild and include changed classic scripts when their JavaScript sources change.

The script creates a new upload directory and checks its contents before deployment. It expects the root files, Privacy, sitemap pages, indexed Markdown, the three generated JSON files and the visible files tracked under `assets/` and `archive/design/`. Keep [original media](architecture.md#media-sources) outside those public directories. The [analytics map](#checking-the-path-map) adds article redirects that the sitemap omits. Retired parent listings have null IDs and need no HTML. The build fails if the upload directory contains unexpected files or symbolic links, or lacks an expected file.

Packaging skips hidden paths except for tracked Markdown in the browse index. Only a note path such as `NOTES/Technology/.NET/Runtime.md` turns on hidden file support for the verified upload. The [upload action](https://github.com/actions/upload-pages-artifact/blob/184611a949513b20f61dfa428290541c8711cfdf/action.yml#L16-L39) always excludes `.git` and `.github`, so packaging rejects notes under those names. Actions serves the built site without `.nojekyll`. The Design import retains `.build-id` and `.outputs.json` in Git. The previews use the compiled modules and styles, and the upload omits both metadata files.

To check a release locally, start from a clean checkout with dependencies installed and all required assets tracked. With `PAGES_SITE` set, the Design and URL checks read the upload directory. The URL check follows local image, icon, sharing, video and poster references so a file available only in the checkout cannot mask a missing upload. Other checks use the checkout, where the templates and source scripts live.

Use a new destination for each run. Git ignores the root `tmp/` used here and by the [preview launcher](../../../README.md#run-locally). A `tmp/` folder inside a note collection or asset directory remains visible to Git.

```sh
npm run generate:notes &&
  npm run lint &&
  mkdir -p tmp &&
  stage=$(mktemp -d tmp/pages.XXXXXXXX) &&
  node scripts/package-pages.mjs "$stage/site" &&
  PAGES_SITE="$stage/site" npm test
```

After inspection, remove the directory printed by `echo "$stage"` for this run.

### First cutover and recovery

1. Before integrating a revision without generated pages, verify its clean build and retain the last working release revision. Select **Settings → Pages → Build and deployment → Source → GitHub Actions** and restrict the `github-pages` environment to `master`. Publishing this source branch directly would omit Home, articles and reporting data. [GitHub's publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
2. After an authorized release, check the deployed revision. Verify Home, About, Privacy, Design and both Notes entrances. Open an article from a listing and inspect its [Markdown request](../archive/note/note-data-contract.md#runtime-use) in the browser's Network panel. Check that the response contains the selected article's ID and body. Check the [sitemap](sitemap-operations.md#deployment-and-submission) and compare the public `/assets/generated/analytics-routes.json` with the local build from that revision before [verifying the totals](#verifying-a-published-count).
3. If generation, validation or upload fails, the deploy job cannot run. Correct the failed step and rebuild. For a bad release, redeploy a verified revision through its working publication method. To resume direct branch publishing, restore the generated pages, data and `.nojekyll` together at the publishing source before changing the setting back.
4. Keep the private reporting job and last good counts in place. If the older map omits an ID in the last verified counts, even one with zero views, the [continuity check](#checking-the-path-map) blocks refresh. Restore the missing route and its listings before retrying. An intentional retirement requires reviewing its reporting impact before changing that check.

## Sitemap and Search Console

Use the project’s sitemap procedure to deploy and submit the file, diagnose fetch failures, and check article indexing. [Sitemap operations](sitemap-operations.md#deployment-and-submission)

## Published analytics

The [production entry](../../../assets/js/shell/google-tag.mjs) contains the public measurement ID (`G-…`). This identifies the tag destination and grants no reporting access. Keep reporting credentials and downloaded tag files out of the checkout. Only top-level library pages on the canonical HTTPS origin can start live collection. The [notice](../../../scripts/templates/privacy.html) must match the data collected. Keep automatic browser-history views, site search, form interactions, video engagement and downloads off. Scrolls and outbound clicks are enabled. External click events can include the full destination URL, so never copy reader input into external links.

In **GA4 Admin → Data collection**, keep granular location and device data collection off and block ads personalization in every region. Verify both settings after reloading the property. The site also disables Google signals and ad personalization in its [tag configuration](../../../assets/js/shell/page-views.mjs).

Before a release, check the [consent and navigation rules](architecture.md#javascript-ownership) offline and use the isolated check below when changing tag behavior. For an authorized live check, verify the deployed revision and served scripts, then confirm that a fresh browser has no Google tag request or analytics cookies before Allow. After Allow, check for one view of the current public path and verify reception separately in [Realtime](https://support.google.com/analytics/answer/9271392?hl=en). A test visit can remain in reports.

## Analytics totals

The [public request](architecture.md#javascript-ownership) is separate from GA4 collection. The personal Apps Script project `chochita0311.github.io · Analytics API` queries [GA4](https://developers.google.com/apps-script/advanced/analyticsdata). The public endpoint cannot select a property, date, report or article. Never put OAuth tokens, credentials, visitor identifiers or raw reports in Git or client code.

The library uses the same consented GA4 events for reporting and display. The owner-run job keeps report access in Apps Script without a second counter, a GitHub credential or a commit per update. Realtime helps verify receipt. Adding its recent activity to a cumulative report would risk counting the same visits twice.

1. Keep the standalone project private. Use [Code.gs](../../../scripts/analytics/Code.gs) and [appsscript.json](../../../scripts/analytics/appsscript.json) with the Analytics Data advanced service. Under **Project Settings → Script Properties**, set `PROPERTY_ID` and `STREAM_ID` to the numeric GA4 property and web stream identifiers. The manifest allows the [generated path map](architecture.md#generated-runtime-data) URL prefix. The code requests that exact URL and rejects redirects.
2. Run `refresh` after publishing and [checking the path map](#checking-the-path-map). The script reads distinct users and page views from 2026-12-20 through the current Seoul date for this stream, host and set of paths. The site-wide view count must match the sum of the path rows. The script saves verified totals as JSON in the `ANALYTICS_TOTALS` script property. Empty, incomplete or sampled results, invalid paths, mismatched totals and failures leave any previous value untouched. Check **Executions** for errors and [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) as the archive grows. The script caps the ASCII snapshot at 9,000 bytes to fit one property. Anonymous reads also consume execution capacity.
3. Run `install` once. Verify a single time-driven `refresh` trigger on **Head** under **Triggers**. The script requests [every three hours](https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyhoursn). The editor has no three-hour option and can display one hour. Avoid resaving that form. A lock and `LAST_SCHEDULED_PERIOD` allow one automated attempt per three-hour Korea time block. Manual runs remain available. Check actual timing under **Executions**.
4. Only the [web app](https://developers.google.com/apps-script/guides/web) GET is public. Deploy as the owner with anonymous access, then use the stable `/exec` address in the [reader](../../../assets/js/shell/analytics-totals.mjs). Keep the script private. Follow the [published-count check](#verifying-a-published-count) through Google’s redirect. GET returns JSON `null` before the first valid refresh or when the stored snapshot is unreadable or invalid. A temporary read failure leaves the stored value intact. Missing notes have no count, and a reported zero displays as zero. Refreshing totals never writes Git. After GET changes update the existing deployment to a new version, keeping the URL stable.

Run `node scripts/check-analytics-api.mjs` and `node scripts/check-analytics-totals.mjs` offline. For visual checks on loopback, call the module's `mountAnalyticsTotals` with an in-memory example. Check both themes, the article utility row at 320px, list and grid transitions, and a collection without a location label. Compare the desktop list with and without data. Confirm that unavailable totals leave reading and navigation intact.

### Verifying a published count

1. In Apps Script **Executions**, find a time-driven `refresh` on Head. Check for the saved totals message. A completed execution can also mean there were no processed rows or the scheduled block was already handled. The deployed web app serves a versioned GET separately from the job on Head.
2. Compare the stored `ANALYTICS_TOTALS` with an anonymous GET from the site. Use `credentials: "omit"` and `referrerPolicy: "no-referrer"`. Only `from`, `through`, `visitors` and `views` belong in a populated response. The end date is inclusive in Korea time. It does not establish when the job ran or how much data GA4 had processed.
3. Match the [producer’s filters](../../../scripts/analytics/Code.gs) for the whole date range, web stream, hostname and `page_view`. Use the route map served at the time of the successful refresh, including historical listings and both the stored and NFC-normalized decoded forms of each distinct path. Non-article paths contribute to site reporting only. Compare `visitors` to [totalUsers](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema) once across all paths. Adding daily or page-level user counts can count returning visitors more than once. For a note, sum `screenPageViews` for the current and former article paths mapped to its ID. Check the matching `views` entry and [display locations](../design/design-constitution.md#visitor-and-note-view-totals). An absent row supplies no value to compare.
4. If the numbers differ, check the period and path map, report processing and the most recent successful save. The site reads the snapshot once per document. Reopen the page with analytics off to verify a later refresh without adding a test view.

### Checking the path map

Both GA4 reports share one path filter. Their sums can agree even when that filter omits articles. Before publishing, run `node scripts/check-analytics-api.mjs` to compare the entire map with the generated note index and source aliases. This covers new notes, notes without report rows and former category and collection paths derived from aliases. Only article paths receive view counts.

Before querying GA4, `refresh` requires Home, About, Archive, Design and Notes. Every article ID in the map or the last verified view counts, including a reported zero, needs at least one path with a listed category and collection. This runtime check cannot detect every missing alias or distinguish the current route from another surviving path for the same ID. The full prepublication check remains necessary. A valid count may decrease when GA4 revises its report.

If a route is missing, check the published map against the [note maintenance workflow](../archive/note/note-maintenance-workflow.md#core-workflow). Restore an accidentally omitted ID or its listing before retrying. For an intentional retirement of a counted ID, review that specific removal and its effect on the reporting period before changing the continuity check. Keep the last verified totals available during recovery.

## Local analytics preview

Use a fresh loopback port and open a note. In the browser console, attach a listener before selecting **Allow**.

```js
window.addEventListener("library:ga4-preview", (event) => console.log(event.detail));
```

Allowing on a note emits one local `page_view` for that note. Follow a note link and return to check repeated opens. A listener lasts only for the current document. No events are queued for later inspection. The preview provides the shared page-view settings and sanitized parameters. It does not contact Google, load a tag or write aggregate counts.

To test withdrawal, open Home on the same local origin in another tab, select **Privacy** below Recently updated and turn analytics off. Opening the next article in the original tab should produce no event. Allowing from Privacy should leave existing tabs silent until the next opening. Run `node scripts/check-library-privacy.mjs` for saved choices on fresh loads, the exact payload, grant timing and expiry.

## Isolated Google tag check

The [test server](../../../scripts/serve-ga4-preflight.mjs) takes an authorized copy of the stream's tag and a plain text file containing its measurement ID. Keep both outside the checkout. The command does not download either file. The standard checks use an inert script element and need neither file.

```sh
node scripts/serve-ga4-preflight.mjs "$TAG_FILE" "$MEASUREMENT_ID_FILE"
```

Open the printed preview address in a browser that resolves `*.localhost` to loopback. Check the response policy before allowing analytics. Scripts must load only from the preview origin, and connections must be limited to the preview and its loopback collector. The server uses a fresh host and separate ports. It routes [tag requests](https://developers.google.com/tag-platform/tag-manager/server-side/intro) to the collector and prevents ordinary outbound clicks from leaving the page. Use synthetic data only.

Search for `probeprivate`, navigate to another page, scroll and select a reference. Check the console summaries for recognized paths, matching titles, no referrer values, safe HTTP headers and no search marker. Compare opening two notes directly with moving between them. Withdraw from Privacy in another tab, then check for new requests and test cookies. See the [observed limitations](../../plans/evaluation/eval-0035-ga4-preflight.md). Close the isolated pages, remove their test data, stop the server and discard temporary inputs after the check.

## Verification
- Start from a [built checkout](../../../README.md#run-locally). After generation, `npm test` runs every `scripts/check-*.mjs` in its own Node process. The analytics checks use local test data.
- Run the simplest verification that matches the change.
- Run `npm run generate:notes` after changing a page template, recent writing renderer, menu markup or shell symbol subset. In the preview, delay fonts and block the browse index. Check the selected appearance, recent links and both menus on first display. Compare the Notes divider position before and after a simulated visitor count. Check the first-visit prompt and the saved Privacy link below the recent notes. With the index blocked, open the menus on About and Privacy too. Check that these generated menus need no index fetch. On Notes, delay the index and open the menus before it responds. Verify narrow collection titles with delayed counts, and compare the paragraph below the Privacy settings before and after the controls arrive.
- Run `node scripts/check-note-loading.mjs` for the generated first page, delayed search and grid entry, reader previews, mobile fallback, early input, retained nodes, unavailable search scripts and timer cleanup. In the preview, delay each index separately and together. Check both entrances, a category, a search URL and a view change for [stable list transitions](../design/design-constitution.md#motion). Change destinations before a response and check that only the latest results appear. Start at `/archive/note/?tag=java` and search before the browse response, then repeat after it arrives. In multi-page `spring` results, change the query to `kafka` and immediately press Next. Expect page one of the new results. Block the loading script and confirm that a filtered URL never exposes the unfiltered rows. Return `{"terms":{"mysql":["1"]}}` for the search index. Check that a retry keeps the requested scope and query. Delay the first deferred script and the sidebar separately on a filtered URL. Check the destination immediately, the same first placeholder through the script handoff and the final row position. Before the archive controller starts, try typing, clearing the search box and following a native return link.
- Delay Markdown separately. Compare a direct article, a search result and the previous and next links. Keep a matching body visible. For an uncached body, compare the heading and first paragraph positions before and after the 500ms delay and after completion. Try a failed load, retry, return to results, a superseded load and reduced motion. Navigate from the end of an article to a neighbor and back. Check the scroll position, a manually opened outline, a focused tag and a fragment followed by user scrolling. Repeat Back and Forward with different positions in each article. Inspect the first frame of the returning article as well as the final position. During initial loading, select a sentence or focus a footer link and verify it survives.
- Run `node scripts/check-library-privacy.mjs` for offline checks of the production and preview choices, expiry, storage failures, withdrawal, delayed loading and failures of the entry script or module. Use a fresh loopback port to check a first visit. Try both answers and a later change through Privacy below Recently updated on Home. Verify that other pages have no persistent link. Check reading position, list navigation, both themes and narrow screens. Verify that no analytics requests or cookies appear on loopback.
- Run `node scripts/check-library-page-views.mjs` when changing [page-view observation](architecture.md#javascript-ownership), public URL metadata or the reader's route commit. It uses local HTML and simulated origins. For reader changes, also verify a direct article, an in-page switch, Back, a failed load and a superseded request in the local browser.
- For Notes search changes, run `node scripts/check-note-search.mjs` to check [matching and ranking](../archive/note/archive-search-contract.md#runtime-matching), scoped tag options, replacement indexes and superseded searches. In the local preview, search from Notes, open a result and return to it. Check the query, selected tag and focus.
- For a Technology revision, open the chapter from the local listing and test its Contents, cited passages and promised reader task. [Verify note changes](../archive/note/note-maintenance-workflow.md#verify-changes) · [Reviewing learning depth](../archive/note/technical-note-writing-standard.md#reviewing-learning-depth)
- For reader rendering changes, use the code, link and heading/table checks in the [Markdown rendering rules](../archive/note/markdown-rendering.md#renderer-checks). Exercise the affected [reading tasks](../archive/note/markdown-rendering.md#note-reading-tasks) in the local preview.
- For navigation changes, test entry from a list or direct link, browser history and superseded requests. On a direct article, delay Markdown. Once the request starts, use the desktop Notes menu to open Technology in the same document, then go Back. Verify a second request starts before the first completes. The static body should remain readable. Separately, open an article from a list row and wait for it to finish. Open a neighboring article with a delayed response. The previous article’s actions should be unavailable under the new title. Once it loads, go Back. Expect the verified source and reading position to return without a second request for that article. Follow its return link to check the original list and focused row. If the list entry has been replaced, the return link must still reach that list. [Interaction checks](../experience/interaction-evaluation.md#transition-stability-and-continuity)
- After icon, HTML shell, or icon-related JS changes, run `node scripts/check-icon-control.mjs` if the script matches the current runtime structure; otherwise use a targeted manual icon audit and record the fallback clearly.
- Run `npm run generate:note-shell` for changes such as Home film controls or Notes rail event handling that leave generated HTML and indexes unchanged. It replaces any of the three classic scripts whose generated contents differ. [Shell ownership and publication order](architecture.md#generated-runtime-data)
- Run `npm run lint` for Prettier and ESLint. The [shell check](../../../scripts/check-note-shell.mjs) runs once under `npm test`. It checks generated script freshness, script URLs, order and execution attributes in published Notes HTML, and the destinations of redirects declared in indexed notes' frontmatter. It verifies that header and drawer links share the `nav-link` class, order, labels, destinations and current section. It also checks Home, About and Privacy against their templates and browse records, opens the static menu without fetching the index and exercises the cache used by older pages.
- If required validation cannot run in the current environment, state that clearly.
- Do not claim full validation when key commands could not be executed.

## Documentation Updates
- Update only the document that owns the changed fact, then replace duplication elsewhere with links or pointers.
- Update `README.md` for user-facing usage changes.
- Update `docs/policies/` for durable rules, guides, contracts, or governance changes.
- Update `docs/plans/` for action plans, roadmaps, refactoring tracks, or active sequencing changes.
