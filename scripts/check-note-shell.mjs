import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { parseHTML } from "linkedom";
import archiveRoutes from "../assets/js/archive/route.js";
import { noteIndex } from "../assets/js/note/index-data.mjs";
import { renderHome, renderSection } from "./generate-home.mjs";
import { generatedHeader } from "./generate-note-pages.mjs";
import { noteShellScripts } from "./generate-note-shell.mjs";
import { noteAliases, parseFrontmatter, previousArticlePath } from "./note-metadata.mjs";

const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
const site = "https://chocheetah.test";
const indexBootstrap = "/assets/js/note/index-bootstrap.js";
const sidebar = "/assets/js/shell/sidebar.js";
const recent = "/assets/js/landing/recent-notes.mjs";
const analyticsTotals = "/assets/js/shell/analytics-totals.mjs";
const film = "/assets/js/landing/film.js";
const icons = "/assets/js/shared/icons.js";
const routes = "/assets/js/archive/route.js";
const topbar = "/assets/js/shell/topbar.js";
const archive = "/assets/js/note/archive-controller.js";
const listLoading = "/assets/js/note/list-loading.js";
const detail = "/assets/js/note/detail-controller.js";
const library = "/assets/js/shell/library.js";
const handoff = "/assets/js/shell/handoff.js";
const notesTemplate = "scripts/templates/notes.html";
const legacySheet = new URL("/assets/css/app.css", site);
const stylesheetSelector = 'link[rel~="stylesheet" i]';
// Cached HTML still uses these imports. New shells must expose the same cascade directly.
const sharedStyles = (await read("assets/css/app.css"))
  .trim()
  .split(/\r?\n/)
  .map((line) => {
    const match = line.match(/^@import url\("([^"]+)"\);$/);
    assert.ok(match, "Unexpected rule in app.css: " + line);
    return new URL(match[1], legacySheet);
  });
const sharedPaths = new Set([legacySheet.pathname, ...sharedStyles.map((url) => url.pathname)]);
for (const style of sharedStyles) await access(new URL(style.pathname.slice(1), root));

function isClassic(script) {
  return (
    ["", "application/javascript", "text/javascript"].includes(
      (script.getAttribute("type") ?? "").trim().toLowerCase(),
    ) && !script.hasAttribute("nomodule")
  );
}

function activeElements(document, selector) {
  // LinkeDOM can expose fallback text as child elements that a browser never runs.
  return [...document.querySelectorAll(selector)].filter(
    (element) =>
      element.namespaceURI === "http://www.w3.org/1999/xhtml" &&
      !element.closest("template, noscript, iframe, noembed, noframes, xmp, plaintext"),
  );
}

async function readDocument(file) {
  const { document } = parseHTML(await read(file));
  // LinkeDOM preserves attribute case. The browser folds names and keeps the first duplicate.
  for (const element of document.querySelectorAll("script, base, link, meta, a")) {
    const names = new Set();
    for (const { name, value } of [...element.attributes]) {
      const lower = name.toLowerCase();
      if (name !== lower) {
        element.removeAttribute(name);
        if (!names.has(lower)) element.setAttribute(lower, value);
      }
      names.add(lower);
    }
  }
  return document;
}

function checkStylesheets(document, base, file) {
  const styles = activeElements(document, stylesheetSelector);
  const styleUrls = styles.map((link) => new URL(link.getAttribute("href"), base));
  assert.deepEqual(
    styleUrls.slice(0, sharedStyles.length).map(String),
    sharedStyles.map(String),
    file + " must load the shared styles in app.css order before page styles",
  );
  for (const link of styles.slice(0, sharedStyles.length)) {
    assert.ok(
      link.parentElement === document.head &&
        !link.matches('[rel~="alternate" i], [disabled], [media]'),
      file + " must apply shared styles unconditionally in the head",
    );
  }
  for (const url of styleUrls.slice(sharedStyles.length)) {
    assert.ok(!sharedPaths.has(url.pathname), file + " must load shared styles only once");
  }
}

