# run-20261220-02 · Home Privacy link and compact notice

[FEAT-0034](../feature/feat-0034-library-privacy.md) · [PRD-0012](../prd/prd-0012-site-visitors-and-note-views.md) · [SPEC-0013](../spec/spec-0013-library-privacy.md)

The owner reviewed the revised placement and notice after [the first pass](run-20261220-01-library-privacy.md). The revised placement supersedes that pass's footer checks. Retain the first-visit prompt, the 180-day choice and the loopback limit. Leave live collection and account settings untouched.

Attempt 1 uses the existing local changes on `1d7d21b6`. One frontend lane, `frontend-product`, with design, functional, UX heuristic and contract checks. No separate resource limit.

The [local review](../evaluation/eval-0034-library-privacy.md#home-link-and-compact-notice) passed. The Home link no longer needs to follow reader transitions. Both answers, including a choice made from a direct article, leave all other page endings unchanged. Automated checks and a browser walkthrough covered the changed behavior. No release or Google account operation took place.
