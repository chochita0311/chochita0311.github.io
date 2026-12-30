# Sitemap verification history

Each entry describes the deployment and Search Console observations at the stated time. Use [sitemap operations](../../policies/project/sitemap-operations.md) for the procedure and the [roadmap](roadmap.md#near-term-priorities) for pending checks.

## December 9, 2026 submission

After the new article URLs went live, `sitemap.xml` was resubmitted in Google Search Console. Google acknowledged the submission and fetched the file in a live test. The Sitemaps report still showed **Couldn't fetch** and **0 discovered pages** that day, without identifying a cause. Times below are Korea Standard Time (KST).

### Submitted URLs

The repository first included a sitemap on April 18, 2026. In the earlier sitemap, `/archive/note?id=95` redirected with HTTP 301 to `/archive/note/?id=95`. The initial HTML supplied the list title, description and canonical URL. Even after JavaScript opened the article, the sharing title and description still described the list. [First sitemap commit](https://github.com/chochita0311/chochita0311.github.io/commit/89c2945a235d75e342f479e6a46b5a36d8edb7a3) · [Earlier Notes HTML](https://github.com/chochita0311/chochita0311.github.io/blob/1728160d/archive/note/index.html)

The December 9 deployment served the article title, summary, body and canonical URL in HTML at `/archive/note/<category>/<collection>/<slug>/`. The path identified the collection and article for direct visits and sharing. The December submission listed these new URLs at the same `/sitemap.xml` location. [Deployment commit](https://github.com/chochita0311/chochita0311.github.io/commit/0bd4c8af84cbfdd0dbfa2b902b944b05a8a8752b) · [Google’s URL structure guidance](https://developers.google.com/search/docs/crawling-indexing/url-structure)

The submitted file contained **111 URLs** for 98 notes, two categories, seven collections and four main entrances. Design used fragments on one page, so only `/archive/design/` appeared. Only the 98 notes had `lastmod` dates. The [public sitemap](https://chochita0311.github.io/sitemap.xml) returned HTTP 200 with `application/xml`. All 111 URLs returned the deployed HTML with HTTP 200 and no redirect. The 98 notes and nine taxonomy pages declared their own canonical URLs in the initial HTML. The Notes entrance shared its HTML with category queries and omitted the initial canonical. [robots.txt](https://chochita0311.github.io/robots.txt) returned HTTP 200, allowed all crawling and pointed to the same sitemap.

### Search Console observations

Google sign-in in the automated browser displayed a warning that the browser or app might be insecure.

| Check | Observation |
| --- | --- |
| Sitemaps report | The previous submission date was October 3. Resubmission of the same URL on December 9 produced a confirmation and updated the submission date. The list showed **Couldn't fetch** with a blank last read date. Details showed December 9 as the last read date, a message that the sitemap could not be read and 0 discovered pages. No specific cause was given. |
| Live sitemap inspection | At 11:43 on December 9 the Google smartphone inspection tool reported that crawling was allowed and the fetch succeeded. |
| Site and Home indexing | As of December 4, one page was indexed under **All known pages**. Home inspection on December 9 reported that the URL was on Google. The recorded last crawl was October 3 at 18:08. Google selected Home itself as canonical. |
| Notes entrance and [Elasticsearch article](https://chochita0311.github.io/archive/note/technology/data-engineering/elasticsearch-text-and-keyword-search/) | Both URLs were unknown to Google in the index inspection. Live tests that day found both eligible for indexing. The article fetch succeeded at 12:03 and the article declared itself canonical. At 12:06 the rendered Notes entrance included category links and links to actual articles. |
| Host and manual actions | Crawl stats updated December 7 showed no host problems in the preceding 90 days. All 110 recorded requests returned HTTP 200 and had the refresh purpose. The Manual actions report showed no detected issues. |

Zero referred to the **URLs Google read from that sitemap**. Home was already indexed. A live fetch established access at the time of inspection. Each article needs its own index inspection to determine whether it appears in the search index. [Sitemaps report](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fchochita0311.github.io%2F) · [Page indexing report](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Fchochita0311.github.io%2F)

### Internal links before and after deployment

At 13:26, following links in the initial public HTML from Home reached four pages — Home, Archive, Notes and Design. The Notes entrance added category and article links after JavaScript ran. Generating links to English and Technology in the initial Notes HTML made all 111 URLs, including the 98 notes, reachable in the same local test. The mobile Home body’s **Notes** link also pointed to this entrance. [Static category links](https://github.com/chochita0311/chochita0311.github.io/commit/5ed6ac0f86b218c42b579ed232519ebb800a2dcc) · [Home Notes link](https://github.com/chochita0311/chochita0311.github.io/commit/cedadabcc00bd9c2ecd06bf97bb792188e765a8f)

At 13:38 the same walk from public Home reached **all 111 URLs**. Every URL returned HTTP 200 without a redirect and its HTML matched the deployed commit byte for byte. Public `robots.txt` named the same XML sitemap. Only the 98 notes had modification dates. The mistyped path `/archive/not/technology` returned HTTP 404.

With JavaScript disabled in mobile and desktop Chrome, following **Notes → Technology → Elasticsearch article** from the Home body led to a readable article. [Pages deployment](https://github.com/chochita0311/chochita0311.github.io/actions/runs/48229756015) · [Public Notes entrance](https://chochita0311.github.io/archive/note/)

This established discovery through internal links. A subsequent [Search Console check](roadmap.md#near-term-priorities) was still needed to establish whether Google revisited the site, processed the sitemap or indexed individual articles.

## December 9, 2026 About deployment

At 20:28 KST the check of `86e9db59` covered public Home, [About](https://chochita0311.github.io/about/), a [representative Spring article](https://chochita0311.github.io/archive/note/technology/spring/spring-jdbc-template-batch-writes/), the About stylesheet, FLO icon, sitemap and `robots.txt`. Every response returned HTTP 200 without a redirect and matched the deployed file byte for byte. The [Pages deployment](https://github.com/chochita0311/chochita0311.github.io/actions/runs/48291210728) succeeded. The managed job displayed a Node.js 20 end-of-support notice for `actions/upload-artifact@v4`.

The [public sitemap](https://chochita0311.github.io/sitemap.xml) then contained **112 URLs** and 98 article `lastmod` dates. The new `/about/` entry had no modification date. [robots.txt](https://chochita0311.github.io/robots.txt) pointed to the same sitemap. Search Console reprocessing and About indexing remained separate open checks.

## December 19, 2026 Notes and stylesheet deployment

The [Pages deployment](https://github.com/chochita0311/chochita0311.github.io/actions/runs/50474492521) for [`ca0695e1`](https://github.com/chochita0311/chochita0311.github.io/commit/ca0695e16aa571a4e9b37fb70c64508836ddadd3) succeeded. At 19:10 KST, all 16 checked URLs on `https://chochita0311.github.io` returned HTTP 200 without redirects. Each response body matched the corresponding committed file byte for byte.

- Pages checked were [Home](https://chochita0311.github.io/), [About](https://chochita0311.github.io/about/), [Archive](https://chochita0311.github.io/archive/), [Notes](https://chochita0311.github.io/archive/note/), the [Kafka article](https://chochita0311.github.io/archive/note/technology/messaging/kafka-partitions-and-consumer-groups/) and [Design](https://chochita0311.github.io/archive/design/).
- The search script matched at both `/assets/js/note/search.js` and the linked `/assets/js/note/search.js?v=reading-8`. Under `/assets/css/`, checks covered `tokens.css?v=shell-fonts-3`, `semantic.css?v=reading-5`, `base.css?v=reading-6`, `layouts.css?v=library-5`, `components.css?v=library-5` and the cached HTML entry `app.css?v=library-5`.
- The [sitemap](https://chochita0311.github.io/sitemap.xml) parsed as XML with **114 unique absolute site URLs** and 99 article modification dates. The Kafka article declared its listed URL as canonical. [robots.txt](https://chochita0311.github.io/robots.txt) allowed crawling and pointed to the same sitemap.

The check verified delivery of the sampled files. It did not measure visitor latency or establish whether Google had processed the sitemap or indexed the articles. The [Search Console follow-up](roadmap.md#near-term-priorities) remains open.

## December 20, 2026 AI Engineering article deployment

GitHub reported success for `f88f8634` and last updated the completed Pages run at 17:04:36 KST. Between 17:04:42 and 17:04:44 KST, the 12 site paths changed by that commit and `robots.txt` returned HTTP 200 without redirects. All 13 response bodies matched the committed files byte for byte, and the article declared its listed URL as canonical. The managed build warned that `actions/upload-artifact@v4` targets deprecated Node.js 20 and was forced to run on Node.js 24. [Pages deployment](https://github.com/chochita0311/chochita0311.github.io/actions/runs/50599642527) · [Reinforcing My First Agent Skill](https://chochita0311.github.io/archive/note/technology/ai-engineering/reinforcing-my-first-agent-skill/)

The public sitemap grew from 115 URLs observed at 16:58:56 KST on `c41c4c0b` to 116 unique absolute URLs. It contained 101 article modification dates, including `2026-12-20` for the new article. `robots.txt` allowed crawling and pointed to the same sitemap. Google’s sitemap processing and article indexing remain unverified. [Sitemap](https://chochita0311.github.io/sitemap.xml) · [robots.txt](https://chochita0311.github.io/robots.txt) · [Search Console follow-up](roadmap.md#near-term-priorities)

## December 21, 2026 skill review article deployment

At 22:28 KST, the new article URL returned HTTP 404 on the previous Pages revision, `cfb22e38`. The predecessor and sitemap returned HTTP 200 and matched that revision byte for byte. The public sitemap then contained 116 URLs.

The Pages run for [`ae16d648`](https://github.com/chochita0311/chochita0311.github.io/commit/ae16d6481fd4d680799cced6a9767d1225d4178a) succeeded and was last updated at 22:38:40 KST. Between 22:39:00 and 22:39:02 KST, the 12 paths published by that commit and `robots.txt` returned HTTP 200 without redirects. All 13 response bodies matched the committed files byte for byte. The article declared its listed canonical URL, and the diagram was served as `image/svg+xml`. The managed build warned that `actions/upload-artifact@v4` targets deprecated Node.js 20 and was forced to run on Node.js 24. [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/50812922311) · [Reviewing the Skill That Improves Skills](https://chochita0311.github.io/archive/note/technology/ai-engineering/reviewing-the-skill-that-improves-skills/)

The public sitemap parsed as XML with 117 unique absolute site URLs and 102 article modification dates. The new article’s `lastmod` was `2026-12-21`. `robots.txt` allowed crawling and named the same sitemap. Google’s sitemap processing and article indexing remain open. [Sitemap](https://chochita0311.github.io/sitemap.xml) · [robots.txt](https://chochita0311.github.io/robots.txt) · [Search Console follow-up](roadmap.md#near-term-priorities)

## December 27, 2026 Notes and Home loading deployment

Before the push, the [Home page](https://chochita0311.github.io/), [Notes entrance](https://chochita0311.github.io/archive/note/), [MySQL article](https://chochita0311.github.io/archive/note/technology/database/mysql-index-and-query-planning/), [sitemap](https://chochita0311.github.io/sitemap.xml) and [robots.txt](https://chochita0311.github.io/robots.txt) returned HTTP 200 and matched `b72d8a9b` at 02:37:35–02:37:36 KST. The [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/51983898365) for [`e7b907c8`](https://github.com/chochita0311/chochita0311.github.io/commit/e7b907c859083fb7e15fba8b380b984b57dddee7) succeeded. The deploy job finished at 02:39:51 KST. The managed build warned that `actions/upload-artifact@v4` targets deprecated Node.js 20 and was forced to run on Node.js 24.

From 02:40:10 to 02:40:21 KST, all 145 public URLs checked returned HTTP 200 without redirects. Their response bodies matched the committed files byte for byte. The 143 distinct files comprised 117 changed HTML pages, 24 changed JavaScript and CSS assets, the sitemap and `robots.txt`. The pages used two versioned URLs each for `analytics-totals.css` and `archive/route.js`. The two query strings for each file returned identical bytes. All 102 articles and ten category or collection pages declared their own canonical URLs.

The public sitemap still contained 117 unique absolute site URLs and 102 article modification dates. It included Design and excluded Privacy. The HTML checks included Privacy and excluded the unchanged Design page. `robots.txt` allowed crawling and pointed to the public sitemap. From 02:40:18 to 02:40:20 KST in Ego Lite with JavaScript disabled, the check focused each link programmatically and pressed Enter to follow Home → Notes → [Technology](https://chochita0311.github.io/archive/note/technology/) → MySQL. The article body included `SHOW COLUMNS`. This check did not test Tab order.

These checks establish delivery from the sampled connection. The [delayed loading and reading checks](../design/design-plan.md#december-27-notes-and-home-loading) ran locally. Live visitor totals, field performance and [Google processing and indexing](roadmap.md#near-term-priorities) were outside the deployment checks.

## December 27, 2026 AI Engineering articles

The [Pages run for the baseline](https://github.com/chochita0311/chochita0311.github.io/actions/runs/51984354669) finished deploying `29984a6f` at 02:43:45 KST. At 03:39:45–47 KST, Home, the Notes entrance, the skill refinement article, the sitemap and `robots.txt` all returned HTTP 200 and matched that revision byte for byte. A check initially missed the article’s canonical URL because it expected the link attributes in a different order. The corrected check at 03:40:03 KST confirmed the canonical URL and all five matches. A repeat at 03:44:33–34 KST also found no redirects. The sitemap listed 117 URLs and 102 article dates.

The [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/51992181069) for [`ded2714b`](https://github.com/chochita0311/chochita0311.github.io/commit/ded2714bf14448687b45738c87ca92f4f90b58e2) succeeded. The deploy job finished at 03:48:16 KST. This release added [How I Started Sharing Context Across Repositories](https://chochita0311.github.io/archive/note/technology/ai-engineering/sharing-context-across-repositories/) and revised [Reinforcing My First Agent Skill](https://chochita0311.github.io/archive/note/technology/ai-engineering/reinforcing-my-first-agent-skill/). The managed build warned that `actions/upload-artifact@v4` targets deprecated Node.js 20 and was forced to run on Node.js 24.

From 03:48:37 to 03:48:43 KST, all 127 public URLs checked returned HTTP 200 without redirects. The response bodies matched the committed files byte for byte. The 126 changed files comprised 118 HTML pages, two Markdown notes, the shared context diagram and its JSON model, three generated JSON files and the sitemap. The check also included `robots.txt`. All 103 articles and ten category or collection pages declared their listed canonical URLs. The diagram was served as `image/svg+xml`.

The [public sitemap](https://chochita0311.github.io/sitemap.xml) parsed as XML with 118 unique absolute site URLs and 103 article modification dates. Both articles had `lastmod` set to `2026-12-27`. [robots.txt](https://chochita0311.github.io/robots.txt) allowed crawling and pointed to the same sitemap.

At 03:50:16–17 KST, with JavaScript disabled and external scripts blocked in Ego Lite, the check focused each link programmatically and pressed Enter to follow Home → Notes → Technology → AI Engineering → the new article → the revised article. Both article bodies were visible. This check did not test Tab order. These observations cover delivery from the sampled connection. [Google processing and indexing](roadmap.md#near-term-priorities) remain open.

## December 27, 2026 first harness article

At 23:11:09–10 KST, public Home, the Notes entrance, AI Engineering, the sitemap and `robots.txt` returned HTTP 200 without redirects and matched [the prior revision](https://github.com/chochita0311/chochita0311.github.io/commit/46d7266bbd5011504f457f2c73a6feff909d4a84). Its sitemap contained 118 unique URLs and 103 article dates.

The [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/52121128310) for [`eea9053c`](https://github.com/chochita0311/chochita0311.github.io/commit/eea9053c71cb1bb2ac0ead01f58602cb0b084297) finished deploying at 23:15:18 KST. This release added [How I Built My First Coding Agent Harness](https://chochita0311.github.io/archive/note/technology/ai-engineering/how-i-built-my-first-coding-agent-harness/).

From 23:15:26 to 23:15:39 KST, all 129 public requests returned HTTP 200 without redirects and matched the committed files byte for byte. The check covered the 128 changed files and [`robots.txt`](https://chochita0311.github.io/robots.txt). The changed files comprised 119 HTML pages, three generated JSON files, two SVGs, two JSON diagram models, the Markdown article and the sitemap. Both SVGs were served as `image/svg+xml`. All 104 articles and ten category or collection pages declared their listed canonical URLs.

The [public sitemap](https://chochita0311.github.io/sitemap.xml) parsed as XML with 119 unique absolute site URLs and 104 article dates. The new article had `lastmod` set to `2026-12-27`. The crawler rules allowed access and named the same sitemap.

The first browser check read the page before navigation finished. A later attempt timed out on a hidden menu link. At 23:17:03–04 KST, with JavaScript disabled in Ego Lite, the check waited for the visible links and focused each one programmatically before pressing Enter. Home → Notes → Technology → AI Engineering → the new article reached the revised body with seven static Contents links. This check covered the sampled connection and did not test Tab order. [Search Console processing and indexing](roadmap.md#near-term-priorities) remain open.

## December 28, 2026 design tokens article

At 13:22:12 KST, public Home, Notes, AI Engineering, the sitemap and `robots.txt` returned HTTP 200 at their requested URLs and matched [the previous revision](https://github.com/chochita0311/chochita0311.github.io/commit/159485a66e4fe5c3e95444eaee7bb24e50dd72a5) byte for byte. That sitemap listed 119 URLs and 104 article dates.

The [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/52224146283) for [`98aeee88`](https://github.com/chochita0311/chochita0311.github.io/commit/98aeee88b18dd9b449e88401d6c9ca09d169114b) finished deploying at 13:27:17 KST. This release added [How I Learned Design Tokens While Building My GitHub Blog](https://chochita0311.github.io/archive/note/technology/ai-engineering/how-i-learned-design-tokens-while-building-my-notes-site/).

From 13:27:31 to 13:27:43 KST, all 128 public requests returned HTTP 200 at their requested URLs. The response bodies matched the committed files byte for byte. The check covered the 127 changed files and [`robots.txt`](https://chochita0311.github.io/robots.txt). The changed files comprised 120 HTML pages, three generated JSON files, two SVGs, one Markdown article and the sitemap. Both SVGs were served as `image/svg+xml`. All 105 articles and ten category or collection pages declared their listed canonical URLs.

The [public sitemap](https://chochita0311.github.io/sitemap.xml) parsed as XML with 120 unique absolute site URLs and 105 article modification dates. The new article had `lastmod` set to `2026-12-28`. The crawler rules allowed access and named the same sitemap.

The first browser check compared public links against the local preview address and stopped before navigation. After correcting the origin, the check followed Home → Notes → Technology → AI Engineering → the new article from 13:28:09 to 13:28:25 KST. With JavaScript disabled in Ego Lite, it selected visible links programmatically and pressed Enter. The article showed the revised text, seven Contents links, two loaded figures and two references. These checks cover the sampled connection. Tab order was outside the check. [Search Console processing and indexing](roadmap.md#near-term-priorities) remain open.

## December 29, 2026 Storage and data compression

Technology → Storage added [Data Compression with Zstandard and APFS](https://chochita0311.github.io/archive/note/technology/storage/data-compression-with-zstandard-and-apfs/), [note 106](../../../NOTES/Technology/Storage/Data%20Compression%20with%20Zstandard%20and%20APFS.md). The article uses synthetic quotes to compare a Zstandard archive for transfer with a transparently compressed Mac copy for repeated reads.

At 16:48:44–45 KST, public Home, Notes, Technology, the sitemap and `robots.txt` returned HTTP 200 and matched [the preceding revision](https://github.com/chochita0311/chochita0311.github.io/commit/f832c3e36acfff67b8563b659d637824af8fc19c) byte for byte. Its [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/52224810943) had completed on December 28. That sitemap had 120 URLs and 105 article dates. The new collection and article URLs both returned HTTP 404 before publication.

At 16:47 KST, a local run on macOS 26.7.3 with Python 3.9.6 and Zstandard 1.5.7 reproduced the two-row and 200,000-row examples. The two rows went from 106 B to 78 B at level 3. The larger input and the transparent copy both read as 11,488,890 B. Their allocations were 11,220 KiB and 1,656 KiB on this APFS volume. The archive was 189,570 B. Reading the Mac copy and decompressing the archive each returned the original bytes. The 9,568 B figure is the stored length of the second chunk. The check left actual SSD traffic and the earlier cached read timings unmeasured.

The reference check found a missing `ditto` anchor and source ranges that missed the cited lines. The article now links to the manual section and the verified ranges in Zstandard 1.5.7 and a fixed XNU revision. At 16:53 KST, both inputs produced byte-identical level 3 files with and without `-3`. The three two-row archives each had 15 B outside the literal data and sequence section. The revised text specifies which fields account for those bytes.

At 16:53 KST, adding the note, four SVGs and four models to a copy of the preceding revision and rebuilding with Node 24.15.0 reproduced the 126 generated outputs except the search index's `generatedAt` timestamp. The comparison covered all 135 files in the release. At 16:55:03 KST, local Chrome 156 at 1,280 and 390 CSS pixels reached all 32 Contents targets and loaded the four figures in the final candidate.

The [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/52477068770) for [`abdcc266`](https://github.com/chochita0311/chochita0311.github.io/commit/abdcc26673ba3856dec28f9896a04d994aa87fb3) finished deploying at 16:57:46 KST. GitHub reported success at 16:57:47. From 16:58:02 to 16:58:12 KST, the 135 changed files and [`robots.txt`](https://chochita0311.github.io/robots.txt) all returned HTTP 200 directly and matched the commit byte for byte. The four SVGs were served as `image/svg+xml`. All 106 articles and eleven category or collection pages declared their listed canonical URLs.

The [public sitemap](https://chochita0311.github.io/sitemap.xml) had 122 unique absolute URLs and 106 article dates. It included [Storage](https://chochita0311.github.io/archive/note/technology/storage/) and note 106 with `lastmod` set to `2026-12-29` for the article. The crawler rules allowed access and named the same sitemap.

The first browser check mishandled relative links and showed dynamic Contents buttons at the destination. At 16:59:39–41 KST, a fresh pass in the same Ego Lite space disabled scripts before each navigation and resolved links against the current page. Programmatic focus and Enter followed Home → Notes → Technology → Storage → the article. The static article showed 32 Contents links, four figures and ten sources. The check covered this route on one connection. Tab order was outside its scope. [Search Console processing and indexing](roadmap.md#near-term-priorities) remain open.

## December 30, 2026 web hosting article

[Choosing Free and Low-Cost Web Hosting](https://chochita0311.github.io/archive/note/technology/software-engineering/choosing-free-and-low-cost-web-hosting/) joined the [Software Engineering collection](https://chochita0311.github.io/archive/note/technology/software-engineering/) as [note 107](../../../NOTES/Technology/Software%20Engineering/Choosing%20Free%20and%20Low-Cost%20Web%20Hosting.md). At 17:02 KST, before publication, the article URL returned HTTP 404. The [public sitemap](https://chochita0311.github.io/sitemap.xml) contained 122 URLs and 106 article dates.

One local draft listed the Quick Tunnel example’s loopback address as a source. The final command uses the HTTP default for `localhost:8080`. The 28 entries in References matched the links in the article. All 37 Contents entries reached their headings at widths of 320, 390 and 1,440 CSS pixels. The nine checklist labels each fit on one line. On macOS, SQLite 3.51.0 returned `123` both times and switched from a scan of `reports` to a lookup using `reports_owner`. The review did not measure D1 usage or open a public tunnel.

The [Pages workflow](https://github.com/chochita0311/chochita0311.github.io/actions/runs/52709621574) deployed [`8149285e`](https://github.com/chochita0311/chochita0311.github.io/commit/8149285e609495124feef8b1508866cced5b2244) at 17:14:14 KST. From 17:14:38 to 17:14:40 KST, 23 public URLs returned HTTP 200 without redirects. Home, About, Privacy, Design, both Notes entrances, Technology, Software Engineering, the article HTML and Markdown, eight SVGs, the browse index, the analytics route map, the sitemap and [robots.txt](https://chochita0311.github.io/robots.txt) matched the package built locally with Node.js 24.15.0 byte for byte. The search index matched after excluding its build timestamp.

The sitemap added only the new article, bringing the totals to **123 unique absolute URLs and 107 article dates**. The article declared its own canonical URL and had `lastmod` set to `2026-12-30`. The crawler rules allowed access and named the same sitemap. Opening the article from the public collection at 390 CSS pixels loaded the committed Markdown for ID 107, all 16 tables and eight figures. [Search Console processing and indexing](roadmap.md#near-term-priorities) remain unverified.
