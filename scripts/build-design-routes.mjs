import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The snapshot wraps plain JSON in a classic script so it also works from disk.
function unpack(script, prefix, suffix) {
  const text = script.trim();
  if (!text.startsWith(prefix) || !text.endsWith(suffix)) {
    throw new Error("Unrecognized catalog data near " + prefix);
  }
  return JSON.parse(text.slice(prefix.length, -suffix.length));
}

export async function buildDesignRoutes(library) {
  const index = unpack(await readFile(join(library, "index.js"), "utf8"), "window.FAIndex=", ";");
  const { list, ...metadata } = index;
  const groups = new Map();
  for (const [position, row] of list.entries()) {
    if (!groups.has(row.kind)) groups.set(row.kind, []);
    groups.get(row.kind).push([position, row]);
  }
  const directory = join(library, "routes");
  await mkdir(directory, { recursive: true });

  async function save(name, value) {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error("Invalid route data name " + name);
    const json = JSON.stringify(value);
    const version = createHash("sha256").update(json).digest("hex").slice(0, 12);
    await writeFile(join(directory, name + ".json"), json);
    return name + ".json?v=" + version;
  }

  const categories = {};
  for (const [kind, entries] of groups) {
    categories[kind] = {
      ids: entries.map(([, row]) => row.id),
      file: await save("category-" + kind, entries),
    };
  }

  const buckets = new Map();
  async function readRecord(ref) {
    const key = ref.p + "-" + ref.b;
    if (!buckets.has(key)) {
      const script = await readFile(join(library, "data", key + ".js"), "utf8");
      const rows = unpack(script, 'FAData("' + key + '",', ");");
      buckets.set(key, new Map(rows.map((row) => [row.id, row])));
    }
    const row = buckets.get(key).get(ref.id);
    if (!row) throw new Error("Missing " + ref.id + " in " + key);
    return row;
  }

  // Keep all choices for one component together, in the publisher's selection order.
  const details = {};
  for (const row of list.filter((item) => item.refs.length > 1)) {
    const records = [];
    for (const ref of row.refs) records.push(await readRecord(ref));
    details[row.id] = await save("item-" + row.id, { row, records });
  }
  const home = ["component-switch", "loading-orbit"].map((id) => {
    const row = list.find((item) => item.id === id);
    if (!row) throw new Error("Missing Design home sample " + id);
    return row;
  });
  const titles = Object.fromEntries(
    [...groups].map(([kind, entries]) => [kind, entries.map(([, row]) => row.title)]),
  );
  const { component: componentTitles, ...otherTitles } = titles;
  const entry = {
    ...metadata,
    categories,
    details,
    home,
    componentTitles,
    titles: await save("titles", otherTitles),
  };
  await writeFile(
    join(library, "entry-index.js"),
    "window.FAIndex=" + JSON.stringify(entry) + ";\n",
  );
}
