import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
const { tokenizer } = JSON.parse(await read("assets/generated/archives-search-index.json"));
const window = { clearTimeout, setTimeout };
runInNewContext(await read("assets/js/note/search.js"), { window });
assert.equal(window.NoteSearch, window.ArchiveSearch);

// Archive order deliberately differs from both ID order and relevance.
const notes = [
  { id: 9, title: "Queues", tags: [] },
  { id: 8, title: "Languages", tags: ["Ｒ"] },
  { id: 7, title: "Storage", tags: ["database"] },
  { id: 6, title: "Pipelines", tags: [] },
  { id: 5, title: "Workflow", tags: [] },
  { id: 4, title: "A data flow guide", tags: [] },
  { id: 3, title: "Data Flow", tags: [] },
];
const state = {
  searchIndex: { terms: {} },
  tagCounts: new Map([
    ["Ｒ", 1],
    ["database", 1],
  ]),
};
let index = {
  tokenizer,
  terms: { database: [7, 9], data: [3, 4], flow: [3, 4, 6], workflow: [5], 데이터베이스: [7] },
};
let request = 0;
let loads = 0;
let waits = 0;
let rendered;
let options;
const { renderSearchResults } = window.NoteSearch.createController({
  state,
  fallbackSearchFilters: tokenizer.filters,
  fallbackSearchPattern: tokenizer.pattern,
  beginRenderRequest: () => ++request,
  isCurrentRequest: (id) => id === request,
  waitForList(query) {
    assert.equal(query, state.searchQuery);
    waits++;
  },
  async ensureSearchIndex() {
    loads++;
    state.searchIndexUnavailable = !index;
    if (index) state.searchIndex = index;
  },
  notesForSelection: (category, collection) => {
    assert.equal(category, state.category);
    assert.equal(collection, state.collection);
    return collection ? notes.slice(0, 3) : notes;
  },
  applyTagFilter(matches) {
    options = Array.from(matches, (note) => note.id);
    return state.activeTag
      ? matches.filter((note) => note.tags.includes(state.activeTag))
      : matches;
  },
  renderPopularTags() {},
  renderArchivePage() {
    rendered = Array.from(state.notes, (note) => {
      assert.ok(notes.includes(note));
      return note.id;
    });
  },
  renderArchiveEmptyState(reason) {
    rendered = reason?.error || (state.searchTokens.length ? "No results" : "Hint");
  },
});

async function check(query, expected) {
  rendered = undefined;
  await renderSearchResults(query);
  assert.deepEqual(rendered, expected, query);
}

await check("  the 123 x  ", "Hint");
assert.equal(loads, 0);
assert.equal(waits, 0);
await check("  ＤＡＴＡ flow  ", [3, 4, 5, 7, 9, 6]);
assert.equal(waits, 1);
assert.equal(state.searchQuery, "ＤＡＴＡ flow");
assert.deepEqual([...state.searchTokens], ["data", "flow"]);
await check("ata 데이터 ata", [4, 3, 7, 9]);
assert.deepEqual([...state.searchTokens], ["ata", "데이터"]);
await check("r", [8]);
await check("r flow", [5, 4, 3, 8, 6]);
await check("missing", "No results");

state.category = "Technology";
state.collection = "Storage";
state.activeTag = "database";
await check("data", [7]);
assert.deepEqual(options, [7, 9]);
state.activeTag = null;

// The loaded dictionary and rules can differ from the ones used before the await.
index = {
  terms: { catalog: [9] },
  tokenizer: { ...tokenizer, filters: { englishStopwords: ["data"] } },
};
await check("data catalog", [9]);
assert.deepEqual([...state.searchTokens], ["catalog"]);
index = null;
await check("catalog", "Search unavailable");
index = { terms: { catalog: [7] } };
const stale = renderSearchResults("catalog");
await check("missing", "No results");
assert.equal(await stale, false);
await check("catalog", [7]);

// A malformed response must take the same retry path as a failed fetch.
const parse = (data) =>
  window.NoteSearch.readSearchIndex(data, tokenizer.pattern, tokenizer.filters);
for (const terms of [null, [], { catalog: null }, { catalog: [7, "9"] }]) {
  assert.throws(() => parse({ terms }), /Invalid search index/);
}
assert.throws(() => parse({ terms: {}, tokenizer: { pattern: "[" } }), { name: "SyntaxError" });
index = parse({ terms: { catalog: [7] } });
await check("catalog", [7]);

// An archive-wide tag must be left before waiting for either index. A pagination
// click during the debounce commits the new query on page one, exactly once.
for (const ready of [false, true]) {
  const field = new EventTarget();
  const current = {
    category: null,
    activeTag: "database",
    searchQuery: "",
    tagCounts: new Map(),
    searchIndex: index,
    allNotes: ready ? notes : [],
    page: 2,
  };
  const done = Promise.withResolvers();
  let version = 0;
  const controller = window.NoteSearch.createController({
    state: current,
    beginRenderRequest() {
      controller.cancelPendingInput();
      return ++version;
    },
    getTopbarInput: () => field,
    updatePendingQuery() {},
    async ensureArchiveReady() {
      current.allNotes = notes;
      return true;
    },
    async ensureSearchIndex() {},
    isCurrentRequest: (id) => id === version,
    waitForList() {
      assert.equal(current.activeTag, null);
    },
    renderPopularTags() {},
    notesForSelection: () => notes,
    applyTagFilter: (matches) => matches,
    renderArchivePage() {},
    updateArchiveLocation: done.resolve,
  });
  controller.bindControls();
  field.value = "catalog";
  field.dispatchEvent(new Event("input"));
  assert.equal(controller.flushPendingInput(), true);
  assert.equal(controller.flushPendingInput(), false);
  await done.promise;
  assert.equal(current.searchQuery, "catalog");
  assert.equal(current.page, 1);
  assert.equal(current.activeTag, null);
  assert.deepEqual(
    Array.from(current.notes, (note) => note.id),
    [7],
  );
}
console.log(
  "Verified Notes matching, ranking, scoped tags, index replacement and request recovery.",
);
