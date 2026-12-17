# Developer Guide

## Local Run
Follow the local run instructions in `README.md`.

## Change Approach
- Read the touched files first.
- Prefer small, focused changes.
- Reuse existing project patterns before introducing new abstractions.
- Do not treat sandbox tool issues as repository failures without checking the environment context.
- Use `docs/policies/project/policy.md` for scope decisions and `docs/policies/project/architecture.md` for structure details.
- When a repeatable visual or interaction rule emerges, move it to the owning policy layer instead of leaving it as one-off memory.
- Use `docs/policies/design/design-evaluation.md` for reusable visual evaluation rules.
- Use `docs/policies/experience/interaction-evaluation.md` for reusable interaction-quality evaluation rules.

## Icon Changes
Follow the shared icon workflow from registry update and font subset regeneration through markup, accessibility and verification. The policy defines its scope for site-owned controls and imported Design specimens. [Icon change workflow](../system/icon.md#change-workflow) · [Approved source and scope](../system/icon.md#approved-source)

## Note Content Updates
- Add durable note content under `NOTES/` using the current pattern `NOTES/<category>/<collection>/<note>.md`.
- Follow the [note maintenance workflow](../archive/note/note-maintenance-workflow.md#core-workflow) for additions, revisions, imports and moves. It gives the rebuild order and the checks for each generated artifact.
- Use the [note data contract](../archive/note/note-data-contract.md) when adding or normalizing frontmatter.
- Use the [Markdown rendering rules](../archive/note/markdown-rendering.md) for supported body syntax. For editorial changes under `NOTES/Technology/`, follow the [technical note writing standard](../archive/note/technical-note-writing-standard.md).
- Keep folders and filenames searchable and understandable.
- After a change to a note URL, the article template, Markdown rendering or a shared rule that affects Notes HTML or index data, use the [full Notes rebuild and URL check](../archive/note/note-maintenance-workflow.md#core-workflow).
- Update the visible archive shell and owner docs when the category structure changes.

## Sitemap and Search Console

Use the project’s sitemap procedure to deploy and submit the file, diagnose fetch failures, and check article indexing. [Sitemap operations](sitemap-operations.md#배포와-제출)

## Verification
- Run the simplest verification that matches the change.
- For a Technology revision, open the chapter from the local listing and test its Contents, cited passages and promised reader task. [Verify note changes](../archive/note/note-maintenance-workflow.md#verify-changes) · [Reviewing learning depth](../archive/note/technical-note-writing-standard.md#reviewing-learning-depth)
- For reader rendering changes, use the code, link and heading/table checks in the [Markdown rendering rules](../archive/note/markdown-rendering.md#renderer-checks). Exercise the affected [reading tasks](../archive/note/markdown-rendering.md#note-reading-tasks) in the local preview.
- For navigation changes, test entry from a list or direct link, browser history and superseded requests. Delay a Back or Forward request to a note in another collection. Choose Next on the article still on screen, then use its return link. It should restore the list and focused row from which you opened that article, even if the new navigation replaced the list’s entry in browser history. [Interaction checks](../experience/interaction-evaluation.md#transition-stability-and-continuity)
- After icon, HTML shell, or icon-related JS changes, run `node scripts/check-icon-control.mjs` if the script matches the current runtime structure; otherwise use a targeted manual icon audit and record the fallback clearly.
- Run `npm run generate:note-shell` for changes such as Home film controls or Notes rail presentation that leave generated Notes HTML and indexes unchanged. It replaces any of the three classic scripts whose generated contents differ. [Shell ownership and publication order](architecture.md#generated-runtime-data)
- Run `npm run lint` to check source and generated JavaScript, shell freshness, script URLs, order and execution attributes in published Notes HTML, and the destinations of redirects declared in indexed notes' frontmatter. The shell check verifies that header and drawer links share the `nav-link` class, order, labels, destinations and current section. Isolated probes exercise the Home launcher and shared index cache.
- If required validation cannot run in the current environment, state that clearly.
- Do not claim full validation when key commands could not be executed.

## Documentation Updates
- Update only the document that owns the changed fact, then replace duplication elsewhere with links or pointers.
- Update `README.md` for user-facing usage changes.
- Update `docs/policies/` for durable rules, guides, contracts, or governance changes.
- Update `docs/plans/` for action plans, roadmaps, refactoring tracks, or active sequencing changes.
