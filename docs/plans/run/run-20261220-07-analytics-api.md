# run-20261220-07 · Analytics API

[FEAT-0036](../feature/feat-0036-analytics-api.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [SPEC-0018](../spec/spec-0018-analytics-api.md)

Attempt 1 · `foundation-contract` · data and frontend integration · contract, functional and notice checks. Baseline `274515b5` with the [local display](run-20261220-06-analytics-totals.md). Verify the producer, anonymous response and display before one approved integration release. Keep recurring report data outside Git.

The [contract and functional checks](../evaluation/eval-0036-analytics-api.md) passed locally. The initial live API correctly returned no totals while reports were empty. The owner later approved the naming update and the reliability fixes on the existing deployment. Refreshes keep statistics outside Git.

**Deployed on December 20, 2026.** The [production checks](../evaluation/eval-0036-analytics-api.md#production-verification) covered the hosted map, the three-hour schedule, the saved snapshot and anonymous access. Before release, both comparison reports were empty. The first populated comparison happened after publication. Whether the empty comparison satisfied the [original release criterion](../spec/spec-0018-analytics-api.md) remains open. The visitor figure agreed with the property’s GA4 Events screen. Only Home appeared in Pages and screens. An independent comparison with the full production filters remains open. Use the [verification procedure](../../policies/project/developer-guide.md#verifying-a-published-count) for visitors and, once GA4 shows an article row, its stable ID and rendered views.

**Local follow-up, December 20.** The candidate after `8308d2ab` passed the [regression suite and historical listing check](../evaluation/eval-0036-analytics-api.md#regression-coverage) alongside the [consent](../evaluation/eval-0035-ga4-live.md#local-closeout-checks) and [layout](../evaluation/eval-0037-analytics-totals.md#local-closeout-checks) checks. The rebuild preserved the published map, indexes and sitemap. There were no changes to GA4 settings, the private producer, version 3 web app or schedule.
