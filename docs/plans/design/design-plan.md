# Design Plan

## Library Pair adoption

On December 2–3, 2026 the owner selected Cobalt light and Satellite dark for Home, Notes and Design. Both editions are implemented. The earlier aurora, notebook, archive-edition and Library Pair comparisons remain available in the local study index at `.artifacts/brand-direction/index.html`. The [creative brief](../../../DESIGN.md) explains the choice, and the [constitution](../../policies/design/design-constitution.md) governs both editions.

The rollout replaced the featured first note with equal rows, added the root home and connected Form Archive’s directory, working specimens and code to the site shell. A final reader fix addressed a line that could finish before it was seen or fail to replay on navigation. It now begins when a note opens and when browser history restores a cached reader.

The December review exercised note navigation, search, both editions, Design variants and bookmarks, home playback and reduced motion in desktop Chrome. Responsive checks used selected screens at 320, 390, 700, 860, 861, 1059, 1060 and 1440 CSS pixels. On December 3 the closeout repeated Home, Notes and Design flows at 320, 390 and 1440 pixels, opened all 46 Design directory destinations in each edition, and reproduced the 18,837 packaged files from the Form Archive build and site-owned legacy entry. Individual specimen interactions were sampled, including the Dot Pattern variant switch. Physical iOS and Safari remain unverified.

## December 5 reading and navigation refinements

The owner selected the light note list composition for both editions. The list now pairs each title with its summary, with a tag picker above the results. The reader centers its text and outline as a group and keeps an explicitly selected end section active. The Notes menu uses ink and a rule for the previewed branch. Design keeps the previous collection visible during a request and gives longer waits a small status indicator. The [constitution](../../policies/design/design-constitution.md) owns the interaction and motion details.

The December 5 follow-up added searchable tag suggestions and partial-word search. The owner found section and code counts unhelpful in the list. That iteration showed collection changes and marked the last opened note in the results. The December 6 refinement moved that shortcut to the sidebar. Navigation gained a short hover dwell and a fixed boundary between Collections and Popular tags. The light reader paired graphite code examples with neutral tags and ruled tables. Loader specimens matched the page canvas, and a cold filtered Design route waited for its real breadcrumb.

The December 5 browse study recorded the original count-based list, the Blocks preview and a guide reload. In the revised list, opening a note kept the Popular tags heading at the same height. A test with 36 additional categories and 38 additional collections kept the selected collection in view. Desktop Chrome and its mobile viewport also exercised short queries, partial matches and empty-state actions. On the Interface & UX guide, an 800ms data delay showed the loading status in both motion settings. A fast reload painted the final breadcrumb directly.

## December 6 browse refinements

The narrow list sets the width for both views. The December 6 comparison paired the previous and revised screens in both editions and tested grouping the same results under collection headings. In the grouped prototype, the first grid page left two cells empty after the single Database note. In global and category results, each record links to its collection and carries the query, tag and view, even when every match is from one collection. Within an explicitly selected collection, the heading gives its name once. The sidebar’s Last opened shortcut reopens the last successfully opened note.