async function checkShell(file, entry, pathname = file) {
  const document = await readDocument(file);
  const sectionLinks = (selector) =>
    Array.from(document.querySelectorAll(selector), (link) => {
      assert.ok(link.classList.contains("nav-link"), file + " must share section link styling");
      return {
        label: link.textContent.trim(),
        href: link.getAttribute("href"),
        current: link.hasAttribute("aria-current"),
      };
    });
  assert.deepEqual(
    sectionLinks(".drawer-routes a"),
    sectionLinks(".topbar__nav > a, .topbar__nav > .nav-dropdown > a"),
    file + " must show the same sections and current destination in the drawer and header",
  );

  const page = new URL(pathname, site);
  const base = new URL(document.querySelector("base[href]")?.getAttribute("href") ?? "", page);
  const scriptNodes = activeElements(document, "script");
  const scripts = scriptNodes.filter((script) => script.hasAttribute("src"));
  const urls = scripts.map((script) => new URL(script.getAttribute("src"), base));
  const showsCounts = file === "index.html" || entry === sidebar;
  assert.equal(
    urls.filter((url) => url.origin === site && url.pathname === analyticsTotals).length,
    showsCounts ? 1 : 0,
    file + " loads the optional counts only on Home and Notes",
  );
  const position = (path) => urls.findIndex((url) => url.origin === site && url.pathname === path);
  const before = (dependency, consumer) => {
    const start = position(dependency);
    assert.ok(
      start >= 0 && start < position(consumer),
      file + " loads " + dependency + " before " + consumer,
    );
  };
  const theme = scripts[position("/assets/js/shell/bootstrap.js")];
  assert.ok(
    theme && isClassic(theme) && !theme.hasAttribute("defer") && !theme.hasAttribute("async"),
    file + " must run the appearance bootstrap while parsing",
  );
  assert.equal(
    document.head.querySelector(`script[src], ${stylesheetSelector}`),
    theme,
    file + " must set the initial appearance before styles load",
  );
  checkStylesheets(document, base, file);

  before(routes, topbar);
  if (theme.hasAttribute("data-static-menus")) {
    if (file !== notesTemplate) assert.ok(document.querySelector(".menu-overview"), file);
    before(topbar, library);
    before(library, icons);
  } else {
    before(icons, topbar);
    if (entry) before(entry, topbar);
  }
  if (entry === sidebar) {
    before(library, handoff);
    before(icons, sidebar);
    before(listLoading, routes);
    before(indexBootstrap, listLoading);
    before(listLoading, icons);
    before(listLoading, sidebar);
    before("/assets/js/note/view-controls.js", listLoading);
    before("/assets/js/note/list-renderer.js", listLoading);
    before(listLoading, archive);
    before(icons, detail);
    for (const dependency of [
      sidebar,
      handoff,
      "/assets/js/note/detail-renderer.js",
      detail,
      "/assets/js/note/search.js",
      "/assets/js/note/view-controls.js",
      "/assets/js/note/list-renderer.js",
      "/assets/js/note/popular-tags.js",
    ]) {
      before(dependency, archive);
    }
  } else {
    assert.equal(position(sidebar), -1, file);
  }
  if (file === "index.html") {
    assert.equal(position(indexBootstrap), -1, "Home already includes the directory");
    assert.equal(position(recent), -1);
    assert.equal(document.getElementById("home-recent-notes-entry"), null);
    assert.ok(position(film) >= 0, file);
    assert.equal(position("/assets/js/landing/main.js"), -1, file);
    assert.ok(
      document.head.querySelector('link[rel="stylesheet"][href^="/assets/css/privacy.css"]'),
    );
    // Cached Home pages can still import this module.
    await access(new URL(recent.slice(1), root));
  }
  for (const [index, script] of scripts.entries()) {
    const url = urls[index];
    if (file === notesTemplate) {
      assert.match(script.getAttribute("src"), /^\/(?!\/)/, "Note pages vary in URL depth");
    }
    if (url.origin !== site) continue;
    await access(new URL(url.pathname.slice(1), root));
    if (script === theme || !url.pathname.startsWith("/assets/js/")) continue;
    // The independent counter is optional. It must never delay the ordered shell.
    if (url.pathname === analyticsTotals) {
      assert.equal(script.getAttribute("type"), "module", file);
      assert.ok(script.hasAttribute("async") && script.parentElement === document.body, file);
      assert.ok(script.matches("main ~ script"), file + " must parse the content before counts");
      continue;
    }
    assert.ok(
      script.hasAttribute("defer") && !script.hasAttribute("async") && isClassic(script),
      file + " must load " + url.pathname + " as an ordered deferred classic script",
    );
  }
  return scriptNodes.map((script) => ({
    parent: script.parentElement.localName,
    attributes: Object.fromEntries(
      [...script.attributes].map(({ name, value }) => [
        name,
        name === "src" ? new URL(value, base).href : value,
      ]),
    ),
    content: script.textContent,
  }));
}

async function* publishedNotePages(directory, pathname = directory) {
  const entries = await readdir(new URL(directory.slice(1), root), { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      yield* publishedNotePages(
        directory + encodeURIComponent(entry.name) + "/",
        pathname + encodeURIComponent(entry.name.normalize("NFC")) + "/",
      );
    } else if (entry.isFile() && entry.name === "index.html") {
      yield { file: directory.slice(1) + "index.html", pathname };
    }
  }
}

