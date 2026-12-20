# FEAT-0036 · Public analytics API

| Recorded lifecycle status | Type | Surface | Execution profile | Evaluators | Parent |
| --- | --- | --- | --- | --- | --- |
| `in-loop` at execution | foundation | data | foundation-contract | contract, functional | [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) |

Deployed December 20, 2026. [Production checks](../evaluation/eval-0036-analytics-api.md#production-verification) covered the API and a Home-only report. The reporting run tracks the remaining comparisons. Final owner acceptance is unrecorded.

## Approved boundary

One validated snapshot in Apps Script supplies the [counter display](feat-0037-analytics-totals.md). It contains the reporting period, one site total and article totals keyed by [stable note ID](../../policies/archive/note/note-data-contract.md#id-rules). Keep the reporting process private and independent of note Markdown, browse and search indexes. No public credentials, individual events or browser calls to the GA4 reporting API.

## Dependencies

Use the verified [collection scope](feat-0035-ga4-collection.md). The owner approved a site-specific project in the personal account, read-only reporting, public path lookup, automatic refresh every three hours from 2026-12-20 through today in Korea, anonymous access to validated totals and a single integration release after disclosure and security checks. No Git writes on refresh, billing, terms changes or work accounts.

## Pass or fail

- Compare both totals with the same stream, period and scope in GA4. Use [totalUsers and screenPageViews](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema) across the reporting period. A single recognized visitor returning on two days contributes one site visitor. Two opens of the same article contribute two views.
- Match current and former article paths to the same ID exactly once. Lists, redirects and unrelated paths add no note views. Ambiguous identity prevents publication of a misleading count.
- Only verified nonnegative integer values reach the display. Distinguish a known zero from an unavailable value. Incomplete, failed or invalid refreshes preserve the last valid snapshot and cutoff. Before the first successful report there are no public numbers.

**Trace** · Approved 2026-12-20. [Reporting spec](../spec/spec-0018-analytics-api.md) · [Run](../run/run-20261220-07-analytics-api.md)
