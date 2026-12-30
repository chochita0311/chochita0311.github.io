# Note build parity check, December 29, 2026

## Initial merge assessment

This assessment predates the [release on GitHub Actions](#release-on-github-actions). Its file counts describe the original comparison.

One Markdown addition changed **128 Git paths on master and one on the candidate**. Both built complete static pages. All reader HTML, scripts, browse data, search terms, analytics routes and sitemap entries matched for the same inputs. No required local code repair remains in the checked scope. The release method changes and needs an authorized cutover.

- Safe to merge: Not yet. Check the Pages source before integration. No merge or deployment was requested.
- Behavioral parity vs baseline: Provisional
- External contract parity: Provisional
- Client-visible change: No observed reader change locally. The asset credits link now uses the public About URL. Live service behavior remains unverified.
- Basis: Partial audit. The [note build plan](../note-build-plan.md) covers the local refactor. The [release procedure](../../../policies/project/developer-guide.md#first-cutover-and-recovery) owns the outstanding checks.

## Scope

The comparison used local `master` at `dc818ec21dc2356173b63f1387a0f0a3a861401e`, unchanged on recheck. It excluded edits in the original checkout. The candidate is the separate worktree's staged source immediately before adding this record. Reproduce the complete path, mode and object manifest with `git ls-tree -r -z <tree> | shasum -a 256`.

| Snapshot | Git tree | Paths | Manifest SHA-256 |
| --- | --- | ---: | --- |
| Baseline | `c628610884c752859b75bfa28f34b69ed832ce90` | 19,672 | `d10778c6d2120da6245c01fd721cdcb1bf27a1eeb6564c2152c0bec68720080d` |
| Candidate | `d8e849169e43238325227c7fac980b438bb1dadc` | 19,551 | `52502b7da19ecb73f1c557dec51873db952bc04b42af4678a4992f93311e6d10` |

Both used macOS 26.7.3, Node 24.15.0, npm 11.12.1, `configs` tree `2d4cf458cae6d4591734a01e99666eded9cb1f01` and lockfile SHA-256 `4bc7564f7f8dd5deadee4efbb8a552f9244a6e3752299414b4718e6d78e48064`. The original repository rules and [note contract](../../../policies/archive/note/note-data-contract.md) governed both. The `AGENTS.md` SHA-256 changed from `3ad80d5b77891da23f639361504e24e5d55351fcdcc5f14696b65addf18badd4` to `67130fffecdc46bda14bd05bb34f0a722b63b69c0e9fb5e0ebab70a0502b6389` to document the build. Review used the same refactoring method on both sides, SHA-256 `11c51eac72cad6db8bb1c5ce9135ae2eea22bbd88387b8dde9c2377d3e309934`.

The 147-path diff added the workflow, plan and test helper, moved About and Privacy into templates, changed 18 source, test and guidance files and removed 124 generated files from tracking. The two moves bring the generated paths to 126. No unrelated edits, unstaged source changes or fixture notes remained. Original Markdown, shipped JavaScript, Design data, dependencies and private reporting code were unchanged.

## Strict Parity Audit Coverage

| Source and consumer | Inputs and checks | Baseline and candidate outcomes |
| --- | --- | --- |
| `scripts/generate-archives-index.mjs` → browse, search and sitemap | Rebuild 106 notes, insert ID 107, move, return and remove it. Compare every public file by path and SHA-256. | 19,440 → 19,442 → 19,445 → 19,443 → 19,440 files on each side. Only search `generatedAt` and the link in `assets/about/README.md` differed. Record fields, token lists and order, link targets in HTML, last-modified dates and XML matched. |
| `scripts/generate-home.mjs`, `generate-note-pages.mjs` → desktop and mobile navigation | Render both section menus from empty template slots. Compare categories, counts, tag threshold, recent articles and scoped neighbors. | Both showed the new tag at five uses. Removing the four shared fragments from the comparison left 105 of 106 original articles identical across the insertion. The remaining article gained a neighbor. |
| `generate-note-pages.mjs` → reader, redirect and report map | Use the old path as an alias, then reverse the move. | Both URLs mapped to 107, only the current article entered the sitemap, former listing IDs were null and retired listings disappeared. Removal deleted managed pages and kept a neighboring text file. |
| `assets/js/shell/` → `scripts/analytics/Code.gs` | Compare the full map. Exercise consent, pending navigation, one view per committed transition, local exclusions, optional totals, path filters, corrections and failure retention offline. | 122 eligible paths and 106 article counters. The private job still reads the published map. A controlled current path and alias summed to three views, a second ID retained zero and losing its last listed route failed before querying. No live requests or stored counts changed. |
| Generation and recovery | Introduce a duplicate ID and an unmanaged target. Remove one About slot or duplicate one Privacy slot. | Both builds rejected the ID and collision without changing prior outputs. The candidate rejected malformed slots before publication. Corrected builds succeeded. The shell still publishes first, then pages, JSON and sitemap. Partial I/O failure can still leave a mixed local build. No filesystem fault or concurrent writer was simulated. |
| Checkout → [original Pages workflow](https://github.com/chochita0311/chochita0311.github.io/blob/d6e6629ae579cfffd19165c898831a4ed2ceb14a/.github/workflows/pages.yml) | Export the candidate index without the 126 outputs. Install, build, check and collect the ten public roots. | All 19,440 files were present including original Markdown, Design metadata and hidden files. No symlinks or installed packages entered the artifact. A tracked ignored page and an untracked note each failed the guard. The staged note passed. Hosted upload and deployment remain open. |

## Candidate Adjudication

- **Cause of the large diff, supported.** The historical estimate of 127 missed one path. The measured insertion modified 126 files and added the article and Markdown. A rebuild alone changed only the search timestamp. Byte-identical pages are already skipped. Moving menus into an index request would weaken first display and recovery when scripts or data fail. Retain full static generation and change Git ownership. Revisit shared client rendering only if those requirements change.
- **Valid notes breaking checks, supported and fixed.** An existing listed alias invalidated a missing-route fixture. Korean paths exposed raw versus encoded link and report expectations. Legitimate `unknown` and `unknown-note` slugs collided with assumed missing pages. These pre-existing test defects could block the new release job. Controlled reporting data, explicit encoded and decoded paths and a sitemap-derived absent URL fixed them. The actual map still undergoes exact comparison and a full filter check. There was no evidence of a runtime counting defect in these cases.
- **Checkout and release risk, supported.** An unbuilt checkout lacks reader pages. The preview now rebuilds first, and guidance covers incomplete installs and sitemap prerequisites. Branch-only publication of these sources would break the site. The proposed Actions workflow addresses this locally. The repository setting and hosted result remain unresolved.

## Validation Run

- The primary reviewer ran `npm ci`, `npm run generate:notes`, `npm run lint`, all 13 check scripts and diff whitespace checks. The candidate exposes the suite as `npm test`. Both original inventories passed. A fresh candidate install used cached locked packages. `npm run generate:sitemap` failed as expected without the browse index and reproduced the XML after a full build.
- For the insertion, use `NOTES/English/Langs Studio/Note build probe.md`, ID 107, slug `note-build-probe`, title `Note build probe`, summary `Navigation and title test.`, tags `english` and `lombok`, both dates 2026-12-29 and a body containing `Buildfixtureword`. The search posting was `[107]`. A move to `Example/Build Verification`, return and removal each passed all 13 candidate checks. The Git delta returned to zero.
- A separate recent article in `Aardvark/Probe` with slug `한글-글` and an old English alias appeared in Home’s first three links. It and three separate `English/A` cases with slugs `unknown`, `unknown-note` and `unknown-topic` each passed 13 checks. Corrupting one article’s `og:url`, omitting its map entry and misdirecting a Home menu link independently failed the URL, analytics and shell checks. Each rebuild restored the exact file and the corresponding check passed.
- Loopback HTTP returned exact bytes for 122 sitemap URLs, Privacy, 106 Markdown files and supporting resources. Browser checks included Home, About, Privacy, Design, an article and a `zstandard` search reaching ID 106. With scripts blocked, Notes showed ten rows, Technology showed 86 notes and the article retained its text and menu. With a 503 browse index the initial rows and article remained visible with retry controls. Launcher tests simulated missing, empty and installed dependencies, port reuse, fallback and build failure. Finder itself was not automated.
- Actionlint 1.7.12 passed. The workflow’s guard and collection commands ran locally. Context7 references were cross-checked against the [Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [upload action inputs](https://github.com/actions/upload-pages-artifact/blob/v5.0.1/action.yml), [Node 24.15 test runner](https://nodejs.org/download/release/v24.15.0/docs/api/test.html) and installed LinkeDOM 0.18.15 anchor implementation.

## Review Receipt

Two fresh read-only assignments examined the pinned baseline without the proposed fix. The research reviewer traced historical changes and fallback alternatives. The evidence reviewer mapped statistics consumers and checks. A separate fresh challenger inspected the first frozen implementation, then reviewed the eight-path repair with prior findings and supplied test logs. The challenger reported 20 inspection batches across both passes and ran no project commands. These were independent readings of shared sources. The primary reviewer executed the builds, browser checks, counterexamples and final fault injections.

The runtime allowed seven concurrent agents, with two workers active at peak. There was no caller deadline. One discovery pair and one challenge were planned. The reproduced failures justified a focused follow-up and a fresh comparison. The initial uncached offline installation was retried using the public registry. All worker assignments returned, leaving integration and cleanup to the primary reviewer. Aggregate cost and remaining runtime capacity were unavailable. No reviewer authorized publication.

## Changed-Input Reconciliation

The initial challenge covered tree `c2245d3b7fa3237ca412b0eb366fccd01dc2291b`. Tree `66d3bf07e3081510bf6c4998d25a6d1ab191276d` corrected the Unicode checks. The final source tree also repaired missing-page fixtures and adjusted the launcher and instructions. No rendering, reader, reporting or workflow code changed after the challenge. The browser observations carry over to identical reader files. The final source tree was re-exported, built and checked against the baseline through all four mutations. The final fault injections addressed the challenger’s outstanding negative-test question.

## Residual Risks And Next Action

Before integration, retain a known working revision and verify **Settings → Pages → Build and deployment → Source → GitHub Actions** and the `github-pages` environment restriction to `master`. After an authorized release, verify the deployed revision, HTML, raw Markdown, sitemap and route map against that build. Check consent, event reception, visitor totals and individual note counts separately using the [published analytics procedure](../../../policies/project/developer-guide.md#published-analytics). No hosted runner, Pages setting, GA4 property or private job was changed or verified here.

## Pre-release review

The subsequent release request authorized integration after a fresh review. Two new independent reviewers inspected the staged tree `6bcee34548ed63617562a847d65a2f3536281e5e` against the same baseline. One traced public dependencies, the release gate and reporting. The other followed authoring, template ownership, cleanup, formatting and preview. They inspected source without running builds. The primary reviewer reproduced three findings and tested the fixes.

| Trigger | Reproduced effect | Repair and check |
| --- | --- | --- |
| Valid article slug `private-methods` | The privacy test mistook a public path for search input, blocking the new release gate. | Mark test values with underscores, which slugs exclude. The full suite passed with that article. Injecting the query into the tag configuration still failed the check. |
| Run `npm run format` before generation | Prettier tried to write a missing Home page. | Format editable assets and scripts. Home remains covered by the generator and the post-build lint check. Formatting succeeded without Home. |
| Open two checkouts with identical Archive HTML and different About content | The existing launcher reused the wrong preview. | Check for a temporary file created in the current checkout. Loopback tests reused the same root, picked a different port for the second root and left no marker after success, mismatch or refusal. This assumes separate local `tmp/` directories. |

The four-path repair before this addendum produced tree `6a948e6bf3b0b9c2924cad41fd59f96e31a1cc8c` with 19,552 paths and manifest SHA-256 `0b29629bbfbb84f8f075bee456a8707d429045c28daae116cefe7209d4c24f45`. The authoring reviewer checked the delta with the earlier findings and primary test results available. No additional blocking issue surfaced. The generator, browser runtime and workflow were unchanged. Both the 106-note release and a separate 107-note local edit passed lint and all 13 checks. All 19,440 release paths matched the baseline inventory with the two differences recorded above. Actionlint passed and all four pinned action commits matched the named release tags.

The repository was serving the root of `master` and the `github-pages` environment allowed only that branch. The existing public route map and totals reader matched the candidate. The anonymous totals response had a valid visitor count and every returned note ID was mapped. These are pre-release observations. Switch the Pages source before pushing this migration. Hosted deployment and post-release verification remain separate from this local check.

## Release on GitHub Actions

On December 29, 2026, the [first workflow deployment](https://github.com/chochita0311/chochita0311.github.io/actions/runs/52538847563) of [the integrated build](https://github.com/chochita0311/chochita0311.github.io/commit/d6e6629ae579cfffd19165c898831a4ed2ceb14a) succeeded at 23:15 KST. The Pages API reported `build_type: workflow` and `status: built`. That revision still copied `.nojekyll` and the two Design build metadata files into the upload. The deployment result establishes the switch to Actions. It does not establish GA4 event reception or the outcome of a private reporting refresh.

## Local package comparison, December 30

The local comparison used a clean rebuild of `d6e6629a` and candidate tree `3e74424529ac425ddb19552f7b81d2d6e3d64e34` on the same macOS, Node and npm versions. The release comparison used 106 tracked notes. A separate local build with a draft had 107 notes. Later documentation edits left the build inputs unchanged. See the [current packaging procedure](../../../policies/project/developer-guide.md#github-pages).

To compare the tested inputs with a published revision, run `git ls-tree -r -z HEAD -- .github .gitignore .nojekyll NOTES archive assets configs favicon.ico package-lock.json package.json robots.txt scripts | shasum -a 256` at that revision. The tested manifest digest was `afb066107c8b3d223c5541ed1b365fbc773183201cc2dda666ce2bd880a7d396`.

- The upload went from 19,440 to 19,437 files. Only `.nojekyll`, `.build-id` and `.outputs.json` were absent. All 5,366 listed Design modules and styles matched. The reporting map, browse index and sitemap matched byte for byte. Search differed only in `generatedAt`.
- The initial comparison expected 118 HTML script URL changes and failed. The Notes shell count excludes `archive/index.html`. Comparing the full path set confirmed 118 Notes pages plus that entrance. Only the renderer version changed in those 119 HTML files. The renderer now encodes Markdown filenames when fetching them.
- Four independent reviewers checked packaging, reader behavior, documentation ownership and operating instructions. In the first draft, `.NET Interoperability.md` failed packaging and `100% CPU.md` failed the analytics and loading checks. After the repairs, all 13 checks passed on both the clean build and a 110-note fixture. In the local browser, all four extra articles opened from the list and loaded their own Markdown with HTTP 200, including `C# Notes.md` and `20%3F ?.md`. Removing a referenced SVG failed the URL check. Restoring it recovered the suite.
- A new note under a collection called `tmp` added one Git path. A move retained its old URL and reporting ID, while the retired parent listing remained in the reporting map only. Removal and recovery after a duplicate ID restored the original tracked state. The upload checks rejected missing redirects, stale pages, missing search data, symbolic links and tracked ignored files. These checks used disposable local inputs and did not send analytics events.

## Media and reader review

On December 30, 2026, the follow-up to the [note build plan](../note-build-plan.md) passed local release checks. The reader now encodes Markdown filenames on request, and the upload excludes five files. The tests found no regression in the current reader, search, Design or reporting paths they exercised. Full external parity remains provisional. Old links to the two media originals will stop working after publication.

### Comparison scope

The original baseline and the first Actions release are the revisions identified above. Before the [media move](../../../policies/project/architecture.md#media-sources), the verified upload had 19,437 files. The clean post-move build used the same 106 notes, lockfile, macOS, Node and npm versions. A separate 107-note checkout included an unpublished draft. Only the 106-note build supplied the release comparison.

To identify the final tested inputs including originals, run `git ls-tree -r -z HEAD -- .github .gitignore .nojekyll NOTES archive assets sources configs favicon.ico package-lock.json package.json robots.txt scripts | shasum -a 256`. Their digest was `fa73c6cc06610a9e7cf474fbdc5a1eb14d6ef43a883e9e87ba748c03a0c856cb`.

Two independent reviewers traced the build and reader in tree `803a9de0887c57ab41d61aa0818c1e754cff3293` and rechecked the media tests in `82c08210a28c879f26fee3e137c78430fa3e15d7`. A separate inquiry compared historical media use with the [Chrome video guidance](https://github.com/GoogleChrome/modern-web-guidance-src/blob/c51a67c728c91a5ae30a541af1c99cfc36ed8673/guides/performance/lazy-load-video-and-audio/guide.md). The final clean build used `a51e56035b9d30f711065e7f5e25c678c343ae59` with two additional assertions for the Home film and its control. Only checks and documentation changed across these trees.

### Findings and checks

- Comparing all 19,435 upload files with the pre-move build showed only the search clock changing among the retained files. The two originals kept their Git blobs and removed 47,204,924 uncompressed bytes from the upload. Current Home already used the smaller copies. This comparison measures package size. It cannot establish a first-load speedup. The [older Home](https://github.com/chochita0311/chochita0311.github.io/blob/895cf61de43d9d3fd806dcd71e3e584638b269d4/index.html) requested both old paths directly.
- The original baseline had 19,440 public files. The other three omissions were the Jekyll marker and both Design metadata files. The earlier 119 script URL changes, renderer change, About credits link and search clock account for every retained difference. All 5,366 Design outputs, 106 Markdown sources, browse records, reporting paths and sitemap matched the baseline byte for byte.
- Removing the poster initially passed both the shell and URL checks. The [URL check](../../../../scripts/check-note-urls.mjs) now verifies local media against the same release directory as Design. Removing the poster, video, icon, sharing image or a note illustration separately failed the check. The first repair still missed removal of the entire video element. The final check rejected a missing player or control. Restoring the files recovered the suite.
- The clean release and local draft builds passed lint and all 13 tests. Actionlint 1.7.12 passed. All 302 loopback responses checked against the package matched, including 122 sitemap destinations and 106 Markdown sources.
- One hidden Markdown addition under a collection named `tmp` changed one Git path and enabled hidden uploads. The local tar round trip retained all 19,438 fixture files. The browser opened the article from its listing with a filename containing spaces, `#`, `%` and `?`. Moving it restored the ordinary upload flag. Its former URL led to the same ID, with the retired collection retained only for reporting. A duplicate ID failed generation. Removal restored the original tree, indexes apart from the clock, reporting map and sitemap.
- In the local browser, both the previous Notes HTML and current HTML loaded `@Async & Thread Pool.md` as article 21. A mismatched ID left Last opened unset until retry. A failed search recovered, and a missing browse index left the static article readable. The 720p film played in both builds. Reduced motion left the poster visible without setting a video source until keyboard activation. Playback recovered after a failed media response. Local example totals showed zero views distinctly from a missing count.
- Two documentation reviewers checked ownership and the authoring and release procedures. In a new `.NET` collection, the default short Git status showed the directory alone. The [updated command](../../../policies/archive/note/note-maintenance-workflow.md#core-workflow) displayed the Markdown file. Adding an illustration produced exactly two Git changes. The packaged fixture retained both files, enabled hidden uploads and passed all 13 tests.
- At 09:37 KST the follow-up was still unpublished. The public map for the first release matched all 122 paths in the candidate. The anonymous totals response passed the reader's validator and all 16 returned article IDs were mapped. The local archive test used BSD tar. A hosted upload with hidden notes, every historical client cache, GA4 event reception and a private refresh were outside the observed scope.
