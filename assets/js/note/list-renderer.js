(() => {
  function noteCardMarkup(note, state) {
    const routes = window.ArchiveRoutes;
    const detailRenderer = window.NoteDetailRenderer;
    const { escapeHtml } = detailRenderer;
    const prettifyTag = window.ArchiveTaxonomy.displayName;
    const grid = state.viewMode === "grid";
    const collection = prettifyTag(note.collection);
    const location =
      !state.category && state.ambiguousCollections.has(collection)
        ? prettifyTag(note.category) + " / " + collection
        : collection;
    const showLocation = !state.collection && Boolean(location);
    let context = "";
    if (showLocation) {
      const href = routes.buildPathForState({
        category: note.category,
        collection: note.collection,
        query: state.searchQuery,
        tag: state.activeTag,
        viewMode: state.viewMode,
      });
      context = `<a class="note-card__context" id="note-context-${note.id}" data-notes-route href="${escapeHtml(href)}"><span class="sr-only">Collection: </span>${escapeHtml(location)}</a>`;
    }
    const summary = note.summary
      ? `<p class="note-card__summary" lang="${/[가-힣]/.test(note.summary) ? "ko" : "en"}">${detailRenderer.summaryMarkup(note.summary)}</p>`
      : "";
    let title = detailRenderer.titleMarkup(note.title);
    if (state.searchQuery) {
      // Only the indexed letters and digits are used as the highlight pattern.
      const tokens = state.searchTokens?.filter((term) => /^[a-z0-9가-힣]+$/u.test(term));
      const match = tokens?.length && new RegExp(tokens.join("|"), "iu").exec(note.title);
      if (match) {
        title =
          detailRenderer.titleMarkup(note.title.slice(0, match.index)) +
          "<mark>" +
          detailRenderer.titleMarkup(match[0]) +
          "</mark>" +
          detailRenderer.titleMarkup(note.title.slice(match.index + match[0].length));
      }
    }
    const links = `<a class="note-card__link" href="${routes.buildNoteDetailPath(note)}" data-note-link="true" aria-labelledby="note-row-${note.id}"${showLocation ? ` aria-describedby="note-context-${note.id}"` : ""}>
        <h2 id="note-row-${note.id}" class="note-card__title" lang="${/[가-힣]/.test(note.title) ? "ko" : "en"}">${title}</h2>
        ${summary}
      </a>${context}`;
    return `<article class="note-card note-card--${grid ? "grid" : "list"}" data-note-id="${note.id}">
      ${grid ? `<div class="note-card__surface">${links}</div>` : links}</article>`;
  }

  function createRenderer({
    beginRenderRequest,
    controls,
    detailRenderer,
    elements,
    routes,
    state,
    bindSearchControl,
  }) {
    function escapeHtml(value) {
      return detailRenderer.escapeHtml(String(value));
    }

    const prettifyTag = window.ArchiveTaxonomy.displayName;
    const list = elements.noteList();
    list.addEventListener("click", (event) => {
      if (!event.target.closest("[data-edit-search]")) return;
      event.stopPropagation();
      const input = document.getElementById("archive-search-input");
      if (!input.getClientRects().length) document.querySelector(".mobile-search").click();
      input.focus();
      if (state.searchTokens?.length) input.select();
    });

    function showScope(count, announcement = "") {
      const heading = document.getElementById("archive-scope-title");
      const scope = state.collection || state.category;
      heading.textContent = state.searchQuery ? "Search notes" : prettifyTag(scope || "All notes");
      const quantity = document.getElementById("archive-scope-count");
      quantity.classList.toggle("sr-only", count == null);
      quantity.textContent =
        count == null ? announcement : `${count} ${count === 1 ? "note" : "notes"}`;
      const parent = document.getElementById("archive-scope-parent");
      parent.hidden = !(state.searchQuery ? scope : state.category && state.collection);
      if (!parent.hidden) {
        parent.textContent = prettifyTag(state.searchQuery ? scope : state.category);
        parent.href = routes.buildPathForState({
          category: state.category,
          collection: state.searchQuery ? state.collection : null,
          tag: state.activeTag,
          viewMode: state.viewMode,
        });
      }
      const query = document.getElementById("archive-query");
      query.hidden = !(state.searchQuery && count > 0);
      query.textContent = query.hidden ? "" : `Results for “${state.searchQuery}”`;
      const all = document.querySelector(".all-notes");
      if (!state.category && !state.collection && !state.searchQuery && !state.activeTag)
        all.setAttribute("aria-current", "page");
      else all.removeAttribute("aria-current");
    }

    function prepareListShell() {
      state.viewMode = controls.normalizeArchiveViewMode(state.viewMode);
      document.title = detailRenderer.noteListTitle(
        prettifyTag(state.collection || state.category),
      );
      elements.listView().removeAttribute("data-prerendered");
      window.IndexNoteDetail.setArchiveMode("list");
      window.IndexNoteDetail.renderListFooterPanel();
      controls.bindPaginationControls();
      controls.bindPageSizeControl();
      controls.bindViewToggleControls();
      bindSearchControl();
    }

    function renderArchivePage() {
      prepareListShell();
      showScope(state.notes.length);

      const totalPages = Math.max(1, Math.ceil(state.notes.length / state.pageSize));
      state.page = Math.min(state.page, totalPages);
      const startIndex = (state.page - 1) * state.pageSize;
      const visibleNotes = state.notes.slice(startIndex, startIndex + state.pageSize);

      elements.listView().hidden = false;
      elements.pageLabel().textContent = `Page ${state.page} of ${totalPages}`;
      controls.applyViewModeToList();
      list.innerHTML = visibleNotes.map((note) => noteCardMarkup(note, state)).join("");
      controls.syncPageSizeControl();
      controls.syncViewToggleButtons();
      controls.setPaginationButtonState(elements.prevButton(), state.page > 1);
      controls.setPaginationButtonState(elements.nextButton(), state.page < totalPages);
    }

    function renderArchiveEmptyState({ error, message } = {}) {
      beginRenderRequest();
      state.notes = [];
      state.page = 1;
      state.activeNotePath = null;
      prepareListShell();
      controls.applyViewModeToList();
      controls.syncPageSizeControl();
      controls.syncViewToggleButtons();
      const searching = Boolean(state.searchQuery);
      const scopedPath = (query, tag) =>
        routes.buildPathForState({
          category: state.category,
          collection: state.collection,
          query,
          tag,
          viewMode: state.viewMode,
        });
      const actions = [];
      let heading = error || "No notes yet";
      let body = message || "There are no notes in this collection yet.";
      if (!error && searching) {
        if (!state.searchTokens.length) {
          const incomplete =
            state.searchQuery.length === 1 ||
            /^[\u1100-\u11ff\u3130-\u318f\s]+$/u.test(state.searchQuery);
          heading = incomplete ? "Keep typing" : "Try a more specific word";
          body = incomplete
            ? "Enter at least two letters from a title, tag or passage."
            : "Use a topic or a name. Common words and numbers alone are skipped.";
        } else {
          heading = `No results for “${state.searchQuery}”`;
          body = "Check the spelling or try part of a different word.";
        }
        if (state.activeTag && state.searchTokens.length)
          actions.push([scopedPath(state.searchQuery, null), "Clear tag"]);
        else if (state.category && state.searchTokens.length)
          actions.push([
            routes.buildPathForState({ query: state.searchQuery, viewMode: state.viewMode }),
            "Search all notes",
          ]);
        else actions.push([null, "Edit search"]);
        actions.push([scopedPath("", state.activeTag), "Clear search"]);
      } else if (!error && state.activeTag) {
        heading = `No notes tagged “${prettifyTag(state.activeTag)}”`;
        body = "Choose another tag or clear this filter.";
        actions.push([scopedPath("", null), "Clear tag"]);
      } else {
        actions.push([routes.buildArchiveHomePath(), "Browse all notes"]);
      }
      showScope(null, heading);
      const icon = searching
        ? window.AppIcons.ICONS.navigation.search
        : window.AppIcons.ICONS.navigation.notes;
      list.innerHTML = `<div class="note-card--empty">${window.AppIcons.renderIcon(icon)}
        <div><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p>
        <div class="empty-actions">${actions.map(([href, label]) => (href ? `<a class="browse-notes" href="${escapeHtml(href)}">${label}</a>` : `<button type="button" class="browse-notes" data-edit-search>${label}</button>`)).join("")}</div></div></div>`;
      document.querySelector(".archive-footer").hidden = true;
    }

    return {
      escapeHtml,
      prettifyTag,
      renderArchiveEmptyState,
      renderArchivePage,
    };
  }

  window.NoteArchiveListRenderer = {
    createRenderer,
    noteCardMarkup,
  };
})();
