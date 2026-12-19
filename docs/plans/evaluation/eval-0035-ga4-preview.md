# Local GA4 page-view simulation

2026-12-20 · [run-20261220-03](../run/run-20261220-03-ga4-preview.md) · Attempt 1 · [FEAT-0035](../feature/feat-0035-ga4-collection.md) · [SPEC-0014](../spec/spec-0014-ga4-preview.md) · `foundation-contract` · frontend

**Result** PASS for local simulation. **Evidence coverage** includes the public HTML, synthetic time and storage cases, and a two-tab local browser walkthrough.

## Contract

The [choice and preview check](../../../scripts/check-library-privacy.mjs) compared exact simulated events for Allow and Decline across 114 published paths. Supplied search, tag, fragment, title and referrer values stayed out of the payload. The event included the canonical public URL, path as title and empty referrer. The proposed configuration disables the automatic initial view, Google signals and ad personalization. The [page-open check](../../../scripts/check-library-page-views.mjs) retained the production observer's origin, route and visibility restrictions.

Simulated checks covered a valid previous choice, lost storage, failed writes, malformed and future timestamps, the 180-day boundary before timer delivery, a grant from a different tab, withdrawal before the storage notification and a persisted page restoration. No case replayed activity from before permission.

## Functional

| Local browser action | Observed preview events |
| --- | --- |
| Load one article and search in another tab, then open HTTP Calls with WebClient | None before permission |
| Allow on HTTP Calls with WebClient | One for the displayed note. The other tab stayed silent. |
| Open the Spring list, read Batch Writes with JdbcTemplate and return to HTTP Calls with WebClient | No list event on return to browsing. Two views for the first note and one for the second across the sequence. |
| Visit Home with a query and fragment, then open Privacy | One clean Home URL. No Privacy view. |
| Withdraw in Privacy, open the next article, then allow again in Privacy | No additional article events |
| Open a different note after reallowing, then reload it | One on opening and one on reload |
| Revisit Home with a refusal saved by the preceding local build | No event. The settings link remained available. |

The sampled documents showed no external resource entries, Google tag globals or script-readable cookies. The test listener ran only in the test tabs. Formatting, lint, generated shell, library, URL, search, icon and Design checks passed.

No live tag, stream configuration, actual HTTP payload, Google receipt or public number was tested. The simulated configuration cannot establish whether automatic stream events are disabled. Real transport, its headers and withdrawal behavior require separate verification before release.
