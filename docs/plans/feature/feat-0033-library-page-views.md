# FEAT-0033 · Which page opens count

| Recorded lifecycle status | Type | Surface | Execution profile | Evaluators | Parent |
| --- | --- | --- | --- | --- | --- |
| `in-loop` at execution | foundation | frontend | foundation-contract | contract, functional | [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) |

## Boundary for review

Determine locally whether a displayed library page qualifies for one view. The only result is its public canonical path or no event. The [route helpers](../../../assets/js/archive/route.js), published note data and [reader](../../../assets/js/note/archive-controller.js) establish the destination and whether it opened. Redirects and attempted navigation alone never qualify.

This first feature can be checked with synthetic inputs and a local test observer. It adds no tag, requests, stored analytics history, consent controls or public counts. No live GA4 access or other feature is needed. The later [collection feature](feat-0035-ga4-collection.md) owns whether anything may be sent.

## Pass or fail

| Condition | Expected result |
| --- | --- |
| Direct top-level entrance on the production origin at Home, About, Archive, Notes or Design | One path for that library page. A Design fragment refers to the Design entrance. |
| Visible, published article A loads directly, then the reader enhances it or fails to enhance it | A once. No second view on enhancement or retry of the same rendering. |
| Open A, switch successfully to B, then return to A | A, B, A in order. A reload adds one opening. |
| Failed or superseded switch, list restoration, filter, layout, pagination, copy or heading jump | No new article view. Unchanged content produces no new event. |
| Preview or foreign origin, unrelated project path, unknown note, frame or redirect document | No event. The final published destination can qualify independently. |
| A search term appears in a URL, title, fragment or referrer | Only the known public path can emerge. No raw query, fragment, title, referrer or typed text. |

Preserve static reading, history restoration, search, sidebar selection and the generated URLs. The [entry shells](../../policies/project/architecture.md#runtime-entry-shells) remain usable if the observer is absent.

**Trace** · On 2026-12-19 the owner approved local implementation and verification with GA4 disconnected. On 2026-12-20 the local checks passed and the owner proceeded to the choice and [local simulation](feat-0035-ga4-collection.md). [SPEC-0012](../spec/spec-0012-library-page-views.md) · [run-20261219-01](../run/run-20261219-01-library-page-views.md) · [Contract](../evaluation/eval-0033-contract-library-page-views.md) · [Functional](../evaluation/eval-0033-functional-library-page-views.md)
