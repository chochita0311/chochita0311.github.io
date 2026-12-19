# Local reader transitions

[run-20261219-01](../run/run-20261219-01-library-page-views.md) · Attempt 1 · [FEAT-0033](../feature/feat-0033-library-page-views.md) · [SPEC-0012](../spec/spec-0012-library-page-views.md) · `foundation-contract` · frontend · 2026-12-20

**Result** PASS · **Evidence coverage** complete for the approved local checks.

Chromium opened the site from a local loopback server. The reader opened without an observer. An observer on the actual local origin stayed silent. A second test observer used the same DOM and navigation events with a simulated production origin.

| Reader action | Observed result |
| --- | --- |
| Open HTTP Calls with WebClient, follow Next to Batch Writes with JdbcTemplate, go Back | The first article appeared twice and the second once in the recorded paths. |
| Reject the next article load, then choose Try again | No change on failure. One new path on success. |
| Hold the next article response, open the previous article and release the late result | Only the selected article appeared. The late completion left its title, path and count unchanged. |
| Block local Markdown on a direct article and retry after unblocking | Static text remained available. The observer saw the static article once. Successful enhancement added no view. |
| Follow a heading, open the collection, switch to grid, search, reopen the article and return | Only the reopening added an article view. The query stayed out of the recorded paths. Grid, search and focused result were restored. |
| Turn to page two, open a JVM note, invoke Copy with a stub clipboard and return | Only the article opening added a view. The Java sidebar link was current. Page two and the originating link regained focus on return. |

The [automated check](../../../scripts/check-library-page-views.mjs) also covered ordinary and persisted `pageshow` events and observer detachment. A synthetic persisted event exercised the handler. Native cache admission and the operating system clipboard were outside this local counting decision. No GA4 traffic or public deployment was required.
