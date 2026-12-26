(() => {
  const DEFAULT_SEARCH_DEBOUNCE_MS = 250;

  // Reject a broken dictionary once, before caching it or locking the results in a busy state.
  function readSearchIndex({ terms, tokenizer }, fallbackPattern, fallbackFilters) {
    const pattern = tokenizer?.pattern ?? fallbackPattern;
    const filters = tokenizer?.filters ?? fallbackFilters;
    if (
      !terms ||
      typeof terms !== "object" ||
      Array.isArray(terms) ||
      !Object.values(terms).every((ids) => Array.isArray(ids) && ids.every(Number.isInteger)) ||
      typeof pattern !== "string" ||
      typeof filters !== "object" ||
      !Array.isArray(filters.englishStopwords ?? [])
    ) {
      throw new Error("Invalid search index.");
    }
    return { terms, tokenizer: { pattern: new RegExp(pattern, "g"), filters } };
  }

  function normalizeSearchText(value) {
    return String(value || "")
      .normalize("NFKC")
      .toLowerCase();
  }

  function includesTerm(text, terms) {
    for (const term of terms) {
      if (text.includes(term)) return true;
    }
    return false;
  }

  function rankMatches(notes, { matchedIds, terms, shortTags, phrase }) {
    const ranked = [];
    for (const note of notes) {
      const tags = note.tags.map(normalizeSearchText);
      const exactTag = shortTags.some((tag) => tags.includes(tag));
      if (!matchedIds.has(note.id) && !exactTag) continue;

      const title = normalizeSearchText(note.title);
      let rank = 0;
      if (title === phrase) rank = 4;
      else if (terms.length && title.includes(phrase)) rank = 3;
      else if (includesTerm(title, terms)) rank = 2;
      else if (exactTag || tags.some((tag) => includesTerm(tag, terms))) rank = 1;
      ranked.push({ note, rank });
    }
    return ranked.sort((a, b) => b.rank - a.rank).map(({ note }) => note);
  }

  function createController({
    beginRenderRequest,
    applyTagFilter,
    ensureSearchIndex,
    ensureArchiveReady,
    waitForList,
    updatePendingQuery,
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
    let vocabulary;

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

    function matchingNoteIds(terms) {
      const matchedIds = new Set();
      if (!terms.length) return matchedIds;

      // The loader replaces the whole dictionary. Reuse its keys until the next load.
      const postings = archiveState.searchIndex.terms;
      if (!vocabulary || vocabulary.postings !== postings) {
        vocabulary = { postings, words: Object.keys(postings) };
      }
      for (const word of vocabulary.words) {
        if (!includesTerm(word, terms)) continue;
        const ids = postings[word];
        for (const id of ids) matchedIds.add(id);
      }
      return matchedIds;
    }

    function searchNotes(query) {
      // The loaded index can supply different rules from the initial eligibility check.
      const tokens = tokenizeSearchQuery(query);
      archiveState.searchTokens = tokens;
      if (!tokens.length) return [];
      const terms = tokens.filter((token) => token.length > 1);
      const shortTags = tokens.filter((token) => token.length === 1);
      const matchedIds = matchingNoteIds(terms);
      const phrase = normalizeSearchText(query);
      const notes = notesForSelection(archiveState.category, archiveState.collection);
      return rankMatches(notes, { matchedIds, terms, shortTags, phrase });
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
      waitForList(trimmedQuery);
      await ensureSearchIndex();
      if (!isCurrentRequest(requestId)) return false;
      if (archiveState.searchIndexUnavailable) {
        applyTagFilter([]);
        renderArchiveEmptyState({
          error: "Search unavailable",
          message: "The search index could not be loaded. You can still browse the note library.",
          retry: true,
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

      renderSearchResults(nextQuery).then((applied) => {
        if (applied !== false) updateArchiveLocation({ replace: false });
      });
    }

    function cancelPendingInput() {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }

    async function submit() {
      const request = beginRenderRequest();
      const input = getTopbarInput();
      const value = input.value;
      const query = value.trim();
      // Decide the scope before the loading preview records the first query.
      if (query && !archiveState.searchQuery && !archiveState.category)
        archiveState.activeTag = null;
      if (!archiveState.allNotes.length) {
        archiveState.searchQuery = query;
        waitForList(query);
      }
      if ((await ensureArchiveReady(request)) && input.value === value)
        applySearchInputValue(value);
    }

    function flushPendingInput() {
      if (debounceTimer === null) return false;
      void submit();
      return true;
    }

    function bindControls() {
      if (controlBound) return;
      const input = getTopbarInput();
      function schedule(event) {
        beginRenderRequest();
        if (event.isComposing) return;
        updatePendingQuery(input.value.trim());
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
      submit,
      cancelPendingInput,
      flushPendingInput,
      renderSearchResults,
    };
  }

  const noteSearchApi = {
    readSearchIndex,
    createController,
  };

  window.NoteSearch = noteSearchApi;
  window.ArchiveSearch = noteSearchApi;
})();
