(() => {
  const SEARCH_INDEX_PATH = "/assets/generated/archives-search-index.json";
  const FALLBACK_SEARCH_PATTERN = "[a-z0-9]+|[가-힣]+";
  const FALLBACK_SEARCH_FILTERS = {
    excludeNumericOnly: true,
    excludeSingleCharacter: true,
    englishStopwords: [
      "a",
      "an",
      "and",
      "as",
      "at",
      "by",
      "for",
      "from",
      "in",
      "is",
      "of",
      "on",
      "or",
      "the",
      "this",
      "to",
      "with",
    ],
    shortTagException: true,
  };
  const DEFAULT_DOCUMENT_TITLE = document.title;
  const noteSearchApi = window.NoteSearch || window.ArchiveSearch;
  const LAST_OPENED_KEY = "chocheetah:last-opened-note";
  const { sortNotes } = window.ArchiveTaxonomy;
  const noteControlsApi = window.NoteArchiveControls;
  const archiveState = {
    allNotes: [],
    ambiguousCollections: new Set(),
    tagCounts: new Map(),
    notes: [],
    page: 1,
    pageSize: noteControlsApi.defaultPageSizeForView("list"),
    viewMode: "list",
    category: null,
    collection: null,
    searchQuery: "",
    activeTag: null,
    activeNotePath: null,
    lastOpenedId: null,
    searchIndex: {
      terms: {},
      tokenizer: {
        pattern: FALLBACK_SEARCH_PATTERN,
        filters: FALLBACK_SEARCH_FILTERS,
      },
    },
    searchIndexUnavailable: false,
  };
  try {
    archiveState.lastOpenedId = localStorage.getItem(LAST_OPENED_KEY);
  } catch {
    // The current tab can still mark its last note when storage is unavailable.
  }
  window.addEventListener("storage", (event) => {
    if (event.key !== LAST_OPENED_KEY && event.key !== null) return;
    archiveState.lastOpenedId = event.newValue;
    syncLastOpened();
  });

  let archiveRenderRequestId = 0;
  let searchIndexRequest;
  let archiveBootstrapPromise = null;
  let archiveSearch = null;

  function archiveNoteList() {
    return document.getElementById("archive-note-list");
  }

  function archiveListView() {
    return document.getElementById("archive-list-view");
  }

  function archivePageLabel() {
    return document.getElementById("archive-page-label");
  }

  function archivePageSizeRoot() {
    return document.getElementById("archive-page-size-root");
  }

  function archivePageSizeTrigger() {
    return document.getElementById("archive-page-size-trigger");
  }

  function archivePageSizeCurrent() {
    return document.getElementById("archive-page-size-current");
  }

  function archivePageSizeMenu() {
    return document.getElementById("archive-page-size-menu");
  }

  function archiveViewButtons() {
    return document.querySelectorAll("[data-archive-view]");
  }

  function archiveSearchInput() {
    return document.getElementById("archive-search-input");
  }

  function popularTagsMount() {
    return document.getElementById("popular-tags");
  }

  function archivePrevButton() {
    return document.getElementById("archive-prev-button");
  }

  function archiveNextButton() {
    return document.getElementById("archive-next-button");
  }

  const archiveElements = {
    listView: archiveListView,
    nextButton: archiveNextButton,
    noteList: archiveNoteList,
    pageLabel: archivePageLabel,
    pageSizeCurrent: archivePageSizeCurrent,
    pageSizeMenu: archivePageSizeMenu,
    pageSizeRoot: archivePageSizeRoot,
    pageSizeTrigger: archivePageSizeTrigger,
    prevButton: archivePrevButton,
    viewButtons: archiveViewButtons,
  };

  const noteControls = noteControlsApi.createController({
    state: archiveState,
    elements: archiveElements,
    renderArchivePage,
    updateViewMode,
  });

  const noteListRenderer = window.NoteArchiveListRenderer.createRenderer({
    beginRenderRequest: beginArchiveRenderRequest,
    bindSearchControl,
    controls: noteControls,
    defaultDocumentTitle: DEFAULT_DOCUMENT_TITLE,
    detailRenderer: window.NoteDetailRenderer,
    elements: archiveElements,
    routes: window.ArchiveRoutes,
    state: archiveState,
  });

  const popularTagController = window.NoteArchivePopularTags.createController({
    escapeHtml: noteListRenderer.escapeHtml,
    mount: popularTagsMount,
    prettifyTag: noteListRenderer.prettifyTag,
    selectTag,
    state: archiveState,
  });

  function beginArchiveRenderRequest() {
    archiveRenderRequestId += 1;
    archiveSearch?.cancelPendingInput();
    return archiveRenderRequestId;
  }

  function canonicalLinkElement() {
    return document.querySelector("link[rel='canonical']");
  }

  function syncCanonicalLink(path) {
    const canonicalLink = canonicalLinkElement();

    if (!canonicalLink) {
      return;
    }

    canonicalLink.href = window.ArchiveRoutes.canonicalUrl(path);
  }

  function syncLastOpened() {
    const link = document.getElementById("last-opened-note");
    const note = archiveState.allNotes.find(
      (item) => String(item.id) === archiveState.lastOpenedId,
    );
    link.hidden = !note;
    if (!note) {
      link.removeAttribute("href");
      link.querySelector("strong").textContent = "";
      return;
    }
    link.href = window.ArchiveRoutes.buildNoteDetailPath(note.id);
    link.querySelector("strong").textContent = note.title;
  }

  async function loadNotesIndex() {
    archiveState.allNotes = await window.ArchiveTaxonomy.loadNoteIndex();
    const parents = new Map();
    for (const { category, collection } of archiveState.allNotes) {
      const label = window.ArchiveTaxonomy.displayName(collection);
      if (parents.has(label) && parents.get(label) !== category)
        archiveState.ambiguousCollections.add(label);
      parents.set(label, category);
    }
    syncLastOpened();
    archiveState.tagCounts = window.NoteArchivePopularTags.countNoteTags(archiveState.allNotes);
  }

  function ensureSearchIndex() {
    if (!searchIndexRequest) searchIndexRequest = loadSearchIndex();
    return searchIndexRequest;
  }
  async function loadSearchIndex() {
    try {
      const response = await fetch(SEARCH_INDEX_PATH);

      if (!response.ok) {
        throw new Error("Unable to load search index.");
      }

      const searchIndex = await response.json();
      archiveState.searchIndex = {
        terms: searchIndex.terms || {},
        tokenizer: {
          pattern: searchIndex.tokenizer?.pattern || FALLBACK_SEARCH_PATTERN,
          filters: searchIndex.tokenizer?.filters || FALLBACK_SEARCH_FILTERS,
        },
      };
      archiveState.searchIndexUnavailable = false;
    } catch {
      archiveState.searchIndexUnavailable = true;
      searchIndexRequest = null;
    }
  }

  function defaultPageSizeForView(viewMode) {
    return noteControls.defaultPageSizeForView(viewMode);
  }

  function isMobileListOnlyViewport() {
    return noteControls.isMobileListOnlyViewport();
  }

  function normalizeArchiveViewMode(viewMode) {
    return noteControls.normalizeArchiveViewMode(viewMode);
  }

  function syncPageSizeControl() {
    noteControls.syncPageSizeControl();
  }

  function syncViewToggleButtons() {
    noteControls.syncViewToggleButtons();
  }

  function renderArchivePage() {
    beginArchiveRenderRequest();
    noteListRenderer.renderArchivePage();
  }

  const { renderArchiveEmptyState } = noteListRenderer;

  function renderPopularTags() {
    popularTagController.renderPopularTags();
  }

  function updateViewMode(mode, { replaceHistory = false } = {}) {
    const normalizedMode = normalizeArchiveViewMode(mode);

    if (normalizedMode !== "list" && normalizedMode !== "grid") {
      return;
    }

    archiveState.viewMode = normalizedMode;
    archiveState.pageSize = defaultPageSizeForView(normalizedMode);
    archiveState.page = 1;
    syncViewToggleButtons();
    syncPageSizeControl();
    if (archiveState.activeNotePath) return;
    if (archiveState.notes.length) {
      renderArchivePage();
    } else {
      noteControls.applyViewModeToList();
      // Resizing keeps the current recovery message and keyboard focus in place.
      const links = document.querySelectorAll("#archive-scope-parent[href], .note-card--empty a");
      for (const link of links) {
        link.href = window.ArchiveRoutes.appendViewQuery(link.href, normalizedMode);
      }
    }
    updateArchiveLocation({
      notePath: archiveState.activeNotePath,
      replace: replaceHistory,
    });
  }

  function setSidebarSelection({ category = null, collection = null } = {}) {
    window.dispatchEvent(
      new CustomEvent("sidebar:set-selection", {
        detail: {
          category,
          collection,
        },
      }),
    );
  }

  function scrollArchiveListToTop() {
    window.requestAnimationFrame(() => {
      const top = 0;

      window.scrollTo({
        top,
        behavior: "auto",
      });
    });
  }

  function bindSearchControl() {
    archiveSearch?.bindControls();
  }

  function createArchiveSearchController() {
    if (archiveSearch) {
      return archiveSearch;
    }

    archiveSearch = noteSearchApi?.createController({
      beginRenderRequest: beginArchiveRenderRequest,
      applyTagFilter,
      ensureSearchIndex,
      ensureArchiveReady: ensureArchiveRuntimeReady,
      fallbackSearchFilters: FALLBACK_SEARCH_FILTERS,
      fallbackSearchPattern: FALLBACK_SEARCH_PATTERN,
      state: archiveState,
      notesForSelection,
      isCurrentRequest: (id) => id === archiveRenderRequestId,
      getTopbarInput: archiveSearchInput,
      renderArchiveEmptyState,
      renderArchivePage,
      renderPopularTags,
      renderSelection,
      updateArchiveLocation,
    });

    archiveSearch?.bindControls();
    return archiveSearch;
  }

  function ensureArchiveRuntimeReady() {
    if (!archiveBootstrapPromise) {
      archiveBootstrapPromise = loadNotesIndex()
        .then(renderPopularTags)
        .catch((error) => {
          archiveBootstrapPromise = null;
          throw error;
        });
    }

    return archiveBootstrapPromise;
  }

  function notesForSelection(category, collection) {
    return sortNotes(
      archiveState.allNotes.filter(
        (note) =>
          (!category || note.category === category) &&
          (!collection || note.collection === collection),
      ),
    );
  }

  function applyTagFilter(notes) {
    popularTagController.updateTagOptions(notes);
    return archiveState.activeTag
      ? notes.filter((note) => note.tags.includes(archiveState.activeTag))
      : notes;
  }

  async function selectTag(tag, { global = false } = {}) {
    const { category, collection } = archiveState;
    const searchQuery = archiveSearchInput().value.trim();
    if (global) {
      renderSelection({ tag });
    } else if (searchQuery) {
      archiveState.activeTag = tag;
      if ((await archiveSearch.renderSearchResults(searchQuery)) === false) return;
    } else {
      renderSelection({ category, collection, tag });
    }
    updateArchiveLocation();
  }

  function updateArchiveLocation({
    notePath = null,
    noteId = null,
    replace = false,
    archiveHome = null,
    entryState = {},
  } = {}) {
    let resolvedNoteId = noteId;

    if (resolvedNoteId === null && notePath) {
      resolvedNoteId = findNoteByPath(notePath)?.id ?? null;
    }

    const nextUrl = window.ArchiveRoutes.buildPathForState({
      category: resolvedNoteId ? null : archiveState.category,
      collection: resolvedNoteId ? null : archiveState.collection,
      noteId: resolvedNoteId,
      viewMode: archiveState.viewMode,
      query: resolvedNoteId ? null : archiveState.searchQuery,
      tag: resolvedNoteId ? null : archiveState.activeTag,
      archiveHome:
        archiveHome ??
        (resolvedNoteId === null &&
          !archiveState.category &&
          !archiveState.collection &&
          !archiveState.activeTag &&
          !archiveState.searchQuery),
    });

    if (replace) {
      syncCanonicalLink(nextUrl);
      window.history.replaceState(entryState, "", nextUrl + (resolvedNoteId ? location.hash : ""));
      return;
    }

    syncCanonicalLink(nextUrl);
    window.history.pushState(entryState, "", nextUrl);
  }

  function findNoteById(noteId) {
    const normalizedId = Number.parseInt(String(noteId), 10);

    if (!Number.isInteger(normalizedId)) {
      return null;
    }

    return archiveState.allNotes.find((note) => note.id === normalizedId) || null;
  }

  function resolveNoteRecord(noteInput) {
    if (typeof noteInput === "number" || /^\d+$/.test(String(noteInput || ""))) {
      return findNoteById(noteInput);
    }

    return findNoteByPath(noteInput);
  }

  function scrollNoteDetailToTop() {
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  function rememberList(noteId) {
    const list = {
      page: archiveState.page,
      pageSize: archiveState.pageSize,
      tag: archiveState.activeTag,
      query: archiveState.searchQuery,
      noteId,
      scroll: window.scrollY,
    };
    history.replaceState({ libraryList: list }, "");
    const scope = archiveState.searchQuery
      ? `Results for “${archiveState.searchQuery}”`
      : document.getElementById("archive-scope-title").textContent;
    return {
      path: location.pathname + location.search,
      label: list.tag ? scope + " · " + noteListRenderer.prettifyTag(list.tag) : scope,
      depth: 1,
    };
  }

  function restoreListPosition(list) {
    const pageSize = noteControlsApi
      .pageSizeOptionsForView(archiveState.viewMode)
      .includes(list.pageSize)
      ? list.pageSize
      : archiveState.pageSize;
    if (
      archiveState.notes.length &&
      (archiveState.page !== list.page || archiveState.pageSize !== pageSize)
    ) {
      archiveState.pageSize = pageSize;
      archiveState.page = list.page;
      renderArchivePage();
    }
    const request = archiveRenderRequestId;
    window.requestAnimationFrame(() => {
      if (request !== archiveRenderRequestId) return;
      archiveNoteList()
        .querySelector(`[data-note-id="${list.noteId}"] a`)
        ?.focus({ preventScroll: true });
      window.scrollTo({ top: list.scroll, behavior: "instant" });
    });
  }

  const readerBack = document.getElementById("reader-back");
  readerBack.addEventListener("click", (event) => {
    const origin = history.state?.returnList;
    if (!origin || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.go(-origin.depth);
  });

  async function renderNoteDetail(noteInput, options = {}) {
    const requestId = beginArchiveRenderRequest();
    const noteRecord = resolveNoteRecord(noteInput);

    if (!noteRecord) {
      renderArchiveEmptyState({
        error: "Note unavailable",
        message: "This note could not be found in the archive.",
      });
      return;
    }

    const normalizedPath = window.NoteDetailRenderer.normalizeNotePath(noteRecord.path);
    const status = document.getElementById("archive-load-status");
    status.textContent = "Opening note…";
    status.hidden = false;
    let noteData;
    try {
      noteData = await window.NoteDetailRenderer.loadNoteData(normalizedPath);
    } catch {
      if (requestId === archiveRenderRequestId) {
        renderArchiveEmptyState({
          error: "Note unavailable",
          message: "The Markdown file could not be loaded.",
        });
      }
      return;
    }
    if (requestId !== archiveRenderRequestId) return;
    showLoadedNote(noteRecord, normalizedPath, noteData, options);
  }

  function showLoadedNote(noteRecord, normalizedPath, noteData, options) {
    const currentIndex = archiveState.notes.findIndex((note) => note.path === normalizedPath);
    const previousNote = currentIndex > 0 ? archiveState.notes[currentIndex - 1] : null;
    const nextNote =
      currentIndex >= 0 && currentIndex < archiveState.notes.length - 1
        ? archiveState.notes[currentIndex + 1]
        : null;

    const enteringNote = archiveState.activeNotePath !== normalizedPath;
    archiveState.activeNotePath = normalizedPath;
    archiveState.lastOpenedId = String(noteRecord.id);
    syncLastOpened();
    try {
      localStorage.setItem(LAST_OPENED_KEY, archiveState.lastOpenedId);
    } catch {
      // The in-memory value still identifies the last successfully opened note.
    }
    renderPopularTags();
    setSidebarSelection({
      category: noteRecord.category,
      collection: noteRecord.collection,
    });
    document.title = `${noteData.title} | Chocheetah`;
    window.IndexNoteDetail.setArchiveMode("detail");
    const title = window.IndexNoteDetail.elements.detailTitle();
    const summary = window.IndexNoteDetail.elements.detailSummary();
    title.innerHTML = window.NoteDetailRenderer.titleMarkup(noteData.title);
    title.lang = /[가-힣]/.test(noteData.title) ? "ko" : "en";
    summary.innerHTML = window.NoteDetailRenderer.summaryMarkup(noteData.summary);
    summary.lang = /[가-힣]/.test(noteData.summary) ? "ko" : "en";
    window.IndexNoteDetail.elements.detailContent().lang = /[가-힣]/.test(noteData.body)
      ? "ko"
      : "en";
    window.IndexNoteDetail.elements.detailPublished().textContent =
      noteData.attributes.created ||
      noteData.attributes.published ||
      noteData.attributes.date ||
      "Not set";
    const tags = window.IndexNoteDetail.elements.detailTags();
    tags.replaceChildren(
      ...noteData.tags.map((tag) => {
        const link = document.createElement("a");
        link.className = "note-tag";
        link.dataset.notesRoute = "";
        link.href = window.ArchiveRoutes.buildPathForState({
          tag,
          viewMode: archiveState.viewMode,
        });
        link.textContent = window.ArchiveTaxonomy.displayName(tag);
        return link;
      }),
    );
    if (!tags.childElementCount) tags.textContent = "No tags";
    window.IndexNoteDetail.renderReferences(noteData.references);
    window.IndexNoteDetail.renderBody(noteData.rendered.html);
    window.IndexNoteDetail.renderOutline(noteData.rendered.outline);
    const origin = options.returnList || null;
    readerBack.href = origin?.path || window.ArchiveRoutes.buildArchiveHomePath();
    readerBack.lastElementChild.textContent = origin?.label || "All notes";
    if (enteringNote) {
      window.IndexNoteDetail.updateBreadcrumbs(normalizedPath);
      window.IndexNoteDetail.bindBreadcrumbs(({ type, category, collection }) => {
        if (type === "category" && category) {
          renderSelection({ category, collection: null });
          updateArchiveLocation({ category });
          return;
        }

        if (type === "collection" && category && collection) {
          renderSelection({ category, collection });
          updateArchiveLocation({ category, collection });
        }
      });
    }
    window.IndexNoteDetail.bindCopyAction(() => noteData.body.replace(/^\s+/, ""));
    window.IndexNoteDetail.renderDetailFooterPanel(previousNote, nextNote, (nextNoteId) => {
      renderNoteDetail(nextNoteId, {
        scrollToTop: true,
        returnList: origin && { ...origin, depth: origin.depth + 1 },
      });
    });

    if (!options.skipHistory) {
      updateArchiveLocation({ noteId: noteRecord.id, entryState: { returnList: origin } });
    }

    if (options.scrollToTop) {
      title.focus({ preventScroll: true });
      scrollNoteDetailToTop();
    } else if (options.skipHistory && location.hash) {
      let id;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      if (window.IndexNoteDetail.elements.detailContent().contains(target))
        target.closest("h2, h3, h4, h5, h6")?.scrollIntoView({ behavior: "instant" });
    }
  }

  function renderSelection({ category = null, collection = null, tag = null }) {
    archiveState.activeTag = tag;
    archiveState.searchQuery = "";
    if (archiveSearchInput()) archiveSearchInput().value = "";
    const notes = applyTagFilter(notesForSelection(category, collection));

    archiveState.notes = notes;
    archiveState.page = 1;
    archiveState.category = category;
    archiveState.collection = collection;
    archiveState.activeNotePath = null;
    setSidebarSelection({ category, collection });

    if (notes.length === 0) {
      renderArchiveEmptyState();
      renderPopularTags();
      return;
    }

    renderArchivePage();
    renderPopularTags();
  }

  function findNoteByPath(path) {
    const normalizedPath = window.NoteDetailRenderer.normalizeNotePath(path);
    return archiveState.allNotes.find((note) => note.path === normalizedPath) || null;
  }

  function renderScopedSearch(category, collection, tag, query) {
    archiveState.category = category;
    archiveState.collection = collection;
    archiveState.activeNotePath = null;
    archiveState.activeTag = tag;
    archiveSearchInput().value = query;
    setSidebarSelection({ category, collection });
    return archiveSearch.renderSearchResults(query);
  }

  async function initializeArchiveFromLocation() {
    const request = beginArchiveRenderRequest();
    const entryUrl = window.location.href;
    const entryState = history.state || {};
    const route = window.ArchiveRoutes.parseCurrentLocation();
    await ensureArchiveRuntimeReady();
    if (request !== archiveRenderRequestId || window.location.href !== entryUrl) return;

    let category = route.category;
    let collection = route.collection;
    let resolvedNote = null;
    const query = route.query || entryState.libraryList?.query || "";
    const tag = route.tag || entryState.libraryList?.tag || null;

    archiveState.viewMode = normalizeArchiveViewMode(route.viewMode);
    archiveState.pageSize = defaultPageSizeForView(archiveState.viewMode);
    syncViewToggleButtons();
    syncPageSizeControl();

    if (route.type === "note-detail") {
      const matchedNote = findNoteById(route.noteId);

      if (!matchedNote) {
        await renderNoteDetail(route.noteId, { skipHistory: true });
        return;
      }
      category = matchedNote.category;
      collection = matchedNote.collection;
      resolvedNote = window.NoteDetailRenderer.normalizeNotePath(matchedNote.path);
    }

    if (resolvedNote) {
      archiveState.category = category;
      archiveState.collection = collection;
      archiveState.activeTag = null;
      archiveState.searchQuery = "";
      archiveState.notes = notesForSelection(category, collection);
    } else if (query) {
      const applied = await renderScopedSearch(category, collection, tag, query);
      if (applied === false || window.location.href !== entryUrl) return;
    } else {
      renderSelection({ category, collection, tag });
    }
    updateArchiveLocation({
      notePath: resolvedNote,
      replace: true,
      archiveHome: route.type === "archive-home",
      entryState,
    });

    if (resolvedNote) {
      await renderNoteDetail(resolvedNote, {
        skipHistory: true,
        returnList: entryState.returnList,
      });
    } else if (entryState.libraryList) {
      restoreListPosition(entryState.libraryList);
    }
  }

  archiveNoteList()?.addEventListener("click", (event) => {
    const link = event.target.closest("[data-note-link='true']");

    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const noteId = Number(link.closest(".note-card").dataset.noteId);
    void renderNoteDetail(noteId, {
      scrollToTop: true,
      returnList: rememberList(noteId),
    });
  });

  window.addEventListener("archive:navigate", async (event) => {
    const { category, collection, tag = null, query = "" } = event.detail;

    const request = beginArchiveRenderRequest();
    await ensureArchiveRuntimeReady();
    if (request !== archiveRenderRequestId) return;
    const sameList =
      !archiveListView().hidden &&
      archiveState.page === 1 &&
      archiveState.searchQuery === query &&
      archiveState.activeTag === tag &&
      archiveState.category === category &&
      archiveState.collection === collection &&
      archiveNoteList().querySelector(".note-card");
    if (sameList) {
      document.getElementById("archive-load-status").hidden = true;
    } else {
      if (query) {
        if ((await renderScopedSearch(category, collection, tag, query)) === false) return;
      } else renderSelection({ category, collection, tag });
      updateArchiveLocation();
    }
    if (event.detail.focusResults)
      document.getElementById("archive-scope-title").focus({ preventScroll: true });
    scrollArchiveListToTop();
  });

  window.addEventListener("popstate", () => {
    void initializeArchiveFromLocation();
  });

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted || !archiveState.activeNotePath) return;
    const note = findNoteById(window.ArchiveRoutes.parseCurrentLocation().noteId);
    if (
      note &&
      window.NoteDetailRenderer.normalizeNotePath(note.path) === archiveState.activeNotePath
    ) {
      // The browser restored the mounted reader, including its focus and scroll position.
      const rule = document.querySelector(".note-detail__breadcrumb-rule");
      rule.replaceWith(rule.cloneNode());
    }
  });

  window.addEventListener("resize", () => {
    if (!isMobileListOnlyViewport() || archiveState.viewMode === "list") {
      return;
    }

    updateViewMode("list", { replaceHistory: true });
  });

  createArchiveSearchController();
  void initializeArchiveFromLocation().catch(() => {
    renderArchiveEmptyState({
      error: "Archive unavailable",
      message: "The note library could not be loaded. Open the archive to try again.",
    });
  });
})();
