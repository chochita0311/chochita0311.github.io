// Generated pages and the mounted reader both declare the public URL in og:url.
// During history traversal the address can change before the article does.
function displayedPage({ ArchiveRoutes: routes, document, location }) {
  const path = location.pathname.replace(/\/index\.html$/, "/");
  const published = document.head.querySelector('meta[property="og:url"]')?.getAttribute("content");
  if (published !== routes.canonicalUrl("/") + path.slice(1)) return null;

  if (
    path === routes.buildLandingPath() ||
    path === "/about/" ||
    path === routes.buildArchiveHomePath() ||
    path === routes.buildDesignPath()
  ) {
    return { path, article: false };
  }

  const route = routes.parsePathname(path);
  // The legacy category query hands off to a different document.
  if (route.type === "note-list" && new URLSearchParams(location.search).get("category")) {
    return null;
  }
  const article = route.type === "note-detail";
  if (!article && !route.noteList) return null;
  const view = document.getElementById(article ? "archive-detail-view" : "archive-list-view");
  if (!view || view.hidden) return null;
  return { path, article };
}

function isPublishedOrigin(page) {
  return page.location.origin + "/" === page.ArchiveRoutes?.canonicalUrl("/");
}

export function isPublishedPage(page) {
  return page === page.top && isPublishedOrigin(page) && Boolean(displayedPage(page));
}

// Start explicitly after the shell is parsed. Nothing is stored or sent by this module.
export function observeLibraryPageViews(onView, page = window) {
  if (page !== page.top || !isPublishedOrigin(page)) return () => {};
  return observeOpenings(page, onView);
}

export function observeAnalytics({ includeCurrent, isAllowed, measurement }, page = window) {
  const preview = ["127.0.0.1", "localhost", "[::1]"].includes(page.location.hostname);
  if (
    page !== page.top ||
    !page.ArchiveRoutes ||
    typeof isAllowed !== "function" ||
    (!preview && (!measurement || !isPublishedOrigin(page)))
  ) {
    return () => {};
  }

  function parameters(path) {
    return {
      page_location: page.ArchiveRoutes.canonicalUrl(path),
      page_title: path,
      page_referrer: "",
    };
  }

  function reportView(path) {
    const detail = {
      config: {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      },
      event: "page_view",
      params: parameters(path),
    };
    if (measurement) measurement.view(detail, isAllowed);
    else page.dispatchEvent(new CustomEvent("library:ga4-preview", { detail }));
  }

  return observeOpenings(page, reportView, {
    includeCurrent,
    isAllowed,
    // Returning to a list changes the context of automatic events without a new view.
    onBrowse: (path) => measurement?.page(parameters(path)),
  });
}

function observeOpenings(page, onView, { includeCurrent = true, isAllowed, onBrowse } = {}) {
  let currentArticle = null;
  // During Back or Forward, the first eligible page may arrive after permission.
  let awaitingEntry = includeCurrent;
  function observe(report = true) {
    if (isAllowed && !isAllowed()) return;
    const shown = displayedPage(page);
    if (!shown) return;
    const opened = awaitingEntry || (shown.article && shown.path !== currentArticle);
    awaitingEntry = false;
    currentArticle = shown.article ? shown.path : null;
    if (report && opened) onView(shown.path);
    else if (!shown.article) onBrowse?.(shown.path);
  }

  const onNavigation = () => observe();
  const onPageShow = (event) => {
    if (!event.persisted) return;
    awaitingEntry = true;
    observe();
  };
  // A grant in another tab establishes a baseline without replaying this page.
  observe(includeCurrent);
  page.addEventListener("archive:page-shown", onNavigation);
  page.addEventListener("pageshow", onPageShow);
  return () => {
    page.removeEventListener("archive:page-shown", onNavigation);
    page.removeEventListener("pageshow", onPageShow);
  };
}
