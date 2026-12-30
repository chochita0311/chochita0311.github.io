import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { DOMParser, parseHTML } from "linkedom";
import routes from "../assets/js/archive/route.js";
import { noteIndex } from "../assets/js/note/index-data.mjs";
import { publicRoot } from "./library-test-pages.mjs";

const read = (path) => readFile(new URL(path, publicRoot), "utf8");
const checkedMedia = new Set();

async function readPage(path) {
  const { document } = parseHTML(await read(path.slice(1) + "index.html"));
  const page = new URL(routes.canonicalUrl(path));
  for (const [selector, attribute] of [
    ["img", "src"],
    ['link[rel="icon"], link[as="image"]', "href"],
    ['meta[property="og:image"], meta[name="twitter:image"]', "content"],
    ["#home-film", "poster"],
    ["#home-film", "data-src"],
  ]) {
    for (const element of document.querySelectorAll(selector)) {
      const source = element.getAttribute(attribute);
      assert.ok(source, `${selector} needs ${attribute} on ${path}`);
      const url = new URL(source, page);
      if (url.origin !== page.origin || checkedMedia.has(url.pathname)) continue;
      const file = new URL(url.pathname.slice(1), publicRoot);
      assert.ok((await stat(file)).isFile(), `Expected a media file at ${source} on ${path}`);
      checkedMedia.add(url.pathname);
    }
  }
  return document;
}

const notes = JSON.parse(await read("assets/generated/archives-index.json"));
const sitemap = new DOMParser().parseFromString(await read("sitemap.xml"), "application/xml");
const robots = await read("robots.txt");
const sitemapLocations = [...robots.matchAll(/^\s*Sitemap:[ \t]*(\S+)/gim)].map(
  (match) => match[1],
);
assert.ok(
  sitemapLocations.includes(routes.canonicalUrl("/sitemap.xml")),
  "robots.txt must point to the published sitemap",
);
const urls = [...sitemap.querySelectorAll("loc")].map((loc) => loc.textContent);
const noteUrls = new Set(
  notes.map((note) => routes.canonicalUrl(routes.buildNoteDetailPath(note))),
);
for (const entry of sitemap.querySelectorAll("url")) {
  const loc = entry.querySelector("loc").textContent;
  if (!noteUrls.has(loc)) {
    assert.equal(entry.querySelector("lastmod"), null, `Non-article sitemap date at ${loc}`);
  }
}
assert.equal(noteUrls.size, notes.length, "Note permalinks must be unique");
assert.equal(new Set(urls).size, urls.length, "Duplicate sitemap URL");
assert.deepEqual(
  new Set(urls.filter((url) => routes.parsePathname(new URL(url).pathname).type === "note-detail")),
  noteUrls,
);
assert.ok(
  !urls.some((url) => new URL(url).pathname.startsWith("/archive/note") && new URL(url).search),
  "Query URL in the Notes sitemap",
);
const scopes = new Map();
const collections = new Map();
for (const note of notes) {
  const key = routes.buildCollectionPath(note.category, note.collection);
  if (!collections.has(key)) collections.set(key, []);
  collections.get(key).push(note);
}
const directNeighbors = new Map();
for (const collection of collections.values()) {
  // A direct article opens against the browser's collection order.
  const ordered = noteIndex.sortNotes(collection);
  for (const [index, note] of ordered.entries()) {
    directNeighbors.set(note.id, { previous: ordered[index - 1], next: ordered[index + 1] });
  }
}

for (const base of ["/archive/note", "/archive/note/"]) {
  const list = new URL(base, routes.canonicalUrl("/"));
  const oldUrl = new URL("?id=95", list);
  const route = routes.parseCurrentLocation(oldUrl);
  assert.deepEqual(route, routes.parseCurrentLocation(list), "An ID query opens the Notes list");
  assert.equal(routes.buildPathForState(route), "/archive/note/");
}
assert.throws(() => routes.buildNoteDetailPath(95), /category, collection and slug/);

