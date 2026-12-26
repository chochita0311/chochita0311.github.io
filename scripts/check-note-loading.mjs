import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createContext, runInContext } from "node:vm";
import { parseHTML } from "linkedom";
import routes from "../assets/js/archive/route.js";
import { noteIndex } from "../assets/js/note/index-data.mjs";

const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
const notes = JSON.parse(await read("assets/generated/archives-index.json"));
const scripts = await Promise.all(
  ["view-controls", "list-renderer", "list-loading"].map((name) =>
    read("assets/js/note/" + name + ".js"),
  ),
);

// Run the first-paint and deferred scripts together on a deterministic clock.
async function openNotes(path, width = 1280, { missingLoader = false, beforeScripts } = {}) {
  const location = new URL(path, "https://chocheetah.test");
  const { document } = parseHTML(await read(location.pathname.slice(1) + "index.html"));
  const get = (selector) => document.querySelector(selector);
  const view = get("#archive-list-view");
  document.currentScript = view.querySelector("script");
  assert.ok(document.currentScript.nextElementSibling.matches(".archive-hero"));
  let now = 0;
  const timers = new Map();
  function advance(ms) {
    now += ms;
    for (const [fn, time] of timers) {
      if (time > now) continue;
      timers.delete(fn);
      fn();
    }
  }
  const window = Object.assign(new EventTarget(), {
    ArchiveTaxonomy: noteIndex,
    location,
    innerWidth: width,
    scrollTo() {},
  });
  const context = createContext({
    window,
    document,
    URLSearchParams,
    location,
    innerWidth: width,
    history: { state: null },
    performance: { now: () => now },
    matchMedia: () => Object.assign(new EventTarget(), { matches: width >= 1190 }),
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    setTimeout(fn, delay) {
      timers.set(fn, now + delay);
      return fn;
    },
    clearTimeout: (fn) => timers.delete(fn),
  });
  runInContext(document.currentScript.textContent, context);
  const entry = view.dataset.entry;
  document.currentScript = get(".outline-disclosure script");
  runInContext(document.currentScript.textContent, context);
  document.currentScript = get("script[data-list-entry]");
  assert.equal(Boolean(document.currentScript), !view.hidden);
  if (document.currentScript) runInContext(document.currentScript.textContent, context);
  beforeScripts?.({ get, view, advance });
  advance(120);
  for (const script of missingLoader ? scripts.slice(0, -1) : scripts)
    runInContext(script, context);
  // Route loading may be slow. The preview must already know its scope and timing.
  window.ArchiveRoutes = routes;
  const ready = () => window.dispatchEvent(new Event("DOMContentLoaded"));
  return { get, view, entry, advance, ready, loading: window.NoteListLoading, context };
}

for (const path of ["/archive/", "/archive/note/"]) {
  const { get, view, entry, advance } = await openNotes(path);
  assert.equal(entry, "list");
  assert.deepEqual(
    [...view.querySelectorAll("[data-note-id]")].map((row) => Number(row.dataset.noteId)),
    noteIndex
      .sortNotes(notes)
      .slice(0, 10)
      .map((note) => note.id),
    path + " serves the same first page as the interactive list",
  );
  assert.ok(get(".note-category-links"), "Keep the directory available without JavaScript");
  assert.equal(get("#all-notes-count").textContent, String(notes.length));
  assert.equal(get("#archive-page-label").textContent, "Page 1 of " + Math.ceil(notes.length / 10));
  assert.ok(get(".archive-footer").hasAttribute("inert"));
  assert.ok(get("#popular-tags [data-popular-tag]"));
  advance(1000);
  assert.equal(get(".note-placeholders"), null);
  assert.ok(get("#archive-load-status").hidden);
}

const category = await openNotes(routes.buildCategoryPath(notes[0].category));
assert.equal(category.get("[data-current-branch]").dataset.categoryName, notes[0].category);
assert.equal(category.get("[data-current-branch] button").getAttribute("aria-expanded"), "true");
assert.equal(category.get(".menu-overview small").textContent, String(notes.length));

