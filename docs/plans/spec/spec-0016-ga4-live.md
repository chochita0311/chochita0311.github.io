# SPEC-0016 · Consent-based GA4 on the published library

[FEAT-0035](../feature/feat-0035-ga4-collection.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [run-20261220-05](../run/run-20261220-05-ga4-live.md) · Attempt 1 · frontend · `foundation-contract`

Use the [page-open rules](spec-0012-library-page-views.md), [choice layout](spec-0013-library-privacy.md) and [verified tag behavior](../evaluation/eval-0035-ga4-preflight.md). Keep the compact first-visit question. Explain the real cookie use, external clicks, scrolling, potential processing outside the visitor’s country and how to change a decision. Only the production site can activate the configured Google tag. Local simulations, frames, redirects, unrelated paths and Privacy must never send events.

Use a separate production choice, valid for 180 days from an explicit decision. Only open the tag after valid permission on an eligible page. Disable automatic initial views, advertising and Google signals. Set the public URL and path as event defaults without the original referrer. Track article changes once and update list context without a new view. Keep automatic scrolls and external clicks. Stop on loss of permission, discard pending views and expire only this library’s analytics cookies. A previous preview answer never grants live access.

Test the release branch without Google traffic before publishing. Confirm the deployment revision and the served assets. Check the initial live prompt, a single explicit Allow and the GA4 Realtime report. Distinguish browser requests from confirmed receipt. No changes to the Google account or published counters.
