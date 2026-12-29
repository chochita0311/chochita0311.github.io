import assert from "node:assert/strict";
import { DOMParser } from "linkedom";
import routes from "../assets/js/archive/route.js";

export function libraryTestPages(xml) {
  const sitemap = new DOMParser().parseFromString(xml, "application/xml");
  const paths = [...sitemap.querySelectorAll("loc")].map(
    (loc) => new URL(loc.textContent).pathname,
  );
  const [first, second] = paths.filter((path) => routes.parsePathname(path).type === "note-detail");
  assert.ok(first && second, "Page-view transitions need two articles");

  // Any fixed slug, including “unknown”, could become a real article.
  let unlisted = first;
  while (paths.includes(unlisted)) unlisted = unlisted.slice(0, -1) + "-missing/";
  return { paths, first, second, unlisted };
}
