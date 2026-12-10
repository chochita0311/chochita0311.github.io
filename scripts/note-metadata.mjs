import routes from "../assets/js/archive/route.js";

export function parseFrontmatter(markdown) {
  if (!markdown.startsWith("---\n")) {
    return { attributes: {}, body: markdown };
  }

  const endIndex = markdown.indexOf("\n---\n", 4);

  if (endIndex === -1) {
    return { attributes: {}, body: markdown };
  }

  const rawFrontmatter = markdown.slice(4, endIndex).split("\n");
  const body = markdown.slice(endIndex + 5);
  const attributes = {};
  let currentKey = null;

  rawFrontmatter.forEach((line) => {
    if (line.startsWith("  - ") && currentKey) {
      if (!Array.isArray(attributes[currentKey])) {
        attributes[currentKey] = [];
      }

      attributes[currentKey].push(line.replace("  - ", "").trim());
      return;
    }

    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) {
      return;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();

    currentKey = key;

    if (!value) {
      attributes[key] = [];
      return;
    }

    attributes[key] = value.replace(/^"(.*)"$/, "$1");
  });

  return { attributes, body };
}

export function noteAliases({ aliases = [] }, notePath) {
  if (!Array.isArray(aliases)) {
    throw new Error("Expected aliases to be a list of previous article paths in " + notePath);
  }
  return aliases;
}

export function previousArticlePath(alias, notePath) {
  const base = routes.buildNoteListPath();
  if (alias.startsWith(base) && alias.endsWith("/")) {
    const segments = alias.slice(base.length, -1).split("/").map(decodeURIComponent);
    if (segments.length === 3 && segments.every(routes.isUrlSlug)) {
      const [category, collection, slug] = segments;
      return routes.buildNoteDetailPath({ category, collection, slug });
    }
  }
  throw new Error("Invalid previous article path in " + notePath + ": " + alias);
}
