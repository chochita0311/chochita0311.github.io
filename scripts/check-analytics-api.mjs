import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import routes from "../assets/js/archive/route.js";
import { validAnalyticsTotals } from "../assets/js/shell/analytics-totals.mjs";
import { parseFrontmatter, previousArticlePath } from "./note-metadata.mjs";
import { buildAnalyticsRoutes } from "./generate-note-pages.mjs";

const read = (file) => readFile(join(import.meta.dirname, "..", file), "utf8");
const manifest = JSON.parse(await read("scripts/analytics/appsscript.json"));
const mapUrl = routes.canonicalUrl("/assets/generated/analytics-routes.json");
assert.deepEqual(manifest.urlFetchWhitelist, [mapUrl]);
assert.deepEqual(manifest.oauthScopes.map((scope) => scope.split("/").at(-1)).sort(), [
  "analytics.readonly",
  "script.external_request",
  "script.scriptapp",
]);
const map = JSON.parse(await read("assets/generated/analytics-routes.json"));
const notes = JSON.parse(await read("assets/generated/archives-index.json"));
const expected = {
  "/": null,
  "/archive/": null,
  "/about/": null,
  "/archive/design/": null,
  "/archive/note/": null,
};
for (const note of notes) {
  expected[routes.buildCategoryPath(note.category)] = null;
  expected[routes.buildCollectionPath(note.category, note.collection)] = null;
  expected[routes.buildNoteDetailPath(note)] = note.id;
  const { attributes } = parseFrontmatter(await read(note.path));
  for (const alias of attributes.aliases ?? []) {
    const path = previousArticlePath(alias, note.path);
    const { categorySlug, collectionSlug } = routes.parsePathname(path);
    expected[routes.buildCategoryPath(categorySlug)] = null;
    expected[routes.buildCollectionPath(categorySlug, collectionSlug)] = null;
    expected[path] = note.id;
  }
}
assert.deepEqual(map, expected);

