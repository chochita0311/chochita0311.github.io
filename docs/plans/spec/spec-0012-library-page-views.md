# SPEC-0012 · Local page-view observation

[FEAT-0033](../feature/feat-0033-library-page-views.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [run-20261219-01](../run/run-20261219-01-library-page-views.md) · Attempt 1 · `foundation-contract` · frontend

## Observation boundary

An explicitly started observer may give its caller a single canonical public path per eligible opening. No page starts the observer in this feature. Nothing loads the Google tag, sends or persists analytics, or changes a visible control. The [entry shells](../../policies/project/architecture.md#runtime-entry-shells) require no new script requests.

- Accept only a top-level document at the origin defined by the [route helpers](../../../assets/js/archive/route.js). Match the requested pathname to the declared public page. Accept the static `index.html` spelling. Exclude redirects, other projects, unknown routes, hidden articles and frames. Never derive a path from a title, form value, referrer, query or fragment.
- On entry, recognize Home, About, Archive, the Design shell and published Notes pages. A visible generated article qualifies immediately, even if the interactive load fails. The old Notes category query redirects to a published path and has no separate view.
- The [reader](../../../assets/js/note/archive-controller.js) signals a committed route after rendering, metadata and history updates. The signal carries no URL or user input. Only an article change produces a new in-page view. A committed list ends the prior article. Filtering, jumping, copying and layout updates cannot produce article views.
- Suppress consecutive displays of the same article in one document, including enhancement and retry. Count a successful return from another article or list, a new document, and a persisted browser page restoration. A pending, failed or superseded load cannot claim an opening. Detaching the observer stops delivery.

## Evidence

Contract checks use the published local HTML and synthetic origins to check paths, exclusions, search privacy and output shape. Functional checks exercise the reader's direct, successful, restored, failed, retried and superseded states locally. Verify that the reader works without an observer and run the project's lint, URL and search checks. The live account and production origin are outside this run.
