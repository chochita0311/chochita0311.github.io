# PRD-0012 · Site visitors and note views

| ID | Status | Owner | Created and updated |
| --- | --- | --- | --- |
| `prd-0012` | `approved` | Site owner (`human`) | 2026-12-19 · 2026-12-20 |

## Request and intent

Show readers how many visitors the library has reached and how often a note has been opened. Keep the existing reading and browsing layouts. The owner has chosen GA4 and the placements below. The preview counts and dates were examples.

## Confirmed placements and exclusions

| Surface | What readers see |
| --- | --- |
| Home | A people icon, the cumulative site visitor count and `visitors` between the introduction and the Notes and Design links. No daily breakdown. |
| Note detail on desktop and mobile | An eye, the count and `view` or `views` beside the category and collection. Keep Published, Tags and References unchanged. Tighten spacing on narrow screens, then move the count to the left of Copy only if it still cannot fit. |
| Mobile list and desktop grid | An eye and the same note count at the right of the collection line. Where the collection is omitted, place it beside the title. Keep the unit available to screen readers. |
| Desktop list | Preserve the current rows, including hover and focus. No counts or reserved space. |

Keep note order, filters and the number of notes unchanged. Exclude popularity rankings, a public dashboard, counters on Home’s recent items and per-example Design counters.

## Before the first public count

**Measure visits before publishing numbers.** Keep the library fully usable without analytics. Link to Privacy in the first-visit prompt on every library entry. After either choice, keep the link only below recent writing on Home. Readers elsewhere can use the site logo to reach Home. Show the owner an interactive preview before settling any new design question. Omit counters and their spacing until verified totals are available.

| Concern | Boundaries for collection |
| --- | --- |
| Disclosure | Explain GA4, cookies, Google's processing, what the library publishes and how to decline or change a choice. Use analytics only to measure visits and reading activity. Exclude advertising, personalization and user-provided identifiers. |
| Visitor choice | The owner selected the non-blocking first-visit prompt below the reading area. Give Allow and Decline equal prominence, then keep the choice accessible through Privacy. Keep the tag unloaded, send no analytics requests and set no analytics cookies pending permission. When the reader allows analytics, count the eligible page open in that tab once. Never replay earlier activity. Respect refusals and withdrawals. A link, silence or continued browsing does not establish consent. Leave production collection off while the applicable conditions are unresolved. |
| Site coverage | Measure visits to the production library on `chochita0311.github.io`, including direct arrivals on Notes, About or Design. Exclude local previews, other projects on the host, redirects and embedded specimens. A visit can contribute to the site total even where no counter appears. |
| Note opens | Count one view when a note is actually shown. A direct article and its interactive rendering are one opening. A successful switch, return to the article or reload is a new opening. A failed or superseded navigation adds none. |
| Duplicate events | Restoring a list, switching layout, filtering, jumping to a heading or copying text adds no note views. GA4 can treat browser history changes as views independently of the initial page load. Each opening must have a single source of measurement. |
| Search privacy | Keep typed text out of analytics, including search events, URLs, referrers and titles. Notes puts searches in `?q=` and Design can carry searches in its fragment. Restrict reported locations to known public paths. |

## Public totals

- **Visitors** use GA4’s distinct `totalUsers` for the whole measured site and period. Count from the first production measurement through the stated cutoff in Korea time. Summing daily or page totals would count returning visitors repeatedly. Consent, blocking and device changes limit how closely the figure represents people.
- **Views** use `screenPageViews` for the web stream’s article paths. Repeated openings count. Preserve the history of a moved article through its stable note ID and former paths. Keep counts separate from Markdown and the generated browse and search indexes.
- **Publication** uses a Google Apps Script web app. Every three hours the private job checks GA4 from 2026-12-20 through today in Korea. A public read returns only the reporting period, note identifiers and aggregate numbers. The site requests these figures without cookies or a referrer, even when readers decline analytics. Explain the separate connection to Google in Privacy. Keep credentials and individual events private. A failed refresh retains the last valid snapshot and cutoff. With no valid value, omit the counter and its separator. Never substitute a sample or a zero for missing data.

## Acceptance envelope

- With analytics allowed, opening A directly, following a link to B and returning to A produces two views for A and one for B. The initial article remains a single view even if its interactive enhancement fails after the text is visible.
- A reader who declines tracking can read the same content and see the same published aggregates. Search text stays private even when a reader who allows analytics follows a search result.
- Home and the note surfaces agree with the same reporting period in both themes. Missing analytics, unavailable counts and slow requests leave static articles, navigation and the desktop list usable without waiting.

## Scope approved for planning

On 2026-12-19 the owner accepted the direction for minimal analytics and public counts. After comparing a footer link alone with an explicit first-visit choice, the owner preferred the latter (B). This is a product choice. The behavior of the reference sites does not establish which rules apply here.

Review the [local page-view rules](../feature/feat-0033-library-page-views.md) and [privacy experience](../feature/feat-0034-library-privacy.md) before [GA4 collection](../feature/feat-0035-ga4-collection.md). Compare the [aggregate totals](../feature/feat-0036-analytics-api.md) with GA4 before [displaying them](../feature/feat-0037-analytics-totals.md).

The first approval covered local implementation and verification of the page-view rules. On 2026-12-20 the owner chose 180 days from each explicit choice for both answers, the Home-only settings link and the compact notice. The next approval covered local simulation starting with the page open at permission. The preview stays independent of actual collection.

After the stream and notice review and the isolated tag test, the owner [separately approved production collection and deployment](../feature/feat-0035-ga4-collection.md#separate-live-decision). On 2026-12-20 the owner approved the [Apps Script reporting boundary](../feature/feat-0036-analytics-api.md) and a single integration release after verification. No report updates in Git.

## Sources and history

- On 2026-12-19 the owner concluded the responsive comparison by retaining the desktop list and completed GA4 web stream setup. The [Tistory example](https://inpa.tistory.com/) showed a site total. The [GitHub Pages example](https://adonaiohesed.github.io/posts/waybackurls/) included a Busuanzi page counter and a GA4 tag.
- [Static entries and generation](../../policies/project/architecture.md#runtime-entry-shells) · [Note identity and moves](../../policies/archive/note/note-data-contract.md#id-rules) · [Routes](../../../assets/js/archive/route.js) · [Reader navigation](../../../assets/js/note/archive-controller.js) · [Design navigation](../../../assets/js/design/archive-controller.js)
- Google documents [visitor choice](https://developers.google.com/tag-platform/security/concepts/consent-mode), [privacy obligations in section 7](https://marketingplatform.google.com/about/analytics/terms/kr/), [page views](https://developers.google.com/analytics/devguides/collection/ga4/views), [automatic search measurement](https://support.google.com/analytics/answer/9216061?hl=en) and [reporting metrics](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema).
