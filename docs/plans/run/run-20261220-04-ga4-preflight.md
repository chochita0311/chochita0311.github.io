# run-20261220-04 · Isolated Google tag check

[FEAT-0035](../feature/feat-0035-ga4-collection.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [SPEC-0015](../spec/spec-0015-ga4-preflight.md)

Attempt 1 · frontend · `foundation-contract` · Contract and functional checks plus a visual and usability check of the notice. Starting from the [local simulation](run-20261220-03-ga4-preview.md) on `1d7d21b6`, the owner requested a revised notice and approved one tag download for isolated verification. No live delivery, account changes, production wiring or deployment. No separate resource cap.

The first browser check caught a missing port on the local collector URL. The content security policy blocked the request. The test adapter now restores the loopback port. The server also serves Markdown and Design assets and cancels external navigation after the tag observes the click. The initial withdrawal check left two test cookies. The revised adapter removes both on withdrawal and expiry.

[Evaluation](../evaluation/eval-0035-ga4-preflight.md) · PASS WITH SUGGESTIONS for the isolated check. Coverage is complete for this local scope. The tag only reported the first 90% scroll across consecutive articles in one document. Review the proposed notice and this limitation before deciding on live use. The test servers stopped and the temporary tag, ID and browser state were removed.
