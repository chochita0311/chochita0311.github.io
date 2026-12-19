# SPEC-0014 · Local GA4 page views

[FEAT-0035](../feature/feat-0035-ga4-collection.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [run-20261220-03](../run/run-20261220-03-ga4-preview.md) · Attempt 1 · `foundation-contract` · frontend

Use the existing top-level loopback preview and [choice lifetime](spec-0013-library-privacy.md). Start with one view for a valid saved allowance at entry or a successful Allow on the current eligible page. A change from another tab permits future openings only. A restored document can qualify once. Recheck the choice on delivery and stop on withdrawal, expiry or storage failure. Never queue earlier pages.

Reuse the [page-open rules](spec-0012-library-page-views.md). A local document must declare the same public URL as its generated counterpart. Keep the ordinary observer's origin check and the public site's existing behavior intact. Privacy has no page view. The preview emits one transient `library:ga4-preview` event per qualifying opening. Use the canonical URL for `page_location`, the public path for `page_title` and an empty `page_referrer`. Exclude all other page input. Show the intended manual [page-view settings](https://developers.google.com/analytics/devguides/collection/ga4/views) and [advertising controls](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) in the local preview data.

Use synthetic choice and navigation tests plus browser samples with the local site. Check payloads, transitions, storage failures, duplicate suppression, tab synchronization and the absence of external delivery. No connection to Google, real tag, analytics storage, public UI change or stream edit. The check ends at the local event, before any network transport.
