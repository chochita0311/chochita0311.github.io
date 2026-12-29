# GitHub Pages sitemap operations

Use this guide to deploy and submit the sitemap for `chochita0311.github.io` and diagnose fetch or indexing problems. Record the date, URLs, deployed revision and results of each check in the [sitemap verification history](../../plans/project/sitemap-verification.md). The [roadmap](../../plans/project/roadmap.md#near-term-priorities) tracks pending checks.

## Deployment and submission

Keep a single `sitemap.xml` at the site root. Google limits each sitemap to 50,000 URLs and 50 MB uncompressed. The [note maintenance workflow](../archive/note/note-maintenance-workflow.md#generated-outputs) defines which URLs to include and when to set `lastmod`. See [Google’s sitemap guidelines](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

1. **Before deployment**, [rebuild the static pages, browse and search indexes and sitemap](../archive/note/note-maintenance-workflow.md#core-workflow) together on a fresh checkout or whenever a note or public URL changes. If only the sitemap generator changed and the current browse index is already built, run `npm run generate:sitemap`. Even for a generator-only or `robots.txt` change, verify that the XML parses, every URL is absolute and belongs to this site, and the `Sitemap` directive points to the public sitemap. Run `node scripts/check-note-urls.mjs` to compare entries with published pages.
2. **After deployment**, parse the [public sitemap](https://chochita0311.github.io/sitemap.xml) and check that it lists final absolute URLs. A representative article must return HTTP 200 directly at its listed URL and declare that URL as canonical in the HTML. Check that [robots.txt](https://chochita0311.github.io/robots.txt) allows crawling and names the same sitemap. After a navigation change, disable JavaScript and follow Home → Notes → category → article through to the body.
3. **In Search Console**, open **Sitemaps → Add a new sitemap** for the verified URL-prefix property `https://chochita0311.github.io/`. Enter only `sitemap.xml` because the form supplies the prefix. Submit at initial publication, after major URL changes or after fixing a fetch error. For ordinary additions, update the file at the same address. Google periodically fetches a sitemap it has read successfully. See the [Sitemaps report guide](https://support.google.com/webmasters/answer/7451001?hl=en).

   If Google warns that the browser or app may be insecure, open Search Console with the owner account in a familiar [supported browser](https://support.google.com/accounts/answer/7675428?hl=en).

## Processing and troubleshooting

| Question | Check |
| --- | --- |
| Did Google read the sitemap? | Record the submission date, displayed last read date, status and discovered page count in the Sitemaps report. A submission confirmation acknowledges receipt. **Success** means Google fetched and read the file. Compare the discovered count with the URLs in that release. |
| Can Google fetch this URL now? | In **URL Inspection → Test live URL**, check whether crawling is allowed and whether the fetch succeeded for that exact URL. |
| Is this article indexed? | Inspect its canonical URL in **URL Inspection → Google index**. Check its index status and the Google-selected canonical. Google can also discover articles through internal links. See [URL Inspection](https://support.google.com/webmasters/answer/9012289?hl=en) and [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable). |

For **Couldn't fetch**, open the error details and run a live test on the submitted sitemap URL. Compare the results with the public HTTP response, `robots.txt`, **Settings → Crawl stats → Host status** and **Manual actions**. Google retries failed fetches for a few days. After fixing an identified problem, resubmit the same URL and check the original [Sitemaps report](https://support.google.com/webmasters/answer/7451001?hl=en).

If the live test succeeds while the report still fails without a specific reason, record both results and their times. If the discrepancy persists on recheck, you can take that evidence to the Search Console Help Community.

For a few important new or changed pages, you can use **URL Inspection → Request indexing** on each page. Repeated requests for the same URL do not speed up crawling. See [Google’s recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
