---
id: 100
slug: github-pages-ga4-visitor-and-note-view-counts
title: "Adding Visitor and Note View Counts to GitHub Pages with GA4"
summary: "A static GitHub Pages site uses opt-in GA4 events and Apps Script to display cumulative visitor and per-note view counts."
tags:
  - github-pages
  - ga4
  - google-apps-script
  - web-analytics
created: 2026-12-20
updated: 2026-12-20
---

# Adding Visitor and Note View Counts to GitHub Pages with GA4

I wanted my notes site to show a cumulative visitor count on the home page and a view count on each note. A Google Analytics 4 (GA4) tag can record when someone opens a page. Turning those events into public counters meant deciding what counts as an opening, where to authorize report access, and when to refresh the numbers.

GitHub Pages serves the site's HTML and JavaScript. A private Google Apps Script project has permission to read the reports. On a three-hour schedule, it uses the GA4 Data API to recompute visitor and page-view totals from the start of measurement through the current date in Korea. The page reads the saved totals, and notes remain readable while counts are still being calculated or temporarily unavailable.

## How a visit becomes a public count

![GitHub Pages serves HTML and JavaScript from the repository to the reader's browser. After the reader opts in, the browser sends page_view events to GA4. Apps Script fetches the site's route map and GA4 reports, saves validated totals, and returns the saved JSON when the browser requests it.](/assets/notes/github-pages-ga4/analytics-reporting-flow.svg)

*Arrows follow the files, events, and responses. Apps Script requests the route map from GitHub Pages and the reports from GA4. The browser makes a separate request for the saved totals.*

The Google tag starts after the reader opts in. The public totals request is independent of that choice, so readers who decline analytics can still see the counts. The home page and Notes read the same public JSON endpoint once per document. The request omits cookies, the referrer, the note URL, and search terms. The site's privacy notice covers this separate connection to Google.

## Counting each opening once

Each note has its own static HTML URL. On a direct visit, the HTML is visible first, and JavaScript then handles search and in-page navigation. Counting both rendering stages would record two views for one opening. Counting only document loads would miss openings that happen without a new HTML request.

I set the tag's `send_page_view` to `false` and turned off automatic history-based views for the GA4 web stream. The site verifies which public page is visible before sending `page_view`. Opening a note directly and letting JavaScript take over counts as one view.

In-page navigation records a view when a different note becomes visible or a note opens from a listing. Opening A, moving to B, and returning to A counts two views for A and one for B. Returning to the list clears the current note, so opening the same note again counts as a new view. An opted-in reader who opens a list directly can still contribute an entry view. Failed or superseded navigation, list filters, and jumps within the table of contents add no views.

In the tab where a reader opts in, measurement starts with the first eligible page that is visible. Other open tabs apply the choice to their next eligible opening. In a local preview that simulated view events, I opted in during a Back navigation while the URL and displayed article disagreed. The preview recorded a single event once the destination article appeared. The site sends the canonical public URL with query strings and fragments stripped, keeping search terms out of the event.

## Calculating site visitors and note views

**Site visitors** come from `totalUsers` across the full reporting period. If GA4 recognizes the same reader on Monday and Tuesday, the period-wide report counts one user. Adding daily or per-path user counts can count that reader more than once. The estimate is based on measured, opted-in visits, and tracking blockers or a change of device can affect how closely the count reflects the number of people.

**Note views** come from `screenPageViews` by page path. Opening a note again adds a view. When a note moves to a different collection, GA4 keeps earlier views under the previous path and records later views under the new one. Running `npm run generate:notes` builds `assets/generated/analytics-routes.json` alongside the static pages. It maps public paths to stable note IDs. If the old path is kept in the note's `aliases`, the generated map assigns both paths to the same ID. Apps Script fetches the deployed copy for each refresh. It uses the paths to filter the GA4 reports and the IDs to group the resulting view counts. The home page and listing paths have a `null` ID and contribute only to site-wide reporting, including the view total used for reconciliation.

![If GA4 reports two views for the previous URL and one for the current URL, Apps Script uses the route map to group both rows under note ID 9001. The browser reads the saved total and displays three views. Ribbon widths are proportional to the view counts.](/assets/notes/github-pages-ga4/analytics-note-id.svg)

*If GA4 recognizes the same user across all three openings, those openings contribute one site visitor and three note views.*

In a local test, moving the last note out of a collection retired both its listing and its parent category's listing. The build used the note's former URL, preserved as an alias, to keep both listing paths in the map with `null` IDs. Those entries let the site-wide report include readers whose only recorded visit in the reporting period was to one of the retired listings.

## Choosing how to publish the totals

I first considered reading the reports with GitHub Actions and publishing the results as static JSON. I also saw sites with a counter alongside GA4. For this site, I wanted visitor and view counts to share the GA4 events the site already collects.

| Approach <!-- row-header --> | What it simplifies | What it takes to operate |
| --- | --- | --- |
| Dedicated counter service | A tag or widget handles collection and display. | The service has its own measurement scope, consent behavior, and rules for URL changes, independent of the GA4 setup. |
| GitHub Actions + static JSON | The browser reads a static file. Tracking the file in Git also provides a history of the numbers. | The scheduled job needs GA4 authentication and a way to publish the refreshed file. OpenID Connect (OIDC) can avoid storing long-lived Google Cloud keys through a trust relationship between GitHub and Google Cloud. |
| Apps Script + read-only JSON API | One project can run the job under a Google account with permission to read the reports, store the results, and serve the public response. | The web app depends on Apps Script availability and execution quotas. A JSON snapshot in a single property also has a size limit. |

