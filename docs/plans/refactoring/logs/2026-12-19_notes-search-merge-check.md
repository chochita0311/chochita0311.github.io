# Notes search parity and local response time

## Merge Assessment

**Behavioral parity preserved for the [Notes search plan](../notes-search-plan.md) against the pinned baseline.** The strict audit found no outstanding change to the site's search contract or presentation. A diagnostic difference on malformed input was repaired and rechecked. Merge and deployment were outside this review.

## Scope

The baseline was clean `master` at `67755df160101b3561cc6b62c5b7696044072700`. The search comparison covered 19,578 paths before this report and the later site loading changes. Its manifest SHA-256 is `b95859a33537ceb4c956276073a178b757608204f3fe35cee4c602f95eb31af1`. The manifest identifies that intermediate working tree. To compute it for a snapshot, sort the tracked and nonignored untracked paths by Git path bytes. Concatenate the Git file mode, a space, the lowercase SHA-256 of the file bytes, a space, the path and a NUL for each file. No paths were removed. The final [search script](../../../../assets/js/note/search.js) has SHA-256 `3e46c079831b5f2d3610e631db5c5966a2410051d8958f097e88e7bc961f8199`.

Both sides used macOS 26.7.3, Node 24.15.0, npm 11.12.1, the same installed packages, lockfile (Git blob `824ac80dfeaf97249d76e061d9299132aeb1e39d`), lint configuration (tree `c5d418ee7f8acc7df14a5d18fa8ef126c7d7696d`) and generated indexes (tree `aa3a0d61966c01d069026991f0494cdac2ec3f7f`). The baseline [repository rules](../../../../AGENTS.md) and [search contract](../../../policies/archive/note/archive-search-contract.md) apply to both, with Git blobs `c978c90d1979bbe03d160fc3dc8a89a2ce869203` and `53bca9b204e2554c4b61e3c20abeacaff5cc7a97`. The architecture and developer guide edits describe the implementation and checks.

## Changed Surface

Only `assets/js/note/search.js` changed at runtime. Added the [search check](../../../../scripts/check-note-search.mjs) and plan, and updated the documentation map, architecture and developer guide. The reviewed diff contained no other changes. No data, HTML, CSS, script URL, build, package or configuration changes were needed.

## Validation Run

- On December 19, 2026, both scripts passed `node --check`. The new test passed against both search versions. The final tree passed `npm run lint`, all eight `scripts/check-*.mjs` commands and `git diff --check`. This covered 110 published Notes shells, 99 articles, 10 category and collection pages, 213 code examples, the Design loading checks and shared controls. There were no declared redirects to exercise. No separate npm test suite is configured.
- A differential Node probe invoked each classic controller with the shipped JSON, the real date-first sort and recorded callbacks. All **14,238** comparisons agreed on token order, original note identities and ordered IDs, tag options before filtering, render calls, status, query, page and active path. Inputs comprised all 12,736 dictionary keys, 99 titles, 171 stored tags and 28 queries across 11 scopes with four tag choices each. Cases included blanks, partial Hangul, width variants, duplicates, mixed languages, stopwords, punctuation, absent tags and case differences. Synthetic tests covered one-character tags absent from the corpus.
- Local Chrome 158 ran two static copies on loopback with the shipped scripts and data. Tests checked the active controller revision. A 390 px iframe exercised the compact layout. Fault injection and the uncached-index measurements below were isolated to their test documents.

### Local timing

In a preliminary Node comparison using 120 single-term scans, enumerating every pair took 1.72 ms at P50. Enumerating fresh keys took 0.75 ms and reusing the keys took 0.09 ms. Those scans counted matching postings only. This isolated repeated allocation as a useful target without changing the request sequence or adding a worker. The browser comparison below includes ranking and list updates.

