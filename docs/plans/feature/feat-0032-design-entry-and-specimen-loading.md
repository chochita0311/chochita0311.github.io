# FEAT-0032 · Open a Design specimen promptly

| Recorded lifecycle status | Execution | Owner acceptance | Type and profile | Parent |
| --- | --- | --- | --- | --- |
| `in-loop` at execution | Implemented and deployed on 2026-12-03 | Awaiting owner review | product · frontend · frontend-product | [PRD-0011](../prd/prd-0011-design-archive-response-time.md) |

The owner requested implementation of the proposed first-visit and specimen-opening improvements while preserving usability. The feature starts at the Design entrance, a category or a shared item URL and ends when the intended example can be used. Reduced transfer and earlier response should be observable on a fresh visit and when choosing an item in the open library.

The complete searchable catalog, public URL and history behavior, keyboard controls, selection of provider and example, bookmarks, source reader and both appearances remain part of acceptance. The import must reproduce the runtime from the Form Archive build. Home and Notes are regression surfaces for shared resources.

Compare the prior checkout and the candidate under matched conditions. Check a multiple-provider component, single-provider element, Studio example and reference path, including a rapid route change and a resource failure. Contract, functional and interaction checks use the [loading specification](../spec/spec-0011-design-entry-loading.md).

The owner authorized implementation of this opening flow and publication once the required checks passed and blocking findings were resolved. The PRD's other page proposals and numerical targets remain proposals. The browser evaluation reported `PASS WITH SUGGESTIONS` with partial coverage. The 75th-percentile time improved on all three public mobile-emulated first-visit paths and stayed above the proposed target on each path. The owner can use those measured results to decide feature acceptance. [Run](../run/run-20261203-01-design-entry-loading.md) · [Browser evaluation](../evaluation/eval-0032-functional-design-entry-loading.md)
