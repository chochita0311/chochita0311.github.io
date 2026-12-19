# SPEC-0015 · Consent and isolated Google tag requests

[FEAT-0035](../feature/feat-0035-ga4-collection.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [run-20261220-04](../run/run-20261220-04-ga4-preflight.md) · Attempt 1 · frontend · `foundation-contract`

Keep [the choice and layout](spec-0013-library-privacy.md). Preview the English prompt and notice with scrolls and link clicks. Explain the 90% threshold and the destination URLs of external links. Leave the 180-day rule, the Home-only settings link and public totals unchanged.

Keep the [offline preview](spec-0014-ga4-preview.md) as the default. Only the isolated test may supply a tag. Use a separate browser origin, a loopback collector, synthetic input and a policy blocking external traffic. Keep the downloaded script and its ID out of the repository. Do not persist raw requests. Verify the isolation before loading the script.

Start the tag only after permission on an eligible opening. Use clean page defaults for automatic events, suppress the automatic initial view and emit each approved opening once. Test the current page at permission, repeated rendering, note transitions, a return to the list, scrolls, external clicks, decline and withdrawal. Examine URLs, bodies and referrers for search terms. Report any behavior the local collector cannot establish. Keep the public site disconnected and the account unchanged.
