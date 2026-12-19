# FEAT-0034 · Privacy and analytics choice

| Recorded lifecycle status | Type | Surface | Execution profile | Evaluators | Parent |
| --- | --- | --- | --- | --- | --- |
| `in-loop` at execution | product | frontend | frontend-product | design, functional, UX heuristic, contract | [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) |

## Approved local boundary

Readers can open an English notice from the first-visit prompt on every library page, understand the proposed use of GA4 and cookies, decline or change their choice and return to the same content. Keep the existing [library typography, navigation and controls](../../policies/design/design-constitution.md). This feature owns the public notice and the reader's choice. It cannot load GA4, send events, accept account terms or publish counts.

The owner chose a non-blocking first-visit choice below the reading area. Give Decline and Allow equal weight. After a choice, retain the `Privacy` link only below Recently updated on Home. Leave all other page endings unchanged. Keep the question short and explain how to change a choice next to the controls on Privacy. Measurement starts off. Preview any further design decisions with the owner.

## Choice and release boundary

Check first visits on About and Design. Remember either answer in this browser for 180 days from the last explicit choice. Visiting again does not renew it. A new decision replaces the old one. The reader can return through browser history. Opening Privacy directly also works.

The original implementation limited the interactive choice to local previews. The [separate production decision](feat-0035-ga4-collection.md#separate-live-decision) covers the live notice and activation. A test choice can never authorize production collection.

## Pass or fail

- On desktop and mobile in both themes the prompt is reachable by keyboard and touch, including from a direct article or an empty list. After a choice, the site logo leads to Home and its Privacy link. Reading, searching, copying and navigation remain available before and after a choice.
- The notice describes the actual data, purpose, cookies, Google processing, published totals and how to change the choice. Its disclosures match the approved setup.
- Where permission is required, allowing and declining are equally accessible. Opening or leaving the notice grants nothing. A refusal or withdrawal remains effective. Missing, invalid or unavailable preference storage never grants consent.
- Returning preserves the originating page and reading position. The desktop list rows, reader metadata, mobile drawer and Design workspace retain their existing behavior.

**Trace** · The owner selected B and 180 days for either answer. After [the initial run](../run/run-20261220-01-library-privacy.md), the owner reviewed the Home-only link and compact notice and asked to proceed on 2026-12-20. [SPEC-0013](../spec/spec-0013-library-privacy.md) · [Revised run](../run/run-20261220-02-privacy-placement.md) · [Evaluation](../evaluation/eval-0034-library-privacy.md)
