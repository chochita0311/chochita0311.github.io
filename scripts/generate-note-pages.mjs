import { mkdir, readFile, readdir, rmdir, unlink } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { parseHTML } from "linkedom";
import routes from "../assets/js/archive/route.js";
import { noteIndex } from "../assets/js/note/index-data.mjs";
import { previousArticlePath } from "./note-metadata.mjs";
import { writeGeneratedFile } from "./write-generated-file.mjs";

export const generatedHeader =
  "<!doctype html>\n<!-- Generated from the Notes shell and Markdown. Edit the source, then run scripts/generate-archives-index.mjs. -->\n";

async function loadRenderers() {
  // Reuse the classic renderers in an empty document with their data dependencies.
  const context = vm.createContext({
    window: { ArchiveRoutes: routes, ArchiveTaxonomy: noteIndex },
    document: parseHTML("<html></html>").document,
    URL,
  });
  for (const file of [
    "../assets/js/shared/icons.js",
    "../assets/js/note/detail-renderer.js",
    "../assets/js/note/list-renderer.js",
  ]) {
    vm.runInContext(await readFile(new URL(file, import.meta.url), "utf8"), context, {
      filename: file,
    });
  }
  return context.window;
}

function renderArticle(template, renderer, note, previous, next) {
  const { document } = parseHTML(template);
  const get = (id) => document.getElementById(id);
  const anchor = (label, href) => {
    const link = document.createElement("a");
    link.textContent = label;
    link.setAttribute("href", href);
    return link;
  };
  const article = get("archive-detail-view");
  article.dataset.noteId = note.id;
  article.hidden = false;
  const articlePath = routes.buildNoteDetailPath(note);
  article.dataset.prerendered = articlePath;
  get("archive-load-status").hidden = true;
  renderer.setPageMetadata(document, routes.canonicalUrl(articlePath), note);

  const rendered = renderer.renderMarkdown(note.body, { primaryTitle: note.title });
  const title = get("note-title");
  title.innerHTML = renderer.titleMarkup(note.title);
  const summary = get("note-summary");
  summary.innerHTML = renderer.summaryMarkup(note.summary);
  const content = get("note-content");
  content.innerHTML = rendered.html;
  for (const [element, text] of [
    [title, note.title],
    [summary, note.summary],
    [content, note.body],
  ]) {
    element.lang = /[가-힣]/.test(text) ? "ko" : "en";
  }
  const crumbs = article.querySelector(".note-detail__breadcrumbs");
  crumbs.append(
    anchor(note.category, routes.buildCategoryPath(note.category)),
    " › ",
    anchor(note.collection, routes.buildCollectionPath(note.category, note.collection)),
  );

  get("note-published").textContent = note.created || "Not set";
  for (const tag of note.tags) {
    const link = anchor(tag, routes.buildPathForState({ tag }));
    link.className = "note-tag";
    get("note-tags").append(link);
  }
  if (!note.tags.length) get("note-tags").textContent = "No tags";

  const urls = renderer.extractReferences(note.body);
  const refs = get("note-references");
  if (urls.length) {
    const details = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = urls.length + " sources";
    if (urls.length > 1) {
      details.append(label);
      refs.append(details);
    }
    for (const url of urls) {
      const link = anchor(renderer.shortenReference(url), url);
      link.className = "note-detail__reference-link";
      (urls.length > 1 ? details : refs).append(link, " ");
    }
  } else refs.textContent = "No references";

  get("outline-count").textContent = String(rendered.outline.length);
  article.querySelector(".outline-disclosure").hidden = !rendered.outline.length;
  for (const item of rendered.outline) {
    const link = anchor(item.text, "#" + encodeURIComponent(item.id));
    link.dataset.noteOutlineLevel = item.level;
    get("note-outline").append(link);
  }
  get("note-detail-nav").innerHTML = renderer.noteNavigationMarkup(previous, next);
  return serialize(document, renderer);
}

function renderListing(template, runtime, url, { category, collection, notes }) {
  const { document } = parseHTML(template);
  const get = (id) => document.getElementById(id);
  const list = get("archive-list-view");
  list.hidden = false;
  list.dataset.prerendered = url;
  get("archive-load-status").hidden = true;
  get("archive-scope-count").textContent = notes.length + (notes.length === 1 ? " note" : " notes");
  if (!category) {
    const nav = document.createElement("nav");
    nav.className = "note-category-links";
    nav.setAttribute("aria-label", "Note categories");
    for (const { name } of noteIndex.buildCategoryArchive(notes)) {
      const link = document.createElement("a");
      link.className = "browse-notes";
      link.setAttribute("href", routes.buildCategoryPath(name));
      link.textContent = name;
      nav.append(link);
    }
    get("archive-note-list").append(nav);
    return serialize(document, runtime.NoteDetailRenderer);
  }

  const label = noteIndex.displayName(collection || category);
  get("archive-scope-title").textContent = label;
  if (collection) {
    const parent = get("archive-scope-parent");
    parent.textContent = noteIndex.displayName(category);
    parent.setAttribute("href", routes.buildCategoryPath(category));
    parent.hidden = false;
  }
  const state = { category, collection, viewMode: "list" };
  get("archive-note-list").innerHTML = noteIndex
    .sortNotes(notes)
    .map((note) => runtime.NoteArchiveListRenderer.noteCardMarkup(note, state))
    .join("");
  runtime.NoteDetailRenderer.setPageMetadata(document, routes.canonicalUrl(url), null, label);
  return serialize(document, runtime.NoteDetailRenderer);
}

