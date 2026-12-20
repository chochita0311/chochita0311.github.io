# FEAT-0037 · Display verified analytics totals

| Recorded lifecycle status | Type | Surface | Execution profile | Evaluators | Parent |
| --- | --- | --- | --- | --- | --- |
| `in-loop` at execution | product | frontend | frontend-product | design, functional, UX heuristic, contract | [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) |

Deployed December 20, 2026. [Local display checks](../evaluation/eval-0037-analytics-totals.md) used synthetic totals. The [integration release](../run/run-20261220-07-analytics-api.md) connected the public endpoint. Final owner acceptance is unrecorded.

## Display boundary

Show the [verified totals](feat-0036-analytics-api.md) in the [chosen locations](../prd/prd-0012-site-visitors-and-note-views.md#confirmed-placements-and-exclusions). This covers Home, the note reader, mobile rows and desktop cards. No live tracking, date or tag changes, extra rankings, sorting changes or desktop list counts.

## Pass or fail

- In both themes Home has only its cumulative visitor figure. An article's count matches its mobile row and desktop card for the same reporting period. Verify the collection and title variants, long labels, large numbers and singular units.
- Preserve category links, Copy, Published, Tags, References and the heading hierarchy. Test narrow widths down to 320px. Screen readers can identify each unit without hearing the icon separately.
- Desktop list rows retain their existing geometry, hover, focus and keyboard order. Search, filters, pagination, grid changes, history and responsive resizing never show a previous note's total on a different note.
- No valid value means no count, separator or gap. A slow or failed fetch never blocks navigation or static reading. Readers declining analytics have equal access to the aggregate figures.

**Trace** · On 2026-12-20 the owner requested implementation of the previously confirmed placements. The display can be checked with local examples while the reporting and release decisions remain separate. [Display spec](../spec/spec-0017-analytics-totals.md) · [Run](../run/run-20261220-06-analytics-totals.md)
