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
- Use `assets/js/shared/icons.js` as the canonical runtime owner for approved icon names.
- Add new icons to the shared registry before using them in JavaScript-rendered markup.
- Follow [Icon Control](../system/icon.md#approved-source) for the shared shell and the scope of the imported Design library.
- Static HTML should follow the shared `icon icon--material material-symbols-outlined` class pattern.
- Decorative icons should be hidden from assistive technology by default, and icon-only buttons must carry an `aria-label`.
- Use `docs/policies/system/icon.md` for the detailed policy and approved inventory.

## Note Content Updates
- Add durable note content under `NOTES/` using the current pattern `NOTES/<category>/<collection>/<note>.md`.
- Follow the [note maintenance workflow](../archive/note/note-maintenance-workflow.md#core-workflow) for additions, revisions, imports and moves. It gives the rebuild order and the checks for each generated artifact.
- Use the [note data contract](../archive/note/note-data-contract.md) when adding or normalizing frontmatter.
- Use the [Markdown rendering rules](../archive/note/markdown-rendering.md) for supported body syntax. For editorial changes under `NOTES/Technology/`, follow the [technical note writing standard](../archive/note/technical-note-writing-standard.md).
- Keep folders and filenames searchable and understandable.
- After a note URL, article template or Markdown rendering change, run `npm run generate:notes` and `node scripts/check-note-urls.mjs` to check the generated category and collection lists, articles, canonical URLs and sitemap.
- Keep `robots.txt` pointing at the published sitemap URL.
- Update the visible archive shell and owner docs when the category structure changes.

## Verification
- Run the simplest verification that matches the change.
- For a Technology revision, open the chapter from the local listing and test its Contents, cited passages and promised reader task. [Verify note changes](../archive/note/note-maintenance-workflow.md#verify-changes) · [Reviewing learning depth](../archive/note/technical-note-writing-standard.md#reviewing-learning-depth)
- For reader rendering changes, use the code, link and heading/table checks in the [Markdown rendering rules](../archive/note/markdown-rendering.md#renderer-checks). Exercise the affected [reading tasks](../archive/note/markdown-rendering.md#note-reading-tasks) in the local preview.
- For navigation changes, test entry from a list or direct link, browser history and superseded requests. Delay a Back or Forward request to a note in another collection. Choose Next on the article still on screen, then use its return link. It should restore the list and focused row from which you opened that article, even if the new navigation replaced the list’s entry in browser history. [Interaction checks](../experience/interaction-evaluation.md#transition-stability-and-continuity)
- After icon, HTML shell, or icon-related JS changes, run `node scripts/check-icon-control.mjs` if the script matches the current runtime structure; otherwise use a targeted manual icon audit and record the fallback clearly.
- When sitemap-related files change, verify that `sitemap.xml` is valid XML-shaped output with absolute site URLs and that `robots.txt` still points to the correct sitemap location.
- After a URL rollout, open the public sitemap and a new article to verify the deployed paths. Submit or recheck `https://chochita0311.github.io/sitemap.xml` in Google Search Console and check its status and last read date. The discovered page count belongs to that sitemap. Use URL Inspection to check whether an individual article is indexed.
- If required validation cannot run in the current environment, state that clearly.
- Do not claim full validation when key commands could not be executed.

## Documentation Updates
- Update only the document that owns the changed fact, then replace duplication elsewhere with links or pointers.
- Update `README.md` for user-facing usage changes.
- Update `docs/policies/` for durable rules, guides, contracts, or governance changes.
- Update `docs/plans/` for action plans, roadmaps, refactoring tracks, or active sequencing changes.
