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
  let mountedEntry = null;
  let openingFromList = null;
  let returningList = null;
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
    renderArchivePage: () => {
      const changedEntry = mountedEntry && !atMountedEntry();
      renderArchivePage();
      if (changedEntry) updateArchiveLocation();
    },
    updateViewMode,
  });

  const noteListRenderer = window.NoteArchiveListRenderer.createRenderer({
    beginRenderRequest: beginArchiveRenderRequest,
    bindSearchControl,
    controls: noteControls,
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

  function beginArchiveRenderRequest(keepLoadError = false) {
    archiveRenderRequestId += 1;
    archiveSearch?.cancelPendingInput();
    if (!keepLoadError) {
      document.getElementById("note-load-error")?.remove();
      openingFromList = null;
    }
    return archiveRenderRequestId;
  }

  function syncPageMetadata(path, note) {
    window.NoteDetailRenderer.setPageMetadata(
      document,
      window.ArchiveRoutes.canonicalUrl(note ? path : path.split("?")[0]),
      note,
      window.ArchiveTaxonomy.displayName(archiveState.collection || archiveState.category),
    );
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
    link.href = window.ArchiveRoutes.buildNoteDetailPath(note);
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
    if (archiveState.activeNotePath || archiveListView().hidden) return;
    if (replaceHistory && openingFromList) {
      reflowOpeningList();
      return;
    }
    if (replaceHistory && mountedEntry && !atMountedEntry()) {
      // During history traversal the displayed list still belongs to its earlier URL.
      const status = document.getElementById("archive-load-status");
      const loading = !status.hidden;
      const pageTitle = document.title;
      noteListRenderer.renderArchivePage();
      status.hidden = !loading;
      document.title = pageTitle;
      return;
    }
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

  function reflowOpeningList() {
    const { noteId, options } = openingFromList;
    const shortcut = options.sourceLink.id === "last-opened-note";
    const notice = document.getElementById("note-load-error");
    const status = document.getElementById("archive-load-status");
    const loading = !status.hidden;
    const focused = document.activeElement;
    const sourceFocused = focused === options.sourceLink;
    if (!shortcut) {
      const index = archiveState.notes.findIndex((note) => note.id === noteId);
      archiveState.page = Math.floor(index / archiveState.pageSize) + 1;
    }
    // Keep this attempt alive while grid and list replace the originating card.
    noteListRenderer.renderArchivePage();
    if (!shortcut) {
      const card = archiveNoteList().querySelector(`[data-note-id="${noteId}"]`);
      options.sourceLink = card.querySelector(".note-card__link");
      if (notice) card.after(notice);
    }
    status.hidden = !loading;
    if (atMountedEntry()) updateArchiveLocation({ replace: true });
    options.returnList = rememberList(noteId, shortcut);
    options.returnList.path = window.ArchiveRoutes.appendViewQuery(
      options.returnList.path,
      archiveState.viewMode,
    );
    if (sourceFocused) options.sourceLink.focus({ preventScroll: true });
    else if (notice?.contains(focused)) focused.focus({ preventScroll: true });
  }

  function setSidebarSelection({
    category = null,
    collection = null,
    revealCategory = false,
  } = {}) {
    window.dispatchEvent(
      new CustomEvent("sidebar:set-selection", {
        detail: {
          category,
          collection,
          revealCategory,
        },
      }),
    );
  }

  // A long identifier can leave a single gap to fill most of a line. Allow up to one em.
  function hasWideSpaces(paragraph) {
    const style = getComputedStyle(paragraph);
    if (
      style.textAlign !== "justify" ||
      paragraph.offsetHeight <= Math.ceil(parseFloat(style.lineHeight))
    ) {
      return false;
    }
    const maxSpace = parseFloat(style.fontSize);
    const range = document.createRange();
    const text = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    for (let node = text.nextNode(); node; node = text.nextNode()) {
      const value = node.data;
      for (let i = value.indexOf(" "); i >= 0; i = value.indexOf(" ", i + 1)) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        if (range.getBoundingClientRect().width > maxSpace) return true;
      }
    }
    return false;
  }

  function watchProseSpacing() {
    const sizes = new ResizeObserver((entries) => {
      const paragraphs = entries
        .filter((entry) => entry.contentRect.width)
        .map((entry) => entry.target);
      // Retry the native layout at the new width, batching reads between writes.
      for (const p of paragraphs) p.removeAttribute("data-wide-spaces");
      const loose = paragraphs.filter(hasWideSpaces);
      for (const p of loose) p.toggleAttribute("data-wide-spaces", true);
    });
    function observeParagraphs() {
      sizes.disconnect();
      document
        .querySelectorAll(
          ".note-card--list .note-card__summary, .note-detail__summary, .note-detail__section > p",
        )
        .forEach((p) => sizes.observe(p));
    }
    // Both renderers replace their direct children. Ignore syntax highlighting inside them.
    const render = new MutationObserver(observeParagraphs);
    render.observe(archiveNoteList(), { childList: true });
    render.observe(window.IndexNoteDetail.elements.detailContent(), { childList: true });
    document.fonts.addEventListener("loadingdone", observeParagraphs);
    observeParagraphs();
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
    const note = notePath ? findNoteByPath(notePath) : findNoteById(noteId);
    const nextUrl = window.ArchiveRoutes.buildPathForState({
      category: archiveState.category,
      collection: archiveState.collection,
      note,
      viewMode: archiveState.viewMode,
      query: archiveState.searchQuery,
      tag: archiveState.activeTag,
      archiveHome:
        archiveHome ??
        (!note &&
          !archiveState.category &&
          !archiveState.collection &&
          !archiveState.activeTag &&
          !archiveState.searchQuery),
    });

    const currentStep = history.state?.archiveStep ?? 0;
    const step = replace ? currentStep : currentStep + 1;
    const path = nextUrl + (replace ? location.hash : "");
    const state = { ...entryState, archiveStep: step };
    syncPageMetadata(nextUrl, note);
    if (replace) history.replaceState(state, "", path);
    else history.pushState(state, "", path);
    mountedEntry = {
      step,
      path,
      label: note?.title ?? document.getElementById("archive-scope-title").textContent,
    };
    notifyPageShown();
  }

  function notifyPageShown() {
    window.dispatchEvent(new Event("archive:page-shown"));
  }

  function atMountedEntry() {
    return (
      mountedEntry?.path === location.pathname + location.search + location.hash &&
      mountedEntry.step === history.state?.archiveStep
    );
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

  function noteForRoute(route) {
    if (route.type !== "note-detail") return null;
    return archiveState.allNotes.find(
      (note) =>
        note.slug === route.noteSlug &&
        note.category === route.category &&
        note.collection === route.collection,
    );
  }

  function keepStaticPage() {
    const page = document.querySelector("[data-prerendered]");
    if (
      !page ||
      page.hidden ||
      page.dataset.prerendered !== window.ArchiveRoutes.parseCurrentLocation().normalizedPath
    )
      return false;
    const status = document.getElementById("archive-load-status");
    status.textContent = "The content is available below. Reload to retry loading the library.";
    status.hidden = false;
    return true;
  }

  function scrollNoteDetailToTop() {
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  function rememberList(noteId, shortcut = false) {
    const list = {
      page: archiveState.page,
      pageSize: archiveState.pageSize,
      tag: archiveState.activeTag,
      query: archiveState.searchQuery,
      noteId,
      shortcut,
      scroll: window.scrollY,
    };
    const current = atMountedEntry();
    if (current) history.replaceState({ ...history.state, libraryList: list }, "");
    const scope = archiveState.searchQuery
      ? `Results for “${archiveState.searchQuery}”`
      : document.getElementById("archive-scope-title").textContent;
    return {
      path: mountedEntry?.path || location.pathname + location.search,
      label: list.tag ? scope + " · " + noteListRenderer.prettifyTag(list.tag) : scope,
      depth: current
        ? 1
        : Math.max(0, (history.state?.archiveStep ?? 0) - (mountedEntry?.step ?? 0) + 1),
      restore: list,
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
      const link = list.shortcut
        ? document.getElementById("last-opened-note")
        : archiveNoteList().querySelector(`[data-note-id="${list.noteId}"] a`);
      (link?.getClientRects().length ? link : document.getElementById("archive-scope-title")).focus(
        {
          preventScroll: true,
        },
      );
      window.scrollTo({ top: list.scroll, behavior: "instant" });
    });
  }

  const readerBack = document.getElementById("reader-back");
  function followReturn(event, distance, restore) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (distance) {
      event.preventDefault();
      if (restore) returningList = { step: history.state.archiveStep + distance, list: restore };
      history.go(distance);
    } else if (restore) {
      // A new destination may have replaced the forward entry that contained the list.
      event.preventDefault();
      const step = (history.state?.archiveStep ?? 0) + 1;
      history.pushState({ archiveStep: step, libraryList: restore }, "", event.currentTarget.href);
      void initializeArchiveFromLocation(true);
    }
  }
  readerBack.addEventListener("click", (event) => {
    const origin = history.state?.returnList;
    if (atMountedEntry() && origin) followReturn(event, -origin.depth, origin.restore);
  });

  function showNoteLoadError(note, options) {
    const { sourceLink, returnList } = options;
    document.getElementById("note-load-error")?.remove();
    const notice = document.createElement("section");
    notice.id = "note-load-error";
    notice.className = "note-load-error";
    notice.setAttribute("aria-labelledby", "note-load-error-title");
    const staticArticle =
      Boolean(note.slug) &&
      document.getElementById("archive-detail-view").dataset.prerendered ===
        window.ArchiveRoutes.buildNoteDetailPath(note);
    const heading = document.createElement(
      sourceLink || mountedEntry || staticArticle ? "h2" : "h1",
    );
    heading.id = "note-load-error-title";
    heading.tabIndex = -1;
    heading.textContent = staticArticle
      ? "The note is available below. Interactive controls could not be loaded."
      : `Couldn’t open “${note.title}”`;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "browse-notes";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => {
      if (retry.getAttribute("aria-disabled") === "true") return;
      retry.setAttribute("aria-disabled", "true");
      options.retry = true;
      void renderNoteDetail(note.id, options);
    });
    const actions = document.createElement("div");
    actions.className = "empty-actions";
    actions.append(retry);
    notice.append(heading, actions);
    document.getElementById("archive-load-status").hidden = true;
    if (sourceLink && atMountedEntry()) {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "browse-notes";
      back.textContent = archiveState.activeNotePath ? "Continue reading" : "Back to results";
      back.addEventListener("click", () => {
        beginArchiveRenderRequest();
        document.getElementById("archive-load-status").hidden = true;
        const source = options.sourceLink;
        (source.getClientRects().length
          ? source
          : document.getElementById("archive-scope-title")
        ).focus();
      });
      actions.append(back);
    } else {
      if (!mountedEntry) {
        if (!staticArticle) window.IndexNoteDetail.setArchiveMode("unavailable");
        setSidebarSelection({ category: note.category, collection: note.collection });
      }
      if (!staticArticle) document.title = heading.textContent + " | Chocheetah";
      const back = document.createElement("a");
      back.className = "browse-notes";
      back.href =
        mountedEntry?.path ||
        returnList?.path ||
        window.ArchiveRoutes.buildCollectionPath(note.category, note.collection);
      const label =
        mountedEntry?.label ||
        returnList?.label ||
        window.ArchiveTaxonomy.displayName(note.collection);
      back.textContent = "Return to " + label;
      const distance =
        mountedEntry && Number.isInteger(history.state?.archiveStep)
          ? mountedEntry.step - history.state.archiveStep
          : -(returnList?.depth || 0);
      back.addEventListener("click", (event) =>
        followReturn(event, distance, !archiveListView().hidden && options.returnList?.restore),
      );
      actions.append(back);
    }
    const row = sourceLink?.closest(".note-card, .note-detail__footer");
    if (row) row.after(notice);
    else if (sourceLink) archiveNoteList().before(notice);
    else document.getElementById("archive-load-status").after(notice);
    heading.focus();
  }

  async function renderNoteDetail(noteInput, options = {}) {
    const requestId = beginArchiveRenderRequest(options.retry);
    const noteRecord = resolveNoteRecord(noteInput);

    if (!noteRecord) {
      mountedEntry = null;
      renderArchiveEmptyState({
        error: "Note unavailable",
        message: "This note could not be found in the archive.",
      });
      return;
    }

    const normalizedPath = window.NoteDetailRenderer.normalizeNotePath(noteRecord.path);
    if (options.sourceLink && !archiveListView().hidden) {
      openingFromList = { noteId: noteRecord.id, options };
    }
    const status = document.getElementById("archive-load-status");
    status.textContent = `Opening “${noteRecord.title}”…`;
    status.hidden = false;
    let noteData;
    try {
      noteData = await window.NoteDetailRenderer.loadNoteData(normalizedPath);
    } catch {
      if (requestId === archiveRenderRequestId) {
        showNoteLoadError(noteRecord, options);
      }
      return;
    }
    if (requestId !== archiveRenderRequestId) return;
    openingFromList = null;
    document.getElementById("note-load-error")?.remove();
    showLoadedNote(noteRecord, normalizedPath, noteData, options);
  }

  function showLoadedNote(noteRecord, normalizedPath, noteData, options) {
    if (options.skipHistory) {
      archiveState.category = noteRecord.category;
      archiveState.collection = noteRecord.collection;
      archiveState.activeTag = null;
      archiveState.searchQuery = "";
      archiveState.notes = notesForSelection(noteRecord.category, noteRecord.collection);
    }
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
      revealCategory: enteringNote,
    });
    const article = document.getElementById("archive-detail-view");
    article.removeAttribute("data-prerendered");
    article.dataset.noteId = noteRecord.id;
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
    window.IndexNoteDetail.renderDetailFooterPanel(
      previousNote,
      nextNote,
      (nextNoteId, sourceLink) => {
        // Back or Forward may have moved the browser while this article is still visible.
        // A new entry can replace its original list in the forward history.
        let returnList = origin;
        if (origin?.depth) {
          const listStep = mountedEntry.step - origin.depth;
          const nextStep = (history.state?.archiveStep ?? 0) + 1;
          returnList = { ...origin, depth: Math.max(0, nextStep - listStep) };
        }
        renderNoteDetail(nextNoteId, {
          sourceLink,
          scrollToTop: true,
          returnList,
        });
      },
    );

    updateArchiveLocation({
      noteId: noteRecord.id,
      replace: options.skipHistory,
      entryState: options.skipHistory ? history.state : { returnList: origin },
    });

    if (options.scrollToTop || (options.retry && !location.hash)) {
      title.focus({ preventScroll: true });
      scrollNoteDetailToTop();
    } else if (options.skipHistory && location.hash) {
      let id;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        // A malformed fragment still opens the requested article.
      }
      const target = id && document.getElementById(id);
      const heading =
        target && window.IndexNoteDetail.elements.detailContent().contains(target)
          ? target.closest("h2, h3, h4, h5, h6")
          : null;
      if (options.retry || options.focusEntry) {
        const focus = heading || title;
        focus.tabIndex = -1;
        focus.focus({ preventScroll: true });
      }
      if (heading) heading.scrollIntoView({ behavior: "instant" });
      else scrollNoteDetailToTop();
    } else if (options.focusEntry) {
      title.focus({ preventScroll: true });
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

  async function initializeArchiveFromLocation(focusEntry = false) {
    const request = beginArchiveRenderRequest();
    const entryUrl = window.location.href;
    const entryState = { ...history.state };
    let route = window.ArchiveRoutes.parseCurrentLocation();
    if (
      returningList &&
      returningList.step === entryState.archiveStep &&
      route.type !== "note-detail"
    ) {
      entryState.libraryList = returningList.list;
      history.replaceState(entryState, "");
    }
    returningList = null;
    await ensureArchiveRuntimeReady();
    if (request !== archiveRenderRequestId || window.location.href !== entryUrl) return;
    route = window.ArchiveRoutes.resolveScope(route, archiveState.allNotes);

    if (focusEntry && atMountedEntry()) {
      document.getElementById("archive-load-status").hidden = true;
      if (!archiveState.activeNotePath && route.viewMode !== archiveState.viewMode) {
        updateArchiveLocation({ replace: true, entryState });
      } else {
        // Cancelling a traversal can restore the mounted page without another render.
        syncPageMetadata(mountedEntry.path.split("#")[0], noteForRoute(route));
        notifyPageShown();
      }
      if (archiveState.activeNotePath) {
        document.getElementById("note-title").focus({ preventScroll: true });
      } else if (entryState.libraryList) restoreListPosition(entryState.libraryList);
      else document.getElementById("archive-scope-title").focus({ preventScroll: true });
      return;
    }
    const { category, collection } = route;
    const query = route.query || entryState.libraryList?.query || "";
    const tag = route.tag || entryState.libraryList?.tag || null;

    if (route.type === "note-detail") {
      const note = noteForRoute(route);
      if (!note && keepStaticPage()) return;
      await renderNoteDetail(note?.id, {
        skipHistory: true,
        focusEntry,
        returnList: entryState.returnList,
      });
      return;
    }

    if (route.type === "note-category" || route.type === "note-collection") {
      const exists = archiveState.allNotes.some(
        (note) => note.category === category && (!collection || note.collection === collection),
      );
      if (!exists) {
        if (route.categorySlug && keepStaticPage()) return;
        renderArchiveEmptyState({
          error: "Notes unavailable",
          message: "This category or collection could not be found in the archive.",
        });
        return;
      }
      if (!route.categorySlug) {
        const path = window.ArchiveRoutes.buildPathForState({
          category,
          collection,
          query,
          tag,
          viewMode: route.viewMode,
        });
        location.replace(path + location.hash);
        return;
      }
    }
    archiveState.viewMode = normalizeArchiveViewMode(route.viewMode);
    archiveState.pageSize = defaultPageSizeForView(archiveState.viewMode);
    syncViewToggleButtons();
    syncPageSizeControl();
    if (query) {
      const applied = await renderScopedSearch(category, collection, tag, query);
      if (applied === false || window.location.href !== entryUrl) return;
    } else {
      renderSelection({ category, collection, tag });
    }
    updateArchiveLocation({
      replace: true,
      archiveHome: route.type === "archive-home",
      entryState,
    });

    if (entryState.libraryList) {
      restoreListPosition(entryState.libraryList);
    }
  }

  archiveNoteList()?.addEventListener("click", (event) => {
    const link = event.target.closest("[data-note-link='true']");

    if (
      !link ||
      archiveListView().hasAttribute("data-prerendered") ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    const noteId = Number(link.closest(".note-card").dataset.noteId);
    void renderNoteDetail(noteId, {
      sourceLink: link,
      scrollToTop: true,
      returnList: rememberList(noteId),
    });
  });

  document.getElementById("last-opened-note").addEventListener("click", (event) => {
    if (
      archiveListView().hidden ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.currentTarget;
    const noteId = Number(archiveState.lastOpenedId);
    event.preventDefault();
    void renderNoteDetail(noteId, {
      sourceLink: link,
      scrollToTop: true,
      returnList: rememberList(noteId, true),
    });
  });

  window.addEventListener("archive:navigate", async (event) => {
    const request = beginArchiveRenderRequest();
    await ensureArchiveRuntimeReady();
    if (request !== archiveRenderRequestId) return;
    const {
      category,
      collection,
      tag = null,
      query = "",
    } = window.ArchiveRoutes.resolveScope(event.detail, archiveState.allNotes);
    const sameList =
      atMountedEntry() &&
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
    void initializeArchiveFromLocation(true);
  });

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted || !archiveState.activeNotePath) return;
    const note = noteForRoute(
      window.ArchiveRoutes.resolveScope(
        window.ArchiveRoutes.parseCurrentLocation(),
        archiveState.allNotes,
      ),
    );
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

  watchProseSpacing();
  createArchiveSearchController();
  void initializeArchiveFromLocation().catch(() => {
    if (keepStaticPage()) return;
    renderArchiveEmptyState({
      error: "Archive unavailable",
      message: "The note library could not be loaded. Open the archive to try again.",
    });
  });
})();
