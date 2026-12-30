import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { publicRoot as root } from "./library-test-pages.mjs";

const library = new URL("archive/design/elements/library/", root);
const read = (url) => readFile(url, "utf8");

// A cached document can receive fresh scripts at its old URLs during a Pages rollout.
// Keep the route-aware entries separate from scripts that run under the previous HTML.
const shell = await read(new URL("archive/design/index.html", root));
const preview = await read(new URL("preview.html", library));
for (const [page, entry, previous, dependency] of [
  [shell, "route-app.js", "../app.js", "window.beginDesignRoute"],
  [shell, "route-catalog.js", "catalog.js", "window.DesignCatalogData"],
  [preview, "preview-entry.js", "preview.js", "shared-preview-runtime"],
]) {
  assert.ok(page.includes(entry + "?v="), entry);
  assert.ok((await read(new URL(entry, library))).includes(dependency), entry);
  assert.ok(!(await read(new URL(previous, library))).includes(dependency), previous);
}
const original = {};
runInNewContext(await read(new URL("index.js", library)), { window: original });
const data = original.FAIndex;
const window = {};
runInNewContext(await read(new URL("entry-index.js", library)), { window });
const requests = [];
let failNext = false;
const fetch = async (url) => {
  requests.push(url);
  if (failNext) {
    failNext = false;
    return { ok: false };
  }
  const file = new URL(new URL(url, "https://local.invalid").pathname.slice(1), root);
  return { ok: true, json: async () => JSON.parse(await read(file)) };
};
runInNewContext(await read(new URL("assets/js/design/catalog-data.js", root)), { window, fetch });

const loader = window.DesignCatalogData;
const open = (view, id) => loader.prepare({ view, id }, [], {});
const fromOriginal = new Map(data.list.map((row) => [row.id, row]));
const sameJSON = (left, right) => assert.equal(JSON.stringify(left), JSON.stringify(right));
assert.equal(open("", ""), null);
assert.equal(requests.length, 0);
for (const row of data.list) assert.ok(loader.has(row.id), row.id);
for (const row of window.FAIndex.home) sameJSON(loader.index.get(row.id), fromOriginal.get(row.id));

// A failed cold open can be retried. Concurrent opens of the same item share the response.
failNext = true;
await assert.rejects(open("asset", "component-switch"));
await Promise.all([open("asset", "component-switch"), open("asset", "component-switch")]);
assert.equal(requests.length, 2);
assert.equal(open("asset", "component-switch"), null);

const buckets = new Map();
for (const group of data.list.filter((row) => row.refs.length > 1)) {
  await open("asset", group.id);
  sameJSON(loader.index.get(group.id), group);
  const records = loader.records.get(group.id);
  assert.equal(records.length, group.refs.length);
  for (const [i, ref] of group.refs.entries()) {
    const key = ref.p + "-" + ref.b;
    if (!buckets.has(key)) {
      runInNewContext(await read(new URL("data/" + key + ".js", library)), {
        FAData: (id, rows) => buckets.set(id, new Map(rows.map((row) => [row.id, row]))),
      });
    }
    sameJSON(records[i], buckets.get(key).get(ref.id));
  }
}
assert.ok(requests.every((url) => url.includes("/routes/item-")));

await loader.loadTitles("high");
assert.equal(loader.loadTitles("low"), null);
for (const group of Object.values(window.FAIndex.categories)) {
  for (const id of [group.ids[0], group.ids.at(-1)]) {
    const hit = loader.titleMatches(id).find((row) => row.id === id);
    assert.equal(hit?.title, fromOriginal.get(id).title, id);
  }
}

// Opening categories out of order still yields exactly the upstream global search order.
await open("browse", "icon");
await open("browse", "component");
await open("browse", "");
sameJSON(loader.catalog, data.list);
assert.equal(open("browse", ""), null);

// Check every registration without mounting examples. The bundled modules must
// keep the original paths, dependencies and declarations, including shared imports.
const base = new URL("https://local.invalid/archive/design/elements/library/");
const fallback = {};
const system = { instantiate: () => fallback };
runInNewContext(await read(new URL("preview-runtime.js", library)), {
  document: { currentScript: { src: new URL("preview-runtime.js", base).href } },
  System: system,
  URL,
});
const checked = new Set();
async function checkModule(url) {
  if (checked.has(url.href)) return;
  checked.add(url.href);
  const [deps, declare] = system.instantiate(url.href);
  const module = await read(new URL(url.href.slice(base.href.length), library));
  runInNewContext(module, {
    System: {
      register(originalDeps, originalDeclare) {
        sameJSON(deps, originalDeps);
        assert.equal(declare.toString(), originalDeclare.toString());
      },
    },
  });
  for (const dep of deps) await checkModule(new URL(dep, url));
}
await checkModule(new URL("js/runtime.js", base));
assert.equal(system.instantiate(new URL("js/example.js", base).href), fallback);
console.log(
  "Verified " +
    data.list.length +
    " ordered items and " +
    loader.records.size +
    " multi-provider details and " +
    checked.size +
    " original preview modules.",
);