At a 1440px viewport, changing the view previously moved each edge by about 57px. Both result views now measure 968px and share the same footer edges. The number of notes per page is chosen above the items. In this December 6 layout, Collections and Popular tags occupied independent regions. The [December 7 collection navigation](#december-7-collection-navigation) replaced them with one scroll area. Desktop Chrome exercised forty additional fixture categories, duplicate display names, keyboard selection, both editions and the Design search recovery actions. Responsive checks covered widths from 320px to 1920px, including the mobile drawer. Physical touch devices and Safari were outside this check.

## Notes controls and reader feedback

The return visit used the English grid and Call by Value reader. The comparison exercised the same seven interactions in both editions and included a working card. The desktop toolbar originally mixed 32px, 34px and 36px controls. The revised outer height is 36px. The category marker starts outside the disclosure arrow and its label. The inset Notes menu shows real collection counts.

Desktop Chrome exercised note and code clipboard writes, denied and delayed writes, source hover and keyboard dismissal, tag-filter navigation and stationary card targets with reduced motion. Chrome touch emulation exercised both source toggle states, tag links and the 44px page-size menu.

## Notes surfaces and copy timing

The initial study paired the owner’s preferred category treatment from the Notes menu with an underlined hover on dark reader tags. The paired captures used the MySQL reader and the same six notes in the grid. The Notes sidebar applied the menu treatment to open branches. Light tags gained a neutral face and cobalt hover. The grid cast its shadow below each card and moved its links with the face.

For that study, desktop Chrome compared the reference copy button with the note and code buttons at 23 interaction checkpoints each, including the hover boundary, repeat activation, error expiry and dismissal. Additional checks covered a late write after navigation, real clipboard contents, light and dark card geometry, keyboard focus, reduced motion and the Library drawer under touch emulation.

In the follow-up review, three dark card treatments were compared at the same grid dimensions. The first revision lit the upper-left part of the card face. On the full grid the owner found the lighter panels too prominent. The final treatment uses the page’s Carbon color across the face, a fine top edge and a short shadow below. Reader tags use color and edge feedback in both editions. At that stage, the note-body button showed its copy result, and code blocks also showed a pre-copy hint. The [constitution](../../policies/design/design-constitution.md) records the current interaction rules.

At 1440 × 900 in desktop Chrome, the light grid matched its original capture pixel for pixel and the dark grid matched the chosen same-color treatment. On hover the face and its links moved 2px while the outer grid cell stayed in place. Reduced motion kept the face still. Keyboard checks exercised the separate note and collection links and the return path. A 390px viewport showed the single-column list without horizontal overflow.

The final browser checks followed a scoped search link in both the mounted list and a fresh tab. After an empty Grid search crossed the mobile breakpoint, its scope and recovery links now opened List in both cases. A six-note fixture exercised title, tag and body ranking, Korean composition, and exact one-character tags with case and width variants. A separate tag-picker check selected a tag named `constructor`. In the filtered Design guide, a fast load painted the final content directly. Holding its data request for one second made the status visible with reduced motion enabled.

## December 7 collection navigation

The published reader kept the selected collection visible while a second branch opened on hover. The revised Notes rail restores that interaction and its height and chevron transitions. Adjacent open groups meet at a straight edge, child rows keep their inset, and the directory and tags share one scroll area. [Sidebar and drawer rules](../../policies/design/design-constitution.md#layout-and-component-roles)

In Chrome, the Notes list, reader and Design rail measured 192px at a 1024px viewport, 230.4px at 1440px, and 232px at 1728px, with 12px of horizontal padding in each. At 1440 × 900, the Popular tags heading stayed 554px from the top on the first visit to the Spring list, while reading a note, and after returning with Last opened visible. Both compact drawers measured 320px at a 390px viewport. With the keyboard, Escape folded the preview and returned focus to the chevron. With reduced motion, the branch and chevron moved directly to their final states.

## Historical first-shell plan from April 2026

The following sections preserve the original planning snapshot. Its data paths, open questions and next actions describe the first shell at that time.

### 1. Summary
- Project: `chochita0311.github.io`
- Current stage: Stabilizing the first visible archive shell into a reusable design system.
- Starting artifact: [index.html](../../../index.html) plus product and technical context from [DESIGN.md](../../../DESIGN.md), [README.md](../../../README.md), and the verified archive structure under `CATEGORIES/`.
- Main design challenge: Keep the strong editorial shell while grounding navigation and list behavior in the actual category structure that already exists.
- Recommended immediate direction: Treat the current shell as the stable browse baseline, and only expand into behaviors that `CATEGORIES/` already supports.

### 2. Constitution Status
- Constitution exists: Yes. See [design-constitution.md](../../policies/design/design-constitution.md).
- Locked decisions already captured there:
  - Editorial dark-shell direction.
  - Tonal layering over border-led structure.
  - Inter, Noto Sans KR, and Satoshi-led hierarchy and asymmetrical layout rules.
  - Durable screen families for browse, search, and reading.
- Sections that still need to be written or revised: Future revisions should only happen if the app shell, token families, or major screen families change.

### 3. Starting Artifact
- Classification: screen-plus-context.
- Why this classification applies: The repo includes a fully visible first page artifact plus explicit design intent in `DESIGN.md`, project/runtime constraints, and a concrete category tree in `CATEGORIES/`.
- Main benefit of this starting point: The artifact already exposes typography, navigation hierarchy, spacing rhythm, and mood strongly enough to extract durable rules.
- Main risk of this starting point: Placeholder note copy can still imply more finished archive behavior than the content model actually guarantees.

### 4. Current Deltas
- Product maturity: MVP.
- Context or constraint changes not yet reflected in the constitution:
  - The current shell is now close to the intended archive baseline and should be treated as a reusable starting layout.
  - The current browse screen has now been delegated into `assets/` as token, base, semantic, layout, and component layers instead of runtime Tailwind utilities.
- Backend and frontend alignment risks needing active follow-up:
  - The UI still needs to be reconnected to real note/archive data rather than placeholder article entries.
  - Category rendering should stay aligned to the verified `CATEGORIES/<category>/<collection>/<note>.md` shape.

### 5. Initial Artifact Extraction
- Typography hierarchy:
  - Strong oversized page heading and large note titles align well with the editorial goal.
  - Metadata labels already use small uppercase tracked styling that fits the constitution.
- Surface hierarchy:
  - The revised artifact now holds one dark atmospheric field with tonal layering that matches `DESIGN.md`.
- Spacing rhythm:
  - Large vertical gaps in the note list are appropriate and should be retained.
  - Rail and hero spacing are stable enough to treat as baseline layout rules.
- Accent behavior:
  - Electric blue is used correctly as a high-contrast accent, but some current fills and hovers need semantic cleanup.
- Shell assumption:
  - Desktop persistent navigation plus a wide archive canvas is the right family.
  - Rail-led navigation with a secondary top mode bar is workable now.
- Reusable component hints:
  - Search field, category rows, metadata chips, note list entries, and pagination controls are reusable.
- Validation against product and system constraints:
  - Entity families map to notes, top-level categories, nested collections, tags, and archive results.
  - Public read-only behavior means the shell should avoid action-heavy UI.
  - The content tree currently verifies two top-level categories, `English` and `Technology`, with one nested collection level each in the observed sample.
  - Required states such as empty archive, search miss, and loading are still absent from the artifact and should remain unchanged until implemented.

### 6. What Is Stable Already
- Locked decisions:
  - The product should feel like a premium scholarly archive, not a generic notes blog.
  - Dark tonal depth and no-line separation are durable.
  - Desktop-first archive navigation remains the base shell.
  - A rail-led browse layout is workable against the current category tree.
- Reusable patterns already visible:
  - Large editorial note list entries.
  - Small metadata labels and tags.
  - Tonal search field treatment.
  - Reusable rail section, hero panel, note row, and pagination modules.
- Constraints already clear:
  - Static-first runtime.
  - GitHub Pages compatibility.
  - Notes remain the durable content source.
  - Current category depth should be treated as the baseline IA.

### 7. What Is Not Stable Yet
- Missing token decisions: None at the constitution level; implementation now has a stable asset-owned baseline, but future screens still need to reuse it consistently.
- Missing semantic decisions:
  - Reading-width semantics still need implementation for note detail views.
- Missing component boundaries:
  - Search, category navigation, note preview row, and empty-state components need explicit implementation boundaries.
- Missing compatibility decisions:
  - How mobile navigation exposes the current category and collection structure without overbuilding.
- Drift risks:
  - Placeholder article copy can still drift away from real note metadata.
  - Reintroducing light panels or border-led card stacks will violate the constitution quickly.

### 8. Active Screen Scope
- Current priority families:
  - Archive browse and category listing.
  - Search and filtered results.
  - Note reading detail.
- Why these families come first: They cover the repo’s in-scope jobs directly and define the minimum durable archive experience.
- What can be deferred:
  - Any maintenance-oriented authoring surface.
  - Extra editorial flourishes that do not improve browse, search, or reading.
  - Any taxonomy depth beyond the category and collection levels that exist now.

### 9. Current Build Sequence
- `1.` Keep the current `index.html` shell as the browse baseline and replace placeholder category and note data with content derived from `CATEGORIES/`.
- `2.` Bind search, category listing, and collection listing to the verified archive shape, including robust empty, loading, and no-result states when they are implemented.
- `3.` Build or restore the note reading view using the same token and layout rules before expanding into secondary tooling screens.

### 10. Open Decisions
- Decisions needed before expansion:
  - How much tag filtering should be visible by default on desktop once real tag data is confirmed.
- Decisions that can wait:
  - Whether pagination remains explicit buttons or shifts to archive section jumps.
  - Whether pull-quote styling appears in note detail only or also in archive previews.
- Decisions blocked by missing product context:
  - Any information architecture beyond the currently verified category and collection shape.

### 11. Risks And Unknowns
- Design risks:
  - The current artifact can tempt one-off aesthetic decisions that do not map to real archive states.
  - Too much navigation ornament will make the archive feel theatrical rather than usable.
- Technical risks:
  - The runtime/documentation mismatch around missing CSS and JS layers may complicate implementation sequencing.
  - Placeholder content may hide real data edge cases until late.
- Product risks:
  - Archive organization may drift if the UI assumes deeper taxonomy than the content actually has.
  - Search could become visually secondary despite being a core job.
- Unknowns requiring clarification:
  - Whether a dedicated note detail screen already exists elsewhere in the unpublished worktree.
  - Whether tags are curated, derived from filenames, or absent from the durable content source.

### 12. Immediate Next Actions
- `1.` Keep the current shell and replace placeholder browse data with real category and note data from `CATEGORIES/`.
- `2.` Define how the verified category and collection structure maps into the rail and note-list modules.
- `3.` Keep `assets/` as the concrete token and component home, and extend the existing semantic/layout/component layers rather than reintroducing utility-owned screen styling.

### 13. Versioning Note
- Design system status: `v1 locked`.
- If this run changes the constitution:
  - Tightened the baseline around the current `index.html` shell and the verified `CATEGORIES/` structure.
  - Reduced speculative taxonomy assumptions and locked only the category depth that exists now.
  - Restored the layered CSS asset structure so tokens, semantics, layouts, and components now have a durable implementation home.