// Older Notes URLs resolve through the index before redirecting to the folder.
for (const [url, title, parent, entry] of [
  ["/archive/note/?category=Technology&collection=JAVA", "Java", "Technology", "pending"],
  [
    "/archive/note/?category=Technology&collection=DATABASE&q=mysql",
    "Search notes",
    "Database",
    "pending",
  ],
  ["/archive/note/technology/?category=English&collection=JAVA", "Technology", null, "list"],
  ["/archive/?category=Technology", "All notes", null, "list"],
]) {
  function checkScope(get) {
    assert.equal(get("#archive-scope-title").textContent, title, url);
    const link = get("#archive-scope-parent");
    assert.equal(link.hidden ? null : link.textContent, parent, url);
  }
  const page = await openNotes(url, 390, {
    beforeScripts({ get }) {
      checkScope(get);
    },
  });
  assert.equal(page.entry, entry, url);
  checkScope(page.get);
}

let firstLine;
const stalled = await openNotes("/archive/note/?q=spring", 390, {
  beforeScripts({ get, advance }) {
    assert.equal(get("#archive-scope-title").textContent, "Search notes");
    assert.equal(get("#archive-query").textContent, "Results for “spring”");
    assert.ok(get("#archive-note-list").hidden);
    advance(499);
    assert.equal(get(".note-placeholders"), null);
    advance(1);
    firstLine = get(".note-placeholders i");
    assert.ok(firstLine);
    const input = get("#archive-search-input");
    input.value = "kafka";
    input.dispatchEvent(new input.ownerDocument.defaultView.Event("input"));
    assert.equal(get("#archive-query").textContent, "Results for “kafka”");
  },
});
assert.equal(stalled.get("#archive-query").textContent, "Results for “kafka”");
assert.equal(stalled.get(".note-placeholders i"), firstLine, "Keep the shimmer in progress");
stalled.loading.finish();
assert.equal(stalled.get(".note-placeholders"), null);
const unavailable = await openNotes("/archive/note/?q=spring", 390, { missingLoader: true });
unavailable.advance(500);
unavailable.ready();
assert.equal(unavailable.get(".note-placeholders"), null);
assert.equal(unavailable.view.dataset.entry, "pending", "Never reveal the unfiltered fallback");
assert.ok(unavailable.get("#archive-load-status a"));
const renderer = unavailable.context.window.NoteArchiveListRenderer;
renderer.showScope({ searchQuery: "spring" });
renderer.setListWaiting(true);
assert.ok(unavailable.get("#archive-note-list").hidden);
assert.equal(unavailable.get("#archive-scope-title").textContent, "Search notes");
renderer.setListWaiting(false);
assert.ok(!unavailable.view.hasAttribute("aria-busy"));

const grid = await openNotes("/archive/note/?view=grid");
assert.equal(grid.entry, "pending");
assert.equal(grid.get("#archive-page-size-current").textContent, "6");
grid.advance(379);
assert.equal(grid.get(".note-placeholders"), null);
grid.advance(1);
assert.equal(grid.get(".note-placeholders").children.length, 6);
assert.ok(grid.get(".note-placeholder .note-card__surface"));
grid.loading.finish();
assert.equal(grid.get(".note-placeholders"), null);
assert.equal((await openNotes("/archive/note/?view=grid", 1023)).entry, "list");

const search = await openNotes("/archive/note/?q=mysql");
const earlyInput = search.get("#archive-search-input");
earlyInput.value = "kafka";
earlyInput.dispatchEvent(new search.context.document.defaultView.Event("input"));
assert.equal(search.get("#archive-query").textContent, "Results for “kafka”");
search.loading.connect();
search.ready();
assert.equal(search.get("#archive-scope-title").textContent, "Search notes");
assert.equal(search.get("#archive-scope-count").textContent, "");
assert.equal(search.get("#archive-note-list").hidden, true);
assert.ok(search.get("#archive-load-status").hidden);
search.advance(250);
const selection = {
  category: null,
  collection: null,
  activeTag: null,
  searchQuery: "mysql",
  viewMode: "list",
  pageSize: 10,
};
search.loading.start(selection);
search.advance(129);
assert.equal(search.get(".note-placeholders"), null);
search.advance(1);
const rows = search.get(".note-placeholders");
assert.equal(rows.children.length, 10);
assert.equal(rows.getAttribute("aria-hidden"), "true");
search.loading.start(selection);
assert.equal(
  search.get(".note-placeholders"),
  rows,
  "A second index must not restart the animation",
);
search.loading.start({ ...selection, searchQuery: "kafka" });
assert.equal(
  search.get(".note-placeholders"),
  rows,
  "A newer query must keep the same loading surface",
);
assert.equal(search.get("#archive-query").textContent, "Results for “kafka”");
search.loading.finish();
assert.ok(!search.view.hasAttribute("aria-busy"));
assert.equal(search.get("#archive-note-list").hidden, false);
assert.equal(search.get(".note-placeholders"), null);
search.loading.start(selection);
search.advance(499);
search.loading.finish();
search.advance(1000);
assert.equal(search.get(".note-placeholders"), null, "A completed wait cannot flash later");

