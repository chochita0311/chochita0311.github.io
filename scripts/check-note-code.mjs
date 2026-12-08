import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const javaExample = [
  "Order order = repository.findById(id).orElseThrow();",
  "    users.stream().map(User::getEmail);",
  '    String url = "https://example.org/a?b=1&c=<tag>"; // fetch()',
  '    String literal = "__CODE_TOKEN_0__\u200b";',
  '    String block = """',
  "        /* inside the string */",
  '        """;',
  "    consume('x', 2);",
].join("\n");
const shellExample = [
  "printf 'networkaddress.cache.ttl=2\\n' > extra.security",
  "printf '%s' \"# & $& __CODE_TOKEN_0__\"",
  "printf %s reader\\'s",
  "export FLAG=1",
  "printf '%s' ready",
].join("\n");
const sqlExample =
  "SELECT settings FROM config\nWHERE settings @> '{\"enabled\": true}'::jsonb AND name = 'it''s A&B';";
const fixtures = {
  java: javaExample,
  text: javaExample,
  sh: shellExample,
  bash: shellExample,
  json: JSON.stringify({ "reader's key": "A & B < C", count: 3 }),
  yaml: [
    'label: "reader\'s #1 & <2>"',
    "owner: reader's",
    "year: Class of '83 & later",
    'team: Jane "R&D',
    "active: true # 100%",
    "next: 'value'",
    'quoted: "one',
    '  more line"',
  ].join("\n"),
  sql: sqlExample,
  diff: "@@ -1 +1 @@\n-old < &\n+new '>",
};
const markdown = Object.entries(fixtures)
  .map(([language, code]) => ["```" + language, code, "```"].join("\n"))
  .join("\n\n");
const root = fileURLToPath(new URL("../", import.meta.url));
const context = vm.createContext({
  window: { AppIcons: { ICONS: { actions: { copy: "copy" } }, renderIcon: () => "" } },
  fetch: async (path) => ({
    ok: true,
    text: () => (path === "example.md" ? markdown : readFile(join(root, path), "utf8")),
  }),
});
const source = await readFile(
  new URL("../assets/js/note/detail-renderer.js", import.meta.url),
  "utf8",
);
vm.runInContext(source, context);
const renderer = context.window.NoteDetailRenderer;
const { rendered } = await renderer.loadNoteData("example.md");
function codeBlocks(html) {
  return Array.from(html.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g), (m) => m[1]);
}
const blocks = codeBlocks(rendered.html);
assert.equal(blocks.length, Object.keys(fixtures).length);
// An entity split by a highlighting span is visible as literal text in a browser.
// Decode each text fragment separately, as the browser does.
const tokenSpans = /<span class="note-detail__code-[a-z-]+">|<\/span>/g;
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
function assertSource(html, original, name) {
  assert.equal(typeof html, "string", name);
  const text = html
    .split(tokenSpans)
    .map((fragment) => {
      assert.doesNotMatch(fragment, /[<>]|&(?!(?:amp|lt|gt|quot|#39);)/, name);
      return fragment.replace(/&(amp|lt|gt|quot|#39);/g, (_, key) => entities[key]);
    })
    .join("");
  assert.equal(text, original, name);
}
const highlighted = {};
for (const [index, [language, original]] of Object.entries(fixtures).entries()) {
  highlighted[language] = blocks[index];
  assertSource(blocks[index], original, language);
}
const { java, text: plain, sh: shell, json, yaml, sql } = highlighted;
assert.equal(plain, renderer.escapeHtml(javaExample));
assert.match(shell, /<span class="note-detail__code-keyword">export<\/span>/);
assert.match(
  yaml,
  /<span class="note-detail__code-attr">active<\/span>: <span class="note-detail__code-keyword">true<\/span>/,
);
for (const [block, quoted] of [
  [shell, "'networkaddress.cache.ttl=2\\n'"],
  [sql, "'{\"enabled\": true}'"],
  [yaml, '"reader\'s #1 & <2>"'],
  [yaml, "'value'"],
  [yaml, '"one\n  more line"'],
  [json, '"A & B < C"'],
]) {
  assert.ok(
    block.includes(
      '<span class="note-detail__code-string">' + renderer.escapeHtml(quoted) + "</span>",
    ),
    quoted,
  );
}
for (const [kind, literal] of [
  ["type", "Order"],
  ["method", "findById"],
  ["method", "orElseThrow"],
  ["method", "getEmail"],
  ["string", '"https://example.org/a?b=1&c=<tag>"'],
  ["comment", "// fetch()"],
  ["string", '"""\n        /* inside the string */\n        """'],
  ["number", "2"],
]) {
  assert.ok(
    java.includes(`<span class="note-detail__code-${kind}">${renderer.escapeHtml(literal)}</span>`),
    literal,
  );
}
const index = JSON.parse(
  await readFile(join(root, "assets/generated/archives-index.json"), "utf8"),
);
let total = 0;
for (const note of index) {
  const data = await renderer.loadNoteData(note.path);
  const displayed = codeBlocks(data.rendered.html);
  let block = null;
  let count = 0;
  for (const line of data.body.replaceAll("\r\n", "\n").split("\n")) {
    if (line.replaceAll("\u200b", "").startsWith("```")) {
      if (block === null) block = [];
      else {
        assertSource(displayed[count], block.join("\n"), `${note.path}, fence ${count + 1}`);
        count++;
        block = null;
      }
    } else if (block !== null) block.push(line);
  }
  assert.equal(displayed.length, count, note.path);
  total += count;
}
console.log(
  `Syntax fixtures passed. All ${total} fenced examples in ${index.length} indexed notes preserve their source.`,
);