// A real note can already have listed aliases, even when it is first in the index.
// Use known paths for the cases that require an ID to lose its last listed route.
const article = "/archive/note/current/folder/first/";
const second = "/archive/note/current/folder/" + encodeURIComponent("둘") + "/";
const oldPath = "/archive/note/old/folder/old-title/";
const movedRoutes = buildAnalyticsRoutes(
  new Map([
    [article, 1],
    [oldPath, 1],
    [second, 2],
  ]),
);
assert.equal(movedRoutes["/archive/note/old/"], null);
assert.equal(movedRoutes["/archive/note/old/folder/"], null);
assert.equal(movedRoutes[oldPath], movedRoutes[article]);
let payload = { ...movedRoutes };
delete payload["/archive/note/old/"];
delete payload["/archive/note/old/folder/"];
const metadata = { timeZone: "Asia/Seoul" };
const metrics = (...counts) => counts.map((value) => ({ value: String(value) }));
const row = (value, count) => ({ dimensionValues: [{ value }], metricValues: metrics(count) });
const reports = [
  { metadata, rowCount: 1, rows: [{ metricValues: metrics(2, 6) }] },
  {
    metadata,
    rowCount: 5,
    rows: [
      row("/", 1),
      row("/archive/note/", 2),
      row(article, 2),
      row(oldPath, 1),
      row(decodeURIComponent(second), 0),
    ],
  },
];
const values = new Map([
  ["PROPERTY_ID", "1234"],
  ["STREAM_ID", "5678"],
]);
let response = reports;
let status = 200;
let requests = 0;
const warnings = [];
const triggers = [];
let now = Date.parse("2026-12-22T00:01:00+09:00");
class TestDate extends Date {
  static now() {
    return now;
  }
}
const context = {
  Date: TestDate,
  console: { log() {}, warn: (...args) => warnings.push(args) },
  AnalyticsData: {
    Properties: {
      batchRunReports(batch, resource) {
        requests++;
        assert.equal(resource, "properties/1234");
        const [site, pages] = JSON.parse(JSON.stringify(batch.requests));
        assert.equal(site.dimensions, undefined);
        assert.deepEqual(site.dateRanges, [{ startDate: "2026-12-20", endDate: "2026-12-22" }]);
        assert.deepEqual(pages.dateRanges, site.dateRanges);
        assert.deepEqual(pages.dimensionFilter, site.dimensionFilter);
        assert.deepEqual(
          site.metrics.map((m) => m.name),
          ["totalUsers", "screenPageViews"],
        );
        assert.deepEqual(pages.metrics, [{ name: "screenPageViews" }]);
        assert.deepEqual(pages.dimensions, [{ name: "pagePath" }]);
        const filters = site.dimensionFilter.andGroup.expressions.map((e) => e.filter);
        assert.deepEqual(
          filters
            .slice(0, 3)
            .map((f) => [f.fieldName, f.stringFilter.matchType, f.stringFilter.value]),
          [
            ["hostName", "EXACT", "chochita0311.github.io"],
            ["streamId", "EXACT", "5678"],
            ["eventName", "EXACT", "page_view"],
          ],
        );
        assert.equal(filters[3].fieldName, "pagePath");
        assert.ok(filters[3].inListFilter.caseSensitive);
        const paths = Object.keys(payload).flatMap((path) => [
          path,
          decodeURIComponent(path).normalize("NFC"),
        ]);
        assert.deepEqual(filters[3].inListFilter.values, [...new Set(paths)]);
        if (response instanceof Error) throw response;
        return { reports: response };
      },
    },
  },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (key) => values.get(key),
      setProperty: (key, value) => values.set(key, value),
    }),
  },
  ContentService: {
    MimeType: { JSON: "application/json" },
    createTextOutput: (text) => ({
      setMimeType(type) {
        assert.equal(type, "application/json");
        return JSON.parse(text);
      },
    }),
  },
  UrlFetchApp: {
    fetch(url, options) {
      assert.equal(url, mapUrl);
      assert.equal(options.followRedirects, false);
      return { getResponseCode: () => status, getContentText: () => JSON.stringify(payload) };
    },
  },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Utilities: {
    formatDate(_date, zone) {
      assert.equal(zone, "Asia/Seoul");
      return "2026-12-22";
    },
  },
  ScriptApp: {
    getProjectTriggers: () => triggers,
    newTrigger(name) {
      assert.equal(name, "refresh");
      return {
        timeBased: () => ({
          everyHours(hours) {
            assert.equal(hours, 3);
            return { create: () => triggers.push({ getHandlerFunction: () => name }) };
          },
        }),
      };
    },
  },
};
runInNewContext(await read("scripts/analytics/Code.gs"), context);
const listedAlias = { ...movedRoutes };
delete listedAlias[article];
assert.equal(context.reportPaths_(listedAlias, [1, 2]).get(oldPath), 1);
assert.equal(context.doGet(), null);
assert.equal(context.doPost, undefined);
context.install();
context.install();
assert.equal(triggers.length, 1);
assert.throws(() => context.reportPaths_({ ...map, "/privacy/": 1 }));
assert.throws(() => context.reportPaths_({ ...payload, [article.replace("note", "%6Eote")]: 2 }));
context.refresh();
const good = context.doGet({ parameter: { key: "STREAM_ID", path: "/privacy/", refresh: "1" } });
assert.equal(requests, 1);
assert.deepEqual(JSON.parse(values.get("ANALYTICS_TOTALS")), good);
const scheduled = { triggerUid: "scheduled" };
context.refresh(scheduled);
now += 2 * 3600000;
context.refresh(scheduled);
assert.equal(requests, 2);
now += 3600000;
context.refresh(scheduled);
assert.equal(requests, 3);
assert.ok(validAnalyticsTotals(good));
assert.deepEqual(good, {
  from: "2026-12-20",
  through: "2026-12-22",
  visitors: 2,
  views: { 1: 3, 2: 0 },
});

