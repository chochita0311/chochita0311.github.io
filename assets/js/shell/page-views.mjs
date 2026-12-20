function isPublishedOrigin(page) {
  return (
    typeof page.ArchiveRoutes?.displayedPage === "function" &&
    page.location.origin + "/" === page.ArchiveRoutes.canonicalUrl("/")
  );
}

export function isPublishedPage(page) {
  return (
    page === page.top && isPublishedOrigin(page) && Boolean(page.ArchiveRoutes.displayedPage(page))
  );
}

// Start explicitly after the shell is parsed. Nothing is stored or sent by this module.
export function observeLibraryPageViews(onView, page = window) {
  if (page !== page.top || !isPublishedOrigin(page)) return () => {};
  return observeOpenings(page, onView);
}

export function observeAnalytics(
  { includeCurrent, initialPage, isAllowed, measurement },
  page = window,
) {
  const preview = ["127.0.0.1", "localhost", "[::1]"].includes(page.location.hostname);
  if (
    page !== page.top ||
    typeof page.ArchiveRoutes?.displayedPage !== "function" ||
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
    initialPage,
    isAllowed,
    // Returning to a list changes the context of automatic events without a new view.
    onBrowse: (path) => measurement?.page(parameters(path)),
  });
}

function observeOpenings(
  page,
  onView,
  { includeCurrent = true, initialPage, isAllowed, onBrowse } = {},
) {
  let currentArticle = null;
  // During Back or Forward, the first eligible page may arrive after permission.
  let awaitingEntry = includeCurrent;
  function observe(report = true, shown = page.ArchiveRoutes.displayedPage(page)) {
    if (isAllowed && !isAllowed()) return;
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
  const current = page.ArchiveRoutes.displayedPage(page);
  if (includeCurrent && initialPage && initialPage.path !== current?.path)
    observe(true, initialPage);
  observe(includeCurrent, current);
  page.addEventListener("archive:page-shown", onNavigation);
  page.addEventListener("pageshow", onPageShow);
  return () => {
    page.removeEventListener("archive:page-shown", onNavigation);
    page.removeEventListener("pageshow", onPageShow);
  };
}
