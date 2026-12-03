(() => {
  function countNoteTags(notes) {
    const tagCounts = new Map();

    notes.forEach((note) => {
      [...new Set(note.tags)].forEach((tag) => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });

    return tagCounts;
  }

  function buildPopularTags(notes, tagCounts = countNoteTags(notes)) {
    return [...tagCounts.entries()]
      .filter(([, count]) => count >= 5)
      .sort((left, right) => {
        if (right[1] !== left[1]) {
          return right[1] - left[1];
        }

        return left[0].localeCompare(right[0]);
      })
      .map(([tag, count]) => ({ tag, count }));
  }

  function createController({
    clearSidebarSelection,
    escapeHtml,
    mount,
    notesForSelection,
    prettifyTag,
    renderArchivePage,
    state,
    updateArchiveLocation,
  }) {
    function renderPopularTags() {
      const mountElement = mount();

      if (!mountElement) {
        return;
      }

      const tags = buildPopularTags(state.allNotes, state.tagCounts);

      if (tags.length === 0) {
        mountElement.innerHTML =
          '<span class="note-detail__rail-empty">No repeated tags yet.</span>';
        return;
      }

      if (mountElement.querySelector("[data-popular-tag]")) {
        for (const button of mountElement.querySelectorAll("[data-popular-tag]")) {
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.popularTag === state.activeTag),
          );
        }
        return;
      }
      mountElement.innerHTML = tags
        .map(
          ({ tag, count }) => `
<button class="tag-chip" type="button" aria-pressed="${state.activeTag === tag}" data-popular-tag="${escapeHtml(tag)}">
<span>${escapeHtml(prettifyTag(tag))}</span>
<span class="tag-chip__count">${String(count)}</span>
</button>`,
        )
        .join("");

      mountElement.querySelectorAll("[data-popular-tag]").forEach((button) => {
        button.addEventListener("click", () => {
          state.activeTag =
            state.activeTag === button.dataset.popularTag ? null : button.dataset.popularTag;
          state.searchQuery = "";
          const searchInput = document.getElementById("archive-search-input");
          if (searchInput) searchInput.value = "";
          state.category = null;
          state.collection = null;
          state.activeNotePath = null;
          state.page = 1;
          clearSidebarSelection();

          const notes = notesForSelection(null, null);
          state.notes = notes;
          renderArchivePage();
          renderPopularTags();
          updateArchiveLocation({ replace: false });
        });
      });
    }

    return {
      buildPopularTags,
      renderPopularTags,
    };
  }

  window.NoteArchivePopularTags = {
    buildPopularTags,
    countNoteTags,
    createController,
  };
})();
