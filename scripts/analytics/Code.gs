// Standalone Apps Script. Only doGet is a public HTTP handler.
const HOST = "chochita0311.github.io";
const FROM = "2026-12-20";
const TIME_ZONE = "Asia/Seoul";
const TOTALS_KEY = "ANALYTICS_TOTALS";

function doGet() {
  let output = "null";
  try {
    const saved = readSnapshot_(PropertiesService.getScriptProperties());
    if (saved) output = saved.json;
  } catch {
    console.warn("Analytics totals unavailable.");
  }
  return ContentService.createTextOutput(output).setMimeType(ContentService.MimeType.JSON);
}

function readSnapshot_(store) {
  // Let a read failure stop refresh. A malformed value can be replaced by a verified report.
  const value = store.getProperty(TOTALS_KEY);
  if (!value) return null;
  try {
    return snapshot_(JSON.parse(value));
  } catch {
    console.warn("Invalid stored analytics totals.");
    return null;
  }
}

function install() {
  const exists = ScriptApp.getProjectTriggers().some(
    (trigger) => trigger.getHandlerFunction() === "refresh",
  );
  if (!exists) ScriptApp.newTrigger("refresh").timeBased().everyHours(3).create();
}

function refresh(event) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties();
    // The trigger editor cannot display a three-hour interval. Guard each KST block
    // even if someone saves the hourly option. Manual runs remain available.
    if (event?.triggerUid) {
      const period = String(Math.floor(Date.now() / (3 * 60 * 60 * 1000)));
      if (store.getProperty("LAST_SCHEDULED_PERIOD") === period) return;
      store.setProperty("LAST_SCHEDULED_PERIOD", period);
    }
    update_(store);
  } finally {
    lock.releaseLock();
  }
}

function update_(store) {
  const response = UrlFetchApp.fetch(
    "https://" + HOST + "/assets/generated/analytics-routes.json",
    {
      followRedirects: false,
      muteHttpExceptions: true,
    },
  );
  if (response.getResponseCode() !== 200) throw new Error("Route map unavailable");
  const routes = JSON.parse(response.getContentText());
  const property = store.getProperty("PROPERTY_ID");
  const stream = store.getProperty("STREAM_ID");
  if (!/^[1-9]\d*$/.test(property) || !/^[1-9]\d*$/.test(stream)) {
    throw new Error("Configure the GA4 property and web stream");
  }
  const through = Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd");
  const paths = reportPaths_(routes, readSnapshot_(store)?.noteIds);
  const exact = (fieldName, value) => ({
    filter: { fieldName, stringFilter: { matchType: "EXACT", value, caseSensitive: true } },
  });
  const scope = {
    dateRanges: [{ startDate: FROM, endDate: through }],
    dimensionFilter: {
      andGroup: {
        expressions: [
          exact("hostName", HOST),
          exact("streamId", stream),
          exact("eventName", "page_view"),
          {
            filter: {
              fieldName: "pagePath",
              inListFilter: { values: [...paths.keys()], caseSensitive: true },
            },
          },
        ],
      },
    },
  };
  const requests = [
    { ...scope, metrics: [{ name: "totalUsers" }, { name: "screenPageViews" }] },
    {
      ...scope,
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      limit: "100000",
    },
  ];
  const result = AnalyticsData.Properties.batchRunReports({ requests }, "properties/" + property);
  const data = summarize_(result.reports, paths, through);
  if (!data) {
    console.log("No processed page views yet. Previous totals retained.");
    return;
  }
  // Only a complete, validated report replaces the last good public snapshot.
  store.setProperty(TOTALS_KEY, snapshot_(data).json);
  console.log("Saved verified totals through " + through + " KST.");
}

function reportPaths_(routes, previousIds) {
  const required = ["/", "/about/", "/archive/", "/archive/design/", "/archive/note/"];
  if (required.some((path) => routes[path] !== null)) throw new Error("Missing site route");
  const paths = new Map();
  const requiredIds = new Set(previousIds);
  for (const [path, id] of Object.entries(routes)) {
    const decoded = decodeURIComponent(path).normalize("NFC");
    const article = /^\/archive\/note\/(?:[^/?#]+\/){3}$/.test(decoded);
    const other = /^\/(?:about\/|archive\/(?:design\/|note\/(?:[^/?#]+\/){0,2})?)?$/.test(decoded);
    if (article && Number.isSafeInteger(id) && id > 0) requiredIds.add(id);
    else if (!other || id !== null) throw new Error("Invalid route");
    for (const form of new Set([path, decoded])) {
      if (paths.has(form)) throw new Error("Ambiguous route");
      paths.set(form, id);
    }
  }
  // Both reports use the same filter, so matching sums cannot detect a partial map.
  // Each ID needs one listed article. Old aliases may outlive their collections.
  if (!requiredIds.size) throw new Error("Missing articles");
  for (const [path, id] of paths) {
    if (id === null) continue;
    const collection = path.replace(/[^/]+\/$/, "");
    const category = collection.replace(/[^/]+\/$/, "");
    if (paths.has(collection) && paths.has(category)) requiredIds.delete(id);
  }
  if (requiredIds.size) throw new Error("Missing article or listing route");
  return paths;
}

function metric_(row, index) {
  const value = row.metricValues[index].value;
  if (typeof value !== "string" || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error("Invalid metric");
  }
  return Number(value);
}

function summarize_(reports, paths, through) {
  if (reports.length !== 2) throw new Error("Missing report");
  for (const report of reports) {
    const meta = report.metadata;
    if (
      meta.timeZone !== TIME_ZONE ||
      meta.dataLossFromOtherRow ||
      meta.samplingMetadatas?.length ||
      meta.subjectToThresholding ||
      meta.emptyReason ||
      (report.rowCount || 0) !== (report.rows?.length || 0)
    ) {
      throw new Error("Incomplete report or unexpected timezone");
    }
  }
  const [site, page] = reports;
  if (!site.rowCount && !page.rowCount) return null;
  if (site.rowCount !== 1 || !page.rowCount) throw new Error("Incomplete totals");
  const visitors = metric_(site.rows[0], 0);
  const total = metric_(site.rows[0], 1);
  const views = {};
  const seen = new Set();
  let sum = 0;
  for (const row of page.rows) {
    const path = row.dimensionValues[0].value;
    if (!paths.has(path) || seen.has(path)) throw new Error("Unrecognized or duplicate path");
    seen.add(path);
    const id = paths.get(path);
    const count = metric_(row, 0);
    sum += count;
    if (id !== null) views[id] = (views[id] || 0) + count;
  }
  if (sum !== total) throw new Error("Site and page view totals disagree");
  return { from: FROM, through, visitors, views };
}

function snapshot_(data) {
  const { from, through, visitors, views } = data;
  const count = (n) => Number.isSafeInteger(n) && n >= 0;
  if (
    from !== FROM ||
    typeof through !== "string" ||
    through < FROM ||
    new Date(through).toISOString().slice(0, 10) !== through ||
    !count(visitors) ||
    !views ||
    typeof views !== "object" ||
    Array.isArray(views) ||
    Object.entries(views).some(
      ([id, n]) => !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)) || !count(n),
    )
  ) {
    throw new Error("Invalid public fields");
  }
  const json = JSON.stringify({ from, through, visitors, views });
  if (json.length > 9000) throw new Error("Snapshot exceeds one script property");
  return { json, noteIds: Object.keys(views).map(Number) };
}
