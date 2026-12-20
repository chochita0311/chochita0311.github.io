# Google Analytics deployment check

2026-12-20 · [run-20261220-05](../run/run-20261220-05-ga4-live.md) · Attempt 1 · [FEAT-0035](../feature/feat-0035-ga4-collection.md) · [SPEC-0016](../spec/spec-0016-ga4-live.md) · frontend

**Result** PASS for collection and the authorized Home visit. **Evidence coverage** includes offline checks on every published content path, the [isolated tag test](eval-0035-ga4-preflight.md), a deployed asset comparison and a live browser check. Public reporting is a separate feature.

## Before release

The [privacy check](../../../scripts/check-library-privacy.mjs) used inert scripts for 114 paths. A preview grant could not activate production. An explicit Allow queued only the current view. Delivered locations and titles used public paths, and the referrer was empty. Checks covered refusal, cross-tab withdrawal, storage failure, delayed loading, an unavailable tag, cookie cleanup and expiry. The settings page never loaded the tag.

The Notes rebuild changed only the two script versions in 110 generated pages. Note content, search and browse data and sitemap entries stayed unchanged. Formatting, lint, shell, page-view, URL, search, Design loading and icon checks passed.

## Production

GitHub Pages built [the released revision](https://github.com/chochita0311/chochita0311.github.io/commit/9316e3c387e00dc0785447f542b0167dbbcf9479). Twelve served resources matched the checkout byte for byte, including Home, Privacy, About, Design, the Notes list, an article, the choice stylesheet and the five scripts involved in consent and navigation.

On Home in Ego, the first-visit prompt appeared with no Google Analytics request, tag script or analytics cookie. Selecting Allow hid the prompt and exposed the Home Privacy link. The browser loaded the tag, wrote two analytics cookies and sent one page view for the canonical Home URL without a page referrer. A scroll request followed. The site's GA4 Realtime report independently recorded the Home view, first visit and session start.

The live check used one consenting browser on Home. Navigation, withdrawal and search handling were exercised locally. The [scroll limitation](eval-0035-ga4-preflight.md#scroll-interpretation) still applies. These checks do not establish distinct visitor totals, complete article reads or the accuracy of a future public snapshot.

## Consent and navigation follow-up

On December 20, 2026, local checks against `a759dcfd` exposed three timing problems. A delayed expiry timer could leave the tag enabled after a view check had already rejected permission. Allow during Back or Forward could leave the observer detached. Waiting for the prompt stylesheet could lose the first opening or prevent the controls from appearing.

In `8308d2ab`, the [offline check](../../../scripts/check-library-privacy.mjs) verified tag disablement, withdrawal of storage permission, cookie cleanup and queued view cancellation on detection. It also checked first openings on articles and lists during history traversal. This establishes what the code does when it runs. A suspended tab cannot process a deadline until execution resumes.

During the fix, an isolated Ego preview recorded no event at Allow while the address and article disagreed, then one on the displayed destination. A simulated 180-day expiry restored the prompt before the timer ran. With the stylesheet returning HTTP 503, Decline and the Home settings link still worked. These were local checks. The [deployed file comparison](eval-0036-analytics-api.md#production-verification) did not add another live test visit.

## Local closeout checks

December 20, 2026 · Changes after `8308d2ab`. The new offline expiry check initially found the tag still enabled on scroll when the timer was delayed. With the fix, synthetic scroll and click events disabled the tag on detected expiry or loss of permission. Simulated withdrawal and renewed permission in another tab discarded the old queue whether the storage notification preceded or followed script loading. Only the next article appeared under the new grant. These tests used an inert script and checked the application’s disable flag and consent commands. In the isolated Ego preview, a mock tag’s capture listeners saw the disabled flag on both events, with no external requests. They cannot establish the behavior of every automatic Google request or recall requests already sent.

In Ego on loopback, delaying Privacy until the reader switched from A to B produced one opening for each with a pre-existing grant. Replacing that grant before the module resumed produced no earlier views. The shell retains just the entry and the reader supplies the current page. Intermediate openings completed entirely during a slow import are outside this check. With Back held between B and A, choosing Allow and then returning to the still-mounted B produced one view for B. Releasing the superseded load added none. No traffic went to GA4.
