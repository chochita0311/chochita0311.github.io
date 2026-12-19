# FEAT-0036 · Public readership totals

| Status | Type | Surface | Execution profile | Evaluators | Parent |
| --- | --- | --- | --- | --- | --- |
| `draft` | foundation | data | foundation-contract | contract, functional | [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) |

## Boundary for review

One validated static snapshot supplies the [counter display](feat-0037-readership-display.md). It contains the reporting period, one site total and article totals keyed by [stable note ID](../../policies/archive/note/note-data-contract.md#id-rules). Keep the reporting process private and independent of note Markdown, browse and search indexes. No public credentials, individual events or browser calls to the reporting API.

## Dependencies

Use the verified [collection scope](feat-0035-ga4-collection.md) and the first measured production date. Confirm reporting access, the publication mechanism, refresh schedule, Korea time cutoff and treatment of incomplete reports with the owner. Daily refresh is proposed. Publishing externally requires separate authorization.

## Pass or fail

- Compare both totals with the same stream, period and scope in GA4. Use [totalUsers and screenPageViews](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema) across the reporting period. A single recognized visitor returning on two days contributes one site visitor. Two opens of the same article contribute two views.
- Match current and former article paths to the same ID exactly once. Lists, redirects and unrelated paths add no note views. Ambiguous identity prevents publication of a misleading count.
- Only verified nonnegative integer values reach the display. Distinguish a known zero from an unavailable value. Incomplete, failed or invalid refreshes preserve the last valid snapshot and cutoff. Before the first successful report there are no public numbers.

**Trace** · Proposed 2026-12-19. No spec, run, evaluation or fix yet.
