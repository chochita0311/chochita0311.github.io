# Improvement Evidence

This catalog lists the public Improvement Records selected from ai-assets for this repository. [Select a record](#select-records) by subject or question. Each record preserves the source's observations, limits and work history. The installed policies and roles own the rules that govern a review.

## Ownership And Placement

| Responsible source owner | Installed record location |
|---|---|
| Harness role, flow, operation, workflow policy, profile or template | `docs/evidence/harness/<component>/<record>.md` |
| Runtime adapter, shared instruction or prompt preset | `docs/evidence/agents/<component>/<record>.md` |
| Common baseline, delegation or review policy | `docs/evidence/policies/<component>/<record>.md` |
| Skill, skill resource or shared skill maintenance | `docs/evidence/skills/<component>/<record>.md` |

The owner of the improvement question determines the location. A record can cover several subjects. Its original subject keys and fingerprints identify the source material. They do not establish what ran here or what caused the result.

All four domains share one ID space, [record contract](../policies/harness/improvement-record-contract.md#public-record-placement), [metadata schema](../agents/schemas/improvement-record.schema.json) and [template](../agents/templates/harness-improvement-record.md). The catalog has no independent work state. When matching an ID or looking for contrary evidence, check the actual source collection across all four domains. This selection covers only the records listed below.

## Select Records

Read the record's applicability, exclusions, readiness, supporting and contrary evidence, and separate work, knowledge and adoption states. A planned check or synthetic example alone cannot establish success. Distinguish a new judgment on saved output from a new execution.

| Record | Subjects | Title |
|---|---|---|
| [ir-ui-choosing-review-conditions](policies/design-evaluation/choosing-review-conditions.md) | Design Evaluation, Interaction Evaluation, both reviewer roles and `skills/screen-alignment` | First inspection choices, region width, value ownership, same-count corrections and blocked input replay |

The related records `ir-ui-state-transition-contracts` and `ir-ui-requested-control-rendering` are outside this selection. Their evidence and the cited `screen-alignment` skill package are unavailable in this import.

## Maintain And Exchange

Use [Maintain Improvement Records](../agents/operations/harness-improvement.md#maintain-improvement-records) and the [feedback procedure](../policies/harness/improvement-record-contract.md#feedback-and-revision) to relate later observations to the revision used. Keep resolved work and its evidence at the owning record. Preserve the original source snapshot here. Keep local decisions, outcomes, original private evidence and private-to-public associations with their authorized owners.

Follow the [import](../agents/operations/harness-improvement.md#import-improvement-records) and [export](../agents/operations/harness-improvement.md#export-common-experience) procedures. Selection alone assigns no work, adopts no rule and installs no subject asset. Public writes require disclosure review. Source updates alone establish neither installation nor use.

For authorized import or refresh only, consult the **SOURCE-ONLY** Harness Adoption Guide (current export mapping v10) in the actual selected shared-source snapshot. Ordinary use requires no copy of the guide. Import exactly the selected records and their rows, retain both source and rendered fingerprints, and omit the catalog when no records are selected.