Times are milliseconds at the nearest-rank P50 and P95. The endpoint was a mutation of the result list. The extra frame measurement waited for two animation frame callbacks after that mutation. It is a rendering proxy. [Interaction latency](https://web.dev/articles/optimize-inp) includes input and presentation delays that these synthetic events cannot establish for visitors.

| Event and endpoint | Runs per version | Baseline P50 / P95 | Final P50 / P95 |
| --- | ---: | ---: | ---: |
| First Enter → list, uncached search index | 10 | 24.6 / 30.6 | 18.0 / 26.6 |
| Repeated Enter → list | 144 | 8.8 / 12.1 | 2.5 / 4.2 |
| Repeated Enter → two more frames | 144 | 16.5 / 24.3 | 16.6 / 17.7 |
| Typed input → list, including the 250 ms wait | 24 | 261.8 / 264.4 | 254.1 / 257.1 |

The median time to update the list fell by 6.6 ms on first Enter and 6.3 ms on repeated Enter. The median time from repeated Enter through the two additional frames barely changed. Ordinary typing still includes the 250 ms wait. Only the aggregate browser timings remain available.

For first use, search for `spring` after Notes loads. Override only the search-index GET with `cache: "no-store"` and verify a full 625,686-byte body on each run. Baseline and final index request P50 were 3.4 and 3.5 ms. Transfer size was unchanged. Ten samples give a very noisy tail.

For repeated Enter, load Notes and search for `spring` once. Run three cycles of `spring`, `데이터`, `sql`, `zznomatchzz`, `airflow`, `cache`, `검색`, `index`, `java spring`, `데이터베이스`, `kafka`, `API` per visit. Alternate versions in blocks ABBA then BAAB. Each visit made one index request. Counts and visible row IDs matched on every query. For ordinary input, start a fresh history entry with `?q=spring` and dispatch the same set of input values individually, waiting for each list update. Use two visits per version. Time both paths with [performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now).

## Review Receipt

Shared entry points, delayed search and reader history warranted an independent challenge. A fresh read-only research worker examined the baseline and [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance-src/tree/473cb7037e079edfb101076a6e30c33c9d4050cd/guides/performance) in 11 grouped inspections. A separate read-only code reviewer inspected the frozen patch, callers and consumers without the author's conversation or findings, then checked the repair with the original finding disclosed. The reviewer used ten discovery and two follow-up inspections. The reviewers shared sources and ran no tests. The primary ran the comparisons and adjudicated the findings. The same corpus was reused for verification.

The supplied research, clean-code and refactoring methods came from revision `e77cb06f18b90fb0ec04fc61a1539079a091a029`. The strict review method's SHA-256 was `15eafe5a2d27b700157c9df82dad3afb03c7e220e2b584c88f9f2ae8a5d55811`. No task deadline or attempt ceiling was specified. The planned characterization, paired runs and challenge were extended once to compare the diagnostic repair, including a second full differential pass and fresh browser runs. All assignments returned. Total compute cost and unused runtime capacity were unobserved.

## Strict Parity Audit Coverage

| Baseline → final path | Contract and evidence |
| --- | --- |
| Home and About GET forms → Archive and Notes scripts | The same `q` parameter reaches the ordered classic scripts. Both global aliases point to the same factory. Checked shell registration, Home's form destination and its Korean query URL, which returned 38 notes. Ordinary Home browsing made no search-index request. |
| `search.js` input handlers → same handlers | Enter cancels the timer. Composition events suppress intermediate submissions. Timed input, composing Enter, the final input event and clearing preserved query and history behavior. |
| `tokenizeSearchQuery` → same function before and after loading | Trimming, NFKC, lowercasing, regex and filter fallbacks, deduplication and exact normalized short tags agree. Ineligible input made zero requests. A replacement tokenizer could remove a previously accepted term. |
| `archive-controller.js` load and request guards → same functions | A real local 404 followed by a held successful response served two overlapping queries with only one retry. Only the latest query, `sql`, committed 17 notes. Separate simulated 503, malformed JSON and rejected fetch cases showed unavailable states followed by recovery. |
| `searchNotes` ID loop → `matchingNoteIds` | MDN's [Object.entries](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries) and [Object.keys](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys) references, also checked through Context7, establish the same own enumerable string keys for this JSON. For tokens longer than one character the loop unions IDs from every containing word. Short-tag-only input skips this scan after loading. Each matched ID retains its type. |
| `searchNotes` ordering → `rankMatches` | The same scoped notes qualify by ID or exact short tag. Descending ranks remain whole title, phrase in title with a long term, any long term in title, tag, body. Sorting retains the selection order for ties. The same objects and highlight tokens reach `list-renderer.js`. |
| Tag options, list and history → same controllers | Search for `java`, go to page two, then select Hibernate. Both versions reset to page one with the same six IDs. Grid kept their order. The global Java shortcut cleared the query and the next new search dropped that shortcut. Valid misses retained the edit and clear actions. |
| Scoped links, reader and return → same routes | A grid with `spring` and tag `java` had 39 results. Opening note 61 recorded the same Last opened ID, URL, return state and label. Return and reload restored row 61 and focus. The Spring collection kept the query, tag and grid with 37 matches. Clearing kept scope and tag. The compact viewport normalized grid to list. Reader neighbors still come from the ordered result array. |

## Candidate Adjudication

- **Supported and repaired.** A matching noniterable ID list changed V8's error text from `ids is not iterable` to `postings[word] is not iterable`. Restoring the local binding preserved the diagnostic. All 23 extra boundary cases agreed after repair. Node and Chrome matched the error name and message for `null`, an object, a number and a boolean. In Node a subsequent valid lookup succeeded on the same controller. The permanent test checks the exception type and unaffected misses. The exact diagnostic comparison was runtime-specific.
- **Cache risk bounded by the loader.** In-place key addition or deletion would invalidate a cached list. The only application writer installs a whole parsed dictionary. Replacement fixtures confirmed refresh before the next word lookup. Short-tag searches can leave one earlier vocabulary referenced until then. Revisit this if incremental index mutation is introduced.
- **Fixture mismatch resolved.** Reloading the same URL reused a prior history entry on just one side in the first reader and typing runs. Those samples were discarded. Matched fresh entries and matched reader reloads restored equivalent state. The review's outstanding plan link resolves to this report.

## Changed-Input Reconciliation

The first manifest was `3e5d1106a1d1923d9572fbc97eaf34a75cf889ec7b2010da440a0ef25c14281a`. Only the local ID-list binding, its failure test and the plan's cache-lifetime wording changed before the final snapshot. Both manifests and the full baseline diff were checked. The timing table uses the repaired version exclusively.

## Parity Proof

The audit covered the site's current search paths. The unchanged loader, request guard and rendering sequence preserve side-effect order. A superseded request returns `false` before updating results or history. A load failure resets the request for retry. A matched malformed list still throws before tag filtering and result assignment. There is no application database, file write or transaction in this path. The vocabulary stays in memory and the browser's HTTP cache policy is unchanged. The existing browser history and reader storage effects are covered above.

## Intentional / Reviewed Deltas

One list of word keys stays in memory per controller. Search still scans the vocabulary for literal substrings. No query results are cached. The lookup strategy can now change independently of ranking and presentation.

## Residual Risks

Tests used local Chromium and the current corpus. Public Pages latency, other engines and physical mobile devices were not measured. Previously cached scripts can continue using the old algorithm until refreshed. No deployment occurred during the search comparison.

## Next Action

The search checks were complete when the following tests were proposed. All three ran later on December 19. The [site loading comparison](2026-12-19_site-loading-merge-check.md#candidate-adjudication) records the results and decisions.

- Chrome discovered the five shared stylesheets after `app.css`. Compare [direct stylesheet links](https://web.dev/learn/performance/optimize-resource-loading) under network delay and check the cascade on every entrance before changing it.
- A direct Kafka article fetched Markdown after the browse index. Test earlier discovery against duplicate requests, unavailable indexes and stale HTML before changing fetch order.
- Opening the Kafka article from search produced 1,451 range measurements in one instrumented run. Profile layout time and check the one-em spacing rule across fonts and widths before changing that code. The count alone does not establish a bottleneck.
