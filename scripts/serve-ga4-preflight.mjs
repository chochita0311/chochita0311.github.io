// Run manually with a separately authorized, local copy of the stream's gtag.js.
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";
import { DOMParser } from "linkedom";

const [scriptFile, idFile] = process.argv.slice(2);
if (!idFile)
  throw new Error("Provide a downloaded tag file and a file containing its measurement ID");
const id = (await readFile(idFile, "utf8")).trim();
const tag = await readFile(scriptFile);
if (!/^G-[A-Z0-9]+$/.test(id) || !tag.includes(id)) throw new Error("Unexpected web stream");
const host = "library-" + randomUUID().slice(0, 12) + ".localhost";
const read = (path) => readFile(new URL(".." + path, import.meta.url));
const sitemap = new DOMParser().parseFromString(
  String(await read("/sitemap.xml")),
  "application/xml",
);
const paths = new Set(
  [...sitemap.querySelectorAll("loc")].map((loc) => new URL(loc.textContent).pathname),
);
paths.add("/privacy/");
const types = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".html": "text/html",
  ".md": "text/markdown",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4",
};

async function listen(handler) {
  const server = createServer((req, res) => {
    if (req.headers.host !== host + ":" + server.address().port) return res.writeHead(403).end();
    res.setHeader("Cache-Control", "no-store");
    handler(req, res).catch(() => res.writeHead(404).end());
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return "http://" + host + ":" + server.address().port;
}

// Inspect synthetic requests in memory. Never log raw payloads, URLs, IDs or cookies.
const collector = await listen(async (req, res) => {
  if (req.headers.origin && req.headers.origin !== origin) return res.writeHead(403).end();
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  let body = "";
  for await (const chunk of req) body += chunk;
  const url = new URL(req.url, collector);
  for (const line of body.trim().split("\n")) {
    const fields = new URLSearchParams(url.search);
    for (const [key, value] of new URLSearchParams(line)) fields.set(key, value);
    const location = fields.get("dl");
    const path = location && new URL(location).pathname;
    const clean = paths.has(path) && location === "https://chochita0311.github.io" + path;
    const raw = [req.url, line, JSON.stringify(req.headers)].join(" ");
    console.log(
      JSON.stringify({
        event: fields.get("en"),
        path: clean ? path : null,
        title: clean && fields.get("dt") === path,
        referrer: !!fields.get("dr"),
        header: !req.headers.referer || req.headers.referer === origin + "/",
        search: /probeprivate|search_term|view_search_results/i.test(raw),
        link: fields.has("ep.link_url"),
        linkQuery: /[?#]/.test(fields.get("ep.link_url") || ""),
      }),
    );
  }
  res.writeHead(204).end();
});

const origin = await listen(async (req, res) => {
  const url = new URL(req.url, origin);
  const path = url.pathname;
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "media-src 'self'",
      "img-src 'self' data: " + collector,
      "connect-src 'self' " + collector,
    ].join("; "),
  );
  res.setHeader("X-DNS-Prefetch-Control", "off");
  if (path === "/gtag/js" && url.searchParams.get("id") === id) {
    if (req.headers["sec-fetch-site"] !== "same-origin") return res.writeHead(403).end();
    console.log("Tag requested, no referrer:", !req.headers.referer);
    res.setHeader("Content-Type", "text/javascript");
    return res.end(tag);
  }
  if (path === "/probe.mjs") {
    res.setHeader("Content-Type", "text/javascript");
    return res.end(await readFile(new URL("./ga4-probe.mjs", import.meta.url)));
  }
  const file = paths.has(path) ? path + "index.html" : path;
  if (!paths.has(path) && !/^\/(assets|NOTES|archive\/design\/elements)\//.test(path)) {
    return res.writeHead(404).end();
  }
  const type = types[extname(file)];
  if (!type) return res.writeHead(404).end();
  res.setHeader("Content-Type", type + "; charset=utf-8");
  let content = await read(file);
  if (file === "/assets/js/shell/library.js" || file === "/assets/js/shell/page-views.mjs") {
    // Use a unique loopback subdomain so test storage and cookies never touch an existing preview.
    content = String(content).replace('"localhost"', JSON.stringify(host));
  }
  if (file === "/assets/js/shell/library.js") {
    content = content.replace(
      "({ mountPrivacy }) => mountPrivacy({ entry })",
      `async ({ mountPrivacy }) => {
      const { makeProbe } = await import("/probe.mjs");
      window.addEventListener("click", event => {
        const link = event.target.closest("a[href]");
        if (link && link.origin !== location.origin) event.preventDefault();
      });
      mountPrivacy({entry, measurement:makeProbe(window, "${id}", "${collector}")});
    }`,
    );
  }
  res.end(content);
});
console.log("Isolated preview", origin, "collector", collector);
