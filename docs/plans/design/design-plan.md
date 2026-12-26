# Design Plan

## Current work

The December rollout and earlier reader refinements record delivered work. The [December 27 loading review](#december-27-notes-and-home-loading) records pre-publication checks. See [deployment history](../project/sitemap-verification.md) for what reached GitHub Pages. The Design entry and specimen-loading improvement shipped on December 3 and awaits owner acceptance against the measured results. The roadmap owns deferred project work. [Current design rules](../../policies/design/design-constitution.md) · [Design runtime](../../policies/project/architecture.md#design-collection-runtime) · [Loading feature](../feature/feat-0032-design-entry-and-specimen-loading.md) · [Roadmap](../project/roadmap.md)

The English About profile is implemented at `/about/` and opens from the shared desktop navigation and compact Library drawer. Its plan owns the design rationale, changes from the first proposal, verification and deferred work. [About profile plan](about-profile-plan.md#implementation-and-verification)

On December 20, the [visitor and note totals](../../policies/design/design-constitution.md#visitor-and-note-view-totals) and [privacy choice](../../policies/design/design-constitution.md#privacy-choice) shipped. The owner kept desktop lists unchanged and chose the category line for article views. Published, Tags and References retained their original layout. [Display checks](../evaluation/eval-0037-analytics-totals.md) · [Reporting evidence](../evaluation/eval-0036-analytics-api.md#production-verification)

## December 27 Notes and Home loading

The December 22–27, 2026 reviews treated a single misleading frame as a defect, including a fallback link, stale action or wrong reading position that disappeared before the page settled. The owner chose one rule for direct visits, in-page navigation, search, tags, pagination, list and grid changes, and article bodies. Render what is ready. Mark only the missing content after 500ms. The shorter threshold replaced a one-second prototype. A progress line followed by a shimmer introduced an extra transition. The blue guide beneath the Home visitor count was a comparison aid. The Home film and the Design collection were outside this change. [Motion rules](../../policies/design/design-constitution.md#motion) · [Search input and recovery](../../policies/archive/note/archive-search-contract.md#runtime-matching)

**What changed.** The two Notes entrances now contain the first ten records. A matching first page survives startup. With JavaScript running, a pending destination shows its known heading and keeps unrelated rows and fallback links hidden. Without it, the directory still leads to articles. In-memory changes can finish immediately. Only a missing article body needs the three-line paragraph preview. A direct article stays readable while the script verifies Markdown. On Home the three recent links and both menus are generated, so there is no separate wait for recent writing. The shared header handles early activation and optional text fonts avoid late swaps. To keep the Notes divider and card titles steady, the [December 20 no-gap rule](../feature/feat-0037-analytics-totals.md) now has two spacing exceptions. Home keeps a fixed gap for visitors. Grids and narrow lists without collection links reserve room for counts. Desktop lists still have no counters. [Generated outputs](../../policies/archive/note/note-maintenance-workflow.md#generated-outputs) · [Reader and shell ownership](../../policies/project/architecture.md#javascript-ownership)

**What was observed.** The original side-by-side animations illustrated possibilities. A later comparison paired stills from successive local working trees based on `b72d8a9b`. Before 02:00 KST on December 27, Ego checks on those iterations found lost selection and keyboard focus, a fragment jump after scrolling, a moving Popular tags section on first visit, stale input and missed early clicks. Rechecks retained the text selection through a 1.95s Markdown delay, kept keyboard focus on unchanged links and preserved a 1,088 CSS pixel scroll offset after the reader moved 515 CSS pixels past a heading. With the first-visit notice delayed, the tag heading stayed 604 CSS pixels from the top in a 1440 × 1000 viewport.

Reselecting All notes cleared pending input. Changing `spring` to `kafka` and immediately choosing Next yielded the two `kafka` results. Once the index was ready, switching views, selecting the Java tag (67 matches) and moving to page two needed no indicator. Early edits, cleared queries, scoped results and native links survived startup. Blocking the search script had exposed ten unrelated rows. The fix left zero unrelated rows, with recovery actions. A failed article request from history identified the unavailable note and a retry restored it. Blocking either Privacy entry script or module exposed a retry without changing consent.

**Local release checks.** Both candidates were unpublished at measurement time on December 27, 2026. These checks used macOS arm64, Ego Lite and loopback HTTP. Times are KST. Each SHA-256 identifies the manifest of 153 changed non-Markdown files against `b72d8a9b`, including scripts and generated pages, with one `shasum -a 256` output line per root-relative path in C sort order.

**Before the legacy URL fix** · `ab959b5cf97e415b7ceb2b25b1fe79bc1ed7ce47068a8081b75b5c4431c44432`

- At 02:20, 15 browser cases covered first pages, fast and slow searches, desktop grid, narrow list fallback, tags, reduced motion, missing scripts, delayed sidebar, early input, focus, reader entry and Privacy recovery. In the delayed sidebar case the placeholder and list both began at 224.6 CSS pixels in a 390px viewport.
- At 02:24, a 390px replay of `b72d8a9b` and the candidate delayed the browse and search responses for `?q=mysql` by 760ms each. On the older page the fallback directory and “Searching notes…” were visible. The candidate showed a list placeholder during the sequential requests, with neither the directory nor the visible status. For direct entry to MySQL Index and Query Planning, a 1,250ms controller delay and 950ms Markdown delay exposed “Opening…” and an open Contents that later closed on the older page. The candidate kept Contents closed and showed no loading line or placeholder on that direct visit. The first replay lacked a highlighting module. The comparison above includes it. These conditions establish neither historical production timing nor every label in the mockups.
- At 02:25, a search whose second response finished 376ms after navigation showed no placeholder. In a separate run with responses finishing at 196ms and 564ms, the first and last sampled placeholder frames were 23ms apart and the last opacity was about 0.047. A brief flash is still possible, especially with static reduced-motion shapes. No minimum display time delays ready results. Input debounce, list waiting and a later reader request have separate start conditions. The 500ms threshold does not bound total navigation time.
- At 02:25, the two article positions matched after settling on five Back or Forward traversals at each of 390, 768 and 1440 CSS pixels. Each document fetched Markdown twice, once per article, with no further fetch on those traversals. In 390px light and 1440px dark views the Home divider and recent section stayed in place when a simulated “4 visitors” appeared with the browse index blocked. After a failed browse request on plain Notes, the page still showed ten rows, a retry and a Technology link.
- At 02:29, a callback early in the animation frame could read the departing article at a transient browser-restored offset. At 02:30, a separate layout observer after the callbacks saw the correct article and offset together on the sampled traversals. The samples cannot establish what reached every physical display frame.

**Final local candidate** · `7d6021160bb257404428a8ee532b5d5ffac3ca8d7c15cba0cfaa702d98b1ab33`

- At 02:32, with the first deferred script delayed, the earlier candidate showed “All notes” at 786ms for `/archive/note/?category=Technology&collection=JAVA#archive-scope-title`. The new regression test failed on the same heading. A conflicting collection query could also briefly override a folder’s title. The preview now uses the generated labels and follows the same path precedence as the router.
- At 02:33 the 15 cases passed again. Three additional browser checks confirmed the Java heading and retained fragment after redirection, the Database search scope and retained query, and the Technology folder taking precedence over conflicting parameters.
- At 02:35, sampled frames on direct MySQL entry kept the first body element visible without placeholders. A delayed search kept the first placeholder node across the browse and search handoff. Retrying the failed plain list returned all 102 matches. On five traversals per width, layout samples after animation callbacks showed the returning article at the saved position, including 9,202 CSS pixels for MySQL and 654 for Redis at 390px.

**Build and compatibility.** A shell check initially expected list startup markup on articles. It now distinguishes listing and article output from the shared template. At 02:16 a local Node fixture pairing `b72d8a9b` HTML with the session’s reader threw on a missing status element. After guarding the optional element the same probe completed. At 02:20 and again at 02:33, lint and the repository’s offline checks passed on Node 24.15.0 with npm 11.12.1. A separate build matched 123 of 124 generated outputs byte for byte. Only the search index generation timestamp differed, so the existing index was retained. An automated local click timed out with JavaScript disabled. At 02:29 the pre-fix build reached the MySQL body through Home, Notes and Technology using keyboard activation with scripts still disabled. The local checks cover sampled browser states and fixtures. They do not measure field performance, certify all cache combinations or verify live analytics, publication or indexing. [Verification procedure](../../policies/project/developer-guide.md#verification) · [Deployment evidence](../project/sitemap-verification.md)

## December 17 Notes drawer

The owner compared the narrow Library with the desktop header and sidebar. Hovering About originally gave it a second underline beside the current Notes link. Drawer links inherited weight 400 and heading ink. The header used weight 550 and link ink for the current and hovered sections. Home, Notes, Design and About now share the header’s section link style and 20px gap. Only the current section stays underlined. [Navigation and tag rules](../../policies/design/design-constitution.md#layout-and-component-roles)

The collection labels already matched in color, size and weight. Forcing 44px controls in every drawer shifted names 14px to the right and stretched the expanded Technology group from 206px to 312px. The owner chose desktop spacing for mouse-only windows and the existing larger targets for touch and mixed input. In a 390px window with a mouse, the group now matches the 1440px rail at 206px. The arrow hover background measures 22px in both, clear of the selection marker. Hovering the link underlines just the name. The drawer still waits for activation before expanding a branch under the pointer. The wide sidebar retains its hover preview.

Local Ego Lite checks compared the header and drawer on all four pages in light and dark. With Java selected, 13 viewport widths from 320 to 1440px covered mouse and emulated touch. At 861px the narrow desktop rail wrapped Data Engineering and Software Engineering onto two lines and kept their counts aligned. In the drawer, the 44px touch rows kept their original height. Tab and Shift+Tab showed the focus ring, Space and Enter toggled Technology and successive Escape presses folded the branch and closed the drawer.

At 390px the original equal-width capsules left about 85px between JPA and its count. Wrapping freely across the drawer produced rows of three, two, three and one. Fitting each tag to its label and count fixed the internal spacing, but two fixed columns still left 75px between Java and Technology. The wide sidebar left just 4px. The owner also found 34px capsules too thick and the 18px gaps between slimmer capsules too large. Reducing the vertical gap to 10px on a mouse left the unequal horizontal gaps in place.

The drawer now uses the sidebar’s wrapping layout and limits the tag group to the widest rail’s content width. In the 390px drawer and 1440px sidebar, the same nine tags formed five matching rows with 4px between neighbors. With a fine pointer, hover and no coarse input, both layouts showed 26px capsules with 6px between rows. The drawer’s five rows of buttons occupied 160px. Touch and mixed input keep 44px targets with 30px capsules and 14px between rows.

Local Ego Lite checks sampled both appearances at 12 widths from 320 to 1440px, including the 860/861px drawer boundary. Earlier checks covered category expansion and navigation. At 320px, selecting Spring Data JPA once raised its button height to 65px. With the revised layout, each of the nine labels stayed on one line when selected in turn. Tab reached every tag in order and Escape returned focus to the Library button. Emulated taps 2px inside the top and bottom edges of the last button selected and cleared its filter. Physical touch devices, mixed input hardware and Safari remain unverified.

## December 17 Notes alignment

The owner asked for the even right edge of About on the Notes list and in the reader. The [Java list](../../../archive/note/technology/java/index.html) and [garbage collector article](../../../archive/note/technology/java/choosing-a-jvm-garbage-collector/index.html) reproduced the reported difference. The December 11 change had aligned the reading columns while keeping the text inside them aligned to the start. A trial with long technical names showed why width alone was insufficient. At a 454px measure, a line before `application/json` in the WebClient article had a 40px word space. The [current rule](../../policies/design/design-constitution.md#headings-and-reading-rhythm) checks each paragraph and preserves the spaces inside code.

In local Chromium, the first three Java summaries at a 500px viewport previously left about 57, 17 and 8px after their first lines. All three lines now reach the right edge. At 1440px the opening paragraph of *Choosing a JVM Garbage Collector* previously left 32px and 53px after its first two lines. Both now reach the end of the 672px column. Resizing back through 423 and 422px changed the available width from 384.1 to 383.2px and restored start alignment. Returning from the article restored focus to its list entry.

The local review sampled both appearances from 320 to 1440px and checked the Java pages with scripting disabled. A separate fixture reused 98 summaries and 1,496 article paragraphs at 11 text widths. In a 200% root font size check at 768px the header exceeded the viewport by 173px with both the previous and revised styles. The reading area fit in both cases. The header remains a separate issue. Safari and physical devices were outside this review.

## December 11 responsive refinement

### Review and decisions

The review used the established Cobalt / Chalk and Satellite / Carbon editions and the wide About profile as visual references. It compared intermediate and phone widths on About, All notes, the WebClient article, and the Home and Notes drawers. The responsive pass applied the recommended treatments after the owner’s refinement request. [Creative direction](../../../DESIGN.md) · [Current layout and reading rules](../../policies/design/design-constitution.md#layout-and-component-roles) · [WebClient article](../../../archive/note/technology/spring/http-calls-with-spring-webclient/index.html)

- **About.** At 880px the introduction justified in a roughly 432px column while the AI practice and first career description had only 294px and 360px. At 390px the company and date started about 68px to the right of the text. The 22rem justification trial at 390px increased the largest word gap on one line from about 4px to 17px. Equal intermediate tracks and a single reading column at compact widths align the profile without widening word gaps in narrow prose. The 24rem justification threshold still applies to the actual text column.
- **Note reader.** At 1440px the WebClient summary measured about 686px against the 672px body. At 390px both blocks already shared a 354px column, and the first passage ended on a line with one word. The December 11 layout aligned the headline with the body beside the wide outline and improved paragraph wrapping while retaining Korean word-group boundaries and start alignment. The narrow Korean justification trial visibly stretched the spaces between letters. The [December 17 alignment change](#december-17-notes-alignment) introduced width and word-spacing checks.
- **Compact Notes.** The open Tags panel extended about 94px beyond the left edge at 320px and 26px at 390px. A dedicated row aligns the compact list controls and anchors the panel inside the list. The smallest header fits on one line at the default text size and multiline list titles balance. At 390px the nine 44px-high Popular tags wrapped in rows of three, two, three and one, competing with the collection tree. The shorter two-column capsules kept the established tag treatment, placed counts at the end and preserved the full touch targets. The unboxed index was a comparison option that removed the familiar pill affordance. The [December 17 drawer update](#december-17-notes-drawer) replaced those fixed columns with wrapping tags.
- **Library.** Home and About drew both the shared section rule and a second rule before the Notes shortcut. They now share one divider. The divider after Design's directory still separates it from the shortcut. During review the owner clarified that the visual gap was the flat Home shortcut: desktop Notes and the Notes rail showed a recessed group and visible row states. The shared shortcut now uses those surfaces and interaction cues. It keeps the existing grouped links behind one disclosure, while Notes continues to use its archive rail. [Drawer and menu ownership](../../policies/project/architecture.md#javascript-ownership)

### Verification and limits

Before implementation, the public Home, About, Notes entrance and WebClient entry HTML and four affected stylesheet files matched the local baseline at `a9bde929`. The review sampled width changes in Chrome 156 viewport emulation. Local Ego Chromium reflow and interaction checks covered 320–1440px, including the compact header, 600/601px filter panel fit, About transitions, and 1189/1190px outline boundary. The 320px Tags panel opened at x16–288px and the 390px panel at about x18–290px. Opening the panel focused search, and Escape returned focus to Tags. At 320px the header measured 52px after the change, down from 66px. At 880px the About prose used a 672px reading column. At 390px the company, date and copy shared a start edge. At 1440px the WebClient summary and body both measured 672px. At 320px, activating a Contents entry focused its heading and closed the panel. Wide table and code examples in MySQL Index and Query Planning scrolled inside the 320px reader. Drawer checks exercised the single divider, Escape and focus return, and popular-tag selection and clearing.

After the shortcut follow-up, Home at 390px Chalk and 320px Carbon and About at 390px Chalk showed both collection groups in the desktop menu's corresponding recessed tone. The nine links kept 44px targets with visible keyboard focus. Child links were inset by an additional 12px. The sampled drawers fit horizontally. The final shortcut tint was sampled on Home and About. Design shared the shortcut styling, and its separate divider was exercised in the earlier responsive check. Real mobile hardware and Safari remain unverified for this pass. [About audience and device review](about-profile-plan.md#deferred-review)

The Archive entry and the Notes template received the shared stylesheet updates. All 108 generated Notes pages changed only their two stylesheet query versions. The Markdown sources stayed at their baseline content. The final shortcut pass refreshed the shared stylesheet URLs for Home, About and Design. In the closeout, an isolated rebuild reproduced all 108 Notes pages, the browse index and the sitemap byte for byte. Search index data matched and the build-only timestamp was left at its prior value. Repository lint, Notes URL and renderer checks, icon controls, Design loading and the changed documentation links passed. [Verification commands](../../policies/project/developer-guide.md#verification)

The local proposal `review.html` and first applied comparison `applied.html` remain under `.artifacts/brand-direction/reviews/2026-12-11-responsive/`. The proposal captures twelve representative views. The applied comparison contains twelve viewport pairs from before the later shortcut tone correction. The final shortcut observations above come from the later local browser checks. These browser checks were performed against the local checkout before publication. The 4173 preview served that checkout during review.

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

## December 8 navigation and reading refinements

The review started with a slow category preview, a collapsed category after changing notes, and hard-to-read comparisons on the MySQL, sorting and JDBC pages. The changes use the shared reader and existing Cobalt and Satellite typography. Spring’s walkthrough informed the placement of instructions, code and results. The [reading rules](../../policies/design/design-constitution.md#note-reading-and-typography) apply the same approach to future notes.

1. **Navigate between notes.** The header and sidebar use the same 150ms dwell to preview a category. The header also protects a diagonal crossing to the open collection. Its initial 110ms opening delay and 200ms dismissal delay are separate from switching categories. Successfully opening a different note reveals its branch, including within the same collection. If its Markdown request fails, the current list or article stays on screen and Last opened keeps its previous value.
2. **Read and copy an example.** Compact Contents comes before the article in keyboard order. The JDBC note compares the two commit boundaries in a short table and shows each complete call below it. Three labeled items explain the connection-pool and driver settings. Java examples use the code palette for types, calls and method references.
3. **Follow the shared shell.** The active section has an underline, and Last opened uses spare space at the bottom of a tall rail. The dark Studio specimen stacks its description beneath its title. The wide collection directory keeps its two-column heading.

### Navigation and JDBC example checks

Before the typography pass, at a 320px Chrome viewport the JDBC result table measured 288 × 106px. The adjacent examples and a four-column table scrolled within the article. The 98 note bodies contained 77 tables. Six tables needed local scrolling at this width, and none of the bodies produced page-wide overflow. All 159 Java blocks in 64 notes retained their source text when highlighted. Running the calls from the revised note against Spring JDBC 7.0.11 and H2 2.4.240 reproduced both table rows. After the duplicate-key exception, one transaction left the table empty, and committing the first two rows separately left IDs `1` and `2`.

At 2560px the body measured 672px, the outline 248px and the gap 48px, with 673px on either side of the pair inside the main canvas. Browser checks also exercised consecutive notes in Spring, a closed compact drawer, Tab through Contents, and slow, failed and superseded Markdown requests through the list and browser history. In a native macOS WebKit view at 320px, the JDBC comparison measured 149px high. Opening the next Spring note selected its branch while the Library drawer stayed closed. The [design constitution](../../policies/design/design-constitution.md) owns the interaction rules.

In one Chrome run, the children appeared after 151ms in both the header and the sidebar. A manual fold held while the same note was open. A closed mobile drawer stayed closed across a change of note and showed the selected branch when opened. At 1920 × 1200, Last opened sat 32px above the bottom of the rail while browsing. A missing saved ID hid the shortcut. With browser storage denied, the shortcut still reopened the last successful note within the tab.

When an indexed note failed to load, retry opened it after the request recovered. Returning to results from the error restored focus to the originating link. A failed fresh direct entry offered the note’s collection, and a failed history request offered the previously displayed view. In Chrome, delaying a Back request to Spring exposed a separate error. Choosing Next on the English article still on screen changed its return link to Spring. After the fix, Next kept the English return link. Following it restored the English list and focused the originating row, even after the new navigation had replaced that list’s history entry.

### Typography baseline and follow-up

Before the shared typography change, the reading review found 39 first-column cells consisting entirely of two to five Hangul syllables or two to five uppercase ASCII letters, digits or underscores. In Chrome, 10 split at 1440px and 15 at 320px. In the MySQL heading, `GROUP BY` appeared smaller and lighter than the adjoining Korean. The tables exposed only column headers. On the 320px JDBC page, blocking the icon font exposed the name `content_copy` and widened the page to 360px. Blocking only the text fonts kept the page within the viewport.

After applying the [note typography rules](../../policies/design/design-constitution.md#note-reading-and-typography), all 39 first-column examples and all 72 matching cells across columns stayed on one line in both appearances and at both widths. Of 77 tables in 98 notes, 18 used local scrolling at 320px. All 98 pages stayed within the viewport, and every table fit the 672px desktop article. The MySQL and JPA lookup tables fit the 273px narrow article. The five-column sorting comparison kept its 40px row-name column visible while keyboard and emulated touch input reached the stability column.

The 77 tables supplied 251 row headers, including cases identified by the second column or by two fields together. Adding row-header and quantity alignment markers in this typography pass preserved the existing wording, note dates and search terms. The JDBC example revision above preceded that pass.

In Chrome and macOS WebKit, headings used the same face, weight and size for Korean and inline code. In Chrome, choosing “3. GROUP BY와 filesort” in Contents focused the heading. The selected heading copied exactly, and older section links still resolved. All 961 Contents entries across the 98 notes matched their visible headings in both appearances at 320px and 1440px. In a linked-heading fixture, the article kept its link and the Contents button used the visible label and focused the heading. In tables, a spaced slash between alternatives allowed a line break while a slash inside a code span or link stayed with its term.

WebKit also exercised native 200% page zoom. Chrome checks covered doubled text size, user text spacing and separate failures of the text and icon fonts. With the icon font blocked, the 25 registered symbols painted in system fonts and the copy control still gave its checkmark feedback. Chrome’s accessibility tree exposed row and column headers. Renderer fixtures checked the explicit header IDs that connect a data cell to a nonleading or compound row key. [Reading tasks](../../policies/archive/note/markdown-rendering.md#note-reading-tasks) · [Table authoring](../../policies/archive/note/markdown-rendering.md#tables)

A follow-up across all fence labels found two shell examples and one SQL example in which the reader displayed and copied `&#39;` in place of a quotation mark. After the highlighting fix, all 213 fenced examples in the 98 indexed notes matched their Markdown in Chrome. The copy button returned the exact text of the three affected examples and the Java example in note 79 in both appearances. At 320px, a native macOS WebKit view also preserved the source of those four examples. The [renderer checks](../../policies/archive/note/markdown-rendering.md#renderer-checks) include the archive-wide comparison for future changes.

## Historical first-shell plan from April 2026

The following sections preserve the April planning snapshot. Its scope, open decisions, build sequence and next actions belonged to the first shell. Use the current-work section above for the December state.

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
