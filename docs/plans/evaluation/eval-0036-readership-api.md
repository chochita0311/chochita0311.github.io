# Readership API checks

2026-12-20 · [run-20261220-07](../run/run-20261220-07-readership-api.md) · Attempt 1 · [FEAT-0036](../feature/feat-0036-readership-totals.md) · [SPEC-0018](../spec/spec-0018-readership-api.md) · `foundation-contract` · data and frontend

## Local checks

**PASS** for the offline contract and behavior. The [producer check](../../../scripts/check-readership-api.mjs) ran the Apps Script source against simulated services. All 114 paths matched the generated site. An old and current path credited one ID. The full-period user metric was independent of the page rows. Two installer calls registered one clock in the simulation. Unavailable maps, quota errors, partial rows, sampling, thresholding, timezone errors and mismatched totals preserved the previous value.

The GET test supplied unexpected parameters and a stored object with an extra field. Only dates, visitors and the view map were returned. Invalid public fields yielded null. The [display check](../../../scripts/check-readership.mjs) covered 99 notes, explicit zero, missing counts, unavailable endpoints and a credential-free, referrer-free request from a synthetic search URL. Local and embedded loads made no requests. The [display comparison](eval-0037-readership-display.md) covers appearance and layout.

Formatting, JavaScript lint, shell freshness, consent, page openings, URLs, sitemap, search, icons and Design loading passed. The review used the primary agent and repeatable checks. No report values, OAuth tokens, user account addresses or private project identifiers belong in the public diff.

## Live checks

**Partial** before the integration release. The owner account and developer matched. The private project uses the Seoul timezone, read-only Analytics, URL fetch restricted to the public map and clock access. The notice comparison was opened before release. The initial GA4 report using the generated paths and a separate query for the entire host and stream both returned no processed rows. No zero or example totals were substituted.

Version 1 of the public GET returned HTTP 200 and JSON `null` through the Google redirect from the production origin without credentials or a referrer. Supplying extra arguments produced the same response. One time-driven `refresh` trigger was registered on Head. The editor lacks a three-hour option. The [scheduled guard](../../policies/project/developer-guide.md#readership-display) was checked with a simulated clock across three hours. A populated comparison and actual scheduled interval require later data and executions.
