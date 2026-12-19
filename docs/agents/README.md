# Agent Package

## Purpose
- Keep local reusable agent docs for iterative harness work in one repo-owned package.
- Separate role contracts from flow, operation, and profile docs so workflow variants can compose from the same role set.
- Keep these docs aligned with the shared source package while preserving repo-specific rules in `AGENTS.md` and `docs/policies/`.

## Import Baseline

- The [harness import manifest](harness-import-manifest.json) records the committed source, mapping v10 and per-file baselines for 46 files. The frontend and docs installation includes delivery, design and interaction evaluation, and Harness Improvement. It omits the optional research flow and method.
- The 36 `managed` files include 34 shared harness assets, one public reference and its catalog. The 10 `local` files retain their original detachment baselines. Five use mapping v8. The delivery flow, delivery runner, Orchestrator, execution policy and PRD/feature policy use reviewed local v10 baselines.
- Before refreshing a `managed` file, compare its current bytes with the manifest's `rendered_sha256`; resolve a mismatch before replacing it. Advance its source revision, mapping version and both hashes together only after an accepted refresh.
- For an authorized refresh, read `harness/ADOPTION-GUIDE.md` at the selected ai-assets revision for rename, conflict and retirement procedures.
- During an ordinary refresh, preserve the `local` files and their source and target paths, source revisions, mapping versions and both detachment hashes. Rebase or reattach them only through an explicit ownership decision.
- Keep repository entrance docs, product artifacts and private experience with their existing local owners. Save the manifest only after the selected content, ownership, provenance and links pass validation.

## Roles Package

### Shared Primary Role