const failed = await openNotes("/archive/note/?q=mysql");
failed.advance(500);
failed.ready();
assert.equal(failed.get(".note-placeholders"), null);
assert.equal(failed.get('[role="alert"] a').href, "https://chocheetah.test/archive/note/?q=mysql");

async function openReader(path, width) {
  const page = await openNotes(path, width);
  for (const file of ["shared/icons", "note/detail-renderer", "note/detail-controller"]) {
    runInContext(await read("assets/js/" + file + ".js"), page.context);
  }
  const { IndexNoteDetail, NoteDetailRenderer } = page.context.window;
  // Classic scripts share their global names with the Markdown renderer.
  assert.equal(NoteDetailRenderer.renderMarkdown("## Example").outline[0].text, "Example");
  return { ...page, preview: IndexNoteDetail.previewNote };
}

const [first, next] = notes;
const direct = await openReader(routes.buildNoteDetailPath(first), 390);
assert.equal(direct.get(".outline-disclosure").open, false);
direct.context.fetch = async (path) => ({ ok: true, text: () => read(path) });
for (const note of notes) {
  const loaded = await direct.context.window.NoteDetailRenderer.loadNoteData(note.path);
  assert.equal(Number(loaded.attributes.id), note.id, note.path);
  assert.equal(loaded.title, note.title, note.path);
  assert.equal(loaded.summary, note.summary, note.path);
  assert.deepEqual(Array.from(loaded.tags), note.tags, note.path);
}
const original = direct.get("#note-content").firstElementChild;
const oldTag = direct.get("#note-tags a");
assert.equal(direct.preview(first, "list"), null);
direct.advance(800);
assert.equal(direct.get(".note-paragraph"), null);
assert.equal(direct.get("#note-content").firstElementChild, original);
const cancel = direct.preview(next, "list");
const previewTag = direct.get("#note-tags a");
direct.context.window.NoteDetailRenderer.renderReaderMetadata(
  direct.context.document,
  next,
  "list",
);
assert.equal(direct.get("#note-tags a"), previewTag, "Keep the focused preview tag mounted");
assert.equal(direct.get("#note-title").textContent, next.title);
assert.equal(direct.get("#note-content").hidden, true);
assert.ok(direct.get("#archive-load-status").hidden);
direct.advance(499);
assert.equal(direct.get(".note-paragraph"), null);
direct.advance(1);
assert.equal(direct.get(".note-paragraph").children.length, 3);
assert.equal(direct.get(".note-paragraph").getAttribute("aria-hidden"), "true");
assert.ok(direct.get("#note-reading-status").textContent.includes(next.title));
cancel(false);
assert.equal(direct.get("#note-tags a"), oldTag);
assert.equal(direct.get("#note-title").textContent, first.title);
assert.equal(direct.get("#note-content").firstElementChild, original);
assert.equal(direct.get("#note-content").hidden, false);
assert.equal(direct.get("#note-reading-status").textContent, "");
assert.equal(direct.get(".note-paragraph"), null);

const listing = await openReader("/archive/note/");
const back = listing.preview(first, "list");
listing.advance(500);
assert.ok(listing.get(".note-paragraph"));
back(false);
assert.equal(listing.view.hidden, false);
assert.equal(listing.get("#archive-detail-view").hidden, true);
assert.equal(listing.get(".note-paragraph"), null);
const finish = listing.preview(next, "grid", { label: "Search", path: "/archive/note/?q=a" });
assert.ok(listing.view.hidden);
assert.equal(listing.get("#note-title").textContent, next.title);
assert.equal(listing.get("#reader-back").lastElementChild.textContent, "Search");
listing.advance(499);
finish(true);
listing.advance(800);
assert.equal(listing.get(".note-paragraph"), null);
assert.equal(listing.get("#archive-detail-view").hasAttribute("aria-busy"), false);
assert.equal(listing.get("#note-title").textContent, next.title);

