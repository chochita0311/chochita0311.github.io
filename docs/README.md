# Docs Map

This directory holds the repository's durable policy docs and active planning artifacts.

## Start Here
- Start with `README.md` for project overview and local usage.
- Use `AGENTS.md` for repo-local operational rules and source-of-truth routing.
- Use this file when you need to find the owning doc layer quickly.

## What Lives Here

- `docs/agents/`: installed agent package, split into roles, flows, operations, and execution profiles
- `docs/policies/`: durable rules, definitions, contracts, guides, and governance docs
- `docs/plans/`: active or historical planning tracks, execution plans, and refactoring work
- [Public evidence catalog](evidence/README.md) lists imported references for reviewers. Private experience records in the same directory remain excluded from Git.

## Package Guide

- `docs/agents/roles/`: general-purpose harness role docs for planning, spec, build, evaluation, and fix loops
- `docs/agents/flows/`: sequence and baton-flow docs that compose roles into workflows
- `docs/agents/operations/`: run-start and run-continuation invocation docs
- `docs/agents/profiles/`: execution-profile presets for frontend, backend, fullstack, contract, infrastructure, and docs/content work
- `docs/agents/templates/`: reusable operator and private-experience scaffolds
- `docs/agents/schemas/`: Improvement Record metadata schema
- `docs/policies/project/`: project/runtime policy, architecture, and workflow rules
- `docs/policies/project/architecture.md`: runtime file ownership, including the generated `sitemap.xml` and the separately maintained `robots.txt`
- For project-wide development and verification, see the [developer guide](policies/project/developer-guide.md).
- [Sitemap operations](policies/project/sitemap-operations.md#배포와-제출) covers deployment, submission and Google indexing checks. The [December 9 verification](policies/project/sitemap-operations.md#2026-12-09-검증-기록) records the observed rollout and reporting results.
- `docs/policies/archive/`: archive-domain workflow, contracts, search rules, and rendering rules
- Use the [note maintenance workflow](policies/archive/note/note-maintenance-workflow.md) to add, revise, import or move a note and verify the generated files.
- For Korean and English Technology notes, the writing standard covers chapter scope and length, titles and summaries, engineering depth, and how to preserve original sections in Contents during revision. [Technical Note Writing Standard](policies/archive/note/technical-note-writing-standard.md)
- The [note data contract](policies/archive/note/note-data-contract.md) defines frontmatter, numeric IDs and generated records. The [Markdown rendering rules](policies/archive/note/markdown-rendering.md) explain which headings enter Contents and how the reader displays links, tables and code.
- [Archive search contract](policies/archive/note/archive-search-contract.md) covers indexed fields, eligible terms, ranking and filter links.
- [Workflow Governance](policies/harness/workflow-governance.md) defines how to select and switch flows, check authority and account for resource use.
- `docs/policies/harness/execution-loop-governance.md`: delivery control, failure and return routing, and execution artifact ownership
- `docs/policies/harness/execution-profiles.md`: profile selection, surface-lane, and evaluator routing rules
- `docs/policies/harness/traceability-and-link-hygiene.md`: portable path, link, and source-of-truth reference rules
- `docs/policies/design/`: durable design rules, reusable design-evaluation assets, and design-document governance
- `docs/policies/experience/`: reusable interaction-quality evaluation assets
- `docs/policies/system/`: cross-cutting shared system policy such as icon governance
- `docs/policies/harness/prd-feature-management.md`: durable planning-governance rule for PRD and feature traceability
- `docs/plans/prd/`: bounded PRD documents and PRD template
- The Design archive response-time plan records the original GitHub Pages timings and proposed targets by page. The evaluation reports public mobile-emulated first visits for Design home, Switch and Accordion, alongside local comparisons, search behavior, usability and release compatibility. [PRD-0011](plans/prd/prd-0011-design-archive-response-time.md) · [Performance and usability results](plans/evaluation/eval-0032-functional-design-entry-loading.md)
- `docs/plans/feature/`: loop-sized feature documents and feature template
- `docs/plans/spec/`: implementation-facing spec documents and spec template
- `docs/plans/run/`: active run records and run template
- `docs/plans/evaluation/`: evaluator reports for active or historical execution loops
- `docs/plans/fix/`: fix logs tied to evaluator findings
- `docs/plans/heuristic/`: heuristic suggestion backlog records
- `docs/plans/project/`: project direction and roadmap planning
- The [Technology depth review](plans/project/technical-note-depth-review.md) records the decisions for all 78 chapters, the comparison with the original notes, the Contents repairs and verification of the engineering examples. The [earlier editorial review](plans/project/technical-note-editorial-review.md) preserves the title, summary and search findings for the original 67 notes.
- `docs/plans/design/`: design sequencing, open decisions, and implementation history. [Current design work](plans/design/design-plan.md#current-work)
- [Design constitution](policies/design/design-constitution.md) and [Design library runtime](policies/project/architecture.md#design-collection-runtime) define the shared appearance and the working catalog.
- [Library Pair adoption](plans/design/design-plan.md#library-pair-adoption) records the December rollout. The [October constellation study](plans/design/design-collection-session-summary.md) preserves the earlier canvas decisions and tests.
- `docs/plans/refactoring/`: refactor tracks, inventories, and implementation plans

## Navigation Shortcuts

- [Harness import baseline](agents/README.md#import-baseline): accepted source provenance, file ownership, and refresh rules.
- [Harness Improvement](agents/operations/harness-improvement.md): stage entry/closing, local store setup, and authorized common export; discover the local binding at `docs/evidence/STORE.md`.
- [Improvement Record contract](policies/harness/improvement-record-contract.md): knowledge/work identity and exchange boundaries.
- [Operator context](policies/harness/operator-briefing-and-review-receipts.md) and [delegation policy](policies/harness/competence-first-delegation.md): conditional continuity and worker routing.

- Use `docs/agents/` when you are refining reusable agent packages and execution docs.
- Follow the [Delivery Flow](agents/flows/delivery.md) for planning and approval. Use the [Delivery Runner](agents/operations/delivery-runner.md) to start or continue an approved feature run.
- Use `docs/policies/` when you need source-of-truth rules.
- Use `docs/policies/harness/prd-feature-management.md` when you need the operating rules for PRD and feature traceability.
- Use `docs/policies/harness/execution-loop-governance.md` when you need execution-loop routing, fail classification, heuristic handling, or the explicit return model for local fix, return-to-spec, return-to-planning, and re-entry.
- Use `docs/policies/harness/execution-profiles.md` when you need to choose execution profile, surface lanes, or evaluator routing.
- Use `docs/policies/harness/traceability-and-link-hygiene.md` when planning or execution artifacts need portable links, source/generated ownership, or stale-reference checks.
- Use `docs/policies/experience/interaction-evaluation.md` when you need reusable rules for transition stability, navigation continuity, or interaction-quality review.
- Use `docs/plans/prd/` for upper-boundary planning documents.
- Use `docs/plans/feature/` for loop-sized execution targets.
- Use `docs/plans/spec/` for implementation-facing specs derived from approved features.
- Use `docs/plans/run/` for active run records tied to one execution pass.
- Use `docs/plans/evaluation/`, `docs/plans/fix/`, and `docs/plans/heuristic/` for execution trace artifacts.
- Use `docs/plans/` when you need active work context, sequencing, or historical implementation tracks.
