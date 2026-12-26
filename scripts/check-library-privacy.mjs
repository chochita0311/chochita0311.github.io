import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { DOMParser, parseHTML } from "linkedom";
import routes from "../assets/js/archive/route.js";
import { mountPrivacy } from "../assets/js/shell/privacy.mjs";
import { makeProbe } from "./ga4-probe.mjs";

const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
const home = await read("index.html");
const settings = await read("privacy/index.html");
const library = await read("assets/js/shell/library.js");
const origin = "http://127.0.0.1:4173";

// The explanatory text is safe to show before the asynchronous consent module.
// At this stage the page cannot read a choice or offer an unbound action.
for (const [base, notice] of [
  [origin, "privacy-memory"],
  [routes.canonicalUrl("/"), "privacy-live"],
  ["https://example.org", "privacy-inactive"],
]) {
  const { document } = parseHTML(settings);
  const window = {};
  window.top = window;
  runInNewContext(document.querySelector(".privacy-explanation script").textContent, {
    document,
    window,
    location: new URL("/privacy/", base),
  });
  assert.deepEqual(
    [...document.querySelectorAll(".privacy-explanation p:not([hidden])")].map((p) => p.id),
    [notice],
  );
  assert.ok(document.querySelector(".privacy-choice").hidden);
  document.dispatchEvent(new document.defaultView.Event("DOMContentLoaded"));
  assert.equal(
    document.querySelector(".privacy-choice").hidden,
    notice === "privacy-inactive",
    "A missing entry script offers recovery only on eligible hosts",
  );
}

