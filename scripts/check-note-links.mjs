import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(
  new URL("../assets/js/note/detail-renderer.js", import.meta.url),
  "utf8",
);
const poi = "https://example.org/poi#xssf_sax_api";
const method = "https://example.org/api#afterCompletion(int)";
const query = "https://example.org/api_(v2)?a=1&b=2";
const trailingUnderscore = "https://example.org/path_";
const markdown = [
  "Use `retry_delay`, **`retry_exponential_backoff`**, and `execution_timeout`.",
  "## References",
  `- [[Spring] read \`docs\`](${poi})`,
  `- (${method}).`,
  `- **[API [v2]](${query})**`,
  `- [${poi}](${poi})`,
  `- ordinary_identifier followed by ${trailingUnderscore}`,
].join("\n");

const sourcePath = "NOTES/Technology/.NET/C# and 100% CPU?.md";
const context = vm.createContext({
  window: {},
  fetch: async (url) => {
    assert.equal(url, "/NOTES/Technology/.NET/C%23%20and%20100%25%20CPU%3F.md");
    return { ok: true, text: async () => markdown };
  },
});
vm.runInContext(source, context);
const { rendered, references, path } = await context.window.NoteDetailRenderer.loadNoteData(
  sourcePath,
  "/",
);
assert.equal(path, sourcePath);
const hrefs = Array.from(rendered.html.matchAll(/<a href="([^"]*)"/g), ([, href]) =>
  href.replaceAll("&amp;", "&"),
);
assert.deepEqual(hrefs, [poi, method, query, poi, trailingUnderscore]);
assert.deepEqual(Array.from(references), [...new Set(hrefs)]);
assert.ok(
  rendered.html.includes('[Spring] read <code class="note-detail__inline-code">docs</code></a>'),
);
assert.ok(rendered.html.includes("</a>).</li>"));
assert.ok(rendered.html.includes(">API [v2]</a></strong>"));
assert.ok(rendered.html.includes('<code class="note-detail__inline-code">retry_delay</code>'));
assert.ok(
  rendered.html.includes('<code class="note-detail__inline-code">execution_timeout</code>'),
);
assert.ok(
  rendered.html.includes(
    '<strong><code class="note-detail__inline-code">retry_exponential_backoff</code></strong>',
  ),
);

const svgPath = "/assets/notes/first-agent-skill/example.svg";
const externalSvg = "https://example.org/figure.svg";
const figureMarkdown = [
  "Before the figure.",
  `![Compare "before" & after](${svgPath})`,
  "After the figure.",
  `![External figure](${externalSvg})`,
  "![Outside the assets folder](/notes/figure.svg)",
  "![Outside the assets folder](/assets/../figure.svg)",
  "![Another format](/assets/notes/example.png)",
  `![ ](${svgPath})`,
  `Inline ![image](${svgPath})`,
].join("\n");
const renderer = context.window.NoteDetailRenderer;
const figureHtml = renderer.renderMarkdown(figureMarkdown).html;
assert.equal(Array.from(figureHtml.matchAll(/<img\b/g)).length, 1);
assert.ok(
  figureHtml.includes(`<img src="${svgPath}" alt="Compare &quot;before&quot; &amp; after">`),
);
assert.doesNotMatch(figureHtml, /<figcaption\b|View full size/);
assert.match(figureHtml, /<p>Before the figure\.<\/p>\s*<figure class="note-detail__figure">/);
assert.match(figureHtml, /<\/figure><p>After the figure\./);
assert.deepEqual(Array.from(renderer.extractReferences(figureMarkdown)), [externalSvg]);
console.log("Note body and References preserve Markdown links and local SVG figures.");
