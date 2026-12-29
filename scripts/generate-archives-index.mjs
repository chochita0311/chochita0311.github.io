import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import routes from "../assets/js/archive/route.js";
import { noteIndex } from "../assets/js/note/index-data.mjs";
import { renderHome, renderSection } from "./generate-home.mjs";
import { writeNotePages } from "./generate-note-pages.mjs";
import { stageNoteShellScripts } from "./generate-note-shell.mjs";
import { noteAliases, parseFrontmatter } from "./note-metadata.mjs";
import { writeGeneratedFile } from "./write-generated-file.mjs";

const ROOT_DIR = process.cwd();
const NOTES_DIR = path.join(ROOT_DIR, "NOTES");
const OUTPUT_PATH = path.join(ROOT_DIR, "assets", "generated", "archives-index.json");
const SEARCH_INDEX_OUTPUT_PATH = path.join(
  ROOT_DIR,
  "assets",
  "generated",
  "archives-search-index.json",
);
const SEARCH_TOKEN_PATTERN = /[a-z0-9]+|[가-힣]+/g;
const ENGLISH_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "from",
  "in",
  "is",
  "of",
  "on",
  "or",
  "the",
  "this",
  "to",
  "with",
]);

function toPosixPath(value) {
  return value.split(path.sep).join("/");
}

function titleFromPath(notePath) {
  return path.basename(notePath, ".md");
}

function parseNumericId(value, filePath) {
  const normalized = String(value || "").trim();

  const id = Number(normalized);
  if (!/^\d+$/.test(normalized) || !Number.isSafeInteger(id) || id < 1) {
    throw new Error(`Note id must be a positive integer in ${filePath}`);
  }
  return id;
}

function isNoiseLine(line, title) {
  const normalized = line.replace(/^-\s*/, "").trim();

  if (!normalized) {
    return true;
  }

  if (normalized === title) {
    return true;
  }

  if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
    return true;
  }

  if (normalized.startsWith("[") && normalized.includes("](http")) {
    return true;
  }

  return false;
}

function extractSummary(markdown, fallbackTitle) {
  const lines = markdown
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (line.startsWith("## ")) {
      return line.replace(/^##\s+/, "").trim();
    }
  }

  for (const line of lines) {
    if (!isNoiseLine(line, fallbackTitle)) {
      return line.replace(/^-\s*/, "").trim();
    }
  }

  return `Study note for ${fallbackTitle}.`;
}

function stripMarkdown(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, " ")
    .replace(/^>\s?/gm, " ")
    .replace(/^[-*+]\s+/gm, " ")
    .replace(/^\d+\.\s+/gm, " ")
    .replace(/\|/g, " ")
    .replace(/[*_~]/g, " ")
    .replace(/<[^>]+>/g, " ");
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase();
}

function tokenizeText(value) {
  const normalized = normalizeSearchText(value);
  const matches = normalized.match(SEARCH_TOKEN_PATTERN);

  return matches ? [...new Set(matches)] : [];
}

function isNumericOnlyToken(token) {
  return /^\d+$/.test(token);
}

function shouldKeepSearchToken(token, { fromTag = false } = {}) {
  if (!token) {
    return false;
  }

  if (isNumericOnlyToken(token)) {
    return false;
  }

  if (!fromTag && token.length <= 1) {
    return false;
  }

  if (ENGLISH_STOPWORDS.has(token)) {
    return false;
  }

  return true;
}

function buildSearchIndex(notes) {
  const terms = new Map();

  notes.forEach((note) => {
    const addTokens = (tokens, options = {}) => {
      tokens.forEach((token) => {
        if (!shouldKeepSearchToken(token, options)) {
          return;
        }

        if (!terms.has(token)) {
          terms.set(token, new Set());
        }

        terms.get(token).add(note.id);
      });
    };

    addTokens(tokenizeText(note.title));
    note.tags.forEach((tag) => addTokens(tokenizeText(tag), { fromTag: true }));
    addTokens(tokenizeText(stripMarkdown(note.body)));
  });

  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    tokenizer: {
      normalization: "NFKC lowercase",
      pattern: SEARCH_TOKEN_PATTERN.source,
      partialMatch: true,
      filters: {
        excludeNumericOnly: true,
        excludeSingleCharacter: true,
        englishStopwords: [...ENGLISH_STOPWORDS].sort(),
        shortTagException: true,
      },
    },
    fields: ["title", "tags", "body"],
    terms: Object.fromEntries(
      [...terms.entries()]
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([token, noteIds]) => [token, [...noteIds].sort((left, right) => left - right)]),
    ),
  };
}

