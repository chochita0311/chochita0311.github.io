# chochita0311.github.io

Lightweight static Markdown archive site for browsing and reading personal study materials on GitHub Pages.

## Project Overview
- The Chocheetah signature opens the home page with entrances to Notes and Design, recent writing, and a search field that opens results in Notes. The muted film plays when the page is visible and the browser permits autoplay. Use the film button to pause or play. With reduced motion enabled, the poster is shown until you press Play.
- Home, Notes and Design share two editions. Cobalt light uses regular display titles and stacked descriptions. Satellite dark uses bold titles and parallel columns on wide indexes. The site follows the system appearance on the first visit and remembers a manual selection across pages.
- The collection shelf opens the current branch. Hover a category or use its arrow to explore another branch. On narrow screens, the Library button opens the same collections and tag filters.
- The Design tab opens the design library. Use the left directory or search by pattern name. The right workspace shows category indexes, palettes, live variants and their source code. Use the breadcrumb or browser Back to return to a collection.
- Durable Markdown archive currently organized under `NOTES/`
- Current verified content shape: `NOTES/<category>/<collection>/<note>.md`
- GitHub Pages must serve the repo as static files so runtime `.md` fetches keep working
- The archive reads its generated index and opens the original Markdown for each note. The [design constitution](docs/policies/design/design-constitution.md) defines the typography, color roles, spacing and layouts for both appearances.

## Local Development

### Run Locally
On macOS, double-click [preview-archive.command](scripts/preview-archive.command) in Finder to open the note library in your browser. The launcher normally uses port 4173 and reuses a running preview of this checkout. Keep the serving Terminal window open. Reload the page after editing HTML, CSS or JavaScript. A hard reload fetches fresh assets if a tab still shows the previous version.

To serve the checkout manually, start an HTTP server from its root. The generated note indexes and Design catalog ship with the site.

```bash
python3 -m http.server 8000
```

Open the [home page](http://localhost:8000/), [note library](http://localhost:8000/archive/) or [Design collection](http://localhost:8000/archive/design/) in a browser.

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
- Generated archive data under `assets/generated/` is excluded from lint and format checks
- Archive note content under `NOTES/` is intentionally outside this lint scope
- Because config lives under `configs/lint/`, npm scripts pass explicit config paths instead of relying on root autodiscovery

## Note Maintenance
- Add or reorganize Markdown files under `NOTES/`.
- Keep category and collection names searchable and understandable.
- Use `docs/policies/archive/note/note-maintenance-workflow.md` for add, move, import, and regeneration steps.
- Use `docs/policies/archive/note/note-data-contract.md` for note frontmatter and generated-data expectations.
- Regenerate `assets/generated/archives-index.json` after note or folder changes with `node scripts/generate-archives-index.mjs`.
- Regenerate `sitemap.xml` after note additions, moves, or URL-shape changes with `node scripts/generate-sitemap.mjs`.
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
