import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const source = resolve(process.argv[2] || join(project, "../form-archive/dist"));
const target = join(project, "archive/design/elements");
const assets = [
  "library",
  "code",
  "examples",
  "fonts",
  "catalog.js",
  "library.css",
  "app.js",
  "inspect.js",
  "pickers.js",
  "preview-editor.js",
  "palette-tools.js",
];

const chromeStyles = [
  "library.css",
  "library/loading.css",
  "library/catalog.css",
  "library/reading.css",
  "library/block-studies.css",
];
const resourceRoot = "/archive/design/elements/";

function replaceRequired(text, before, after) {
  if (!text.includes(before))
    throw new Error("Unrecognized library build near " + before.slice(0, 60));
  return text.replace(before, after);
}

// Only the catalog shell moves up one directory. The documents inside each example
// keep their original paths, code, notices and independent styles.
function siteResources(text) {
  return text.replace(/(["'])(library|examples|code)\//g, "$1" + resourceRoot + "$2/");
}

let app = await readFile(join(source, "app.js"), "utf8");
const menuStart = app.indexOf("function closeMenu()");
const menuEnd = app.indexOf("function normalize(value)", menuStart);
if (menuStart < 0 || menuEnd < 0) throw new Error("Unrecognized catalog drawer");
app = replaceRequired(app.slice(0, menuStart) + app.slice(menuEnd), "  closeMenu();", "");
app = replaceRequired(
  app,
  'const directory = document.querySelector("#directory"), menu = document.querySelector("#browse-menu");',
  'const directory = document.querySelector("#directory");',
);
app = replaceRequired(
  app,
  'document.querySelector("#find").onsubmit',
  'document.querySelector("#shell-search").onsubmit',
);
app = app
  .replaceAll("form-archive:saved:v1", "chocheetah:design:saved")
  .replaceAll(" · Form Archive", " · Chocheetah")
  .replace("(max-width: 800px)", "(max-width: 860px)");
app = replaceRequired(
  app,
  'familyNames.get(family) || "Design element library"',
  'familyNames.get(family) || "Studio"',
);
app = replaceRequired(app, 'all:"All elements",saved:', 'all:"Studio",saved:');
app = replaceRequired(
  app,
  "Try a control, choose a color, or take the code with you.",
  "Interactive studies with editable previews and source code.",
);

let gallery = await readFile(join(source, "library/catalog.js"), "utf8");
gallery = replaceRequired(gallery, "<h1>Form Archive</h1>", "<h1>Design library</h1>");
gallery = replaceRequired(
  gallery,
  "A reference library for interface design. Explore working components, motion studies, and color systems, then take the pieces into your own work.",
  "Interface components, motion studies and color palettes with working examples and code.",
);
gallery = replaceRequired(
  gallery,
  'document.querySelector(".mast").getBoundingClientRect()',
  'document.querySelector(".topbar").getBoundingClientRect()',
);
gallery = gallery.replaceAll(" · Form Archive", " · Chocheetah");

// Build a complete, matched runtime and index before making the new shelf available.
const staging = await mkdtemp(join(dirname(target), ".catalog-import-"));
const next = join(staging, "next");
const previous = join(staging, "previous");
let keepBackup = false;
try {
  await mkdir(next);
  for (const name of assets)
    await cp(join(source, name), join(next, name), { recursive: true, force: true });
  await writeFile(join(next, "app.js"), siteResources(app));
  await writeFile(join(next, "library/catalog.js"), siteResources(gallery));
  for (const file of ["library/readings.js", "library/topics.js"]) {
    await writeFile(join(next, file), siteResources(await readFile(join(source, file), "utf8")));
  }

  // Scope the original library chrome to its own DOM. The header, sidebar and drawer
  // use the shared site styles; standalone previews use the untouched stylesheets.
  const styles = await Promise.all(
    chromeStyles.map((file) => readFile(join(source, file), "utf8")),
  );
  const css = styles.join("\n").replace(/--(ink|edge)(?![\w-])/g, "--catalog-$1");
  await writeFile(
    join(next, "workspace.css"),
    "@scope (.design-page) to (.topbar, .sidebar, .library-drawer) {\n" + css + "\n}\n",
  );

  // Keep the site-owned legacy entry and any adjacent files across imports.
  for (const name of await readdir(target)) {
    if (!assets.includes(name) && !["workspace.css", "collections.js"].includes(name)) {
      await cp(join(target, name), join(next, name), { recursive: true });
    }
  }
  await rename(target, previous);
  try {
    await rename(next, target);
  } catch (error) {
    try {
      await rename(previous, target);
    } catch (restoreError) {
      keepBackup = true;
      throw new Error("Could not restore the previous design catalog from " + previous, {
        cause: restoreError,
      });
    }
    throw error;
  }
} finally {
  if (!keepBackup) await rm(staging, { recursive: true, force: true });
}
console.log("Design library refreshed from " + source);
