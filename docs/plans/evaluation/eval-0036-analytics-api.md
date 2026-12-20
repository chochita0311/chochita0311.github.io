# Analytics API checks

2026-12-20 · [run-20261220-07](../run/run-20261220-07-analytics-api.md) · Attempt 1 · [FEAT-0036](../feature/feat-0036-analytics-api.md) · [SPEC-0018](../spec/spec-0018-analytics-api.md) · `foundation-contract` · data and frontend

## Local checks

**PASS** for the offline contract and behavior. The [producer check](../../../scripts/check-analytics-api.mjs) ran the Apps Script source against simulated services. All 114 paths matched the generated site. An old and current path credited one ID. The full-period user metric was independent of the page rows. Two installer calls registered one clock in the simulation. Unavailable maps, quota errors, partial rows, sampling, thresholding, timezone errors and mismatched totals preserved the previous value.

The GET test supplied unexpected parameters and a stored object with an extra field. Only dates, visitors and the view map were returned. Invalid public fields yielded null. The [display check](../../../scripts/check-analytics-totals.mjs) covered 99 notes, explicit zero, missing counts, unavailable endpoints and a credential-free, referrer-free request from a synthetic search URL. Local and embedded loads made no requests. The [display comparison](eval-0037-analytics-totals.md) covers appearance and layout.

Formatting, JavaScript lint, shell freshness, consent, page openings, URLs, sitemap, search, icons and Design loading passed. The review used the primary agent and repeatable checks. No report values, OAuth tokens, user account addresses or private project identifiers belong in the public diff.

## Live checks

**Partial** before the integration release. The owner account and developer matched. The private project used the Seoul timezone, read-only Analytics, a URL fetch allowlist for the map prefix and trigger management. The notice comparison was opened before release. The initial GA4 report using the generated paths and a separate query for the entire host and stream both returned no processed rows. No zero or example totals were substituted.

Version 1 of the public GET returned HTTP 200 and JSON `null` through the Google redirect from the production origin without credentials or a referrer. Supplying extra arguments produced the same response. One time-driven `refresh` trigger was registered on Head. The editor lacks a three-hour option. The [scheduled guard](../../policies/project/developer-guide.md#analytics-totals) was checked with a simulated clock across three hours. The populated comparison and actual interval were pending at this point.

## Production verification

December 20, 2026 · Korea time. The initial release `41888922` connected the display to Apps Script. The [rename in version 2](#version-2-names) preserved the endpoint. In local simulations a truncated map could still produce matching GA4 sums, and a property read error could escape the GET handler. The [producer tests](../../../scripts/check-analytics-api.mjs) at `8308d2ab` rejected missing required routes and previously reported IDs, preserved stored totals on a read failure and returned JSON `null` until reads recovered.

- **Deployment.** GitHub Pages built `8308d2ab`. All 124 resources checked from the production origin matched the checkout. These comprised 114 content pages, Privacy, two stylesheets, six scripts and the route map. The saved Apps Script source matched the committed producer. There was one active anonymous web app deployment, updated to version 3 with the same URL, owner, manifest and scopes.
- **Schedule.** One trigger ran `refresh` on Head at 03:19:21, 06:19:21, 09:19:21 and 12:19:21. The last run used the updated code, completed in 1.312 seconds and logged a verified save. These observed intervals do not promise an exact minute or indicate how quickly GA4 processes events.
- **Comparison.** After the noon run, the stored snapshot matched the anonymous GET. The browser followed the Google redirect without credentials or a referrer and received HTTP 200 with only `from`, `through`, `visitors` and an empty `views` map. The GA4 property’s Events screen for December 20 showed the same total users for `page_view` as the visitor figure. Pages and screens showed only the Home path as the page title.
- **Limits.** Empty reports were compared before release. The job publishes on a successful save. There is no separate hold for the first populated comparison. The later UI check did not independently reproduce the stream, host and path filters with populated Data API results. A local replay displayed the visitor figure and omitted counts on all 99 articles. The [reporting run](../run/run-20261220-07-analytics-api.md) keeps the full comparison and a positive live article check open.

### Version 2 names

Revision `a759dcfd` renamed the private property `READERSHIP` to `ANALYTICS_TOTALS`. The [route map](../../../assets/generated/analytics-routes.json) replaced `readership-routes.json`. The display script and stylesheet changed from `readership` to `analytics-totals`. The producer moved from `scripts/readership/` to [scripts/analytics](../../../scripts/analytics/). The API and display checks replaced `check-readership-api.mjs` and `check-readership.mjs` respectively. This evaluation and the [display evaluation](eval-0037-analytics-totals.md) were previously `eval-0036-readership-api.md` and `eval-0037-readership-display.md`.

### Regression coverage

On December 20, Node 24.15.0 checks at `8308d2ab` passed for formatting, JavaScript lint, shell freshness, separate Apps Script formatting, page openings, Privacy, the API, rendered totals, Notes URLs, search, icon controls and Design loading. The [local checks](#local-checks) cover aliases, the [reader test](eval-0033-functional-library-page-views.md) covers repeat openings and the [display test](eval-0037-analytics-totals.md) covers positive sample values.

During the subsequent closeout, review found that moving the last article out of a collection could exclude past visitors who had opened only its listing. A local move with one article retained the old category and collection as non-article paths, mapped both article URLs to the same ID and left only the redirect under the retired collection. Rebuilding the actual site preserved the 114-path map. [Offline map validation and runtime limits](../../policies/project/developer-guide.md#checking-the-path-map)

### December 20 closeout deployment

GitHub Pages built [`e885d7e9`](https://github.com/chochita0311/chochita0311.github.io/commit/e885d7e975b273e113811f4911c270052e5465fe) at 12:53:13 KST after the regression suite above passed again. The release included the [consent and reader fixes](eval-0035-ga4-live.md#local-closeout-checks) and [layout fixes](eval-0037-analytics-totals.md#local-closeout-checks). In the repository, only asset versions changed across the 115 published HTML files and the Notes template. The reporting map, indexes, sitemap and Apps Script files were unchanged.

From the script-free production `robots.txt` document, Ego fetched 127 resources without executing their page scripts. The 114 content pages, Privacy, three stylesheets, eight scripts and route map all matched the release byte for byte. An anonymous GET without a referrer followed the Google redirect to an HTTP 200 JSON response with only the four expected fields and no article rows. This verified delivery without adding a GA4 test visit. The [remaining report comparisons](../run/run-20261220-07-analytics-api.md) still require separate evidence.
