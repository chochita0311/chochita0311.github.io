# Local page-view contract

[run-20261219-01](../run/run-20261219-01-library-page-views.md) · Attempt 1 · [FEAT-0033](../feature/feat-0033-library-page-views.md) · [SPEC-0012](../spec/spec-0012-library-page-views.md) · `foundation-contract` · frontend · 2026-12-20

**Result** PASS · **Evidence coverage** complete for the local contract.

The [reader](../../../assets/js/note/archive-controller.js) notifies the window after committing the page metadata, history and mounted entry. Its event has no payload. The [observer](../../../assets/js/shell/page-views.mjs) checks the origin, top-level context, route and displayed page against the URL declared by the site. No entry HTML loads the observer. No tag, network client or analytics storage was introduced.

The [local check](../../../scripts/check-library-page-views.mjs) passed using Node 24 and the repository's HTML. All 114 sitemap paths, including 99 articles, produced one string argument equal to the public path even with test input in the URL, fragment, title and referrer. The article's `index.html` form normalized to the same path. A stale URL, unknown slug, hidden article, iframe, missing router, other project, local or foreign origin, HTTP origin, legacy category handoff and simulated redirect were excluded. The published checkout has no redirect pages, so the redirect example used a fixture.

`npm run lint`, `node scripts/check-library-page-views.mjs`, `node scripts/check-note-urls.mjs` and `node scripts/check-note-search.mjs` passed. No blocking gap was found. This scope covers the observer's output only. Future Google tag behavior, automatic events and request headers require separate verification.
