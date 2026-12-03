import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join, posix } from "node:path";

// Every official preview imports the same runtime. Deliver its existing SystemJS
// registrations together, under their original URLs, so examples share module instances.
export async function buildDesignRuntime(library) {
  const modules = new Map();
  async function collect(file) {
    if (modules.has(file)) return;
    const code = await readFile(join(library, file), "utf8");
    const match = /^System\.register\((\[[^\]]*\]),/.exec(code);
    if (!match) throw new Error("Unknown preview module format in " + file);
    modules.set(file, code.replace("System.register(", "register(" + JSON.stringify(file) + ","));
    for (const dep of JSON.parse(match[1])) {
      const target = posix.join(posix.dirname(file), dep);
      if (!dep.startsWith(".") || !target.startsWith("js/")) {
        throw new Error("Unknown preview dependency " + dep + " in " + file);
      }
      await collect(target);
    }
  }
  await collect("js/runtime.js");
  const pack = [
    "(() => {",
    "const base = document.currentScript.src;",
    "const modules = new Map();",
    "function register(file, deps, declare) { modules.set(new URL(file, base).href, [deps, declare]); }",
    ...modules.values(),
    "const instantiate = System.instantiate;",
    "System.instantiate = function (url, parent, meta) {",
    "  return modules.get(url) || instantiate.call(this, url, parent, meta);",
    "};",
    "})();",
  ].join("\n");
  const version = createHash("sha256").update(pack).digest("hex").slice(0, 12);
  await writeFile(join(library, "preview-runtime.js"), pack);
  const page = join(library, "preview.html");
  const html = await readFile(page, "utf8");
  const scripts =
    '<script src="media.js"></script><script src="system.js"></script><script src="preview.js"></script>';
  if (!html.includes(scripts) || !html.includes("</head>"))
    throw new Error("Unrecognized preview document");
  const code = await readFile(join(library, "preview.js"), "utf8");
  const start = 'const [runtime,example]=await Promise.all([System.import("./js/runtime.js")';
  if (!code.includes(start)) throw new Error("Unrecognized preview entry");
  // The parser runs the small preview entry first. Let it discover the provider
  // styles and example module while the deferred shared pack is still in flight.
  // If the pack fails, SystemJS can still fetch the original standalone modules.
  const beforeImport = [
    "if (/^e-[0-9a-f]{16}$/.test(id)) {",
    '  const hint=document.createElement("link");hint.rel="preload";hint.as="script";hint.href="js/"+id+".js";document.head.append(hint);',
    "}",
    'const pack=document.getElementById("shared-preview-runtime"), frame=window.frameElement;',
    'await new Promise(done=>{pack.addEventListener("load",done,{once:true});pack.addEventListener("error",done,{once:true});});',
    "if (frame && !frame.isConnected) return;",
    start,
  ].join("\n");
  const entry = code.replace(start, beforeImport);
  const entryVersion = createHash("sha256").update(entry).digest("hex").slice(0, 12);
  // Previous preview documents still request preview.js and have no bundle tag.
  await writeFile(join(library, "preview-entry.js"), entry);
  await writeFile(
    page,
    html
      .replace(scripts, "")
      .replace(
        "</head>",
        '<script defer src="media.js"></script><script defer src="system.js"></script><script defer src="preview-entry.js?v=' +
          entryVersion +
          '"></script><script defer id="shared-preview-runtime" src="preview-runtime.js?v=' +
          version +
          '"></script></head>',
      ),
  );
}