async function collectMarkdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const filePaths = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      filePaths.push(...(await collectMarkdownFiles(entryPath)));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".md")) {
      filePaths.push(entryPath);
    }
  }

  return filePaths;
}

async function buildNotesIndex() {
  const markdownFiles = await collectMarkdownFiles(NOTES_DIR);
  const notes = [];
  const ids = new Set();
  const articlePaths = new Set();

  for (const filePath of markdownFiles) {
    const relativePath = toPosixPath(path.relative(ROOT_DIR, filePath));
    const pathSegments = relativePath.split("/");

    if (pathSegments.length < 4) {
      continue;
    }

    const [, category, collection] = pathSegments;
    const markdown = await readFile(filePath, "utf8");
    const fallbackTitle = titleFromPath(filePath);
    const { attributes, body } = parseFrontmatter(markdown);
    const id = parseNumericId(attributes.id, relativePath);
    const slug = attributes.slug;
    if (!routes.isUrlSlug(slug)) {
      throw new Error(
        `Invalid or missing slug in ${relativePath}. Use lowercase words separated by hyphens.`,
      );
    }
    if (![category, collection].every((name) => routes.isUrlSlug(routes.folderSlug(name)))) {
      throw new Error("Invalid category or collection URL segment in " + relativePath);
    }
    const articlePath = routes.buildNoteDetailPath({ category, collection, slug });
    if (ids.has(id) || articlePaths.has(articlePath)) {
      throw new Error(`Duplicate note id ${id} or article URL ${articlePath} in ${relativePath}`);
    }
    ids.add(id);
    articlePaths.add(articlePath);
    notes.push({
      id,
      slug,
      aliases: noteAliases(attributes, relativePath),
      title: attributes.title || fallbackTitle,
      summary: attributes.summary || extractSummary(body, fallbackTitle),
      tags: Array.isArray(attributes.tags) ? attributes.tags : [],
      created: attributes.created || attributes.published || attributes.date || "",
      updated: attributes.updated || "",
      category,
      collection,
      path: relativePath,
      body,
    });
  }

  return noteIndex.sortNotesByCollection(notes);
}

async function main() {
  const notesIndex = await buildNotesIndex();
  const searchIndex = buildSearchIndex(notesIndex);
  const runtimeNotesIndex = notesIndex.map(({ body: _body, aliases: _aliases, ...note }) => note);
  const home = await renderHome(runtimeNotesIndex);
  const sections = await Promise.all(
    ["about", "privacy"].map(async (section) => ({
      directory: path.join(ROOT_DIR, section),
      html: await renderSection(section, home),
    })),
  );

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  const shell = await stageNoteShellScripts(ROOT_DIR);
  try {
    await shell.publish();
  } finally {
    await shell.discard();
  }
  const analyticsRoutes = await writeNotePages(notesIndex, ROOT_DIR, home.desktop);
  await writeGeneratedFile(path.join(ROOT_DIR, "index.html"), home.html);
  for (const { directory, html } of sections) {
    await mkdir(directory, { recursive: true });
    await writeGeneratedFile(path.join(directory, "index.html"), html);
  }
  await writeFile(
    path.join(path.dirname(OUTPUT_PATH), "analytics-routes.json"),
    `${JSON.stringify(analyticsRoutes, null, 2)}\n`,
    "utf8",
  );
  await writeFile(OUTPUT_PATH, `${JSON.stringify(runtimeNotesIndex, null, 2)}\n`, "utf8");
  await writeFile(SEARCH_INDEX_OUTPUT_PATH, `${JSON.stringify(searchIndex, null, 2)}\n`, "utf8");

  console.log(
    `Generated ${notesIndex.length} notes in ${toPosixPath(path.relative(ROOT_DIR, OUTPUT_PATH))}`,
  );
  console.log(
    `Generated search index in ${toPosixPath(path.relative(ROOT_DIR, SEARCH_INDEX_OUTPUT_PATH))}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
