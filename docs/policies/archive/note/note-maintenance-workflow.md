# Note Maintenance Workflow

## Purpose

- Use this workflow to add, revise, import, move, or regroup notes in this repository.
- Keep note-source edits, generated runtime assets, and crawl-discovery output aligned.
- Reduce duplicated guidance across `README.md`, project workflow docs, and note contracts.

## Use This Doc For

- adding a new note
- importing raw notes from another workspace
- moving notes between collections
- creating a new collection such as `NOTES/Technology/DATABASE`
- regenerating runtime artifacts after note changes

## Source Of Truth

- Markdown files under `NOTES/` are the durable content source.
- Note metadata shape is owned by [note-data-contract.md](./note-data-contract.md).
- Markdown syntax and rendering expectations are owned by [markdown-rendering.md](./markdown-rendering.md).
- Generated runtime files are derived output and must not become the primary editing surface.

## Working Shape

- Path pattern:
  - `NOTES/<category>/<collection>/<note>.md`
- Current example:
  - `NOTES/Technology/Spring/Jdbc Batch.md`

## Core Workflow

1. Work from the repository root. Open the existing note or place it under the appropriate `NOTES/<category>/<collection>/` path.
2. Normalize the filename so it is topic-based and searchable.
3. Add or normalize frontmatter using the contract field order:
   - `id`
   - `slug`
   - `aliases` when an existing article has moved
   - `title`
   - `summary`
   - `tags`
   - `created`
   - `updated`
