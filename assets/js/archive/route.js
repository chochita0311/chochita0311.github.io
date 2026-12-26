(() => {
  function siteRoot() {
    return "/";
  }

  function decodeSegment(segment) {
    try {
      return decodeURIComponent(segment);
    } catch {
      return segment;
    }
  }

  function normalizePathname(pathname = window.location.pathname) {
    let path = String(pathname || "/").trim();

    if (!path.startsWith("/")) {
      path = `/${path}`;
    }

    path = path.replace(/\/index\.html$/, "/");
    path = path.replace(/\/{2,}/g, "/");

    if (path !== "/" && path.endsWith("/")) {
      path = path.slice(0, -1);
    }

    return path || "/";
  }

  function splitSegments(pathname = window.location.pathname) {
    const normalized = normalizePathname(pathname);

    if (normalized === "/") {
      return [];
    }

    return normalized.slice(1).split("/").filter(Boolean).map(decodeSegment);
  }

  function buildLandingPath() {
    return "/";
  }

  function buildArchiveHomePath() {
    return "/archive/";
  }

  function buildNoteListPath() {
    return "/archive/note/";
  }

  function buildDesignPath() {
    return "/archive/design/";
  }

  function folderSlug(name) {
    return name
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "");
  }

  function isUrlSlug(value) {
    return (
      typeof value === "string" &&
      value === value.normalize("NFC").toLowerCase() &&
      /^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:-[\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*$/u.test(value)
    );
  }

  function buildCategoryPath(category, { viewMode = "list" } = {}) {
    const path = buildNoteListPath() + encodeURIComponent(folderSlug(category)) + "/";
    return viewMode === "grid" ? appendViewQuery(path, viewMode) : path;
  }

  function buildCollectionPath(category, collection, { viewMode = "list" } = {}) {
    const path = buildCategoryPath(category) + encodeURIComponent(folderSlug(collection)) + "/";
    return viewMode === "grid" ? appendViewQuery(path, viewMode) : path;
  }

  function buildNoteDetailPath(note) {
    if (!note?.category || !note.collection || !note.slug) {
      throw new TypeError("A note URL requires a category, collection and slug.");
    }
    return (
      buildCollectionPath(note.category, note.collection) + encodeURIComponent(note.slug) + "/"
    );
  }

  function appendViewQuery(path, viewMode) {
    const url = new URL(canonicalUrl(path));
    if (viewMode === "grid") url.searchParams.set("view", "grid");
    else url.searchParams.delete("view");
    return url.pathname + url.search + url.hash;
  }

  function buildPathForState({
    category = null,
    collection = null,
    note = null,
    viewMode = "list",
    query = "",
    tag = "",
    archiveHome = false,
  } = {}) {
    let path = buildArchiveHomePath();

    if (note) {
      return buildNoteDetailPath(note);
    } else if (category && collection) {
      path = buildCollectionPath(category, collection, { viewMode });
    } else if (category) {
      path = buildCategoryPath(category, { viewMode });
    } else if (!archiveHome) {
      path = buildNoteListPath();
    }

    const url = new URL(canonicalUrl(appendViewQuery(path, viewMode)));
    if (query) url.searchParams.set("q", query);
    if (tag) url.searchParams.set("tag", tag);
    return url.pathname + url.search;
  }

  function parsePathname(pathname = window.location.pathname) {
    const normalizedPath = normalizePathname(pathname);
    const segments = splitSegments(pathname);

    if (segments.length === 0) {
      return {
        type: "landing",
        normalizedPath: buildLandingPath(),
        category: null,
        collection: null,
        archiveHome: false,
        noteList: false,
      };
    }

    if (segments[0] !== "archive") {
      return {
        type: "unknown",
        normalizedPath,
        category: null,
        collection: null,
        archiveHome: false,
        noteList: false,
      };
    }

    if (segments.length === 1) {
      return {
        type: "archive-home",
        normalizedPath: buildArchiveHomePath(),
        category: null,
        collection: null,
        archiveHome: true,
        noteList: true,
      };
    }

    const archiveKind = segments[1];

    if (archiveKind !== "note") {
      return {
        type: "archive-kind",
        archiveKind,
        normalizedPath: `${normalizedPath}/`,
        category: null,
        collection: null,
        archiveHome: false,
        noteList: false,
      };
    }

    if (segments.length === 2) {
      return {
        type: "note-list",
        normalizedPath: buildNoteListPath(),
        category: null,
        collection: null,
        archiveHome: false,
        noteList: true,
      };
    }

    if (segments.length >= 3 && segments.length <= 5) {
      const [, , category, collection, article] = segments;
      return {
        type: article ? "note-detail" : collection ? "note-collection" : "note-category",
        normalizedPath: normalizedPath + "/",
        categorySlug: category.normalize("NFC"),
        collectionSlug: collection?.normalize("NFC") || null,
        noteSlug: article?.normalize("NFC") || null,
        category: null,
        collection: null,
        archiveHome: false,
        noteList: !article,
      };
    }

    return {
      type: "archive-kind",
      archiveKind,
      normalizedPath: `${normalizedPath}/`,
      category: null,
      collection: null,
      archiveHome: false,
      noteList: false,
    };
  }

  // Resolve public folder spellings (e.g. "java") to the source taxonomy ("JAVA").
  function resolveScope(route, notes) {
    if (!route.categorySlug) return route;
    const match = notes.find(
      (note) =>
        folderSlug(note.category) === route.categorySlug &&
        (!route.collectionSlug || folderSlug(note.collection) === route.collectionSlug),
    );
    return {
      ...route,
      category: match?.category ?? route.categorySlug,
      collection: route.collectionSlug ? (match?.collection ?? route.collectionSlug) : null,
    };
  }

  function parseCurrentLocation(location = window.location) {
    const route = parsePathname(location.pathname);
    const searchParams = new URLSearchParams(location.search);
    const category = searchParams.get("category");
    const collection = searchParams.get("collection");
    let type = route.type;

    if (route.type === "note-list" && category) {
      type = collection ? "note-collection" : "note-category";
    }

    return {
      ...route,
      type,
      query: (searchParams.get("q") || "").trim(),
      tag: searchParams.get("tag") || null,
      category: route.type === "note-list" ? category : route.category,
      collection: route.type === "note-list" ? collection : route.collection,
      viewMode: searchParams.get("view") === "grid" ? "grid" : "list",
    };
  }

  function canonicalUrl(path) {
    return new URL(path, "https://chochita0311.github.io/").href;
  }

  // Generated pages and the mounted reader both declare the public URL in og:url.
  // During history traversal the address can change before the article does.
  function displayedPage({ document, location }) {
    const path = location.pathname.replace(/\/index\.html$/, "/");
    const published = document.head
      .querySelector('meta[property="og:url"]')
      ?.getAttribute("content");
    if (published !== canonicalUrl("/") + path.slice(1)) return null;
    // The destination heading can be visible while the URL still belongs to its source.
    if (document.getElementById("archive-detail-view")?.hasAttribute("aria-busy")) return null;

    if (
      path === buildLandingPath() ||
      path === "/about/" ||
      path === buildArchiveHomePath() ||
      path === buildDesignPath()
    ) {
      return { path, article: false };
    }

    const route = parsePathname(path);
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

  const routes = {
    appendViewQuery,
    buildArchiveHomePath,
    buildCategoryPath,
    buildCollectionPath,
    buildDesignPath,
    buildLandingPath,
    buildNoteDetailPath,
    buildNoteListPath,
    buildPathForState,
    canonicalUrl,
    displayedPage,
    folderSlug,
    isUrlSlug,
    normalizePathname,
    parseCurrentLocation,
    parsePathname,
    resolveScope,
    siteRoot,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = routes;
  else window.ArchiveRoutes = routes;
})();
