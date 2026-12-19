# Site loading and documentation check, December 19, 2026

## Merge Assessment

**The checked site behavior and presentation were preserved.** New HTML intentionally requests five shared stylesheets directly, removing one intermediate request. The [site loading plan](../site-loading-plan.md) also evaluated Markdown preloading and reuse of a text measurement range. Neither experiment entered the runtime. The review found and corrected a gap in the shell check. Merge and deployment were outside scope.

## Scope

The confirmed baseline was `master` at `67755df160101b3561cc6b62c5b7696044072700` plus the uncommitted [Notes search work](2026-12-19_notes-search-merge-check.md#scope) and its report. Using that report’s path, mode and content method, the baseline manifest had 19,579 paths and SHA-256 `5761a41c8bcc86b1ef0650476a4a5d9bf17481952e10dd68b1bc6542e04f5a92`. The final uncommitted comparison before adding this report had 19,581 paths and SHA-256 `6f4f78dad2835d46fc5bedac43d41e48108dbea6e77d12f9141062e974ed0cfa`.

Both sides used macOS 26.7.3, Node 24.15.0, npm 11.12.1, the installed packages and the same lockfile, lint configuration and generated data identified in the search comparison. The repository instructions, [design constitution](../../../policies/design/design-constitution.md) and [Notes data contract](../../../policies/archive/note/note-data-contract.md) were identical at the baseline commit and in both snapshots.

## Changed Surface

The site loading and documentation comparison covered 163 paths relative to the search snapshot, before this report and the final documentation review. Four hand-authored entrances, one Notes template and 110 generated pages changed their shared CSS links. The [shell check](../../../../scripts/check-note-shell.mjs) now checks the same cascade against [app.css](../../../../assets/css/app.css). The other 47 files were documentation, including the new plan and [sitemap history](../../project/sitemap-verification.md). No files were removed. No other changes were found.

## Validation Run

- `npm run generate:notes` rebuilt the public pages, indexes and XML. The only search-index difference was the generation timestamp. Restored the identical baseline index after comparing every other byte. The browse index, sitemap and robots file matched exactly.
- `npm run lint`, all eight `scripts/check-*.mjs` commands and `git diff --check` passed after the repair. This covered 99 articles, 10 category and collection pages, the Notes entrance, 213 fenced examples and the Design data and module checks. There were no declared redirects. No separate npm test suite is configured.
- Parsed public project Markdown locally, excluding the note corpus and private evidence. Checked file and fragment destinations, navigation from the [map](../../../README.md), document roles, language and link context. Compared translated tables, original measurement conditions, dates, decisions and sitemap references. The 36 managed package files matched their manifest. Six of ten locally owned files already differed from detachment baselines. All ten were left intact. This review did not repeat the historical external measurements or audit every technical claim in the editorial records.

### Local first visits

Chrome 158 loaded two copies through loopback HTTP/1.1 with `Cache-Control: no-store`. One server per version applied 45 ms of delay before each subresource response, with no added delay on the document. For each route repeat ABBA BAAB BAAB ABBA twice, with A as baseline. Measure [first contentful paint](https://web.dev/articles/fcp) and the latest [responseEnd](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/responseEnd) among the five shared stylesheets. Values are nearest-rank milliseconds over 16 visits per version and route.

| Route | Shared CSS complete, P50 before → after | First content, P50 before → after | First content, P95 before → after |
| --- | ---: | ---: | ---: |
| Home | 160 → 60 | 192 → 148 | 224 → 172 |
| About | 159 → 58 | 200 → 140 | 224 → 164 |
| Archive | 163 → 59 | 196 → 148 | 220 → 168 |
| Notes | 163 → 60 | 192 → 140 | 216 → 176 |
| [Kafka article](../../../../archive/note/technology/messaging/kafka-partitions-and-consumer-groups/index.html) | 156 → 56 | 192 → 144 | 220 → 168 |
| Design | 159 → 59 | 188 → 148 | 216 → 172 |

With the 45 ms delay, median first contentful paint improved by 40–60 ms across these six routes. A separate eight-visit comparison per version and route without added delay showed smaller median paint differences and variable tails. The Kafka Markdown transfer initially appeared slower. In 32 additional visits per version without delay, median first content was 52 ms on both sides. The median time to replace the static article, observed via removal of `data-prerendered`, was 78.3 → 80.8 ms. With added delay, eight instrumented visits per version measured 373.3 → 320.8 ms. The static article is readable before replacement. These results do not establish a general speedup in interactive readiness.

## Strict Parity Audit Coverage

| Baseline → candidate | Evidence |
| --- | --- |
| HTML → appearance bootstrap → shared and page styles | Compared all 115 source and generated HTML files byte for byte after substituting only the expected links. CSS, relative font paths, version strings, theme script, page styles and deferred scripts stayed in the same effective order. No site consumer depends on the old CSSOM wrapper. |
| Static and interactive Notes | At 390 and 1440 px compared Home, About, Archive, Notes, Technology, Messaging, Kafka and Design. Also disabled scripting in sandboxed frames for the four Notes routes. Sampled element positions and sizes rounded to CSS pixels, type, colors, alignment, overflow width, headings and spacing flags agreed in both appearances. |
| Failure and recovery | A missing browse index retained the static article and reload message. A missing Markdown file retained the article with its retry notice. A changed index path requested only the replacement file. A missing semantic stylesheet produced matching fallback geometry when both copies returned the same 404. |
| Responsive and cached startup | Delayed fonts by 180 ms and semantic and page styles by 90 ms. Checked Kafka at 860, 861, 1189 and 1190 px. At 1440 px compared Home, About, Archive, Messaging, Kafka and the Switch detail with both new and cached baseline HTML against current assets. The sampled top bar stayed at its expected height during font loading. Settled measurements matched. The Switch frame signaled readiness, displayed its example and followed both themes. |
| Search → reader → return | On all three combinations, opening result 68 from `?q=spring` started the article at the top. Returning restored ten visible results, the query, focus on the original card and the 220 px scroll position. |

The 28 normal, script-free and failure comparisons plus 16 startup and cached comparisons agreed. No database, transaction, authorization or server-side write path exists in the static stylesheet load. No runtime JavaScript, storage keys, search data, note paths, article selection, history writers or retry logic changed.

## Candidate Adjudication

- **Direct links adopted.** The original imports were discovered together after the wrapper. Their median start moved from 56–61 ms to 4–6 ms with the delay. This matches the [Modern Web Guidance recommendation](https://github.com/GoogleChrome/modern-web-guidance-src/blob/473cb7037e079edfb101076a6e30c33c9d4050cd/guides/performance/performance/guide.md) and [web.dev’s resource loading guidance](https://web.dev/learn/performance/optimize-resource-loading). Cached documents still use the original wrapper. Losing that file alone can now affect only older entrances.
- **Markdown preload rejected.** A [matching fetch preload](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload#cors-enabled_fetches) with `crossorigin` advanced Kafka replacement from 364.4 to 325.7 ms at P50 over eight visits per version with delay. It also fetched the article with scripting disabled or the browse index unavailable. Stale HTML requested both the old path and the one in the index. Keep article reads conditional on the resolved record.
- **Range reuse rejected.** A full Kafka spacing pass at 1440 px measured 1,451 spaces with either implementation. Reusing one range per batch matched the one-em decisions but gave inconsistent times. In 16 paired scans per width, medians were 4.20 → 4.25 ms at the initial 1440 px and 19.00 → 20.85 ms at 690 px. At 500 px both flagged four paragraphs and measured 14.75 → 14.55 ms. At 390 px both skipped all space measurements. The original observer continues to recheck fonts, replacements and width changes.

## Review Receipt

Four fresh read-only inquiries covered planning, run and evaluation records, project and refactor history, and installed guidance in 26, 23, 21 and 22 grouped inspections respectively. Multiple shell consumers warranted a separate independent omission check. The reviewer used 11 grouped source inspections without the author’s rationale or test results, then two informed inspections of the repair. All workers used the same baseline. The primary ran the tests and adjudicated the findings. No task deadline was supplied. The additional checks addressed a noisy timing, a failure fixture and a reproduced validation gap. All inquiries returned. Provider cost and remaining capacity were unobserved.

## Changed-Input Reconciliation

The independently reviewed manifest was `935a85bdaeef00424f45098c974ca791246e04728bc4fcfa2f328290087659b5`. Its shell test missed a duplicate stylesheet placed in the body. Three reproductions passed incorrectly. The repaired check scans active stylesheet links throughout the document, including mixed-case and multi-token relations. All three cases and eight other malformed variants now fail, while the unmodified control passes. Script selection retains the same namespace and inactive-container rules. Only the check, documentation map and three April PRD link sets changed after initial review. Rechecked the full baseline diff, repair diff and affected checks. All runtime files matched the browser-tested copy.

The first stylesheet failure fixture used the document referrer, which differed for imports. Discarded it and served the same failed file by path to both versions. Used the rendered retry state to observe failed reads when the resource timing list omitted the failure.

### Final verification across both changes

Relative to `67755df1`, the combined change covered 169 paths — 115 HTML files, the search controller, two checks and 51 Markdown documents. The manifests above identify the individual comparison stages. The final review changed only documentation, including a clarification in the [Notes data contract](../../../policies/archive/note/note-data-contract.md#runtime-use) that the reader resolves the browse record before requesting its Markdown.

- The first documentation review covered the guidance relevant to [Notes search](2026-12-19_notes-search-merge-check.md). The follow-up reviewed the public documentation set for ownership, navigation and language. Following Markdown file links from the [map](../../../README.md) reached 71 of 160 project documents at the original commit and all 165 at the final check. The scan excluded the note corpus and private evidence. It checked local destinations and fragments. It did not test external sites.
- Separate reviews of document ownership and meaning checked the changed documents against the original records. The [sitemap procedure](../../../policies/project/sitemap-operations.md) now points to the [December 9 observations](../../project/sitemap-verification.md) and [pending checks](../../project/roadmap.md#near-term-priorities). The December 3 Design records preserve the [measurement conditions](../../evaluation/eval-0032-functional-design-entry-loading.md#verification-limits) and [pending owner review](../../feature/feat-0032-design-entry-and-specimen-loading.md). English prose retains the original Korean quotations, labels and test inputs where they carry evidence.
- Code review and a fresh set of 14,238 comparisons against the original search script found no difference in result order, note identity, tokens or observed callbacks. All 115 HTML files matched the originals after substituting the links alone. The shell check rejected 11 malformed variants and passed the controls. Lint and all eight site checks passed again.
- An isolated rebuild reproduced the 110 Notes pages, three generated scripts, browse index and sitemap byte for byte. The search index again differed only in `generatedAt`. The local XML contained 114 unique URLs and 99 article modification dates. No new Search Console observation was made. The browser measurements were not repeated at closeout. Only the reported aggregates remain available.

The subsequent [GitHub Pages deployment check](../../project/sitemap-verification.md#december-19-2026-notes-and-stylesheet-deployment) compared the public responses with the committed files. The timing results above remain local measurements.

## Residual Risks

Measurements describe local Chromium runs. The HTTP protocol, caching, latency and parallelism of a public deployment can change the result. Other engines, physical phones and field performance were not measured. Updating shared stylesheet URLs requires keeping the [entry links and compatibility imports](../../../policies/project/developer-guide.md#shared-styles) in sync. The documentation review changed some heading fragments. In-repository links were updated, but external bookmarks to former fragments may need updating.