// A cached page may lack the live region, with or without the placeholder helper.
const cached = await openReader("/archive/note/");
cached.get("#note-reading-status").remove();
const cancelSlow = cached.preview(first, "list");
cached.advance(500);
cancelSlow(false);
assert.equal(cached.view.hidden, false);
assert.equal(cached.get(".note-paragraph"), null);
delete cached.context.window.NoteListLoading;
cached.preview(first, "list")(true);
assert.equal(cached.get("#archive-detail-view").hasAttribute("aria-busy"), false);

// Run the real controller after the generated page is already usable. Preserve the
// identities of selected nodes rather than comparing only the final visible text.
async function mountArchive(path, { edit, missingSearch = false } = {}) {
  const page = await openReader(path, 1280);
  const { context, get } = page;
  const { document, window, location } = context;
  const input = get("#archive-search-input");
  input.defaultValue = input.value;
  if (edit !== undefined) input.value = edit;
  const row = get(".note-card__link");
  if (row) {
    row.setAttribute("aria-describedby", "views");
    row.dataset.wideSpaces = "";
    const views = document.createElement("span");
    views.id = "views";
    views.textContent = "34 views";
    (get(".note-card__context") || get(".note-card__title")).after(views);
  }
  const content = get("#note-content").firstElementChild;
  const neighbor = get("#note-detail-nav a");
  const searchIndex = JSON.parse(await read("assets/generated/archives-search-index.json"));
  const commit = (state, title, path) => {
    context.history.state = state;
    location.href = new URL(path, location).href;
  };
  Object.assign(context.history, { replaceState: commit, pushState: commit });
  Object.assign(window, {
    ArchiveTaxonomy: { ...noteIndex, loadNoteIndex: async () => notes },
    ArchiveRoutes: { ...routes, parseCurrentLocation: () => routes.parseCurrentLocation(location) },
    clearTimeout: context.clearTimeout,
    setTimeout: context.setTimeout,
    requestAnimationFrame: (callback) => callback(),
  });
  document.fonts = new EventTarget();
  Object.assign(context, {
    Event,
    CustomEvent,
    AbortController,
    MutationObserver: document.defaultView.MutationObserver,
    fetch: async (path) => ({ ok: true, json: () => searchIndex, text: () => read(path.slice(1)) }),
  });
  const ready = Promise.withResolvers();
  window.addEventListener("archive:page-shown", ready.resolve, { once: true });
  if (!missingSearch) runInContext(await read("assets/js/note/search.js"), context);
  runInContext(await read("assets/js/note/popular-tags.js"), context);
  runInContext(await read("assets/js/note/archive-controller.js"), context);
  await ready.promise;
  return { ...page, input, row, content, neighbor };
}

const initialList = await mountArchive("/archive/note/");
assert.equal(initialList.get(".note-card__link"), initialList.row);
initialList.input.value = "java";
initialList.input.dispatchEvent(new initialList.context.document.defaultView.Event("input"));
initialList.context.window.dispatchEvent(new CustomEvent("archive:navigate", { detail: {} }));
await new Promise((done) => setImmediate(done));
initialList.advance(500);
assert.equal(initialList.input.value, "");
assert.equal(initialList.context.location.search, "");

const edited = await mountArchive("/archive/note/?q=java", { edit: "spring" });
assert.equal(edited.context.location.search, "?q=spring");
assert.equal(edited.input.value, "spring");
const noSearch = await mountArchive("/archive/note/?q=missing", { missingSearch: true });
assert.equal(noSearch.get(".note-card"), null);
assert.equal(noSearch.get(".note-card--empty h2").textContent, "Search unavailable");
assert.equal(noSearch.get(".empty-actions a").getAttribute("href"), "/archive/note/?q=missing");
const article = await mountArchive(routes.buildNoteDetailPath(first));
assert.equal(article.get("#note-content").firstElementChild, article.content);
assert.equal(article.get("#note-detail-nav a"), article.neighbor);
console.log("Verified static entry, search handoff, reader continuity, 500ms timing and recovery.");
