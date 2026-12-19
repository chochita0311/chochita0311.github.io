# chochita0311.github.io

Lightweight static Markdown archive site for browsing and reading personal study materials on GitHub Pages.

## Project Overview
- The Chocheetah signature opens the home page with entrances to Notes and Design, recent writing, and a search field that opens results in Notes. The muted film plays when the page is visible and the browser permits autoplay. Use the film button to pause or play. With reduced motion enabled, the poster is shown until you press Play.
- About opens the author profile at `/about/`. Find it in the desktop header and the compact Library drawer. The page covers the author's AI engineering practice, career experience, and education. It links to the AI assets repository and the master's thesis.
- Home, About, Notes and Design share two editions. Cobalt light uses regular display titles and stacked descriptions. Satellite dark uses bold titles. Both editions place each note’s summary below its title. List rows and grid cards show the same summary and collection. Select a result’s collection to narrow your current search or tag filter. Inside a chosen collection, the name appears once, in the heading or above the search title. The site follows the system appearance on the first visit and remembers a manual selection across pages.
- Collections, Popular tags and Last opened share one sidebar scroll area. In the wide sidebar, hover over another category to preview its collections while the current category stays open. In the narrow Library drawer, hovering leaves the branches in place. In either layout, select a category name to open its notes or use its arrow to expand or collapse the branch with a mouse, keyboard or touch. While browsing, **Last opened** appears below Popular tags if the last note that loaded successfully in this browser is still in the archive. Select it to return to that note. The shortcut sits near the bottom when the desktop sidebar has spare room. Choose the number of notes per page above the results and turn pages below them. Open **Tags** above the notes for suggestions and counts in the current collection or search results. Type a tag name or browse the full list. Selecting a tag in the sidebar or in a note opens all notes with that tag. On narrow screens the tag picker stays above the list and the Library button opens the collection shelf.
- If a listed note’s text fails to load, use **Try again** or return to the list or article you came from. A direct article link keeps its static text readable if interactive loading fails and offers a way back to its collection. Opening `/archive/note/?id=95` shows the Notes list because the reader ignores the `id` query parameter.
- In the reader, hover over a source count or activate it to open its links. A single source links directly. After copying the note body or a code block, its button shows a check for two seconds. Moving away or pressing Escape dismisses the “Copied!” label immediately.
- Code blocks in Notes use the JetBrains One Dark editor palette in both appearances. A Markdown fence label such as `rust`, `js`, `go` or `sql` selects the syntax. Unlabeled examples keep their original text on the same dark background.
- Notes search finds parts of words of two or more characters in titles, tags and note text, including Korean. A single character can match an indexed tag exactly. Title matches appear first. An unfinished query gets a typing hint. A search with no matches offers ways to edit or clear it and, where applicable, broaden the scope.
- The Design tab opens the design library. Use the left directory or search by pattern name. The right workspace shows category indexes, palettes, live variants and their source code. Design search waits for composed text such as Korean input. From a search with no matches, edit the term, widen the search when available or clear the term within the same scope. If Saved has no bookmarks yet, it explains how to save a specimen and links to all items. Use the breadcrumb or browser Back to return to a collection.
- Durable Markdown notes live under `NOTES/`. The [AI Engineering collection](https://chochita0311.github.io/archive/note/technology/ai-engineering/) covers building workflows for coding agents.
- Current verified content shape: `NOTES/<category>/<collection>/<note>.md`
- GitHub Pages must serve the repo as static files so runtime `.md` fetches keep working
- Each note has an address under its category and collection, such as `/archive/note/technology/data-engineering/airflow-dag-runs-and-task-retries/`. Opening a category or collection address serves its list, and opening a note address serves the article as HTML. With JavaScript disabled, follow a category link from the [Notes entrance](https://chochita0311.github.io/archive/note/) to read its notes. The interactive reader also uses the browse index and original Markdown. The [design constitution](docs/policies/design/design-constitution.md) defines the typography, color roles, spacing and layouts for both appearances.

## Local Development

### Run Locally
On macOS, double-click [preview-archive.command](scripts/preview-archive.command) in Finder to open the note library in your browser. The launcher normally uses port 4173 and reuses a running preview of this checkout. Keep the serving Terminal window open. Reload the page after editing HTML, CSS or JavaScript. A hard reload fetches fresh assets if a tab still shows the previous version.

To serve the checkout manually, start an HTTP server bound to the loopback address from the repository root. The generated articles, note indexes and Design catalog ship with the site.

```bash
python3 -m http.server --bind 127.0.0.1 8000
```

Open a local page in your browser. [Home](http://127.0.0.1:8000/) · [Note library](http://127.0.0.1:8000/archive/) · [Design collection](http://127.0.0.1:8000/archive/design/) · [About](http://127.0.0.1:8000/about/)

### Refresh the design library

The [design library](archive/design/index.html) ships with its examples, code and dependency notices. A normal preview uses the files in this checkout. To refresh them after building the sibling Form Archive project, run the importer from this repository.

```sh
node scripts/import-design-catalog.mjs ../form-archive/dist
node scripts/check-design-loading.mjs
```

The importer copies the catalog, specimens, code and notices, then builds the files used to open individual categories and examples. The check compares the generated data with the imported catalog. The desktop directory and right workspace share the site header and appearance. On small screens the Library button opens the same directory. Previously shared atlas and element links resolve in the library.

### Lint And Format
This repo uses lightweight frontend tooling for the site source:

- `Prettier` formats the frontend source files and utility scripts
- `ESLint` checks the site JavaScript and local `.mjs` scripts for common mistakes
- The default check also validates generated Notes HTML and classic shell scripts. [Verification guide](docs/policies/project/developer-guide.md#verification)
- Lint and format config is stored under `configs/lint/`

Install local dev dependencies:

```bash
npm install
```

Run checks:

```bash
npm run lint
```

Auto-format files:

```bash
npm run format
```

Notes:

- This setup is local development tooling only and does not affect GitHub Pages runtime output
- `node_modules/` is ignored and should not be committed
- Generated index files and note Markdown are outside the formatting and JavaScript lint scopes. The shell check reads the browse index and note frontmatter to verify published pages and redirects.
- Because config lives under `configs/lint/`, npm scripts pass explicit config paths instead of relying on root autodiscovery

## Note Maintenance
- Add or reorganize Markdown files under `NOTES/`.
- For writing and reviewing notes under `NOTES/Technology/`, use the [technical note writing standard](docs/policies/archive/note/technical-note-writing-standard.md).
- Keep category and collection names searchable and understandable.
- Follow the [note maintenance workflow](docs/policies/archive/note/note-maintenance-workflow.md#core-workflow) after adding, editing, importing, or moving a note. After installing dependencies with `npm ci`, run `npm run generate:notes` to rebuild the articles, both indexes and the sitemap. Run `node scripts/check-note-urls.mjs` to verify the published paths and article metadata.
- Use the [note data contract](docs/policies/archive/note/note-data-contract.md) for frontmatter and generated data. In the [local preview](#run-locally), open the revised note from its listing and check its Contents and References.
- Keep `robots.txt` aligned to the published sitemap location so crawlers can discover `sitemap.xml`.
- Update the UI or supporting docs in the same turn when the visible archive structure changes.

## Documentation Entry Points
- `AGENTS.md`: operational entrance doc for repo-local rules and source-of-truth routing
- `docs/README.md`: documentation map for policies, plans, and agent-package docs
- `docs/policies/project/policy.md`: product direction and scope
- `docs/policies/project/developer-guide.md`: maintenance, verification, and documentation-update workflow
- `docs/policies/archive/note/`: note workflow, note contract, and Markdown rendering rules
- `docs/plans/project/roadmap.md`: current and future direction
- [Library Pair adoption](docs/plans/design/design-plan.md#library-pair-adoption): the December rollout and its verification scope
- [October Design collection study](docs/plans/design/design-collection-session-summary.md): the earlier constellation implementation and its verification

For deeper policy ownership, use `docs/README.md` instead of treating this file as the full docs index.
