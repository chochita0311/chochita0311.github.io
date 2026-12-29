import { readFile } from "node:fs/promises";
import { createContext, runInContext } from "node:vm";
import { parseHTML } from "linkedom";
import { format } from "prettier";
import routes from "../assets/js/archive/route.js";
import { showRecentNotes } from "../assets/js/landing/recent-notes.mjs";
import { noteIndex } from "../assets/js/note/index-data.mjs";

const read = (file, encoding = "utf8") => readFile(new URL(file, import.meta.url), encoding);

export async function renderHome(notes) {
  const template = await read("./templates/home.html");
  const symbols = await read("../assets/fonts/shell-symbols.woff2", "base64");
  const { document } = parseHTML(template.replace("{{shellSymbols}}", symbols));
  // Build with the same routes, labels, counts and order as the interactive menus.
  const taxonomy = { ...noteIndex, loadNoteIndex: async () => notes };
  const context = createContext({
    document,
    window: { ArchiveRoutes: routes, ArchiveTaxonomy: taxonomy },
    clearTimeout,
  });
  for (const file of ["../assets/js/shared/icons.js", "../assets/js/shell/topbar.js"]) {
    await runInContext(await read(file), context, { filename: file });
  }
  await showRecentNotes(taxonomy, document, routes);
  const options = JSON.parse(await read("../configs/lint/prettier.config.json"));
  return {
    html: await format(document.toString(), { ...options, filepath: "index.html" }),
    desktop: document.getElementById("topbar-categories-panel").innerHTML,
    mobile: document.querySelector("[data-mobile-note-menu]").innerHTML,
  };
}

export async function renderSection(section, menus) {
  const template = "./templates/" + section + ".html";
  let source = await read(template);
  for (const key of ["desktop", "mobile"]) {
    const start = `<!-- generated:notes-${key} -->`;
    const end = `<!-- end:notes-${key} -->`;
    const parts = source.split(start + end);
    if (parts.length !== 2) throw new Error(`Expected one empty ${key} menu in ${template}`);
    source = parts[0] + start + menus[key] + end + parts[1];
  }
  return source;
}