- The [Orchestrator](roles/orchestrator.md) selects and coordinates work under [Workflow Governance](../policies/harness/workflow-governance.md). For an approved feature, it applies the [delivery control contract](../policies/harness/execution-loop-governance.md#delivery-control-contract).

### Planning Roles
- The [PRD Normalizer](roles/prd-normalizer.md) turns product inputs into a draft PRD for human review.
- After parent PRD approval, the [Feature Planner](roles/feature-planner.md) proposes loop-sized product and foundation features for a separate boundary review. [Delivery approval sequence](flows/delivery.md#step-by-step-flow)

### Execution Roles
- [spec-agent.md](roles/spec-agent.md): translate one approved feature into an implementation-facing spec
- The [Builder](roles/builder.md) implements the approved feature from its active spec or designated [docs-content writing contract](../policies/harness/execution-loop-governance.md#docs-content-writing-contract).
- [contract-evaluator.md](roles/contract-evaluator.md): evaluate APIs, schemas, generated artifacts, source-of-truth ownership, and integration boundaries
- [design-evaluator.md](roles/design-evaluator.md): evaluate visual and design-surface correctness against sources and spec
- [functional-evaluator.md](roles/functional-evaluator.md): evaluate runtime behavior, state handling, workflows, and regressions
- [ux-heuristic-evaluator.md](roles/ux-heuristic-evaluator.md): evaluate interaction clarity and friction without inventing new scope
- [fix-agent.md](roles/fix-agent.md): apply targeted corrections from approved evaluator findings

Use the execution policy to classify implementation, spec and planning gaps and choose the corresponding in-loop or post-run route. [Execution return model](../policies/harness/execution-loop-governance.md#execution-return-model)

## Flows Package
- The [Delivery Flow](flows/delivery.md) orders planning, human approval, execution handoffs and stop points.

## Operations Package
- The [Delivery Runner](operations/delivery-runner.md) provides the prompts to start or continue one approved feature run.

- [Harness Improvement](operations/harness-improvement.md): configured stage entry and closing, bounded investigation and authorized common export. [Inputs for observation and comparison](operations/harness-improvement.md#investigation-inputs)

## Profiles Package
- [README.md](profiles/README.md): explain reusable execution profiles
- [frontend-product.md](profiles/frontend-product.md): user-facing screen, route, component, and interaction work
- [backend-product.md](profiles/backend-product.md): service, API, job, command, persistence, and message behavior work
- The [fullstack profile](profiles/fullstack-product.md) coordinates coupled surfaces. Use the [required lane fields](../policies/harness/execution-profiles.md#surface-lane-rules) for each declared lane.
- [foundation-contract.md](profiles/foundation-contract.md): contract, invariant, ownership, identity, and generated-output foundation work
- [infra-devtool.md](profiles/infra-devtool.md): infrastructure, tooling, scripts, CI, and local workflow work
- [docs-content.md](profiles/docs-content.md): documentation, content, policy, guide, and information-architecture work

## Experience And Response Assets

- [Operator briefing scaffold](templates/operator-briefing.md): non-persistent continuity responses
- [Local store](templates/harness-local-store.md), [stage record](templates/harness-stage-record.md), [experiment](templates/harness-experiment.md), and [Improvement Record](templates/harness-improvement-record.md): blank scaffolds completed at their private owners when needed
- [Improvement Record schema](schemas/improvement-record.schema.json): metadata shape; semantic evidence and authority review remain separate
- The [public evidence catalog](../evidence/README.md#select-records) includes a reference on choosing UI review conditions. It can help reviewers select a case to inspect within the approved scope.
- Find the configured local store at `docs/evidence/STORE.md`. Preserve its locally excluded records and any existing override.

## Related Local Docs
- [Harness Improvement policy](../policies/harness/harness-improvement.md): private experience and promotion boundaries
- [Improvement Record contract](../policies/harness/improvement-record-contract.md): common knowledge/work identity and exchange
- [Operator context policy](../policies/harness/operator-briefing-and-review-receipts.md): conditional briefings and review receipts
- [Delegation policy](../policies/harness/competence-first-delegation.md): competence, bounded packets and final ownership
- [prd-feature-management.md](../policies/harness/prd-feature-management.md): planning-governance rule for PRDs, features, approval, and traceability
- [execution-loop-governance.md](../policies/harness/execution-loop-governance.md): execution-loop rules, fail classification, routing, and artifact ownership
- [execution-profiles.md](../policies/harness/execution-profiles.md): profile selection, surface-lane, and evaluator routing rules
- [traceability-and-link-hygiene.md](../policies/harness/traceability-and-link-hygiene.md): portable path, link, and source-of-truth reference rules
- [design-evaluation.md](../policies/design/design-evaluation.md): reusable visual evaluation assets
- [interaction-evaluation.md](../policies/experience/interaction-evaluation.md): reusable interaction-quality evaluation assets
- [template-prd.md](../plans/prd/template-prd.md): local PRD template for bounded planning documents
- [template-feature.md](../plans/feature/template-feature.md): local feature template for product and foundation features
- [template-spec.md](../plans/spec/template-spec.md): local spec template for one approved execution target
- [template-run.md](../plans/run/template-run.md): local run template for one active execution pass
- [template-evaluation.md](../plans/evaluation/template-evaluation.md): local evaluator report template
- [template-fix-log.md](../plans/fix/template-fix-log.md): local fix-log template
- [template-heuristic-backlog.md](../plans/heuristic/template-heuristic-backlog.md): local heuristic backlog template

## Planning Artifact Placement
- Store bounded PRD instances under `docs/plans/prd/`.
- Store loop-sized feature instances under `docs/plans/feature/`.
- Store implementation-facing spec instances under `docs/plans/spec/`.
- Store run records under `docs/plans/run/`.
- Store evaluator reports under `docs/plans/evaluation/`.
- Store fix logs under `docs/plans/fix/`.
- Store heuristic backlog records under `docs/plans/heuristic/`.
- Keep the rules for those artifacts in `docs/policies/harness/prd-feature-management.md` instead of repeating them in folder README files.

## Workflow Variation
- Use the delivery flow as the default sequence for this repository’s planning and approved-feature work.
- This repo may use smaller or larger workflows from the same role set depending on product scope, stack shape, and approval needs.
- When the workflow expands, keep the role contracts stable and add profiles, lanes, or flow docs through composition rather than rewriting every role.

## Local Invocation
- Initialize one execution pass from the approved feature document and the runner guide.
- Treat the runner guide as the ordered prompt source for the current execution pass instead of generating runtime scaffolding files automatically.

## Packaging Rule
- Treat `docs/agents/` as this repo's installed copy for stable roles, flows, operations, and profiles.
- For an authorized promotion of stable improvements reusable beyond this repository, follow the [common export procedure](operations/harness-improvement.md#export-common-experience). In ai-assets, portable roles, flows, operations, profiles, templates and workflow governance belong under `harness/`. Shared delegation and review policies belong under `policies/`.
- Keep repo-specific operating rules in `AGENTS.md` or `docs/policies/`; do not hide them inside reusable role definitions.
