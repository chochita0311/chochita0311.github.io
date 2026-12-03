# Project Roadmap

## Current Direction
- Clean up the repository around a clear notes-first product shape.
- Keep the static app easy to browse, search, read, and maintain.
- The [December rollout](../design/design-plan.md#library-pair-adoption) delivered the home entry, responsive shared navigation, reader refinements and the Design specimen library. Notes search uses title, tags and body text with optional category and collection scope. The [search contract](../../policies/archive/note/archive-search-contract.md) owns the indexed fields.

## Near-Term Priorities
- The separately deferred route-boot stabilization pass has no date recorded here.
- Reduce ambiguity between Markdown archive content and UI preview data.
- Keep the generated note index simple for now while preparing the runtime for future archive growth.
- Keep the generated archive index field set under review so it stays lean for current browse needs without blocking future features such as bookmarks, tag search, and richer sorting.
- Evaluate whether indexing summaries or taxonomy terms would add useful searches beyond the current fields and scope filters.
- Keep repository docs clean, separated, and easy to navigate.
- Continue simplifying the app toward a clearer personal notes experience.

## Longer-Term Direction
- Improve the connection between `NOTES/` content and the browser runtime.
- Evolve the generated note index from a single runtime file toward a layered structure such as manifest plus recent and per-category indexes when archive size makes that tradeoff worthwhile.
- Expand note-management workflows without losing the lightweight static model.
- Keep future growth compatible with GitHub Pages and long-term archive maintenance.
