import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseHTML } from "linkedom";
import routes from "../assets/js/archive/route.js";
import {
  loadAnalyticsTotals,
  mountAnalyticsTotals,
  validAnalyticsTotals,
} from "../assets/js/shell/analytics-totals.mjs";

const read = (path) => readFile(new URL(".." + path, import.meta.url), "utf8");
const notes = JSON.parse(await read("/assets/generated/archives-index.json"));
const views = Object.fromEntries(notes.map((note) => [note.id, note.id * 1000]));
const sample = { from: "2026-12-20", through: "2026-12-21", visitors: 1, views };
assert.ok(validAnalyticsTotals(sample));
const calls = [];
const page = {
  location: new URL("http://localhost/"),
  async fetch(url, init) {
    calls.push({ url, init });
    return { ok: true, json: async () => sample };
  },
};
page.top = page;
assert.equal(await loadAnalyticsTotals(page), null);
page.location = new URL(routes.canonicalUrl("/archive/note/?q=private#anchor"));
assert.equal(await loadAnalyticsTotals({ ...page }), null);
assert.equal(await loadAnalyticsTotals(page), sample);
assert.equal(calls.length, 1);
assert.match(calls[0].url, /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/);
assert.deepEqual(calls[0].init, { credentials: "omit", referrerPolicy: "no-referrer" });
for (const failure of [
  async () => {
    throw new Error("offline");
  },
  async () => ({ ok: false, json: async () => sample }),
  async () => ({ ok: true, json: async () => JSON.parse("invalid") }),
]) {
  page.fetch = failure;
  assert.equal(await loadAnalyticsTotals(page), null);
}
for (const data of [
  null,
  {},
  { ...sample, from: "2026-02-30" },
  { ...sample, through: "2026-12-19" },
  { ...sample, visitors: -1 },
  { ...sample, visitors: "123" },
  { ...sample, clientId: "private" },
  { ...sample, views: [] },
  { ...sample, views: { 1: 0.5 } },
  { ...sample, views: { 1: 2 ** 53 } },
  { ...sample, views: { "/archive/": 10 } },
]) {
  assert.equal(validAnalyticsTotals(data), false);
}

const get = (selector) => globalThis.document.querySelector(selector);
async function open(path) {
  const { document, MutationObserver } = parseHTML(await read(path + "index.html"));
  const screen = new EventTarget();
  screen.matches = false;
  const window = new EventTarget();
  window.matchMedia = () => screen;
  document.fonts = { ready: Promise.resolve() };
  Object.assign(globalThis, { document, window, MutationObserver });
  return (matches) => {
    screen.matches = matches;
    screen.dispatchEvent(new Event("change"));
  };
}

await open("/");
mountAnalyticsTotals(null);
assert.equal(get(".analytics-totals"), null);
mountAnalyticsTotals(sample);
assert.equal(get(".home-sections").previousElementSibling.textContent, "1 visitor");
assert.equal(get(".home-recent .analytics-totals"), null);
assert.equal(get(".analytics-totals svg").getAttribute("aria-hidden"), "true");

for (const note of notes) {
  await open(routes.buildNoteDetailPath(note));
  assert.equal(get("#archive-detail-view").dataset.noteId, String(note.id));
  mountAnalyticsTotals(sample);
  assert.equal(
    get("#archive-detail-view .analytics-totals").textContent,
    views[note.id].toLocaleString("en-US") + " views",
  );
  assert.equal(get(".note-detail__breadcrumbs .analytics-totals"), null);
}

const article = get("#archive-detail-view");
const change = (id) => {
  article.dataset.noteId = String(id);
  globalThis.window.dispatchEvent(new Event("archive:page-shown"));
};
change("missing");
assert.equal(get(".analytics-totals"), null);
change(notes[0].id);
assert.equal(
  get(".analytics-totals").textContent,
  views[notes[0].id].toLocaleString("en-US") + " views",
);

const { category, collection } = notes[0];
for (const path of [
  routes.buildCategoryPath(category),
  routes.buildCollectionPath(category, collection),
]) {
  const resize = await open(path);
  const list = get("#archive-note-list");
  const first = get(".note-card");
  const original = list.innerHTML;
  const id = first.dataset.noteId;
  mountAnalyticsTotals({ ...sample, views: { [id]: 0 } });
  assert.equal(list.innerHTML, original);
  resize(true);
  const count = get(".note-card .analytics-totals");
  assert.equal(count.textContent, "0 views");
  assert.equal(count.querySelector(".sr-only").textContent, " views");
  assert.ok(get(".note-card__link").getAttribute("aria-describedby").split(" ").includes(count.id));
  assert.equal(list.querySelectorAll(".analytics-totals").length, 1);
  resize(false);
  assert.equal(list.innerHTML, original);

  const grid = first.cloneNode(true);
  grid.className = "note-card note-card--grid";
  list.replaceChildren(grid);
  await Promise.resolve();
  assert.equal(grid.querySelector(".analytics-totals").textContent, "0 views");
  list.innerHTML = original;
  await Promise.resolve();
  assert.equal(list.innerHTML, original);
}
console.log(
  `Verified optional analytics totals for Home, ${notes.length} articles, card replacement, mobile rows and unchanged desktop lists.`,
);
