# Note Data Contract

## Purpose

- Keep Markdown as the durable source of truth.
- Define the minimum metadata needed for archive browse, search, tag filtering, reading, and bookmarks on a static site.
- Define the generated JSON shape that the static UI can consume without hand-maintained duplicate data.
- Keep this document focused on the note schema and generated-data contract.

## Use This Doc For

- note field definitions
- `id` rules and frontmatter expectations
- generated runtime data expectations

## Workflow Routing

- Use [note-maintenance-workflow.md](./note-maintenance-workflow.md) for the operational steps to add, import, move, or regroup notes.
- Use this document when you need field definitions, ID rules, or generated-data expectations.

## Source Of Truth

- Canonical note content lives in Markdown files under `NOTES/`.
- Verified path pattern:
  - `NOTES/<category>/<collection>/<note>.md`
- Path defines the archive taxonomy.
- Frontmatter defines list, search, and UI metadata.
- Generated JSON is derived output, not hand-edited content.
- Dates belong in frontmatter, not in durable filenames. If a source note arrives with a leading `YYYYMMDD` filename, rename it to a topic-based note name and store the date in `created`.

## Note Shape

This example shows the authoring field order using the stored values of an existing note. The generated record below uses the same values. For new or revised titles and summaries under `NOTES/Technology/`, follow the writing standard. [Spring Boot ApplicationRunner](../../../../NOTES/Technology/Spring/Spring%20Boot%20ApplicationRunner.md) · [Technical note writing standard](./technical-note-writing-standard.md)

```md
---
id: 34
slug: spring-boot-application-runner
title: "Spring Boot ApplicationRunner"
summary: "기동 작업에서 파싱된 옵션은 `ApplicationRunner`로, 원본 문자열 배열은 `CommandLineRunner`로 받음"
tags:
  - java
  - spring-boot
  - application-runner
  - startup
created: 2026-04-05
updated: 2026-12-07
---

# Spring Boot ApplicationRunner
```

## Frontmatter Contract

- Strict field order:
  - `id`
  - `slug`
  - `aliases` when a published article has moved
  - `title`
  - `summary`
  - `tags`
  - `created`
  - `updated`
