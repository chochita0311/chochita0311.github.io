(() => {
  function createRenderer({
    beginRenderRequest,
    controls,
    defaultDocumentTitle,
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
    function formatArchiveDate(note) {
      const rawDate = note.updated || note.created || "";

      if (!rawDate) {
        return "";
      }

      const parsed = new Date(rawDate);

      if (Number.isNaN(parsed.getTime())) {
        return rawDate;
      }

      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(parsed);
    }

    function buildNoteHref(note) {
      return routes.buildNoteDetailPath(note.id);
    }

    function activeTagSummary(noteCount) {
      return `${noteCount} notes tagged ${prettifyTag(state.activeTag)} across the archive.`;
    }

    function tagMarkup(tags, { compact = false } = {}) {
      const visibleTags = compact ? tags.slice(0, 2) : tags;
      const hiddenTagCount = compact ? Math.max(0, tags.length - visibleTags.length) : 0;
      const hiddenTags = compact ? tags.slice(2).map(prettifyTag) : [];
      const chips = visibleTags.map((tag) => {
        const prettyTag = prettifyTag(tag);
        return `<span class="note-tag" title="${escapeHtml(prettyTag)}">${escapeHtml(prettyTag)}</span>`;
      });

      if (hiddenTagCount > 0) {
        chips.push(
          `<span class="note-tag note-tag--more" tabindex="0">+${String(hiddenTagCount)}<span class="note-tag__tooltip" role="tooltip">${hiddenTags.map((tag) => `<span class="note-tag__tooltip-chip">${escapeHtml(tag)}</span>`).join("")}</span></span>`,
        );
      }

      return chips.join("");
    }

    function noteCardMarkup(note) {
      const grid = state.viewMode === "grid";
      const tags = Array.isArray(note.tags) ? note.tags : [];
      const collection = prettifyTag(note.collection || "");
      const classifications = [note.category, note.collection].map((value) =>
        String(value || "")
          .toLowerCase()
          .replaceAll(" ", "-"),
      );
      const tag = tags
        .filter((value) => !classifications.includes(value))
        .sort((left, right) => state.tagCounts.get(left) - state.tagCounts.get(right))[0];
      const topic =
        state.collection === note.collection ? (tag ? prettifyTag(tag) : "") : collection;
      const meta = grid
        ? `<span>${escapeHtml(collection)}</span><time>${escapeHtml(formatArchiveDate(note))}</time>`
        : escapeHtml(topic);
      const footer = grid
        ? `<div class="note-card__footer"><div class="note-card__tags">${tagMarkup(tags, { compact: true })}</div></div>`
        : "";
      return `<article class="note-card note-card--${grid ? "grid" : "list"}" data-note-id="${note.id}">
        <div class="note-card__body">
          <a class="note-card__link" href="${buildNoteHref(note)}" data-note-link="true" aria-labelledby="note-row-${note.id}">
            <h2 id="note-row-${note.id}" class="note-card__title" lang="${/[가-힣]/.test(note.title) ? "ko" : "en"}">${detailRenderer.titleMarkup(note.title)}</h2>
            <p class="note-card__summary" lang="${/[가-힣]/.test(note.summary) ? "ko" : "en"}">${detailRenderer.summaryMarkup(note.summary)}</p>
          </a>${meta ? `<div class="note-card__meta">${meta}</div>` : ""}${footer}
        </div></article>`;
    }

    function showScope(title, count) {
      const heading = document.getElementById("archive-scope-title");
      heading.textContent =
        title ||
        (state.searchQuery
          ? "Search results"
          : state.activeTag
            ? "#" + prettifyTag(state.activeTag)
            : prettifyTag(state.collection || state.category || "All notes"));
      document.getElementById("archive-scope-count").textContent =
        count == null ? "" : `${count} ${count === 1 ? "note" : "notes"}`;
      const parent = document.getElementById("archive-scope-parent");
      const hasParent = Boolean(state.collection && state.category);
      parent.hidden = !hasParent;
      if (hasParent) {
        parent.textContent = state.category;
        parent.href = routes.buildCategoryPath(state.category);
      }
      const query = document.getElementById("archive-query");
      query.hidden = !state.searchQuery;
      query.textContent = state.searchQuery ? "“" + state.searchQuery + "”" : "";
      const all = document.querySelector(".all-notes");
      if (!state.category && !state.collection && !state.searchQuery && !state.activeTag)
        all.setAttribute("aria-current", "page");
      else all.removeAttribute("aria-current");
    }

    function prepareListShell() {
      state.viewMode = controls.normalizeArchiveViewMode(state.viewMode);
      document.title = defaultDocumentTitle;
      window.IndexNoteDetail.setArchiveMode("list");
      window.IndexNoteDetail.renderListFooterPanel();
      controls.bindPaginationControls();
      controls.bindPageSizeControl();
      controls.bindViewToggleControls();
      bindSearchControl();
    }

    function renderArchivePage() {
      prepareListShell();
      showScope(null, state.notes.length);

      const totalPages = Math.max(1, Math.ceil(state.notes.length / state.pageSize));
      state.page = Math.min(state.page, totalPages);
      const startIndex = (state.page - 1) * state.pageSize;
      const visibleNotes = state.notes.slice(startIndex, startIndex + state.pageSize);

      elements.listView().hidden = false;
      elements.pageLabel().textContent = `Page ${state.page} of ${totalPages}`;
      controls.applyViewModeToList();
      list.innerHTML = visibleNotes.map(noteCardMarkup).join("");
      controls.syncPageSizeControl();
      controls.syncViewToggleButtons();
      controls.setPaginationButtonState(elements.prevButton(), state.page > 1);
      controls.setPaginationButtonState(elements.nextButton(), state.page < totalPages);
    }

    function renderArchiveEmptyState(title, summary, metaLabel = "Archive") {
      beginRenderRequest();
      state.notes = [];
      state.page = 1;
      state.activeNotePath = null;
      prepareListShell();
      controls.applyViewModeToList();
      controls.syncPageSizeControl();
      controls.syncViewToggleButtons();
      const unavailable = /unavailable/i.test(title);
      showScope(unavailable ? title : null, unavailable ? null : 0);
      list.innerHTML = `<article class="note-card--empty"><h2 class="note-card__title">${unavailable ? "Unable to load this view" : metaLabel === "Search" ? "No matching notes" : "No notes yet"}</h2>
        <p class="note-card__summary">${escapeHtml(summary)}</p><a class="browse-notes" href="${routes.buildArchiveHomePath()}">Browse all notes</a></article>`;
      elements.pageLabel().textContent = "Page 0 of 0";
      controls.setPaginationButtonState(elements.prevButton(), false);
      controls.setPaginationButtonState(elements.nextButton(), false);
    }

    return {
      activeTagSummary,
      escapeHtml,
      formatArchiveDate,
      noteCardMarkup,
      prettifyTag,
      renderArchiveEmptyState,
      renderArchivePage,
    };
  }

  window.NoteArchiveListRenderer = {
    createRenderer,
  };
})();
