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