for (const note of notes) {
  const segments = note.path.split("/");
  assert.deepEqual(segments.slice(1, 3), [note.category, note.collection]);
  const categoryPath = "/archive/note/" + encodeURIComponent(routes.folderSlug(segments[1])) + "/";
  const collectionPath = categoryPath + encodeURIComponent(routes.folderSlug(segments[2])) + "/";
  const path = collectionPath + encodeURIComponent(note.slug) + "/";
  for (const scope of [categoryPath, collectionPath]) {
    if (!scopes.has(scope)) scopes.set(scope, new Set());
    scopes.get(scope).add(path);
  }
  const canonical = "https://chochita0311.github.io" + path;
  assert.equal(routes.buildNoteDetailPath(note), path);
  const current = routes.resolveScope(
    routes.parseCurrentLocation(new URL(canonical + "?id=999999&category=wrong")),
    notes,
  );
  assert.equal(current.noteSlug, note.slug);
  assert.equal(current.category, note.category);
  assert.equal(current.collection, note.collection);
  assert.equal(current.type, "note-detail");
  const document = await readPage(path);
  assert.equal(document.querySelectorAll('link[rel="canonical"]').length, 1, path);
  assert.equal(
    document.querySelector('link[rel="canonical"]').getAttribute("href"),
    canonical,
    path,
  );
  assert.equal(document.querySelector('meta[property="og:url"]').content, canonical, path);
  assert.equal(document.querySelector('meta[name="description"]').content, note.summary, path);
  assert.equal(document.title, note.title + " | Chocheetah");
  assert.equal(document.getElementById("note-title").textContent, note.title);
  assert.equal(document.getElementById("archive-detail-view").hidden, false);
  assert.ok(document.getElementById("note-content").textContent.trim(), path);
  assert.deepEqual(
    [...document.querySelectorAll(".note-detail__breadcrumbs a")].map((a) =>
      a.getAttribute("href"),
    ),
    [categoryPath, collectionPath],
  );
  for (const link of document.querySelectorAll("#note-outline a")) {
    assert.ok(
      document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1))),
      path,
    );
  }
  for (const [direction, neighbor] of Object.entries(directNeighbors.get(note.id))) {
    const link = document.querySelector(`a.note-detail__nav--${direction}`);
    assert.equal(
      link?.getAttribute("href") ?? null,
      neighbor ? routes.buildNoteDetailPath(neighbor) : null,
      `${path} ${direction} follows the browser collection order`,
    );
  }
}

const scopeUrls = urls.filter((url) =>
  ["note-category", "note-collection"].includes(routes.parsePathname(new URL(url).pathname).type),
);
assert.deepEqual(new Set(scopeUrls), new Set([...scopes.keys()].map(routes.canonicalUrl)));
const aboutPath = "/about/";
const entrances = ["/", aboutPath, "/archive/", "/archive/note/", "/archive/design/"].map(
  routes.canonicalUrl,
);
assert.deepEqual(new Set(urls), new Set([...entrances, ...scopeUrls, ...noteUrls]));
for (const [path, articles] of scopes) {
  const canonical = routes.canonicalUrl(path);
  const document = await readPage(path);
  assert.equal(document.querySelector('link[rel="canonical"]').getAttribute("href"), canonical);
  assert.equal(document.querySelector('meta[property="og:url"]').content, canonical);
  assert.equal(document.getElementById("archive-list-view").hidden, false);
  const scope = routes.resolveScope(routes.parseCurrentLocation(new URL(canonical)), notes);
  const query = new URLSearchParams({
    id: "95",
    category: scope.category,
    q: "example",
    tag: "test",
    view: "grid",
  });
  if (scope.collection) query.set("collection", scope.collection);
  const legacy = routes.parseCurrentLocation(new URL("/archive/note/?" + query, canonical));
  assert.equal(routes.buildPathForState(legacy), path + "?view=grid&q=example&tag=test");
  assert.deepEqual(
    new Set(
      [...document.querySelectorAll("#archive-note-list [data-note-link]")].map((a) =>
        a.getAttribute("href"),
      ),
    ),
    articles,
  );
  assert.equal(
    document.title,
    document.getElementById("archive-scope-title").textContent + " notes | Chocheetah",
  );
}

const home = await readPage("/");
assert.ok(home.querySelector("video#home-film"), "Home film");
assert.ok(home.querySelector("button#film-toggle .icon"), "Home film playback control");
const noteEntrance = home.querySelector(`.home-sections a[href="${routes.buildNoteListPath()}"]`);
assert.ok(noteEntrance && !noteEntrance.closest("[hidden], [inert]"), "Notes link on Home");
assert.ok(
  home.querySelector(`.topbar__nav a[href="${aboutPath}"]`),
  "About link in primary navigation",
);
assert.ok(
  home.querySelector(`#library-dialog a[href="${aboutPath}"]`),
  "About link in Library drawer",
);
assert.equal(
  home.querySelector(`main a[href="${aboutPath}"]`),
  null,
  "About links belong in navigation",
);
const about = await readPage(aboutPath);
const aboutUrl = routes.canonicalUrl(aboutPath);
assert.equal(about.querySelector('link[rel="canonical"]').getAttribute("href"), aboutUrl);
assert.equal(about.querySelector('meta[property="og:url"]').content, aboutUrl);
for (const path of ["/archive/", "/archive/design/", "/privacy/"]) await readPage(path);
const shared = await readPage("/archive/note/");
const directory = shared.querySelector('main nav[aria-label="Note categories"]');
assert.ok(directory && !directory.closest("[hidden], [inert]"), "Visible static category links");
const categories = [...new Set(notes.map((note) => note.category))].sort((a, b) =>
  a.localeCompare(b),
);
assert.deepEqual(
  [...directory.querySelectorAll("a[href]")].map((link) => [
    link.textContent,
    link.getAttribute("href"),
  ]),
  categories.map((category) => [category, routes.buildCategoryPath(category)]),
);
assert.ok(
  !shared.querySelector('link[rel="canonical"]'),
  "Category and collection queries share the list HTML",
);
console.log(
  `Verified ${notes.length} articles, ${scopes.size} category/collection pages and ${checkedMedia.size} local media files, including links, metadata, query handling and sitemap entries.`,
);
