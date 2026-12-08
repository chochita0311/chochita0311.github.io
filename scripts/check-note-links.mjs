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

const context = vm.createContext({
  window: {},
  fetch: async () => ({ ok: true, text: async () => markdown }),
});
vm.runInContext(source, context);
const { rendered, references } = await context.window.NoteDetailRenderer.loadNoteData("links.md");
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
console.log("Note body and References preserve Markdown link destinations.");
