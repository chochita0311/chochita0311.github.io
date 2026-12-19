# Privacy and analytics choice

## Home link and compact notice

2026-12-20 · [run-20261220-02](../run/run-20261220-02-privacy-placement.md) · Attempt 1 · [FEAT-0034](../feature/feat-0034-library-privacy.md) · [SPEC-0013](../spec/spec-0013-library-privacy.md) · `frontend-product` · frontend

**Result** PASS for the revised local preview. This review replaces the earlier footer placement findings.

| Review | Local evidence |
| --- | --- |
| Design · PASS | At 390px the link followed Recently updated. At 1280px the list kept its original pagination. The compact notice groups the 180-day choice and the Home link instructions with the controls. Browser checks covered light and dark appearances. |
| Functional · PASS | Declining with Enter on a directly opened article dismissed the prompt there and in the Home tab. Home opened Privacy. Allowing and then withdrawing with Enter updated the controls. Back returned to Home. Navigating from list to article left both footers unchanged. |
| UX heuristic · PASS | The 390px prompt had equal buttons. The empty search result at 320px and mobile article fit without horizontal overflow. About and Design retained the brand link to Home. Changing a saved choice from another page now takes a trip through Home. Review the ease of withdrawal before any public collection. |
| Contract · PASS | The [local check](../../../scripts/check-library-privacy.mjs) exercised both choices on 114 published paths, Home-only placement, withdrawal, storage failures, expiry and exclusion of live and embedded pages. Browser samples showed no external resource loads. The Privacy document had no readable cookies after allowing. |

Formatting, lint, library, URL, search, icon and Design checks passed. These are local browser samples and automated checks. They do not establish live GA4 behavior, legal compliance or coverage on physical devices.

## Initial placement

2026-12-20 · [run-20261220-01](../run/run-20261220-01-library-privacy.md) · Attempt 1 · [FEAT-0034](../feature/feat-0034-library-privacy.md) · [SPEC-0013](../spec/spec-0013-library-privacy.md) · `frontend-product` · frontend

**Result** PASS for the local preview. **Evidence coverage** includes simulated preference and time boundaries and browser samples at desktop and mobile widths. No live measurement was authorized or tested.

| Review | Local evidence |
| --- | --- |
| Design · PASS | Compared the approved B layout with the rendered Home, Privacy, article and list. The prompt used equal buttons, a single rule and the existing type and colors. After a choice, the underlined link followed recent writing, previous/next navigation, About and Design content. It shared a line with pagination even at 320px. Both light and dark appearances were checked. |
| Functional · PASS | Allow hid the bar, persisted across reload and could be withdrawn through Privacy. Decline worked with Enter. Reallowing and withdrawing updated a second tab. Browser history returned to the same article at scroll offset 1608 and to list page 2 at the same position. A no-results search survived the return. Moving from the list to an article and then to its neighbor kept the link with the active page. Copy note passed the body to a simulated clipboard. |
| UX heuristic · PASS | At 390px the question wrapped above two 44px buttons. At 320px the empty list and notice fit without horizontal scrolling. Readers could continue reading or open and close the Design drawer without answering. The notice showed the saved choice and the available change. A direct visit offered Home. |
| Contract · PASS | The [choice check](../../../scripts/check-library-privacy.mjs) exercised production and iframe exclusion, both answers, replacement, no renewal on revisit, one millisecond before expiry, expiry at 180 days, malformed and future values, storage denial and quota failure. The search term was absent from the Privacy URL and referrer. Browser samples showed no third-party resource requests or document cookies. The [observer check](../../../scripts/check-library-page-views.mjs) excluded Privacy. |

Formatting, `npm run lint`, the two library checks and the URL, search, icon and Design loading checks passed. The browser checks used one local browser at different viewport widths. Physical devices, other browser engines, history restoration after cache eviction, real Google requests and the final public processing notice remain unverified.
