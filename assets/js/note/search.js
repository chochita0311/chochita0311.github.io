(() => {
  const DEFAULT_SEARCH_DEBOUNCE_MS = 250;

  function normalizeSearchText(value) {
    return String(value || "")
      .normalize("NFKC")
      .toLowerCase();
  }

  function createController({
    beginRenderRequest,
    applyTagFilter,
    ensureSearchIndex,
    ensureArchiveReady,
    fallbackSearchFilters,
    fallbackSearchPattern,
    state: archiveState,
    isCurrentRequest,
    getTopbarInput,
    notesForSelection,
    renderArchiveEmptyState,
    renderArchivePage,
    renderPopularTags,
    renderSelection,
    updateArchiveLocation,
  }) {
    let controlBound = false;
    let debounceTimer = null;

    function tokenizeSearchQuery(value) {
      const normalized = normalizeSearchText(value);
      const pattern = archiveState.searchIndex.tokenizer?.pattern || fallbackSearchPattern;
      const matches = normalized.match(new RegExp(pattern, "g")) || [];
      const filters = archiveState.searchIndex.tokenizer?.filters || fallbackSearchFilters;
      const stopwords = new Set(filters.englishStopwords || []);

      return [...new Set(matches)].filter((token) => {
        if ((filters.excludeNumericOnly && /^\d+$/.test(token)) || stopwords.has(token)) {
          return false;
        }
        if (!filters.excludeSingleCharacter || token.length > 1) return true;
        return (
          filters.shortTagException &&
          [...archiveState.tagCounts.keys()].some((tag) => normalizeSearchText(tag) === token)
        );
      });
    }

    function searchNotes(query) {
      const tokens = tokenizeSearchQuery(query);
      archiveState.searchTokens = tokens;
      const matchedIds = new Set();
      if (!tokens.length) return [];
      const terms = tokens.filter((token) => token.length > 1);
      const shortTags = tokens.filter((token) => token.length === 1);
      for (const [word, ids] of Object.entries(archiveState.searchIndex.terms)) {
        if (terms.some((term) => word.includes(term))) {
          for (const id of ids) matchedIds.add(id);
        }
      }
      const phrase = normalizeSearchText(query);
      const ranked = [];
      for (const note of notesForSelection(archiveState.category, archiveState.collection)) {
        const tags = note.tags.map(normalizeSearchText);
        const exactTag = shortTags.some((tag) => tags.includes(tag));
        if (!matchedIds.has(note.id) && !exactTag) continue;
        const title = normalizeSearchText(note.title);
        let rank = 0;
        if (title === phrase) rank = 4;
        else if (terms.length && title.includes(phrase)) rank = 3;
        else if (terms.some((term) => title.includes(term))) rank = 2;
        else if (exactTag || tags.some((tag) => terms.some((term) => tag.includes(term)))) rank = 1;
        ranked.push({ note, rank });
      }
      return ranked.sort((a, b) => b.rank - a.rank).map(({ note }) => note);
    }

    async function renderSearchResults(query) {
      const trimmedQuery = query.trim();
      const requestId = beginRenderRequest();

      archiveState.searchQuery = trimmedQuery;
      renderPopularTags();

      if (!tokenizeSearchQuery(trimmedQuery).length) {
        archiveState.searchTokens = [];
        applyTagFilter([]);
        renderArchiveEmptyState();
        return;
      }
      const status = document.getElementById("archive-load-status");
      status.textContent = "Searching notes…";
      status.hidden = false;
      await ensureSearchIndex();
      if (!isCurrentRequest(requestId)) return false;
      if (archiveState.searchIndexUnavailable) {
        applyTagFilter([]);
        renderArchiveEmptyState({
          error: "Search unavailable",
          message: "The search index could not be loaded. You can still browse the note library.",
        });
        return;
      }

      const notes = applyTagFilter(searchNotes(trimmedQuery));

      archiveState.notes = notes;
      archiveState.page = 1;
      archiveState.activeNotePath = null;

      if (notes.length === 0) {
        renderArchiveEmptyState();
        renderPopularTags();
        return;
      }

      renderArchivePage();
      renderPopularTags();
    }

    function applySearchInputValue(value) {
      const nextQuery = value.trim();

      if (!nextQuery) {
        archiveState.searchQuery = "";
        renderSelection({
          category: archiveState.category,
          collection: archiveState.collection,
          tag: archiveState.activeTag,
        });
        updateArchiveLocation();
        return;
      }

      // Starting a search leaves the sidebar's global popular-tag shortcut.
      if (!archiveState.searchQuery && !archiveState.category) archiveState.activeTag = null;

      renderSearchResults(nextQuery).then((applied) => {
        if (applied !== false) updateArchiveLocation({ replace: false });
      });
    }

    function cancelPendingInput() {
      window.clearTimeout(debounceTimer);
    }

    function bindControls() {
      if (controlBound) return;
      const input = getTopbarInput();
      async function submit() {
        cancelPendingInput();
        const value = input.value;
        await ensureArchiveReady();
        if (input.value === value) applySearchInputValue(value);
      }
      function schedule(event) {
        beginRenderRequest();
        if (event.isComposing) return;
        debounceTimer = window.setTimeout(submit, DEFAULT_SEARCH_DEBOUNCE_MS);
      }
      input.addEventListener("input", schedule);
      input.addEventListener("compositionstart", beginRenderRequest);
      input.addEventListener("compositionend", schedule);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          void submit();
        }
      });
      controlBound = true;
    }

    return {
      bindControls,
      cancelPendingInput,
      renderSearchResults,
    };
  }

  const noteSearchApi = {
    createController,
  };

  window.NoteSearch = noteSearchApi;
  window.ArchiveSearch = noteSearchApi;
})();
