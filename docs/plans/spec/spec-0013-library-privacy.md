# SPEC-0013 · Privacy and analytics choice

[FEAT-0034](../feature/feat-0034-library-privacy.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [run-20261220-02](../run/run-20261220-02-privacy-placement.md) · Attempt 1 · `frontend-product` · frontend

## Reader experience

Use the selected first-visit design on Home, About, Archive, Notes and Design. Keep one non-modal bar at the bottom of the viewport until the reader chooses. Allow and Decline share the same treatment. Reserve room for the last controls and the desktop sidebar. A remembered choice hides the bar everywhere. Only Home shows the quiet, underlined Privacy link after recent writing. Never reserve space in the list, article or pagination. Leave note facts, drawer navigation and Design examples alone.

Both links open the same English page at `/privacy/`. Keep the shared navigation, a return link and a single reading column. Explain the proposed Google Analytics cookies, purpose, types of data, excluded searches, Google processing and aggregate counts. Put the 180-day duration and Home link instructions above the controls. Follow the [Privacy typography](../../policies/design/design-constitution.md#privacy-choice). Make the absence of measurement clear. Return to the originating content and scroll position through browser history. A direct visit offers Home.

## State and checks

Enable the interactive preview only on top-level loopback pages. Store only the explicit choice and its timestamp under a versioned preview key. Neither browsing nor opening the notice grants permission. Both answers expire 180 days after selection. A new choice starts a new period. Reflect changes across tabs, on page restoration and at expiry. Treat unavailable, malformed, future, obsolete or expired values as no permission. Never claim a failed write succeeded.

Check both choices, changes, storage failures and expiry locally. Inspect the selected design in both themes at wide and narrow widths, including the empty list and direct article. Check navigation, reading position, keyboard controls and the absence of analytics activity. No live Google tag, event delivery, publication, external settings changes or public counters.
