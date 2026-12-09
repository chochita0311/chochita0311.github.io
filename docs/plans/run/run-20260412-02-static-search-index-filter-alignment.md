# Run: Static Search Index Filter Alignment

## Metadata

- ID: `run-20260412-02`
- Status: `passed`
- Feature: [feat-0004-static-search-index-foundation.md](../feature/feat-0004-static-search-index-foundation.md)
- Parent PRD: [prd-0002-archive-discovery-and-navigation-refinement.md](../prd/prd-0002-archive-discovery-and-navigation-refinement.md)
- Active Spec: [spec-0004-static-search-index-foundation.md](../spec/spec-0004-static-search-index-foundation.md)
- Created: `2026-04-12`
- Updated: `2026-04-12`

## Goal

- Realign the passed search-index foundation with the newly approved archive-search contract filtering rules.

## Selected Loop

- Feature type: `foundation`
- Evaluator set:
  - `functional`
- Current phase: `passed`

## Invocation Context

- Golden sources:
  - [generate-archives-index.mjs](../../../scripts/generate-archives-index.mjs)
- Relevant policies:
  - [note-data-contract.md](../../policies/archive/note/note-data-contract.md)
  - [archive-search-contract.md](../../policies/archive/note/archive-search-contract.md)
  - [architecture.md](../../policies/project/architecture.md)
- Optional skills or tools expected:
  - none

## Current Artifacts

- Spec: [spec-0004-static-search-index-foundation.md](../spec/spec-0004-static-search-index-foundation.md)
- Design evaluation:
- Functional evaluation: [eval-0004-functional-static-search-index-filter-alignment.md](../evaluation/eval-0004-functional-static-search-index-filter-alignment.md)
- UX heuristic evaluation:
- Fix log:
- Heuristic backlog:

## Current Route

- Next role: `none`
- Current blocker classification:
- In-run route: `completed`
- Post-run recommendation for human review:
  - accept corrected `feat-0004` filtering alignment as passed

## Attempts

The attempt label below is the one recorded in this run. The corresponding spec and evaluation use Attempt 2. [Corrective evaluation](../evaluation/eval-0004-functional-static-search-index-filter-alignment.md#metadata)

- Attempt 1:
  - status: `passed`
  - outcome:
    - generator filtering now excludes numeric-only tokens, one-character tokens, and a small English stopword set while preserving short tag tokens
  - notes:
    - rebuilt generated assets and verified the search-index contract against the archive-search owner doc

## Human Review Outcome

- Decision:
  - accepted
- Returned layer if any:
  - none
- Follow-up run:
  - none

## Continuity Notes

- `2026-04-12`: corrective run passed after the archive-search contract introduced explicit token filtering rules that were not present in the earlier feat-0004 pass
- `2026-04-12`: final human review accepted feat-0004 as complete
