# SPEC-0018 · Analytics API

[FEAT-0036](../feature/feat-0036-analytics-api.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [run-20261220-07](../run/run-20261220-07-analytics-api.md)

Generate a public map of eligible paths and stable article IDs, including historical article paths, from the same routes that produce the static pages. Use it privately to filter GA4 by production stream, hostname and page views. Compare the all-path view count to the sum of the path rows before replacing the previous result. Read distinct visitors once for the full Korea date range starting 2026-12-20. Reject incomplete, ambiguous or invalid input. Do not infer views for absent rows.

Only the private refresh job reads reports, whether scheduled or run manually. A public GET ignores all arguments and returns the last verified four-field snapshot or JSON `null`. Only the private project stores GA4 settings. Do not publish raw reports, keys or per-visit histories. Limit scopes to read-only analytics, fetching the site's path map and scheduling.

Home and Notes request one fixed endpoint without credentials, referrer, search or article parameters. Preserve [the display contract](spec-0017-analytics-totals.md), independent consent and offline local previews. Update Privacy and preview the change before release. Check malformed, empty and failed refreshes, redirects, consent states, anonymous cross-origin access and hosted behavior. Verify the report against GA4 before publishing numbers.