4. Keep the Markdown body as the durable reading source. For a revision, preserve the ID and slug and set `updated` to the date of the meaningful change. For a Technology note, check the title, summary and technical sources against what the reader came to do. A short lookup can give the fact and its scope. When a claim depends on an example, check that the example shows the result. For a revised chapter, follow the original topics through Contents to their explanations, examples and qualifications. [Technical Note Writing Standard](./technical-note-writing-standard.md)
5. If the note has source links, move them into a final `## References` section instead of leaving them scattered through the draft body.
6. Install the development dependencies with `npm ci` on a fresh checkout. Rebuild Home, About, Privacy, Archive, the static listings and articles, both indexes and the analytics route map, then generate the sitemap. The same command refreshes article HTML after a Notes template or Markdown renderer change. [Shell-only changes](../../project/developer-guide.md#verification)

   ```bash
   npm run generate:notes
   node scripts/check-note-urls.mjs
   node scripts/check-analytics-api.mjs
   ```

7. Check the generated records and open the note in the local preview. [Verify changes](#verify-changes)
8. Review `git status --short --untracked-files=all` to see individual files even in a new collection. A note added without illustrations or other edits should show only its Markdown source. If a new file is missing, use `git check-ignore -v -- "<path>"` to identify the rule. Keep notes out of tool directories such as `.agents/` and `.playwright-mcp/`. Include all required assets, including [SVG figures](markdown-rendering.md#svg-figures) under `assets/`.
9. The [Pages checks](../../project/developer-guide.md#github-pages) require tracked Markdown in the browse index and reject extra visible files under `NOTES/`. Leave the [generated outputs](#generated-outputs) ignored. Pages rebuilds them from the same revision. Update owner docs only if the repository structure or workflow changed.

## Workflow Variants

### Add A New Note

- Create the Markdown file in the target collection.
- Assign the next available numeric `id` after the current maximum and choose a descriptive `slug` unique within its collection.
- Write a short `summary` for list/search preview.
- Use normalized tags when they help search or filtering.
- Set `created` and `updated` in `YYYY-MM-DD`.
- Finish with the rebuild and preview steps in the [core workflow](#core-workflow).

### Import Or Normalize Raw Notes

- Convert link dumps or loose notes into the repository frontmatter shape before treating them as complete.
- When a raw note contains links, rewrite it so the explanation reads as a note and move the links into a final `## References` section.
- Give each imported note its own numeric `id` and public `slug`.
- If imported notes have no summary yet, add a short working summary instead of leaving the field empty.
- If imported notes arrive with date-prefixed filenames, rename them to topic-based filenames and keep the date in frontmatter.

### Move Notes Between Collections

- Move the Markdown file to the new collection path.
- Keep the same `id` unless you deliberately split the note’s identity. Keep its `slug` if available in the destination collection, and choose a distinct slug if it is already in use there.
- If the previous path was published, append it to the `aliases` list in frontmatter. For example, moving a note from Java to Spring can retain `/archive/note/technology/java/reading-jvm-options/` as an alias. If the note returns to a former path, remove that new canonical path from `aliases`. Each remaining alias points directly to the current article after a rebuild.
- Update `updated` when the move is meaningful archive maintenance.
- Follow the [core workflow](#core-workflow) to regenerate the articles, archive indexes and sitemap in order, then verify the current and previous addresses.

### Create Or Rename A Collection

- Create or rename the folder under the owning category path in `NOTES/`. For a rename that changes article URLs, retain each previously published article path in its note’s `aliases` list.
- Place at least one note in the collection for it to appear in the archive.
- Follow the rebuild sequence in the [core workflow](#core-workflow). The browse index supplies the taxonomy for the menu and scoped search results, and the sitemap lists the collection URLs.
- Find the collection under its category in the preview menu and check the displayed name.
- Update user-facing or workflow docs if the taxonomy change is durable.

## Generated Outputs

The generator writes these paths under the repository root for preview and release. Each Notes page contains a complete directory, counts and popular tags so it can render before the index arrives. A single addition can still refresh every copy on disk. Rebuild after switching revisions or after an interrupted generation.

- `index.html`
  - the three most recently updated notes in browse order and the current categories, collections and counts for both Home menus. Edit the [Home template](../../../../scripts/templates/home.html) and regenerate it with the notes.
- `about/index.html` and `privacy/index.html`
  - the [About](../../../../scripts/templates/about.html) and [Privacy](../../../../scripts/templates/privacy.html) templates supply the entire pages. Edit those templates and leave each pair of desktop and mobile menu comments adjacent. The generator fills both slots with the Home directory.
- `archive/index.html` and `archive/note/index.html`
  - the first ten notes in browse order and category links derived from the note folders. The fallback links remain available without JavaScript. If the browse request fails, keep a matching unfiltered first page and offer a retry alongside the generated navigation. For a pending filter, search or grid request, keep unrelated rows hidden and show recovery actions. Edit the [shared template](../../../../scripts/templates/notes.html) and regenerate both entrances.
- `archive/note/<category>/index.html` and `archive/note/<category>/<collection>/index.html`
  - static lists of the notes in each source folder
- `archive/note/<category>/<collection>/<slug>/index.html`
  - directly served article, including its metadata, visible body and section links
- `assets/generated/archives-index.json`
  - browse metadata for sidebar, archive lists, and note lookup
- `assets/generated/archives-search-index.json`
  - reverse search index derived from title, tags, and body text
- `assets/generated/analytics-routes.json`
  - reporting paths for the [analytics refresh](../../project/developer-guide.md#analytics-totals). Former article paths share the current ID. Former parent listings remain eligible for site totals even after their pages are retired. There are no counts in this file.
- `sitemap.xml`
  - include the canonical URL for each page readers can enter directly from search. These are Home, About, the archive entrances, every Notes category and collection, and each article. Design contributes `/archive/design/` because specimens, filters and previews use fragments within that page. A future design case study can qualify when it has its own URL and standalone HTML.
  - an article uses its own `updated` date, or its creation date when `updated` is absent. If the selected date is unusable, the entry omits `lastmod`. Home, About, browse pages and the Design entrance omit it because their own revision dates are untracked.

## Verify Changes

- Run `node scripts/check-note-shell.mjs` to compare Home with the generated records. Check Recently updated, the Notes sidebar and page controls, and the desktop and mobile collection links on Home, About and Privacy after changing dates, paths or categories.
- In `assets/generated/archives-index.json`, find exactly one record for the note’s positive ID. Check its Markdown source path, displayed metadata and the category, collection and slug that form its public URL.
- If the note contains an eligible search term, look it up in `assets/generated/archives-search-index.json` and check for the note ID. A move alone can leave these term-to-ID entries unchanged. [Archive Search Contract](./archive-search-contract.md)
- In `sitemap.xml`, check the slug-based note URL, its expected last-modified date when available, and the affected category and collection URLs. A note with no usable date has no `lastmod` element. When the last note leaves a collection, its old collection URL drops out of the sitemap. Check direct Markdown links to the moved file as well.
- Check the [analytics path map](../../project/developer-guide.md#checking-the-path-map) before retiring an article ID or moving its last listed path.
- After moving a published note, open each retained alias in the local preview and confirm that it leads directly to the current article.
- Open the note from its listing in the [local preview](../../../../README.md#run-locally). Check the title and summary in both places, follow the Contents entries to their headings, and open the cited passages from References.
- When changing Notes entrance routing, open a valid category query with a fragment and verify the destination retains it. Try an unknown category with the index available, then open plain Notes with the index request blocked. The first case should explain the missing selection. The second should keep the first ten rows and show a retry. Check the category links in the sidebar or Library drawer. Disable JavaScript separately to check the fallback directory in the list.
- `robots.txt` still points at the published sitemap location when sitemap ownership changes.

## Common Failure Modes

- Running `generate-sitemap` before regenerating `archives-index.json`
  - result: sitemap reflects stale note inventory
- Importing notes without frontmatter
  - result: archive index generation fails on missing `id`
- Leaving reference links as a raw dump instead of moving them under `## References`
  - result: notes remain hard to read and inconsistent with the archive note shape
- Moving notes without regenerating derived files
  - result: menu/search/detail links drift from source content
