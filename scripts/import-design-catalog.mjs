import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDesignRoutes } from "./build-design-routes.mjs";
import { buildDesignRuntime } from "./build-design-runtime.mjs";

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
// Cached HTML can still reference the full-index entries after a Pages release.
// Keep those URLs usable and publish the route-aware entries at their own paths.
const fullIndexApp = siteResources(app);
app = replaceRequired(app, "FACollection.index.has(id)", "window.DesignCatalogData.has(id)");
app = replaceRequired(
  app,
  "FAPaletteTools.render(id,current.params);",
  "window.renderDesignCollection(current,saved,{},()=>window.FAPaletteTools.render(id,current.params),FACollection.navigation);",
);
app = replaceRequired(
  app,
  "function renderRoute() {",
  "function renderRoute() {\n  window.beginDesignRoute();",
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
const fullIndexCatalog = siteResources(gallery);
gallery = replaceRequired(
  gallery,
  "directory.innerHTML='<div class=\"nav-group\">'",
  "window.updateDesignDirectory('<div class=\"nav-group\">'",
);
gallery = replaceRequired(gallery, "+studioNav;", "+studioNav);");
gallery = replaceRequired(
  gallery,
  'document.querySelectorAll("[data-thumb]").forEach(async el=>{',
  "window.observeDesignTiles(async el=>{",
);
gallery = replaceRequired(
  gallery,
  "const {list:catalog,providers,stories}=window.FAIndex;\n  const index=new Map(catalog.map(r=>[r.id,r]));",
  "const {providers,stories}=window.FAIndex;\n  const {catalog,index,counts}=window.DesignCatalogData;",
);
gallery = replaceRequired(
  gallery,
  "  const counts=Object.fromEntries(Object.keys(kinds).map(k=>[k,catalog.filter(r=>r.kind===k).length]));\n",
  "",
);
gallery = replaceRequired(
  gallery,
  "const search=new Map(catalog.map(r=>{",
  "const search=new Map();\n  function searchText(r){\n    if(search.has(r.id))return search.get(r.id);",
);
gallery = replaceRequired(
  gallery,
  'return [r.id,keyText(r)+" "+terms.toLowerCase()];\n  }));',
  'const text=keyText(r)+" "+terms.toLowerCase();\n    search.set(r.id,text);return text;\n  }',
);
gallery = replaceRequired(
  gallery,
  "search.get(row.id).includes(term)",
  "searchText(row).includes(term)",
);
gallery = replaceRequired(
  gallery,
  "const rows=await Promise.all(group.refs.map(record));",
  "const rows=window.DesignCatalogData.records.get(id) || await Promise.all(group.refs.map(record));",
);
gallery = replaceRequired(
  gallery,
  "const {p,r,imp}=variant, examples=imp?.examples || [];",
  "const {p,r,imp}=variant, examples=imp?.examples || [];\n    const relatedRows=window.DesignCatalogData.related(r);\n    if(relatedRows){await relatedRows;if(token!==location.hash)return;}",
);
gallery = replaceRequired(
  gallery,
  'if(imp?.parent && index.has("component-"+imp.parent))',
  'const parentTitle=imp?.parent && window.DesignCatalogData.title("component-"+imp.parent);\n    if(parentTitle)',
);
gallery = replaceRequired(gallery, 'index.get("component-"+imp.parent).title', "parentTitle");
gallery = replaceRequired(
  gallery,
  "const token=location.hash;const rows=",
  "let token=location.hash;const stillSelected=()=>isCurrent() && token===location.hash;const rows=",
);
gallery = replaceRequired(
  gallery,
  "async function asset(id)",
  "async function asset(id,isCurrent)",
);
gallery = gallery.replaceAll("displayAsset(html,id,token)", "displayAsset(html,id,stillSelected)");
gallery = gallery.replaceAll("token!==location.hash", "!stillSelected()");
gallery = replaceRequired(
  gallery,
  'if(invalid || (from && from!==p))history.replaceState(null,"",exampleHref(id,variant,example));',
  'if(invalid || (from && from!==p)){history.replaceState(null,"",exampleHref(id,variant,example));token=location.hash;}',
);
gallery = replaceRequired(
  gallery,
  'const action=current.view==="asset"?',
  'const show=isCurrent=>current.view==="asset"?',
);
gallery = replaceRequired(gallery, "?asset(current.id):", "?asset(current.id,isCurrent):");
gallery = replaceRequired(
  gallery,
  "Promise.resolve(action).catch(e=>{main.innerHTML='<p role=\"alert\">'+esc(e.message)+'</p>';});",
  "window.renderDesignCollection(current,saved,familyKeys,show,navigation,translations);",
);

// Build a complete, matched runtime and index before making the new shelf available.
const staging = await mkdtemp(join(dirname(target), ".catalog-import-"));
const next = join(staging, "next");
const previous = join(staging, "previous");
let keepBackup = false;
try {
  await mkdir(next);
  for (const name of assets)
    await cp(join(source, name), join(next, name), { recursive: true, force: true });
  await buildDesignRoutes(join(next, "library"));
  await buildDesignRuntime(join(next, "library"));
  await writeFile(join(next, "app.js"), fullIndexApp);
  await writeFile(join(next, "library/catalog.js"), fullIndexCatalog);
  await writeFile(join(next, "library/route-app.js"), siteResources(app));
  await writeFile(join(next, "library/route-catalog.js"), siteResources(gallery));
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
