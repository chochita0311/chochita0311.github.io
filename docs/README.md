# Docs Map

Use this map to find the document that owns a decision, procedure or result.

## Start Here

- [README](../README.md) introduces the library and explains how to [run it locally](../README.md#run-locally).
- [Repository instructions](../AGENTS.md) cover working rules and where to document changes.
- For current behavior, start with the [project policy](policies/project/policy.md), [architecture](policies/project/architecture.md) or [developer guide](policies/project/developer-guide.md). For planned work, start with the [roadmap](plans/project/roadmap.md).

## What Lives Here

| Reader’s question | Where to look |
| --- | --- |
| Which rule or procedure applies today? | [Policies](policies/) own project rules, contracts, reusable checks and operating guides. |
| What is proposed, approved or still open? | [Plans](plans/) record scope, sequencing and decisions. Check the status of the specific feature and the latest dated entry. |
| What happened in a particular release or review? | [Execution records](#execution-and-history) preserve conditions, outcomes and limits. Older routes, screenshots, counts and targets describe their recorded versions. Links to generated files in historical records resolve locally after a [build](../README.md#run-locally) if the route still exists. |
| How do I run or maintain a workflow? | The [agent package](agents/README.md) maps roles, flows, operations, profiles, templates and schemas. The [public evidence catalog](evidence/README.md) lists imported references for reviewers. Private experience in that directory stays outside Git. |

## Package Guide

### Current project guidance

| Task | Owning documents |
| --- | --- |
| Find runtime owners and check a change | [Entry pages and generated data](policies/project/architecture.md#runtime-entry-shells) · [JavaScript](policies/project/architecture.md#javascript-ownership) · [CSS](policies/project/architecture.md#css-ownership) · [Verification](policies/project/developer-guide.md#verification) |
| Check analytics or a missing count | [Consent and collection](policies/project/developer-guide.md#published-analytics) · [Public totals and route checks](policies/project/developer-guide.md#analytics-totals) · [Counter placement](policies/design/design-constitution.md#visitor-and-note-view-totals) |
| Add, revise, import or move a note | [Maintenance workflow](policies/archive/note/note-maintenance-workflow.md) · [Frontmatter, numeric IDs, URLs and generated records](policies/archive/note/note-data-contract.md) |
| Write or review a Technology chapter in Korean or English | [Writing standard](policies/archive/note/technical-note-writing-standard.md) covers scope, length, titles, summaries, engineering depth and preserving original sections in Contents. |
| Check reading or search behavior | [Markdown rendering](policies/archive/note/markdown-rendering.md) covers Contents, links, tables and code. [Search contract](policies/archive/note/archive-search-contract.md) covers fields, eligible terms, ranking and filter links. |
| Build and release the library | [Local preview](../README.md#run-locally) · [Pages build, cutover and recovery](policies/project/developer-guide.md#github-pages) · [Note build plan](plans/refactoring/note-build-plan.md) |
| Publish and diagnose the sitemap | [File ownership](policies/project/architecture.md#generated-runtime-data) distinguishes generated XML from manually maintained `robots.txt`. [Inclusion and dates](policies/archive/note/note-maintenance-workflow.md#generated-outputs) · [Deployment, submission and indexing checks](policies/project/sitemap-operations.md) |
| Maintain the site's appearance or catalog | [Creative brief](../DESIGN.md) · [Design constitution](policies/design/design-constitution.md) · [Document governance](policies/design/design-document-governance.md) · [Icon policy](policies/system/icon.md) · [Design library runtime](policies/project/architecture.md#design-collection-runtime) |
| Review a screen or interaction | [Design evaluation](policies/design/design-evaluation.md) · [Interaction quality, transitions and navigation continuity](policies/experience/interaction-evaluation.md) |

### Planning and open work

- [Project roadmap](plans/project/roadmap.md) and [current design work](plans/design/design-plan.md#current-work) identify priorities, deferred work and open decisions. The [About plan](plans/design/about-profile-plan.md) distinguishes the delivered profile from the original proposal.
- [PRDs](plans/prd/) define product boundaries. [Features](plans/feature/) describe individual execution targets and [specs](plans/spec/) describe implementation contracts for approved features. Each directory includes a template. Check [PRD and feature governance](policies/harness/prd-feature-management.md) for approval and traceability.
- [Refactoring plans and inventories](plans/refactoring/) record scope and validation gates for individual changes.

### Execution and history

Some older plans and records link directly to generated HTML, indexes or the sitemap. These files are absent from a fresh checkout. [Build the site locally](../README.md#run-locally) to follow those paths for the checked-out revision. Use the revision named in a record when reproducing a historical result.

- [Runs](plans/run/) track active and completed passes. [Evaluations](plans/evaluation/) record findings, [fix logs](plans/fix/) track corrections and [heuristic backlogs](plans/heuristic/) collect suggestions. The `template-*` files are blank starting points. [Refactoring logs](plans/refactoring/logs/) record checks against specific baselines.
- [Visitor and note view decisions](plans/prd/prd-0012-site-visitors-and-note-views.md) link to the reading rules and placement choices. Check [GA4 collection](plans/evaluation/eval-0035-ga4-live.md), [counter layout](plans/evaluation/eval-0037-analytics-totals.md) and [scheduled reporting](plans/evaluation/eval-0036-analytics-api.md) separately.
- Local verification of [Notes search](plans/refactoring/notes-search-plan.md) and [site loading](plans/refactoring/site-loading-plan.md) finished on December 19, 2026. See the [search comparison](plans/refactoring/logs/2026-12-19_notes-search-merge-check.md) for first and repeated queries and the [site loading comparison](plans/refactoring/logs/2026-12-19_site-loading-merge-check.md) for stylesheet loading, the two rejected experiments and the documentation review.
- [Sitemap verification](plans/project/sitemap-verification.md) records the December 9 submission, internal link checks and About deployment, followed by the [December 19 deployment check](plans/project/sitemap-verification.md#december-19-2026-notes-and-stylesheet-deployment) and subsequent releases, including the December 27 checks for [Notes and Home](plans/project/sitemap-verification.md#december-27-2026-notes-and-home-loading-deployment), [AI Engineering articles](plans/project/sitemap-verification.md#december-27-2026-ai-engineering-articles) and [the first harness article](plans/project/sitemap-verification.md#december-27-2026-first-harness-article).
  - The [December 28 check](plans/project/sitemap-verification.md#december-28-2026-design-tokens-article) covers the design tokens article.
  - The [December 29 check](plans/project/sitemap-verification.md#december-29-2026-storage-and-data-compression) covers Storage and the data compression article.
  - The [December 30 check](plans/project/sitemap-verification.md#december-30-2026-web-hosting-article) covers the web hosting article and the site built by GitHub Actions.

  The [roadmap](plans/project/roadmap.md#near-term-priorities) tracks the Search Console follow-up.
- April planning and delivery records cover the [view toggle](plans/prd/prd-0001-archive-grid-view-replacement.md), [discovery and search](plans/prd/prd-0002-archive-discovery-and-navigation-refinement.md), [landing and spacing](plans/prd/prd-0005-landing-entry-and-wide-screen-content-spacing.md) and [typography and navigation](plans/prd/prd-0009-public-surface-typography-and-navigation-polish.md). The [archive density](plans/prd/prd-0003-archive-list-density-and-footer-separator-cleanup.md) and [control placement](plans/prd/prd-0004-archive-navigation-and-label-polish.md) proposals link to drafts with no recorded completion.
- The [April reader utility work](plans/prd/prd-0007-note-detail-utility-and-reading-polish.md#continuity-notes) closed in its PRD. Earlier refactoring records cover the [icon inventory](plans/refactoring/icon-control-plan.md), [runtime and documentation boundaries](plans/refactoring/runtime-boundary-and-package-docs-plan.md) and [unused JavaScript cleanup](plans/refactoring/unused-js-symbol-cleanup-plan.md).
- [Technology depth review](plans/project/technical-note-depth-review.md) covers 78 chapters, original notes, Contents repairs and engineering examples. The [earlier editorial review](plans/project/technical-note-editorial-review.md) covers titles, summaries and search for the original 67 notes.
- [Notes and Home loading](plans/design/design-plan.md#december-27-notes-and-home-loading) records the December 2026 transition decisions, local comparisons and remaining limits. [Current motion rules](policies/design/design-constitution.md#motion) · [Repeat the checks](policies/project/developer-guide.md#verification)
- [Library Pair adoption](plans/design/design-plan.md#library-pair-adoption) records the December rollout. The [October constellation study](plans/design/design-collection-session-summary.md) preserves the earlier canvas decisions and tests.
- [Design response-time PRD](plans/prd/prd-0011-design-archive-response-time.md) records the original Pages timings and proposed targets. The [evaluation](plans/evaluation/eval-0032-functional-design-entry-loading.md) reports mobile-emulated first visits to Design home, Switch and Accordion, local comparisons, search, usability and release compatibility. The [feature](plans/feature/feat-0032-design-entry-and-specimen-loading.md) records the owner review status.

## Navigation Shortcuts

| Workflow task | Reference |
| --- | --- |
| Select or switch a flow, check authority or account for resources | [Workflow governance](policies/harness/workflow-governance.md) · [Orchestrator](agents/roles/orchestrator.md) |
| Plan, approve or run a feature | Follow the [delivery flow](agents/flows/delivery.md) for planning and approval. Use the [delivery runner](agents/operations/delivery-runner.md) to start or resume an approved feature run. |
| Choose a frontend, backend, fullstack, contract, infrastructure or docs profile | [Profile set](agents/profiles/README.md) · [Surface lanes and evaluator routing](policies/harness/execution-profiles.md) |
| Locate execution artifacts, classify failures or handle suggestions | [Execution loop](policies/harness/execution-loop-governance.md) · [Local fixes, returns to spec or planning and re-entry](policies/harness/execution-loop-governance.md#execution-return-model) |
| Check portable links, stale references and source or generated ownership | [Traceability and link hygiene](policies/harness/traceability-and-link-hygiene.md) |
| Maintain reusable roles, workflows or templates | [Agent package](agents/README.md) · [Import baseline, ownership and refresh rules](agents/README.md#import-baseline) |
| Handle stage entry, closing or authorized common export | [Harness Improvement](agents/operations/harness-improvement.md) covers local setup and the private binding at `docs/evidence/STORE.md`. [Record identity and exchange](policies/harness/improvement-record-contract.md) · [Metadata schema](agents/schemas/improvement-record.schema.json) |
| Check when to brief an operator or delegate work | [Operator context](policies/harness/operator-briefing-and-review-receipts.md) · [Delegation policy](policies/harness/competence-first-delegation.md) |
