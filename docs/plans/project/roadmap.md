# Project Roadmap

## Current Direction
- Clean up the repository around a clear notes-first product shape.
- Keep the static app easy to browse, search, read, and maintain.
- The [December rollout](../design/design-plan.md#library-pair-adoption) delivered the home entry, responsive shared navigation, reader refinements and the Design specimen library. Notes search uses title, tags and body text with optional category and collection scope. The [search contract](../../policies/archive/note/archive-search-contract.md) owns the indexed fields.

## Near-Term Priorities

- [Opt-in measurement](../run/run-20261220-05-ga4-live.md) and [public totals](../run/run-20261220-07-analytics-api.md) are live. The first populated GA4 screen comparison covered Home only. [Match the full reporting filters](../../policies/project/developer-guide.md#verifying-a-published-count) for visitors and, once an article has a processed view, compare that note’s ID, value and [display locations](../../policies/design/design-constitution.md#visitor-and-note-view-totals).
- Recheck the [December 9 sitemap submission](sitemap-verification.md#december-9-2026-submission), the representative article’s index status and [About indexing](sitemap-verification.md#december-9-2026-about-deployment). December 16, 2026 was the suggested follow-up date. No later result is recorded here. Follow [sitemap operations](../../policies/project/sitemap-operations.md#processing-and-troubleshooting) and, if needed, request indexing once each for Home, the Notes entrance and a representative article. Compare with December 9 and add the new dates and findings to the verification history.
- Reduce ambiguity between Markdown archive content and UI preview data.
- Keep the generated note index simple for now while preparing the runtime for future archive growth.
- Keep the generated archive index field set under review so it stays lean for current browse needs without blocking future features such as bookmarks, tag search, and richer sorting.
- Evaluate whether indexing summaries or taxonomy terms would add useful searches beyond the current fields and scope filters.
- Keep repository docs clean, separated, and easy to navigate.
- Continue simplifying the app toward a clearer personal notes experience.

## Deferred Work

- The broader April route-boot draft remains deferred without a scheduled date. It records the original reproduction and prerequisites for a new pass. The [December Notes and Home decisions](../design/design-plan.md#december-27-notes-and-home-loading) cover first display, pending search and placeholders on those pages. [Route-boot PRD](../prd/prd-0008-initial-route-render-flash-elimination.md)
- Defer the custom GitHub Pages 404 page to a future design pass. A mistyped path such as `/archive/not/technology` currently shows the default server error. When picking this up, design a way back to the library and verify that the missing path still returns HTTP 404.
- Defer the guestbook. GitHub Pages serves static files, so a shared guestbook needs somewhere to store submissions. Decide where messages will live, how the owner will moderate them and whether individual notes should accept comments. The reference post embeds the giscus client in its HTML. That service stores comments in GitHub Discussions. [Reference post](https://adonaiohesed.github.io/posts/waybackurls/) · [giscus](https://giscus.app/)

## Longer-Term Direction
- Improve the connection between `NOTES/` content and the browser runtime.
- Evolve the generated note index from a single runtime file toward a layered structure such as manifest plus recent and per-category indexes when archive size makes that tradeoff worthwhile.
- Expand note-management workflows without losing the lightweight static model.
- Keep future growth compatible with GitHub Pages and long-term archive maintenance.
