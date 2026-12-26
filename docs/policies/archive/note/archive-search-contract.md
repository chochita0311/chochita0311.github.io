# Archive Search Contract

## Purpose

- Define durable rules for building and maintaining the static archive search index.
- Keep search-token behavior, filtering rules, and ownership out of feature-local docs.
- Give future search UI work one stable contract for what the generated search index contains.

## Ownership

- This document owns search-index tokenization and filtering rules for note search.
- Use [note-data-contract.md](./note-data-contract.md) for note metadata ownership and generated artifact presence.
- Use [architecture.md](../../project/architecture.md) for runtime placement and regeneration flow.

## Runtime Artifact

- Search index file:
  - `assets/generated/archives-search-index.json`
- Generator:
  - `scripts/generate-archives-index.mjs`
- Ownership:
  - generated only
  - not hand-edited
  - derived from Markdown source under `NOTES/`

## Searchable Sources

- Index these fields:
  - note `title`
  - note `tags`
  - Markdown `body`
- Do not rely on runtime Markdown fetch-and-scan for archive search.
- Keep browse metadata in `archives-index.json` and reverse lookup terms in `archives-search-index.json`.
- The listing summary is displayed from browse metadata. The generator also strips inline code and fenced examples from the body before indexing it. To check a visible identifier, normalize and tokenize the query first. For `event-streaming`, look in the search index’s `terms` map for tokens containing `event` or `streaming` and check their note IDs. For a single character, check for an eligible whole tag as described under [runtime matching](#runtime-matching).

## Identity Rule

- Reverse-index matches must resolve directly to numeric source note `id` values.
- Do not introduce a parallel search-only note identifier.

## Normalization Rules

- Normalize text with `NFKC`.
- Lowercase English text before token extraction.
- Reduce Markdown body content to plain searchable text before tokenization.
- Tokenize by exact basic units using English letters, numbers, and Hangul text.

## Token Inclusion Rules

- Include Hangul tokens.
- Include English alphanumeric tokens.
- Include tokens derived from `title`, `tags`, and body text.
- Keep tags indexed even when the same value would otherwise be filtered for short length.

## Runtime Matching

- Once the controls are bound, typing schedules a search after 250ms without another edit. Enter commits immediately outside an active composition. This input delay is separate from the [500ms placeholder threshold](../../design/design-constitution.md#motion). A new search can incur both delays. Editing an already pending list keeps its original wait.
- Starting a search from an archive-wide tag clears that shortcut even when the browse index is pending. A tag selected within results narrows the current query. If the user pages through old results during the 250ms input delay, commit the pending input on page one. View and page-size changes also honor the pending input.
- Honor edits made before the search controller starts, including a cleared query. Reselecting the mounted, idle first page with matching scope, tag, query and existing cards cancels uncommitted input and restores its query. Other selections follow normal navigation. If the search script is unavailable, offer a full reload of the search URL and keep unrelated static rows hidden.
- Before caching, check that the token dictionary maps terms to arrays of integer IDs. Use the built-in pattern and filters when omitted. Reject a pattern that cannot compile or a non-array English stopword list. A rejected response releases the list and offers the same retry as an unavailable search index.
- Store whole tokens once. At query time, match literal substrings of at least two characters anywhere in an indexed token, including Hangul. Eligible words in a multi-word query contribute a union of note IDs. Within the current scope, rank candidates by a whole-title match, then the full query within a title, an eligible term within a title, a matching tag and finally the remaining body matches. Preserve archive order for equally relevant notes.
- A single-character query can match a whole tag after NFKC normalization and lowercasing. Numeric-only input and the English stopwords below stay excluded. Keyword ranking uses the normalized tag text. Tag filters and their URLs use the exact stored tag value.
- Input with no eligible token shows a typing or word-choice hint. A valid query with no matches shows the query and recovery actions. Clearing search preserves the active scope and tag. A failed index load ends the [list wait](../../design/design-constitution.md#motion) and offers a retry with the same query, scope, tag and view.
- A collection link on a result narrows the current query and carries its tag and view. The scope link above a search leaves the query and carries the tag and view back to that category or collection. Each link encodes its destination in its URL so a direct visit reproduces the same state.

## Token Exclusion Rules

- Exclude numeric-only tokens.
- Exclude one-character tokens by default.
- Exclude obvious Markdown syntax residue when body text is reduced.
- Exclude a small English stopword set to reduce low-signal matches.

## Default English Stopwords

- The default stopword set should stay intentionally small and predictable.
- Recommended baseline:
  - `a`
  - `an`
  - `and`
  - `as`
  - `at`
  - `by`
  - `for`
  - `from`
  - `in`
  - `is`
  - `of`
  - `on`
  - `or`
  - `the`
  - `this`
  - `to`
  - `with`

## Korean Token Rule

- Keep Korean token handling simple.
- Do not introduce aggressive Korean stopword removal unless a later approved plan proves it is necessary.
- Do not introduce morphological expansion, stemming, or synonym logic by default.

## Determinism Rule

- The same source Markdown set should generate the same token set and note-ID mapping.
- Search-index output must stay stable enough for downstream runtime code and debugging.

## File Size Guidance

- Prefer reducing low-signal tokens over removing meaningful searchable fields.
- If the generated file becomes too large for practical static use, tighten token filtering before dropping major source fields such as body text.

## Future Scaling Note

- The default contract uses one generated search-index file.
- If search-index size later becomes too large for practical static loading, prefer token-based sharding before category-only sharding.
- Recommended direction:
  - split by token range or script group
  - keep scope filtering as a separate runtime step using archive metadata
- This preserves global search behavior while still allowing category or collection scoping after candidate note IDs are resolved.

## Change Control

- If a feature wants to change search token behavior, stopword rules, or match semantics, update this policy first.
- Do not silently change search quality by adjusting the generator alone.
