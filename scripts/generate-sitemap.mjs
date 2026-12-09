import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import routes from "../assets/js/archive/route.js";

const ROOT_DIR = process.cwd();
const ARCHIVE_INDEX_PATH = path.join(ROOT_DIR, "assets", "generated", "archives-index.json");
const OUTPUT_PATH = path.join(ROOT_DIR, "sitemap.xml");

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function normalizeDate(value) {
  const normalized = String(value || "").trim();

  if (!normalized) {
    return null;
  }

  const parsed = new Date(normalized);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const iso = parsed.toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(normalized) && normalized !== iso) return null;
  return iso;
}

function sitemapEntries(notes) {
  // Only articles have a source date for their own content.
  const paths = new Map([
    [routes.buildLandingPath(), null],
    ["/about/", null],
    [routes.buildArchiveHomePath(), null],
    [routes.buildNoteListPath(), null],
    [routes.buildDesignPath(), null],
  ]);
  for (const note of notes) {
    paths.set(routes.buildCategoryPath(note.category), null);
    paths.set(routes.buildCollectionPath(note.category, note.collection), null);
    paths.set(
      routes.buildNoteDetailPath(note),
      normalizeDate(note.updated || note.created || note.date),
    );
  }
  return [...paths]
    .map(([path, lastmod]) => ({ loc: routes.canonicalUrl(path), lastmod }))
    .sort((left, right) => left.loc.localeCompare(right.loc));
}

function buildUrlEntry({ loc, lastmod }) {
  const lines = ["  <url>", `    <loc>${escapeXml(loc)}</loc>`];

  if (lastmod) {
    lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  }

  lines.push("  </url>");
  return lines.join("\n");
}

async function main() {
  const rawIndex = await readFile(ARCHIVE_INDEX_PATH, "utf8");
  const notes = JSON.parse(rawIndex);
  if (notes.some((note) => !note.slug))
    throw new Error("Rebuild the Notes index before generating the sitemap.");
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries(notes).map(buildUrlEntry),
    "</urlset>",
    "",
  ].join("\n");

  await writeFile(OUTPUT_PATH, sitemap, "utf8");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
