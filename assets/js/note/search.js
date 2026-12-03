(() => {
  const DEFAULT_SEARCH_DEBOUNCE_MS = 250;

  function normalizeSearchText(value) {
    return String(value || "")
      .normalize("NFKC")
      .toLowerCase();
  }

  function createController({
    beginRenderRequest,
    clearSidebarSelection,
    ensureSearchIndex,
    ensureArchiveReady,
    fallbackSearchFilters,
    fallbackSearchPattern,
    state: archiveState,
    isCurrentRequest,
    getTopbarInput,
    renderArchiveEmptyState,
    renderArchivePage,
    renderPopularTags,
    renderSelection,
    scopeLabel,
    sortNotes,
    updateArchiveLocation,
  }) {
    let controlBound = false;
    let debounceTimer = null;

    function searchPattern() {
      return archiveState.searchIndex.tokenizer?.pattern || fallbackSearchPattern;
    }

    function tokenizeSearchQuery(value) {
      const normalized = normalizeSearchText(value);
      const matches = normalized.match(searchPattern()) || [];
      const filters = archiveState.searchIndex.tokenizer?.filters || fallbackSearchFilters;
      const stopwords = new Set(filters.englishStopwords || []);

      return [...new Set(matches)].filter((token) => {
        if (filters.excludeNumericOnly && /^\d+$/.test(token)) {
          return false;
        }

        if (filters.excludeSingleCharacter && token.length <= 1) {
          return false;
        }

        if (stopwords.has(token)) {
          return false;
        }

        return true;
      });
    }

    function matchingNoteIdsForQuery(query) {
      const tokens = tokenizeSearchQuery(query);
      const matchedIds = new Set();

      tokens.forEach((token) => {
        const noteIds = archiveState.searchIndex.terms[token] || [];

        noteIds.forEach((noteId) => {
          matchedIds.add(noteId);
        });
      });

      return {
        matchedIds,
        tokens,
      };
    }

    function searchNotesForSelection(query, category, collection) {
      const { matchedIds, tokens } = matchingNoteIdsForQuery(query);

      if (tokens.length === 0) {
        return {
          notes: [],
          tokens,
        };
      }

      return {
        notes: sortNotes(
          archiveState.allNotes.filter((note) => {
            if (!matchedIds.has(note.id)) {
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
        ),
        tokens,
      };
    }

    function searchSummary(query, count, category, collection) {
      return `${count} results for "${query}" in ${scopeLabel(category, collection)}.`;
    }

    async function renderSearchResults(query) {
      const trimmedQuery = query.trim();
      const requestId = beginRenderRequest();

      archiveState.searchQuery = trimmedQuery;
      archiveState.activeTag = null;
      renderPopularTags();

      await ensureSearchIndex();
      if (!isCurrentRequest(requestId)) return false;
      if (archiveState.searchIndexUnavailable) {
        renderArchiveEmptyState(
          "Search unavailable",
          "Search is temporarily unavailable. You can still browse the note library.",
          "Search",
        );
        return;
      }

      const { notes } = searchNotesForSelection(
        trimmedQuery,
        archiveState.category,
        archiveState.collection,
      );

      archiveState.notes = notes;
      archiveState.page = 1;
      archiveState.activeNotePath = null;

      const title = "Search Results";
      const summary = searchSummary(
        trimmedQuery,
        notes.length,
        archiveState.category,
        archiveState.collection,
      );

      if (notes.length === 0) {
        renderArchiveEmptyState(title, summary, "Search");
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
        });
        updateArchiveLocation();
        return;
      }

      if (archiveState.activeTag) {
        clearSidebarSelection();
        archiveState.category = null;
        archiveState.collection = null;
      }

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
      input.addEventListener("input", () => {
        cancelPendingInput();
        debounceTimer = window.setTimeout(submit, DEFAULT_SEARCH_DEBOUNCE_MS);
      });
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
