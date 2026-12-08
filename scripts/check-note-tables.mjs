import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const example = [
  "## 3. `Widget.findById()`와 결과",
  "",
  "### [`GROUP BY`](https://example.org/guide)와 filesort",
  "",
  "| Label <!-- row-header --> | Amount | Identifier |",
  "| :--- | ---: | :---: |",
  "| A | 12 | `001` |",
  "",
  "| Label | Value |",
  "| --- | --- |",
  "| ordinary | <!-- row-header --> |",
  "",
  "| Fixed | Consumers <!-- row-header --> | Work |",
  "| --- | --- | --- |",
  "| 3 | `A_B` | O(n log n) / O(n²) |",
  "| 3 | | empty key |",
  "| 3 | [PRI](https://example.org/key) | linked key |",
  "| 3 | 4 | `O(n log n)` / **O(n²)** |",
  "| 3 | 5 | `input / output` |",
  "| 3 | 6 | [input / output](https://example.org/io) |",
  "| 3 | 7 | `file.Read / write` / **copy only** |",
  "| 3 | 8 | [input / output](https://example.org/io) / **copy only** |",
  "",
  "| Kind <!-- row-header --> | Mode <!-- row-header --> | Result |",
  "| --- | --- | --- |",
  "| A | B | `a_<b>` |",
  "| C | D |",
].join("\n");
const context = vm.createContext({
  window: {},
  fetch: async () => ({ ok: true, text: async () => example }),
});
const source = await readFile(
  new URL("../assets/js/note/detail-renderer.js", import.meta.url),
  "utf8",
);
vm.runInContext(source, context);
const { body, rendered } = await context.window.NoteDetailRenderer.loadNoteData("comparison.md");
assert.equal(body, example);
const literalText = (html) => html.replace(/<[^>]+>/g, "");
const heading = rendered.html.match(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/);
assert.equal(heading[1], "3-widgetfindbyid와-결과");
assert.equal(heading[1], rendered.outline[0].id);
assert.equal(literalText(heading[2]), "3. Widget.findById()와 결과");
assert.match(heading[2], /Widget\.<wbr>find<wbr>By<wbr>Id\(\)<\/code>와<\/span>/);
assert.match(
  rendered.html,
  /<span class="note-detail__heading-term"><a href="https:\/\/example\.org\/guide"[^>]*>.*GROUP BY.*<\/a>와<\/span> filesort<\/h3>/,
);
assert.equal(
  context.window.NoteDetailRenderer.outlineMarkup(rendered.outline[1].text),
  "<code>GROUP BY</code>와 filesort",
);
const tables = [...rendered.html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/g)].map((m) => m[1]);
function rows(html) {
  return [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((row) =>
    [...row[1].matchAll(/<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, attrs, text]) => ({
      tag,
      text: literalText(text),
      attrs: Object.fromEntries(
        [...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]),
      ),
    })),
  );
}
assert.equal(tables.length, 4);
const [simple, ordinary, later, combined] = tables.map(rows);
assert.deepEqual(
  simple[0].map((c) => c.attrs.scope),
  ["col", "col", "col"],
);
assert.equal(simple[0][0].text, "Label");
assert.deepEqual(
  simple[1].map((c) => c.tag),
  ["th", "td", "td"],
);
assert.equal(simple[1][0].attrs.scope, "row");
assert.equal(simple[1][1].attrs["data-align"], "end");
assert.equal(simple[1][2].attrs["data-align"], "center");
assert.equal(simple[1][2].text, "001");
assert.deepEqual(
  ordinary[1].map((c) => c.tag),
  ["td", "td"],
);
assert.equal(ordinary[1][1].text, "&lt;!-- row-header --&gt;");
const ids = new Set();
for (const table of [later, combined]) {
  for (const cell of table.flat()) {
    if (cell.attrs.id) {
      assert.ok(!ids.has(cell.attrs.id));
      ids.add(cell.attrs.id);
    }
  }
  for (const row of table.slice(1)) {
    const keys = row.filter((c) => c.tag === "th").map((c) => c.attrs.id);
    row.forEach((cell, index) => {
      const expected = [table[0][index].attrs.id, ...(cell.tag === "th" ? [] : keys)];
      assert.deepEqual(cell.attrs.headers.split(" "), expected);
    });
  }
}
assert.deepEqual(
  later[1].map((c) => c.tag),
  ["td", "th", "td"],
);
assert.equal(later[1][1].text, "A_B");
assert.equal(later[3][1].text, "PRI");
assert.match(tables[2], /note-detail__cell--compact"><a href="https:\/\/example\.org\/key"/);
assert.equal(later[1][2].text, "O(n log n) / O(n²)");
assert.equal(later[4][2].text, "O(n log n) / O(n²)");
assert.match(
  tables[2],
  /class="note-detail__table-term"><code[^>]*>O\(n log n\)<\/code> \/<\/span> <span class="note-detail__table-term"><strong>O\(n²\)<\/strong><\/span>/,
);
assert.match(tables[2], /<code[^>]*>input \/ output<\/code>/);
assert.match(tables[2], /<a [^>]*>input \/ output<\/a>/);
for (const [row, first] of [
  [7, /<code[^>]*>file\.<wbr>Read \/ write<\/code>/],
  [8, /<a [^>]*>input \/ output<\/a>/],
]) {
  const cell = [...tables[2].matchAll(/<tr>(.*?)<\/tr>/g)][row][1];
  const terms = [...cell.matchAll(/class="note-detail__table-term">(.*?)<\/span>/g)].map(
    (m) => m[1],
  );
  assert.equal(terms.length, 2);
  assert.match(terms[0], first);
  assert.ok(terms[0].endsWith(" /"));
  assert.equal(terms[1], "<strong>copy only</strong>");
}
assert.deepEqual(
  later[2].map((c) => c.tag),
  ["td", "td", "td"],
);
assert.deepEqual(
  combined[1].map((c) => c.tag),
  ["th", "th", "td"],
);
assert.equal(combined[1][2].text, "a_&lt;b&gt;");
assert.equal(combined[2].length, 2);
console.log(
  "Note heading literals, alignment, plain, nonleading and compound table headers passed.",
);