// Both GA4 reports can agree on a truncated set of paths. Reject it before querying GA4.
const smallerReport = [
  { metadata, rowCount: 1, rows: [{ metricValues: metrics(1, 1) }] },
  { metadata, rowCount: 1, rows: [row("/", 1)] },
];
response = smallerReport;
const previousRequests = requests;
for (const missing of [
  ["/"],
  ["/about/"],
  ["/archive/"],
  ["/archive/design/"],
  ["/archive/note/"],
  ["/archive/note/current/"],
  ["/archive/note/current/folder/"],
  [article], // An alias outside the current listings cannot replace the article.
  [article, oldPath],
  [second], // A reported zero is still a known ID.
]) {
  for (const path of missing) delete payload[path];
  assert.throws(() => context.refresh(), /Missing/, missing.join(", "));
  assert.equal(requests, previousRequests);
  assert.deepEqual(context.doGet(), good);
  for (const path of missing) payload[path] = movedRoutes[path];
}

// A failed property read has no public error body, and a later GET can recover.
const properties = context.PropertiesService.getScriptProperties;
for (const fail of [
  () => {
    throw new Error("private service detail");
  },
  () => ({
    getProperty() {
      throw new Error("private property detail");
    },
  }),
]) {
  context.PropertiesService.getScriptProperties = fail;
  assert.equal(context.doGet({ parameter: { key: "PROPERTY_ID" } }), null);
}
assert.equal(warnings.length, 2);
assert.doesNotMatch(JSON.stringify(warnings), /private/);
context.PropertiesService.getScriptProperties = properties;
assert.deepEqual(context.doGet(), good);
context.PropertiesService.getScriptProperties = () => ({
  ...properties(),
  getProperty(key) {
    if (key === "ANALYTICS_TOTALS") throw new Error("temporary read failure");
    return values.get(key);
  },
});
assert.throws(() => context.refresh(), /temporary read failure/);
assert.equal(requests, previousRequests);
context.PropertiesService.getScriptProperties = properties;
assert.deepEqual(context.doGet(), good);

status = 404;
assert.throws(() => context.refresh());
status = 200;
response = [{ metadata }, { metadata }];
context.refresh();
assert.deepEqual(context.doGet(), good);
for (const fail of [
  new Error("quota"),
  [],
  ...[
    { timeZone: "UTC" },
    { dataLossFromOtherRow: true },
    { samplingMetadatas: [{}] },
    { subjectToThresholding: true },
    { emptyReason: "missing" },
  ].map((flags) => [reports[0], { ...reports[1], metadata: { ...metadata, ...flags } }]),
  [reports[0], { ...reports[1], rowCount: 100 }],
  ...[
    [row("/", 1)],
    [row("/", 3), row("/", 3)],
    [row("/privacy/", 6)],
    [row(article, -1)],
    [row(second, "NaN")],
  ].map((rows) => [reports[0], { metadata, rows, rowCount: rows.length }]),
]) {
  response = fail;
  assert.throws(() => context.refresh());
  assert.deepEqual(context.doGet(), good);
}
values.set("ANALYTICS_TOTALS", JSON.stringify({ ...good, secret: "must never be served" }));
assert.deepEqual(context.doGet(), good);
values.set("ANALYTICS_TOTALS", JSON.stringify({ ...good, views: { clientId: 2 } }));
assert.equal(context.doGet(), null);
values.set("ANALYTICS_TOTALS", "broken");
assert.equal(context.doGet(), null);
response = reports;
context.refresh();
assert.deepEqual(context.doGet(), good, "A valid report can repair corrupt storage");

// Accept moves with stable identity, additions and GA4 corrections, including lower values.
payload["/archive/note/current/folder/moved-note/"] = payload[second];
delete payload[second];
payload["/archive/note/current/folder/new-note/"] = 3;
response = smallerReport;
context.refresh();
assert.deepEqual(context.doGet(), { ...good, visitors: 1, views: {} });

// Exercise the same report filters with every published path and its decoded form.
payload = map;
const beforePublished = requests;
context.refresh();
assert.equal(requests, beforePublished + 1);
assert.deepEqual(context.doGet(), { ...good, visitors: 1, views: {} });
console.log(
  `Verified ${Object.keys(map).length} public paths, route continuity, full-period reports, scheduling, aliases, failure retention and anonymous GET recovery.`,
);