async function checkNoteRedirect(file, target) {
  const document = await readDocument(file);
  assert.equal(
    document.body.querySelector("a[href]")?.getAttribute("href"),
    target,
    file + " redirect link must match the declared alias destination",
  );
  assert.equal(
    document.head.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    archiveRoutes.canonicalUrl(target),
    file + " redirect canonical URL",
  );
  const scripts = activeElements(document, "script");
  const [redirect] = scripts;
  assert.ok(
    scripts.length === 1 &&
      redirect.parentElement === document.head &&
      isClassic(redirect) &&
      !redirect.hasAttribute("src"),
    file + " must run its inline redirect while parsing",
  );
  assert.equal(
    redirect.textContent.trim(),
    `location.replace(${JSON.stringify(target)} + location.search + location.hash)`,
    file + " redirect must preserve the query and fragment",
  );
  assert.equal(
    document.querySelector('noscript meta[http-equiv="refresh"]')?.getAttribute("content"),
    `0;url=${target}`,
    file + " redirect without JavaScript",
  );
}

for (const [file, entry] of [
  ["index.html", null],
  ["about/index.html", null],
  ["privacy/index.html", null],
  ["archive/design/index.html", indexBootstrap],
]) {
  await checkShell(file, entry);
}

const templateScripts = await checkShell(notesTemplate, sidebar);
assert.deepEqual(
  await checkShell("archive/index.html", sidebar),
  templateScripts,
  "Both All notes entrances must use the generated Notes shell",
);
const notes = JSON.parse(await read("assets/generated/archives-index.json"));
await checkHome(notes);

async function checkHome(notes) {
  const html = await read("index.html");
  const rendered = await renderHome(notes);
  assert.ok(html === rendered.html, "Regenerate Home with npm run generate:notes");
  for (const name of ["about", "privacy"]) {
    const file = name + "/index.html";
    const page = await read(file);
    assert.ok(
      page === (await renderSection(name, rendered)),
      "Regenerate " + file + " with npm run generate:notes",
    );
    const section = parseHTML(page).document;
    for (const [selector, fragment] of [
      ["#topbar-categories-panel", rendered.desktop],
      ["[data-mobile-note-menu]", rendered.mobile],
    ]) {
      assert.ok(
        section.querySelector(selector).innerHTML.includes(fragment),
        file + " needs updated Notes menus",
      );
    }
  }
  const { document } = parseHTML(html);
  for (const theme of ["light", "dark"]) {
    const { document: firstPaint } = parseHTML(html);
    firstPaint.documentElement.dataset.theme = theme;
    const script = firstPaint.querySelector(".topbar + script");
    runInNewContext(script.textContent, { document: firstPaint });
    const selected = firstPaint.querySelectorAll('.appearance [aria-pressed="true"]');
    assert.equal(selected.length, 1);
    assert.equal(selected[0].dataset.appearance, theme);
  }
  // LinkeDOM can serialize a Korean slug literally. Compare the encoded destinations.
  const links = (selector) => Array.from(document.querySelectorAll(selector), (link) => link.href);
  assert.deepEqual(
    links(".home-recent:not([hidden]) #recent-notes a"),
    noteIndex
      .sortNotes(notes)
      .slice(0, 3)
      .map((note) => archiveRoutes.buildNoteDetailPath(note)),
  );
  const categories = noteIndex.buildCategoryArchive(notes);
  const directory = categories.flatMap((category) => [
    archiveRoutes.buildCategoryPath(category.name),
    ...category.collections.map((collection) =>
      archiveRoutes.buildCollectionPath(category.name, collection.name),
    ),
  ]);
  assert.deepEqual(links("[data-mobile-note-menu] a"), directory);
  assert.deepEqual(
    links("#topbar-categories-panel [data-topbar-category]").sort(),
    [...directory].sort(),
  );
  assert.equal(document.querySelector(".menu-overview small").textContent, String(notes.length));
  // Binding the static menu must not start an index request or add a second set of links.
  let requests = 0;
  const window = {
    ArchiveTaxonomy: {
      loadNoteIndex() {
        requests++;
        return notes;
      },
    },
  };
  await runInNewContext(await read(topbar.slice(1)), { document, window, clearTimeout });
  document.getElementById("topbar-collections-toggle").click();
  assert.equal(requests, 0);
  assert.equal(document.querySelectorAll(".menu-overview").length, 1);
  assert.deepEqual(links("[data-mobile-note-menu] a"), directory);
  for (const button of document.querySelectorAll(".menu-branch button")) {
    button.click();
    assert.equal(button.getAttribute("aria-expanded"), "true");
    const list = document.getElementById(button.getAttribute("aria-controls"));
    assert.equal(list.hasAttribute("inert"), false);
    assert.equal(document.querySelectorAll(".menu-collections:not([inert])").length, 1);
  }
}

