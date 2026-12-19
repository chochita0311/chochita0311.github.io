# Notes search lookup and ranking

The [December 19 comparison](logs/2026-12-19_notes-search-merge-check.md) records the completed local checks. The [site loading plan](site-loading-plan.md) follows up on the three separate performance candidates.

## Purpose

Execution prompt for this follow-up to the [archive JavaScript split](archive-js-structure-plan.md)

> Measure first and repeated searches separately. Reduce repeated work on the existing Notes index. Make it possible to change how a word finds note IDs without editing relevance rules. Compare both versions through the same entry points and reject any change to results, presentation, navigation, request timing rules or recovery.

## Refactor Type

Structural, with a performance goal and strict behavioral parity. The baseline is the clean local `master` at `67755df160101b3561cc6b62c5b7696044072700`.

## Scope

The [Notes search controller](../../../assets/js/note/search.js), its checks and its documented ownership. The baseline builds 12,736 word and ID-list pairs on each eligible search across 99 notes. Only matching words need their ID lists. The [search contract](../../policies/archive/note/archive-search-contract.md) governs the results.

## Non-Goals

Keep HTML, CSS, generated data and URLs, script order, dependency versions, browse order and index fetch policy unchanged. Exclude reader and Design redesign, new search fields, prefetching, workers and changes to the input delay.

## Invariants

- Keep both classic script names, the controller interface, composition handling, the 250 ms delay, Enter and clearing. Keep the eligibility check before loading and the loaded tokenizer's decision afterwards.
- Preserve normalization, filter defaults, distinct tokens in input order, substring union, exact one-character tags, scoped order on ties and exact stored tag filtering after ranking. Keep the original note objects and highlight tokens.
- Keep the shared in-flight request, stale-result suppression, failure and retry paths, status messages, tag options, page reset, history, reader return and focus. Do not persist search data.

## Planned Work

### Step 1 — Characterize the existing search

- **Goal** — Establish the contract and separate index transfer, enumeration and list updates.
- **Why this grouping** — The current corpus has no one-character tags. It cannot exercise all ranking branches on its own.
- **Guardrails** — Run the same fixtures against the original script first. Keep timing separate from correctness assertions.
- **Targets** — `scripts/check-note-search.mjs`, the shipped indexes and local Archive and Notes entrances.
- **Validation** — Check ranking, ties, scope, short tags, tokenizer replacement, errors and superseded work. Compare key enumeration alternatives on the same data.
- **Exit gate** — The baseline passes the characterization checks and measurements identify avoidable work.

### Step 2 — Separate lookup from relevance

- **Goal** — Reuse the vocabulary of one loaded dictionary and keep relevance decisions independent of the lookup strategy.
- **Why this grouping** — The dictionary is stable across queries. Scope, tags, query text and ordering can change each time.
- **Guardrails** — Keep one vocabulary per controller. Refresh it before looking up words in a replacement dictionary. Never reuse results or introduce another asynchronous boundary.
- **Targets** — `assets/js/note/search.js` and the [runtime ownership guide](../../policies/project/architecture.md#javascript-ownership).
- **Validation** — Compare ordered IDs, tokens and effects against the pinned script. Exercise direct entry, query edits, scope, reader navigation, failed loads and recovery. Compare repeated local searches in alternating order.
- **Exit gate** — Lookup and ranking can be inspected separately, parity checks agree, and repeated search work decreases without shifting the cost to ordinary browsing.

## Validation Gates

Run syntax checks, `npm run lint`, the search check, related site checks and `git diff --check`. Freeze the uncommitted candidate by path, mode and content before independent review. Compare configuration, dependencies, generated outputs, callers, reads, writes, failures and terminal consumers against the baseline. Recheck any repairs from both the original and reviewed snapshots.

Plan one characterization pass, paired runtime checks and a fresh review of the shared search paths. Reassess if a discrepancy or noisy result could change the decision. Reserve time for repairs, verification and cleanup. No task deadline was specified. Record gaps and the scoped verdict in the [parity check](logs/2026-12-19_notes-search-merge-check.md).

## Intentional Deltas

Only internal work and temporary memory use change. No intended change to observable behavior.

## Risks / Open Questions

The loader installs a complete JSON dictionary. In-place additions or deletions would need invalidation if that contract changes. Local script and DOM timings cannot establish network speed or field interaction latency.

## Exit Goal

A bounded search implementation, a repeatable behavior check and an auditable comparison that distinguishes first use, repeated work and what reaches the screen.
