import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { highlightSource } from "../assets/js/note/code-syntax.mjs";

const javaExample = [
  "Order order = repository.findById(id).orElseThrow();",
  "    users.stream().map(User::getEmail);",
  '    String url = "https://example.org/a?b=1&c=<tag>"; // fetch()',
  '    String literal = "__CODE_TOKEN_0__\u200b";',
  '    String block = """',
  "        /* inside the string */",
  '        """;',
  "    if (ready()) { consume('x', 2); }",
].join("\n");
const shellExample = [
  "printf 'networkaddress.cache.ttl=2\\n' > extra.security",
  "printf '%s' \"# & $& __CODE_TOKEN_0__\"",
  "printf %s reader\\'s",
  "export FLAG=1",
  "tool --verbose",
  "printf '%s' ready",
].join("\n");
const sqlExample =
  "SELECT settings FROM config\nWHERE settings @> '{\"enabled\": true}'::jsonb AND name = 'it''s A&B';";
const fixtures = {
  java: javaExample,
  text: javaExample,
  "": "<example> & 'unchanged'",
  "unknown-language": "<img src=x> plain & literal",
  rust: 'fn greet() { println!("hello"); }',
  go: 'func greet() { fmt.Println("hello") }',
  js: 'const msg = "hello"; greet(msg);',
  tsx: 'const view = <Button label="hello" />;',
  mdx: "# Example\n\n<Component />",
  properties: "server.port=8080",
  groovy: 'def msg = "hello"',
  http: [
    "POST /notes/_bulk?refresh=wait_for",
    '{"index":{"_id":"1"}}',
    '{"title":"coffee & tea","example":"GET /literal"}',
    "",
    "GET /notes/_search",
    '{"query":{"match_all":{}}}',
  ].join("\n"),
  https: "GET /notes HTTP/1.1\nHost: example.org",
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
const paletteLink = /<link\b[^>]*\bhref=["'][^"']*\/code-one-dark\.css\b/;
for (const entry of ["archive/index.html", "archive/note/index.html"]) {
  assert.match(await readFile(join(root, entry), "utf8"), paletteLink, entry);
}
assert.doesNotMatch(await readFile(join(root, "archive/design/index.html"), "utf8"), paletteLink);

const context = vm.createContext({
  window: { AppIcons: { ICONS: { actions: { copy: "copy" } }, renderIcon: () => "" } },
  fetch: async (path) => ({
    ok: true,
    text: () =>
      path === "example.md" ? markdown : readFile(join(root, decodeURIComponent(path)), "utf8"),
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
  return Array.from(
    html.matchAll(/<pre[^>]*><code data-code-language="([^"]*)">([\s\S]*?)<\/code><\/pre>/g),
    ([, language, markup]) => ({ language, markup }),
  );
}
const blocks = codeBlocks(rendered.html);
assert.equal(blocks.length, Object.keys(fixtures).length);
// An entity split by a highlighting span is visible as literal text in a browser.
// Decode each text fragment separately, as the browser does.
const tokenSpans = /<span class="(?:hljs-|language-)[\w.-]+(?: [\w-]+)*">|<\/span>/g;
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", "#x27": "'" };
function assertSource(html, original, name) {
  assert.equal(typeof html, "string", name);
  const text = html
    .split(tokenSpans)
    .map((fragment) => {
      assert.doesNotMatch(fragment, /[<>]|&(?!(?:amp|lt|gt|quot|#39|#x27);)/, name);
      return fragment.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, key) => entities[key]);
    })
    .join("");
  assert.equal(text, original, name);
}
async function checkBlock(block, source, name) {
  assertSource(block.markup, source, name);
  const html = (await highlightSource(source, block.language)) ?? block.markup;
  assertSource(html, source, name);
  return html.replaceAll("&#x27;", "&#39;");
}
const highlighted = {};
for (const [index, [language, original]] of Object.entries(fixtures).entries()) {
  highlighted[language] = await checkBlock(blocks[index], original, language);
}
const { java, text: plain, sh: shell, json, yaml, sql } = highlighted;
assert.equal(plain, renderer.escapeHtml(javaExample));
for (const language of ["", "unknown-language"]) {
  assert.equal(highlighted[language], renderer.escapeHtml(fixtures[language]));
}
const requestWithHeaders = "GET /notes\nAccept: application/json";
const httpWithHeaders = await highlightSource(requestWithHeaders, "http");
assertSource(httpWithHeaders, requestWithHeaders, "versionless HTTP with headers");
assert.match(httpWithHeaders, /<span class="hljs-attribute">Accept<\/span>/);
for (const [language, scope, literal] of [
  ["js", "keyword", "const"],
  ["tsx", "name", "Button"],
  ["mdx", "section", "# Example"],
  ["rust", "keyword", "fn"],
  ["go", "keyword", "func"],
  ["properties", "attr", "server.port"],
  ["http", "keyword", "GET"],
  ["http", "keyword", "POST"],
  ["http", "string", "/notes/_bulk?refresh=wait_for"],
  ["http", "attr", "&quot;_id&quot;"],
  ["http", "attr", "&quot;query&quot;"],
  ["https", "keyword", "GET"],
  ["https", "meta", "HTTP/1.1"],
  ["https", "attribute", "Host"],
  ["groovy", "keyword", "def"],
  ["diff", "addition", "+new &#39;&gt;"],
]) {
  assert.ok(
    highlighted[language].includes(`<span class="hljs-${scope}">${literal}</span>`),
    language,
  );
}
assert.match(shell, /<span class="hljs-built_in">export<\/span>/);
assert.match(shell, /<span class="hljs-attr">--verbose<\/span>/);
assert.match(
  yaml,
  /<span class="hljs-attr">active:<\/span> <span class="hljs-literal">true<\/span>/,
);
for (const [block, quoted] of [
  [shell, "'networkaddress.cache.ttl=2\\n'"],
  [sql, "'{\"enabled\": true}'"],
  [yaml, '"reader\'s #1 & <2>"'],
  [yaml, "'value'"],
  [yaml, '"one\n  more line"'],
  [json, '"A & B < C"'],
  [highlighted.http, '"coffee & tea"'],
  [highlighted.http, '"GET /literal"'],
]) {
  assert.ok(
    block.includes('<span class="hljs-string">' + renderer.escapeHtml(quoted) + "</span>"),
    quoted,
  );
}
for (const [kind, literal] of [
  ["type", "Order"],
  ["keyword", "if"],
  ["title function_", "ready"],
  ["title function_", "findById"],
  ["title function_", "orElseThrow"],
  ["title function_", "getEmail"],
  ["string", '"https://example.org/a?b=1&c=<tag>"'],
  ["comment", "// fetch()"],
  ["string", '"""\n        /* inside the string */\n        """'],
  ["number", "2"],
]) {
  assert.ok(
    java.includes(`<span class="hljs-${kind}">${renderer.escapeHtml(literal)}</span>`),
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
        await checkBlock(displayed[count], block.join("\n"), `${note.path}, fence ${count + 1}`);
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
