# FEAT-0010: Landing Page Entry Flow

## Metadata

- ID: `feat-0010`
- Status: `passed`
- Type: `product`
- Parent PRD: [prd-0005-landing-entry-and-wide-screen-content-spacing.md](../prd/prd-0005-landing-entry-and-wide-screen-content-spacing.md)
- Created: `2026-04-18`
- Updated: `2026-04-19`

**April 2026 release.** The brand shortcut and scroll handoff describe the original landing flow. The [current layout and controls](../../policies/design/design-constitution.md#layout-and-component-roles) define the signature link and Home film today.

## Goal

- Product feature:
  - give the root archive route a deliberate first entry with a video-backed landing inside the content canvas and a scroll handoff into the existing archive list

## Acceptance Contract

- Visiting `chochita0311.github.io/` presents a landing-first shell state before the archive list becomes the primary visible state.
- The landing state lives only inside the current content canvas and does not overlap the fixed topbar or fixed left sidebar.
- The landing hero tone aligns with the repository's current dark archive shell and stays closer to the quieter `Quiet Archive` concept than to the more luminous explorations.
- Only the structural pattern of `tmp/sample.html`'s targeted hero section is reused; the sample page as a whole is not copied.
- The landing hero uses a semi-transparent full-background video treatment sourced from `assets/landing-entry-main.mp4`.
- Landing motion plays automatically when the landing becomes visible instead of being scrubbed by scroll progress.
- The landing title animation repeats independently on a `20`-second cycle while the landing remains visible.
- Shell interactions outside the landing surface, such as sidebar or topbar archive navigation, immediately bypass landing and continue in archive mode.
- After the landing section is fully traversed, the existing archive list becomes the visible downstream browse state.
- Clicking the top-left brand title `조치타의 잡동사니` on the root archive shell bypasses the landing state and opens the current archive list view directly.

## Scope Boundary

- In:
  - landing-first root entry behavior for `chochita0311.github.io/`
  - landing hero section inside the current `archive-main` canvas
  - reuse of only the targeted structural pattern from `tmp/sample.html`
  - quiet-archive hero styling aligned to the existing shell
  - semi-transparent full-background video treatment sourced from [landing-entry-main.mp4](../../../sources/landing-entry-main.mp4), then served from `assets/landing-entry-main.mp4`. [Current media paths](../../policies/project/architecture.md#media-sources)
  - auto-playing landing motion while the landing is visible
  - landing-to-list handoff at the end of the landing section
  - root-route and brand-title behavior separation
- Out:
  - broad redesign of archive list cards, note-detail reading UI, or sidebar taxonomy behavior
  - building a separate marketing page or full-page takeover outside the existing shell
  - topbar information-architecture changes unrelated to brand-title bypass behavior
  - changes to note loading, filtering, or pagination beyond what is required after landing handoff
  - wide-screen spacing changes for the list and detail canvas

## User-Visible Outcome

- Users arriving at `/` see a quieter, motion-backed landing hero inside the existing shell, with the motion covering the full landing content canvas behind the primary copy and playing automatically while the landing is visible.
- Landing-first shell state should become visible immediately on root entry without waiting for archive note or search index fetch completion; archive note/search data may preload in the background so landing handoff and search stay responsive.

## Entry And Exit

- Entry point:
  - user visits `chochita0311.github.io/`
- Exit or transition behavior:
  - the background video plays while the landing is visible, and scrolling beyond the landing section reveals the existing archive list
  - clicking the top-left brand title bypasses landing and resets directly into the current list view
  - using sidebar or topbar archive navigation while landing is visible bypasses landing immediately and opens the requested archive state

## State Expectations

- Default:
  - root route shows the landing-first shell state inside the content canvas
  - topbar and left sidebar remain visible
  - landing hero sits below the fixed topbar
- Loading:
  - landing media initializes without collapsing the hero layout or hiding primary copy and CTA
- Empty:
  - if media cannot provide visible frames, the landing still reads as an intentional quiet-archive hero rather than a broken blank panel
- Error:
  - if the video-backed motion treatment fails, the landing falls back to a readable static hero and users can still reach the archive list
- Success:
  - landing content remains readable over the semi-transparent motion background, the scroll into the list feels controlled, and the handoff feels deliberate

## Dependencies

- Parent PRD [prd-0005-landing-entry-and-wide-screen-content-spacing.md](../prd/prd-0005-landing-entry-and-wide-screen-content-spacing.md)
- Current shell structure in [index.html](../../../index.html)
- Current archive initialization, brand reset, and list/detail orchestration in [archive-controller.js](../../../assets/js/note/archive-controller.js)
- Note-detail utility interactions in [detail-controller.js](../../../assets/js/note/detail-controller.js)
- Current layout ownership in [layouts.css](../../../assets/css/layouts.css) and [note/detail.css](../../../assets/css/note/detail.css)
- Structural reference in `tmp/sample.html`
- Motion reference in `tmp/Video_Generation_With_Specific_Effects.mp4`

## Likely Affected Surfaces

- [index.html](../../../index.html)
- [assets/js/note/archive-controller.js](../../../assets/js/note/archive-controller.js)
- [assets/js/note/detail-controller.js](../../../assets/js/note/detail-controller.js)
- [assets/css/layouts.css](../../../assets/css/layouts.css)
- [assets/css/components.css](../../../assets/css/components.css)
- [assets/css/app.css](../../../assets/css/app.css)
- [docs/plans/spec/](../spec)

## Pass Or Fail Checks

- Visiting `/` renders a landing-first hero before the archive list becomes the primary visible state.
- The landing hero is contained within the current content canvas and does not overlap the topbar or sidebar.
- The implemented hero borrows only the targeted section structure from `tmp/sample.html`.
- The landing hero remains visually aligned with the current archive shell color and tone.
- A semi-transparent video treatment is visible across the landing background without crowding the primary copy.
- The landing video starts automatically when the landing becomes visible and does not depend on scroll position to progress.
- The landing title animation replays independently at a `20`-second interval while the landing is visible.
- Reaching the end of the landing section reveals the existing archive list as the downstream state.
- Clicking `조치타의 잡동사니` on the root archive shell opens the current list view directly instead of replaying landing.
- Sidebar and topbar archive navigation do not leave the landing surface visible over the requested archive state.
- If motion media fails, users can still read the landing content and reach the archive list.

## Regression Surfaces

- Existing archive list rendering
- Existing inline note-detail transition behavior
- Brand-title reset behavior
- Topbar and sidebar fixed positioning
- Search input visibility and behavior
- Static GitHub Pages compatibility

## Harness Trace

- Execution record: [run-20260418-01](../run/run-20260418-01-landing-page-entry-flow.md)
- Active spec doc: [spec-0006-landing-page-entry-flow.md](../spec/spec-0006-landing-page-entry-flow.md)
- Latest evaluator report: [eval-0010-functional-landing-page-entry-flow.md](../evaluation/eval-0010-functional-landing-page-entry-flow.md)
- Latest fix note:

## Continuity Notes

- `2026-04-18`: initial draft created from approved PRD-0005
- `2026-04-19`: remained in-loop after design review passed with suggestions but functional and UX evaluation returned the feature for interaction-isolation fixes
- `2026-04-19`: passed after landing-state interaction isolation was added and evaluation rerun confirmed root landing, brand bypass, and downstream archive handoff behavior
- `2026-04-19`: landing media source changed again to `assets/landing-entry-main.mp4`, scroll-scrub playback was removed, and the landing returned to a full-background auto-playing treatment
- `2026-04-19`: landing video playback was tuned to `0.8x` and the title animation was set to replay independently every `20` seconds while the landing stays visible
- `2026-04-19`: shell navigation outside the landing surface was updated to bypass landing immediately so sidebar and topbar archive navigation no longer leave landing visible over archive states
- `2026-04-19`: landing shell boot was separated from archive data boot so root landing can render immediately, while archive note and search data may preload in the background for faster landing handoff and search responsiveness