function serialize(document, renderer) {
  // LinkeDOM serializes title text literally and escapes only quotes in attribute
  // values. Preserve the same text and URLs when a browser parses the result.
  document.title = renderer.escapeHtml(document.title);
  for (const element of document.querySelectorAll("*")) {
    for (const attr of element.attributes) {
      if (attr.value.includes("&")) attr.value = attr.value.replaceAll("&", "&amp;");
    }
  }
  return generatedHeader + document.documentElement.outerHTML + "\n";
}

function renderRedirect(note, renderer) {
  const target = routes.buildNoteDetailPath(note);
  return (
    generatedHeader +
    `<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Moved | Chocheetah</title>
  <link rel="canonical" href="${routes.canonicalUrl(target)}">
  <script>location.replace("${target}" + location.search + location.hash)</script>
  <noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
</head>
<body><a href="${target}">${renderer.escapeHtml(note.title)}</a></body>
</html>\n`
  );
}

export async function writeNotePages(notes, root) {
  const directory = path.join(root, "archive", "note");
  const template = await readFile(new URL("./templates/notes.html", import.meta.url), "utf8");
  const runtime = await loadRenderers();
  const pages = new Map();
  const articleIds = new Map();
  const scopes = new Map([[routes.buildNoteListPath(), { notes }]]);
  function addToScope(url, category, collection, note) {
    if (!scopes.has(url)) scopes.set(url, { category, collection, notes: [] });
    const scope = scopes.get(url);
    if (scope.category !== category || scope.collection !== collection)
      throw new Error("Two source folders map to " + url);
    scope.notes.push(note);
  }
  const sameCollection = (a, b) => a && a.category === b.category && a.collection === b.collection;
  for (const [i, note] of notes.entries()) {
    addToScope(routes.buildCategoryPath(note.category), note.category, null, note);
    addToScope(
      routes.buildCollectionPath(note.category, note.collection),
      note.category,
      note.collection,
      note,
    );
    const previous = sameCollection(notes[i - 1], note) ? notes[i - 1] : null;
    const next = sameCollection(notes[i + 1], note) ? notes[i + 1] : null;
    const articlePath = routes.buildNoteDetailPath(note);
    articleIds.set(articlePath, note.id);
    pages.set(
      articlePath,
      renderArticle(template, runtime.NoteDetailRenderer, note, previous, next),
    );
  }
  for (const [url, scope] of scopes) pages.set(url, renderListing(template, runtime, url, scope));
  for (const note of notes) {
    for (const alias of note.aliases) {
      const oldPath = previousArticlePath(alias, note.path);
      if (pages.has(oldPath)) throw new Error("Previous article path already in use: " + oldPath);
      articleIds.set(oldPath, note.id);
      pages.set(oldPath, renderRedirect(note, runtime.NoteDetailRenderer));
    }
  }
  await syncPages(directory, pages);
  return buildAnalyticsRoutes(articleIds);
}

export function buildAnalyticsRoutes(articleIds) {
  const pages = new Set([
    routes.buildLandingPath(),
    routes.buildArchiveHomePath(),
    routes.buildDesignPath(),
    "/about/",
    routes.buildNoteListPath(),
  ]);
  // A visitor may have opened only the listing before its last article moved.
  // Retain those paths for reporting without generating retired pages or sitemap entries.
  for (const url of articleIds.keys()) {
    const collection = path.posix.dirname(url);
    pages.add(path.posix.dirname(collection) + "/");
    pages.add(collection + "/");
  }
  return Object.fromEntries([...Array.from(pages, (url) => [url, null]), ...articleIds]);
}

async function syncPages(directory, pages) {
  const base = routes.buildNoteListPath();
  const stale = [];
  const directories = new Set();
  for (const url of pages.keys()) {
    if (url === base) continue;
    let folder = base;
    for (const part of url.slice(base.length, -1).split("/")) {
      folder += part + "/";
      directories.add(folder);
    }
  }
  async function inspect(folder, url) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.name.toLowerCase() === "index.html") {
        if (entry.name !== "index.html" || !entry.isFile()) {
          if (pages.has(url)) throw new Error("Expected a regular file at " + file);
          continue;
        }
        const existing = await readFile(file, "utf8");
        if (pages.get(url) === existing) pages.delete(url);
        else if (!existing.startsWith(generatedHeader)) {
          if (pages.has(url)) throw new Error("Unmanaged note page at " + file);
        } else if (!pages.has(url)) stale.push(file);
        continue;
      }
      const name = entry.name.normalize("NFC");
      const child = url + encodeURIComponent(name) + "/";
      if (
        directories.has(url + encodeURIComponent(name.toLowerCase()) + "/") &&
        (!entry.isDirectory() || name !== name.toLowerCase())
      )
        throw new Error("Note URL collides with " + file);
      if (entry.isDirectory()) await inspect(file, child);
    }
  }
  await mkdir(directory, { recursive: true });
  await inspect(directory, base);
  // Replace complete files. An interrupted regeneration leaves the last published
  // version readable, and unrelated files alongside a retired note are preserved.
  for (const [url, html] of pages) {
    const folder = path.join(directory, decodeURIComponent(url.slice(base.length)));
    await mkdir(folder, { recursive: true });
    await writeGeneratedFile(path.join(folder, "index.html"), html);
  }
  for (const file of stale) {
    try {
      await unlink(file);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    let folder = path.dirname(file);
    while (folder !== directory) {
      try {
        await rmdir(folder);
      } catch (error) {
        if (error.code === "ENOTEMPTY" || error.code === "EEXIST") break;
        if (error.code !== "ENOENT") throw error;
      }
      folder = path.dirname(folder);
    }
  }
}