- Authors must use this order for the fields present in new and normalized notes. The generator accepts reordered fields and rejects missing or invalid IDs and slugs, duplicate IDs, and duplicate public paths.
- Required:
  - `id`
    - stable, unique positive integer
    - source-of-truth note identity
    - generated outputs must use this numeric `id` directly
    - follow the [ID rules](#id-rules) when adding or moving a note
  - `slug`
    - article segment in `/archive/note/<category>/<collection>/<slug>/`, unique within its collection
    - choose readable words separated by single hyphens; use lowercase, NFC-normalized letters or digits. Korean words are supported.
    - keep the published slug when editing the title or filename. The source category and collection supply the two parent segments, with lowercase words separated by hyphens
  - `title`
    - primary display title for lists and reading view
  - `summary`
    - short preview text for archive cards and search results
- Optional after `slug`: `aliases` is a list of former article paths, used for a published move. Each starts with `/archive/note/`, includes the previous category, collection and article segments, and ends with `/`. The generator serves each old path as a redirect to the current article and excludes it from the sitemap.
- Recommended:
  - `tags`
    - array of normalized strings
    - lowercase kebab-case is the safest static filtering shape
  - `created`
    - original note date in `YYYY-MM-DD`
  - `updated`
    - last meaningful revision date in `YYYY-MM-DD`
- Legacy compatibility only:
  - `published`
    - accepted alias when older notes have not been normalized yet
  - `date`
    - accepted alias when older notes have not been normalized yet
- The generator fills the browse index's `created` value with `created || published || date || ""` from Markdown frontmatter. The browser uses `created || date || ""` when loading each browse-index record, including older records with `date`.
- Avoid for now:
  - deep nested metadata that the current UI does not use
  - duplicate category or collection fields unless the generator needs overrides later

## Body Rules

- The Markdown body remains the note itself.
- The first body heading can match `title`, but the UI should trust frontmatter `title` as the metadata owner.
- Long-form reading content should stay in Markdown instead of moving into JSON.
- If a note includes source or supporting links, collect them in a final `## References` section at the end of the note body.
- Do not leave raw link dumps at the top or in the middle of the main explanation once the note has been normalized.
- Keep explanatory content in the main body and keep reference links grouped under `## References`.
- Body rendering expectations and supported syntax are documented in [markdown-rendering.md](./markdown-rendering.md).

## Generated Data Contract

- Generate these runtime artifacts for the static UI:
  - the Archive and Notes entrances at `archive/index.html` and `archive/note/index.html` with the first page in browse order and a fallback link to each category that contains notes
  - static category, collection and article pages under `archive/note/<category>/<collection>/<slug>/`. Each level has its own `index.html`
  - browse metadata index: `assets/generated/archives-index.json`
  - reverse search index: `assets/generated/archives-search-index.json`
- Generator script:
  - `scripts/generate-archives-index.mjs`
- `archives-index.json` owns archive browse metadata derived from the frontmatter and path-based taxonomy. New and normalized notes supply a summary. For legacy notes without one, the generator derives it from the body. Alias declarations stay in Markdown and supply standalone redirect pages rather than entries in the browse index.
- The browse index groups notes by category and collection, then orders each group by descending `updated`, descending `created` and title. That within-collection order sets the previous and next links for static articles and direct-entry browser reading. Static category and collection lists and ordinary browser browse lists put the same date comparison first, followed by category, collection and title.
- `archives-search-index.json` owns generated search lookup data derived from note source content.
- The separate [analytics route map](../../project/architecture.md#generated-runtime-data) includes each current and former article URL under the same stable ID. Every article has a positive ID even when it has no reported views. Eligible non-article paths have null IDs, including the former category and collection paths derived from aliases. The map is regenerated with the indexes.
- Search index behavior, filtering, and token rules are defined in [archive-search-contract.md](./archive-search-contract.md).

## Generated Index Shape

```json
[
  {
    "id": 34,
    "slug": "spring-boot-application-runner",
    "title": "Spring Boot ApplicationRunner",
    "summary": "기동 작업에서 파싱된 옵션은 `ApplicationRunner`로, 원본 문자열 배열은 `CommandLineRunner`로 받음",
    "tags": ["java", "spring-boot", "application-runner", "startup"],
    "created": "2026-04-05",
    "updated": "2026-12-07",
    "category": "Technology",
    "collection": "Spring",
    "path": "NOTES/Technology/Spring/Spring Boot ApplicationRunner.md"
  }
]
```

## Runtime Use

- Browse:
  - category and collection lists can be built from `category` and `collection`
  - both views read the same title, summary, and category/collection pair from the index. The Last opened link resolves one locally remembered numeric note ID against this index. The [design constitution](../../design/design-constitution.md#layout-and-component-roles) owns presentation across scopes.
- Search:
  - archive metadata comes from `archives-index.json`
  - partial-word lookup uses the whole tokens in `archives-search-index.json`
- Tag click:
  - filter notes by exact tag match
- Reading:
  - `path` stores the original filename and folders. The reader percent-encodes each segment once when requesting the Markdown. For example, `C# Notes.md` becomes `C%23%20Notes.md` in the request. The filename in Git and the article slug stay unchanged.
  - the interactive reader matches an incoming article URL by category, collection and slug in the loaded browse index. It requests Markdown only after resolving the record, using that record’s `path`. The reader can show the indexed title, summary, date and tags immediately. It checks the Markdown ID against the selected record before replacing the body or recording the opening. A mismatch follows the note load error path.
  - direct links serve an HTML article with its title, description, canonical URL, body and Contents. The interactive reader uses the original Markdown for navigation and copy.
- At `/archive/note/`, the browser redirects a query with an existing `category` and optionally one of its `collection` values to the corresponding directory. It carries over the search text, tag, view and fragment. Narrow screens use the list view. A collection alone does not trigger this redirect. If the requested category or category–collection pair is missing from the loaded index, the reader shows **Notes unavailable**. A direct request for a nonexistent directory such as `/archive/not/technology` receives HTTP 404 from the static host.
- The current Notes shortcut remembers one Last opened ID. The bookmark contract below applies if saving multiple notes is introduced.

## Bookmark Contract

- Store bookmark state in `localStorage`.
- Recommended shape:

```json
[34, 2]
```

- Do not store full note objects in bookmarks.
- Bookmark resolution should always go through the latest generated note index.

## Search Relationship

- Search should be index-based and client-side.
- Search runtime behavior should consume:
  - browse metadata from `archives-index.json`
  - lookup terms from `archives-search-index.json`
- Search index file shape and token rules belong in [archive-search-contract.md](./archive-search-contract.md).

## Tag Contract

- Tags should come from frontmatter.
- Recommended normalization:
  - lowercase
  - kebab-case
  - no duplicates within one note
- The reader shows a display label for each tag. Its link filters the full archive using the original frontmatter value, including hyphens and punctuation.

## ID Rules

- Keep the same `id` when a note is renamed, moved or reordered. A deliberate identity split is the exception. [Moving notes between collections](./note-maintenance-workflow.md#move-notes-between-collections)
- `id` is an internal record key for the search index, Last opened and reader navigation. Article links use the category, collection and slug. The router ignores the `id` query parameter, so `/archive/note/?id=95` displays the Notes list.
- During the initial migration, notes received IDs in the order they appeared in the menu at the time.
- Assign each new note the next integer after the current maximum `id`.
- Adding a parallel identifier such as `legacy_id` requires an explicitly approved plan.
- Record any previous published article path under `aliases` when changing its category, collection or slug. [Check reporting continuity](../../project/developer-guide.md#checking-the-path-map) before retiring a counted ID or its last path.

## Working Guidance

- Keep editing notes as Markdown files with frontmatter.
- Do not hand-maintain per-note JSON wrappers or search index data.
- Treat the generated JSON as a runtime asset, not as the primary content store.
