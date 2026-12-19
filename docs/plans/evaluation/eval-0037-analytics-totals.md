# Analytics totals display check

2026-12-20 · [run-20261220-06](../run/run-20261220-06-analytics-totals.md) · Attempt 1 · [FEAT-0037](../feature/feat-0037-analytics-totals.md) · [SPEC-0017](../spec/spec-0017-analytics-totals.md)

**Result** PASS for local display with synthetic aggregates. Primary review used the [automated check](../../../scripts/check-analytics-totals.mjs) and two loopback sites with identical code. One served example numbers and one served `null`. No public numbers or changes to account permissions were part of this check.

- **Contract.** All 99 generated articles used the expected stable ID. Checks included malformed data, missing IDs, explicit zero, singular and plural labels, replacement cards and accessible descriptions. Lint, generated shell, URL, search, page-view, privacy, icon and Design checks passed.
- **Layout.** At 1280px the desktop list screenshots matched byte for byte. Home displayed only the cumulative figure. Grid counts aligned with the collection. At 390px, collection lists without labels showed counts beside titles. At 320px the short path used compact spacing and the long Software Engineering path used the utility row. Both appearances were sampled. The measured screens had no horizontal overflow.
- **Interaction.** During in-page navigation the reader changed from one view to a four-digit plural value. Grid pagination and a subsequent search reused a single file and showed the matching note IDs. Returning to desktop list width removed the numbers. The local browser made no external requests.

This check cannot establish the accuracy or freshness of GA4 reports. Those depend on the [reporting process](../feature/feat-0036-analytics-api.md) and a separate live comparison.