const noteRoot = archiveRoutes.buildNoteListPath();
const shellPaths = new Set([noteRoot]);
const articlePaths = new Set();
const articleScripts = templateScripts.filter(
  ({ attributes }) => !Object.hasOwn(attributes, "data-list-entry"),
);
assert.equal(articleScripts.length, templateScripts.length - 1, "One listing-only preview");
const redirectPaths = new Map();
for (const note of notes) {
  const { category, collection } = note;
  const target = archiveRoutes.buildNoteDetailPath(note);
  shellPaths.add(archiveRoutes.buildCategoryPath(category));
  shellPaths.add(archiveRoutes.buildCollectionPath(category, collection));
  shellPaths.add(target);
  articlePaths.add(target);
  const source = note.path.split("/").map(encodeURIComponent).join("/");
  const { attributes } = parseFrontmatter(await read(source));
  for (const alias of noteAliases(attributes, note.path)) {
    const previousPath = previousArticlePath(alias, note.path);
    assert.ok(!redirectPaths.has(previousPath), "Duplicate Notes redirect " + previousPath);
    redirectPaths.set(previousPath, target);
  }
}
for (const pathname of redirectPaths.keys()) {
  assert.ok(!shellPaths.has(pathname), "Notes redirect overlaps a live page at " + pathname);
}
let notesPages = 0;
let redirects = 0;
for await (const { file, pathname } of publishedNotePages(noteRoot)) {
  const publishedFile = pathname.slice(1) + "index.html";
  if (shellPaths.delete(pathname)) {
    assert.deepEqual(
      await checkShell(publishedFile, sidebar, pathname),
      articlePaths.has(pathname) ? articleScripts : templateScripts,
      publishedFile + " must use the Notes template scripts for its entry type",
    );
    notesPages++;
  } else if (redirectPaths.has(pathname)) {
    await checkNoteRedirect(publishedFile, redirectPaths.get(pathname));
    redirectPaths.delete(pathname);
    redirects++;
  } else {
    assert.ok(
      !(await read(file)).startsWith(generatedHeader),
      file + " is an obsolete generated Notes page",
    );
  }
}
assert.deepEqual([...shellPaths, ...redirectPaths.keys()], [], "Missing published Notes HTML");

for (const [file, source] of await noteShellScripts()) {
  assert.equal(
    await read(file),
    source,
    file + " must be regenerated with npm run generate:note-shell",
  );
}

// Cached HTML executes the classic Sidebar before the other shell scripts.
const window = { AppIcons: {} };
let requests = 0;
runInNewContext(await read("assets/js/shell/sidebar.js"), {
  window,
  document: { getElementById: () => null },
  async fetch(path) {
    assert.equal(path, "/assets/generated/archives-index.json?v=note-folders-1");
    requests++;
    if (requests === 1) return { ok: false };
    if (requests === 2) {
      return {
        ok: true,
        json: async () => {
          throw new SyntaxError("Invalid note index JSON");
        },
      };
    }
    return { ok: true, json: async () => [{ id: 7, date: "2026-01-01" }] };
  },
});
const { loadNoteIndex } = window.ArchiveTaxonomy;
const failed = loadNoteIndex();
assert.equal(loadNoteIndex(), failed);
await assert.rejects(failed, /Cannot load the note directory/);
const invalid = loadNoteIndex();
assert.equal(loadNoteIndex(), invalid);
await assert.rejects(invalid, /Invalid note index JSON/);
const retried = loadNoteIndex();
assert.equal(loadNoteIndex(), retried);
const [note] = await retried;
assert.equal(note.created, "2026-01-01");
assert.equal(note.updated, "");
assert.equal(note.tags.length, 0);
assert.equal(loadNoteIndex(), retried);
assert.equal(requests, 3);

const homeWindow = {};
runInNewContext(await read("assets/js/note/index-bootstrap.js"), { window: homeWindow });
globalThis.window = homeWindow;
try {
  const { noteIndex } = await import(new URL("assets/js/note/index-data.mjs?classic-shell", root));
  assert.equal(
    noteIndex,
    homeWindow.ArchiveTaxonomy,
    "Cached Home must share the classic index instance",
  );
} finally {
  delete globalThis.window;
}

console.log(
  `Verified ${notesPages} published Notes shells, ${redirects} redirects, static Home menus and recent notes, and cached script compatibility.`,
);
