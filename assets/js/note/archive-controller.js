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
  const { sortNotes } = window.ArchiveTaxonomy;
  const noteControlsApi = window.NoteArchiveControls;
  const archiveState = {
    allNotes: [],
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
    searchIndex: {
      terms: {},
      tokenizer: {
        pattern: FALLBACK_SEARCH_PATTERN,
        filters: FALLBACK_SEARCH_FILTERS,
      },
    },
    searchIndexUnavailable: false,
  };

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
    clearSidebarSelection,
    escapeHtml: noteListRenderer.escapeHtml,
    mount: popularTagsMount,
    notesForSelection,
    prettifyTag: noteListRenderer.prettifyTag,
    renderArchivePage,
    state: archiveState,
    updateArchiveLocation,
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

  async function loadNotesIndex() {
    archiveState.allNotes = await window.ArchiveTaxonomy.loadNoteIndex();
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

  function activeTagSummary(noteCount) {
    return noteListRenderer.activeTagSummary(noteCount);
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

  function renderArchiveEmptyState(title, summary, metaLabel = "Archive") {
    noteListRenderer.renderArchiveEmptyState(title, summary, metaLabel);
  }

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
    renderArchivePage();
    updateArchiveLocation({
      notePath: archiveState.activeNotePath,
      replace: replaceHistory,
    });
  }

  function clearSidebarSelection() {
    window.dispatchEvent(new CustomEvent("sidebar:clear-selection"));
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

  function searchScopeLabel(category, collection) {
    if (category && collection) {
      return `${category} / ${collection}`;
    }

    if (category) {
      return category;
    }

    return "the archive";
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
      clearSidebarSelection,
      ensureSearchIndex,
      ensureArchiveReady: ensureArchiveRuntimeReady,
      fallbackSearchFilters: FALLBACK_SEARCH_FILTERS,
      fallbackSearchPattern: FALLBACK_SEARCH_PATTERN,
      state: archiveState,
      isCurrentRequest: (id) => id === archiveRenderRequestId,
      getTopbarInput: archiveSearchInput,
      renderArchiveEmptyState,
      renderArchivePage,
      renderPopularTags,
      renderSelection,
      scopeLabel: searchScopeLabel,
      sortNotes,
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
      archiveState.allNotes.filter((note) => {
        if (archiveState.activeTag && !note.tags.includes(archiveState.activeTag)) {
          return false;
        }

        if (category && note.category !== category) {
          return false;
        }

        if (collection && note.collection !== collection) {
          return false;
        }

        return true;
      }),
    );
  }

  function fallbackSummary(category, collection, notes) {
    const count = Array.isArray(notes) ? notes.length : notes;

    if (archiveState.activeTag) {
      return activeTagSummary(count);
    }

    if (category && collection) {
      return `${count} notes from ${category} / ${collection}.`;
    }

    if (category) {
      return `${count} notes from ${category}.`;
    }

    return `${count} notes across the archive.`;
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
      window.history.replaceState(entryState, "", nextUrl);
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
    return {
      path: location.pathname + location.search,
      label: document.getElementById("archive-scope-title").textContent,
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
      renderArchiveEmptyState(
        "Note unavailable",
        "The requested note could not be resolved from the archive index.",
        "Note",
      );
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
        renderArchiveEmptyState(
          "Note unavailable",
          "The Markdown file could not be loaded.",
          "Note",
        );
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
    window.IndexNoteDetail.elements.detailTags().innerHTML =
      noteData.tags.length > 0
        ? noteData.tags
            .map(
              (tag) => `<span class="note-tag">${window.NoteDetailRenderer.escapeHtml(tag)}</span>`,
            )
            .join("")
        : '<span class="note-detail__rail-empty">No tags</span>';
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
    }
  }

  function renderSelection({ category = null, collection = null }) {
    archiveState.activeTag = null;
    archiveState.searchQuery = "";
    if (archiveSearchInput()) archiveSearchInput().value = "";
    const notes = notesForSelection(category, collection);

    archiveState.notes = notes;
    archiveState.page = 1;
    archiveState.category = category;
    archiveState.collection = collection;
    archiveState.activeNotePath = null;
    setSidebarSelection({ category, collection });

    const title = collection || category || "Archive";
    const summary = fallbackSummary(category, collection, notes);

    if (notes.length === 0) {
      renderArchiveEmptyState(
        title,
        summary,
        collection ? "Collection" : category ? "Category" : "Archive",
      );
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
    } else if (query || tag) {
      archiveState.category = category;
      archiveState.collection = collection;
      archiveState.activeNotePath = null;
      archiveState.searchQuery = query;
      archiveState.activeTag = query ? null : tag;
      archiveSearchInput().value = query;
      setSidebarSelection({ category, collection });
      if (query) {
        const applied = await archiveSearch.renderSearchResults(query);
        if (applied === false || window.location.href !== entryUrl) return;
      } else {
        archiveState.notes = notesForSelection(category, collection);
        renderPopularTags();
        if (archiveState.notes.length) renderArchivePage();
        else renderArchiveEmptyState("Tag", activeTagSummary(0));
      }
    } else {
      renderSelection({ category, collection });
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
    const { category, collection } = event.detail;

    const request = beginArchiveRenderRequest();
    await ensureArchiveRuntimeReady();
    if (request !== archiveRenderRequestId) return;
    const sameList =
      !archiveListView().hidden &&
      archiveState.page === 1 &&
      !archiveState.searchQuery &&
      !archiveState.activeTag &&
      archiveState.category === category &&
      archiveState.collection === collection &&
      archiveNoteList().querySelector(".note-card");
    if (sameList) {
      document.getElementById("archive-load-status").hidden = true;
    } else {
      renderSelection({ category, collection });
      updateArchiveLocation();
    }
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
    renderArchiveEmptyState(
      "Archive unavailable",
      "The note library could not be loaded. Open the archive to try again.",
      "Runtime",
    );
  });
})();