I chose an Apps Script time-driven trigger and web app. Keeping one small snapshot in the same project as the job spared me from maintaining a publishing branch or a separate file delivery path. Updating the counts takes no Git commit or site build. GitHub Actions remains practical when the numbers need to be served as static files or the site already has report authentication and a deployment pipeline.

## Publishing validated totals

The private `refresh` job fetches the site's route map, then uses the Apps Script Analytics Data advanced service to request two reports in one batch. Both use the same GA4 web stream, production hostname, `page_view` event, and public path list. The reporting period runs from December 20, 2026, when measurement started on this site, through the job's current date in `Asia/Seoul`. One report returns site-wide visitors and views. The other breaks views down by path.

The path counts must add up to the site-wide view count. Before saving the totals to Script Properties, the project's key-value store, the job rejects incomplete or sampled results, duplicate rows, and reports that use a time zone other than `Asia/Seoul`. The sums could still agree if both reports omit the same path. A separate predeployment check compares the route map against the note index and the old URLs. If GA4 has yet to return processed rows or validation fails, the last good snapshot stays in use.

I enabled the Analytics Data advanced service and stored the GA4 property and web stream IDs in Script Properties. Manual runs and the time-driven trigger call the same `refresh` function. The web app runs with the deployer's permissions and serves the aggregates to readers without requiring them to sign in.

The public web app's `doGet` returns the saved JSON regardless of the request arguments. If the three openings in the example are the only measured visits in the period and GA4 recognizes them as one user, the response contains one visitor and three views for note ID 9001.

```json
{
  "from": "2026-12-20",
  "through": "2026-12-21",
  "visitors": 1,
  "views": { "9001": 3 }
}
```

`from` and `through` are the inclusive dates of the report query. Visits recorded that day appear once GA4 has processed them and a refresh succeeds, so the numbers can change even when `through` stays the same. I use Realtime to confirm that an event arrived. Adding Realtime numbers to the cumulative report can double-count overlapping visits.

The browser shows `visitors` on the home page. Note pages and cards carry their stable ID in `data-note-id`. For example, the browser uses `data-note-id="9001"` to look up `views["9001"]` and display three views on the note. On an in-page switch to another note, the site updates the displayed article's `data-note-id` and reuses the JSON already fetched for that document.

Note counts appear on note detail pages, mobile lists, and desktop grids. The page hides the counter when the endpoint returns `null`, including before the first valid refresh. A missing note ID also leaves that note without a count. An explicit zero displays as zero. The server-side implementation is in `scripts/analytics/Code.gs`, and the display code is in `assets/js/shell/analytics-totals.mjs`.

## What I verified after deployment

I checked event delivery and the published totals separately. When I opted in on the home page, GA4 Realtime showed a `page_view`. Before release, the report filtered by the route map and a separate query for the whole host and stream both returned empty results. In the first populated comparison after deployment, the saved JSON matched the anonymous GET response, and the visitor count matched the `page_view` user count in the GA4 Events report.

The GA4 Pages and screens report showed only the home page at that point, and the public response had an empty `views` map. I used local sample data to verify positive note counts, explicit zero, and missing entries. When I replayed that first public snapshot locally, the home page displayed its visitor total and the notes displayed their content with the counters hidden. The home page and Notes use one saved snapshot and show the counts it contains for each page.

## References

- [This site's analytics implementation guide](https://github.com/chochita0311/chochita0311.github.io/blob/cc609b197fb476faa3dc465dc9eecc427f12a177/docs/policies/project/developer-guide.md#analytics-totals)
- [Production page-view collection check](https://github.com/chochita0311/chochita0311.github.io/blob/cc609b197fb476faa3dc465dc9eecc427f12a177/docs/plans/evaluation/eval-0035-ga4-live.md#production)
- [Production public totals comparison](https://github.com/chochita0311/chochita0311.github.io/blob/cc609b197fb476faa3dc465dc9eecc427f12a177/docs/plans/evaluation/eval-0036-analytics-api.md#production-verification)
- [Static hosting on GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Scheduling GitHub Actions workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
- [Authenticating GitHub Actions to Google Cloud with OIDC](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-google-cloud-platform)
- [Automatic and manual page views in GA4](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [GA4 Data API dimensions and metrics](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema)
- [GA4 report data freshness](https://support.google.com/analytics/answer/11198161?hl=en)
- [Apps Script Analytics Data advanced service](https://developers.google.com/apps-script/advanced/analyticsdata)
- [Time-driven triggers in Apps Script](https://developers.google.com/apps-script/guides/triggers/installable#time-driven_triggers)
- [Apps Script web app deployment and permissions](https://developers.google.com/apps-script/guides/web)
- [Apps Script Properties Service](https://developers.google.com/apps-script/guides/properties)
- [Apps Script quotas and limits](https://developers.google.com/apps-script/guides/services/quotas)
