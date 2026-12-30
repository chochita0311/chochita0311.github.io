# Keep note edits local to their sources

## Purpose

Adding a note changes the total, directory and sometimes popular tags on every Notes page. Keep that complete first render while keeping generated copies out of the author's Git changes. A note with no supporting edits should contribute one Markdown file.

## Refactor Type

- Primary type: Structural
- Parity target: Behavior-preserving for the served site. Build, checkout and publication steps change.
- Compare baseline: local `master` before the new worktree, excluding unrelated work in progress
- Baseline pin: `dc818ec21dc2356173b63f1387a0f0a3a861401e`

## Scope

1. Separate the editable Home, About, Privacy and Notes inputs from their generated pages, indexes, reporting map and sitemap.
2. Keep one local and release generator. Prepare a checked static site for GitHub Pages.
3. Verify the changed paths after real builds and the content delivered at existing public paths.

## Non-Goals

- No client-side menu migration, new runtime requests, design changes, new framework or change to the note schema.
- No change to the Design import, visit collection, consent, private reporting job or stored counts. The initial worktree excluded deployment and repository settings. The [separately authorized release](logs/2026-12-29_note-build-merge-check.md#release-on-github-actions) covers the cutover.

## Invariants

- Current requirements and their sources: the [note contract](../../policies/archive/note/note-data-contract.md), [shell](../../policies/project/architecture.md) and [analytics checks](../../policies/project/developer-guide.md#checking-the-path-map) apply on a clean build.
- Functional: keep routes, static navigation and reading, search, order, previous and next links, redirects, crawl metadata, interactive recovery and cached scripts.
- Runtime: preserve the original Markdown paths, assets, first display before an index response, page-view timing, consent gates and independent totals request.
- Data: maintain numeric IDs, alias and historical listing mapping, tag thresholds, search tokens, dates and missing versus zero counts.
- Structural: Markdown, templates and runtime sources own edits. No generated page should be an input required for a clean build.

## Planned Work

### Step 1 - Separate inputs from generated files

Goal:
- Build all Notes-dependent files from sources alone, including both menus on About and Privacy.

Why this grouping:
- These pages all include the same directory. Moving only articles leaves mixed source and output ownership.

Guardrails:
- Preserve the generator's validation, managed-page cleanup and publication order. Never ignore Markdown, note illustrations, the Design catalog or unrelated neighbors of generated pages.

Targets:
- `scripts/templates/`, `scripts/generate-archives-index.mjs`, `scripts/generate-home.mjs`, `.gitignore`, local preview and shell checks.

Validation:
- Compare clean and repeated builds against the baseline. Add one note, cross a popular-tag threshold, move it into a new collection with an alias, and test duplicate identity and recovery.

Exit gate:
- Only intended sources appear in Git. Static pages, data and scripts match the baseline for the same inputs, allowing the existing search build clock.

### Step 2 - Assemble and check the Pages artifact

Goal:
- Use the same build and offline validation in a clean checkout before release.

Why this grouping:
- Removing generated files from Git requires a publisher that delivers them with the matching Markdown, Design files, assets and reporting map.

Guardrails:
- Restrict deploy permission to the release job on `master`. Keep pull requests read-only. Exclude development files and dependencies. A failed check must prevent deployment.

Targets:
- `.github/workflows/`, `package.json`, the [developer guide](../../policies/project/developer-guide.md) and [maintenance workflow](../../policies/archive/note/note-maintenance-workflow.md).

Validation:
- Compare the complete public file set from a fresh checkout. Run the shell, search, loading, privacy, page-view, totals, reporting and Design checks. Exercise static routes over loopback and inspect workflow triggers and failure boundaries.

Exit gate:
- No missing public dependency or unexplained local difference. A live cutover requires a separate check on GitHub Pages.

## Validation Gates

- Build or static validation: `npm ci`, `npm run generate:notes`, `npm run lint` and Git path inspection.
- Tests: all `scripts/check-*.mjs`, controlled input mutations and an HTTP preview of the release files.
- Review focus: fresh checkout, first display without script or index access, stable reporting paths, retry after failure and publication isolation.
- Review preparation when completion or parity will be judged: freeze the baseline and candidate trees including file modes, new files and removals. Record dependency, configuration, guidance and environment identities. Obtain an independent review of the frozen build and deployment changes. No caller deadline was specified. Allow one baseline and candidate comparison, a challenge and focused repair checks, reassessing on a discrepancy and reserving time for integration and cleanup.
- Parity audit coverage: trace every former output and new input in both directions, including reads, sort and filter conditions, write order, cleanup, payloads, menu binding, report path consumers, failed checks and subsequent builds. Compare repairs against both snapshots. Record untested paths in the checkpoint.

## Intentional Deltas

The original change isolates the Git footprint of note maintenance. A fresh checkout needs a local generation step and the release must come from a built artifact. Full static pages can still change on disk.

The [follow-up review](logs/2026-12-29_note-build-merge-check.md#media-and-reader-review) covers two further changes. The reader encodes [Markdown filenames](../../policies/archive/note/note-data-contract.md#runtime-use) at request time. The upload omits the Jekyll marker, two Design build records and two [media originals](../../policies/project/architecture.md#media-sources). Preserve the public article URLs, current media and reporting behavior.

## Risks / Open Questions

The [switch to GitHub Actions](logs/2026-12-29_note-build-merge-check.md#release-on-github-actions) is complete. Direct branch publishing would omit the generated files. Follow the [release and recovery procedure](../../policies/project/developer-guide.md#github-pages) for later changes. A successful deployment alone cannot confirm live GA4 processing or a private reporting refresh.

## Exit Goal

An author adds Markdown and any accompanying assets. The same library URLs serve static menus, search, navigation, visitor totals and article views. Keep target-environment acceptance open until it has been observed.
