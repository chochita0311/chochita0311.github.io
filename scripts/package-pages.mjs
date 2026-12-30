import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import { DOMParser } from "linkedom";

const site = process.argv[2];
if (!site) throw new Error("Expected a new directory for the Pages upload");

const rootFiles = ["favicon.ico", "robots.txt", "sitemap.xml", "index.html"];
const browse = "assets/generated/archives-index.json";
const analytics = "assets/generated/analytics-routes.json";
const hidden = (name) => name.startsWith(".");

function gitFiles(...args) {
  return execFileSync("git", ["ls-files", "-z", ...args], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  })
    .split("\0")
    .filter(Boolean);
}

function checkBuild() {
  const ignored = gitFiles("--cached", "--ignored", "--exclude-from=.gitignore");
  const changed = gitFiles("--modified", "--others", "--exclude-standard");
  if (ignored.length) throw new Error("Tracked but ignored files: " + ignored.join(", "));
  if (changed.length) throw new Error("Unstaged or untracked files: " + changed.join(", "));
}

function publicFiles() {
  const files = new Set([
    ...rootFiles,
    "privacy/index.html",
    browse,
    analytics,
    "assets/generated/archives-search-index.json",
  ]);
  for (const file of gitFiles("--", "assets", "archive/design")) {
    if (!file.split("/").some(hidden)) files.add(file.normalize("NFC"));
  }

  for (const note of JSON.parse(readFileSync(browse, "utf8"))) {
    files.add(note.path.normalize("NFC"));
  }
  const xml = new DOMParser().parseFromString(
    readFileSync("sitemap.xml", "utf8"),
    "application/xml",
  );
  for (const loc of xml.querySelectorAll("loc")) {
    files.add(decodeURIComponent(new URL(loc.textContent).pathname.slice(1)) + "index.html");
  }
  // The sitemap omits redirects. The reporting map also retains former parent
  // listings, which have null IDs and no HTML after a move.
  for (const [path, id] of Object.entries(JSON.parse(readFileSync(analytics, "utf8")))) {
    if (id !== null) files.add(decodeURIComponent(path.slice(1)) + "index.html");
  }
  return files;
}

checkBuild();
const expected = publicFiles();
mkdirSync(site);
for (const source of [...rootFiles, "about", "privacy", "archive", "assets"]) {
  cpSync(source, join(site, source), {
    recursive: true,
    filter: (file) => !hidden(basename(file)),
  });
}

// Only copy tracked, indexed Markdown. A topic like .NET can start with a dot.
let hiddenNotes = false;
for (const file of gitFiles("--", "NOTES")) {
  const parts = file.split("/");
  if (!file.endsWith(".md") || !expected.has(file.normalize("NFC"))) {
    if (parts.some(hidden)) continue;
    throw new Error("Unindexed file under NOTES: " + file);
  }
  if (parts.includes(".git") || parts.includes(".github")) {
    throw new Error("The Pages uploader excludes this note path: " + file);
  }
  cpSync(file, join(site, file));
  if (parts.some(hidden)) hiddenNotes = true;
}

// Check the actual upload tree. The Pages archiver would follow symbolic links.
let count = 0;
for (const entry of readdirSync(site, { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue;
  const path = relative(site, resolve(entry.parentPath, entry.name)).split(sep).join("/");
  if (!entry.isFile() || !expected.delete(path.normalize("NFC"))) {
    throw new Error("Unexpected Pages entry: " + path);
  }
  count++;
}
if (expected.size) throw new Error("Missing Pages files: " + [...expected].join(", "));
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `hidden_notes=${hiddenNotes}\n`);
}
console.log("Verified " + count + " public files for GitHub Pages.");
