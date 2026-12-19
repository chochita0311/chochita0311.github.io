# Design archive response time and usability evaluation

2026-12-03 · [RUN-20261203-01](../run/run-20261203-01-design-entry-loading.md) · [FEAT-0032](../feature/feat-0032-design-entry-and-specimen-loading.md) · [SPEC-0011](../spec/spec-0011-design-entry-loading.md)

On simulated mobile first visits to GitHub Pages, the 75th percentile time to usability fell by 77% on Design home, 65% on the Switch shared link and 67% on Accordion. On the same local server, home fell from 9.18 s to 2.43 s and Switch in a new tab from 14.60 s to 5.31 s. After the home samples and fonts were ready, the time from clicking Switch to using it fell from 1.62 s to 0.53 s.

| Scope | Functional verdict | Evidence |
| --- | --- | --- |
| Static frontend (`frontend-product`), first entry, specimen interaction and release compatibility after the search race fix | PASS WITH SUGGESTIONS · The functional samples below passed and first visits were faster. | Partial coverage. Individual numerical targets and final feature acceptance require separate decisions. |

## First visits to GitHub Pages before and after the change

On 2026-12-03, Chrome 156.0.8078.129 on the same device opened releases `f566b9d9` and `eed82747` in light mode at 390×844, with 1.6 Mbps down, 0.75 Mbps up, 120 ms latency and 4× CPU slowdown. Each release ran through home → Switch → Accordion five times. Each visit started in a fresh browser context with an empty cache. The entry scripts the browser received identified the release on every visit. [Public Design archive](https://chochita0311.github.io/archive/design/)

Times are milliseconds. Home required the title and working navigation links. Details required a ready signal from the selected frame and a visible control. Both measurements included the next two animation frames. Clicks verified a state change on Switch and Accordion on every visit.

| URL → usable endpoint | Before, 5 runs in order | After, 5 runs in order | Median before → after | 75th percentile before → after |
| --- | --- | --- | ---: | ---: |
| Design home → navigation links | 11051, 10426, 11179, 11222, 10971 | 3012, 2568, 2579, 2566, 2461 | 11051 → 2568 | 11179 → 2579 |
| Shared Switch link → toggle | 17642, 16216, 16961, 16205, 16195 | 6009, 5542, 5888, 5574, 5503 | 16216 → 5574 | 16961 → 5888 |
| Shared Accordion link → expand | 17986, 16535, 16878, 16499, 15921 | 5637, 5630, 5602, 5740, 5620 | 16535 → 5630 | 16878 → 5637 |

On the public site, the home 75th percentile of 2.579 s exceeded the proposed 2.5 s target by 79 ms. Switch and Accordion also exceeded their 4 s target. The CDN was in its production state at each deployment. The PRD’s initial public baseline used the median of three runs per route. The comparison above used five fresh samples on each side.

## Matched local measurements

- The same static server served checkout `f566b9d9` and the changed version in turn. Both used HTTPS, HTTP/2, gzip for text and the same cache policy. Chrome 156 ran each route five times per version.
- Desktop used 1440×900, 10 Mbps down, 5 Mbps up and 40 ms latency. Mobile used 390×844, 1.6 Mbps down, 0.75 Mbps up, 120 ms latency and 4× CPU slowdown. First visits began in light mode with an empty browser cache.
- Timings started at navigation start for a URL and at the event for a click or input. Title, link and code timings included two animation frames after the target appeared. Live specimens required the selected frame’s ready signal and actual content. Clicks confirmed Switch and Accordion state changes.
- Each cell shows the **median / 75th percentile** in milliseconds across five runs. In both environments the 75th percentile was the fourth of five sorted observations for that route. [Initial public baseline](../prd/prd-0011-design-archive-response-time.md#deployed-baseline)

| Action → endpoint | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| Design home URL → title and navigation links | 1562 / 1562 | 485 / 495 | 9174 / 9180 | 2423 / 2426 |
| Shared Switch link → detail title and specimen area | 1819 / 1820 | 540 / 544 | 10468 / 10471 | 2593 / 2595 |
| Same shared link → default Switch usable | 2638 / 2641 | 1084 / 1086 | 14587 / 14601 | 5308 / 5310 |
| Same shared link → default source readable and copyable | 2019 / 2021 | 719 / 723 | 11504 / 11504 | 3492 / 3495 |
| Shared Accordion link → default example usable | 2595 / 2596 | 1115 / 1116 | 14290 / 14297 | 5439 / 5451 |
| Click Switch after home samples and fonts are ready → usable | 380 / 381 | 214 / 214 | 1624 / 1624 | 525 / 526 |
| Open Switch, change Demo → Description ready | 232 / 232 | 231 / 231 | 595 / 596 | 558 / 561 |
| Return home after viewing a specimen, type `switch` → matching link | 38 / 38 | 38 / 39 | 85 / 94 | 33 / 33 |

**The first search had two distinct endpoints.** On mobile, the test opened search and typed `switch` as soon as the home navigation links appeared. Previously the link and full count appeared together 93 / 95 ms after input. In the changed version the Switch link could open at 35 / 42 ms. The complete count and filters, including descriptions and search terms, were ready at 3114 / 3116 ms. Body or keyword matches absent from titles required the full data. The change shifted download time from initial display to this part of search.

### First visits to other Design pages

Each desktop URL opened with an empty cache. Timing ended when the element below appeared. Units and sample counts match the preceding table.

| Page → endpoint | Before, median / 75th percentile | After, median / 75th percentile |
| --- | ---: | ---: |
| Components → first topic link | 1561 / 1563 | 628 / 628 |
| Typefaces → first card’s type sample element | 1762 / 1764 | 732 / 732 |
| Indigo → copy color scale button | 1638 / 1640 | 594 / 594 |
| Studio Press button → standalone specimen link | 1562 / 1564 | 492 / 494 |
| Astryx Storybook → first collection link | 1843 / 1848 | 629 / 630 |

## Transfer changes

- The home index shrank from 3,805,685 to 398,268 bytes, or approximately 470 KB and 93 KB with gzip. The original positions of 8,606 items and routes to 33 Studio entries were preserved.
- Switch fetched one item detail file of about 5.9 KB gzipped in place of five provider bundles. In-frame resource counts fell from 69 to 28 for Switch and from 73 to 32 for Accordion. Switch frame response bodies fell from about 375 KB to 361 KB in total. Bundling shared modules primarily reduced requests and sequential waits.
- For Latin text the shared shell first used a 130 KB subset of the 2.06 MB font, keeping the original for Korean. The site symbols shrank from 1.15 MB to 6.8 KB. The header photo and tab icon together fell from about 124 KB to 28 KB compressed.

## Usability and data

| Check | Observation |
| --- | --- |
| Menu and catalog | Across 46 Design directory URLs, titles, selected menus, displayed counts and up to the first 48 body links matched between versions. Generated data matched the original content and order of all 8,606 items and every record for the 51 items with multiple providers. |
| Search and return | Checks covered the Korean query `스위치`, opening an Accordion result with Enter, Back and Forward, and focus on the original card. With category responses delayed, `switch → checkbox → switch` retained the last focused link. |
| Specimens and sources | A shared link opened a specific Base UI Switch example. The test toggled it, switched source files and compared clipboard contents with the displayed code. An invalid example URL restored the default and the selector worked. Older atlas and elements links, category links, original sources and related examples opened. |
| Slow requests and recovery | The default Switch worked with other providers and source requests blocked. Retry recovered a failed selected detail, including failure immediately after correcting an invalid reference URL. A late Accordion response left the subsequently opened Studio view intact. An Astryx hook displayed its example, source and parent link with the parent component list blocked. |
| Lists and mobile interaction | On a narrow screen the first 8 of 24 typeface cards initially showed samples. Scrolling to the bottom revealed the last sample. Keyboard focus stayed in the open Library drawer as data arrived. Reduced motion disabled autoplay and manual play and pause worked. |
| Persistence and display | A saved bookmark reopened from Saved after reload. Dark mode carried into new documents and specimen frames. The Latin sample and all 25 registered symbols matched the original rendered pixels at two weights. The header photo matched the original transparency outline at 25, 50 and 75 pixels. |
| Reproduction and fallback | Initial regeneration checks compared hashes for 75 target files and two fonts. After the cache compatibility fix, a separate import of the same snapshot matched all 18,911 release-candidate files under `elements/` byte for byte. The 42 bundled modules retained their dependencies and declarations. Switch worked with original modules when the bundle was blocked. [Regeneration and checks](../../../README.md#refresh-the-design-library) |
| Release cache compatibility | Chrome paired earlier Design HTML with new external files, then earlier preview HTML with new external files. In both cases Switch toggled on and off and the default source became readable and available to copy. |

### Shared pages

At the mobile first-visit 75th percentile, the Design link on site Home changed from 638 to 648 ms, the first note link on `/archive/` from 1095 to 1045 ms, the first on `/archive/note/` from 1097 to 1042 ms and the title and body on `/archive/note/?id=1` from 1308 to 1224 ms. All four met the PRD’s proposed tolerance. Checks also covered Korean text and persistence of a manual appearance choice. The article query describes the December 3 release. See the [current URL contract](../../policies/archive/note/note-data-contract.md#id-rules).

### Verification limits

Public before-and-after measurements covered simulated mobile first visits on three routes, with five visits per route for each deployed version. Timings for other pages, search, clicks from an open home and the shared shell came from the same local server. Only aggregates were retained locally. Analyzing individual browser runs again would require fresh measurements. Functional checks covered the listed samples. The [generated data check](../../../scripts/check-design-loading.mjs) compared the full dataset.

Unmeasured cases included the change in first Notes search time, the 0.10 s and 0.20 s targets for showing a name or pending state after selection, and the full set of ready-data filter, pagination and scroll restoration combinations. The source timing ran from opening the shared URL until the **default file** copy button became active. Copying a **different file** within the detail view was checked for content but the switch time was unmeasured. Field distributions, physical mobile devices and Safari performance still need verification.