// Exercise the actual classic entry, intercepting imports before any module runs.
function requests(hostname, embedded = false, protocol = "https:") {
  const window = new EventTarget();
  window.top = embedded ? {} : window;
  window.ArchiveRoutes = routes;
  const paths = [];
  runInNewContext(library.replace(/\bimport(?=\s*\()/g, "load"), {
    document: parseHTML(home).document,
    window,
    location: new URL(protocol + "//" + hostname),
    matchMedia: () => new EventTarget(),
    async load(path) {
      paths.push(path);
      return { mountPrivacy() {} };
    },
  });
  return paths;
}
for (const local of ["127.0.0.1", "localhost", "[::1]"]) {
  assert.deepEqual(requests(local), ["./privacy.mjs"]);
  assert.deepEqual(requests(local, true), []);
}
const site = new URL(routes.canonicalUrl("/")).hostname;
assert.deepEqual(requests(site), ["./privacy.mjs"]);
assert.deepEqual(requests(site, true), []);
assert.deepEqual(requests(site, false, "http:"), []);
for (const other of [site + ":4173", "localhost.example", "192.0.2.1"]) {
  assert.deepEqual(requests(other), []);
}

// A missing module must leave recovery in the reserved settings space.
{
  const { document } = parseHTML(settings);
  const window = new EventTarget();
  window.top = window;
  const location = new URL("/privacy/", origin);
  runInNewContext(library.replace(/\bimport(?=\s*\()/g, "load"), {
    document,
    window,
    location,
    matchMedia: () => new EventTarget(),
    load: () => Promise.reject(new Error("Offline")),
  });
  await new Promise((done) => setImmediate(done));
  assert.equal(document.querySelector(".privacy-choice").hidden, false);
  assert.match(document.querySelector(".privacy-status").textContent, /could not be loaded/);
  assert.equal(document.querySelector(".privacy-actions a").getAttribute("href"), "/privacy/");
  assert.equal(document.querySelector(".privacy-actions button"), null);
}

const key = "chocheetah:analytics-preview:v1";
const liveKey = "chocheetah:analytics:v1";
const lifetime = 180 * 86_400_000;
let now = Date.UTC(2026, 11, 20);
const values = new Map();
let blocked = false;
let full = false;
let timer;
Date.now = () => now;
globalThis.setTimeout = (run, delay) => (timer = { run, delay });
globalThis.clearTimeout = () => (timer = null);
globalThis.localStorage = {
  getItem(name) {
    if (blocked) throw new Error("Storage unavailable");
    return values.get(name) ?? null;
  },
  setItem(name, value) {
    if (blocked || full) throw new Error("Write failed");
    values.set(name, value);
  },
  removeItem(name) {
    if (blocked) throw new Error("Storage unavailable");
    values.delete(name);
  },
};
globalThis.ResizeObserver = class {
  observe() {}
};

const get = (selector) => globalThis.document.querySelector(selector);
const status = () => get(".privacy-status").textContent;
const buttons = () => [...globalThis.document.querySelectorAll(".privacy-actions button")];
const labels = () => buttons().map((button) => button.textContent);
function click(label) {
  const button = buttons().find((item) => item.textContent === label);
  assert.ok(button, "Missing action " + label);
  button.click();
}

const previews = [];
function open(
  html,
  path = html === settings ? "/privacy/" : "/",
  measurement,
  start = mountPrivacy,
) {
  const window = new EventTarget();
  const { document } = parseHTML(html);
  const location = new URL(path, origin);
  location.search = "?q=private-query&tag=private-tag";
  location.hash = "#private-fragment";
  document.title = "Results for private-query";
  document.referrer = "https://example.org/?q=private-referrer";
  document.cookie = "";
  Object.assign(window, { top: window, ArchiveRoutes: routes, document, location });
  Object.assign(globalThis, { window, document, location });
  previews.length = 0;
  window.addEventListener("library:ga4-preview", (event) => previews.push(event.detail));
  return start({ measurement });
}

function expectViews(...paths) {
  assert.deepEqual(
    previews,
    paths.map((path) => ({
      config: {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      },
      event: "page_view",
      params: { page_location: routes.canonicalUrl(path), page_title: path, page_referrer: "" },
    })),
  );
}

open(settings);
assert.deepEqual(labels(), ["Decline", "Allow"]);
assert.equal(values.size, 0);
assert.equal(get("#privacy-back").getAttribute("href"), "/");
assert.match(get("#privacy-memory").textContent, /180 days/);
assert.match(get("#privacy-memory").textContent, /home page’s Privacy link/);
assert.match(
  get(".privacy-page").textContent.replace(/\s+/g, " "),
  /90% of a page and the URLs of external links you click/,
);
assert.match(get(".privacy-page").textContent, /exclude site search terms/);
assert.equal(get(".privacy-prompt"), null);

const sitemap = new DOMParser().parseFromString(await read("sitemap.xml"), "application/xml");
const paths = [...sitemap.querySelectorAll("loc")].map((loc) => new URL(loc.textContent).pathname);
for (const path of paths) {
  if (path === "/") continue;
  const html = await read(path.slice(1) + "index.html");
  for (const answer of ["Allow", "Decline"]) {
    values.clear();
    open(html, path);
    expectViews();
    assert.equal(get(".privacy-prompt").hidden, false, path);
    assert.equal(get(".privacy-prompt a").getAttribute("href"), "/privacy/", path);
    assert.equal(
      status(),
      "Allow Google Analytics cookies to measure visits, scrolling and link clicks?",
    );
    click(answer);
    assert.equal(get(".privacy-prompt").hidden, true, path);
    globalThis.window.dispatchEvent(new Event("archive:page-shown"));
    assert.equal(get(".privacy-foot"), null, path);
    if (answer === "Allow") expectViews(path);
    else expectViews();
  }
}
values.clear();

for (const choice of ["allow", "decline"]) {
  open(home);
  expectViews();
  assert.ok(!get(".privacy-prompt").hidden && get(".privacy-foot").hidden);
  assert.deepEqual(labels(), ["Decline", "Allow"]);
  click(choice === "allow" ? "Allow" : "Decline");
  if (choice === "allow") expectViews("/");
  else expectViews();
  assert.ok(get(".privacy-prompt").hidden && !get(".privacy-foot").hidden);
  assert.equal(get(".home-main").lastElementChild, get(".privacy-foot"));
  assert.equal(get(".privacy-foot a").getAttribute("href"), "/privacy/");
  assert.equal(get(".privacy-foot a").getAttribute("referrerpolicy"), "origin");
  assert.deepEqual(JSON.parse(values.get(key)), { choice, at: now });
  assert.equal(values.size, 1);
  assert.ok(timer.delay > 0 && timer.delay <= 2 ** 31 - 1);

  const first = values.get(key);
  now += lifetime - 1;
  open(settings);
  expectViews();
  assert.deepEqual(labels(), [choice === "allow" ? "Turn off analytics" : "Allow analytics"]);
  assert.equal(values.get(key), first, "Revisiting must not extend a choice");
  assert.equal(timer.delay, 1);
  now++;
  timer.run();
  assert.deepEqual(labels(), ["Decline", "Allow"]);
  assert.equal(values.has(key), false);
}

click("Allow");
expectViews();
now += 1000;
click("Turn off analytics");
assert.deepEqual(JSON.parse(values.get(key)), { choice: "decline", at: now });
click("Allow analytics");
expectViews();
assert.deepEqual(labels(), ["Turn off analytics"]);
values.set(key, JSON.stringify({ choice: "decline", at: now }));
globalThis.window.dispatchEvent(Object.assign(new Event("storage"), { key }));
assert.deepEqual(labels(), ["Allow analytics"]);
values.clear();
globalThis.window.dispatchEvent(new Event("pageshow"));
assert.deepEqual(labels(), ["Decline", "Allow"]);

for (const value of [
  "invalid",
  "null",
  '{"choice":"allow"}',
  JSON.stringify({ choice: "allow", at: now + 1 }),
  JSON.stringify({ choice: "allow", at: String(now) }),
  JSON.stringify({ choice: true, at: now }),
]) {
  values.set(key, value);
  open(settings);
  assert.deepEqual(labels(), ["Decline", "Allow"]);
  open(home);
  expectViews();
}

// No history is replayed. A successful choice starts at the current committed article.
values.clear();
const [first, second] = paths.filter((path) => routes.parsePathname(path).type === "note-detail");
const article = await read(first.slice(1) + "index.html");
const commit = () => globalThis.window.dispatchEvent(new Event("archive:page-shown"));
const storage = () => globalThis.window.dispatchEvent(Object.assign(new Event("storage"), { key }));
const restore = () =>
  globalThis.window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
function display(path) {
  globalThis.location.pathname = path;
  get('meta[property="og:url"]').setAttribute("content", routes.canonicalUrl(path));
  get("#archive-detail-view").hidden = routes.parsePathname(path).type !== "note-detail";
  get("#archive-list-view").hidden = !get("#archive-detail-view").hidden;
  commit();
}

open(article, first);
display(second);
expectViews();
click("Allow");
commit();
storage();
globalThis.window.dispatchEvent(new Event("pageshow"));
expectViews(second);
globalThis.location.pathname = first;
commit();
expectViews(second);
display(first);
display(routes.buildNoteListPath());
commit();
display(first);
expectViews(second, first, first);

open(article, first.replace(/[^/]+\/$/, "unknown/"));
expectViews();
open(article, routes.canonicalUrl(first));
expectViews();
open(article, "https://localhost.example" + first);
expectViews();
open(article, first);
commit();
restore();
commit();
expectViews(first, first);

// The stored decision can change before the browser notifies this tab.
values.set(key, JSON.stringify({ choice: "decline", at: now }));
display(second);
storage();
display(first);
expectViews(first, first);
values.set(key, JSON.stringify({ choice: "allow", at: now }));
storage();
commit();
expectViews(first, first);
display(second);
expectViews(first, first, second);
now += lifetime;
display(first);
expectViews(first, first, second);
assert.equal(get(".privacy-prompt").hidden, false);
assert.equal(timer, null);
click("Allow");
expectViews(first, first, second, first);
blocked = true;
display(second);
expectViews(first, first, second, first);
blocked = false;

// Restoring a previously unapproved page after granting on Privacy counts once.
values.clear();
open(article, first);
values.set(key, JSON.stringify({ choice: "allow", at: now }));
restore();
commit();
expectViews(first);
values.clear();
restore();
display(second);
expectViews(first);

// Allow cannot take effect if the choice cannot be written.
full = true;
open(article, first);
click("Allow");
display(second);
expectViews();
assert.equal(values.size, 0);
full = false;

values.clear();
open(settings);
click("Allow");
full = true;
click("Turn off analytics");
assert.equal(values.has(key), false, "A failed replacement should remove stale permission");
assert.match(status(), /couldn’t save/);
full = false;
blocked = true;
open(home);
click("Allow");
expectViews();
assert.match(status(), /Analytics is off/);
click("Dismiss");
assert.equal(get(".privacy-foot").hidden, false);
assert.equal(values.size, 0);
open(await read("archive/note/index.html"));
click("Decline");
click("Dismiss");
assert.equal(get(".privacy-prompt").hidden, true);
assert.equal(get(".privacy-foot"), null);

// The production branch runs against inert HTML. A script only "loads" when called here.
blocked = false;
const tag = () => get('script[src^="https://www.googletagmanager.com/gtag/js?"]');
const liveViews = () => (globalThis.window.dataLayer ?? []).filter((args) => args[0] === "event");
const liveChange = () =>
  globalThis.window.dispatchEvent(Object.assign(new Event("storage"), { key: liveKey }));
const livePaths = () => liveViews().map((args) => args[2].page_title);
const stylesheet = () => get('link[href^="/assets/css/privacy.css"]');

// Exercise the deferred entry with a slow import and an independently active reader.
function delayPrivacy() {
  const { promise, resolve } = Promise.withResolvers();
  runInNewContext(library.replace(/\bimport(?=\s*\()/g, "load"), {
    document: globalThis.document,
    window: globalThis.window,
    location: globalThis.location,
    matchMedia: () => new EventTarget(),
    Date,
    load: () => promise,
  });
  return async () => {
    resolve({ mountPrivacy });
    await promise;
  };
}
for (const grant of ["saved", "renewed", "new"]) {
  values.clear();
  if (grant !== "new") values.set(liveKey, JSON.stringify({ choice: "allow", at: now }));
  const resume = open(article, routes.canonicalUrl(first), undefined, delayPrivacy);
  display(second);
  if (grant !== "saved") values.set(liveKey, JSON.stringify({ choice: "allow", at: ++now }));
  await resume();
  if (grant === "saved") {
    tag().onload();
    assert.deepEqual(livePaths(), [first, second]);
  } else {
    assert.equal(tag(), null);
    display(first);
    tag().onload();
    assert.deepEqual(livePaths(), [first]);
  }
}

// The choice and the first opening must work before the stylesheet finishes or if it fails.
values.clear();
open(home, routes.canonicalUrl("/"));
assert.equal(
  globalThis.document.querySelectorAll('link[href^="/assets/css/privacy.css"]').length,
  1,
);
stylesheet().dispatchEvent(new globalThis.document.defaultView.Event("error"));
assert.equal(tag(), null);
click("Decline");
assert.equal(get(".privacy-foot").hidden, false);
assert.equal(tag(), null);
values.set(liveKey, JSON.stringify({ choice: "allow", at: now }));
open(article, routes.canonicalUrl(first));
display(second);
stylesheet().dispatchEvent(new globalThis.document.defaultView.Event("load"));
tag().onload();
assert.deepEqual(livePaths(), [first, second]);

// Back can change the address before the reader has finished rendering the destination.
for (const destination of [second, routes.buildNoteListPath()]) {
  values.clear();
  open(article, routes.canonicalUrl(first));
  globalThis.location.pathname = destination;
  globalThis.window.dispatchEvent(new Event("popstate"));
  click("Allow");
  commit();
  assert.equal(tag(), null);
  display(destination);
  tag().onload();
  commit();
  display(first);
  assert.deepEqual(livePaths(), [destination, first]);
}
values.clear();
open(article, routes.canonicalUrl(first));
globalThis.location.pathname = second;
click("Allow");
globalThis.location.pathname = first;
commit();
tag().onload();
commit();
assert.deepEqual(livePaths(), [first]);
// The module itself can also arrive while the URL and visible article disagree.
open(article, routes.canonicalUrl(second));
assert.equal(tag(), null);
display(second);
tag().onload();
assert.deepEqual(livePaths(), [second]);

// A grant withdrawn during a pending navigation cannot start the tag at commit.
values.clear();
open(article, routes.canonicalUrl(first));
globalThis.location.pathname = second;
click("Allow");
values.clear();
liveChange();
display(second);
assert.equal(tag(), null);
assert.equal(get(".privacy-prompt").hidden, false);

// Storage can fail between saving a choice and the first synchronous consent check.
const readStored = globalThis.localStorage.getItem;
let checks = 0;
globalThis.localStorage.getItem = (name) => (++checks === 1 ? readStored(name) : null);
click("Allow");
globalThis.localStorage.getItem = readStored;
assert.equal(tag(), null);
assert.equal(get(".privacy-prompt").hidden, false);
click("Allow");
tag().onload();
display(first);
assert.deepEqual(livePaths(), [second, first]);

for (const path of paths) {
  values.clear();
  values.set(key, JSON.stringify({ choice: "allow", at: now }));
  open(await read(path.slice(1) + "index.html"), routes.canonicalUrl(path));
  assert.equal(tag(), null, path);
  assert.equal(globalThis.window.dataLayer, undefined);
  assert.equal(get(".privacy-prompt").hidden, false);
  click("Allow");
  assert.deepEqual(JSON.parse(values.get(liveKey)), { choice: "allow", at: now });
  assert.equal(tag().referrerPolicy, "no-referrer");
  assert.match(new URL(tag().src).searchParams.get("id"), /^G-[A-Z0-9]+$/);
  assert.equal(liveViews().length, 0);
  tag().onload();
  commit();
  const defaults = globalThis.window.dataLayer.find((args) => args[0] === "set")[1];
  assert.equal(defaults.send_page_view, false);
  assert.equal(defaults.allow_ad_personalization_signals, false);
  assert.equal(defaults.allow_google_signals, false);
  assert.equal(defaults.cookie_expires, lifetime / 1000);
  assert.equal(defaults.cookie_update, false);
  assert.equal(defaults.cookie_domain, "none");
  assert.equal(defaults.server_container_url, undefined);
  assert.deepEqual(
    liveViews().map((args) => [...args]),
    [
      [
        "event",
        "page_view",
        { page_location: routes.canonicalUrl(path), page_title: path, page_referrer: "" },
      ],
    ],
  );
  assert.doesNotMatch(JSON.stringify(globalThis.window.dataLayer), /private-|Results for/);
  expectViews();
}
open(settings, routes.canonicalUrl("/privacy/"));
assert.equal(get("#privacy-live").hidden, false);
assert.equal(get("#privacy-memory").hidden, true);
assert.match(get("#privacy-live").textContent, /180 days/);
assert.equal(tag(), null);
globalThis.document.cookie = "other_ga=keep; chocheetah_ga=test";
click("Turn off analytics");
assert.equal(globalThis.document.cookie, "chocheetah_ga=; Max-Age=0; Path=/");
open(home, routes.canonicalUrl("/"));
assert.equal(tag(), null);
assert.equal(get(".privacy-prompt").hidden, true);
values.clear();
open(home, routes.canonicalUrl("/"));
click("Decline");
assert.equal(tag(), null);
open(settings, routes.canonicalUrl("/privacy/"));
click("Allow analytics");
assert.equal(tag(), null);
open(article, routes.canonicalUrl(first));
const liveTag = tag();
const disable = "ga-disable-" + new URL(liveTag.src).searchParams.get("id");
values.clear();
liveChange();
liveTag.onload();
assert.equal(globalThis.window[disable], true);
assert.equal(liveViews().length, 0);
click("Allow");
display(second);
assert.deepEqual(
  liveViews().map((args) => args[2].page_title),
  [first, second],
);
now += lifetime;
timer.run();
display(first);
assert.equal(globalThis.window[disable], true);
assert.equal(liveViews().length, 2);
assert.equal(get(".privacy-prompt").hidden, false);
blocked = true;
click("Allow");
assert.equal(globalThis.window[disable], true);
assert.equal(liveViews().length, 2);
blocked = false;

// A delayed timer or storage event must not leave a previously enabled tag running.
for (const [invalidate, trigger] of [
  [() => (now += lifetime), () => display(second)],
  [
    () => values.set(liveKey, JSON.stringify({ choice: "decline", at: now })),
    () => display(second),
  ],
  [() => (blocked = true), () => display(second)],
  [() => (now += lifetime), () => globalThis.window.dispatchEvent(new Event("scroll"))],
  [() => values.clear(), () => globalThis.window.dispatchEvent(new Event("click"))],
]) {
  values.clear();
  open(article, routes.canonicalUrl(first));
  click("Allow");
  tag().onload();
  assert.equal(globalThis.window[disable], false);
  globalThis.document.cookie = "chocheetah_ga=test";
  invalidate();
  trigger();
  assert.equal(globalThis.window[disable], true);
  assert.equal(globalThis.window.dataLayer.at(-1)[2].analytics_storage, "denied");
  assert.equal(globalThis.document.cookie, "chocheetah_ga=; Max-Age=0; Path=/");
  assert.deepEqual(livePaths(), [first]);
  blocked = false;
}
// Two cross-tab writes may both be visible before either notification arrives.
for (const notifyBeforeLoad of [false, true]) {
  values.clear();
  open(article, routes.canonicalUrl(first));
  click("Allow");
  const script = tag();
  values.set(liveKey, JSON.stringify({ choice: "decline", at: ++now }));
  values.set(liveKey, JSON.stringify({ choice: "allow", at: ++now }));
  if (notifyBeforeLoad) liveChange();
  script.onload();
  liveChange();
  commit();
  assert.deepEqual(livePaths(), []);
  display(second);
  assert.deepEqual(livePaths(), [second]);
}
values.clear();
open(article, routes.canonicalUrl(first));
click("Allow");
now += lifetime;
tag().onload();
assert.equal(globalThis.window[disable], true);
assert.deepEqual(livePaths(), []);
click("Allow");
display(second);
assert.deepEqual(livePaths(), [first, second]);

values.set(liveKey, JSON.stringify({ choice: "allow", at: now }));
open(article, routes.canonicalUrl("/unlisted/"));
assert.equal(tag(), null);
open(article, routes.canonicalUrl(first));
tag().onerror();
display(second);
assert.equal(liveViews().length, 0);

// Exercise the isolated adapter with an inert script element. No tag file or socket is needed.
values.clear();
const probePage = {
  location: new URL("http://test.localhost:4100/"),
  document: parseHTML(home).document,
  fetch: (url) => String(url),
  navigator: { sendBeacon: (url) => String(url) },
  Request,
};
probePage.top = probePage;
probePage.document.cookie = "";
const collector = "http://test.localhost:4101";
const testId = "G-TESTONLY";
assert.throws(() => makeProbe(probePage, testId, "https://example.org"), /loopback/);
const probe = makeProbe(probePage, testId, collector);
const tagScripts = () => [...probePage.document.querySelectorAll('script[src^="/gtag/js"]')];
const events = () => (probePage.dataLayer ?? []).filter((args) => args[0] === "event");
const revoke = () => {
  values.set(key, JSON.stringify({ choice: "decline", at: now }));
  storage();
};
open(article, first, probe);
display(second);
assert.equal(tagScripts().length, 0);
click("Allow");
assert.equal(tagScripts().length, 1);
assert.equal(tagScripts()[0].referrerPolicy, "no-referrer");
assert.equal(events().length, 0);
revoke();
tagScripts()[0].onload();
assert.equal(events().length, 0, "A delayed load cannot replay a withdrawn view");
assert.equal(probePage["ga-disable-" + testId], true);
values.set(key, JSON.stringify({ choice: "allow", at: now }));
storage();
assert.equal(events().length, 0);
display(first);
commit();
display(routes.buildNoteListPath());
assert.equal(probePage.dataLayer.at(-1)[1].page_title, routes.buildNoteListPath());
display(second);
assert.equal(tagScripts().length, 1);
assert.deepEqual(
  events().map((args) => [args[1], args[2].page_title]),
  [
    ["page_view", first],
    ["page_view", second],
  ],
);
assert.doesNotMatch(JSON.stringify(probePage.dataLayer), /private-|Results for/);
assert.equal(probePage["ga-disable-" + testId], false);
assert.equal(probePage.fetch("http://test.localhost/g/collect?a=1"), collector + "/g/collect?a=1");
assert.equal(probePage.fetch("/assets/app.js"), "/assets/app.js");
assert.equal(
  probePage.navigator.sendBeacon("http://test.localhost/g/collect"),
  collector + "/g/collect",
);
revoke();
display(first);
assert.equal(events().length, 2);
assert.equal(probePage["ga-disable-" + testId], true);
expectViews();

console.log(
  `Verified production and local choices on ${paths.length} paths, the Home-only link, delayed styles, pending navigation, withdrawal, expiry and storage failures without network traffic.`,
);
