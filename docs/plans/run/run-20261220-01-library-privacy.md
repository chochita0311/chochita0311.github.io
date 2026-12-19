# run-20261220-01 · Local Privacy choice

[FEAT-0034](../feature/feat-0034-library-privacy.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [SPEC-0013](../spec/spec-0013-library-privacy.md)

The owner asked to implement the selected first-visit design and chose 180 days for either answer on 2026-12-20. Attempt 1 ran locally over the page-view work based on `1d7d21b6`. One frontend lane, `frontend-product`, with design, functional, UX heuristic and contract checks. No separate resource cap. Collection and deployment remain off.

The [initial evaluation](../evaluation/eval-0034-library-privacy.md#initial-placement) passed for the local preview. This change uses a separate preview preference and loads the controls on loopback only. It received direct review, automated checks and a browser walkthrough. No external action or live data was needed. After review the owner chose a more compact notice and a link on Home only. The [revised run](run-20261220-02-privacy-placement.md) supersedes this placement.
