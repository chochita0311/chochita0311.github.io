# Isolated Google tag verification

2026-12-20 · [run-20261220-04](../run/run-20261220-04-ga4-preflight.md) · Attempt 1 · [FEAT-0035](../feature/feat-0035-ga4-collection.md) · [SPEC-0015](../spec/spec-0015-ga4-preflight.md) · frontend

**Result** PASS WITH SUGGESTIONS. **Evidence coverage** complete for the isolated check. The owner approved a single download of the configured tag. The browser loaded that copy from a dedicated loopback origin. The [collector](../../policies/project/developer-guide.md#isolated-google-tag-check) received the tag's requests on another local port. The browser policy blocked external resources and connections. No visit events went to Google.

## Contract and behavior

| Action | Observed in Ego |
| --- | --- |
| Open a note before choosing, decline on Home, reload with a refusal or visit Privacy | No tag load or measurement request. A first visit and refusal had no test cookies. |
| Allow on a note and open A → B → A | The initial Allow counted A once. Across the sequence A had two views and B had one. Returning to search, editing the query and a failed article load added none. |
| Search Notes, navigate to About, scroll and open a reference | The browser's previous address contained the synthetic search. The tag sent the public path as title, the canonical URL as location and no page referrer. No search marker was found in the inspected request URLs, bodies or headers. This also held on a Design entry with a fragment. |
| Click external references in consecutive notes | Each click carried the current article path and its destination URL. A separate link to a thesis included its own fixed query parameter. Never put reader input in outbound URLs. |
| Withdraw on Privacy in a second tab | The two test cookies disappeared. The original tab stopped sending clicks and views. Reallowing left it silent until the next opening. |
| Revoke while script insertion is delayed, then release the script | No queued view, scroll, click or test cookie appeared. With the tag blocked, moving to another note and searching still worked. |
| Age the saved answer to the 180-day boundary | The prompt returned and the test cookies disappeared. |

## Scroll interpretation

Both articles produced a scroll event when opened directly and scrolled to the bottom. After moving between the articles inside the same document, the second article produced no second scroll event at 100% depth. Reversing the order gave the same result. A short empty search result could trigger a scroll automatically. Treat the [90% threshold](https://support.google.com/analytics/answer/9216061?hl=en) as a page visibility signal. It cannot establish how many readers finished each note. Stream settings remained unchanged.

## Notice and limits

The comparison kept the existing placement and changed the prompt and disclosure. The live DOM of the local preview had no horizontal overflow at 320, 390 and 1280 CSS pixels. Decline and Allow shared the same size in both themes. The mobile buttons were 44 pixels high. The reading column used start alignment on narrow screens and justified text on desktop.

The [offline checks](../../../scripts/check-library-privacy.mjs) covered 114 published paths including the original no-tag preview. Formatting, lint, shell, page-view, URL, search, Design loading and icon checks passed. This was primary review in one browser. The exercise used a local destination, host-only test cookies and synthetic inputs. Production behavior, Google receipt, account reports, legal review and public counts remain outside this result.
