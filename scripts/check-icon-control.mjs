import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

const repoRoot = process.cwd();
const runtimeRoots = [
  "index.html",
  "about",
  "archive",
  "assets/js",
  "scripts/templates/home.html",
  "scripts/templates/notes.html",
];
const rawIconOwners = new Set([
  "assets/js/shared/icons.js",
  "index.html",
  "about/index.html",
  "archive/index.html",
  "archive/note/index.html",
  "scripts/templates/home.html",
  "scripts/templates/notes.html",
  "archive/design/index.html",
  "archive/design/elements/index.html",
]);

function walk(targetPath) {
  // Imported examples can demonstrate their own icon systems. Check the site's catalog shell.
  if (targetPath === "archive/design/elements") return [targetPath + "/index.html"];
  const absolutePath = path.join(repoRoot, targetPath);
  const stats = statSync(absolutePath);

  if (stats.isFile()) {
    return [targetPath];
  }

  return readdirSync(absolutePath, { withFileTypes: true }).flatMap((entry) => {
    const relativePath = path.join(targetPath, entry.name);

    if (entry.isDirectory()) {
      return walk(relativePath);
    }

    return [relativePath];
  });
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectRuntimeFiles() {
  return runtimeRoots
    .flatMap((targetPath) => walk(targetPath))
    .filter((filePath) => /\.(html|m?js)$/.test(filePath))
    .sort();
}

function reportFailures(failures) {
  console.error("Icon control check failed.\n");

  failures.forEach((failure) => {
    console.error(`- ${failure}`);
  });

  process.exit(1);
}

const registryFile = "assets/js/shared/icons.js";
const context = { window: {} };
vm.runInNewContext(readFileSync(path.join(repoRoot, registryFile), "utf8"), context);
const { ICONS, glyphFor } = context.window.AppIcons;
const iconNames = [...new Set(Object.values(ICONS).flatMap(Object.values))];
const glyphs = new Set(iconNames.map(glyphFor));
const runtimeFiles = collectRuntimeFiles();
const failures = [];
if (glyphs.size !== iconNames.length || [...glyphs].some((glyph) => [...glyph].length !== 1)) {
  failures.push("Each registered icon must have its own single-character fallback.");
}

runtimeFiles.forEach((filePath) => {
  const source = readFileSync(path.join(repoRoot, filePath), "utf8");

  // Generated Notes pages contain the approved shell and arbitrary quoted examples.
  // Their actual glyphs and control labels are still checked below.
  const generatedNote =
    filePath.startsWith("archive/note/") &&
    source.startsWith("<!doctype html>\n<!-- Generated from the Notes shell and Markdown.");
  if (!rawIconOwners.has(filePath) && !generatedNote) {
    const rawIconMatches = iconNames.filter((iconName) => {
      const quotedPattern = new RegExp(`["'\`]${escapeRegExp(iconName)}["'\`]`, "g");

      return quotedPattern.test(source);
    });

    if (rawIconMatches.length > 0) {
      failures.push(
        `${filePath} contains raw icon names outside approved owners: ${[...new Set(rawIconMatches)].join(", ")}`,
      );
    }
  }

  if (filePath.endsWith(".html")) {
    const materialSpanMatches = [
      ...source.matchAll(
        /<span\b[^>]*class="([^"]*material-symbols-outlined[^"]*)"[^>]*>([\s\S]*?)<\/span\s*>/g,
      ),
    ];

    materialSpanMatches.forEach((match) => {
      const classValue = match[1];
      if (!glyphs.has(match[2].trim()))
        failures.push(`${filePath} has an unregistered icon character: ${match[2].trim()}`);

      if (!classValue.includes("icon ") && !classValue.startsWith("icon")) {
        failures.push(
          `${filePath} has a Material Symbols span without the shared icon class pattern: ${classValue}`,
        );
      }

      if (!classValue.includes("icon--material")) {
        failures.push(
          `${filePath} has a Material Symbols span without icon--material: ${classValue}`,
        );
      }
    });

    const actionButtons = [
      ...source.matchAll(/<button([^>]*)class="[^"]*note-detail__action[^"]*"([^>]*)>/g),
    ];

    actionButtons.forEach((match) => {
      const attributes = `${match[1]} ${match[2]}`;

      if (!/\baria-label="/.test(attributes)) {
        failures.push(`${filePath} has a note action button without aria-label.`);
      }
    });
  }
});

if (failures.length > 0) {
  reportFailures(failures);
}

console.log("Icon control check passed.");
