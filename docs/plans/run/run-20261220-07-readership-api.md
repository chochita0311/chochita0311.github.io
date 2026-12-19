# run-20261220-07 · Readership API

[FEAT-0036](../feature/feat-0036-readership-totals.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [SPEC-0018](../spec/spec-0018-readership-api.md)

Attempt 1 · `foundation-contract` · data and frontend integration · contract, functional and notice checks. Baseline `274515b5` with the [local display](run-20261220-06-readership-display.md). Verify the producer, anonymous response and display before one approved integration release. Keep recurring report data outside Git.

The [contract and functional checks](../evaluation/eval-0036-readership-api.md) passed locally. The live API matched the empty reports and a single scheduled job was registered. The release carries no statistics. Check the hosted path map and initial refresh after publication. Compare populated totals and actual trigger times when available.
