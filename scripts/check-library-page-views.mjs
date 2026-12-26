import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DOMParser, parseHTML } from "linkedom";
import routes from "../assets/js/archive/route.js";
import { observeLibraryPageViews } from "../assets/js/shell/page-views.mjs";

const read = (path) => readFile(new URL(".." + path, import.meta.url), "utf8");
const sitemap = new DOMParser().parseFromString(await read("/sitemap.xml"), "application/xml");
const paths = [...sitemap.querySelectorAll("loc")].map((loc) => new URL(loc.textContent).pathname);
const [first, second] = paths.filter((path) => routes.parsePathname(path).type === "note-detail");
assert.ok(first && second);

async function openPage(path) {
  const page = new EventTarget();
  page.top = page;
  page.ArchiveRoutes = routes;
  page.location = new URL(routes.canonicalUrl(path));
  page.document = parseHTML(await read(path + "index.html")).document;
  return page;
}

function observe(page) {
  const views = [];
  const stop = observeLibraryPageViews((...args) => views.push(args), page);
  return { views, stop };
}

for (const path of paths) {
  const page = await openPage(path);
  page.location.search = "?q=private-search&tag=private-tag";
  page.location.hash = "#search=private-fragment";
  page.document.title = "Results for private-search";
  page.document.referrer = "https://example.org/?q=private-referrer";
  const { views, stop } = observe(page);
  page.dispatchEvent(new Event("pageshow"));
  page.dispatchEvent(new Event("archive:page-shown"));
  assert.deepEqual(views, [[path]], path);
  stop();
}

const article = await openPage(first);
article.location.pathname += "index.html";
const { views, stop } = observe(article);
const commit = () => article.dispatchEvent(new Event("archive:page-shown"));
const detail = article.document.getElementById("archive-detail-view");
const list = article.document.getElementById("archive-list-view");
const metadata = article.document.head.querySelector('meta[property="og:url"]');
detail.removeAttribute("data-prerendered");
commit();
assert.deepEqual(views, [[first]], "Static and interactive article count once");

// Back or Forward can update the URL before the reader commits a new article.
article.location.pathname = second;
article.dispatchEvent(new Event("popstate"));
commit();
assert.deepEqual(views, [[first]], "A pending URL cannot claim an opening");

function display(path) {
  article.location.pathname = path;
  metadata.setAttribute("content", routes.canonicalUrl(path));
  detail.hidden = routes.parsePathname(path).type !== "note-detail";
  list.hidden = !detail.hidden;
  commit();
}

display(second);
display(first);
assert.deepEqual(views, [[first], [second], [first]]);
display(routes.buildNoteListPath());
article.location.search = "?q=private-search&view=grid";
commit();
display(first);
commit();
assert.deepEqual(views, [[first], [second], [first], [first]], "Reopening from a list counts");

const restore = () =>
  article.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
restore();
commit();
assert.deepEqual(views.at(-1), [first]);
assert.equal(views.length, 5, "Restoring a cached document counts once");
stop();
display(second);
restore();
assert.equal(views.length, 5, "A detached observer stays silent");

async function excluded(path, change, reason) {
  const page = await openPage(path);
  change(page);
  const { views, stop } = observe(page);
  page.dispatchEvent(new Event("archive:page-shown"));
  assert.deepEqual(views, [], reason);
  stop();
}
await excluded(first, (page) => (page.top = {}), "Embedded article");
await excluded("/privacy/", () => {}, "Privacy settings");
await excluded("/", (page) => delete page.ArchiveRoutes, "Missing routing script");
await excluded(
  "/",
  (page) => {
    page.ArchiveRoutes = { ...routes, displayedPage: undefined };
  },
  "Cached routing script without display verification",
);
await excluded(
  first,
  (page) => (page.document.getElementById("archive-detail-view").hidden = true),
  "Hidden article",
);
for (const path of [first, routes.buildArchiveHomePath()]) {
  await excluded(
    path,
    (page) => page.document.getElementById("archive-detail-view").setAttribute("aria-busy", "true"),
    "A pending note heading cannot claim the previous URL",
  );
}
await excluded(
  first,
  (page) => (page.location.pathname = first.replace(/[^/]+\/$/, "unknown-note/")),
  "Unknown article in a published collection",
);
await excluded(
  "/archive/note/",
  (page) => (page.location.search = "?category=Technology"),
  "Legacy redirect",
);
await excluded(
  first,
  (page) => {
    page.document = parseHTML(
      '<html><head><link rel="canonical" href="' +
        routes.canonicalUrl(second) +
        '"></head><body></body></html>',
    ).document;
  },
  "Article redirect",
);
for (const url of [
  "https://example.org/",
  "http://127.0.0.1:4173/",
  "http://chochita0311.github.io/",
  routes.canonicalUrl("/other-project/"),
]) {
  await excluded(
    "/",
    (page) => {
      page.location = new URL(url);
      page.document.head.querySelector('meta[property="og:url"]').setAttribute("content", url);
    },
    url,
  );
}

console.log(`Verified ${paths.length} published paths, article transitions and excluded contexts.`);
