# Chocheetah’s library

I keep my study notes and interactive design examples at [chochita0311.github.io](https://chochita0311.github.io/).

- **[Notes](https://chochita0311.github.io/archive/note/)** · Browse or search my technology and English notes. Start with [How Refactoring Led to My First Agent Skill](https://chochita0311.github.io/archive/note/technology/ai-engineering/building-a-coding-agent-harness/).
- **[Design](https://chochita0311.github.io/archive/design/)** · Try different versions of a component, inspect the code, and bookmark examples in your browser.
- **[About](https://chochita0311.github.io/about/)** · My work on backend systems and the tools I build for coding agents.

You can use the whole library with analytics off. Selecting **Allow** in the prompt starts Google Analytics with the page you’re viewing. It measures visits, note views, scrolling and external link clicks. Either choice lasts 180 days in this browser. To change it, open **[Privacy](https://chochita0311.github.io/privacy/)** below **Recently updated** on Home. Privacy itself is excluded from measurement.

Home shows the estimated number of visitors since December 20, 2026. Note views include repeat openings and appear on articles, mobile lists and desktop grids. A missing count stays hidden. Only consenting visits contribute to these figures. The scheduled check runs every three hours, and reported figures can lag behind visits. Home and Notes (including the [Archive entry](https://chochita0311.github.io/archive/)) request public totals from Google even when analytics is off, without sending cookies, article addresses or search terms.

<details>
<summary>Browsing and search tips</summary>

**Home and appearance**

- Select the Chocheetah signature to return home. The home page links to Notes, Design, and the three most recently updated notes. Its search field opens results in Notes.
- The muted film plays when the page is visible and the browser permits autoplay. Use the film button to pause or play. With reduced motion enabled, the poster stays visible until you press Play.
- Open About from the desktop header or the compact Library drawer. It covers my AI engineering practice, career, and education, with links to my AI assets repository and master’s thesis.
- Home, About, Notes, and Design follow your system appearance on the first visit and remember a manual selection across pages. Cobalt light uses regular display titles and stacked descriptions. Satellite dark uses bold titles. The [design constitution](docs/policies/design/design-constitution.md) defines typography, color roles, spacing, and layouts for both.

**Finding a note**

- Browse by collection. For example, [AI Engineering](https://chochita0311.github.io/archive/note/technology/ai-engineering/) covers workflows for coding agents.
- Search looks for parts of words in titles, tags, and note text, including Korean. It skips inline code and code blocks. Title matches appear first.
- Enter at least two characters to match part of a word. A single character can match an indexed tag exactly. If the query is incomplete, you’ll see a typing hint. If nothing matches, edit or clear the query, or broaden the scope when available.
- Both appearances show a note’s summary below its title. Lists and grids show the same summary and collection. Select a result’s collection to narrow the current search or tag filter. Within a collection, its name appears once, in the heading or above the search title.
- Collections, **Popular tags**, and **Last opened** scroll together. In the wide sidebar, hover over another category to preview its collections while the current category stays open. On narrow screens, the **Library** button opens the collection drawer, where hovering leaves branches in place. In either layout, select a category name to open its notes or use its arrow to expand or collapse it with a mouse, keyboard, or touch.
- **Last opened** takes you back to the last note that loaded successfully in this browser. It appears below **Popular tags** while browsing if the note is still in the archive. On a desktop with room to spare, it sits near the bottom of the sidebar.
- Choose the number of notes per page above the results and turn pages below them. Open **Tags** above the list, even on narrow screens, for suggestions and counts in the current collection or search results. Type a tag name or browse the full list. Selecting a tag in the sidebar or a note opens all notes with that tag.

**Reading a note**

- Each note has its own URL under its category and collection. A direct link such as [Airflow DAG Runs and Task Retries](https://chochita0311.github.io/archive/note/technology/data-engineering/airflow-dag-runs-and-task-retries/) opens an HTML article. Category and collection links open lists. Without JavaScript, follow a category link from [Notes](https://chochita0311.github.io/archive/note/) to read its notes. The reader ignores the `id` query parameter, so `/archive/note/?id=95` opens the list.
- If a note from a list fails to load, use **Try again** or return to the previous list or article. A direct article link keeps its static text readable if interactive loading fails and offers a way back to its collection.
- After following Previous or Next, use the browser’s Back button to return to your reading position in the same tab. On narrow screens, Contents stays open if you expand it while the article finishes loading.
- Hover over a source count or activate it to open the links. A single source links directly.
- **Copy note** copies the Markdown body without frontmatter or leading whitespace. After you copy the body or a code block, the button shows a check for two seconds. Moving away or pressing Escape dismisses the “Copied!” label immediately.
- Code blocks use the JetBrains One Dark palette in both appearances. A Markdown fence label such as `rust`, `js`, `go`, or `sql` selects the syntax. Unlabeled examples keep their original text on the same dark background.

**Exploring Design**

- Browse the directory on the left or search by pattern name. The workspace on the right shows category indexes, palettes, live variants, and source code. Use the breadcrumb or browser Back to return to a collection.
- The directory and workspace share the site header and appearance. On small screens, **Library** opens the same directory. Previously shared atlas and element links still open in the library.
- Search waits for you to finish composing text such as Korean input. If nothing matches, edit the term, widen the search when available, or clear the term within the same scope. When **Saved** is empty, it explains how to bookmark a specimen and links to all items.

</details>

## Run locally

Use Node.js 24, npm and Python 3. From the repository root, install dependencies once per fresh checkout, then start the preview.

```bash
npm ci
npm run preview
```

The preview rebuilds the pages and data, then serves them on loopback. The Design catalog is already included. While the server is running, use `npm run generate:notes` in another terminal after changing a note or template, then reload. After switching branches, rebuild before relying on local pages.

Open [Home](http://127.0.0.1:4173/), [Notes](http://127.0.0.1:4173/archive/note/), [Design](http://127.0.0.1:4173/archive/design/), or [About](http://127.0.0.1:4173/about/).

In a local preview, **Allow** starts a [page-view simulation](docs/policies/project/developer-guide.md#local-analytics-preview) with the current page. The preview never loads Google Analytics or sends visit data. It skips the public totals request, so visitor and view counts stay hidden locally. Use **Privacy** in the open preview to change your choice. It applies only to that local address and port, including when the launcher selects a different port.

On macOS, you can also double-click [preview-archive.command](scripts/preview-archive.command) in Finder to open Notes at `/archive/`. The launcher runs `npm ci` if `node_modules/` is absent or empty and rebuilds before opening the page. If an earlier installation was interrupted, run `npm ci` again. If port 4173 is occupied, the launcher briefly serves a temporary file under `tmp/` to check whether the server uses this checkout. It reuses that server or picks a free port for this checkout. Keep the server’s Terminal window open.

### Refresh the design library

The [design library](archive/design/index.html) includes the examples, code, and dependency notices, so you can skip this step for a normal preview. To update the library, build the sibling Form Archive project first, then run these commands from this repository.

```sh
node scripts/import-design-catalog.mjs ../form-archive/dist
node scripts/check-design-loading.mjs
```

<details>
<summary>Site maintenance, checks, and documentation</summary>

The importer copies the catalog, specimens, code, and notices, then builds the files used to open individual categories and examples. The check compares the generated data with the imported catalog.

Reload the page after editing HTML, CSS, or JavaScript. If you still see the previous version, try a hard reload.

[GitHub Pages](docs/policies/project/developer-guide.md#github-pages) needs the static files built by the [Pages workflow](.github/workflows/pages.yml). The interactive reader uses the browse index and fetches the original Markdown from `NOTES/<category>/<collection>/<note>.md`.

### Lint and format

After `npm ci`, build and run the local checks.

```bash
npm run generate:notes
npm run lint
npm test
```

`npm run lint` runs Prettier and ESLint. `npm test` checks generated pages and scripts, reading, search, Design, privacy and offline analytics. The [Pages workflow](docs/policies/project/developer-guide.md#github-pages) also verifies the files selected for upload.

This command formats the editable assets and utility scripts. The generator formats Home during the build and `npm run lint` checks the result.

```bash
npm run format
```

- The tools run locally and do not affect the GitHub Pages runtime. Git ignores `node_modules/`, which should stay out of commits.
- Generated index files and note Markdown are outside the formatting and JavaScript lint scopes. The shell check reads the browse index and note frontmatter to verify published pages and redirects.
- The npm scripts pass explicit paths to the configuration files in `configs/lint/`.

### Note maintenance

For a note change, commit the Markdown under `NOTES/` and any illustrations it needs. The [templates](scripts/templates/) supply Home, About, Privacy and Notes. One build refreshes those pages, Archive, the articles, both indexes, the analytics route map and the sitemap. Git ignores these outputs.

Follow the [note maintenance workflow](docs/policies/archive/note/note-maintenance-workflow.md#core-workflow) for additions, edits, imports and moves. It covers rebuilding after a note or template change, checking public URLs and reporting, and confirming which files Git will include. Use the [data contract](docs/policies/archive/note/note-data-contract.md) for frontmatter and generated data, and the [writing standard](docs/policies/archive/note/technical-note-writing-standard.md) when writing or reviewing `NOTES/Technology/` notes.

Open the note from its listing in the [local preview](#run-locally) and check Contents and References. Follow the [verification steps](docs/policies/archive/note/note-maintenance-workflow.md#verify-changes) for search, redirects, and the sitemap location in `robots.txt`.

Use clear, searchable category and collection names. When the visible archive structure changes, [update the relevant UI or documentation](docs/policies/project/developer-guide.md#note-content-updates) in the same change.

### Documentation entry points

- [Documentation map](docs/README.md) · policies, plans, agent guides, and design studies
- [Project scope](docs/policies/project/policy.md) and [roadmap](docs/plans/project/roadmap.md) · what the site covers and what’s planned
- [Developer guide](docs/policies/project/developer-guide.md) and [repository instructions](AGENTS.md) · maintenance, checks, and where to document changes
- [Notes reference](docs/policies/archive/note/) · writing, search, and Markdown rendering

</details>

## Feedback and reuse

Found a typo or a broken link? [Open an issue](https://github.com/chochita0311/chochita0311.github.io/issues) with the page URL.

This repository has no project-wide license. See the individual notices and sources for the [site fonts](assets/fonts/README.md), [highlight.js](assets/vendor/highlight/11.12.0/LICENSE), [One Dark palette](assets/vendor/one-dark-LICENSE), [Design library](archive/design/elements/library/notices/), and [About page logos](assets/about/README.md).
