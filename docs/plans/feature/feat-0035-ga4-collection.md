# FEAT-0035 · GA4 collection for eligible page opens

| Recorded lifecycle status | Type | Surface | Execution profile | Evaluators | Parent |
| --- | --- | --- | --- | --- | --- |
| `in-loop` at execution | foundation | frontend | foundation-contract | contract, functional | [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) |

Deployed December 20, 2026. [Production collection](../evaluation/eval-0035-ga4-live.md) was verified with a consenting Home visit. Final owner acceptance is unrecorded.

## Approved local boundary

Join [eligible page opens](feat-0033-library-page-views.md) and the [reader choice](feat-0034-library-privacy.md) in a local simulation. On a successful Allow, count the currently displayed eligible page once, then each subsequent eligible opening. Do not replay prior navigation or count already open pages in other tabs. The result is observable locally without the Google tag, a measurement ID, analytics cookies, reporting credentials, network delivery, public totals, account edits or deployment.

## Web stream settings

On 2026-12-20 the owner separately approved five changes to [enhanced measurement](https://support.google.com/analytics/answer/9216061?hl=en). Reopening the saved web stream confirmed that page loads, scrolls and outbound clicks remained on. Browser history changes, site search, form interactions, video engagement and file downloads were off. GA4 still showed collection as inactive.

## Approved preflight

The owner authorized a notice preview and an isolated check with one download of the stream's Google tag. The [preflight](../spec/spec-0015-ga4-preflight.md) used synthetic searches, blocked external traffic and kept the tag file and measurement ID outside the site. The ordinary local preview stays offline. [Run](../run/run-20261220-04-ga4-preflight.md) · [Observed requests and limits](../evaluation/eval-0035-ga4-preflight.md)

## Separate live decision

On 2026-12-20 the owner reviewed processing conditions and possible international transfers and approved the notice, opt-in, 180-day choice, withdrawal and live collection on the library's Home, Archive, Notes, About and Design pages. The owner authorized publishing to `master` and a consenting browser visit to check Realtime. This approval does not cover accepting terms on the owner's behalf, account changes, public counts or other sites. [Live spec](../spec/spec-0016-ga4-live.md) · [Run](../run/run-20261220-05-ga4-live.md)

## Local checks

- Allow on B after reading A yields B once. A new opening of A then yields A. Repeated rendering, a stored-choice refresh and route controls cannot duplicate a view.
- Pending, declined, withdrawn, expired, invalid and unavailable choices yield no event. A direct Privacy visit, a frame, a redirect and a non-loopback origin are excluded from the preview.
- Validate the exact event fields. Only a public path may determine the reported location and title. Exclude the referrer, queries, fragments, search text, user IDs and advertising. Opening a note and using the controls still work without Google services.

## Additional checks required before live use

- Unapproved setup, excluded contexts and pending required permission produce no tag load, analytics cookies or analytics traffic. Declining or withdrawing stops further measurement. Granting permission never replays earlier navigation.
- With permission, the browser reports each eligible opening once, including direct and in-page navigation. Suppress the [automatic initial view](https://developers.google.com/analytics/devguides/collection/ga4/views) with `send_page_view: false` on each page. Prove this with intercepted requests before any live verification.
- Neither automatic nor manual requests disclose search text in parameters, locations, referrers, titles or request headers. Check scrolls and outbound clicks, including `link_url`, after a search. No advertising, personalization, custom user identifiers or search events.
- Blocking the tag or delaying the network leaves the static article, search, navigation, appearance and copying usable. An authorized live check must distinguish actual GA4 receipt from local test results.

**Trace** · The [local simulation](../spec/spec-0014-ga4-preview.md) and [isolated check](../spec/spec-0015-ga4-preflight.md) preceded the separate deployment decision. Neither test can grant permission for a visitor on the published site. The [production check](../evaluation/eval-0035-ga4-live.md) confirmed a Home page view in Realtime on 2026-12-20.
